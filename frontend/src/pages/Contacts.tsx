import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import axios from 'axios';

export default function Contacts() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', designation: '', department: '', email: '', phone: '', account: 1 });

  const fetchContacts = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/v1/crm/contacts/');
      setContacts(res.data);
    } catch (err) {
      console.error(err);
      // Fallback
      setContacts([
        { id: 1, name: 'Mr. Rajesh Kumar', designation: 'CEO', department: 'Executive Management', email: 'rajesh.kumar@abc.com', phone: '+91 98765 43210', is_decision_maker: true, is_primary: true }
      ]);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleCreate = async () => {
    try {
      await axios.post('http://127.0.0.1:8000/api/v1/crm/contacts/', newContact);
      setOpen(false);
      setNewContact({ name: '', designation: '', department: '', email: '', phone: '', account: 1 });
      fetchContacts();
      alert('Contact created successfully!');
    } catch (err: any) {
      console.error(err);
      alert('Failed to save contact: ' + (err.response?.data ? JSON.stringify(err.response.data) : err.message));
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/v1/crm/contacts/${id}/`);
        fetchContacts();
      } catch (err) {
        console.error(err);
        alert('Failed to delete contact');
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Contacts</Typography>
        <Button variant="contained" startIcon={<AddIcon />} sx={{ bgcolor: '#3A60D0', textTransform: 'none' }} onClick={() => setOpen(true)}>Quick Create</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell><b>Name</b></TableCell>
              <TableCell><b>Designation</b></TableCell>
              <TableCell><b>Department</b></TableCell>
              <TableCell><b>Email</b></TableCell>
              <TableCell><b>Phone</b></TableCell>
              <TableCell><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {contacts.map((contact: any) => (
              <TableRow key={contact.id} hover>
                <TableCell sx={{ color: '#3A60D0', fontWeight: 'bold' }}>{contact.name}</TableCell>
                <TableCell>{contact.designation || '-'}</TableCell>
                <TableCell>{contact.department || '-'}</TableCell>
                <TableCell><EmailIcon sx={{ fontSize: 16, verticalAlign: 'middle', mr: 1, color: '#3A60D0' }}/> {contact.email}</TableCell>
                <TableCell><PhoneIcon sx={{ fontSize: 16, verticalAlign: 'middle', mr: 1, color: '#4caf50' }}/> {contact.phone}</TableCell>
                <TableCell>
                  <Button size="small" color="error" onClick={() => handleDelete(contact.id)}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
            {contacts.length === 0 && <TableRow><TableCell colSpan={6} align="center">No contacts found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Quick Create Contact</DialogTitle>
        <DialogContent>
          <TextField fullWidth margin="dense" label="Name" value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} />
          <TextField fullWidth margin="dense" label="Designation" value={newContact.designation} onChange={e => setNewContact({...newContact, designation: e.target.value})} />
          <TextField fullWidth margin="dense" label="Department" value={newContact.department} onChange={e => setNewContact({...newContact, department: e.target.value})} />
          <TextField fullWidth margin="dense" label="Email" value={newContact.email} onChange={e => setNewContact({...newContact, email: e.target.value})} />
          <TextField fullWidth margin="dense" label="Phone" value={newContact.phone} onChange={e => setNewContact({...newContact, phone: e.target.value})} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" sx={{ bgcolor: '#3A60D0' }} onClick={handleCreate}>Save Contact</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
