import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home/Home';
import Login from '../pages/Login/Login';
import Register from '../pages/Register/Register';
import AskQuestion from '../pages/AskQuestion/AskQuestion';
import QuestionDetails from '../pages/QuestionDetails/QuestionDetails';
import Chat from '../pages/Chat/Chat';
import Profile from '../pages/Profile/Profile';
import AdminDashboard from '../pages/AdminDashboard/AdminDashboard';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';

// ─── Application Router Mapping ───────────────────────────────────────────────
const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/ask" element={<ProtectedRoute><AskQuestion /></ProtectedRoute>} />
            <Route path="/question/:id" element={<QuestionDetails />} />
            <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        </Routes>
    );
};

export default AppRoutes;