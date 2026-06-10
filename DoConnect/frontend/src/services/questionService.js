import axios from 'axios';

const API_URL = '/api/questions';

// ─── Question Service API Calls ────────────────────────────────────────────────

export const getQuestions = async (search = '') => {
    const response = await axios.get(API_URL, {
        params: { search }
    });
    return response.data;
};

export const getQuestionById = async (id) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
};

export const createQuestion = async (questionData) => {
    const response = await axios.post(API_URL, questionData);
    return response.data;
};

export const updateQuestion = async (id, questionData) => {
    const response = await axios.put(`${API_URL}/${id}`, questionData);
    return response.data;
};

export const approveQuestion = async (id) => {
    const response = await axios.put(`${API_URL}/${id}/approve`);
    return response.data;
};

export const resolveQuestion = async (id) => {
    const response = await axios.put(`${API_URL}/${id}/resolve`);
    return response.data;
};

export const deleteQuestion = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
};

export const getQuestionsAdmin = async () => {
    const response = await axios.get(`${API_URL}/admin/all`);
    return response.data;
};
