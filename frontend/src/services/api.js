import axios from 'axios';

    const api = axios.create({
      baseURL: 'http://127.0.0.1:8000/api/v1',
    });

    // Add an "Interceptor" to attach the token to every request
    api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    export const generateOutfit = async (data) => {
      try {
        const response = await api.post('/generate-outfit', data);
        return response.data;
      } catch (error) {
        console.error("API Error:", error);
        throw error;
      }
    };

    // New function to get history
    export const getHistory = async () => {
        try {
            const response = await api.get('/history');
            return response.data;
        } catch (error) {
            console.error("History Error:", error);
            return [];
        }
    };

    export default api;