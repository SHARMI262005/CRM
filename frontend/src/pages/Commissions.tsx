import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export default function Commissions() {
  const [commissions, setCommissions] = useState<any[]>([]);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [selectedCommission, setSelectedCommission] = useState<any>(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [expectedAmount, setExpectedAmount] = useState('');
  const [waOpen, setWaOpen] = useState(false);
  const [waComm, setWaComm] = useState<any>(null);
  
  const { role } = useAuth();

  useEffect(() => {
    const fetchCommissions = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/v1/commissions/commissions/'); 
        setCommissions(res.data);
      } catch (err) {
        console.error("Failed to fetch commissions", err);
      }
    };
    fetchCommissions();
  }, []);

  const handleOpenWA = (commission: any) => {
    setWaComm(commission);
    setWaOpen(true);
  };

  const handleOpenDispute = (commission: any) => {
    setSelectedCommission(commission);
    setDisputeOpen(true);
  };

  const handleRaiseDispute = async () => {
    try {
      await axios.post('http://127.0.0.1:8000/api/v1/crm/commission-disputes/', {
        commission: selectedCommission.id,
        reason: disputeReason,
        expected_amount: expectedAmount || null
      });
      setDisputeOpen(false);
      setDisputeReason('');
      setExpectedAmount('');
      alert('Dispute raised successfully. Our finance team will review it.');
    } catch (err) {
      alert('Failed to raise dispute');
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'PAID': return 'success';
      case 'DISPUTED': return 'error';
      case 'PENDING_APPROVAL': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Commissions & Disputes</Typography>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
        <Table>
            <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
              <TableRow>
                <TableCell fontWeight="bold">Comm. ID</TableCell>
                <TableCell fontWeight="bold">Partner</TableCell>
                <TableCell fontWeight="bold">Source Deal</TableCell>
                <TableCell fontWeight="bold">PAN Number</TableCell>
                <TableCell fontWeight="bold">Amount</TableCell>
                <TableCell fontWeight="bold">Base Paid / Total</TableCell>
                <TableCell fontWeight="bold">Payment Model</TableCell>
                <TableCell fontWeight="bold">Status</TableCell>
                <TableCell fontWeight="bold">Actions</TableCell>
              </TableRow>
            </TableHead>
          <TableBody>
            {commissions.length === 0 ? (
              <TableRow><TableCell colSpan={9} align="center">No commissions found.</TableCell></TableRow>
              ) : commissions.map(comm => (
                <TableRow key={comm.id} hover>
                  <TableCell>#{comm.id}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {comm.partner_name && comm.partner_name.trim() !== '' ? comm.partner_name : comm.partner_id_code}
                    </Typography>
                    {comm.partner_name && comm.partner_name.trim() !== '' && (
                      <Typography variant="caption" color="text.secondary">{comm.partner_id_code}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {comm.lead_id && <Chip label={comm.lead_id} size="small" color="primary" variant="outlined" sx={{ mb: 0.5, mr: 0.5 }} />}
                    {comm.opportunity_id_code && <Chip label={comm.opportunity_id_code} size="small" color="secondary" variant="outlined" sx={{ mb: 0.5 }} />}
                    <Typography variant="body2">{comm.opportunity_name || 'N/A'}</Typography>
                  </TableCell>
                  <TableCell>{comm.partner_pan || 'N/A'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">₹{comm.calculated_amount}</Typography>
                    <Typography variant="caption" color="primary">({comm.percentage}%)</Typography>
                  </TableCell>
                  <TableCell>₹{comm.base_amount_paid} / ₹{comm.base_amount}</TableCell>
                  <TableCell>{comm.partial_payment_model === 'A' ? 'Proportional (A)' : 'Wait Full Payment (B)'}</TableCell>
                <TableCell>
                  <Chip label={comm.status.replace('_', ' ')} color={getStatusColor(comm.status)} size="small" />
                </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="View WhatsApp Alert Log">
                        <IconButton size="small" sx={{ color: '#25D366', bgcolor: 'rgba(37,211,102,0.1)' }} onClick={() => handleOpenWA(comm)}>
                          <WhatsAppIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {(role === 6 || role === 0) && comm.status !== 'DISPUTED' && comm.status !== 'PAID' && (
                        <Button size="small" variant="outlined" color="error" startIcon={<WarningAmberIcon />} onClick={() => handleOpenDispute(comm)}>
                          Dispute
                        </Button>
                      )}
                    </Box>
                  </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dispute Dialog */}
      <Dialog open={disputeOpen} onClose={() => setDisputeOpen(false)}>
        <DialogTitle>Raise Commission Dispute</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Disputing Commission #{selectedCommission?.id} (Calculated: ₹{selectedCommission?.calculated_amount})
          </Typography>
          <TextField 
            label="Reason for Dispute" 
            multiline rows={3} 
            value={disputeReason} 
            onChange={e => setDisputeReason(e.target.value)} 
          />
          <TextField 
            label="Expected Amount (Optional)" 
            type="number"
            value={expectedAmount} 
            onChange={e => setExpectedAmount(e.target.value)} 
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDisputeOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleRaiseDispute} disabled={!disputeReason}>
            Submit Dispute
          </Button>
        </DialogActions>
      </Dialog>
    
      {/* WhatsApp Log Dialog */}
      <Dialog open={waOpen} onClose={() => setWaOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ bgcolor: '#075E54', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <WhatsAppIcon /> Automated Alert Log
        </DialogTitle>
          <DialogContent sx={{ bgcolor: '#ECE5DD', p: 3, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
              <Typography variant="caption" sx={{ bgcolor: 'rgba(0,0,0,0.1)', px: 1.5, py: 0.5, borderRadius: 2 }}>
                SYSTEM GENERATED
              </Typography>
            </Box>
            <Paper elevation={1} sx={{ bgcolor: '#DCF8C6', p: 2, borderRadius: 2, borderTopLeftRadius: 0, maxWidth: '90%', alignSelf: 'flex-start' }}>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                🎉 *Congratulations {waComm?.partner_name || waComm?.partner_id_code}!*
                
                You just earned *₹{waComm?.calculated_amount}* commission from the *{waComm?.opportunity_name || 'deal'}*!
                
                We appreciate your partnership. Keep up the great work! 🚀
                
                - *Bizentrix Technologies*
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'right', mt: 1 }}>
                Sent at {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} ✓✓
              </Typography>
            </Paper>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: '#ECE5DD', display: 'flex', justifyContent: 'space-between' }}>
            <Button onClick={() => setWaOpen(false)} sx={{ color: '#075E54', fontWeight: 'bold' }}>Close</Button>
            <Button 
               variant="contained" 
               sx={{ bgcolor: '#25D366', color: '#fff', '&:hover': { bgcolor: '#1DA851' } }} 
               startIcon={<WhatsAppIcon />}
               onClick={() => {
                  const message = `🎉 *Congratulations ${waComm?.partner_name || waComm?.partner_id_code}!*\n\nYou just earned *₹${waComm?.calculated_amount}* commission from the *${waComm?.opportunity_name || 'deal'}*!\n\nWe appreciate your partnership. Keep up the great work! 🚀\n\n- *Bizentrix Technologies*`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
               }}
            >
               Send
            </Button>
          </DialogActions>
      </Dialog>
    </Box>
  );
}
