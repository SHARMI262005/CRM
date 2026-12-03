import React, { useState } from 'react';
import { Box, Typography, CssBaseline, ThemeProvider, createTheme, AppBar, Toolbar, InputBase, IconButton, Menu, MenuItem, ListItemIcon } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import Sidebar from './Sidebar';
import Chatbot from './Chatbot';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const theme = createTheme({
  palette: {
    primary: {
      main: '#0B2B5C', // Deep Blue
    },
    secondary: {
      main: '#3A60D0', // Lighter Blue
    },
    success: {
      main: '#10B981', // Clean Green
    },
    background: {
      default: '#F1F5F9', // Very light slate gray
      paper: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    }
  },
  shape: {
    borderRadius: 8,
  }
});

export default function Layout({ children }: { children: React.ReactNode }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('/search?q=' + encodeURIComponent(searchQuery));
    }
  };

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    logout();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', height: '100%', width: '100%', overflow: 'hidden', margin: 0, padding: 0, flexGrow: 1 }}>
        <Sidebar />
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid #E2E8F0', bgcolor: 'white' }}>
            <Toolbar sx={{ justifyContent: 'space-between', minHeight: '70px !important' }}>
              <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 8, padding: '8px 16px', width: '450px', border: '1px solid #E2E8F0' }}>
                <SearchIcon sx={{ color: '#94A3B8', mr: 1.5 }} />
                <InputBase
                  placeholder="Global Search (Leads, Deals, Partners)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  sx={{ flex: 1, fontSize: '0.95rem' }}
                />
              </form>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {user && (
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="body2" fontWeight="bold" sx={{ color: '#0B2B5C', lineHeight: 1.2 }}>
                      {user.first_name} {user.last_name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      {user.role?.replace('_', ' ')}
                    </Typography>
                  </Box>
                )}
                <IconButton color="primary" onClick={handleMenu} sx={{ p: 0 }}>
                  <AccountCircleIcon sx={{ fontSize: 40, color: '#0B2B5C' }} />
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                  <MenuItem onClick={handleLogout}>
                    <ListItemIcon>
                      <LogoutIcon fontSize="small" />
                    </ListItemIcon>
                    Logout
                  </MenuItem>
                </Menu>
              </Box>
            </Toolbar>
          </AppBar>
          <Box component="main" sx={{ flexGrow: 1, overflowY: 'auto', p: 3, bgcolor: '#F8FAFC', display: 'flex', flexDirection: 'column' }}>
            {children}
          </Box>
        </Box>
      </Box>
      <Chatbot />
    </ThemeProvider>
  );
}
