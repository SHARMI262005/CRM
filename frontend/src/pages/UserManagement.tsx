import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Table, TableBody, TableCell, TableHead, TableRow, Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';

const roles = [
  { value: 'SUPER_ADMIN', label: 'Super Administrator' },
  { value: 'DIRECTOR', label: 'Management / Director' },
  { value: 'SALES_MANAGER', label: 'Sales Manager' },
  { value: 'SALES_EXECUTIVE', label: 'Sales Executive' },
  { value: 'FINANCE', label: 'Finance' },
  { value: 'PARTNER_MANAGER', label: 'Partner Manager' },
  { value: 'REFERRAL_PARTNER', label: 'Referral Partner' },
];

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<any>({
    id: '',
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    role: 'SALES_EXECUTIVE',
    password: '',
    pan_number: '',
  });

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/v1/users/users/');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSave = async () => {
    try {
      if (formData.id) {
        await axios.put(`http://127.0.0.1:8000/api/v1/users/users/${formData.id}/`, formData);
      } else {
        await axios.post('http://127.0.0.1:8000/api/v1/users/users/', formData);
      }
      setOpen(false);
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Error saving user");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this user?")) {
      await axios.delete(`http://127.0.0.1:8000/api/v1/users/users/${id}/`);
      fetchUsers();
    }
  };

  const openForm = (user: any = null) => {
    if (user) {
      setFormData({ ...user, password: '' });
    } else {
      setFormData({ id: '', username: '', email: '', first_name: '', last_name: '', role: 'SALES_EXECUTIVE', password: '' });
    }
    setOpen(true);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">User Management</Typography>
        <Button variant="contained" onClick={() => openForm()}>+ Add User</Button>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2, overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#F8FAFC' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Username</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Role</TableCell>
              <TableCell sx={{ fontWeight: 'bold', width: 100 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id} hover>
                <TableCell>{u.username}</TableCell>
                <TableCell>{u.first_name} {u.last_name}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Chip size="small" label={u.role.replace('_', ' ')} color={u.role === 'SUPER_ADMIN' ? 'error' : 'primary'} />
                </TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => openForm(u)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(u.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{formData.id ? 'Edit User' : 'Add New User'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField label="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} fullWidth />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="First Name" value={formData.first_name} onChange={(e) => setFormData({...formData, first_name: e.target.value})} fullWidth />
              <TextField label="Last Name" value={formData.last_name} onChange={(e) => setFormData({...formData, last_name: e.target.value})} fullWidth />
            </Box>
            <TextField label="Email" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} fullWidth />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select value={formData.role} label="Role" onChange={(e) => setFormData({...formData, role: e.target.value})}>
                {roles.map(r => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
              </Select>
            </FormControl>
            {formData.role === 'REFERRAL_PARTNER' && (
              <TextField 
                label="PAN Number (Required for TDS)" 
                value={formData.pan_number || ''} 
                onChange={(e) => setFormData({...formData, pan_number: e.target.value.toUpperCase()})} 
                fullWidth 
                placeholder="e.g. ABCDE1234F"
              />
            )}
            <TextField label="Password" type="password" placeholder={formData.id ? 'Leave blank to keep unchanged' : 'Required'} value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} fullWidth />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Save User</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
