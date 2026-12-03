import React, { useState } from 'react';
import { Box, Typography, Button, Paper, TextField, MenuItem, Grid } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { useNavigate } from 'react-router-dom';

export default function GenerateProposal() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Success! PDF Document generated and saved to Django MEDIA_ROOT.');
      navigate('/proposals');
    }, 1500);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
         <Button onClick={() => navigate('/proposals')} startIcon={<ArrowBackIcon />}>Back</Button>
         <Typography variant="h5" fontWeight="bold">Generate New Proposal</Typography>
      </Box>

      <Paper sx={{ p: 4, maxWidth: 800, margin: '0 auto', borderRadius: 2 }}>
        <Typography variant="h6" mb={3} color="primary">Quotation Details</Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
             <TextField select fullWidth label="Select Account" defaultValue="Acme Corp">
                <MenuItem value="Acme Corp">Acme Corp</MenuItem>
                <MenuItem value="Stark Industries">Stark Industries</MenuItem>
                <MenuItem value="Wayne Enterprises">Wayne Enterprises</MenuItem>
             </TextField>
          </Grid>
          <Grid item xs={12} md={6}>
             <TextField select fullWidth label="Select Opportunity" defaultValue="Server Upgrade">
                <MenuItem value="Server Upgrade">Acme Server Upgrade ($25,000)</MenuItem>
                <MenuItem value="Cloud Migration">Acme Cloud Migration ($45,000)</MenuItem>
             </TextField>
          </Grid>

          <Grid item xs={12}>
             <TextField fullWidth label="Proposal Title" defaultValue="Q3 Enterprise Licensing Proposal" />
          </Grid>

          <Grid item xs={12}>
             <TextField fullWidth multiline rows={4} label="Executive Summary / Scope of Work" defaultValue="This proposal outlines the timeline and costs associated with upgrading the primary enterprise server cluster..." />
          </Grid>

          <Grid item xs={12} md={6}>
             <TextField fullWidth type="date" label="Valid Until" InputLabelProps={{ shrink: true }} defaultValue="2026-09-30" />
          </Grid>
          <Grid item xs={12} md={6}>
             <TextField fullWidth type="number" label="Total Amount ($)" defaultValue={25000} />
          </Grid>
        </Grid>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
           <Button variant="outlined" onClick={() => navigate('/proposals')}>Cancel</Button>
           <Button 
             variant="contained" 
             startIcon={<PictureAsPdfIcon />} 
             sx={{ bgcolor: '#3A60D0' }}
             onClick={handleGenerate}
             disabled={loading}
           >
             {loading ? 'Generating PDF...' : 'Compile & Generate PDF'}
           </Button>
        </Box>
      </Paper>
    </Box>
  );
}
