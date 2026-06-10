import axios from 'axios';

const API_URL = '/api';

// ─── Authentication Service API Calls ──────────────────────────────────────────

export const loginUser = async (email, password) => {
    const response = await axios.post(`${API_URL}/auth/login`, { email, password });
    return response.data;
};

export const registerUser = async (name, email, password) => {
    const response = await axios.post(`${API_URL}/auth/register`, { name, email, password });
    return response.data;
};

export const loginAdmin = async (email, password) => {
    const response = await axios.post(`${API_URL}/admin/auth/login`, { email, password });
    return response.data;
};

export const registerAdmin = async (name, email, password) => {
    const response = await axios.post(`${API_URL}/admin/auth/register`, { name, email, password });
    return response.data;
};

export const getAllUsers = async () => {
    const response = await axios.get(`${API_URL}/users`);
    return response.data;
};

export const updateUser = async (id, userData) => {
    const response = await axios.put(`${API_URL}/users/${id}`, userData);
    return response.data;
};

export const deactivateUser = async (id) => {
    const response = await axios.delete(`${API_URL}/users/${id}`);
    return response.data;
};
