import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/v1',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- CHAT: Send Message ---
export const sendChatMessage = async (message, sessionId, context = {}) => {
  try {
    const payload = { 
        message: message,
        session_id: sessionId,
        ...context 
    };
    const response = await api.post('/chat', payload);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// --- HISTORY: Get All Sessions ---
export const getSessions = async () => {
    try {
        const response = await api.get('/sessions');
        return response.data;
    } catch (error) {
        return [];
    }
};

// --- HISTORY: Get Messages for a Session ---
export const getSessionMessages = async (sessionId) => {
    try {
        const response = await api.get(`/sessions/${sessionId}/messages`);
        return response.data;
    } catch (error) {
        return [];
    }
};

export default api;