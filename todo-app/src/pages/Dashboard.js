import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  AppBar,
  Toolbar,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import SearchIcon from '@mui/icons-material/Search';
import ArrowLeftIcon from '@mui/icons-material/ArrowLeft';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import BarChartIcon from '@mui/icons-material/BarChart';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function Dashboard({ userRole, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [openTaskDetails, setOpenTaskDetails] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [searchTitle, setSearchTitle] = useState('');
  const [searchStatus, setSearchStatus] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: new Date().toISOString().split('T')[0]
  });
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  // Profile menu/dialog state
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [openProfileDialog, setOpenProfileDialog] = useState(false);
  const [profileName, setProfileName] = useState(localStorage.getItem('name') || '');
  const [profileEmail, setProfileEmail] = useState(localStorage.getItem('email') || '');
  const [profilePassword, setProfilePassword] = useState('');

  useEffect(() => {
    fetchTasks();
    if (userRole === 'admin') {
      fetchUsers();
    }
  }, [selectedDate]);

  const fetchTasks = async () => {
    setLoading(true);
    setError('');
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const response = await axios.get(`${API_URL}/tasks?date=${dateStr}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await axios.put(
        `${API_URL}/tasks/${taskId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task status');
    }
  };

  const handleAssignTask = async () => {
    if (!formData.title || !formData.assignedTo) {
      setError('Please fill in all fields');
      return;
    }

    try {
      await axios.post(
        `${API_URL}/admin/tasks`,
        {
          title: formData.title,
          description: formData.description,
          assignedTo: formData.assignedTo,
          dueDate: new Date(formData.dueDate).toISOString()
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOpenDialog(false);
      setFormData({ 
        title: '', 
        description: '', 
        assignedTo: '',
        dueDate: new Date().toISOString().split('T')[0]
      });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign task');
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const handleTaskCardClick = (task) => {
    setSelectedTask(task);
    setOpenTaskDetails(true);
  };

  const handleProfileMenuOpen = (e) => {
    navigate('/profile');
  };

  const handleProfileMenuClose = () => {
    setProfileAnchor(null);
  };

  const openProfile = () => {
    navigate('/profile');
  };

  const closeProfile = () => {
    setOpenProfileDialog(false);
  };

  const saveProfile = () => {
    navigate('/profile');
  };

  const getInitials = (name) => {
    if (!name) return (localStorage.getItem('role') || 'U').charAt(0).toUpperCase();
    return name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handlePreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const handleToday = () => {
    setSelectedDate(new Date());
  };

  // Filter tasks based on search criteria
  const filteredTasks = tasks.filter((task) => {
    const titleMatch = task.title.toLowerCase().includes(searchTitle.toLowerCase());
    const statusMatch = searchStatus === '' || task.status === searchStatus;
    return titleMatch && statusMatch;
  });

  return (
    <>
      <AppBar position="static" className="app-header-gradient">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Todo App - {userRole === 'admin' ? 'Admin' : 'User'} Dashboard
          </Typography>

          {/* Search Bar */}
          <Box sx={{ display: 'flex', gap: 2, mr: 2, alignItems: 'center' }}>
            <TextField
              placeholder="Search by title..."
              variant="outlined"
              size="small"
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
              sx={{
                backgroundColor: 'white',
                borderRadius: 1,
                width: 200
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'gray', mr: 1 }} />
                  </InputAdornment>
                ),
              }}
            />

            <FormControl variant="outlined" size="small" sx={{ width: 150, backgroundColor: 'white', borderRadius: 1 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={searchStatus}
                onChange={(e) => setSearchStatus(e.target.value)}
                label="Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="in-progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <IconButton color="inherit" onClick={handleProfileMenuOpen} sx={{ mr: 1 }} aria-controls={Boolean(profileAnchor) ? 'profile-menu' : undefined} aria-haspopup="true">
            <Avatar sx={{ width: 32, height: 32 }}>{getInitials(profileName)}</Avatar>
          </IconButton>

          <Menu id="profile-menu" anchorEl={profileAnchor} open={Boolean(profileAnchor)} onClose={handleProfileMenuClose} keepMounted>
            <MenuItem onClick={openProfile}>Profile</MenuItem>
            <MenuItem onClick={() => { window.open('mailto:support@example.com'); handleProfileMenuClose(); }}>Help</MenuItem>
            <Divider />
            <MenuItem onClick={() => { handleLogout(); handleProfileMenuClose(); }}>Logout</MenuItem>
          </Menu>

          <Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }} className="app-container fade-in">
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Date Navigation */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          mb: 3, 
          p: 2, 
          backgroundColor: '#f5f5f5',
          borderRadius: 1
        }}>
          <Button 
            startIcon={<ArrowLeftIcon />}
            onClick={handlePreviousDay}
            variant="outlined"
          >
            Previous Day
          </Button>
          
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Tasks for {formatDate(selectedDate)}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              onClick={handleToday}
              variant="outlined"
            >
              Today
            </Button>
            <Button 
              endIcon={<ArrowRightIcon />}
              onClick={handleNextDay}
              variant="outlined"
            >
              Next Day
            </Button>
          </Box>
        </Box>

        {userRole === 'admin' && (
          <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => setOpenDialog(true)}
            >
              Assign New Task
            </Button>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<BarChartIcon />}
              onClick={() => navigate('/user-task-completion')}
            >
              View Employee Performance
            </Button>
          </Box>
        )}

        {userRole !== 'admin' && (
          <Box sx={{ mb: 3 }}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<BarChartIcon />}
              onClick={() => navigate('/my-performance')}
            >
              View My Performance
            </Button>
          </Box>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress />
          </Box>
        ) : tasks.length === 0 ? (
          <Typography align="center" color="textSecondary">
            No tasks assigned for this date.
          </Typography>
        ) : filteredTasks.length === 0 ? (
          <Typography align="center" color="textSecondary">
            No tasks match your search criteria.
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {filteredTasks.map((task) => (
              <Grid item xs={12} sm={6} md={4} key={task._id}>
                <Card className="card-root task-card fade-in" sx={{ cursor: userRole === 'admin' ? 'pointer' : 'default', '&:hover': { boxShadow: userRole === 'admin' ? 6 : 1 } }} onClick={() => userRole === 'admin' && handleTaskCardClick(task)}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                        {task.title}
                      </Typography>
                      <span className={`status-badge status-${task.status}`}>
                        {task.status === 'in-progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                      </span>
                    </Box>
                    <Typography color="textSecondary" variant="body2">
                      {task.description}
                    </Typography>
                    <Box sx={{ mt: 2 }}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Status</InputLabel>
                        <Select
                          value={task.status}
                          label="Status"
                          onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          disabled={userRole === 'admin'}
                        >
                          <MenuItem value="pending">Pending</MenuItem>
                          <MenuItem value="in-progress">In Progress</MenuItem>
                          <MenuItem value="completed">Completed</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                    <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                      Assigned by: {task.createdBy?.name || 'Admin'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Assign Task Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Assign New Task</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Task Title"
            margin="normal"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <TextField
            fullWidth
            label="Description"
            margin="normal"
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <TextField
            fullWidth
            label="Due Date"
            type="date"
            margin="normal"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Assign to User</InputLabel>
            <Select
              value={formData.assignedTo}
              label="Assign to User"
              onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
            >
              {users.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  {user.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAssignTask} variant="contained" color="primary">
            Assign
          </Button>
        </DialogActions>
      </Dialog>

      {/* Task Details Dialog */}
      <Dialog open={openTaskDetails} onClose={() => setOpenTaskDetails(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Task Details</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedTask && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Task Title</Typography>
                <Typography variant="body1">{selectedTask.title}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Description</Typography>
                <Typography variant="body1">{selectedTask.description}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Status</Typography>
                <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>{selectedTask.status}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Assigned To</Typography>
                <Typography variant="body1">{selectedTask.assignedTo?.name || 'Unknown User'}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Due Date</Typography>
                <Typography variant="body1">{formatDateTime(selectedTask.dueDate)}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Assigned Date & Time</Typography>
                <Typography variant="body1">{formatDateTime(selectedTask.createdAt)}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Assigned By</Typography>
                <Typography variant="body1">{selectedTask.createdBy?.name || 'Admin'}</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTaskDetails(false)} variant="contained" color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Profile Dialog */}
      <Dialog open={openProfileDialog} onClose={closeProfile} maxWidth="sm" fullWidth>
        <DialogTitle>Profile</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <List>
            <ListItem>
              <ListItemText primary="Name" secondary={
                <TextField fullWidth value={profileName} onChange={(e) => setProfileName(e.target.value)} />
              } />
            </ListItem>
            <ListItem>
              <ListItemText primary="Email" secondary={
                <TextField fullWidth value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} />
              } />
            </ListItem>
            <ListItem>
              <ListItemText primary="Password" secondary={
                <TextField fullWidth type="password" value={profilePassword} onChange={(e) => setProfilePassword(e.target.value)} placeholder="Enter new password" />
              } />
            </ListItem>
            <ListItem>
              <ListItemText primary="Help" secondary={<Button onClick={() => window.open('mailto:support@example.com')}>Contact Support</Button>} />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeProfile}>Cancel</Button>
          <Button onClick={saveProfile} variant="contained" color="primary">Save</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
