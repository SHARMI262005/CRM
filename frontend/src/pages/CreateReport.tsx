import React from 'react';
import { Box, Typography, Button, Paper, TextField, MenuItem, Grid } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { useNavigate } from 'react-router-dom';

export default function CreateReport() {
  const navigate = useNavigate();

  const handleGenerate = () => {
    alert('Report generation scheduled. You will be notified when the export is ready.');
    navigate('/reports');
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
         <Button onClick={() => navigate('/reports')} startIcon={<ArrowBackIcon />}>Back</Button>
         <Typography variant="h5" fontWeight="bold">Custom Report Builder</Typography>
      </Box>

      <Paper sx={{ p: 4, maxWidth: 800, margin: '0 auto', borderRadius: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
             <TextField fullWidth label="Report Name" placeholder="e.g. Q3 Sales Performance" />
          </Grid>

          <Grid item xs={12} md={6}>
             <TextField select fullWidth label="Data Source" defaultValue="OPPORTUNITIES">
                <MenuItem value="LEADS">Leads & Conversion</MenuItem>
                <MenuItem value="OPPORTUNITIES">Opportunities & Pipeline</MenuItem>
                <MenuItem value="COMMISSIONS">Partner Commissions</MenuItem>
                <MenuItem value="TICKETS">Support SLA</MenuItem>
             </TextField>
          </Grid>
          
          <Grid item xs={12} md={6}>
             <TextField select fullWidth label="Group By" defaultValue="SALES_REP">
                <MenuItem value="SALES_REP">Sales Representative</MenuItem>
                <MenuItem value="MONTH">Month</MenuItem>
                <MenuItem value="STAGE">Deal Stage</MenuItem>
                <MenuItem value="SOURCE">Lead Source</MenuItem>
             </TextField>
          </Grid>

          <Grid item xs={12} md={6}>
             <TextField fullWidth type="date" label="Date Range (Start)" InputLabelProps={{ shrink: true }} defaultValue="2026-01-01" />
          </Grid>
          <Grid item xs={12} md={6}>
             <TextField fullWidth type="date" label="Date Range (End)" InputLabelProps={{ shrink: true }} defaultValue="2026-12-31" />
          </Grid>
        </Grid>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
           <Button variant="outlined" onClick={() => navigate('/reports')}>Cancel</Button>
           <Button 
             variant="contained" 
             startIcon={<AssessmentIcon />} 
             sx={{ bgcolor: '#3A60D0' }}
             onClick={handleGenerate}
           >
             Run Report
           </Button>
        </Box>
      </Paper>
    </Box>
  );
}
