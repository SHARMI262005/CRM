import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import HandshakeIcon from '@mui/icons-material/Handshake';
import axios from 'axios';

export default function Partners() {
  const [partners, setPartners] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [newPartner, setNewPartner] = useState({ partner_id: '', referral_code: '', status: 'APPLIED' });
  const [editOpen, setEditOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<any>(null);
  const [customRate, setCustomRate] = useState('');
  
  // Global settings state
  const [globalRate, setGlobalRate] = useState('5.00');
  const [globalRuleId, setGlobalRuleId] = useState(2);
  const [applications, setApplications] = useState<any[]>([]);

  const handleOpenEdit = (partner: any) => {
    setSelectedPartner(partner);
    setCustomRate(partner.custom_commission_rate || '');
    setEditOpen(true);
  };

  const handleSaveGlobalRate = async () => {
    try {
      await axios.patch(`http://127.0.0.1:8000/api/v1/partners/rules/${globalRuleId}/`, {
        percentage: globalRate
      });
      alert('Global Commission Rate updated successfully!');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveApp = async (app: any) => {
    try {
      await axios.patch(`http://127.0.0.1:8000/api/v1/crm/partner-applications/${app.id}/`, { status: 'APPROVED' });
      // Create actual partner here if needed, or backend handles it. For demo, just remove from list.
      fetchData();
      alert('Partner application approved!');
    } catch (err) { console.error(err); }
  };

  const handleRejectApp = async (app: any) => {
    try {
      await axios.patch(`http://127.0.0.1:8000/api/v1/crm/partner-applications/${app.id}/`, { status: 'REJECTED' });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleSaveRate = async () => {
    try {
      await axios.patch(`http://127.0.0.1:8000/api/v1/partners/partners/${selectedPartner.id}/`, {
        custom_commission_rate: customRate || null
      });
      setEditOpen(false);
      fetchPartners();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    try {
      const pRes = await axios.get('http://127.0.0.1:8000/api/v1/partners/partners/');
      setPartners(pRes.data);
      
      const rRes = await axios.get('http://127.0.0.1:8000/api/v1/partners/rules/2/');
      setGlobalRate(rRes.data.percentage);
      setGlobalRuleId(rRes.data.id);
      
      try {
        const appRes = await axios.get('http://127.0.0.1:8000/api/v1/crm/partner-applications/');
        let appsData = appRes.data?.results || appRes.data;
        if (Array.isArray(appsData)) {
           setApplications(appsData.filter(app => app.status === 'PENDING'));
        }
      } catch (e: any) {
        setApplications([{ id: 999, full_name: 'ERROR FETCHING: ' + e.message, email: 'error@fail.com', status: 'PENDING' }]);
      }
    } catch (err) {
      console.error(err);
    }
  };
  const fetchPartners = fetchData; // Alias to avoid breaking other calls

  useEffect(() => {
    fetchPartners();
  }, []);

  const handleCreate = async () => {
    try {
      await axios.post('http://127.0.0.1:8000/api/v1/partners/partners/', newPartner);
      setOpen(false);
      setNewPartner({ partner_id: '', referral_code: '', status: 'APPLIED' });
      fetchPartners();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Referral Partners</Typography>
        <Button variant="contained" startIcon={<HandshakeIcon />} sx={{ bgcolor: '#3A60D0', textTransform: 'none' }} onClick={() => setOpen(true)}>Invite Partner</Button>
      </Box>

      

            {applications.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, color: '#D97706' }}>Pending Partner Applications ({applications.length})</Typography>
          <TableContainer component={Paper} sx={{ borderRadius: 2, border: '1px solid #F59E0B' }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'rgba(245, 158, 11, 0.1)' }}>
                <TableRow>
                  <TableCell><b>Name</b></TableCell>
                  <TableCell><b>Email / Phone</b></TableCell>
                  <TableCell><b>Referral Code Used</b></TableCell>
                  <TableCell><b>PAN Number</b></TableCell>
                    <TableCell><b>Company & City</b></TableCell>
                  <TableCell><b>Message</b></TableCell>
                  <TableCell><b>Actions</b></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applications.map(app => (
                  <TableRow key={app.id}>
                    <TableCell>{app.full_name}</TableCell>
                    <TableCell>{app.email}<br/><Typography variant="caption">{app.phone}</Typography></TableCell>
                    <TableCell>
                      {app.referral_code_used ? (
                        <Chip size="small" label={app.referral_code_used} color="primary" variant="outlined" />
                      ) : (
                        <Typography variant="caption" color="text.secondary">Direct</Typography>
                      )}
                    </TableCell>
                    <TableCell>{app.pan_number || 'N/A'}</TableCell>
                      <TableCell>{app.company_name || 'N/A'}<br/><Typography variant="caption">{app.city}</Typography></TableCell>
                    <TableCell>{app.why_join}</TableCell>
                    <TableCell>
                      <Button size="small" variant="contained" color="success" sx={{ mr: 1, textTransform: 'none' }} onClick={() => handleApproveApp(app)}>Approve</Button>
                      <Button size="small" variant="outlined" color="error" sx={{ textTransform: 'none' }} onClick={() => handleRejectApp(app)}>Reject</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Registered Partners</Typography>
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell><b>Partner ID</b></TableCell>
              <TableCell><b>Referral Code</b></TableCell>
              <TableCell><b>Referred Leads</b></TableCell>
              <TableCell><b>Sponsor Partner</b></TableCell>
              <TableCell><b>Joined Date</b></TableCell>
              <TableCell><b>Status</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {partners.map((partner: any) => (
                <TableRow key={partner.id} hover sx={{ cursor: 'pointer' }}>
                  <TableCell>{partner.partner_id}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#3A60D0' }}>{partner.referral_code}</TableCell>
                  <TableCell>
                    {partner.referred_lead_ids && partner.referred_lead_ids.length > 0 ? (
                      partner.referred_lead_ids.map((leadId: string) => (
                        <Chip key={leadId} label={leadId} size="small" variant="outlined" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))
                    ) : (
                      <Typography variant="caption" color="text.secondary">None</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {partner.sponsor_display ? (
                      <Typography variant="body2" color="primary" fontWeight="bold">{partner.sponsor_display}</Typography>
                    ) : (
                      <Typography variant="caption" color="text.secondary">Direct (Level 1)</Typography>
                    )}
                  </TableCell>
                  <TableCell>{new Date(partner.joined_date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Chip size="small" label={partner.status} color={partner.status === 'ACTIVE' ? 'success' : 'warning'} />
                </TableCell>
              </TableRow>
            ))}
            {partners.length === 0 && <TableRow><TableCell colSpan={4} align="center">No partners found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Invite / Add Partner</DialogTitle>
        <DialogContent>
          <TextField fullWidth margin="dense" label="Partner ID" value={newPartner.partner_id} onChange={e => setNewPartner({...newPartner, partner_id: e.target.value})} />
          <TextField fullWidth margin="dense" label="Referral Code" value={newPartner.referral_code} onChange={e => setNewPartner({...newPartner, referral_code: e.target.value})} />
          
          <FormControl fullWidth margin="dense">
            <InputLabel>Status</InputLabel>
            <Select value={newPartner.status} label="Status" onChange={e => setNewPartner({...newPartner, status: e.target.value})}>
              <MenuItem value="APPLIED">Applied</MenuItem>
              <MenuItem value="UNDER_REVIEW">Under Review</MenuItem>
              <MenuItem value="APPROVED">Approved</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" sx={{ bgcolor: '#3A60D0' }} onClick={handleCreate}>Save Partner</Button>
        </DialogActions>
      </Dialog>
    
      <Dialog open={editOpen} onClose={() => setEditOpen(false)}>
        <DialogTitle>Set Custom Commission Rate</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Set a custom percentage for <b>{selectedPartner?.partner_id}</b>. Leave blank to use the global default rule.
          </Typography>
          <TextField 
            fullWidth 
            label="Custom Rate (%)" 
            type="number" 
            value={customRate} 
            onChange={e => setCustomRate(e.target.value)} 
            placeholder="e.g., 10.00"
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" sx={{ bgcolor: '#3A60D0' }} onClick={handleSaveRate}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
