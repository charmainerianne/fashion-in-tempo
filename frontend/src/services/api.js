import axios from 'axios';

// Create a connection to your FastAPI backend
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/v1', // Your backend URL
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

export default api;