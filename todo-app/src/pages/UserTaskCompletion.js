import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  AppBar,
  Toolbar,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Avatar from '@mui/material/Avatar';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function UserTaskCompletion({ onLogout }) {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [achievementPopup, setAchievementPopup] = useState({ open: false, userName: '' });
  const [targetDialog, setTargetDialog] = useState({ open: false, userId: null, currentTarget: 20, newTarget: 20 });
  const [userRole, setUserRole] = useState('');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const profileName = localStorage.getItem('name') || '';
  const role = localStorage.getItem('role') || '';

  useEffect(() => {
    setUserRole(role);
    fetchUserStats();
  }, [selectedMonth, selectedYear]);

  const fetchUserStats = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(
        `${API_URL}/admin/user-task-stats?month=${selectedMonth}&year=${selectedYear}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (response.data && response.data.stats) {
        setStats(response.data.stats);
        // Check for achievements
        response.data.stats.forEach((user) => {
          if (parseInt(user.targetAchievementPercentage) >= 100) {
            // Show achievement popup for each user that achieved 100%
            setAchievementPopup({ open: true, userName: user.name });
          }
        });
      } else {
        setError('No data received from server');
      }
    } catch (err) {
      console.error('Full error:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch task statistics';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTarget = async () => {
    const newTargetValue = parseInt(targetDialog.newTarget);
    
    if (!targetDialog.userId || !newTargetValue || newTargetValue < 1) {
      setError('Please enter a valid target (minimum 1)');
      return;
    }

    try {
      // Find the target ID from stats
      const userStat = stats.find(s => s.userId === targetDialog.userId);
      if (!userStat) {
        setError('User not found in stats');
        return;
      }

      const response = await axios.post(
        `${API_URL}/admin/targets`,
        {
          userId: targetDialog.userId,
          month: selectedMonth,
          year: selectedYear,
          targetTasks: newTargetValue
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.status === 201 || response.status === 200) {
        setTargetDialog({ open: false, userId: null, currentTarget: 20, newTarget: 20 });
        setError(''); // Clear any previous errors
        setSuccess(`Target updated successfully to ${newTargetValue} tasks`);
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
        
        await fetchUserStats(); // Refresh stats
      }
    } catch (err) {
      console.error('Error updating target:', err.response || err);
      const errorMsg = err.response?.data?.message || err.message || 'Failed to update target';
      setError(errorMsg);
      
      // Clear error message after 5 seconds
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const handleBackToDashboard = () => {
    navigate(-1);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  return (
    <>
      <AppBar position="static" sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Employee Task Completion Report
          </Typography>
          <Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {/* Navigation */}
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={handleBackToDashboard}
            variant="outlined"
          >
            Back to Dashboard
          </Button>

          {/* Month and Year Filter */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Month</InputLabel>
              <Select
                value={selectedMonth}
                label="Month"
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {months.map((month, index) => (
                  <MenuItem key={index} value={index}>
                    {month}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 120 }}>
              <InputLabel>Year</InputLabel>
              <Select
                value={selectedYear}
                label="Year"
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                {years.map((year) => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>

        {/* Summary */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Task Completion Summary for {months[selectedMonth]} {selectedYear}
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : stats.length === 0 ? (
          <Typography align="center" color="textSecondary" sx={{ py: 4 }}>
            No users found or no task data available for this period.
          </Typography>
        ) : (
          <>
            {/* Grid View for Summary Cards with Circular Progress */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {stats.map((user) => {
                const achievementPercentage = parseInt(user.targetAchievementPercentage);
                const isAchieved = achievementPercentage >= 100;
                const circleRadius = 45;
                const circumference = 2 * Math.PI * circleRadius;
                const strokeDashoffset = circumference - (achievementPercentage / 100) * circumference;

                return (
                  <Grid item xs={12} sm={6} md={4} key={user.userId}>
                    <Card 
                      sx={{ 
                        background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                        position: 'relative',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
                        }
                      }}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, justifyContent: 'space-between' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ mr: 2, width: 40, height: 40, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                              {getInitials(user.name)}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                {user.name}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                {user.email}
                              </Typography>
                            </Box>
                          </Box>
                          {userRole === 'admin' && (
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => setTargetDialog({
                                open: true,
                                userId: user.userId,
                                currentTarget: user.monthlyTarget,
                                newTarget: user.monthlyTarget
                              })}
                              sx={{ ml: 1 }}
                            >
                              Edit Target
                            </Button>
                          )}
                        </Box>

                        {/* Circular Progress Graph */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', my: 3, position: 'relative' }}>
                          <Box sx={{ position: 'relative', width: 200, height: 200 }}>
                            <svg width="200" height="200" style={{ transform: 'rotate(-90deg)' }}>
                              {/* Background circle */}
                              <circle
                                cx="100"
                                cy="100"
                                r={circleRadius}
                                fill="none"
                                stroke="#e0e0e0"
                                strokeWidth="8"
                              />
                              {/* Progress circle */}
                              <circle
                                cx="100"
                                cy="100"
                                r={circleRadius}
                                fill="none"
                                stroke={isAchieved ? '#4caf50' : achievementPercentage >= 50 ? '#ff9800' : '#f44336'}
                                strokeWidth="8"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                strokeLinecap="round"
                                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                              />
                            </svg>
                            {/* Center text */}
                            <Box
                              sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                textAlign: 'center'
                              }}
                            >
                              <Typography variant="h5" sx={{ fontWeight: 700, color: isAchieved ? '#4caf50' : '#333' }}>
                                {achievementPercentage}%
                              </Typography>
                              <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 0.5 }}>
                                of target
                              </Typography>
                            </Box>
                          </Box>
                        </Box>

                        {/* Achievement Badge */}
                        {isAchieved && (
                          <Box sx={{ textAlign: 'center', mb: 2, mt: -5 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                color: '#4caf50',
                                backgroundColor: '#e8f5e9',
                                borderRadius: '4px',
                                display: 'inline-block'
                              }}
                            >
                              ✓ Target Achieved
                            </Typography>
                          </Box>
                        )}

                        {/* Task Stats */}
                        <Box sx={{ mt: 2, p: 2, backgroundColor: 'white', borderRadius: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="textSecondary">Completed:</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#4caf50' }}>
                              {user.completedTasks}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="textSecondary">Monthly Target:</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {user.monthlyTarget}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="textSecondary">Total Assigned:</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {user.totalTasks}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" color="textSecondary">Completion Rate:</Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                color: user.completionPercentage >= 80 ? '#4caf50' : user.completionPercentage >= 50 ? '#ff9800' : '#f44336'
                              }}
                            >
                              {user.completionPercentage}%
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {/* Table View */}
            <TableContainer component={Paper} sx={{ mt: 4 }}>
              <Table>
                <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Employee Name</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>Completed Tasks</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>Monthly Target</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>Total Tasks</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>Completion %</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>Target Achievement %</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stats.map((user) => (
                    <TableRow key={user.userId} sx={{ '&:hover': { backgroundColor: '#f9f9f9' } }}>
                      <TableCell sx={{ fontWeight: 500 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                            {getInitials(user.name)}
                          </Avatar>
                          {user.name}
                        </Box>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell align="center" sx={{ color: '#4caf50', fontWeight: 600 }}>
                        {user.completedTasks}
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>
                        {user.monthlyTarget}
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>
                        {user.totalTasks}
                      </TableCell>
                      <TableCell
                        align="center"
                        sx={{
                          fontWeight: 600,
                          color: user.completionPercentage >= 80 ? '#4caf50' : user.completionPercentage >= 50 ? '#ff9800' : '#f44336'
                        }}
                      >
                        {user.completionPercentage}%
                      </TableCell>
                      <TableCell
                        align="center"
                        sx={{
                          fontWeight: 600,
                          color: parseInt(user.targetAchievementPercentage) >= 100 ? '#4caf50' : parseInt(user.targetAchievementPercentage) >= 50 ? '#ff9800' : '#f44336'
                        }}
                      >
                        {user.targetAchievementPercentage}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Container>

      {/* Achievement Popup Dialog */}
      <Dialog 
        open={achievementPopup.open} 
        onClose={() => setAchievementPopup({ open: false, userName: '' })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ textAlign: 'center', background: 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)', color: 'white', fontWeight: 600 }}>
          🎉 Congratulation!
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            {achievementPopup.userName}
          </Typography>
          <Typography variant="body1" sx={{ color: '#4caf50', fontWeight: 600 }}>
            You have achieved the monthly target!
          </Typography>
          <Typography variant="body2" sx={{ mt: 2, color: 'textSecondary' }}>
            Great work! Keep up the excellent performance.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button 
            onClick={() => setAchievementPopup({ open: false, userName: '' })}
            variant="contained"
            sx={{ background: 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)' }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Target Dialog (Admin Only) */}
      <Dialog 
        open={targetDialog.open} 
        onClose={() => setTargetDialog({ open: false, userId: null, currentTarget: 20, newTarget: 20 })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600 }}>
          Edit Monthly Target
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Current Target: <strong>{targetDialog.currentTarget} tasks</strong>
          </Typography>
          <TextField
            label="New Target (number of tasks)"
            type="number"
            value={targetDialog.newTarget}
            onChange={(e) => setTargetDialog({ ...targetDialog, newTarget: e.target.value })}
            fullWidth
            variant="outlined"
            inputProps={{ min: 1 }}
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTargetDialog({ open: false, userId: null, currentTarget: 20, newTarget: 20 })}>
            Cancel
          </Button>
          <Button 
            onClick={handleUpdateTarget}
            variant="contained"
            sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
          >
            Update Target
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
