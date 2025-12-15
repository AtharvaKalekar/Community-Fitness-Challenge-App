import api from './api';

// Get all badges
export const getAllBadges = async () => {
    try {
        const response = await api.get('/badges/all');
        // Unwrap data.badges from the response
        return {
            success: true,
            data: response.data.data.badges
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch badges'
        };
    }
};

// Get user's earned badges
export const getUserBadges = async () => {
    try {
        const response = await api.get('/badges/user');
        // Unwrap data.badges from the response
        return {
            success: true,
            data: response.data.data.badges
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch user badges'
        };
    }
};

// Helper: Get rarity color
export const getRarityColor = (rarity) => {
    const colors = {
        common: '#94a3b8',
        rare: '#3b82f6',
        epic: '#a855f7',
        legendary: '#f59e0b'
    };
    return colors[rarity] || colors.common;
};

// Helper: Get rarity label
export const getRarityLabel = (rarity) => {
    if (!rarity) return '';
    return rarity.charAt(0).toUpperCase() + rarity.slice(1);
};
