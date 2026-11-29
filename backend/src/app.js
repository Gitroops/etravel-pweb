const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Health Check Endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'JogjaRute E-Travel API',
    status: 'Running',
    timestamp: new Date().toISOString()
  });
});

// Seluruh API Endpoint
app.use('/api', apiRoutes);

// Error Middlewares
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;