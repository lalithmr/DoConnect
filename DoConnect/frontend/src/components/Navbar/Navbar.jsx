import React, { useContext, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
    const { user, token, logout } = useContext(AuthContext);
    const { mode, toggleColorMode } = useContext(ThemeContext);
    const navigate = useNavigate();

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const pages = [
        { title: 'Home', path: '/', show: true },
        { title: 'Ask Question', path: '/ask', show: token && user?.role !== 'admin' },
        { title: 'Chat', path: '/chat', show: !!token },
    ];

    return (
        <header className="nav-bar">
            <div className="nav-inner">
                {/* ─── Logo ─── */}
                <RouterLink to="/" className="nav-brand">
                    <img src="/logo.svg" alt="DoConnect Logo" style={{ height: '28px', width: 'auto', filter: mode === 'dark' ? 'brightness(0) invert(1)' : 'none' }} />
                    <span className="nav-brand-text">DoConnect</span>
                </RouterLink>

                {/* ─── Mobile Menu Toggle ─── */}
                <button className="nav-mobile-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                    ☰
                </button>

                {/* ─── Desktop Links ─── */}
                <nav className={`nav-links ${isMenuOpen ? 'nav-links-open' : ''}`}>
                    {pages.filter(p => p.show).map((page) => (
                        <RouterLink key={page.title} to={page.path} className="nav-link" onClick={() => setIsMenuOpen(false)}>
                            {page.title}
                        </RouterLink>
                    ))}
                    {token && user?.role === 'admin' && (
                        <RouterLink to="/admin" className="nav-link" style={{ color: '#ffc107' }} onClick={() => setIsMenuOpen(false)}>
                            Admin Panel
                        </RouterLink>
                    )}
                </nav>

                {/* ─── Right Side Actions ─── */}
                <div className={`nav-actions ${isMenuOpen ? 'nav-actions-open' : ''}`}>
                    <button className="nav-btn nav-btn-theme" onClick={toggleColorMode}>
                        {mode === 'dark' ? 'Dark' : 'Light'}
                    </button>

                    {token ? (
                        <>
                            <div className="nav-divider"></div>
                            <RouterLink 
                                to="/profile" 
                                className="nav-user-name" 
                                onClick={() => setIsMenuOpen(false)}
                                style={{ textDecoration: 'none' }}
                                title="Go to Profile"
                            >
                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </RouterLink>
                            <button className="nav-btn nav-btn-logout" onClick={() => { setIsMenuOpen(false); logout(); }}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="nav-divider"></div>
                            <RouterLink to="/login" className="nav-btn nav-btn-login" onClick={() => setIsMenuOpen(false)}>
                                Login
                            </RouterLink>
                            <RouterLink to="/register" className="nav-btn nav-btn-register" onClick={() => setIsMenuOpen(false)}>
                                Register
                            </RouterLink>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;
