import React, { useState, useEffect, useContext, useRef } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from '../../context/AuthContext';
import { Container, Card, Typography, Box, TextField, Button, Chip } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import './Chat.css';

const socket = io('http://localhost:5000');

// ─── Chat Page Component ───────────────────────────────────────────────────────
const Chat = () => {
    const { user } = useContext(AuthContext);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        socket.emit('join_room', 'global');
        setIsConnected(true);

        socket.on('receive_message', (data) => {
            setMessages((prev) => [...prev, data]);
        });

        socket.on('disconnect', () => setIsConnected(false));
        socket.on('connect', () => setIsConnected(true));

        return () => {
            socket.off('receive_message');
            socket.off('disconnect');
            socket.off('connect');
        };
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!message.trim()) return;
        socket.emit('send_message', {
            room: 'global',
            senderName: user?.name || 'Anonymous',
            senderId: user?._id || 'guest',
            senderRole: user?.role || 'user',
            messageText: message.trim(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
        setMessage('');
        inputRef.current?.focus();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            handleSend(e);
        }
    };

    const clearMessages = () => setMessages([]);

    // Group consecutive messages from the same sender
    const groupedMessages = messages.reduce((acc, msg, i) => {
        const prev = messages[i - 1];
        const isGrouped = prev && prev.senderId === msg.senderId;
        acc.push({ ...msg, isGrouped });
        return acc;
    }, []);

    return (
        <Container maxWidth="sm" sx={{ py: 3 }}>
            <Card sx={{ display: 'flex', flexDirection: 'column', height: '75vh', border: '1px solid #ced4da', borderRadius: '4px', boxShadow: 'none' }}>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, borderBottom: '1px solid #dee2e6', bgcolor: '#f8f9fa' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box 
                            sx={{ 
                                width: 8, 
                                height: 8, 
                                borderRadius: '50%', 
                                bgcolor: isConnected ? '#28a745' : '#ffc107' 
                            }} 
                        />
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#2b3e50', m: 0, lineHeight: 1.2 }}>
                                Global Chat
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#6c757d', display: 'block', mt: 0.2 }}>
                                {isConnected ? 'Connected · Everyone can see this chat' : 'Reconnecting...'}
                            </Typography>
                        </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {messages.length > 0 && (
                            <Button 
                                onClick={clearMessages} 
                                size="small" 
                                color="error" 
                                variant="outlined"
                                sx={{ textTransform: 'none', py: 0.2, px: 1, fontSize: '0.75rem', borderRadius: '4px' }}
                            >
                                Clear
                            </Button>
                        )}
                        <Chip 
                            label={user?.role === 'admin' ? 'Admin' : (user?.name || 'User')} 
                            size="small" 
                            sx={{ bgcolor: '#e9ecef', color: '#495057', borderRadius: '4px', fontWeight: 600 }}
                        />
                    </Box>
                </Box>

                {/* Messages List Area */}
                <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2, bgcolor: '#f8f9fa', display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {messages.length === 0 ? (
                        <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#6c757d' }}>
                            <Typography variant="body2">No messages yet. Be the first to say something!</Typography>
                        </Box>
                    ) : (
                        groupedMessages.map((msg, i) => {
                            const isMe = msg.senderId === user?._id;
                            const isAdmin = msg.senderRole === 'admin';
                            return (
                                <Box 
                                    key={i} 
                                    sx={{ 
                                        display: 'flex', 
                                        justifyContent: isMe ? 'flex-end' : 'flex-start',
                                        mt: msg.isGrouped ? 0.25 : 1
                                    }}
                                >
                                    <Box 
                                        sx={{ 
                                            maxWidth: '70%', 
                                            p: 1.5, 
                                            borderRadius: '4px', 
                                            bgcolor: isMe ? '#007bff' : isAdmin ? '#f8d7da' : '#ffffff',
                                            color: isMe ? '#ffffff' : isAdmin ? '#721c24' : '#333333',
                                            border: `1px solid ${isMe ? '#0069d9' : isAdmin ? '#f5c6cb' : '#ced4da'}`,
                                            display: 'flex',
                                            flexDirection: 'column'
                                        }}
                                    >
                                        {!isMe && !msg.isGrouped && (
                                            <Typography 
                                                variant="caption" 
                                                sx={{ 
                                                    fontWeight: 700, 
                                                    color: isAdmin ? '#721c24' : '#0056b3', 
                                                    mb: 0.5, 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    gap: 0.5 
                                                }}
                                            >
                                                {msg.senderName}
                                                {isAdmin && (
                                                    <Box component="span" sx={{ fontSize: '0.65rem', bgcolor: '#f5c6cb', color: '#721c24', px: 0.5, py: 0.1, borderRadius: '2px', textTransform: 'uppercase' }}>
                                                        Admin
                                                    </Box>
                                                )}
                                            </Typography>
                                        )}
                                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.45, fontSize: '0.85rem' }}>
                                            {msg.messageText}
                                        </Typography>
                                        <Typography 
                                            variant="caption" 
                                            align="right" 
                                            sx={{ display: 'block', mt: 0.5, opacity: 0.7, fontSize: '0.65rem' }}
                                        >
                                            {msg.timestamp}
                                        </Typography>
                                    </Box>
                                </Box>
                            );
                        })
                    )}
                    <div ref={bottomRef} />
                </Box>

                {/* Input Area */}
                <Box sx={{ p: 1.5, borderTop: '1px solid #dee2e6', bgcolor: '#ffffff' }}>
                    <Box component="form" onSubmit={handleSend} sx={{ display: 'flex', gap: 1 }}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="Type a message..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            inputRef={inputRef}
                            inputProps={{ maxLength: 500 }}
                            autoComplete="off"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '4px' } }}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={!message.trim()}
                            endIcon={<SendIcon />}
                            sx={{ 
                                bgcolor: '#007bff', 
                                color: '#ffffff', 
                                textTransform: 'none', 
                                fontWeight: 600,
                                borderRadius: '4px',
                                boxShadow: 'none',
                                '&:hover': { bgcolor: '#0056b3', boxShadow: 'none' },
                                '&:disabled': { opacity: 0.5 }
                            }}
                        >
                            Send
                        </Button>
                    </Box>
                </Box>
            </Card>
        </Container>
    );
};

export default Chat;