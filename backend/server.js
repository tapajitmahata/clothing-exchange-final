require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const app = require('./app');
const Message = require('./models/Message');

connectDB();

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || '*', credentials: true },
});

// --- Socket.io real-time chat ---
const onlineUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  socket.on('identify', (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.userId = userId;
  });

  socket.on('send_message', async (payload) => {
    try {
      const { sender, recipient, text, image, swapRequest } = payload;
      const conversationId = [sender, recipient].sort().join('_');

      const message = await Message.create({ conversationId, sender, recipient, text, image, swapRequest });

      const recipientSocket = onlineUsers.get(recipient);
      if (recipientSocket) io.to(recipientSocket).emit('receive_message', message);
      socket.emit('message_sent', message);
    } catch (err) {
      socket.emit('message_error', { message: 'Failed to send message' });
    }
  });

  socket.on('typing', ({ recipient, isTyping }) => {
    const recipientSocket = onlineUsers.get(recipient);
    if (recipientSocket) io.to(recipientSocket).emit('typing', { from: socket.userId, isTyping });
  });

  socket.on('disconnect', () => {
    if (socket.userId) onlineUsers.delete(socket.userId);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));

process.on('unhandledRejection', (err) => {
  console.error(`Unhandled rejection: ${err.message}`);
  server.close(() => process.exit(1));
});
