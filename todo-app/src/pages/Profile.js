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
  CircularProgress,
  Alert,
  TextField,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Profile.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function Profile({ userRole, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    role: '',
    _id: ''
  });
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [editData, setEditData] = useState({
    name: '',
    email: ''
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [openChangePassword, setOpenChangePassword] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    setLoading(true);
    setError('');
    try {
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      const response = await axios.get(`${API_URL}/auth/profile`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Profile data received:', response.data);
      
      setUserData(response.data);
      setEditData({
        name: response.data.name,
        email: response.data.email
      });
      // Load profile photo from localStorage if exists
      const savedPhoto = localStorage.getItem(`profilePhoto_${userId}`);
      if (savedPhoto) {
        setProfilePhoto(savedPhoto);
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch profile data');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result);
        // Save to localStorage
        localStorage.setItem(`profilePhoto_${userId}`, reader.result);
        setSuccess('Profile photo updated');
        setTimeout(() => setSuccess(''), 2000);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async () => {
    if (!editData.name || !editData.email) {
      setError('Name and email are required');
      return;
    }

    try {
      await axios.put(
        `${API_URL}/auth/profile`,
        {
          name: editData.name,
          email: editData.email
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUserData({
        ...userData,
        name: editData.name,
        email: editData.email
      });
      setSuccess('Profile updated successfully');
      setIsEditingProfile(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleChangePassword = async () => {
    if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
      setError('All password fields are required');
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (passwords.newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }

    try {
      await axios.post(
        `${API_URL}/auth/change-password`,
        {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Password changed successfully');
      setOpenChangePassword(false);
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    }
  };

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  const getInitials = (name) => {
    if (!name) return (userRole === 'admin' ? 'A' : 'U');
    return name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <AppBar position="static" className="app-header-gradient">
        <Toolbar>
          <Button color="inherit" onClick={handleGoBack} startIcon={<ArrowBackIcon />}>
            Back
          </Button>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, textAlign: 'center' }}>
            My Profile
          </Typography>
          <Button color="inherit" onClick={onLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ py: 4 }} className="app-container fade-in">
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

        {/* Profile Photo Section */}
        <Card className="card-root" sx={{ mb: 3, textAlign: 'center' }}>
          <CardContent>
            <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  fontSize: '3rem',
                  background: 'linear-gradient(90deg, #4f46e5 0%, #06b6d4 100%)',
                  margin: '0 auto'
                }}
                src={profilePhoto}
              >
                {!profilePhoto && getInitials(editData.name)}
              </Avatar>
              <label htmlFor="photo-upload">
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handlePhotoUpload}
                />
                <IconButton
                  color="primary"
                  aria-label="upload picture"
                  component="span"
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    backgroundColor: 'white',
                    border: '2px solid #4f46e5',
                    '&:hover': {
                      backgroundColor: '#f0f9ff'
                    }
                  }}
                >
                  <CameraAltIcon />
                </IconButton>
              </label>
            </Box>
            <Typography variant="caption" color="textSecondary">
              Click camera icon to upload profile photo
            </Typography>
          </CardContent>
        </Card>

        {/* User Details Section */}
        <Card className="card-root" sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Registration Details</Typography>

            {/* Role Badge */}
            <Box sx={{ mb: 3, p: 2, backgroundColor: userRole === 'admin' ? '#fef3c7' : '#dbeafe', borderRadius: 1, border: `2px solid ${userRole === 'admin' ? '#f59e0b' : '#0284c7'}` }}>
              <Typography variant="subtitle2" color="textSecondary">Role</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: userRole === 'admin' ? '#d97706' : '#0284c7', textTransform: 'uppercase', mt: 1 }}>
                {userRole === 'admin' ? '👨‍💼 Admin' : '👤 User'}
              </Typography>
            </Box>

            {/* Registered Information - Read Only or Editable */}
            <Box sx={{ mb: 3, p: 2, backgroundColor: '#f0f9ff', borderRadius: 1, border: '1px solid #0284c7' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0284c7' }}>Registered Information</Typography>
                <Button
                  size="small"
                  variant="outlined"
                  color="primary"
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                >
                  {isEditingProfile ? 'Cancel' : 'Edit'}
                </Button>
              </Box>

              {!isEditingProfile ? (
                // Read-only display
                <>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748b' }}>Registered Name</Typography>
                    <Typography variant="body1" sx={{ mt: 0.5, fontWeight: 500, color: '#1e293b' }}>
                      {userData.name}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748b' }}>Registered Email</Typography>
                    <Typography variant="body1" sx={{ mt: 0.5, fontWeight: 500, color: '#1e293b' }}>
                      {userData.email}
                    </Typography>
                  </Box>
                </>
              ) : (
                // Editable fields
                <>
                  <TextField
                    fullWidth
                    label="Update Name"
                    value={editData.name}
                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    variant="outlined"
                    margin="normal"
                    size="small"
                  />

                  <TextField
                    fullWidth
                    label="Update Email"
                    type="email"
                    value={editData.email}
                    onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    variant="outlined"
                    margin="normal"
                    size="small"
                  />

                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      size="small"
                      onClick={handleUpdateProfile}
                    >
                      Save
                    </Button>
                  </Box>
                </>
              )}
            </Box>

            {/* User ID */}
            <Box sx={{ mt: 3, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
              <Typography variant="subtitle2" color="textSecondary">User ID</Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', mt: 0.5, wordBreak: 'break-all' }}>
                {userData._id}
              </Typography>
            </Box>

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              <Button
                variant="outlined"
                color="primary"
                fullWidth
                onClick={() => setOpenChangePassword(true)}
              >
                Change Password
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Help & Support Section */}
        <Card className="card-root">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Help & Support</Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
              Need assistance? We're here to help! Contact our support team for any questions or issues.
            </Typography>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => window.open('mailto:support@example.com?subject=Help Request')}
            >
              📧 Email Support
            </Button>
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" color="textSecondary" sx={{ display: 'block' }}>
                Support Email: support@example.com
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Available 24/7 for your assistance
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>

      {/* Change Password Dialog */}
      <Dialog open={openChangePassword} onClose={() => setOpenChangePassword(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Current Password"
            type="password"
            margin="normal"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
          />
          <TextField
            fullWidth
            label="New Password"
            type="password"
            margin="normal"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
          />
          <TextField
            fullWidth
            label="Confirm New Password"
            type="password"
            margin="normal"
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenChangePassword(false)}>Cancel</Button>
          <Button onClick={handleChangePassword} variant="contained" color="primary">
            Change Password
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
