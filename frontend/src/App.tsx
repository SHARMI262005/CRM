import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { Typography, Paper, Box } from '@mui/material';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import AccountDetail from './pages/AccountDetail';
import Leads from './pages/Leads';
import Contacts from './pages/Contacts';
import Opportunities from './pages/Opportunities';
import Pipeline from './pages/Pipeline';
import Partners from './pages/Partners';
import PartnerTree from './pages/PartnerTree';
import Commissions from './pages/Commissions';
import Payouts from './pages/Payouts';
import Support from './pages/Support';
import Activities from './pages/Activities';
import LogActivity from './pages/LogActivity';
import Proposals from './pages/Proposals';
import GenerateProposal from './pages/GenerateProposal';
import Reports from './pages/Reports';
import CreateReport from './pages/CreateReport';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import PartnerDashboard from './pages/PartnerDashboard';
import GlobalSearch from './pages/GlobalSearch';
import AuditLogs from './pages/AuditLogs';
import AutomationRules from './pages/AutomationRules';
import PartnerRegistration from './pages/PartnerRegistration';
import UserManagement from './pages/UserManagement';
import { useAuth } from './contexts/AuthContext';

function Placeholder({ title }: { title: string }) {
  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>{title}</Typography>
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Typography>This is the {title} module. Development is in progress as part of the current phase...</Typography>
      </Paper>
    </Box>
  );
}

export default function App() {
  const { token, user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={token ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/forgot-password" element={token ? <Navigate to="/" replace /> : <ForgotPassword />} />
        <Route path="/reset-password/:uid/:token" element={token ? <Navigate to="/" replace /> : <ResetPassword />} />
        <Route path="/partner-registration" element={<PartnerRegistration />} />
        <Route path="/*" element={
          !token ? <Login /> :
          <Layout>
            <Routes>
              {/* If they are on /login but already have a token, send them to root */}
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/" element={user?.role === 'REFERRAL_PARTNER' ? <Navigate to="/partner-dashboard" replace /> : <Dashboard />} />
              <Route path="/search" element={<GlobalSearch />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/opportunities" element={<Opportunities />} />
              <Route path="/accounts" element={<Accounts />} />
              <Route path="/accounts/:id" element={<AccountDetail />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="/pipeline" element={<Pipeline />} />
              <Route path="/activities" element={<Activities />} />
              <Route path="/activities/new" element={<LogActivity />} />
              <Route path="/proposals" element={<Proposals />} />
              <Route path="/proposals/new" element={<GenerateProposal />} />
              <Route path="/partners" element={<Partners />} />
              <Route path="/partner-tree" element={<PartnerTree />} />
              <Route path="/commissions" element={<Commissions />} />
              <Route path="/payouts" element={<Payouts />} />
              <Route path="/support" element={<Support />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/reports/new" element={<CreateReport />} />
              <Route path="/partner-dashboard" element={<PartnerDashboard />} />
              <Route path="/settings/audit-logs" element={<AuditLogs />} />
              <Route path="/settings/automation" element={<AutomationRules />} />
              <Route path="/settings/users" element={<UserManagement />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </BrowserRouter>
  );
}
