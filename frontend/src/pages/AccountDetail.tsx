import React from 'react';
import { Box, Typography, Button, Paper, Grid, Tabs, Tab, Divider, Chip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import BusinessIcon from '@mui/icons-material/Business';

export default function AccountDetail() {
  const [tabValue, setTabValue] = React.useState(0);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ bgcolor: '#E3F2FD', p: 1.5, borderRadius: 2, color: '#3A60D0' }}>
            <BusinessIcon fontSize="large" />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h5" fontWeight="bold">ABC Manufacturing Pvt Ltd</Typography>
              <Chip label="Customer" size="small" color="success" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 'bold' }} />
            </Box>
            <Typography variant="body2" color="text.secondary">Account ID: ACC-000123 • Industry: Manufacturing • Bengaluru, India</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<EditIcon />} sx={{ textTransform: 'none' }}>Edit Account</Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[{t:'Open Opportunities', v:'5', s:'Total Value: $2.45M', c:'primary'}, {t:'Total Contacts', v:'5', s:'Decision Makers: 2', c:'info'}, {t:'Active Deals', v:'3', s:'Pipeline Value: $1.2M', c:'success'}].map((stat, i) => (
          <Grid item xs={12} sm={4} key={i}>
            <Paper sx={{ p: 2, borderRadius: 2, borderLeft: 4, borderColor: `${stat.c}.main` }}>
              <Typography variant="body2" color="text.secondary">{stat.t}</Typography>
              <Typography variant="h5" fontWeight="bold" my={0.5}>{stat.v}</Typography>
              <Typography variant="caption" color="text.secondary">{stat.s}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Tabs */}
      <Paper sx={{ borderRadius: 2 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ px: 2 }}>
            <Tab label="Account Overview" sx={{ textTransform: 'none', fontWeight: 'bold' }} />
            <Tab label="Contacts (5)" sx={{ textTransform: 'none' }} />
            <Tab label="Opportunities (5)" sx={{ textTransform: 'none' }} />
            <Tab label="Activities (12)" sx={{ textTransform: 'none' }} />
            <Tab label="Notes (3)" sx={{ textTransform: 'none' }} />
          </Tabs>
        </Box>
        <Box sx={{ p: 3 }}>
          {tabValue === 0 && (
            <Grid container spacing={4}>
              <Grid item xs={12} md={8}>
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>Account Information</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}><Typography variant="body2" color="text.secondary">Legal Name</Typography><Typography variant="body2" fontWeight="medium">ABC Manufacturing Pvt Ltd</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2" color="text.secondary">Employees</Typography><Typography variant="body2" fontWeight="medium">650</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2" color="text.secondary">Website</Typography><Typography variant="body2" color="primary">www.abcmanufacturing.com</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2" color="text.secondary">Annual Revenue</Typography><Typography variant="body2" fontWeight="medium">$50M - $100M</Typography></Grid>
                  <Grid item xs={12}><Typography variant="body2" color="text.secondary">Address</Typography><Typography variant="body2" fontWeight="medium">#23, Industrial Area, Whitefield, Bengaluru</Typography></Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>Account Type</Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 4 }}>
                  <Chip label="Prospect" variant="outlined" />
                  <Chip label="Customer" color="primary" sx={{ bgcolor: '#E3F2FD', color: '#3A60D0', fontWeight: 'bold' }} />
                  <Chip label="Partner" variant="outlined" />
                  <Chip label="Vendor" variant="outlined" />
                </Box>
              </Grid>
            </Grid>
          )}
          {tabValue === 1 && <Typography>Contacts Table Placeholder</Typography>}
        </Box>
      </Paper>
    </Box>
  );
}
