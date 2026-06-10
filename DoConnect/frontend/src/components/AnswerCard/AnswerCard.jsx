import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Card, CardContent, Typography, Box, IconButton, Chip, TextField, Button, List, ListItem } from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import CommentIcon from '@mui/icons-material/Comment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import './AnswerCard.css';

// ─── Answer Card Component ─────────────────────────────────────────────────────
const AnswerCard = ({ answer, onApprove, onDelete, onLike, onCommentSubmit, showAdminActions }) => {
    // Context to check if a user is logged in and obtain user details
    const { user, token } = useContext(AuthContext);

    // React States for adding new comments and toggling comments list
    const [commentText, setCommentText] = useState('');
    const [showComments, setShowComments] = useState(false);

    // Check if the current user has liked this answer
    const hasLiked = user && Array.isArray(answer.likes) && answer.likes.includes(user._id);

    // Local handler to submit comment text and trigger parent callback
    const handleCommentSubmitLocal = (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        if (onCommentSubmit) {
            onCommentSubmit(answer._id, commentText);
        }
        setCommentText(''); // Clear input box
    };

    return (
        <Card 
            sx={{ 
                border: '1px solid #e2e8f0',
                borderLeft: `5px solid ${answer.isApproved ? '#10b981' : '#f59e0b'}`,
                borderRadius: '16px', 
                mb: 3, 
                boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                overflow: 'visible',
                '&:hover': {
                    borderColor: '#cbd5e1',
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.06)'
                }
            }}
        >
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                {/* Answer Body Content */}
                <Typography variant="body2" sx={{ color: 'text.primary', mb: 2, lineHeight: 1.5, whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>
                    {answer.body}
                </Typography>

                {/* Metadata Row */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.8rem' }}>
                        Answered by: <strong style={{ color: 'text.primary' }}>{answer.user?.name || answer.user?.email || 'Anonymous'}</strong>
                    </Typography>
                    <Chip 
                        icon={answer.isApproved ? <CheckCircleIcon style={{ fontSize: 13, color: '#155724' }} /> : <PendingIcon style={{ fontSize: 13, color: '#856404' }} />}
                        label={answer.isApproved ? 'Approved' : 'Pending Approval'} 
                        size="small" 
                        sx={{ 
                            bgcolor: answer.isApproved ? '#d4edda' : '#fff3cd', 
                            color: answer.isApproved ? '#155724' : '#856404', 
                            borderRadius: '3px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            textTransform: 'uppercase'
                        }} 
                    />
                </Box>

                {/* User Action Buttons (Likes, Comments) */}
                {!showAdminActions && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                        {/* Like Button */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <IconButton 
                                onClick={() => token && onLike && onLike(answer._id)}
                                disabled={!token}
                                size="small"
                                sx={{ 
                                    color: hasLiked ? '#007bff' : '#6c757d',
                                    border: '1px solid #ced4da',
                                    borderRadius: '4px',
                                    p: 0.5,
                                    bgcolor: hasLiked ? '#e6f0fa' : '#f8f9fa',
                                    '&:hover': { bgcolor: hasLiked ? '#cce5ff' : '#e9ecef' }
                                }}
                                title={token ? 'Like this answer' : 'Login to like'}
                            >
                                {hasLiked ? <ThumbUpIcon fontSize="small" /> : <ThumbUpOutlinedIcon fontSize="small" />}
                            </IconButton>
                            <Typography variant="body2" sx={{ fontSize: '0.825rem', color: 'text.secondary', fontWeight: 600 }}>
                                {answer.likes?.length || 0} Likes
                            </Typography>
                        </Box>

                        {/* Comments Toggle Button */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <IconButton 
                                onClick={() => setShowComments(!showComments)}
                                size="small"
                                sx={{ 
                                    color: '#17a2b8',
                                    border: '1px solid #ced4da',
                                    borderRadius: '4px',
                                    p: 0.5,
                                    bgcolor: '#f8f9fa',
                                    '&:hover': { bgcolor: '#e2f0d9' }
                                }}
                                title="Toggle comments"
                            >
                                <CommentIcon fontSize="small" />
                            </IconButton>
                            <Typography variant="body2" sx={{ fontSize: '0.825rem', color: 'text.secondary', fontWeight: 600 }}>
                                {answer.comments?.length || 0} Comments
                            </Typography>
                        </Box>
                    </Box>
                )}

                {/* Comments Section */}
                {showComments && !showAdminActions && (
                    <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid #dee2e6' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1, fontSize: '0.825rem' }}>
                            Comments
                        </Typography>

                        {/* Comments List */}
                        {answer.comments && answer.comments.length > 0 ? (
                            <List disablePadding sx={{ mb: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                {answer.comments.map((comment) => (
                                    <ListItem 
                                        key={comment._id} 
                                        disablePadding 
                                        sx={{ 
                                            display: 'block', 
                                            bgcolor: '#f8f9fa', 
                                            border: '1px solid #e9ecef', 
                                            borderRadius: '4px', 
                                            p: 1 
                                        }}
                                    >
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.75rem', mb: 0.5 }}>
                                            {comment.user?.name || comment.user?.email || 'Anonymous'}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem', lineHeight: 1.4 }}>
                                            {comment.body}
                                        </Typography>
                                    </ListItem>
                                ))}
                            </List>
                        ) : (
                            <Typography variant="body2" sx={{ color: 'text.disabled', mb: 1.5, fontSize: '0.8rem' }}>
                                No comments yet.
                            </Typography>
                        )}

                        {/* Leave a comment form */}
                        {token ? (
                            <Box component="form" onSubmit={handleCommentSubmitLocal} sx={{ display: 'flex', gap: 1 }}>
                                <TextField
                                    fullWidth
                                    placeholder="Add a comment..."
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    size="small"
                                    sx={{ 
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '4px',
                                            fontSize: '0.8rem'
                                        }
                                    }}
                                />
                                <Button 
                                    type="submit" 
                                    variant="outlined" 
                                    size="small"
                                    sx={{ 
                                        textTransform: 'none', 
                                        borderColor: '#ced4da', 
                                        color: '#495057',
                                        '&:hover': { borderColor: '#007bff', color: '#007bff' }
                                    }}
                                >
                                    Comment
                                </Button>
                            </Box>
                        ) : (
                            <Typography variant="body2" sx={{ color: 'text.disabled', fontSize: '0.8rem' }}>
                                Log in to leave a comment.
                            </Typography>
                        )}
                    </Box>
                )}

                {/* Admin moderation controls */}
                {showAdminActions && (
                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                        {!answer.isApproved && (
                            <Button 
                                variant="contained" 
                                size="small" 
                                color="success" 
                                onClick={() => onApprove(answer._id)}
                                sx={{ textTransform: 'none', fontWeight: 600 }}
                            >
                                Approve
                            </Button>
                        )}
                        <Button 
                            variant="contained" 
                            size="small" 
                            color="error" 
                            onClick={() => onDelete(answer._id)}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                            Delete
                        </Button>
                    </Box>
                )}
            </CardContent>
        </Card>
    );
};

export default AnswerCard;