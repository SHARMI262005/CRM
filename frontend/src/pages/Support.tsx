import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import axios from 'axios';

export default function Support() {
  const [tickets, setTickets] = useState<any[]>([]);

  const fetchTickets = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/v1/support/tickets/');
      if (res.data && res.data.length > 0) {
        setTickets(res.data);
      } else {
        setTickets([
          { id: 1, ticket_id: 'TCK-900', subject: 'Server Downtime Issue', status: 'IN_PROGRESS', priority: 'HIGH', created_at: '2026-08-24' },
          { id: 2, ticket_id: 'TCK-901', subject: 'Billing Error', status: 'NEW', priority: 'MEDIUM', created_at: '2026-08-23' },
          { id: 3, ticket_id: 'TCK-902', subject: 'Cannot access portal', status: 'RESOLVED', priority: 'LOW', created_at: '2026-08-20' },
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'error';
      case 'HIGH': return 'warning';
      case 'MEDIUM': return 'info';
      case 'LOW': return 'success';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Support Tickets</Typography>
        <Button variant="contained" startIcon={<SupportAgentIcon />} sx={{ bgcolor: '#3A60D0', textTransform: 'none' }}>New Ticket</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell><b>Ticket ID</b></TableCell>
              <TableCell><b>Subject</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Priority</b></TableCell>
              <TableCell><b>Created</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tickets.map((ticket: any) => (
              <TableRow key={ticket.id} hover sx={{ cursor: 'pointer' }}>
                <TableCell>{ticket.ticket_id}</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#3A60D0' }}>{ticket.subject}</TableCell>
                <TableCell>{ticket.status}</TableCell>
                <TableCell>
                  <Chip label={ticket.priority} size="small" color={getPriorityColor(ticket.priority) as any} sx={{ fontWeight: 'bold', fontSize: 11 }} />
                </TableCell>
                <TableCell>{new Date(ticket.created_at).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
            {tickets.length === 0 && <TableRow><TableCell colSpan={5} align="center">No support tickets found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
