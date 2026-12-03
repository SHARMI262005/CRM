import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import AddTaskIcon from '@mui/icons-material/AddTask';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Activities() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState<any[]>([]);

  const fetchActivities = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/v1/crm/activities/');
      setActivities(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'CALL': return 'info';
      case 'EMAIL': return 'secondary';
      case 'MEETING': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Activity Timeline</Typography>
        <Button 
           variant="contained" 
           startIcon={<AddTaskIcon />} 
           color="primary"
           onClick={() => navigate('/activities/new')}
        >
           Log Activity
        </Button>
      </Box>

      <Paper sx={{ p: 4, borderRadius: 2 }}>
        {activities.length === 0 ? (
          <Typography align="center" color="text.secondary">No activities logged yet.</Typography>
        ) : (
          <Box sx={{ position: 'relative', ml: 2, borderLeft: '2px solid #E2E8F0', pl: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {activities.map((act) => (
              <Box key={act.id} sx={{ position: 'relative' }}>
                {/* Timeline Dot */}
                <Box sx={{ 
                  position: 'absolute', 
                  left: -41, 
                  top: 4, 
                  width: 14, 
                  height: 14, 
                  borderRadius: '50%', 
                  bgcolor: getTypeColor(act.activity_type) === 'info' ? '#3182CE' : 
                           getTypeColor(act.activity_type) === 'warning' ? '#DD6B20' : 
                           getTypeColor(act.activity_type) === 'secondary' ? '#805AD5' : '#718096',
                  border: '2px solid #FFFFFF',
                  boxShadow: '0 0 0 1px #CBD5E0'
                }} />
                
                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                  {new Date(act.created_date).toLocaleString([], { hour: '2-digit', minute: '2-digit', dateStyle: 'short' })}
                </Typography>
                
                <Box sx={{ mt: 0.5 }}>
                  <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
                    {act.subject}
                    <Chip label={act.activity_type} size="small" sx={{ ml: 2, height: 20, fontSize: 10, fontWeight: 'bold' }} 
                      color={getTypeColor(act.activity_type) as any} />
                  </Typography>
                  <Typography variant="body2" color="text.primary" sx={{ mt: 1, whiteSpace: 'pre-line' }}>
                    {act.notes || "No details provided."}
                  </Typography>
                  {act.outcome && (
                    <Typography variant="caption" sx={{ mt: 1, display: 'block', fontStyle: 'italic', color: 'success.main' }}>
                      Outcome: {act.outcome}
                    </Typography>
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
}
