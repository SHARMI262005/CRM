import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Chip, Grid, Card, CardContent } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';

export default function PartnerDashboard() {
  const [referrals, setReferrals] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<any[]>([]);
  const [myProfile, setMyProfile] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [newRef, setNewRef] = useState({ prospect_company: '', contact_person: '', phone_email: '', requirement: '' });

  const fetchData = async () => {
    try {
      // Because of our strict role-based get_queryset isolation, 
      // this only returns data for the logged-in partner.
      const refRes = await axios.get('http://127.0.0.1:8000/api/v1/partners/referrals/');
      const comRes = await axios.get('http://127.0.0.1:8000/api/v1/commissions/commissions/');
      const profRes = await axios.get('http://127.0.0.1:8000/api/v1/partners/partners/');
      
      setReferrals(refRes.data);
      setCommissions(comRes.data);
      const profiles = profRes.data.results || profRes.data;
      if (profiles.length > 0) {
        setMyProfile(profiles[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async () => {
    try {
      // Backend automatically maps `submitting_partner` to the logged in user
      await axios.post('http://127.0.0.1:8000/api/v1/partners/referrals/', {
        ...newRef,
        referral_id: `REF-${Math.floor(Math.random() * 10000)}`
      });
      setOpen(false);
      setNewRef({ prospect_company: '', contact_person: '', phone_email: '', requirement: '' });
      fetchData();
      alert('Referral submitted successfully! It is now under review.');
    } catch (err: any) {
      console.error(err);
      alert('Failed to submit referral: ' + (err.response?.data ? JSON.stringify(err.response.data) : err.message));
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, mt: 2 }}>
        <Typography variant="h5" fontWeight="bold">Partner Referral Portal</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {myProfile && myProfile.referral_code && (
            <Chip 
              label={`My Referral Code: ${myProfile.referral_code}`} 
              color="primary" 
              variant="outlined" 
              sx={{ fontWeight: 'bold', fontSize: '1rem', p: 1 }} 
            />
          )}
          <Button variant="contained" startIcon={<AddIcon />} sx={{ bgcolor: '#3A60D0', textTransform: 'none' }} onClick={() => setOpen(true)}>Submit Referral</Button>
        </Box>
      </Box>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card>
             <CardContent>
               <Typography color="textSecondary" gutterBottom>Total Referrals</Typography>
               <Typography variant="h4">{referrals.length}</Typography>
             </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
             <CardContent>
               <Typography color="textSecondary" gutterBottom>Approved Referrals</Typography>
               <Typography variant="h4">{referrals.filter(r => r.status === 'APPROVED').length}</Typography>
             </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
             <CardContent>
               <Typography color="textSecondary" gutterBottom>Commissions Earned</Typography>
               <Typography variant="h4" color="green">
                 ₹{commissions.reduce((acc, curr) => acc + parseFloat(curr.calculated_amount), 0).toLocaleString()}
               </Typography>
             </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>My Referrals</Typography>
      <TableContainer component={Paper} sx={{ borderRadius: 2, mb: 4 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell><b>ID</b></TableCell>
              <TableCell><b>Company</b></TableCell>
              <TableCell><b>Contact</b></TableCell>
              <TableCell><b>Status</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {referrals.map((r: any) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.referral_id}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>{r.prospect_company}</TableCell>
                <TableCell>{r.contact_person}</TableCell>
                <TableCell>
                  <Chip label={r.status} size="small" color={r.status === 'APPROVED' ? 'success' : (r.status === 'UNDER_REVIEW' ? 'warning' : 'default')} />
                </TableCell>
              </TableRow>
            ))}
            {referrals.length === 0 && <TableRow><TableCell colSpan={4} align="center">No referrals yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
      
      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>My Commissions</Typography>
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell><b>Deal Value</b></TableCell>
              <TableCell><b>Commission Earned</b></TableCell>
              <TableCell><b>Status</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {commissions.map((c: any) => (
              <TableRow key={c.id} hover>
                <TableCell>₹{c.base_amount}</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'green' }}>₹{c.calculated_amount}</TableCell>
                <TableCell>
                  <Chip label={c.status} size="small" color={c.status === 'PAID' ? 'success' : 'primary'} />
                </TableCell>
              </TableRow>
            ))}
            {commissions.length === 0 && <TableRow><TableCell colSpan={3} align="center">No commissions earned yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Submit New Referral</DialogTitle>
        <DialogContent>
          <TextField fullWidth margin="dense" label="Prospect Company" value={newRef.prospect_company} onChange={e => setNewRef({...newRef, prospect_company: e.target.value})} />
          <TextField fullWidth margin="dense" label="Contact Person" value={newRef.contact_person} onChange={e => setNewRef({...newRef, contact_person: e.target.value})} />
          <TextField fullWidth margin="dense" label="Phone/Email" value={newRef.phone_email} onChange={e => setNewRef({...newRef, phone_email: e.target.value})} />
          <TextField fullWidth margin="dense" label="Business Requirement" multiline rows={3} value={newRef.requirement} onChange={e => setNewRef({...newRef, requirement: e.target.value})} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" sx={{ bgcolor: '#3A60D0' }} onClick={handleSubmit}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
