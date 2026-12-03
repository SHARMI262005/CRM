import React from 'react';
import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PersonIcon from '@mui/icons-material/Person';
import ContactsIcon from '@mui/icons-material/Contacts';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';
import HandshakeIcon from '@mui/icons-material/Handshake';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import DescriptionIcon from '@mui/icons-material/Description';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import SettingsIcon from '@mui/icons-material/Settings';
import SecurityIcon from '@mui/icons-material/Security';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const SIDEBAR_WIDTH = 260;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { text: 'Leads', icon: <PersonIcon />, path: '/leads' },
  { text: 'Opportunities', icon: <LeaderboardIcon />, path: '/opportunities' },
  { text: 'Accounts', icon: <ContactsIcon />, path: '/accounts' },
  { text: 'Contacts', icon: <PersonIcon />, path: '/contacts' },
  { text: 'Pipeline', icon: <ViewKanbanIcon />, path: '/pipeline' },
  { text: 'Activities', icon: <AssessmentIcon />, path: '/activities' },
  { text: 'Proposals', icon: <DescriptionIcon />, path: '/proposals' },
  { text: 'Partners', icon: <HandshakeIcon />, path: '/partners' },
  { text: 'Partner Tree', icon: <AccountTreeIcon />, path: '/partner-tree' },
  { text: 'Commissions', icon: <AssessmentIcon />, path: '/commissions' },
  { text: 'Support', icon: <AssessmentIcon />, path: '/support' },
  { text: 'Reports', icon: <AssessmentIcon />, path: '/reports' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  let activeMenuItems = menuItems;

  const settingsItems = [
    { text: 'Automation', icon: <AutoAwesomeIcon />, path: '/settings/automation' },
    { text: 'Audit Log', icon: <SecurityIcon />, path: '/settings/audit-logs' },
  ];

  if (user?.role === 'SUPER_ADMIN') {
    settingsItems.unshift({ text: 'User Management', icon: <AdminPanelSettingsIcon />, path: '/settings/users' });
  }

  return (
    <Box sx={{
      width: SIDEBAR_WIDTH,
      flexShrink: 0,
      bgcolor: '#FFFFFF',
      borderRight: '1px solid #E2E8F0',
      color: '#334155',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }} onClick={() => navigate(user?.role === 'REFERRAL_PARTNER' ? '/partner-dashboard' : '/')}>
        <img src="/bizentrix-logo.jpg" alt="Bizentrix Logo" style={{ width: 32, height: 32, borderRadius: 4 }} />
        <Box>
          <Typography variant="subtitle1" fontWeight="bold" color="#0B2B5C" sx={{ lineHeight: 1.2 }}>Bizentrix</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>Technologies</Typography>
        </Box>
      </Box>
      <Divider sx={{ borderColor: '#E2E8F0' }} />
      <List sx={{ flexGrow: 1, overflowY: 'auto', px: 2, pt: 2 }}>
        {activeMenuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={isActive}
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  '&.Mui-selected': {
                    bgcolor: '#EFF6FF',
                    color: '#0B2B5C',
                    '&:hover': { bgcolor: '#DBEAFE' }
                  },
                  '&:hover': { bgcolor: '#F1F5F9' }
                }}
              >
                <ListItemIcon sx={{ color: isActive ? '#0B2B5C' : '#64748B', minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: isActive ? 600 : 500, fontSize: '0.9rem' }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Box sx={{ px: 2, pb: 1 }}>
        <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ px: 1 }}>SETTINGS</Typography>
        <List disablePadding sx={{ mt: 0.5 }}>
          {settingsItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  selected={isActive}
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: 2,
                    '&.Mui-selected': { bgcolor: '#EFF6FF', color: '#0B2B5C' },
                    '&:hover': { bgcolor: '#F1F5F9' }
                  }}
                >
                  <ListItemIcon sx={{ color: isActive ? '#0B2B5C' : '#64748B', minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: isActive ? 600 : 500, fontSize: '0.9rem' }} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Box>
  );
}


