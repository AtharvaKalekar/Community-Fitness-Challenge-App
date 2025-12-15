import api from './api';

// Get system stats
export const getAdminStats = async () => {
    try {
        const response = await api.get('/admin/stats');
        return {
            success: true,
            data: response.data.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch admin stats'
        };
    }
};

// Get all users
export const getAllUsers = async () => {
    try {
        const response = await api.get('/admin/users');
        return {
            success: true,
            data: response.data.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch users'
        };
    }
};

// Delete comment as admin
export const adminDeleteComment = async (commentId) => {
    try {
        const response = await api.delete(`/admin/comments/${commentId}`);
        return {
            success: true,
            message: response.data.message
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to delete comment'
        };
    }
};
