import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';
import axios from 'axios';

const stages = ['DISCOVERY', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];

export default function Pipeline() {
  const [opportunities, setOpportunities] = useState<any[]>([]);

  useEffect(() => {
    const fetchOpps = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/v1/crm/opportunities/');
        setOpportunities(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchOpps();
  }, []);

  const handleDragStart = (e: any, oppId: number) => {
    e.dataTransfer.setData('oppId', oppId.toString());
  };

  const handleDragOver = (e: any) => {
    e.preventDefault(); // allow drop
  };

  const handleDrop = async (e: any, newStage: string) => {
    e.preventDefault();
    const oppId = e.dataTransfer.getData('oppId');
    if (!oppId) return;
    
    let lostReason = '';
    if (newStage === 'LOST') {
      const reason = window.prompt("Please enter the reason for losing this opportunity:");
      if (reason === null) return; // User cancelled
      lostReason = reason;
    }

    // Optimistic UI update
    setOpportunities(prev => prev.map(o => o.id === parseInt(oppId) ? { ...o, stage: newStage, lost_reason: lostReason } : o));

    try {
      const payload: any = { stage: newStage };
      if (newStage === 'LOST') {
        payload.lost_reason = lostReason;
      }
      await axios.patch(`http://127.0.0.1:8000/api/v1/crm/opportunities/${oppId}/`, payload);
    } catch (err) {
      console.error(err);
      alert('Failed to move opportunity. Reverting.');
      // Re-fetch to revert on failure
      const res = await axios.get('http://127.0.0.1:8000/api/v1/crm/opportunities/');
      setOpportunities(res.data);
    }
  };

  return (
    <Box sx={{ height: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Pipeline Board</Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2, height: 'calc(100vh - 150px)' }}>
        {stages.map(stage => {
          const stageOpps = opportunities.filter(o => o.stage === stage);
          const totalValue = stageOpps.reduce((sum, opp) => sum + parseFloat(opp.estimated_value || 0), 0);
          
          return (
            <Box 
              key={stage} 
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage)}
              sx={{ minWidth: 300, width: 300, bgcolor: 'rgba(0,0,0,0.03)', borderRadius: 2, p: 2, display: 'flex', flexDirection: 'column' }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography fontWeight="bold" color="text.secondary">{stage}</Typography>
                <Typography fontWeight="bold" color="primary">${(totalValue / 1000).toFixed(1)}k</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
                {stageOpps.map(opp => (
                  <Card 
                    key={opp.id} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, opp.id)}
                    sx={{ cursor: 'grab', '&:active': { cursor: 'grabbing' }, '&:hover': { boxShadow: 3 } }}
                  >
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Typography variant="subtitle2" fontWeight="bold">{opp.name}</Typography>
                        {opp.days_in_stage > 7 && opp.stage !== 'WON' && opp.stage !== 'LOST' && (
                          <Chip label={`${opp.days_in_stage}d`} size="small" color="error" sx={{ height: 16, fontSize: 10, fontWeight: 'bold' }} />
                        )}
                      </Box>
                      <Typography variant="body2" color="text.secondary" mb={1}>{opp.opportunity_id}</Typography>
                      <Typography variant="body2" fontWeight="bold" color="primary">${opp.estimated_value}</Typography>
                      {opp.stage === 'LOST' && opp.lost_reason && (
                        <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block', fontStyle: 'italic' }}>
                          Reason: {opp.lost_reason}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                ))}
                {stageOpps.length === 0 && <Typography variant="caption" color="text.secondary" align="center" mt={2}>Drop deals here</Typography>}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
