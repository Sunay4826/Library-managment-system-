// Main server file
require('dotenv').config(); // Load environment variables first
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB } = require('./config/database');

// Import routes
const studentRoutes = require('./routes/studentRoutes');
const bookRoutes = require('./routes/bookRoutes');
const libraryRoutes = require('./routes/libraryRoutes');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Dashboard stats route
const { getDashboardStats } = require('./controllers/dashboardController');
app.get('/api/dashboard/stats', getDashboardStats);

// Routes
app.use('/api/students', studentRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', libraryRoutes); // Changed from /api/library to /api/borrow

// Root endpoint - informational
app.get('/', (req, res) => {
  res.json({ 
    message: 'Library Management API',
    endpoints: {
      health: '/api/health',
      students: '/api/students',
      books: '/api/books',
      borrow: '/api/borrow'
    },
    note: 'Frontend application runs on http://localhost:3000'
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();
    
    // Start listening
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

