import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Switch, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Select, MenuItem, FormControl, InputLabel,
  Stack, IconButton, Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';

const EMPTY_RULE = {
  name: '',
  description: '',
  trigger_model: 'Lead',
  trigger_event: 'CREATE',
  conditions: '{}',
  action_type: 'ASSIGN_OWNER',
  action_payload: '{}',
  is_active: true,
};

export default function AutomationRules() {
  const [rules, setRules] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_RULE);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchRules = () => {
    axios.get('http://127.0.0.1:8000/api/v1/crm/automation-rules/')
      .then(res => setRules(res.data))
      .catch(console.error);
  };

  useEffect(() => { fetchRules(); }, []);

  const handleToggle = (rule: any) => {
    axios.patch('http://127.0.0.1:8000/api/v1/crm/automation-rules/' + rule.id + '/', { is_active: !rule.is_active })
      .then(() => fetchRules())
      .catch(console.error);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Delete this automation rule?')) {
      axios.delete('http://127.0.0.1:8000/api/v1/crm/automation-rules/' + id + '/')
        .then(() => fetchRules())
        .catch(console.error);
    }
  };

  const handleSave = () => {
    setError('');
    try {
      const payload = {
        ...form,
        conditions: JSON.parse(form.conditions),
        action_payload: JSON.parse(form.action_payload),
      };
      setSaving(true);
      axios.post('http://127.0.0.1:8000/api/v1/crm/automation-rules/', payload)
        .then(() => { fetchRules(); setOpen(false); setForm(EMPTY_RULE); })
        .catch(e => setError(e.response?.data?.detail || 'Failed to save rule.'))
        .finally(() => setSaving(false));
    } catch (e) {
      setError('Invalid JSON in Conditions or Action Payload.');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold">Automation Rules</Typography>
          <Typography variant="body2" color="text.secondary">
            Configure triggers and actions to automate your CRM workflows.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}
          sx={{ bgcolor: '#0B2B5C', textTransform: 'none', px: 3 }}>
          New Rule
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#F8FAFC' }}>
            <TableRow>
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Trigger</strong></TableCell>
              <TableCell><strong>Event</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
              <TableCell><strong>Active</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No automation rules yet. Create your first rule to automate workflows.
                </TableCell>
              </TableRow>
            ) : rules.map((rule) => (
              <TableRow key={rule.id} hover>
                <TableCell>
                  <Typography fontWeight={600}>{rule.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{rule.description}</Typography>
                </TableCell>
                <TableCell><Chip size="small" label={rule.trigger_model} color="primary" variant="outlined" /></TableCell>
                <TableCell><Chip size="small" label={rule.trigger_event} /></TableCell>
                <TableCell>{rule.action_type.replace('_', ' ')}</TableCell>
                <TableCell>
                  <Switch checked={rule.is_active} onChange={() => handleToggle(rule)} color="success" />
                </TableCell>
                <TableCell>
                  <IconButton size="small" color="error" onClick={() => handleDelete(rule.id)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Create Automation Rule</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Rule Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} fullWidth />
            <TextField label="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} fullWidth multiline rows={2} />
            <Stack direction="row" spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Trigger Model</InputLabel>
                <Select value={form.trigger_model} label="Trigger Model" onChange={e => setForm({ ...form, trigger_model: e.target.value })}>
                  <MenuItem value="Lead">Lead</MenuItem>
                  <MenuItem value="Opportunity">Opportunity</MenuItem>
                  <MenuItem value="Partner">Partner</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Trigger Event</InputLabel>
                <Select value={form.trigger_event} label="Trigger Event" onChange={e => setForm({ ...form, trigger_event: e.target.value })}>
                  <MenuItem value="CREATE">Created</MenuItem>
                  <MenuItem value="UPDATE">Updated</MenuItem>
                </Select>
              </FormControl>
            </Stack>
            <TextField
              label='Conditions (JSON, e.g. {"source": "PARTNER"})'
              value={form.conditions}
              onChange={e => setForm({ ...form, conditions: e.target.value })}
              fullWidth multiline rows={3}
              sx={{ fontFamily: 'monospace' }}
            />
            <FormControl fullWidth>
              <InputLabel>Action Type</InputLabel>
              <Select value={form.action_type} label="Action Type" onChange={e => setForm({ ...form, action_type: e.target.value })}>
                <MenuItem value="ASSIGN_OWNER">Assign Owner</MenuItem>
                <MenuItem value="SEND_EMAIL">Send Email</MenuItem>
                <MenuItem value="SEND_NOTIFICATION">Send Notification</MenuItem>
                <MenuItem value="UPDATE_FIELD">Update Field</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label='Action Payload (JSON, e.g. {"owner_id": 1})'
              value={form.action_payload}
              onChange={e => setForm({ ...form, action_payload: e.target.value })}
              fullWidth multiline rows={3}
              sx={{ fontFamily: 'monospace' }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}
            sx={{ bgcolor: '#0B2B5C', textTransform: 'none' }}>
            {saving ? 'Saving...' : 'Save Rule'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
