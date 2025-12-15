import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getChallengeById, joinChallenge, formatTargetMetrics, getMetricIcon } from '../utils/challengeService';
import { useAuth } from '../context/AuthContext';
import CommentList from '../components/CommentList';
import './ChallengeDetail.css';

const ChallengeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [challenge, setChallenge] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [joining, setJoining] = useState(false);

    useEffect(() => {
        fetchChallenge();
    }, [id]);

    const fetchChallenge = async () => {
        setLoading(true);
        setError('');

        const result = await getChallengeById(id);

        if (result.success) {
            setChallenge(result.data);
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    const handleJoin = async () => {
        setJoining(true);
        setError('');

        const result = await joinChallenge(id);

        if (result.success) {
            // Refresh challenge data to show joined status
            await fetchChallenge();
        } else {
            setError(result.error);
        }

        setJoining(false);
    };

    if (loading) {
        return (
            <div className="challenge-detail-container">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading challenge...</p>
                </div>
            </div>
        );
    }

    if (error && !challenge) {
        return (
            <div className="challenge-detail-container">
                <div className="error-state">
                    <h2>Challenge Not Found</h2>
                    <p>{error}</p>
                    <button onClick={() => navigate('/challenges')} className="btn-back">
                        Back to Challenges
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="challenge-detail-container">
            <button onClick={() => navigate('/challenges')} className="btn-back-small">
                ← Back to Challenges
            </button>

            <div className="challenge-detail-card">
                <div className="challenge-detail-header">
                    <div className="header-icon">
                        {getMetricIcon(challenge.targetMetrics?.type)}
                    </div>
                    <h1>{challenge.title}</h1>
                    <span className="duration-badge-large">{challenge.duration} Days</span>
                    <button
                        onClick={() => navigate(`/challenges/${id}/leaderboard`)}
                        className="btn-view-leaderboard-header"
                    >
                        🏆 View Leaderboard
                    </button>
                </div>

                <div className="challenge-detail-body">
                    <section className="detail-section">
                        <h2>Description</h2>
                        <p className="description-text">{challenge.description}</p>
                    </section>

                    <section className="detail-section">
                        <h2>Challenge Goal</h2>
                        <div className="goal-display">
                            <div className="goal-icon">{getMetricIcon(challenge.targetMetrics?.type)}</div>
                            <div className="goal-text">
                                <span className="goal-target">{formatTargetMetrics(challenge.targetMetrics)}</span>
                                <span className="goal-label">Daily Target</span>
                            </div>
                        </div>
                    </section>

                    <section className="detail-section">
                        <h2>Challenge Details</h2>
                        <div className="details-grid">
                            <div className="detail-item">
                                <span className="detail-label">Duration</span>
                                <span className="detail-value">{challenge.duration} days</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Participants</span>
                                <span className="detail-value">{challenge.participants || 0}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Created By</span>
                                <span className="detail-value">{challenge.createdBy?.name || 'Admin'}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Type</span>
                                <span className="detail-value capitalize">{challenge.targetMetrics?.type}</span>
                            </div>
                        </div>
                    </section>

                    {challenge.isJoined && challenge.userChallengeData && (
                        <section className="detail-section joined-section">
                            <h2>✓ You've Joined This Challenge!</h2>
                            <div className="joined-info">
                                <div className="joined-item">
                                    <span className="joined-label">Start Date:</span>
                                    <span className="joined-value">
                                        {new Date(challenge.userChallengeData.startDate).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="joined-item">
                                    <span className="joined-label">End Date:</span>
                                    <span className="joined-value">
                                        {new Date(challenge.userChallengeData.endDate).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="joined-item">
                                    <span className="joined-label">Status:</span>
                                    <span className={`status-badge status-${challenge.userChallengeData.status}`}>
                                        {challenge.userChallengeData.status}
                                    </span>
                                </div>
                            </div>
                        </section>
                    )}
                </div>

                <div className="challenge-detail-footer">
                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    {user?.role === 'admin' ? (
                        <div className="admin-status-message">
                            <span className="admin-badge">Admin</span>
                            <p>Admins cannot join challenges. Manage from Dashboard.</p>
                        </div>
                    ) : challenge.isJoined ? (
                        <div className="joined-actions">
                            <button
                                className="btn-log-progress"
                                onClick={() => navigate(`/challenges/${id}/progress`)}
                            >
                                📊 Log Progress
                            </button>
                            <button className="btn-joined-large" disabled>
                                ✓ Already Joined
                            </button>
                        </div>
                    ) : (
                        <button
                            className="btn-join-large"
                            onClick={handleJoin}
                            disabled={joining}
                        >
                            {joining ? 'Joining...' : 'Join This Challenge'}
                        </button>
                    )}
                </div>
            </div>

            {
                challenge.isJoined && (
                    <CommentList challengeId={id} />
                )
            }
        </div>
    );
};

export default ChallengeDetail;
