import { useState } from 'react';
import { addComment } from '../utils/commentService';
import './CommentForm.css';

const CommentForm = ({ challengeId, onCommentAdded }) => {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        setLoading(true);
        setError('');

        const result = await addComment(challengeId, text);

        if (result.success) {
            setText('');
            if (onCommentAdded) {
                onCommentAdded(result.data.comment);
            }
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="comment-form-container">
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit} className="comment-form">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Cheer on your fellow challengers..."
                    rows="3"
                    maxLength="500"
                    className="comment-input"
                />
                <div className="comment-form-footer">
                    <span className="char-count">{text.length}/500</span>
                    <button
                        type="submit"
                        className="btn-submit-comment"
                        disabled={loading || !text.trim()}
                    >
                        {loading ? 'Posting...' : 'Post Comment'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CommentForm;
