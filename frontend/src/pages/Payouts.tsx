import React, { useState } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Checkbox } from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';

const pendingPayouts = [
  { id: 'PAY-001', partner: 'Acme Corp (PRT-001)', pan: 'ABCDE1234F', gross: 4500, tds: 450, net: 4050, status: 'PENDING' },
  { id: 'PAY-002', partner: 'Wayne Ent (PRT-002)', pan: 'ZXCVB9876M', gross: 7500, tds: 750, net: 6750, status: 'PENDING' },
];

export default function Payouts() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string[]>([]);

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelected(pendingPayouts.map(p => p.id));
    } else {
      setSelected([]);
    }
  };

  const handleSelect = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(s => s !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
           <Button onClick={() => navigate('/commissions')} startIcon={<ArrowBackIcon />}>Back</Button>
           <Typography variant="h5" fontWeight="bold">Process Payouts</Typography>
        </Box>
        <Button 
           variant="contained" 
           startIcon={<PaymentIcon />} 
           sx={{ bgcolor: '#2E7D32', textTransform: 'none' }}
           disabled={selected.length === 0}
        >
           Approve & Pay Selected ({selected.length})
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
         <Typography variant="body2" color="text.secondary">
           Select the pending partner commissions you wish to batch into payouts. TDS (10%) is automatically deducted based on the provided PAN numbers.
         </Typography>
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox 
                  indeterminate={selected.length > 0 && selected.length < pendingPayouts.length}
                  checked={pendingPayouts.length > 0 && selected.length === pendingPayouts.length}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell><b>Payout ID</b></TableCell>
              <TableCell><b>Partner</b></TableCell>
              <TableCell><b>PAN Number</b></TableCell>
              <TableCell><b>Gross Amount</b></TableCell>
              <TableCell><b>TDS (10%)</b></TableCell>
              <TableCell><b>Net Payout</b></TableCell>
              <TableCell><b>Status</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pendingPayouts.map((pay) => (
              <TableRow key={pay.id} hover selected={selected.includes(pay.id)}>
                <TableCell padding="checkbox">
                   <Checkbox checked={selected.includes(pay.id)} onChange={() => handleSelect(pay.id)} />
                </TableCell>
                <TableCell>{pay.id}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>{pay.partner}</TableCell>
                <TableCell>{pay.pan}</TableCell>
                <TableCell>${pay.gross}</TableCell>
                <TableCell sx={{ color: '#d32f2f' }}>-${pay.tds}</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#2E7D32' }}>${pay.net}</TableCell>
                <TableCell>
                  <Chip label={pay.status} size="small" color="warning" sx={{ fontWeight: 'bold', fontSize: 11 }} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
