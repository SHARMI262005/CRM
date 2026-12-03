import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, CircularProgress, Chip } from '@mui/material';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import PersonIcon from '@mui/icons-material/Person';
import axios from 'axios';

const TreeNode = ({ partner, partnersMap }: any) => {
  const children = partnersMap[partner.id] || [];

  return (
    <Box component="li" sx={{
      margin: 0,
      padding: '12px 0 0 24px',
      position: 'relative',
      listStyle: 'none',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        width: '2px',
        backgroundColor: '#CBD5E1'
      },
      '&:last-child::before': {
        bottom: 'auto',
        height: '36px'
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        top: '36px',
        left: 0,
        width: '24px',
        height: '2px',
        backgroundColor: '#CBD5E1'
      }
    }}>
      <Paper elevation={0} sx={{ 
        display: 'inline-flex', 
        alignItems: 'center', 
        p: 1.5, 
        border: '1px solid #E2E8F0', 
        borderRadius: 2,
        bgcolor: '#fff',
        minWidth: 250,
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)'
      }}>
        <Box sx={{ bgcolor: 'rgba(58, 96, 208, 0.1)', p: 1, borderRadius: '50%', mr: 2, display: 'flex' }}>
          <PersonIcon sx={{ color: '#3A60D0' }} />
        </Box>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#0F172A' }}>
            {partner.full_name || 'Unknown'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
            <Chip label={partner.partner_id} size="small" sx={{ height: 20, fontSize: '0.7rem' }} />
            {partner.custom_commission_rate && (
              <Chip label={`${partner.custom_commission_rate}% Custom`} size="small" color="success" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />
            )}
          </Box>
          {partner.metrics && (
            <Box sx={{ display: 'flex', gap: 1, mt: 1, p: 0.5, bgcolor: 'rgba(0,0,0,0.02)', borderRadius: 1 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Leads: <strong>{partner.metrics.leads_count}</strong>
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>•</Typography>
              <Typography variant="caption" sx={{ color: '#3A60D0' }}>
                Deals: <strong>{partner.metrics.opportunities_count}</strong>
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>•</Typography>
              <Typography variant="caption" sx={{ color: '#10B981' }}>
                Earned: <strong>₹{partner.metrics.total_commission.toLocaleString('en-IN', {maximumFractionDigits:0})}</strong>
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      {children.length > 0 && (
        <Box component="ul" sx={{ 
          paddingLeft: 0, 
          position: 'relative',
          margin: 0
        }}>
          {children.map((child: any) => (
            <TreeNode key={child.id} partner={child} partnersMap={partnersMap} />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default function PartnerTree() {
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/v1/partners/partners/');
        setPartners(res.data.results || res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchPartners();
  }, []);

  const partnersMap: any = {};
  const rootPartners: any[] = [];

  partners.forEach(p => {
    if (p.sponsor) {
      if (!partnersMap[p.sponsor]) partnersMap[p.sponsor] = [];
      partnersMap[p.sponsor].push(p);
    } else {
      rootPartners.push(p);
    }
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <AccountTreeIcon sx={{ fontSize: 32, color: '#3A60D0', mr: 2 }} />
        <Box>
          <Typography variant="h5" fontWeight="bold" color="primary">Partner Referral Tree</Typography>
          <Typography variant="body2" color="text.secondary">Hierarchical tree view of sponsors and their referred partners</Typography>
        </Box>
      </Box>

      <Paper elevation={0} sx={{ 
        p: 4, 
        bgcolor: '#F8FAFC', 
        borderRadius: 3, 
        border: '1px solid #E2E8F0',
        minHeight: '60vh',
        overflowX: 'auto'
      }}>
        {loading ? (
          <CircularProgress />
        ) : rootPartners.length === 0 ? (
          <Typography color="text.secondary">No partners found in the network.</Typography>
        ) : (
          <Box className="tree-container">
            {rootPartners.map(root => (
              <Box component="ul" key={root.id} sx={{ 
                paddingLeft: 0, 
                margin: 0,
                position: 'relative',
                '& > li::before, & > li::after': { display: 'none' }, // Remove lines for root node
                '& > li': { paddingLeft: 0, paddingTop: 0, mb: 4 }
              }}>
                <TreeNode partner={root} partnersMap={partnersMap} />
              </Box>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
}
