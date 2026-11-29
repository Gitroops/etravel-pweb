const { Server } = require('socket.io');

let ioInstance = null;

function initSocket(httpServer, clientUrl) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: clientUrl || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
    }
  });

  ioInstance.on('connection', (socket) => {
    console.log(`[Socket] Client terhubung: ${socket.id}`);
    socket.on('disconnect', () => {
      console.log(`[Socket] Client terputus: ${socket.id}`);
    });
  });

  return ioInstance;
}

function getIO() {
  if (!ioInstance) {
    throw new Error('Socket.io belum diinisialisasi!');
  }
  return ioInstance;
}

module.exports = { initSocket, getIO };