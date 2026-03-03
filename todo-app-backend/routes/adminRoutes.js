const express = require('express');
const Task = require('../models/Task');
const User = require('../models/User');
const Target = require('../models/Target');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all users (admin only)
router.get('/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Assign a new task to a user (admin only)
router.post('/tasks', adminAuth, async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate } = req.body;

    // Validate input
    if (!title || !assignedTo) {
      return res.status(400).json({ message: 'Title and assignedTo are required' });
    }

    // Check if user exists
    const user = await User.findById(assignedTo);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Create new task
    const task = new Task({
      title,
      description: description || '',
      assignedTo,
      createdBy: req.userId,
      status: 'pending',
      dueDate: dueDate ? new Date(dueDate) : new Date()
    });

    await task.save();

    // Populate references
    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Task assigned successfully',
      task
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all tasks (admin only)
router.get('/tasks', adminAuth, async (req, res) => {
  try {
    let query = {};

    // If a specific date is provided, filter by that date
    const { date } = req.query;
    if (date) {
      const filterDate = new Date(date);
      const startOfDay = new Date(filterDate.getFullYear(), filterDate.getMonth(), filterDate.getDate());
      const endOfDay = new Date(filterDate.getFullYear(), filterDate.getMonth(), filterDate.getDate() + 1);
      
      query.dueDate = {
        $gte: startOfDay,
        $lt: endOfDay
      };
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update task (admin only)
router.put('/tasks/:id', adminAuth, async (req, res) => {
  try {
    const { title, description, status, assignedTo, dueDate } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (assignedTo) task.assignedTo = assignedTo;
    if (dueDate) task.dueDate = new Date(dueDate);

    task.updatedAt = Date.now();
    await task.save();

    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get user task completion statistics (admin only)
router.get('/user-task-stats', adminAuth, async (req, res) => {
  try {
    const { month, year } = req.query;
    
    // Get current month and year if not provided
    const now = new Date();
    // month comes as 0-11 from frontend, we use it directly
    const targetMonth = month !== undefined ? parseInt(month) : now.getMonth();
    const targetYear = year ? parseInt(year) : now.getFullYear();
    
    // Get start and end of the target month
    const startOfMonth = new Date(targetYear, targetMonth, 1);
    const endOfMonth = new Date(targetYear, targetMonth + 1, 1);

    // Get all users
    const users = await User.find({ role: 'user' }).select('_id name email');

    if (users.length === 0) {
      return res.json({
        month: targetMonth + 1,
        year: targetYear,
        stats: []
      });
    }

    // Get task stats for each user for the month
    const userStats = [];

    for (const user of users) {
      try {
        const completedTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: 'completed',
          dueDate: {
            $gte: startOfMonth,
            $lt: endOfMonth
          }
        });

        const totalTasks = await Task.countDocuments({
          assignedTo: user._id,
          dueDate: {
            $gte: startOfMonth,
            $lt: endOfMonth
          }
        });

        // Get target for this user and month
        const targetData = await Target.findOne({
          userId: user._id,
          month: targetMonth,
          year: targetYear
        });

        const monthlyTarget = targetData ? targetData.targetTasks : 20; // Default target is 20

        userStats.push({
          userId: user._id,
          name: user.name,
          email: user.email,
          completedTasks,
          totalTasks,
          monthlyTarget,
          completionPercentage: totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(2) : 0,
          targetAchievementPercentage: ((completedTasks / monthlyTarget) * 100).toFixed(2)
        });
      } catch (userErr) {
        console.error(`Error processing user ${user._id}:`, userErr);
      }
    }

    res.json({
      month: targetMonth + 1,
      year: targetYear,
      stats: userStats
    });
  } catch (err) {
    console.error('Error in user-task-stats:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Set or update target for a user (admin only)
router.post('/targets', adminAuth, async (req, res) => {
  try {
    const { userId, month, year, targetTasks } = req.body;

    // Validate input
    if (!userId || month === undefined || !year || !targetTasks) {
      return res.status(400).json({ message: 'userId, month, year, and targetTasks are required' });
    }

    const parsedMonth = parseInt(month);
    const parsedYear = parseInt(year);
    const parsedTargetTasks = parseInt(targetTasks);

    if (parsedTargetTasks < 1) {
      return res.status(400).json({ message: 'targetTasks must be at least 1' });
    }

    if (parsedMonth < 0 || parsedMonth > 11) {
      return res.status(400).json({ message: 'Month must be between 0 and 11' });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find and update or create target using findOneAndUpdate with upsert
    const target = await Target.findOneAndUpdate(
      {
        userId,
        month: parsedMonth,
        year: parsedYear
      },
      {
        $set: {
          targetTasks: parsedTargetTasks,
          updatedAt: Date.now()
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    ).populate('userId', 'name email');

    res.status(201).json({
      message: 'Target set successfully',
      target
    });
  } catch (err) {
    console.error('Target update error:', err);
    if (err.code === 11000 || err.message.includes('duplicate')) {
      return res.status(400).json({ message: 'Error setting target. Please try again.' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid input: ' + Object.values(err.errors).map(e => e.message).join(', ') });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get target for a specific user and month (admin only)
router.get('/targets/:userId', adminAuth, async (req, res) => {
  try {
    const { month, year } = req.query;
    const { userId } = req.params;

    // Validate input
    if (month === undefined || !year) {
      return res.status(400).json({ message: 'month and year query parameters are required' });
    }

    const target = await Target.findOne({
      userId,
      month: parseInt(month),
      year: parseInt(year)
    }).populate('userId', 'name email');

    if (!target) {
      // Return default target if not found
      return res.json({
        target: null,
        defaultTarget: 20 // Default target
      });
    }

    res.json({ target });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all targets for a specific month (admin only)
router.get('/targets-month', adminAuth, async (req, res) => {
  try {
    const { month, year } = req.query;

    if (month === undefined || !year) {
      return res.status(400).json({ message: 'month and year query parameters are required' });
    }

    const targets = await Target.find({
      month: parseInt(month),
      year: parseInt(year)
    }).populate('userId', '_id name email');

    res.json({ targets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update target (admin only)
router.put('/targets/:targetId', adminAuth, async (req, res) => {
  try {
    const { targetTasks } = req.body;
    const { targetId } = req.params;

    if (!targetTasks || targetTasks < 1) {
      return res.status(400).json({ message: 'targetTasks must be at least 1' });
    }

    const target = await Target.findByIdAndUpdate(
      targetId,
      {
        targetTasks,
        updatedAt: Date.now()
      },
      { new: true }
    ).populate('userId', 'name email');

    if (!target) {
      return res.status(404).json({ message: 'Target not found' });
    }

    res.json({
      message: 'Target updated successfully',
      target
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete target (admin only)
router.delete('/targets/:targetId', adminAuth, async (req, res) => {
  try {
    const target = await Target.findByIdAndDelete(req.params.targetId);

    if (!target) {
      return res.status(404).json({ message: 'Target not found' });
    }

    res.json({
      message: 'Target deleted successfully',
      target
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
