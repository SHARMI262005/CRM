import React from 'react';
import { Box, Typography, Grid, Card, CardActionArea } from '@mui/material';
import InsertChartIcon from '@mui/icons-material/InsertChart';
import AssessmentIcon from '@mui/icons-material/Assessment';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';
import HandshakeIcon from '@mui/icons-material/Handshake';
import { useNavigate } from 'react-router-dom';

export default function Reports() {
  const navigate = useNavigate();
  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>Management Reports</Typography>
      
      <Typography variant="h6" sx={{ fontWeight: 'bold', mt: 4, mb: 2, color: 'text.secondary' }}>Sales & Pipeline</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 3 }}>
        <Box>
          <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <CardActionArea sx={{ p: 2 }} onClick={() => navigate('/')}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LeaderboardIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>Forecast & Pipeline</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">View active pipeline stages, weighted forecasts, and expected revenue.</Typography>
            </CardActionArea>
          </Card>
        </Box>
        <Box>
          <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <CardActionArea sx={{ p: 2 }} onClick={() => navigate('/leads')}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <InsertChartIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>Lead Conversion</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">Analyze lead sources, qualification rates, and conversion to opportunities.</Typography>
            </CardActionArea>
          </Card>
        </Box>
        <Box>
          <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <CardActionArea sx={{ p: 2 }} onClick={() => navigate('/opportunities')}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssessmentIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>Opportunity Aging</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">Identify stalled deals and average days spent in each pipeline stage.</Typography>
            </CardActionArea>
          </Card>
        </Box>
      </Box>

      <Typography variant="h6" sx={{ fontWeight: 'bold', mt: 5, mb: 2, color: 'text.secondary' }}>Partner Network</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 3 }}>
        <Box>
          <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <CardActionArea sx={{ p: 2 }} onClick={() => navigate('/partners')}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <HandshakeIcon color="secondary" sx={{ mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>Partner Revenue</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">Analyze top performing partners, referral volume, and won revenue.</Typography>
            </CardActionArea>
          </Card>
        </Box>
        <Box>
          <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <CardActionArea sx={{ p: 2 }} onClick={() => navigate('/commissions')}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssessmentIcon color="secondary" sx={{ mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>Commission Liability</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">Track pending payouts, approved commissions, and total financial liability.</Typography>
            </CardActionArea>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}
