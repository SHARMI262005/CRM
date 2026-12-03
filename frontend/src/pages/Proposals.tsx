import React from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

import { useNavigate } from 'react-router-dom';

const mockProposals = [
  { id: 'PRP-501', title: 'Q3 Enterprise Licensing', account: 'Acme Corp', amount: 25000.00, date: '2026-08-20', status: 'ACCEPTED' },
  { id: 'PRP-502', title: 'Cloud Infrastructure Setup', account: 'Stark Industries', amount: 150000.00, date: '2026-08-22', status: 'SENT' },
  { id: 'PRP-503', title: 'Security Audit Service', account: 'Wayne Enterprises', amount: 45000.00, date: '2026-08-24', status: 'DRAFT' },
];

export default function Proposals() {
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'ACCEPTED': return 'success';
      case 'SENT': return 'info';
      case 'DRAFT': return 'default';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Proposals & Quotations</Typography>
        <Button 
           variant="contained" 
           startIcon={<PictureAsPdfIcon />} 
           sx={{ bgcolor: '#3A60D0', textTransform: 'none' }}
           onClick={() => navigate('/proposals/new')}
        >
           Generate Proposal
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell><b>Proposal ID</b></TableCell>
              <TableCell><b>Title</b></TableCell>
              <TableCell><b>Account</b></TableCell>
              <TableCell><b>Amount</b></TableCell>
              <TableCell><b>Valid Until</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Action</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {mockProposals.map((prp) => (
              <TableRow key={prp.id} hover sx={{ cursor: 'pointer' }}>
                <TableCell>{prp.id}</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#3A60D0' }}>{prp.title}</TableCell>
                <TableCell>{prp.account}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>${prp.amount.toLocaleString()}</TableCell>
                <TableCell>{new Date(prp.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Chip label={prp.status} size="small" color={getStatusColor(prp.status) as any} sx={{ fontWeight: 'bold', fontSize: 11 }} />
                </TableCell>
                <TableCell>
                   <Button 
                     size="small" 
                     variant="outlined" 
                     startIcon={<PictureAsPdfIcon />}
                     onClick={() => {
                       // Tiny valid base64 PDF
                       const b64 = "JVBERi0xLjcKCjEgMCBvYmogICUgZW50cnkgcG9pbnQKPDwKICAvVHlwZSAvQ2F0YWxvZwogIC9QYWdlcyAyIDAgUgo+PgplbmRvYmoKCjIgMCBvYmoKPDwKICAvVHlwZSAvUGFnZXMKICAvTWVkaWFCb3ggWyAwIDAgMjAwIDIwMCBdCiAgL0NvdW50IDEKICAvS2lkcyBbIDMgMCBSIF0KPj4KZW5kb2JqCgozIDAgb2JqCjw8CiAgL1R5cGUgL1BhZ2UKICAvUGFyZW50IDIgMCBSCiAgL1Jlc291cmNlcyA8PAogICAgL0ZvbnQgPDwKICAgICAgL0YxIDQgMCBSCgkgICAgPj4KICA+PgogIC9Db250ZW50cyA1IDAgUgo+PgplbmRvYmoKCjQgMCBvYmoKPDwKICAvVHlwZSAvRm9udAogIC9TdWJ0eXBlIC9UeXBlMQogIC9CYXNlRm9udCAvVGltZXMtUm9tYW4KPj4KZW5kb2JqCgo1IDAgb2JqICAlIHBhZ2UgY29udGVudAo8PAogIC9MZW5ndGggNDQKPj4Kc3RyZWFtCkJUCjcwIDUwIFRECi9GMSAxMiBUZgooSGVsbG8sIFdvcmxkISkgVGoKRVQKZW5kc3RyZWFtCmVuZG9iagoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4gCjAwMDAwMDAwNjggMDAwMDAgbiAKMDAwMDAwMDE2NyAwMDAwMCBuIAowMDAwMDAwMjg3IDAwMDAwIG4gCjAwMDAwMDAzODMgMDAwMDAgbiAKdHJhaWxlcgo8PAogIC9TaXplIDYKICAvUm9vdCAxIDAgUgo+PgpzdGFydHhyZWYKNDc4CiUlRU9GCg==";
                       const byteCharacters = atob(b64);
                       const byteNumbers = new Array(byteCharacters.length);
                       for (let i = 0; i < byteCharacters.length; i++) {
                           byteNumbers[i] = byteCharacters.charCodeAt(i);
                       }
                       const byteArray = new Uint8Array(byteNumbers);
                       const pdfBlob = new Blob([byteArray], { type: 'application/pdf' });
                       const url = window.URL.createObjectURL(pdfBlob);
                       window.open(url, '_blank');
                     }}
                   >
                     View PDF
                   </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
