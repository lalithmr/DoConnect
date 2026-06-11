import React, { useState, useEffect, useContext, useRef } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from '../../context/AuthContext';
import { TextField, Button, Chip } from '@mui/material';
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
        <div style={{ padding: '24px 16px' }}>
            <div className="chat-wrapper">
                {/* Header */}
                <div className="chat-header">
                    <div className="chat-header-left">
                        <div className={`chat-status-dot ${isConnected ? 'connected' : 'disconnected'}`} />
                        <div>
                            <span className="chat-title">Global Chat</span>
                            <span className="chat-subtitle">
                                {isConnected ? 'Connected · Everyone can see this chat' : 'Reconnecting...'}
                            </span>
                        </div>
                    </div>
                    <div className="chat-header-right" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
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
                    </div>
                </div>

                {/* Messages List Area */}
                <div className="chat-messages">
                    {messages.length === 0 ? (
                        <div className="chat-empty">
                            <span className="chat-empty-icon">💬</span>
                            <p>No messages yet. Be the first to say something!</p>
                        </div>
                    ) : (
                        groupedMessages.map((msg, i) => {
                            const isMe = msg.senderId === user?._id;
                            const isAdmin = msg.senderRole === 'admin';
                            
                            const rowClass = `chat-msg-row ${isMe ? 'me' : 'other'} ${msg.isGrouped ? 'grouped' : ''}`;
                            const bubbleClass = `chat-bubble ${isMe ? 'bubble-me' : isAdmin ? 'bubble-admin' : 'bubble-other'}`;

                            return (
                                <div key={i} className={rowClass}>
                                    <div className={bubbleClass}>
                                        {!isMe && !msg.isGrouped && (
                                            <span className={`chat-sender ${isAdmin ? 'sender-admin' : ''}`}>
                                                {msg.senderName}
                                                {isAdmin && <span className="admin-tag">Admin</span>}
                                            </span>
                                        )}
                                        <div className="chat-text">
                                            {msg.messageText}
                                        </div>
                                        <span className="chat-time">
                                            {msg.timestamp}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={bottomRef} />
                </div>

                {/* Input Area */}
                <div className="chat-input-area">
                    <form className="chat-form" onSubmit={handleSend} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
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
                                '&:disabled': { opacity: 0.5 },
                                flexShrink: 0
                            }}
                        >
                            Send
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Chat;