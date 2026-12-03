import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Button, LinearProgress, Chip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PersonIcon from '@mui/icons-material/Person';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';

const revenueData = [
  { name: 'Jan', actual: 420, forecast: 380 },
  { name: 'Feb', actual: 310, forecast: 420 },
  { name: 'Mar', actual: 680, forecast: 500 },
  { name: 'Apr', actual: 920, forecast: 700 },
  { name: 'May', actual: 1100, forecast: 950 },
  { name: 'Jun', actual: 1450, forecast: 1200 },
  { name: 'Jul', actual: 0, forecast: 1500 },
  { name: 'Aug', actual: 0, forecast: 1750 },
];

const stageData = [
  { name: 'Discovery', value: 18, color: '#3A60D0' },
  { name: 'Qualified', value: 12, color: '#7C3AED' },
  { name: 'Proposal', value: 9, color: '#DD6B20' },
  { name: 'Negotiation', value: 6, color: '#D97706' },
  { name: 'Won', value: 4, color: '#10B981' },
];

const sourceData = [
  { name: 'Partner', value: 38, color: '#3A60D0' },
  { name: 'Website', value: 27, color: '#10B981' },
  { name: 'Outreach', value: 18, color: '#DD6B20' },
  { name: 'Event', value: 10, color: '#7C3AED' },
  { name: 'Other', value: 7, color: '#94A3B8' },
];

