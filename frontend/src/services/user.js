import api from './api';

// Get current user details
export const getProfile = async () => {
    const response = await api.get('/users/me');
    return response.data;
};

// Update profile (Username, Avatar)
export const updateProfile = async (userData) => {
    const response = await api.put('/users/me', userData);
    return response.data;
};

// Change Password
export const changePassword = async (passwordData) => {
    // passwordData = { current_password: "...", new_password: "..." }
    const response = await api.put('/users/me/password', passwordData);
    return response.data;
};