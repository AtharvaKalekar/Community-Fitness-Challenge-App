import { useNavigate } from 'react-router-dom';
import { formatTargetMetrics, getMetricIcon } from '../utils/challengeService';
import { useAuth } from '../context/AuthContext';
import './ChallengeCard.css';

const ChallengeCard = ({ challenge, onJoin, isJoined }) => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleCardClick = () => {
        navigate(`/challenges/${challenge._id}`);
    };

    const handleJoinClick = async (e) => {
        e.stopPropagation(); // Prevent card click
        if (onJoin && !isJoined) {
            await onJoin(challenge._id);
        }
    };

    return (
        <div className="challenge-card" onClick={handleCardClick}>
            <div className="challenge-card-header">
                <span className="metric-icon">
                    {getMetricIcon(challenge.targetMetrics?.type)}
                </span>
                <span className="duration-badge">{challenge.duration} days</span>
            </div>

            <h3 className="challenge-title">{challenge.title}</h3>

            <p className="challenge-description">
                {challenge.description.length > 100
                    ? `${challenge.description.substring(0, 100)}...`
                    : challenge.description}
            </p>

            <div className="challenge-metrics">
                <div className="metric-item">
                    <span className="metric-label">Target:</span>
                    <span className="metric-value">
                        {formatTargetMetrics(challenge.targetMetrics)}
                    </span>
                </div>
                <div className="metric-item">
                    <span className="metric-label">Participants:</span>
                    <span className="metric-value">{challenge.participants || 0}</span>
                </div>
            </div>

            <div className="challenge-card-footer">
                {user?.role === 'admin' ? (
                    <button className="btn-admin-view" disabled>
                        🛡️ Admin Mode
                    </button>
                ) : isJoined ? (
                    <button className="btn-joined" disabled>
                        ✓ Joined
                    </button>
                ) : (
                    <button className="btn-join" onClick={handleJoinClick}>
                        Join Challenge
                    </button>
                )}
            </div>
        </div>
    );
};

export default ChallengeCard;
