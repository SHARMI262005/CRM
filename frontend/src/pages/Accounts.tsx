import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Tabs, Tab, Grid, Divider, IconButton,
  List, ListItem, ListItemText, ListItemIcon
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DescriptionIcon from '@mui/icons-material/Description';
import ContactsIcon from '@mui/icons-material/Contacts';
import AssuredWorkloadIcon from '@mui/icons-material/AssuredWorkload';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function Accounts() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [viewAccount, setViewAccount] = useState<any>(null);
  const [tabValue, setTabValue] = useState(0);
  const [newAccount, setNewAccount] = useState({ account_id: '', display_name: '', industry: '', city: '' });
  
  // 360 Data
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  const fetchAccounts = async () => {
    const res = await axios.get('http://127.0.0.1:8000/api/v1/crm/accounts/');
    setAccounts(res.data);
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchDocuments = async (accountId: number) => {
    const res = await axios.get('http://127.0.0.1:8000/api/v1/crm/documents/?account=' + accountId);
    setDocuments(res.data);
  };

  const open360 = (account: any) => {
    setViewAccount(account);
    setTabValue(0);
    fetchDocuments(account.id);
  };

  const handleCreate = async () => {
    await axios.post('http://127.0.0.1:8000/api/v1/crm/accounts/', {
      ...newAccount,
      legal_name: newAccount.display_name,
    });
    setOpen(false);
    fetchAccounts();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !viewAccount) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    formData.append('account', viewAccount.id);

    setUploading(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/v1/crm/documents/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchDocuments(viewAccount.id);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Accounts (Customer 360)</Typography>
        <Button variant="contained" startIcon={<AddIcon />} sx={{ bgcolor: '#0B2B5C' }} onClick={() => setOpen(true)}>
          New Account
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#F8FAFC' }}>
            <TableRow>
              <TableCell fontWeight="bold">ID</TableCell>
              <TableCell fontWeight="bold">Name</TableCell>
              <TableCell fontWeight="bold">Industry</TableCell>
              <TableCell fontWeight="bold">City</TableCell>
              <TableCell fontWeight="bold">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {accounts.map(acc => (
              <TableRow key={acc.id} hover>
                <TableCell>{acc.account_id}</TableCell>
                <TableCell fontWeight="bold">{acc.display_name}</TableCell>
                <TableCell>{acc.industry}</TableCell>
                <TableCell>{acc.city}</TableCell>
                <TableCell>
                  <Button size="small" variant="outlined" onClick={() => open360(acc)}>View 360</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* New Account Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Create New Account</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Account ID" size="small" value={newAccount.account_id} onChange={e => setNewAccount({...newAccount, account_id: e.target.value})} />
          <TextField label="Company Name" size="small" value={newAccount.display_name} onChange={e => setNewAccount({...newAccount, display_name: e.target.value})} />
          <TextField label="Industry" size="small" value={newAccount.industry} onChange={e => setNewAccount({...newAccount, industry: e.target.value})} />
          <TextField label="City" size="small" value={newAccount.city} onChange={e => setNewAccount({...newAccount, city: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} sx={{ bgcolor: '#0B2B5C' }}>Create</Button>
        </DialogActions>
      </Dialog>

      {/* Customer 360 Dialog (Full Screen) */}
      <Dialog open={!!viewAccount} onClose={() => setViewAccount(null)} fullWidth maxWidth="lg">
        {viewAccount && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#0B2B5C', color: 'white' }}>
              <Typography variant="h6">{viewAccount.display_name} - Customer 360</Typography>
              <IconButton onClick={() => setViewAccount(null)} sx={{ color: 'white' }}><CloseIcon /></IconButton>
            </DialogTitle>
            <DialogContent sx={{ p: 0, height: '70vh' }}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#F8FAFC' }}>
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                  <Tab label="Company Info" />
                  <Tab label="Documents" />
                </Tabs>
              </Box>
              
              <CustomTabPanel value={tabValue} index={0}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary">Industry</Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>{viewAccount.industry || 'N/A'}</Typography>
                    
                    <Typography variant="subtitle2" color="text.secondary">City</Typography>
                    <Typography variant="body1">{viewAccount.city || 'N/A'}</Typography>
                  </Grid>
                </Grid>
              </CustomTabPanel>

              <CustomTabPanel value={tabValue} index={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6">Account Documents</Typography>
                  <Button variant="contained" component="label" startIcon={<CloudUploadIcon />} disabled={uploading}>
                    {uploading ? 'Uploading...' : 'Upload File'}
                    <input type="file" hidden onChange={handleFileUpload} />
                  </Button>
                </Box>
                <List sx={{ border: '1px solid #E2E8F0', borderRadius: 1 }}>
                  {documents.length === 0 ? (
                    <ListItem><ListItemText primary="No documents uploaded yet." /></ListItem>
                  ) : (
                    documents.map(doc => (
                      <ListItem key={doc.id} divider>
                        <ListItemIcon><DescriptionIcon color="primary" /></ListItemIcon>
                        <ListItemText primary={doc.title} secondary={new Date(doc.uploaded_at).toLocaleString()} />
                        <Button size="small" href={doc.file} target="_blank" rel="noreferrer">Download</Button>
                      </ListItem>
                    ))
                  )}
                </List>
              </CustomTabPanel>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}
