require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const { startListening, pool } = require('./db');
const { queue, setIo } = require('./queue');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
        credentials: true
    },
    transports: ['websocket', 'polling'],
    allowEIO3: true
});

setIo(io);  

io.on('connection', (socket) => {
    console.log(`[SOCKET] Client connected: ${socket.id}`);
    socket.on('disconnect', () => {
        console.log(`[SOCKET] Client disconnected: ${socket.id}`);
    });
    socket.on('orderUpdate', (data) => {
        console.log(`[SOCKET] Received orderUpdate from client:`, data);
    });
});

// Health endpoint
app.get('/', (req, res) => {
    res.json({ status: 'Real-time Orders Server Running', timestamp: new Date().toISOString() });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
    await pool.end();
    await queue.close();
    process.exit(0);
});

startListening().catch(console.error);

const port = process.env.PORT || 3000;
server.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});

module.exports = { io };  // Not needed now, but for modularity