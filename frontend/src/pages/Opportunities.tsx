import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';

export default function Opportunities() {
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [newOpp, setNewOpp] = useState({ opportunity_id: '', name: '', account: '', estimated_value: '', probability: 10, stage: 'DISCOVERY' });
  const [editingId, setEditingId] = useState<number | null>(null);

  const openEdit = (opp: any) => {
    setEditingId(opp.id);
    setNewOpp({
      opportunity_id: opp.opportunity_id || '',
      name: opp.name || '',
      account: opp.account || '',
      estimated_value: opp.estimated_value || '',
      probability: opp.probability || 10,
      stage: opp.stage || 'DISCOVERY'
    });
    setOpen(true);
  };


  const fetchData = async () => {
    try {
      const resOpp = await axios.get('http://127.0.0.1:8000/api/v1/crm/opportunities/');
      setOpportunities(resOpp.data);
      const resAcc = await axios.get('http://127.0.0.1:8000/api/v1/crm/accounts/');
      setAccounts(resAcc.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async () => {
    try {
      const payload = { ...newOpp };
      if (!payload.estimated_value) {
        delete (payload as any).estimated_value;
      }
      
      await axios.post('http://127.0.0.1:8000/api/v1/crm/opportunities/', payload);
      setOpen(false);
      setNewOpp({ opportunity_id: '', name: '', account: '', estimated_value: '', probability: 10, stage: 'DISCOVERY' });
      fetchData();
      alert('Opportunity created successfully!');
    } catch (err: any) {
      console.error(err);
      alert('Failed to save opportunity: ' + (err.response?.data ? JSON.stringify(err.response.data) : err.message));
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'DISCOVERY': return 'info';
      case 'PROPOSAL': return 'warning';
      case 'NEGOTIATION': return 'secondary';
      case 'WON': return 'success';
      case 'LOST': return 'error';
      default: return 'default';
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this opportunity?')) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/v1/crm/opportunities/${id}/`);
        fetchData();
      } catch (err) {
        console.error(err);
        alert('Failed to delete opportunity');
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Opportunities</Typography>
        <Button variant="contained" startIcon={<AddIcon />} sx={{ bgcolor: '#3A60D0', textTransform: 'none' }} onClick={() => setOpen(true)}>Add Opportunity</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
              <TableRow>
                <TableCell><b>ID</b></TableCell>
                <TableCell><b>Opportunity Name</b></TableCell>
                <TableCell><b>Origin (Lead)</b></TableCell>
                <TableCell><b>Estimated Value</b></TableCell>
                <TableCell><b>Partner</b></TableCell>
                <TableCell><b>Probability</b></TableCell>
                <TableCell><b>Stage</b></TableCell>
                <TableCell><b>Actions</b></TableCell>
              </TableRow>
          </TableHead>
          <TableBody>
            {opportunities.map((opp: any) => (
                <TableRow key={opp.id} hover>
                  <TableCell>{opp.opportunity_id}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#3A60D0' }}>{opp.name}</TableCell>
                  <TableCell>
                    {opp.lead_id ? (
                      <Box>
                        <Chip label={opp.lead_id} size="small" color="primary" variant="outlined" sx={{ mb: 0.5 }} />
                        <Typography variant="caption" display="block" color="text.secondary">{opp.lead_name}</Typography>
                      </Box>
                    ) : <Typography variant="caption" color="text.secondary">Direct Entry</Typography>}
                  </TableCell>
                  <TableCell>{opp.estimated_value}</TableCell>
                <TableCell>
                    {opp.partner_id ? <Chip size="small" label={opp.partner_id} color="secondary" variant="outlined" /> : <Typography variant="caption" color="text.secondary">Direct</Typography>}
                  </TableCell>
                  <TableCell>{opp.probability}%</TableCell>
                <TableCell>
                  <Chip label={opp.stage} size="small" color={getStageColor(opp.stage) as any} sx={{ fontWeight: 'bold', fontSize: 11 }} />
                </TableCell>
                <TableCell>
                  <Button size="small" variant="outlined" sx={{ mr: 1, textTransform: 'none' }} onClick={() => openEdit(opp)}>Edit</Button>
                  <Button size="small" variant="outlined" color="error" sx={{ textTransform: 'none' }} onClick={() => handleDelete(opp.id)}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
            {opportunities.length === 0 && <TableRow><TableCell colSpan={6} align="center">No opportunities found. Create one!</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Opportunity</DialogTitle>
        <DialogContent>
          <TextField fullWidth margin="dense" label="Opportunity ID" value={newOpp.opportunity_id} onChange={e => setNewOpp({...newOpp, opportunity_id: e.target.value})} />
          <TextField fullWidth margin="dense" label="Opportunity Name" value={newOpp.name} onChange={e => setNewOpp({...newOpp, name: e.target.value})} />
          
          <FormControl fullWidth margin="dense">
            <InputLabel>Account</InputLabel>
            <Select value={newOpp.account} label="Account" onChange={e => setNewOpp({...newOpp, account: e.target.value})}>
              {accounts.map(acc => <MenuItem key={acc.id} value={acc.id}>{acc.display_name}</MenuItem>)}
            </Select>
          </FormControl>

          <TextField fullWidth margin="dense" label="Estimated Value" type="number" value={newOpp.estimated_value} onChange={e => setNewOpp({...newOpp, estimated_value: e.target.value})} />
          
          <FormControl fullWidth margin="dense">
            <InputLabel>Stage</InputLabel>
            <Select value={newOpp.stage} label="Stage" onChange={e => setNewOpp({...newOpp, stage: e.target.value})}>
              <MenuItem value="DISCOVERY">Discovery</MenuItem>
              <MenuItem value="PROPOSAL">Proposal</MenuItem>
              <MenuItem value="NEGOTIATION">Negotiation</MenuItem>
              <MenuItem value="WON">Closed Won</MenuItem>
              <MenuItem value="LOST">Closed Lost</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => { setOpen(false); setEditingId(null); setNewOpp({ opportunity_id: '', name: '', account: '', estimated_value: '', probability: 10, stage: 'DISCOVERY' }); }}>Cancel</Button>
          <Button variant="contained" sx={{ bgcolor: '#3A60D0' }} onClick={handleCreate}>Save Opportunity</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
