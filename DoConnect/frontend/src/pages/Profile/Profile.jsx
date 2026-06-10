import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Container, Card, CardContent, Typography, Box, Chip, Alert } from '@mui/material';
import './Profile.css';

// ─── Profile Details Page ──────────────────────────────────────────────────────
const Profile = () => {
    // Get logged-in user profile from global authentication context
    const { user } = useContext(AuthContext);

    // If user is not authenticated, display login request message
    if (!user) {
        return (
            <Container maxWidth="sm" sx={{ py: 6 }}>
                <Alert severity="info" sx={{ borderRadius: '4px' }}>
                    Please login to view your profile.
                </Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="sm" sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
            <Card sx={{ width: '100%', border: '1px solid #ced4da', borderRadius: '4px', boxShadow: 'none' }}>
                <CardContent sx={{ p: 4 }}>
                    <Typography 
                        variant="h5" 
                        component="h1" 
                        sx={{ fontWeight: 700, color: '#2b3e50', mb: 3 }}
                    >
                        User Profile
                    </Typography>
                    
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {/* User Name */}
                        <Box>
                            <Typography variant="caption" sx={{ display: 'block', color: '#6c757d', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>
                                Name
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#333333', fontWeight: 500 }}>
                                {user.name}
                            </Typography>
                        </Box>

                        {/* User Email */}
                        <Box>
                            <Typography variant="caption" sx={{ display: 'block', color: '#6c757d', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>
                                Email
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#333333', fontWeight: 500 }}>
                                {user.email}
                            </Typography>
                        </Box>

                        {/* User Role */}
                        <Box>
                            <Typography variant="caption" sx={{ display: 'block', color: '#6c757d', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>
                                Role
                            </Typography>
                            <Chip 
                                label={user.role} 
                                size="small"
                                sx={{ 
                                    bgcolor: user.role === 'admin' ? '#f8d7da' : '#cce5ff', 
                                    color: user.role === 'admin' ? '#721c24' : '#004085', 
                                    border: `1px solid ${user.role === 'admin' ? '#f5c6cb' : '#b8daff'}`,
                                    borderRadius: '3px',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    fontSize: '0.75rem'
                                }} 
                            />
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
};

export default Profile;
