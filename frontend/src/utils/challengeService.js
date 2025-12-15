import api from './api';

// Get all challenges
export const getAllChallenges = async () => {
    try {
        const response = await api.get('/challenge/all');
        return {
            success: true,
            data: response.data.data.challenges
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch challenges'
        };
    }
};

// Get single challenge by ID
export const getChallengeById = async (id) => {
    try {
        const response = await api.get(`/challenge/${id}`);
        return {
            success: true,
            data: response.data.data.challenge
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch challenge'
        };
    }
};

// Join a challenge
export const joinChallenge = async (id) => {
    try {
        const response = await api.post(`/challenge/join/${id}`);
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to join challenge'
        };
    }
};

// Get user's challenges
export const getUserChallenges = async (status = null) => {
    try {
        const url = status ? `/challenge/user?status=${status}` : '/challenge/user';
        const response = await api.get(url);
        return {
            success: true,
            data: response.data.data.challenges
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch your challenges'
        };
    }
};

// Create challenge (admin only)
export const createChallenge = async (challengeData) => {
    try {
        const response = await api.post('/challenge/create', challengeData);
        return {
            success: true,
            data: response.data.data.challenge,
            message: response.data.message
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to create challenge'
        };
    }
};

// Helper function to format target metrics for display
export const formatTargetMetrics = (targetMetrics) => {
    if (!targetMetrics) return '';
    return `${targetMetrics.target.toLocaleString()} ${targetMetrics.unit}`;
};

// Helper function to get metric icon
export const getMetricIcon = (type) => {
    const icons = {
        steps: '👣',
        distance: '🏃',
        calories: '🔥'
    };
    return icons[type] || '🎯';
};