function KpiCard({ title, value, sub, icon, color, trend }: any) {
  return (
    <Paper elevation={0} sx={{
      flex: 1, p: 2.5, borderRadius: 2, border: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0
    }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
        <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: color + '18', color: color, display: 'flex' }}>{icon}</Box>
        {trend && <Chip label={trend} size="small" sx={{ bgcolor: '#DCFCE7', color: '#15803D', fontWeight: 700, fontSize: '0.7rem', height: 22 }} />}
      </Box>
      <Typography variant="h5" fontWeight={700} color="#0F172A" noWrap>{value}</Typography>
      <Typography variant="body2" fontWeight={600} color="#334155" noWrap>{title}</Typography>
      <Typography variant="caption" color="text.secondary" noWrap>{sub}</Typography>
    </Paper>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_leads: 0, total_opps: 0, won_opps: 0,
    revenue: 0, total_pipeline: 0, weighted_pipeline: 0,
  });

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/v1/crm/dashboard/')
      .then(res => setStats(res.data))
      .catch(console.error);
  }, []);

  const fmt = (n?: number) => {
    if (n === undefined || n === null) return '0';
    return n >= 100000 ? '₹' + (n / 100000).toFixed(1) + 'L' : '₹' + n.toLocaleString();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%', height: '100%' }}>

      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="#0F172A">Executive Dashboard</Typography>
          <Typography variant="caption" color="text.secondary">Real-time business performance</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />}
          sx={{ bgcolor: '#0B2B5C', textTransform: 'none', px: 2.5, fontWeight: 600, borderRadius: 2 }}
          onClick={() => navigate('/leads')}>
          New Lead
        </Button>
      </Box>

      {/* KPI Row — 6 cards using flex */}
      <Box sx={{ display: 'flex', gap: 2, width: '100%' }}>
        <KpiCard title="Active Leads" value={stats.total_leads} sub="In pipeline" icon={<PersonIcon sx={{ fontSize: 20 }} />} color="#3A60D0" trend="+12%" />
        <KpiCard title="Opportunities" value={stats.opportunities || stats.total_opps} sub="Open deals" icon={<TrendingUpIcon sx={{ fontSize: 20 }} />} color="#7C3AED" trend="+8%" />
        <KpiCard title="Total Pipeline" value={fmt(stats.total_pipeline)} sub="Active value" icon={<TrendingUpIcon sx={{ fontSize: 20 }} />} color="#DD6B20" />
        <KpiCard title="Wtd. Forecast" value={fmt(stats.weighted_pipeline)} sub="Prob. adjusted" icon={<EmojiEventsIcon sx={{ fontSize: 20 }} />} color="#10B981" />
        <KpiCard title="Won Revenue" value={fmt(stats.revenue)} sub="Closed deals" icon={<AttachMoneyIcon sx={{ fontSize: 20 }} />} color="#0B2B5C" trend="+24%" />
        <KpiCard title="Won Deals" value={stats.won_opportunities || stats.won_opps} sub="This quarter" icon={<EmojiEventsIcon sx={{ fontSize: 20 }} />} color="#D97706" />
      </Box>

      {/* Revenue Chart — full width */}
      <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #E2E8F0', width: '100%', boxSizing: 'border-box' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>Revenue vs Forecast</Typography>
            <Typography variant="caption" color="text.secondary">Monthly actual vs projected (₹ in thousands)</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            {[['#3A60D0', 'Actual'], ['#10B981', 'Forecast']].map(([c, l]) => (
              <Box key={l} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 12, height: 3, bgcolor: c, borderRadius: 1 }} />
                <Typography variant="caption" color="text.secondary">{l}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ width: '100%', height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3A60D0" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3A60D0" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gF" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={v => v === 0 ? '0' : v + 'k'} />
              <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 13 }} formatter={(v: any) => ['₹' + v + 'k']} />
              <Area type="monotone" dataKey="forecast" stroke="#10B981" strokeWidth={2} strokeDasharray="5 5" fillOpacity={1} fill="url(#gF)" />
              <Area type="monotone" dataKey="actual" stroke="#3A60D0" strokeWidth={2.5} fillOpacity={1} fill="url(#gA)" />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Bottom Row — 3 panels filling full width */}
      <Box sx={{ display: 'flex', gap: 2, width: '100%', flex: 1, minHeight: 0 }}>

        {/* Pipeline Stage Bar */}
        <Paper elevation={0} sx={{ flex: 5, p: 2.5, borderRadius: 2, border: '1px solid #E2E8F0', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Typography variant="subtitle1" fontWeight={700}>Pipeline by Stage</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>Active opportunity count</Typography>
          <Box sx={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stageData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {stageData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Paper>

        {/* Lead Sources Pie */}
        <Paper elevation={0} sx={{ flex: 3, p: 2.5, borderRadius: 2, border: '1px solid #E2E8F0', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Typography variant="subtitle1" fontWeight={700}>Lead Sources</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>Where leads originate</Typography>
          <Box sx={{ flex: 1 }}>
            <ResponsiveContainer width="100%" height={130}>
              <PieChart>
                <Pie data={sourceData} cx="50%" cy="50%" outerRadius={55} dataKey="value" paddingAngle={3}>
                  {sourceData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', fontSize: 12 }} formatter={(v: any) => [v + '%']} />
              </PieChart>
            </ResponsiveContainer>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6 }}>
            {sourceData.map((d, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: d.color, flexShrink: 0 }} />
                  <Typography variant="caption" color="text.secondary">{d.name}</Typography>
                </Box>
                <Typography variant="caption" fontWeight={700}>{d.value}%</Typography>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* Stage Conversion */}
        <Paper elevation={0} sx={{ flex: 4, p: 2.5, borderRadius: 2, border: '1px solid #E2E8F0', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Typography variant="subtitle1" fontWeight={700}>Stage Conversion</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>Win rate through pipeline</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
            {stageData.map((s, i) => {
              const pct = Math.round((s.value / stageData[0].value) * 100);
              return (
                <Box key={i}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" fontWeight={600}>{s.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{s.value} · {pct}%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={pct} sx={{
                    height: 7, borderRadius: 4, bgcolor: '#F1F5F9',
                    '& .MuiLinearProgress-bar': { bgcolor: s.color, borderRadius: 4 }
                  }} />
                </Box>
              );
            })}
          </Box>
        </Paper>

      </Box>
    </Box>
  );
}
