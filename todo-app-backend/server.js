const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB and start server after successful connection
mongoose.set('strictQuery', false);

const startServer = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/todo-app';
  try {
    await mongoose.connect(mongoUri);

    const db = mongoose.connection;
    db.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });
    db.once('open', () => {
      console.log('MongoDB connected successfully');
    });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    // Exit process with failure. In production you might retry.
    process.exit(1);
  }
};

startServer();

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Test route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running' });
});

module.exports = app;
