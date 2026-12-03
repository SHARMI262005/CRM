import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Alert } from '@mui/material';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function ResetPassword() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setStatus('error');
      setMsg("Passwords don't match.");
      return;
    }
    if (password.length < 8) {
      setStatus('error');
      setMsg("Password must be at least 8 characters long.");
      return;
    }

    setStatus('loading');
    setMsg('');
    
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/v1/users/auth/password-reset-confirm/', {
        uid, token, new_password: password
      });
      setStatus('success');
      setMsg(res.data.message || 'Password reset successfully.');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setStatus('error');
      setMsg(err.response?.data?.error || 'Failed to reset password. Link may be invalid or expired.');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: '#F4F7FE' }}>
      <Paper sx={{ width: 450, borderRadius: 2, overflow: 'hidden', boxShadow: '0px 10px 30px rgba(0,0,0,0.05)', p: 4 }}>
        <Typography variant="h5" fontWeight="bold" mb={1} color="#1E293B" textAlign="center">
          Reset Password
        </Typography>
        <Typography variant="body2" mb={4} color="text.secondary" textAlign="center">
          Enter your new password below.
        </Typography>

        {status === 'success' && <Alert severity="success" sx={{ mb: 3 }}>{msg} Redirecting to login...</Alert>}
        {status === 'error' && <Alert severity="error" sx={{ mb: 3 }}>{msg}</Alert>}

        {status !== 'success' && (
          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <TextField 
              fullWidth label="New Password" type="password" variant="outlined" margin="normal"
              value={password} onChange={e => setPassword(e.target.value)}
              disabled={status === 'loading'}
            />
            <TextField 
              fullWidth label="Confirm Password" type="password" variant="outlined" margin="normal"
              value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
              disabled={status === 'loading'}
            />
            <Button 
              fullWidth variant="contained" type="submit" size="large" 
              sx={{ mt: 3, py: 1.5, bgcolor: '#3A60D0', textTransform: 'none', fontSize: 16 }}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Saving...' : 'Reset Password'}
            </Button>
          </form>
        )}

        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Link to="/login" style={{ textDecoration: 'none', color: '#3A60D0', fontSize: '0.9rem', fontWeight: 600 }}>
            Back to Login
          </Link>
        </Box>
      </Paper>
    </Box>
  );
}
