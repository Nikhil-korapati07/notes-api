const express = require('express');

const notesRoutes = require('./routes/notesRoutes');
const { notFoundHandler } = require('./middleware/notFoundHandler');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Basic JSON body parsing
app.use(express.json());

// Simple health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: { status: 'ok' },
    error: null
  });
});

// Notes routes
app.use('/notes', notesRoutes);

// 404 handler for unknown routes
app.use(notFoundHandler);

// Central error handler (must be last)
app.use(errorHandler);

module.exports = app;

