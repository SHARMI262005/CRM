import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Alert } from '@mui/material';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    setMsg('');
    
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/v1/users/auth/password-reset/', { email });
      setStatus('success');
      setMsg(res.data.message || 'Reset link sent to your email.');
    } catch (err: any) {
      setStatus('error');
      setMsg(err.response?.data?.error || 'Failed to send reset link.');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: '#F4F7FE' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
         <img src="/bizentrix-logo.jpg" alt="Bizentrix Logo" style={{ width: 48, height: 48, borderRadius: 8 }} />
         <Box>
           <Typography variant="h4" fontWeight="bold" color="#1E293B" sx={{ lineHeight: 1.2 }}>Bizentrix</Typography>
         </Box>
      </Box>

      <Paper sx={{ width: 450, borderRadius: 2, overflow: 'hidden', boxShadow: '0px 10px 30px rgba(0,0,0,0.05)', p: 4 }}>
        <Typography variant="h5" fontWeight="bold" mb={1} color="#1E293B" textAlign="center">
          Forgot Password
        </Typography>
        <Typography variant="body2" mb={4} color="text.secondary" textAlign="center">
          Enter your email and we will send you a reset link.
        </Typography>

        {status === 'success' && <Alert severity="success" sx={{ mb: 3 }}>{msg}</Alert>}
        {status === 'error' && <Alert severity="error" sx={{ mb: 3 }}>{msg}</Alert>}

        {status !== 'success' && (
          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <TextField 
              fullWidth label="Email Address" type="email" variant="outlined" margin="normal"
              value={email} onChange={e => setEmail(e.target.value)}
              disabled={status === 'loading'}
            />
            <Button 
              fullWidth variant="contained" type="submit" size="large" 
              sx={{ mt: 3, py: 1.5, bgcolor: '#3A60D0', textTransform: 'none', fontSize: 16 }}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Sending...' : 'Send Reset Link'}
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
