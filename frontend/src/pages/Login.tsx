import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Alert, Divider, InputAdornment, IconButton } from '@mui/material';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/v1/auth/token/', { username, password });
      await login(response.data.access);
    } catch (err) {
      setError('Invalid credentials or unauthorized.');
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/v1/users/auth/google/', { credential: credentialResponse.credential });
      await login(response.data.access);
    } catch (err) {
      setError('Google login failed. Are you authorized?');
    }
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      bgcolor: '#F3F6F9',
      borderRadius: '8px',
      '& fieldset': { border: '1px solid transparent' },
      '&:hover fieldset': { border: '1px solid #E2E8F0' },
      '&.Mui-focused fieldset': { border: '1px solid #3A60D0' }
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      bgcolor: '#F8FAFC' 
    }}>
      <Paper elevation={0} sx={{ 
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        width: '100%', 
        maxWidth: 900, 
        minHeight: 500,
        borderRadius: 4, 
        overflow: 'hidden', 
        boxShadow: '0px 10px 40px rgba(0, 0, 0, 0.08)'
      }}>
        
        {/* Left Side (Branding Panel) */}
        <Box sx={{ 
          width: { xs: '100%', md: '45%' }, 
          bgcolor: '#FAFAFA', 
          borderRight: { md: '1px solid #F1F5F9' },
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          p: 5,
          textAlign: 'center'
        }}>
          <img src="/bizentrix-logo.jpg" alt="Bizentrix Logo" style={{ width: 72, height: 72, borderRadius: 16, marginBottom: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
          <Typography variant="h5" fontWeight="800" color="#0F172A" sx={{ mb: 1, letterSpacing: '-0.5px' }}>
            Bizentrix CRM
          </Typography>
          <Typography variant="body2" color="#64748B" sx={{ lineHeight: 1.6 }}>
            Enterprise Partner & Sales CRM.<br/>Secure, reliable, and integrated business workflows.
          </Typography>
        </Box>

        {/* Right Side (Login Form) */}
        <Box sx={{ 
          width: { xs: '100%', md: '55%' }, 
          bgcolor: '#FFFFFF',
          p: { xs: 4, md: 6 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          
          <Typography variant="h5" fontWeight="bold" color="#0F172A" sx={{ mb: 0.5 }}>
            Sign In
          </Typography>
          <Typography variant="body2" color="#64748B" sx={{ mb: 4 }}>
            Access your enterprise workspace
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleLogin} style={{ width: '100%' }}>
            
            {/* Email Field */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="caption" fontWeight="bold" color="#64748B" sx={{ mb: 1, display: 'block', letterSpacing: '0.5px' }}>
                USERNAME / EMAIL
              </Typography>
              <TextField 
                fullWidth variant="outlined" 
                value={username} onChange={e => setUsername(e.target.value)}
                placeholder="admin@example.com"
                sx={inputSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineIcon sx={{ color: '#94A3B8', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {/* Password Field */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" fontWeight="bold" color="#64748B" sx={{ letterSpacing: '0.5px' }}>
                  PASSWORD
                </Typography>
                <Link to="/forgot-password" style={{ color: '#3A60D0', textDecoration: 'none', fontSize: '0.75rem', fontWeight: 600 }}>
                  Forgot password?
                </Link>
              </Box>
              <TextField 
                fullWidth type={showPassword ? 'text' : 'password'} variant="outlined" 
                value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                sx={inputSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon sx={{ color: '#94A3B8', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                        {showPassword ? <VisibilityOff sx={{ color: '#94A3B8', fontSize: 18 }} /> : <Visibility sx={{ color: '#94A3B8', fontSize: 18 }} />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Box>

            <Button 
              fullWidth variant="contained" type="submit" size="large" 
              sx={{ py: 1.5, bgcolor: '#1D4ED8', '&:hover': { bgcolor: '#1E40AF' }, textTransform: 'none', fontSize: 16, borderRadius: 2, fontWeight: 600, boxShadow: 'none' }}
            >
              Sign In
            </Button>
            
          </form>

          <Box sx={{ display: 'flex', alignItems: 'center', my: 3 }}>
            <Divider sx={{ flexGrow: 1 }} />
            <Typography variant="caption" sx={{ px: 2, color: '#94A3B8', fontWeight: 500 }}>OR</Typography>
            <Divider sx={{ flexGrow: 1 }} />
          </Box>
          
          <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google Authentication Failed')}
              useOneTap
              shape="rectangular"
              size="large"
              width="350px"
              theme="outline"
            />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Typography variant="body2" color="text.secondary">
              Want to join our Referral Partner Network?{' '}
              <Link to="/partner-registration" style={{ color: '#1D4ED8', textDecoration: 'none', fontWeight: 600 }}>
                Apply here
              </Link>
            </Typography>
          </Box>

        </Box>
      </Paper>
    </Box>
  );
}




