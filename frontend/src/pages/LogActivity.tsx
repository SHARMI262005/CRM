import React, { useState } from 'react';
import { Box, Typography, Button, Paper, TextField, MenuItem } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddTaskIcon from '@mui/icons-material/AddTask';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function LogActivity() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    activity_type: 'CALL',
    subject: '',
    outcome: '',
  });

  const handleSave = async () => {
    try {
      await axios.post('http://127.0.0.1:8000/api/v1/crm/activities/', formData);
      alert('Activity successfully logged!');
      navigate('/activities');
    } catch (err: any) {
      console.error(err);
      alert('Failed to log activity: ' + (err.response?.data ? JSON.stringify(err.response.data) : err.message));
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
         <Button onClick={() => navigate('/activities')} startIcon={<ArrowBackIcon />}>Back</Button>
         <Typography variant="h5" fontWeight="bold">Log New Activity</Typography>
      </Box>

      <Paper sx={{ p: 4, maxWidth: 600, margin: '0 auto', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
           <TextField 
             select 
             fullWidth 
             label="Activity Type" 
             value={formData.activity_type} 
             onChange={(e) => setFormData({...formData, activity_type: e.target.value})}
           >
              <MenuItem value="CALL">Call</MenuItem>
              <MenuItem value="EMAIL">Email</MenuItem>
              <MenuItem value="MEETING">Meeting</MenuItem>
              <MenuItem value="WHATSAPP">WhatsApp</MenuItem>
              <MenuItem value="NOTE">Note</MenuItem>
           </TextField>
           
           <TextField 
             fullWidth 
             label="Subject" 
             placeholder="e.g. Follow up on Q3 pricing" 
             value={formData.subject} 
             onChange={(e) => setFormData({...formData, subject: e.target.value})} 
           />
           
           <TextField 
             fullWidth 
             multiline 
             rows={4} 
             label="Outcome / Notes" 
             placeholder="Detailed notes about the activity..." 
             value={formData.outcome} 
             onChange={(e) => setFormData({...formData, outcome: e.target.value})} 
           />
        </Box>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
           <Button variant="outlined" onClick={() => navigate('/activities')}>Cancel</Button>
           <Button 
             variant="contained" 
             startIcon={<AddTaskIcon />} 
             sx={{ bgcolor: '#3A60D0', textTransform: 'none' }}
             onClick={handleSave}
           >
             Save Activity
           </Button>
        </Box>
      </Paper>
    </Box>
  );
}
