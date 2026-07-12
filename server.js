const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database Connection (Optional - use MongoDB for persistence)
// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/messaging-app')
//   .then(() => console.log('MongoDB connected'))
//   .catch(err => console.log('MongoDB connection error:', err));

// In-memory storage (for demo)
const users = new Map();
const messages = [];
const userConnections = new Map(); // Track active connections

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.get('/api/users', (req, res) => {
  const userList = Array.from(users.values()).map(user => ({
    id: user.id,
    username: user.username,
    online: userConnections.has(user.id)
  }));
  res.json(userList);
});

app.get('/api/messages', (req, res) => {
  res.json(messages.slice(-50)); // Return last 50 messages
});

app.post('/api/register', (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: 'Username required' });
  
  const userId = `user_${Date.now()}`;
  users.set(userId, { id: userId, username });
  
  res.json({ 
    userId, 
    username,
    token: generateToken(userId)
  });
});

// Socket.io Events
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // User joins
  socket.on('user_join', (data) => {
    const { userId, username } = data;
    userConnections.set(userId, socket.id);
    users.set(userId, { id: userId, username });
    
    // Broadcast user online status
    io.emit('user_online', {
      userId,
      username,
      timestamp: new Date()
    });
    
    console.log(`${username} is now online`);
  });

  // Handle messages
  socket.on('send_message', (data) => {
    const { userId, username, message, recipientId } = data;
    
    const messageObj = {
      id: `msg_${Date.now()}`,
      senderId: userId,
      senderName: username,
      recipientId: recipientId,
      message,
      timestamp: new Date(),
      read: false
    };
    
    messages.push(messageObj);
    
    // Send to recipient if online
    if (recipientId && userConnections.has(recipientId)) {
      const recipientSocket = userConnections.get(recipientId);
      io.to(recipientSocket).emit('receive_message', messageObj);
    }
    
    // Broadcast to all (for group chat)
    io.emit('new_message', messageObj);
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    socket.broadcast.emit('user_typing', {
      userId: data.userId,
      username: data.username,
      recipientId: data.recipientId
    });
  });

  // Handle stop typing
  socket.on('stop_typing', (data) => {
    socket.broadcast.emit('user_stop_typing', {
      userId: data.userId
    });
  });

  // Mark message as read
  socket.on('mark_read', (data) => {
    const message = messages.find(m => m.id === data.messageId);
    if (message) {
      message.read = true;
      io.emit('message_read', data.messageId);
    }
  });

  // User disconnects
  socket.on('disconnect', () => {
    // Find and remove user
    for (let [userId, socketId] of userConnections.entries()) {
      if (socketId === socket.id) {
        userConnections.delete(userId);
        const user = users.get(userId);
        if (user) {
          io.emit('user_offline', {
            userId,
            username: user.username,
            timestamp: new Date()
          });
          console.log(`${user.username} is now offline`);
        }
        break;
      }
    }
  });
});

// Helper function
function generateToken(userId) {
  return Buffer.from(userId).toString('base64');
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
