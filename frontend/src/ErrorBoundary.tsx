import React, { Component, ErrorInfo } from 'react';
import { Box, Typography, Button } from '@mui/material';

interface Props { children: React.ReactNode; }
interface State { hasError: boolean; error: Error | null; errorInfo: ErrorInfo | null; }

export class GlobalErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 4, m: 4, bgcolor: '#fee2e2', borderRadius: 2, color: '#991b1b' }}>
          <Typography variant="h4" fontWeight="bold" mb={2}>Something went wrong.</Typography>
          <Typography variant="body1" mb={2}>The application crashed. Below is the error trace:</Typography>
          <Box sx={{ p: 2, bgcolor: '#f87171', borderRadius: 1, mb: 2, color: 'white', fontFamily: 'monospace', overflow: 'auto' }}>
            <Typography variant="body2">{this.state.error && this.state.error.toString()}</Typography>
            <br />
            <Typography variant="caption" sx={{ whiteSpace: 'pre-wrap' }}>{this.state.errorInfo?.componentStack}</Typography>
          </Box>
          <Button variant="contained" color="error" onClick={() => window.location.href = '/'}>
            Reload Page
          </Button>
          <Button variant="outlined" color="error" sx={{ ml: 2 }} onClick={() => { localStorage.clear(); window.location.href = '/login'; }}>
            Clear Storage & Login
          </Button>
        </Box>
      );
    }
    return this.props.children;
  }
}
