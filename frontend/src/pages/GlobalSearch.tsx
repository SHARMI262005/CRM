import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, List, ListItem, ListItemText, Divider, CircularProgress, Chip } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function GlobalSearch() {
  const [results, setResults] = useState<{ leads: any[], opps: any[], partners: any[] }>({ leads: [], opps: [], partners: [] });
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search).get('q') || '';

  useEffect(() => {
    if (!query) return;
    
    const fetchResults = async () => {
      setLoading(true);
      try {
        const [leadsRes, oppsRes, partnersRes] = await Promise.all([
          axios.get('http://127.0.0.1:8000/api/v1/crm/leads/?search=' + encodeURIComponent(query)),
          axios.get('http://127.0.0.1:8000/api/v1/crm/opportunities/?search=' + encodeURIComponent(query)),
          axios.get('http://127.0.0.1:8000/api/v1/partners/partners/?search=' + encodeURIComponent(query))
        ]);
        
        setResults({
          leads: leadsRes.data,
          opps: oppsRes.data,
          partners: partnersRes.data
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchResults();
  }, [query]);

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
        Search Results for "{query}"
      </Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {results.leads.length > 0 && (
            <Paper sx={{ borderRadius: 2 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>Leads ({results.leads.length})</Typography>
              <List disablePadding>
                {results.leads.map((lead, i) => (
                  <React.Fragment key={lead.id}>
                    <ListItem button onClick={() => navigate('/leads')}>
                      <ListItemText 
                        primary={<>{lead.company_name} <Chip size="small" label={lead.status} sx={{ ml: 1 }} /></>}
                        secondary={lead.first_name + ' ' + lead.last_name + ' | ' + lead.email + ' | ' + lead.phone}
                      />
                    </ListItem>
                    {i < results.leads.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          )}

          {results.opps.length > 0 && (
            <Paper sx={{ borderRadius: 2 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>Opportunities ({results.opps.length})</Typography>
              <List disablePadding>
                {results.opps.map((opp, i) => (
                  <React.Fragment key={opp.id}>
                    <ListItem button onClick={() => navigate('/pipeline')}>
                      <ListItemText 
                        primary={<>{opp.name} <Chip size="small" label={opp.stage} color="primary" sx={{ ml: 1 }} /></>}
                        secondary={'Value: $' + opp.estimated_value + ' | Prob: ' + opp.probability + '%'}
                      />
                    </ListItem>
                    {i < results.opps.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          )}

          {results.partners.length > 0 && (
            <Paper sx={{ borderRadius: 2 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>Partners ({results.partners.length})</Typography>
              <List disablePadding>
                {results.partners.map((partner, i) => (
                  <React.Fragment key={partner.id}>
                    <ListItem button onClick={() => navigate('/partners')}>
                      <ListItemText 
                        primary={<>{partner.company_name || 'Individual Partner'} <Chip size="small" label={partner.status} color={partner.status === 'APPROVED' ? 'success' : 'default'} sx={{ ml: 1 }} /></>}
                        secondary={'Code: ' + partner.referral_code + ' | Type: ' + partner.partner_type}
                      />
                    </ListItem>
                    {i < results.partners.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          )}
          
          {results.leads.length === 0 && results.opps.length === 0 && results.partners.length === 0 && (
            <Paper sx={{ p: 5, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>
              <Typography variant="h6">No results found for "{query}"</Typography>
              <Typography variant="body2">Try searching by company name, email, or exact ID.</Typography>
            </Paper>
          )}
        </Box>
      )}
    </Box>
  );
}
