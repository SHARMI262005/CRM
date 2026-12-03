import React, { useState, useRef, useEffect } from 'react';
import {
  Box, Paper, Typography, TextField, IconButton, Fab,
  Avatar, Chip, Fade, Divider
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import CloseIcon from '@mui/icons-material/Close';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import axios from 'axios';

interface Message {
  id: number;
  text: string;
  from: 'bot' | 'user';
  time: string;
}

const QUICK_ACTIONS = [
  'How many leads do we have?',
  'Show me the pipeline',
  'What is our revenue?',
  'How many partners are approved?',
];

const formatBotText = (text: string) => {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const formatted = line
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/•/g, '&bull;');
    return <div key={i} dangerouslySetInnerHTML={{ __html: formatted || '&nbsp;' }} />;
  });
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      from: 'bot',
      text: "👋 Hello! I'm your Bizentrix CRM Assistant.\n\nAsk me anything about your leads, pipeline, revenue, or partners!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = {
      id: Date.now(),
      from: 'user',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/v1/crm/chatbot/', { message: text });
      const botMsg: Message = {
        id: Date.now() + 1,
        from: 'bot',
        text: res.data.reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, from: 'bot',
        text: '⚠️ Sorry, I had trouble connecting. Please try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <Fab
        onClick={() => setOpen(o => !o)}
        sx={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 1300,
          bgcolor: '#0B2B5C', color: 'white', width: 56, height: 56,
          boxShadow: '0 8px 32px rgba(11,43,92,0.35)',
          '&:hover': { bgcolor: '#163a6e' },
          transition: 'all 0.2s',
        }}
      >
        {open ? <CloseIcon /> : <SmartToyIcon />}
      </Fab>

      {/* Chat Window */}
      <Fade in={open}>
        <Paper
          elevation={8}
          sx={{
            position: 'fixed', bottom: 96, right: 28, zIndex: 1299,
            width: 380, height: 540, borderRadius: 3, overflow: 'hidden',
            display: 'flex', flexDirection: 'column',
            boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
          }}
        >
          {/* Header */}
          <Box sx={{
            bgcolor: '#0B2B5C', px: 2.5, py: 2,
            display: 'flex', alignItems: 'center', gap: 1.5,
          }}>
            <Avatar sx={{ bgcolor: '#3A60D0', width: 36, height: 36 }}>
              <SmartToyIcon sx={{ fontSize: 20 }} />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" color="white" fontWeight={700}>Bizentrix Assistant</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#10B981' }} />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>Online</Typography>
              </Box>
            </Box>
            <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: 'rgba(255,255,255,0.7)' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Messages */}
          <Box sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: '#F8FAFC', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {messages.map(msg => (
              <Box key={msg.id} sx={{
                display: 'flex', flexDirection: msg.from === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-end', gap: 1
              }}>
                <Avatar sx={{
                  width: 28, height: 28, flexShrink: 0,
                  bgcolor: msg.from === 'bot' ? '#0B2B5C' : '#E2E8F0',
                  color: msg.from === 'bot' ? 'white' : '#64748B',
                }}>
                  {msg.from === 'bot' ? <SmartToyIcon sx={{ fontSize: 14 }} /> : <PersonIcon sx={{ fontSize: 14 }} />}
                </Avatar>
                <Box sx={{ maxWidth: '78%' }}>
                  <Paper elevation={0} sx={{
                    px: 1.8, py: 1.2, borderRadius: msg.from === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    bgcolor: msg.from === 'user' ? '#0B2B5C' : 'white',
                    color: msg.from === 'user' ? 'white' : '#1e293b',
                    border: msg.from === 'bot' ? '1px solid #E2E8F0' : 'none',
                    fontSize: '0.85rem', lineHeight: 1.6,
                  }}>
                    {formatBotText(msg.text)}
                  </Paper>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3, display: 'block', textAlign: msg.from === 'user' ? 'right' : 'left' }}>
                    {msg.time}
                  </Typography>
                </Box>
              </Box>
            ))}

            {loading && (
              <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
                <Avatar sx={{ width: 28, height: 28, bgcolor: '#0B2B5C' }}>
                  <SmartToyIcon sx={{ fontSize: 14 }} />
                </Avatar>
                <Paper elevation={0} sx={{ px: 2, py: 1.5, borderRadius: '16px 16px 16px 4px', border: '1px solid #E2E8F0', bgcolor: 'white' }}>
                  <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                    {[0, 1, 2].map(i => (
                      <Box key={i} sx={{
                        width: 6, height: 6, borderRadius: '50%', bgcolor: '#94A3B8',
                        animation: 'bounce 1.2s ease-in-out infinite',
                        animationDelay: i * 0.2 + 's',
                        '@keyframes bounce': {
                          '0%, 80%, 100%': { transform: 'scale(0.7)', opacity: 0.5 },
                          '40%': { transform: 'scale(1)', opacity: 1 }
                        }
                      }} />
                    ))}
                  </Box>
                </Paper>
              </Box>
            )}
            <div ref={bottomRef} />
          </Box>

          {/* Quick Actions */}
          {messages.length <= 1 && (
            <Box sx={{ px: 2, py: 1, bgcolor: 'white', borderTop: '1px solid #E2E8F0' }}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.8, display: 'block' }}>Quick questions:</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                {QUICK_ACTIONS.map(q => (
                  <Chip
                    key={q} label={q} size="small" variant="outlined" clickable
                    onClick={() => sendMessage(q)}
                    sx={{ fontSize: '0.72rem', borderColor: '#E2E8F0', '&:hover': { bgcolor: '#EFF6FF', borderColor: '#3A60D0' } }}
                  />
                ))}
              </Box>
            </Box>
          )}

          <Divider />

          {/* Input */}
          <Box sx={{ p: 1.5, bgcolor: 'white', display: 'flex', gap: 1, alignItems: 'center' }}>
            <TextField
              inputRef={inputRef}
              fullWidth size="small" placeholder="Ask me anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
              disabled={loading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3, bgcolor: '#F8FAFC',
                  '&.Mui-focused fieldset': { borderColor: '#0B2B5C' }
                }
              }}
            />
            <IconButton
              onClick={() => sendMessage(input)} disabled={!input.trim() || loading}
              sx={{ bgcolor: '#0B2B5C', color: 'white', borderRadius: 2, '&:hover': { bgcolor: '#163a6e' }, '&:disabled': { bgcolor: '#E2E8F0' } }}
            >
              <SendIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </Paper>
      </Fade>
    </>
  );
}
