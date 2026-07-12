// Global variables
let socket;
let currentUser = null;
let onlineUsers = [];
let selectedUser = null;
let typingTimeout;

// Initialize Socket.io
function initSocket() {
    socket = io();

    socket.on('connect', () => {
        console.log('Connected to server');
    });

    socket.on('user_online', (data) => {
        console.log(`${data.username} is online`);
        updateUsersList();
        showNotification(`${data.username} is now online`);
    });

    socket.on('user_offline', (data) => {
        console.log(`${data.username} is offline`);
        updateUsersList();
        showNotification(`${data.username} is now offline`);
    });

    socket.on('receive_message', (message) => {
        console.log('Received message:', message);
        addMessageToChat(message);
        showNotification(`${message.senderName}: ${message.message}`);
    });

    socket.on('new_message', (message) => {
        // Update if it's a message from another user
        if (message.senderId !== currentUser.id) {
            addMessageToChat(message);
        }
    });

    socket.on('user_typing', (data) => {
        if (selectedUser && data.userId === selectedUser.id) {
            showTypingIndicator();
        }
    });

    socket.on('user_stop_typing', (data) => {
        hideTypingIndicator();
    });

    socket.on('message_read', (messageId) => {
        const messageEl = document.querySelector(`[data-msg-id="${messageId}"]`);
        if (messageEl) {
            messageEl.classList.add('read');
        }
    });
}

// Join chat
function joinChat() {
    const username = document.getElementById('usernameInput').value.trim();
    
    if (!username) {
        alert('Please enter a username');
        return;
    }

    if (username.length < 2) {
        alert('Username must be at least 2 characters');
        return;
    }

    // Create user
    currentUser = {
        id: `user_${Date.now()}`,
        username: username
    };

    // Initialize socket
    initSocket();

    // Emit user join event
    socket.emit('user_join', {
        userId: currentUser.id,
        username: currentUser.username
    });

    // Update UI
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('chatScreen').classList.remove('hidden');
    document.getElementById('chatTitle').textContent = `Welcome, ${currentUser.username}!`;

    // Fetch and display users
    updateUsersList();

    // Setup event listeners
    document.getElementById('messageInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    document.getElementById('messageInput').addEventListener('input', () => {
        socket.emit('typing', {
            userId: currentUser.id,
            username: currentUser.username,
            recipientId: selectedUser ? selectedUser.id : null
        });

        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            socket.emit('stop_typing', { userId: currentUser.id });
        }, 3000);
    });
}

// Leave chat
function leaveChat() {
    if (socket) {
        socket.disconnect();
    }
    currentUser = null;
    selectedUser = null;
    document.getElementById('authScreen').classList.remove('hidden');
    document.getElementById('chatScreen').classList.add('hidden');
    document.getElementById('usernameInput').value = '';
    document.getElementById('messagesArea').innerHTML = '<div class="message-placeholder"><p>👋 Welcome to the Messaging App!</p><p>Start chatting by typing a message below.</p></div>';
}

// Update users list
function updateUsersList() {
    fetch('/api/users')
        .then(res => res.json())
        .then(users => {
            onlineUsers = users.filter(u => u.id !== currentUser.id);
            renderUsersList();
        });
}

// Render users in sidebar
function renderUsersList() {
    const usersList = document.getElementById('usersList');
    usersList.innerHTML = '';

    document.getElementById('userCount').textContent = onlineUsers.length;

    if (onlineUsers.length === 0) {
        usersList.innerHTML = '<div style="padding: 20px; text-align: center; color: #999;">No users online</div>';
        return;
    }

    onlineUsers.forEach(user => {
        const userItem = document.createElement('div');
        userItem.className = `user-item ${selectedUser && selectedUser.id === user.id ? 'active' : ''}`;
        userItem.innerHTML = `
            <div class="user-avatar">${user.username[0].toUpperCase()}</div>
            <div class="user-info">
                <div class="user-name">${user.username}</div>
                <div class="user-status">${user.online ? 'Online' : 'Offline'}</div>
            </div>
            <div class="status-dot ${user.online ? 'online' : 'offline'}"></div>
        `;
        userItem.onclick = () => selectUser(user);
        usersList.appendChild(userItem);
    });
}

// Select user for direct message
function selectUser(user) {
    selectedUser = user;
    document.getElementById('chatTitle').textContent = user.username;
    document.getElementById('onlineStatus').textContent = user.online ? '●' : '○';
    document.getElementById('onlineStatus').className = `status ${user.online ? 'online' : 'offline'}`;
    renderUsersList();
    document.getElementById('messagesArea').innerHTML = '<div class="message-placeholder"><p>💬 Chat with ' + user.username + '</p><p>Type a message to start</p></div>';
}

// Send message
function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();

    if (!message) return;

    if (!selectedUser) {
        alert('Please select a user to chat with');
        input.focus();
        return;
    }

    socket.emit('send_message', {
        userId: currentUser.id,
        username: currentUser.username,
        message: message,
        recipientId: selectedUser.id
    });

    // Add to local chat
    addMessageToChat({
        id: `msg_${Date.now()}`,
        senderId: currentUser.id,
        senderName: currentUser.username,
        message: message,
        timestamp: new Date(),
        read: false
    }, true);

    input.value = '';
    socket.emit('stop_typing', { userId: currentUser.id });
    hideTypingIndicator();
}

// Add message to chat
function addMessageToChat(messageObj, isSent = false) {
    // Only show message if it's from the selected user or sent by current user
    if (!selectedUser || 
        (messageObj.senderId !== selectedUser.id && messageObj.senderId !== currentUser.id)) {
        return;
    }

    const messagesArea = document.getElementById('messagesArea');
    
    // Remove placeholder if exists
    const placeholder = messagesArea.querySelector('.message-placeholder');
    if (placeholder) {
        placeholder.remove();
    }

    const messageEl = document.createElement('div');
    messageEl.className = `message ${isSent || messageObj.senderId === currentUser.id ? 'sent' : 'received'}`;
    messageEl.setAttribute('data-msg-id', messageObj.id);

    const time = new Date(messageObj.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    messageEl.innerHTML = `
        <div>
            <div class="message-sender">${messageObj.senderName}</div>
            <div class="message-content">${escapeHtml(messageObj.message)}</div>
            <div class="message-time">${time}</div>
        </div>
    `;

    messagesArea.appendChild(messageEl);
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

// Show typing indicator
function showTypingIndicator() {
    document.getElementById('typingIndicator').classList.remove('hidden');
    document.getElementById('messagesArea').scrollTop = document.getElementById('messagesArea').scrollHeight;
}

// Hide typing indicator
function hideTypingIndicator() {
    document.getElementById('typingIndicator').classList.add('hidden');
}

// Show notification
function showNotification(message) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Messaging App', {
            body: message,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">💬</text></svg>'
        });
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Handle page reload
window.addEventListener('beforeunload', () => {
    if (socket) {
        socket.disconnect();
    }
});
