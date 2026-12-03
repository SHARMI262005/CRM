import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import HandshakeIcon from '@mui/icons-material/Handshake';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export default function Leads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [newLead, setNewLead] = useState({ lead_id: '', company_name: '', contact_name: '', source: '', status: 'NEW', estimated_budget: '', custom_commission_rate: '', partner_id: '' });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [globalRate, setGlobalRate] = useState('5.00');
  const [globalRuleId, setGlobalRuleId] = useState(2);
  const { user } = useAuth();
  const isAdmin = user?.role === 'SUPER_ADMIN';
  const [isViewMode, setIsViewMode] = useState(false);
  const [partners, setPartners] = useState<any[]>([]);
  const [sponsorRule, setSponsorRule] = useState<any>(null);
  const [rateOpen, setRateOpen] = useState(false);
  const [rateLead, setRateLead] = useState<any>(null);
  const [customRate, setCustomRate] = useState('');
  const [sponsorCustomRate, setSponsorCustomRate] = useState('');

  const openEdit = (lead: any, forceView: boolean = false) => {
    setEditingId(lead.id);
    setIsViewMode(forceView);
    setNewLead({
      lead_id: lead.lead_id || '',
      company_name: lead.company_name || '',
      contact_name: lead.contact_name || '',
      source: lead.source || '',
      status: lead.status || 'NEW',
      estimated_budget: lead.estimated_budget || '',
      custom_commission_rate: lead.custom_commission_rate || '',
      partner_id: lead.partner_id || ''
    });
    setOpen(true);
  };


  const fetchLeads = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/v1/crm/leads/');
      setLeads(res.data);
      const rRes = await axios.get('http://127.0.0.1:8000/api/v1/partners/rules/2/');
      if (rRes.data) {
        setGlobalRate(rRes.data.percentage);
        setGlobalRuleId(rRes.data.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDependencies = async () => {
    try {
      const sRes = await axios.get('http://127.0.0.1:8000/api/v1/partners/rules/3/');
      if (sRes.data) setSponsorRule(sRes.data);
      const pRes = await axios.get('http://127.0.0.1:8000/api/v1/partners/partners/');
      setPartners(pRes.data.results || pRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveGlobalRate = async () => {
    try {
      await axios.patch(`http://127.0.0.1:8000/api/v1/partners/rules/${globalRuleId}/`, {
        percentage: globalRate
      });
      alert('Global Commission Rate updated successfully!');
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchDependencies();
  }, []);

  const handleCreate = async () => {
    try {
      const payload = { ...newLead };
      if (!payload.estimated_budget) {
        delete (payload as any).estimated_budget;
      }
      if (!payload.custom_commission_rate) {
        delete (payload as any).custom_commission_rate;
      }
      
      if (editingId) {
        await axios.patch(`http://127.0.0.1:8000/api/v1/crm/leads/${editingId}/`, payload);
        alert('Lead successfully updated!');
      } else {
        await axios.post('http://127.0.0.1:8000/api/v1/crm/leads/', payload);
        alert('Lead successfully created!');
      }
      
      setOpen(false);
      setEditingId(null);
      setNewLead({ lead_id: '', company_name: '', contact_name: '', source: '', status: 'NEW', estimated_budget: '', custom_commission_rate: '', partner_id: '' });
      setIsViewMode(false);
      fetchLeads();
    } catch (err: any) {
      console.error(err);
      alert('Failed to save lead: ' + (err.response?.data ? JSON.stringify(err.response.data) : err.message));
    }
  };

  const renderCommissionProjection = () => {
    if (!newLead.estimated_budget || !newLead.partner_id) return null;
    const budget = parseFloat(newLead.estimated_budget);
    if (isNaN(budget) || budget <= 0) return null;

    const directPartner = partners.find(p => p.partner_id === newLead.partner_id);
    if (!directPartner) return null;

    const effectiveDirectRate = newLead.custom_commission_rate 
        ? parseFloat(newLead.custom_commission_rate) 
        : parseFloat(globalRate);

    const directAmount = (budget * effectiveDirectRate) / 100;

    let sponsorSection = null;
    if (directPartner.sponsor) {
      const sponsorPartner = partners.find(p => p.id === directPartner.sponsor);
      const sponsorRate = sponsorRule ? parseFloat(sponsorRule.percentage) : 1.0;
      const sponsorAmount = (budget * sponsorRate) / 100;

      sponsorSection = (
        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px dashed #CBD5E1' }}>
          <Typography variant="body2" sx={{ color: '#0F172A' }}>
            <strong>Sponsor Commission ({sponsorRate}%):</strong> ₹{sponsorAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Sponsor: {sponsorPartner ? `${sponsorPartner.full_name} (${sponsorPartner.partner_id})` : `Partner ID: ${directPartner.sponsor}`}
          </Typography>
        </Box>
      );
    }

    return (
      <Box sx={{ mt: 3, p: 2, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0' }}>
        <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#334155', mb: 1.5 }}>
          Projected Commission Breakdown
        </Typography>
        <Box sx={{ mb: 1 }}>
          <Typography variant="body2" sx={{ color: '#0F172A' }}>
            <strong>Direct Partner ({effectiveDirectRate}%):</strong> ₹{directAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Partner: {directPartner.full_name} ({directPartner.partner_id})
          </Typography>
        </Box>
        {sponsorSection}
      </Box>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NEW': return 'info';
      case 'CONFIRMED': return 'secondary';
      case 'QUALIFICATION': return 'warning';
      case 'QUALIFIED': return 'success';
      case 'CONTACTED': return 'primary';
      default: return 'default';
    }
  };

  const openSetRate = (lead: any) => {
    setRateLead(lead);
    setCustomRate(lead.custom_commission_rate ? lead.custom_commission_rate.toString() : '');
    setSponsorCustomRate(lead.sponsor_custom_rate ? lead.sponsor_custom_rate.toString() : '');
    setRateOpen(true);
  };

  
  const handleConvertAndWin = async (leadId: number) => {
    if (!window.confirm("Are you sure you want to mark this Lead as WON and generate the commission?")) return;
    try {
      await axios.post(`http://127.0.0.1:8000/api/v1/crm/leads/${leadId}/convert_and_win/`);
      alert("Success! Deal Won and Commission Calculated. Check the Commissions page.");
      fetchLeads();
    } catch (err: any) {
      alert("Error: " + (err.response?.data?.error || err.message));
    }
  };

  const handleSaveRate = async () => {
    if (!rateLead) return;
    try {
      await axios.patch(`http://127.0.0.1:8000/api/v1/crm/leads/${rateLead.id}/`, {
         custom_commission_rate: customRate || null,
         sponsor_custom_rate: sponsorCustomRate || null
      });
      alert('Commission rate updated!');
      setRateOpen(false);
      fetchLeads();
    } catch (err) {
      console.error(err);
      alert('Failed to update commission rate');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/v1/crm/leads/${id}/`);
        fetchLeads();
      } catch (err) {
        console.error(err);
        alert('Failed to delete lead');
      }
    }
  };

  return (
    <Box sx={{ pt: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, mt: 2, p: 2, bgcolor: 'white', borderRadius: 2, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <Typography variant="h4" fontWeight="bold" color="primary">Leads Management</Typography>
        <Button variant="contained" size="large" startIcon={<AddIcon />} sx={{ bgcolor: '#3A60D0', textTransform: 'none' }} onClick={() => setOpen(true)}>Add New Lead</Button>
      </Box>

      {/* Global Settings Card */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 2, bgcolor: 'rgba(58, 96, 208, 0.03)', border: '1px solid rgba(58, 96, 208, 0.1)' }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <HandshakeIcon sx={{ color: '#3A60D0' }} /> System Default Commission Settings
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Global baseline commission for deals without custom overrides. (e.g., Default Level 1 Commission)
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" fontWeight="bold">Global Rate %:</Typography>
            <TextField 
              size="small" 
              type="number" 
              value={globalRate} 
              onChange={e => { const val = Number(e.target.value); if (val >= 0) setGlobalRate(e.target.value); }}
              inputProps={{ min: 0, step: "0.1" }}
              sx={{ width: 100, bgcolor: 'white' }}
            />
          </Box>
          <Button variant="contained" onClick={handleSaveGlobalRate} sx={{ bgcolor: '#3A60D0', textTransform: 'none', fontWeight: 'bold' }}>
            Save Global Settings
          </Button>
        </Box>
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell><b>Lead ID</b></TableCell>
              <TableCell><b>Company Name</b></TableCell>
              <TableCell><b>Contact Name</b></TableCell>
              <TableCell><b>Partner</b></TableCell>
              <TableCell><b>Expected Budget</b></TableCell>
              <TableCell><b>Lead Comm. Rate</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.map((lead: any) => (
              <TableRow key={lead.id} hover>
                <TableCell>{lead.lead_id}</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#3A60D0' }}>{lead.company_name}</TableCell>
                <TableCell>{lead.contact_name}</TableCell>
                <TableCell>
                  {lead.partner_id ? <Chip size="small" label={lead.partner_id} color="secondary" variant="outlined" /> : <Typography variant="caption" color="text.secondary">Direct</Typography>}
                </TableCell>
                <TableCell>{lead.estimated_budget}</TableCell>
                <TableCell>
                  {(() => {
                    const hasCustom = !!lead.custom_commission_rate;
                    const effectiveRate = hasCustom ? parseFloat(lead.custom_commission_rate) : parseFloat(globalRate);
                    const budget = parseFloat(lead.estimated_budget) || 0;
                    const directAmount = budget > 0 ? (budget * effectiveRate) / 100 : 0;
                    
                    const directPartner = partners.find(p => p.partner_id === lead.partner_id);
                    let sponsorAmount = 0;
                    let hasSponsorCustom = !!lead.sponsor_custom_rate;
                    let sponsorRate = hasSponsorCustom ? parseFloat(lead.sponsor_custom_rate) : (sponsorRule ? parseFloat(sponsorRule.percentage) : 1.0);
                    if (directPartner && directPartner.sponsor && budget > 0) {
                      sponsorAmount = (budget * sponsorRate) / 100;
                    }

                    return (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        {hasCustom ? (
                          <Chip label={`Custom: ${lead.custom_commission_rate}%`} size="small" sx={{ bgcolor: '#0B2B5C', color: 'white', fontWeight: 'bold', width: 'fit-content' }} />
                        ) : (
                          <Chip label={`Global (${globalRate}%)`} size="small" variant="outlined" sx={{ width: 'fit-content' }} />
                        )}
                        
                        {directPartner ? (
                          budget > 0 ? (
                            <Typography variant="caption" sx={{ color: '#16A34A', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                              Direct: ₹{directAmount.toLocaleString('en-IN', {maximumFractionDigits:0})}
                            </Typography>
                          ) : (
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', whiteSpace: 'nowrap' }}>
                              Awaiting Budget
                            </Typography>
                          )
                        ) : null}

                        {sponsorAmount > 0 && (
                          <Typography variant="caption" sx={{ color: '#EAB308', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                            Sponsor ({hasSponsorCustom ? 'Custom ' : ''}{sponsorRate}%): ₹{sponsorAmount.toLocaleString('en-IN', {maximumFractionDigits:0})}
                          </Typography>
                        )}
                      </Box>
                    );
                  })()}
                </TableCell>
                <TableCell>
                  <Chip label={lead.status} size="small" color={lead.status === 'New' ? 'primary' : 'default'} />
                </TableCell>
                <TableCell>
                  {(() => {
                    const isConverted = lead.status === 'CONVERTED';
                    const isQualified = lead.status === 'QUALIFIED';
                    const isConfirmed = lead.status === 'CONFIRMED';
                    const canEdit = !isConverted && !isQualified && (!isConfirmed || isAdmin);
                    
                    if (isConverted) {
                       return (
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Chip label="Commission Generated" size="small" color="success" />
                            <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => openEdit(lead, true)}>View</Button>
                          </Box>
                       );
                    }

                    if (!canEdit) {
                      return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                           <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => openEdit(lead, true)}>View</Button>
                           {lead.partner_id && <Button size="small" variant="contained" color="success" sx={{ textTransform: 'none', whiteSpace: 'nowrap' }} onClick={() => handleConvertAndWin(lead.id)}>Calculate Comm.</Button>}
                        </Box>
                      );
                    }

                    return (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box>
                          <Button size="small" variant="outlined" sx={{ mr: 1, mb: 1, textTransform: 'none', bgcolor: '#F0F4FF' }} onClick={() => openSetRate(lead)}>Set Rate</Button>
                          <Button size="small" variant="outlined" sx={{ mr: 1, mb: 1, textTransform: 'none' }} onClick={() => openEdit(lead)}>Edit</Button>
                        </Box>
                        <Box>
                          {lead.partner_id && <Button size="small" variant="contained" color="success" sx={{ mr: 1, textTransform: 'none', whiteSpace: 'nowrap' }} onClick={() => handleConvertAndWin(lead.id)}>Calculate Comm.</Button>}
                          <Button size="small" variant="outlined" color="error" sx={{ textTransform: 'none' }} onClick={() => handleDelete(lead.id)}>Delete</Button>
                        </Box>
                      </Box>
                    );
                  })()}
                </TableCell>
              </TableRow>
            ))}
            {leads.length === 0 && <TableRow><TableCell colSpan={8} align="center">No leads found. Create one!</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={rateOpen} onClose={() => setRateOpen(false)}>
        <DialogTitle>Set Custom Commission Rate</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Set custom commission percentages for this specific lead, overriding the Global rates. Leave empty to use Global rules.
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField 
              fullWidth 
              label="Direct Partner Rate (%)" 
              type="number" 
              inputProps={{ min: 0, step: "0.1" }}
              value={customRate} 
              onChange={e => { const val = Number(e.target.value); if (val >= 0 || e.target.value === '') setCustomRate(e.target.value); }}
            />
            <TextField 
              fullWidth 
              label="Sponsor Partner Rate (%)" 
              type="number" 
              inputProps={{ min: 0, step: "0.1" }}
              value={sponsorCustomRate} 
              onChange={e => { const val = Number(e.target.value); if (val >= 0 || e.target.value === '') setSponsorCustomRate(e.target.value); }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setRateOpen(false)}>Cancel</Button>
          <Button variant="contained" sx={{ bgcolor: '#3A60D0' }} onClick={handleSaveRate}>Save Rate</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Lead</DialogTitle>
        <DialogContent>
          <TextField fullWidth margin="dense" label="Lead ID" value={newLead.lead_id} disabled={isViewMode} onChange={e => setNewLead({...newLead, lead_id: e.target.value})} />
          <TextField fullWidth margin="dense" label="Company Name" value={newLead.company_name} disabled={isViewMode} onChange={e => setNewLead({...newLead, company_name: e.target.value})} />
          <TextField fullWidth margin="dense" label="Contact Name" value={newLead.contact_name} disabled={isViewMode} onChange={e => setNewLead({...newLead, contact_name: e.target.value})} />
          <TextField fullWidth margin="dense" label="Source" value={newLead.source} disabled={isViewMode} onChange={e => setNewLead({...newLead, source: e.target.value})} />
          <TextField fullWidth margin="dense" label="Estimated Budget" type="number" disabled={isViewMode} value={newLead.estimated_budget} onChange={e => setNewLead({...newLead, estimated_budget: e.target.value})} />
          <TextField fullWidth margin="dense" label="Custom Commission Rate (%) (Optional)" type="number" disabled={isViewMode} inputProps={{ step: "0.1", min: "0" }} value={newLead.custom_commission_rate} onChange={e => setNewLead({...newLead, custom_commission_rate: e.target.value})} />
          <FormControl fullWidth margin="dense" disabled={isViewMode}>
            <InputLabel>Status</InputLabel>
            <Select value={newLead.status} label="Status" onChange={e => setNewLead({...newLead, status: e.target.value})}>
              <MenuItem value="NEW">New</MenuItem>
              <MenuItem value="CONTACTED">Contacted</MenuItem>
              <MenuItem value="CONFIRMED">Confirmed</MenuItem>
              <MenuItem value="QUALIFICATION">Qualification</MenuItem>
              <MenuItem value="QUALIFIED">Qualified</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => { setOpen(false); setEditingId(null); setIsViewMode(false); setNewLead({ lead_id: '', company_name: '', contact_name: '', source: '', status: 'NEW', estimated_budget: '', custom_commission_rate: '', partner_id: '' }); }}>{isViewMode ? 'Close' : 'Cancel'}</Button>
          {!isViewMode && <Button variant="contained" sx={{ bgcolor: '#3A60D0' }} onClick={handleCreate}>Save Lead</Button>}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
