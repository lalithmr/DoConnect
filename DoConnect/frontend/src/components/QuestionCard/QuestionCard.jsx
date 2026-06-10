import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, Typography, Box, Chip, Button } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import './QuestionCard.css';

// ─── Question Card Component ───────────────────────────────────────────────────
const QuestionCard = ({ question, onApprove, onDelete, onResolve, showAdminActions, linkTo }) => {

    const Content = (
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            {/* Header Row: Title, Topic, Status Badge */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, mb: 1.5 }}>
                <Typography variant="h6" component="h3" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.125rem', m: 0 }}>
                    {question.title}
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                    <Chip 
                        label={question.topic || 'General'} 
                        size="small" 
                        sx={{ bgcolor: '#e9ecef', color: '#495057', borderRadius: '4px', fontWeight: 500 }} 
                    />
                    <Chip 
                        label={question.status === 'resolved' ? 'Resolved' : 'Active'} 
                        size="small" 
                        sx={{ 
                            bgcolor: question.status === 'resolved' ? '#d4edda' : '#cce5ff', 
                            color: question.status === 'resolved' ? '#155724' : '#004085', 
                            borderRadius: '4px',
                            fontWeight: 600
                        }} 
                    />
                </Box>
            </Box>

            {/* Question Details Body */}
            <Typography 
                variant="body2" 
                sx={{ 
                    color: 'text.secondary', 
                    mb: 2, 
                    lineHeight: 1.5, 
                    whiteSpace: 'pre-wrap', 
                    fontSize: '0.875rem' 
                }}
            >
                {question.body}
            </Typography>

            {/* Meta Row: Author, Approval Status */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.8rem' }}>
                    Asked by: <strong style={{ color: 'text.primary' }}>{question.user?.name || question.user?.email || 'Anonymous'}</strong>
                </Typography>
                <Chip 
                    icon={question.isApproved ? <CheckCircleIcon style={{ fontSize: 14, color: '#155724' }} /> : <PendingIcon style={{ fontSize: 14, color: '#856404' }} />}
                    label={question.isApproved ? 'Approved' : 'Pending'} 
                    size="small" 
                    sx={{ 
                        bgcolor: question.isApproved ? '#d4edda' : '#fff3cd', 
                        color: question.isApproved ? '#155724' : '#856404', 
                        borderRadius: '3px',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase'
                    }} 
                />
            </Box>

            {/* Admin Controls */}
            {showAdminActions && (
                <Box 
                    sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }} 
                    onClick={(e) => e.preventDefault()}
                >
                    {!question.isApproved && (
                        <Button 
                            variant="contained" 
                            size="small" 
                            color="success" 
                            onClick={() => onApprove(question._id)}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                            Approve
                        </Button>
                    )}
                    {question.status !== 'resolved' && (
                        <Button 
                            variant="contained" 
                            size="small" 
                            color="warning" 
                            onClick={() => onResolve(question._id)}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                            Resolve / Close
                        </Button>
                    )}
                    <Button 
                        variant="contained" 
                        size="small" 
                        color="error" 
                        onClick={() => onDelete(question._id)}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                        Delete
                    </Button>
                </Box>
            )}
        </CardContent>
    );

    return (
        <Card sx={{ 
            border: '1px solid #e2e8f0', 
            borderRadius: '16px', 
            mb: 3, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)', 
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'visible',
            '&:hover': { 
                borderColor: '#bfdbfe',
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 30px rgba(59,130,246,0.12)' 
            } 
        }}>
            {linkTo ? (
                <Link to={linkTo} className="qcard-link">
                    {Content}
                </Link>
            ) : (
                Content
            )}
        </Card>
    );
};

export default QuestionCard;