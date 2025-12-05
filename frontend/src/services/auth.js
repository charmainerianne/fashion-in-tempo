import api from './api';

// LOGIN
export const loginUser = async (username, password) => {
  const formData = new URLSearchParams();
  formData.append('username', username);
  formData.append('password', password);

  try {
    const response = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    return response.data; 
  } catch (error) {
    throw error.response ? error.response.data : new Error("Login failed");
  }
};

// SIGN UP
export const signupUser = async (username, email, password) => {
    try {
        const response = await api.post('/auth/signup', { 
            username, 
            email, 
            password 
        });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error("Signup failed");
    }
};