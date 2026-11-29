require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { initSocket } = require('./src/config/socket');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Inisialisasi WebSocket (Socket.io)
initSocket(server, process.env.CLIENT_URL);

server.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 Server Backend JogjaRute berjalan di port ${PORT}`);
  console.log(`🌐 Endpoint API : http://localhost:${PORT}/api`);
  console.log(`=================================================`);
});