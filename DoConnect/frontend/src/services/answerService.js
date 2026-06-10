import axios from 'axios';

const API_URL = '/api/answers';

// ─── Answer Service API Calls ──────────────────────────────────────────────────

export const getAnswersForQuestion = async (questionId) => {
    const response = await axios.get(`${API_URL}/question/${questionId}`);
    return response.data;
};

export const createAnswer = async (answerData) => {
    const response = await axios.post(API_URL, answerData);
    return response.data;
};

export const likeAnswer = async (id) => {
    const response = await axios.put(`${API_URL}/${id}/like`);
    return response.data;
};

export const commentAnswer = async (id, commentBody) => {
    const response = await axios.post(`${API_URL}/${id}/comment`, { body: commentBody });
    return response.data;
};

export const approveAnswer = async (id) => {
    const response = await axios.put(`${API_URL}/${id}/approve`);
    return response.data;
};

export const deleteAnswer = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
};

export const getAnswersAdmin = async () => {
    const response = await axios.get(`${API_URL}/admin/all`);
    return response.data;
};
