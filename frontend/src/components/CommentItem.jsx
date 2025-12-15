import { useState } from 'react';
import { toggleReaction, deleteComment, getReactionEmoji, formatTimeAgo } from '../utils/commentService';
import { useAuth } from '../context/AuthContext';
import './CommentItem.css';

const CommentItem = ({ comment: initialComment, onDelete }) => {
    const { user } = useAuth();
    const [comment, setComment] = useState(initialComment);
    const [reacting, setReacting] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const isOwner = user && comment.user._id === user.id;

    const handleReaction = async (type) => {
        if (reacting) return;
        setReacting(true);

        const result = await toggleReaction(comment._id, type);

        if (result.success) {
            setComment(prev => ({
                ...prev,
                reactionCounts: result.data.reactionCounts,
                userReactions: {
                    ...prev.userReactions,
                    [type]: result.data.userReacted
                }
            }));
        }

        setReacting(false);
    };

    const handleDelete = async () => {
        if (deleting || !window.confirm('Are you sure you want to delete this comment?')) return;
        setDeleting(true);

        const result = await deleteComment(comment._id);

        if (result.success) {
            if (onDelete) onDelete(comment._id);
        } else {
            setDeleting(false);
            alert(result.error);
        }
    };

    const reactionTypes = ['cheer', 'fire', 'heart', 'thumbsUp'];

    return (
        <div className="comment-item">
            <div className="comment-header">
                <span className="comment-author">{comment.user.name}</span>
                <span className="comment-time">{formatTimeAgo(comment.createdAt)}</span>
                {isOwner && (
                    <button
                        onClick={handleDelete}
                        className="btn-delete-comment"
                        disabled={deleting}
                    >
                        🗑️
                    </button>
                )}
            </div>

            <p className="comment-text">{comment.text}</p>

            <div className="comment-actions">
                <div className="reactions-list">
                    {reactionTypes.map(type => (
                        <button
                            key={type}
                            onClick={() => handleReaction(type)}
                            className={`reaction-btn ${comment.userReactions?.[type] ? 'active' : ''}`}
                            title={type}
                        >
                            <span className="reaction-emoji">{getReactionEmoji(type)}</span>
                            <span className="reaction-count">
                                {comment.reactionCounts?.[type] || 0}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CommentItem;
