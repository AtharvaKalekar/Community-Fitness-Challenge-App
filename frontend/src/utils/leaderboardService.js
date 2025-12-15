import api from './api';

// Get leaderboard for a challenge
export const getLeaderboard = async (challengeId) => {
    try {
        const response = await api.get(`/progress/leaderboard/${challengeId}`);
        return {
            success: true,
            data: response.data.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch leaderboard'
        };
    }
};

// Helper: Get medal emoji for rank
export const getMedalForRank = (rank) => {
    switch (rank) {
        case 1:
            return '🥇';
        case 2:
            return '🥈';
        case 3:
            return '🥉';
        default:
            return null;
    }
};

// Helper: Format metric value for display
export const formatMetricValue = (value, metricType, unit) => {
    if (metricType === 'steps') {
        return `${value.toLocaleString()} steps`;
    } else if (metricType === 'distance') {
        return `${value.toFixed(2)} ${unit || 'km'}`;
    } else if (metricType === 'calories') {
        return `${value.toLocaleString()} calories`;
    }
    return value.toString();
};
