require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// --Initialize Express App--
const app = express();

// --Connect to Database--
connectDB();

// Trust proxy (important for rate limiting behind reverse proxies like Render)
app.set('trust proxy', 1);

// Rate limiting - prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all API routes
app.use('/api/', limiter);

// Security middleware
app.use(helmet());

// --Cors Configuration--
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

// --Body Parser Middleware--
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --Requesting Logging Middleware (development)--
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// --Root Route--
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to FlowAI API',
    version: '1.0.0',
    endpoints: {
      askAI: 'POST /api/ask-ai',
      save: 'POST /api/save',
      getConversations: 'GET /api/conversations',
      deleteConversation: 'DELETE /api/conversations/:id',
      clearAll: 'DELETE /api/conversations',
      health: 'GET /health',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('=================================');
  console.log(`🚀 FlowAI Backend Server Running`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`⏰ Started at: ${new Date().toLocaleString()}`);
  console.log('=================================');
});
