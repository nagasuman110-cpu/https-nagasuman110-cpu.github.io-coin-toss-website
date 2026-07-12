# 💬 Real-Time Messaging App

A modern, real-time messaging application with WebSocket support, online status tracking, typing indicators, and push notifications.

## Features

✅ **Real-time Messaging** - Instant message delivery using Socket.io  
✅ **Online Status** - See who's online in real-time  
✅ **Typing Indicators** - Know when someone is typing  
✅ **Push Notifications** - Get notified on new messages  
✅ **User Management** - Easy user registration and login  
✅ **Responsive Design** - Works on desktop and mobile  
✅ **Message History** - Access previous messages  
✅ **No Database Required** - Works out of the box with in-memory storage  

## Tech Stack

**Backend:**
- Node.js
- Express.js
- Socket.io
- CORS

**Frontend:**
- HTML5
- CSS3
- Vanilla JavaScript
- Socket.io Client

**Optional:**
- MongoDB (for persistent storage)
- Firebase Cloud Messaging (for push notifications)

## Installation

### 1. Clone the repository
```bash
git clone https://github.com/nagasuman110-cpu/https-nagasuman110-cpu.github.io-coin-toss-website.git
cd messaging-app
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create .env file
```bash
cp .env.example .env
```

### 4. Start the server
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

### 5. Open in browser
```
http://localhost:3000
```

## Usage

1. **Enter your username** in the login screen
2. **Click "Join Chat"** to connect
3. **Select a user** from the online users list on the left
4. **Type a message** and press Enter or click Send
5. **See real-time updates** as others join/leave

## Deployment

### Deploy to Heroku

```bash
# Login to Heroku
heroku login

# Create a new app
heroku create your-app-name

# Push to Heroku
git push heroku messaging-app:main

# Open the app
heroku open
```

### Deploy to Vercel (Frontend only)

```bash
vercel --prod
```

### Deploy to Railway

1. Connect your GitHub repository
2. Select the branch with messaging app code
3. Add environment variables in Railway dashboard
4. Deploy!

## API Endpoints

### REST API

- `GET /api/health` - Server health check
- `GET /api/users` - Get list of online users
- `GET /api/messages` - Get recent messages
- `POST /api/register` - Register a new user

### Socket.io Events

**Client → Server:**
- `user_join` - Join the chat
- `send_message` - Send a message
- `typing` - User is typing
- `stop_typing` - User stopped typing
- `mark_read` - Mark message as read

**Server → Client:**
- `user_online` - User came online
- `user_offline` - User went offline
- `receive_message` - New message received
- `new_message` - Message broadcast
- `user_typing` - Someone is typing
- `user_stop_typing` - Someone stopped typing
- `message_read` - Message was read

## File Structure

```
.
├── server.js              # Main server file
├── package.json           # Dependencies
├── .env.example           # Environment variables template
├── README.md              # This file
└── public/
    ├── index.html         # Main HTML file
    ├── style.css          # Styling
    ├── app.js             # Client-side JavaScript
    └── manifest.json      # PWA manifest (optional)
```

## Features in Detail

### Real-time Messaging
- Messages are sent instantly using WebSocket
- No page refresh needed
- Works on any device with a browser

### Online Status
- See which users are currently online
- Online count displayed in header
- Visual indicators (green dot for online)

### Typing Indicators
- See when someone is typing
- Automatic timeout after 3 seconds of inactivity
- Smooth animations

### Push Notifications
- Get desktop notifications on new messages
- Requires browser notification permission
- Works even when tab is in background

### Message History
- Last 50 messages stored in memory
- Persists during session
- Optional: Enable MongoDB for permanent storage

## Future Enhancements

- [ ] Message encryption
- [ ] File sharing
- [ ] Group chats
- [ ] User profiles with avatars
- [ ] Message reactions/emojis
- [ ] Voice messages
- [ ] Video call support
- [ ] Message search
- [ ] Dark mode
- [ ] Database persistence

## Troubleshooting

### Messages not sending?
- Check if server is running (http://localhost:3000)
- Verify WebSocket connection in browser console
- Make sure a user is selected

### Notifications not working?
- Grant notification permission in browser
- Check browser notification settings
- Ensure browser supports Web Notifications API

### Users not showing up?
- Verify Socket.io connection
- Check server console for errors
- Try refreshing the page

## Security Notes

⚠️ **Important:** This is a demo application. For production use:

1. Add proper authentication (JWT, OAuth)
2. Implement SSL/TLS encryption
3. Add message validation and sanitization
4. Use a secure database
5. Implement rate limiting
6. Add user permissions and roles
7. Enable CORS properly
8. Sanitize all user inputs

## License

MIT License - feel free to use and modify!

## Support

For issues and questions, please open an issue on GitHub.

## Author

Created by nagasuman110-cpu

---

**Happy Chatting! 💬**
