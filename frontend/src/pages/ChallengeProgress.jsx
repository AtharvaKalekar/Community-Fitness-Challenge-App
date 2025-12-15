import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getChallengeById } from '../utils/challengeService';
import { getProgressByChallenge } from '../utils/progressService';
import ProgressLogForm from '../components/ProgressLogForm';
import ProgressLogList from '../components/ProgressLogList';
import BadgePopup from '../components/BadgePopup';
import './ChallengeProgress.css';

const ChallengeProgress = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [challenge, setChallenge] = useState(null);
    const [userChallenge, setUserChallenge] = useState(null);
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [newBadge, setNewBadge] = useState(null);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        setLoading(true);
        setError('');

        // Fetch challenge details
        const challengeResult = await getChallengeById(id);
        if (!challengeResult.success) {
            setError(challengeResult.error);
            setLoading(false);
            return;
        }

        if (!challengeResult.data.isJoined) {
            setError('You have not joined this challenge');
            setLoading(false);
            return;
        }

        setChallenge(challengeResult.data);
        setUserChallenge(challengeResult.data.userChallengeData);

        // Fetch progress logs
        const progressResult = await getProgressByChallenge(id);
        if (progressResult.success) {
            setLogs(progressResult.data.logs);
            setStats(progressResult.data.stats);
        }

        setLoading(false);
    };

    const handleLogSuccess = (data) => {
        // Check for new badges
        if (data.newBadges && data.newBadges.length > 0) {
            setNewBadge(data.newBadges[0]);
        }
        // Refresh logs after successful submission
        fetchData();
    };

    if (loading) {
        return (
            <div className="challenge-progress-container">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading progress...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="challenge-progress-container">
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

    return (
        <div className="challenge-progress-container">
            <BadgePopup badge={newBadge} onClose={() => setNewBadge(null)} />
            <button onClick={() => navigate(`/challenges/${id}`)} className="btn-back-small">
                ← Back to Challenge
            </button>

            <div className="progress-header">
                <h1>{challenge.title}</h1>
                <p className="progress-subtitle">Track your daily progress and stay on target!</p>
                <button
                    onClick={() => navigate(`/challenges/${id}/leaderboard`)}
                    className="btn-view-leaderboard-progress"
                >
                    🏆 View Leaderboard
                </button>
            </div>

            {stats && (
                <div className="progress-stats-grid">
                    <div className="stat-card">
                        <span className="stat-value">{stats.progress}%</span>
                        <span className="stat-label">Progress</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-value">{stats.totalDaysLogged}</span>
                        <span className="stat-label">Days Logged</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-value">{stats.daysMet}</span>
                        <span className="stat-label">Target Met</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-value">{stats.currentStreak}</span>
                        <span className="stat-label">Current Streak</span>
                    </div>
                </div>
            )}

            <div className="progress-content">
                <div className="progress-log-section">
                    <ProgressLogForm
                        challenge={challenge}
                        userChallenge={userChallenge}
                        onLogSuccess={handleLogSuccess}
                    />
                </div>

                <div className="progress-history-section">
                    <ProgressLogList
                        logs={logs}
                        challenge={challenge}
                    />
                </div>
            </div>
        </div>
    );
};

export default ChallengeProgress;
