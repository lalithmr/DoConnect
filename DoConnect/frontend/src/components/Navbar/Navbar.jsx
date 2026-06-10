import React, { useContext, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import {
    AppBar, Toolbar, Typography, Button, Box, IconButton,
    Menu, MenuItem, Container, Avatar, Tooltip
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import './Navbar.css';

const Navbar = () => {
    const { user, token, logout } = useContext(AuthContext);
    const { mode, toggleColorMode } = useContext(ThemeContext);
    const navigate = useNavigate();

    const [anchorElNav, setAnchorElNav] = useState(null);

    const handleOpenNavMenu = (event) => setAnchorElNav(event.currentTarget);
    const handleCloseNavMenu = () => setAnchorElNav(null);

    const pages = [
        { title: 'Home', path: '/', show: true },
        { title: 'Ask Question', path: '/ask', show: token && user?.role !== 'admin' },
        { title: 'Chat', path: '/chat', show: !!token },
    ];

    return (
        <AppBar position="sticky" sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', borderBottom: '1px solid', borderColor: 'divider' }}>
            <Container maxWidth="lg">
                <Toolbar disableGutters sx={{ minHeight: '64px' }}>
                    {/* ─── Desktop Logo ─── */}
                    <Box component="img" src="/logo.svg" alt="DoConnect Logo" sx={{ display: { xs: 'none', md: 'flex' }, mr: 1.5, height: 36, width: 'auto', filter: mode === 'dark' ? 'brightness(0) invert(1)' : 'none' }} />
                    <Typography
                        variant="h6"
                        noWrap
                        component={RouterLink}
                        to="/"
                        sx={{
                            mr: 4,
                            display: { xs: 'none', md: 'flex' },
                            fontWeight: 700,
                            letterSpacing: '.05rem',
                            color: 'inherit',
                            textDecoration: 'none',
                        }}
                    >
                        DoConnect
                    </Typography>

                    {/* ─── Mobile Menu Icon ─── */}
                    <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}>
                        <IconButton
                            size="large"
                            aria-controls="menu-appbar"
                            aria-haspopup="true"
                            onClick={handleOpenNavMenu}
                            color="inherit"
                        >
                            <MenuIcon />
                        </IconButton>
                        <Menu
                            id="menu-appbar"
                            anchorEl={anchorElNav}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                            keepMounted
                            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                            open={Boolean(anchorElNav)}
                            onClose={handleCloseNavMenu}
                            sx={{ display: { xs: 'block', md: 'none' } }}
                        >
                            {pages.filter(p => p.show).map((page) => (
                                <MenuItem key={page.title} onClick={() => { handleCloseNavMenu(); navigate(page.path); }}>
                                    <Typography textAlign="center" sx={{ fontWeight: 500 }}>{page.title}</Typography>
                                </MenuItem>
                            ))}
                            {token && user?.role === 'admin' && (
                                <MenuItem onClick={() => { handleCloseNavMenu(); navigate('/admin'); }}>
                                    <Typography textAlign="center" sx={{ fontWeight: 500, color: 'warning.main' }}>Admin Panel</Typography>
                                </MenuItem>
                            )}
                            {token && (
                                <MenuItem onClick={() => { handleCloseNavMenu(); navigate('/profile'); }}>
                                    <Typography textAlign="center" sx={{ fontWeight: 500 }}>Profile</Typography>
                                </MenuItem>
                            )}
                            {token && (
                                <MenuItem onClick={() => { handleCloseNavMenu(); logout(); }}>
                                    <Typography textAlign="center" sx={{ fontWeight: 500, color: 'error.main' }}>Logout</Typography>
                                </MenuItem>
                            )}
                        </Menu>
                    </Box>

                    {/* ─── Mobile Logo ─── */}
                    <Box component="img" src="/logo.svg" alt="DoConnect Logo" sx={{ display: { xs: 'flex', md: 'none' }, mr: 1.5, height: 28, width: 'auto', filter: mode === 'dark' ? 'brightness(0) invert(1)' : 'none' }} />
                    <Typography
                        variant="h6"
                        noWrap
                        component={RouterLink}
                        to="/"
                        sx={{
                            mr: 2,
                            display: { xs: 'flex', md: 'none' },
                            flexGrow: 1,
                            fontWeight: 700,
                            letterSpacing: '.05rem',
                            color: 'inherit',
                            textDecoration: 'none',
                        }}
                    >
                        DoConnect
                    </Typography>

                    {/* ─── Desktop Links ─── */}
                    <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 1 }}>
                        {pages.filter(p => p.show).map((page) => (
                            <Button
                                key={page.title}
                                onClick={() => navigate(page.path)}
                                sx={{ color: 'text.primary', display: 'block', fontWeight: 600, textTransform: 'none', fontSize: '0.95rem', '&:hover': { color: 'primary.main', bgcolor: 'transparent' } }}
                            >
                                {page.title}
                            </Button>
                        ))}
                    </Box>

                    {/* ─── Right Side Actions ─── */}
                    <Box sx={{ flexGrow: 0, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <IconButton onClick={toggleColorMode} color="inherit">
                            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                        </IconButton>

                        {token ? (
                            <>
                                {user?.role === 'admin' && (
                                    <Button
                                        variant="outlined"
                                        color="warning"
                                        component={RouterLink}
                                        to="/admin"
                                        sx={{ display: { xs: 'none', md: 'inline-flex' }, textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}
                                    >
                                        Admin Panel
                                    </Button>
                                )}
                                <Tooltip title="Profile">
                                    <IconButton onClick={() => navigate('/profile')} sx={{ p: 0, border: '2px solid', borderColor: 'primary.main' }}>
                                        <Avatar sx={{ bgcolor: 'background.default', color: 'primary.main', width: 34, height: 34, fontSize: '1rem', fontWeight: 700 }}>
                                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                        </Avatar>
                                    </IconButton>
                                </Tooltip>
                                <Button
                                    variant="text"
                                    color="error"
                                    onClick={logout}
                                    sx={{ textTransform: 'none', fontWeight: 600, display: { xs: 'none', sm: 'inline-flex' } }}
                                >
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button component={RouterLink} to="/login" sx={{ color: 'text.primary', textTransform: 'none', fontWeight: 600, '&:hover': { color: 'primary.main' } }}>
                                    Login
                                </Button>
                                <Button variant="contained" component={RouterLink} to="/register" sx={{ bgcolor: 'primary.main', textTransform: 'none', fontWeight: 600, borderRadius: '8px', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark', boxShadow: '0 4px 12px rgba(59,130,246,0.3)' } }}>
                                    Register
                                </Button>
                            </>
                        )}
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
};

export default Navbar;
