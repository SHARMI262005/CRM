import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { GlobalErrorBoundary } from './ErrorBoundary';
import { GoogleOAuthProvider } from '@react-oauth/google';

// Use a placeholder client ID if one is not provided in env.
// The user must provide their own for this to actually log in.
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'DUMMY_CLIENT_ID.apps.googleusercontent.com';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </GoogleOAuthProvider>
    </GlobalErrorBoundary>
  </React.StrictMode>
);
