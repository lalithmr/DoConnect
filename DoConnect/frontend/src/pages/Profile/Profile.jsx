import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Alert, Chip } from '@mui/material';
import './Profile.css';

// ─── Profile Details Page ──────────────────────────────────────────────────────
const Profile = () => {
    // Get logged-in user profile from global authentication context
    const { user } = useContext(AuthContext);

    // If user is not authenticated, display login request message
    if (!user) {
        return (
            <div className="profile-page">
                <Alert severity="info" sx={{ borderRadius: '4px', width: '100%', maxWidth: '480px' }}>
                    Please login to view your profile.
                </Alert>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="profile-card">
                <h1 className="profile-title">
                    User Profile
                </h1>
                
                <div className="profile-details">
                    {/* User Name */}
                    <div className="profile-field">
                        <span className="profile-label">Name</span>
                        <p className="profile-value">{user.name}</p>
                    </div>

                    {/* User Email */}
                    <div className="profile-field">
                        <span className="profile-label">Email</span>
                        <p className="profile-value">{user.email}</p>
                    </div>

                    {/* User Role */}
                    <div className="profile-field">
                        <span className="profile-label">Role</span>
                        <div style={{ display: 'flex' }}>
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
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
