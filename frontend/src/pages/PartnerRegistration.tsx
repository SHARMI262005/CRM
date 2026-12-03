import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Alert, Divider } from '@mui/material';
import axios from 'axios';

export default function PartnerRegistration() {
  const [formData, setFormData] = useState({
    full_name: '', email: '', phone: '', company_name: '', pan_number: '', city: '', why_join: '', referral_code_used: ''
  });
  
  // OTP States
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSendOtp = async () => {
    if (!formData.email) {
      setError('Please enter your email first.');
      return;
    }
    setError('');
    setMessage('');
    try {
      await axios.post('http://127.0.0.1:8000/api/v1/crm/send-otp/', { email: formData.email });
      setOtpSent(true);
      setMessage('OTP sent! Please check your email (or terminal console for demo).');
    } catch (err: any) {
      setError('Failed to send OTP. Email may already be registered or invalid.');
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode) {
      setError('Please enter the OTP.');
      return;
    }
    setError('');
    setMessage('');
    try {
      await axios.post('http://127.0.0.1:8000/api/v1/crm/verify-otp/', { email: formData.email, otp: otpCode });
      setEmailVerified(true);
      setMessage('Email verified successfully! You can now complete your application.');
    } catch (err: any) {
      setError('Invalid OTP or expired. Please try again.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailVerified) {
      setError('Please verify your email before submitting.');
      return;
    }
    try {
      await axios.post('http://127.0.0.1:8000/api/v1/crm/partner-applications/', formData);
      setSubmitted(true);
    } catch (err: any) {
      setError('Registration failed. Please check your inputs or try again.');
    }
  };

  if (submitted) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', p: 4, textAlign: 'center' }}>
        <Box sx={{ bgcolor: '#dcfce7', p: 3, borderRadius: '50%', mb: 3 }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </Box>
        <Typography variant="h3" fontWeight="bold" sx={{ color: '#1e293b', mb: 2 }}>
          Thank you for applying!
        </Typography>
        <Typography variant="h6" sx={{ color: '#475569', maxWidth: 600 }}>
          We will review your application and contact you soon.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, py: 6, bgcolor: '#F8FAFC', minHeight: '100vh', overflowY: 'auto' }}>
      <Paper sx={{ p: 4, width: '100%', maxWidth: 600, borderRadius: 3, mt: 'auto', mb: 'auto' }}>
        <Typography variant="h5" fontWeight="bold" sx={{ mb: 1, color: '#0B2B5C' }}>Join Bizentrix Partner Network</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Become a referral partner and earn commissions for every closed deal.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}

        <Box style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <TextField 
              label="Email Address" 
              type="email" 
              required 
              fullWidth
              value={formData.email} 
              disabled={emailVerified || otpSent}
              onChange={e => setFormData({...formData, email: e.target.value})} 
            />
            {!emailVerified && !otpSent && (
              <Button variant="contained" onClick={handleSendOtp} sx={{ height: 56, minWidth: 120 }}>
                Send OTP
              </Button>
            )}
          </Box>

          {otpSent && !emailVerified && (
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
              <TextField 
                label="Enter OTP" 
                required 
                fullWidth
                value={otpCode} 
                onChange={e => setOtpCode(e.target.value)} 
              />
              <Button variant="contained" color="success" onClick={handleVerifyOtp} sx={{ height: 56, minWidth: 120 }}>
                Verify
              </Button>
            </Box>
          )}
        </Box>

        <Divider sx={{ mb: 3 }} />

        {emailVerified && (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <TextField label="Full Name" required value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} />
            <TextField label="Phone Number" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            <TextField label="PAN Number" required placeholder="ABCDE1234F" inputProps={{ style: { textTransform: 'uppercase' }, maxLength: 10 }} value={formData.pan_number} onChange={e => setFormData({...formData, pan_number: e.target.value.toUpperCase()})} />
            <TextField label="Company Name (Optional)" value={formData.company_name} onChange={e => setFormData({...formData, company_name: e.target.value})} />
            <TextField label="City" required value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            <TextField label="Why do you want to join?" multiline rows={2} required value={formData.why_join} onChange={e => setFormData({...formData, why_join: e.target.value})} />
            <TextField label="Referral Code (Optional)" value={formData.referral_code_used} onChange={e => setFormData({...formData, referral_code_used: e.target.value})} />
            <Button type="submit" variant="contained" size="large" sx={{ bgcolor: '#0B2B5C', mt: 1, mb: 2 }}>Submit Application</Button>
          </form>
        )}
      </Paper>
    </Box>
  );
}
