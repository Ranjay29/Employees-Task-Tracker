const express = require('express');
const Task = require('../models/Task');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get tasks for the logged-in user
router.get('/', auth, async (req, res) => {
  try {
    let query = {};

    // If user is not admin, only get their assigned tasks
    if (req.userRole !== 'admin') {
      query.assignedTo = req.userId;
    }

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

// Get monthly task stats for the logged-in user
router.get('/stats', auth, async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const targetMonth = month !== undefined ? parseInt(month) : now.getMonth();
    const targetYear = year ? parseInt(year) : now.getFullYear();

    const startOfMonth = new Date(targetYear, targetMonth, 1);
    const endOfMonth = new Date(targetYear, targetMonth + 1, 1);

    const userId = req.userId;

    const completedTasks = await Task.countDocuments({
      assignedTo: userId,
      status: 'completed',
      dueDate: { $gte: startOfMonth, $lt: endOfMonth }
    });

    const totalTasks = await Task.countDocuments({
      assignedTo: userId,
      dueDate: { $gte: startOfMonth, $lt: endOfMonth }
    });

    res.json({
      month: targetMonth + 1,
      year: targetYear,
      stats: {
        userId,
        completedTasks,
        totalTasks,
        completionPercentage: totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(2) : 0
      }
    });
  } catch (err) {
    console.error('Error in user stats:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get a single task
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has access to this task
    if (req.userRole !== 'admin' && task.assignedTo._id.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update task status (users can update their own tasks)
router.put('/:id', auth, async (req, res) => {
  try {
    const { status } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has access to this task
    if (req.userRole !== 'admin' && task.assignedTo.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Validate status
    const validStatuses = ['pending', 'in-progress', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    task.status = status;
    task.updatedAt = Date.now();
    await task.save();

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete task (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});


module.exports = router;
