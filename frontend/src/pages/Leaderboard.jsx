import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLeaderboard, getMedalForRank, formatMetricValue } from '../utils/leaderboardService';
import './Leaderboard.css';

const Leaderboard = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [leaderboard, setLeaderboard] = useState([]);
    const [challenge, setChallenge] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchLeaderboard();
    }, [id]);

    const fetchLeaderboard = async () => {
        setLoading(true);
        setError('');

        const result = await getLeaderboard(id);

        if (result.success) {
            setLeaderboard(result.data.leaderboard);
            setChallenge(result.data.challenge);
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    if (loading) {
        return (
            <div className="leaderboard-container">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading leaderboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="leaderboard-container">
                <div className="error-state">
                    <h2>Error</h2>
                    <p>{error}</p>
                    <button onClick={() => navigate('/challenges')} className="btn-back">
                        Back to Challenges
                    </button>
                </div>
            </div>
        );
    }

    const metricType = challenge?.targetMetrics?.type;
    const metricUnit = challenge?.targetMetrics?.unit;

    return (
        <div className="leaderboard-container">
            <button onClick={() => navigate(`/challenges/${id}`)} className="btn-back-small">
                ← Back to Challenge
            </button>

            <div className="leaderboard-header">
                <h1>🏆 Leaderboard</h1>
                <h2>{challenge?.title}</h2>
                <p className="leaderboard-subtitle">
                    {leaderboard.length} {leaderboard.length === 1 ? 'participant' : 'participants'} competing
                </p>
            </div>

            {leaderboard.length === 0 ? (
                <div className="empty-leaderboard">
                    <p>No participants have logged progress yet.</p>
                    <p>Be the first to log your progress!</p>
                </div>
            ) : (
                <div className="leaderboard-table-container">
                    <table className="leaderboard-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Participant</th>
                                <th>Total {metricType}</th>
                                <th>Days Logged</th>
                                <th>Progress</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leaderboard.map((entry) => (
                                <tr
                                    key={entry.userId}
                                    className={entry.isCurrentUser ? 'current-user-row' : ''}
                                >
                                    <td className="rank-cell">
                                        <span className="rank-number">{entry.rank}</span>
                                        {getMedalForRank(entry.rank) && (
                                            <span className="medal">{getMedalForRank(entry.rank)}</span>
                                        )}
                                    </td>
                                    <td className="username-cell">
                                        <span className="username">{entry.username}</span>
                                        {entry.isCurrentUser && (
                                            <span className="you-badge">You</span>
                                        )}
                                    </td>
                                    <td className="metric-cell">
                                        {formatMetricValue(entry.total, metricType, metricUnit)}
                                    </td>
                                    <td className="days-cell">{entry.daysLogged}</td>
                                    <td className="progress-cell">
                                        <div className="progress-bar-leaderboard">
                                            <div
                                                className="progress-fill-leaderboard"
                                                style={{ width: `${entry.progress}%` }}
                                            ></div>
                                        </div>
                                        <span className="progress-text-leaderboard">{entry.progress}%</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="leaderboard-footer">
                <button
                    onClick={() => navigate(`/challenges/${id}/progress`)}
                    className="btn-log-progress-leaderboard"
                >
                    📊 Log Your Progress
                </button>
            </div>
        </div>
    );
};

export default Leaderboard;
