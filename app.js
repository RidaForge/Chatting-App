const express = require('express');
const app = express();

// server setup with web-socket
const http = require('http');
const server = http.createServer(app);

const { Server } = require('socket.io');
const io = new Server(server);

// Store online users (Map for tracking)
const onlineUsers = new Map(); 
// post req middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.use(express.static('./public'));

// showing pg on frontend
app.get('/', (req, res) => {
    res.render('index');
});

// socket io handler
io.on('connection', (socket) => {
    console.log(' User connected:', socket.id);
    
    // Store user when they connect
    onlineUsers.set(socket.id, socket.id);
    console.log(' Online users:', onlineUsers.size);
    
    // Handle text message
    socket.on('message', (message) => {
        console.log(' Text message:', message);
        socket.broadcast.emit('message', message);
    });
    
    // ========== IMAGE MESSAGE HANDLER (CORRECTED) ==========
    socket.on('image-message', (data) => {
        console.log(' Image message received');
        console.log(' Image data length:', data.imageUrl ? data.imageUrl.length : 0);
        console.log(' With text:', data.message || 'No text');
        
        // Broadcast to ALL other users (except sender)
        socket.broadcast.emit('image-message', data);
        
    });
    
    // Handle disconnection
    socket.on('disconnect', () => {
        console.log(' User disconnected:', socket.id);
        onlineUsers.delete(socket.id);
        console.log('Online users:', onlineUsers.size);
    });
});

server.listen(3000)