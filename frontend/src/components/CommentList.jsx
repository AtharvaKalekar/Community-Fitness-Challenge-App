import { useState, useEffect } from 'react';
import { getComments } from '../utils/commentService';
import CommentItem from './CommentItem';
import CommentForm from './CommentForm';
import './CommentList.css';

const CommentList = ({ challengeId }) => {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchComments();
    }, [challengeId]);

    const fetchComments = async () => {
        setLoading(true);
        const result = await getComments(challengeId);

        if (result.success) {
            setComments(result.data.comments);
        } else {
            setError(result.error);
        }
        setLoading(false);
    };

    const handleCommentAdded = (newComment) => {
        // Add new comment to the top of the list
        setComments(prev => [newComment, ...prev]);
    };

    const handleCommentDeleted = (commentId) => {
        setComments(prev => prev.filter(c => c._id !== commentId));
    };

    if (loading) {
        return <div className="comments-loading">Loading comments...</div>;
    }

    return (
        <div className="comments-section">
            <h3>Community Chat 💬</h3>

            <CommentForm
                challengeId={challengeId}
                onCommentAdded={handleCommentAdded}
            />

            <div className="comments-list">
                {comments.length === 0 ? (
                    <div className="empty-comments">
                        <p>No comments yet. Be the first to cheer!</p>
                    </div>
                ) : (
                    comments.map(comment => (
                        <CommentItem
                            key={comment._id}
                            comment={comment}
                            onDelete={handleCommentDeleted}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default CommentList;
