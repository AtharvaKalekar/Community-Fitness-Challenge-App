import api from './api';

// Log or update daily progress
export const logProgress = async (challengeId, data) => {
    try {
        const response = await api.post('/progress/log', {
            challengeId,
            ...data
        });
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to log progress'
        };
    }
};

// Get progress logs for a challenge
export const getProgressByChallenge = async (challengeId) => {
    try {
        const response = await api.get(`/progress/user/${challengeId}`);
        return {
            success: true,
            data: response.data.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch progress'
        };
    }
};

// Helper: Format date for display
export const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

// Helper: Format date for input (YYYY-MM-DD)
export const formatDateForInput = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Helper: Check if value meets target
export const meetsTarget = (value, target) => {
    return value >= target;
};

// Helper: Get today's date in YYYY-MM-DD format
export const getTodayDate = () => {
    return formatDateForInput(new Date());
};
