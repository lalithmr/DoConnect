import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext();

// ─── Authentication Context & Provider ─────────────────────────────────────────
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Axios default config
    axios.defaults.baseURL = 'http://localhost:5000';

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        } else {
            delete axios.defaults.headers.common['Authorization'];
            setUser(null);
        }
        setLoading(false);
    }, [token]);

    const login = async (email, password) => {
        try {
            const response = await axios.post('/api/auth/login', { email, password });
            const { token, ...userData } = response.data;
            
            setToken(token);
            setUser(userData);
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            
            navigate('/');
            return true;
        } catch (error) {
            console.error("Login Error:", error.response?.data?.message || error.message);
            throw error;
        }
    };

    const adminLogin = async (email, password) => {
        try {
            const response = await axios.post('/api/admin/auth/login', { email, password });
            const { token, ...userData } = response.data;
            
            setToken(token);
            setUser(userData);
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            
            navigate('/');
            return true;
        } catch (error) {
            console.error("Admin Login Error:", error.response?.data?.message || error.message);
            throw error;
        }
    };

    const register = async (name, email, password) => {
        try {
            const response = await axios.post('/api/auth/register', { name, email, password });
            const { token, ...userData } = response.data;
            
            setToken(token);
            setUser(userData);
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            
            navigate('/');
            return true;
        } catch (error) {
            console.error("Register Error:", error.response?.data?.message || error.message);
            throw error;
        }
    };

    const adminRegister = async (name, email, password) => {
        try {
            const response = await axios.post('/api/admin/auth/register', { name, email, password });
            const { token, ...userData } = response.data;
            
            setToken(token);
            setUser(userData);
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            
            navigate('/');
            return true;
        } catch (error) {
            console.error("Admin Register Error:", error.response?.data?.message || error.message);
            throw error;
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (loading) return <div>Loading...</div>;

    return (
        <AuthContext.Provider value={{ user, token, login, adminLogin, register, adminRegister, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
