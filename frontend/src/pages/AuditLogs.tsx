import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, TextField, Select, MenuItem, FormControl,
  InputLabel, Stack, CircularProgress
} from '@mui/material';
import axios from 'axios';

const ACTION_COLOR: Record<string, any> = {
  CREATE: 'success',
  UPDATE: 'warning',
  DELETE: 'error',
};

export default function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterModel, setFilterModel] = useState('');
  const [filterAction, setFilterAction] = useState('');

  useEffect(() => {
    const params: any = {};
    if (filterModel) params.model_name = filterModel;
    if (filterAction) params.action = filterAction;

    axios.get('http://127.0.0.1:8000/api/v1/crm/audit-logs/', { params })
      .then(res => setLogs(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filterModel, filterAction]);

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 1 }}>Audit Log</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Immutable record of all changes made across the CRM system.
      </Typography>

      <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
        <Stack direction="row" spacing={2}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Module</InputLabel>
            <Select value={filterModel} label="Module" onChange={e => setFilterModel(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Lead">Leads</MenuItem>
              <MenuItem value="Opportunity">Opportunities</MenuItem>
              <MenuItem value="Partner">Partners</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Action</InputLabel>
            <Select value={filterAction} label="Action" onChange={e => setFilterAction(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="CREATE">Create</MenuItem>
              <MenuItem value="UPDATE">Update</MenuItem>
              <MenuItem value="DELETE">Delete</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell><strong>Timestamp</strong></TableCell>
                <TableCell><strong>User</strong></TableCell>
                <TableCell><strong>Action</strong></TableCell>
                <TableCell><strong>Module</strong></TableCell>
                <TableCell><strong>Record ID</strong></TableCell>
                <TableCell><strong>Changes</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No audit logs yet. Changes will appear here automatically.
                  </TableCell>
                </TableRow>
              ) : logs.map((log) => (
                <TableRow key={log.id} hover>
                  <TableCell sx={{ fontSize: '0.8rem' }}>
                    {new Date(log.timestamp).toLocaleString()}
                  </TableCell>
                  <TableCell>{log.username || log.user || 'System'}</TableCell>
                  <TableCell>
                    <Chip size="small" label={log.action} color={ACTION_COLOR[log.action] || 'default'} />
                  </TableCell>
                  <TableCell>{log.model_name}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{log.object_id}</TableCell>
                  <TableCell sx={{ maxWidth: 300 }}>
                    {log.new_value && typeof log.new_value === 'object' && Object.keys(log.new_value).length > 0 ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        {Object.entries(log.new_value).map(([key, val]) => (
                          <Typography key={key} variant="caption" sx={{ color: '#334155' }}>
                            <strong style={{ color: '#0F172A', textTransform: 'capitalize' }}>{key.replace(/_/g, ' ')}:</strong> {String(val)}
                          </Typography>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">-</Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
