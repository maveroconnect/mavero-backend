const dotenv = require('dotenv');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Load environment variables
dotenv.config();

// Check MongoDB URI
if (!process.env.MONGODB_URI) {
  console.warn('⚠️ MONGODB_URI not set in .env file');
  console.log('💡 Using default local MongoDB connection');
  process.env.MONGODB_URI = 'mongodb://localhost:27017/mavero';
}

// Import routes
const loginRoute = require('./routes/login');
const signupRoute = require('./routes/signup');
const createRoute = require('./routes/create')
const forgotRoute = require('./routes/forgot')
const getUserRoute = require('./routes/getUser')
const resetRoute = require('./routes/reset')
const verifyRoute = require('./routes/verify')

// Initialize app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
  });

// Routes
app.use('/login', loginRoute);
app.use('/signup', signupRoute);
app.use('/create', createRoute);
app.use('/forgot', forgotRoute);
app.use('/getUser', getUserRoute);
app.use('/reset', resetRoute);
app.use('/verify', verifyRoute);


// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to Mavero API',
    endpoints: {
      login: 'POST /login',
      signup: 'POST /signup',
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: `Route ${req.originalUrl} not found` 
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    success: false, 
    message: err.message || 'Server Error' 
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
});