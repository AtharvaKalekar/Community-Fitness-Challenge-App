import api from './api';

// Add comment to a challenge
export const addComment = async (challengeId, text) => {
    try {
        const response = await api.post(`/comments/${challengeId}`, { text });
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to add comment'
        };
    }
};

// Get comments for a challenge
export const getComments = async (challengeId) => {
    try {
        const response = await api.get(`/comments/${challengeId}`);
        return {
            success: true,
            data: response.data.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to fetch comments'
        };
    }
};

// Toggle reaction on a comment
export const toggleReaction = async (commentId, reactionType) => {
    try {
        const response = await api.post(`/comments/${commentId}/react`, { reactionType });
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to toggle reaction'
        };
    }
};

// Delete comment
export const deleteComment = async (commentId) => {
    try {
        const response = await api.delete(`/comments/${commentId}`);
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

// Helper: Get reaction emoji
export const getReactionEmoji = (reactionType) => {
    const emojis = {
        cheer: '🎉',
        fire: '🔥',
        heart: '❤️',
        thumbsUp: '👍'
    };
    return emojis[reactionType] || '👍';
};

// Helper: Format time ago
export const formatTimeAgo = (date) => {
    const now = new Date();
    const commentDate = new Date(date);
    const seconds = Math.floor((now - commentDate) / 1000);

    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks}w ago`;
    return commentDate.toLocaleDateString();
};
