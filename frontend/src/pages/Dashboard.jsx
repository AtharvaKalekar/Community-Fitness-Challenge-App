import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { getUserChallenges, formatTargetMetrics, getMetricIcon } from '../utils/challengeService';
import './Dashboard.css';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [challenges, setChallenges] = useState([]);
    const [loadingChallenges, setLoadingChallenges] = useState(true);

    useEffect(() => {
        fetchUserChallenges();
    }, []);

    const fetchUserChallenges = async () => {
        setLoadingChallenges(true);
        const result = await getUserChallenges('active');

        if (result.success) {
            setChallenges(result.data);
        }

        setLoadingChallenges(false);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const calculateDaysRemaining = (endDate) => {
        const now = new Date();
        const end = new Date(endDate);
        const diff = end - now;
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return days > 0 ? days : 0;
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Welcome, {user?.name}! 🎉</h1>
                <p className="user-role">Role: <span className="badge">{user?.role}</span></p>
            </div>

            <div className="dashboard-content">
                <div className="info-card">
                    <h2>Your Profile</h2>
                    <div className="profile-info">
                        <p><strong>Name:</strong> {user?.name}</p>
                        <p><strong>Email:</strong> {user?.email}</p>
                        <p><strong>Member Since:</strong> {new Date(user?.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="info-card">
                    <div className="card-header-with-action">
                        <h2>🏆 My Active Challenges</h2>
                        <Link to="/challenges" className="link-view-all">
                            View All Challenges →
                        </Link>
                    </div>

                    {loadingChallenges ? (
                        <p className="loading-text">Loading challenges...</p>
                    ) : challenges.length === 0 ? (
                        <div className="empty-challenges">
                            <p>You haven't joined any challenges yet.</p>
                            <Link to="/challenges" className="btn-browse-challenges">
                                Browse Challenges
                            </Link>
                        </div>
                    ) : (
                        <div className="dashboard-challenges">
                            {challenges.slice(0, 3).map(userChallenge => (
                                <div key={userChallenge._id} className="dashboard-challenge-card">
                                    <div className="challenge-card-header-small">
                                        <span className="metric-icon-small">
                                            {getMetricIcon(userChallenge.challenge?.targetMetrics?.type)}
                                        </span>
                                        <h3>{userChallenge.challenge?.title}</h3>
                                    </div>
                                    <div className="challenge-card-body-small">
                                        <div className="challenge-stat">
                                            <span className="stat-label">Target:</span>
                                            <span className="stat-value">
                                                {formatTargetMetrics(userChallenge.challenge?.targetMetrics)}
                                            </span>
                                        </div>
                                        <div className="challenge-stat">
                                            <span className="stat-label">Days Remaining:</span>
                                            <span className="stat-value">
                                                {calculateDaysRemaining(userChallenge.endDate)} days
                                            </span>
                                        </div>
                                        <div className="challenge-stat">
                                            <span className="stat-label">Progress:</span>
                                            <div className="progress-bar">
                                                <div
                                                    className="progress-fill"
                                                    style={{ width: `${userChallenge.progress}%` }}
                                                ></div>
                                            </div>
                                            <span className="progress-text">{userChallenge.progress}%</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="dashboard-actions">
                    <button onClick={handleLogout} className="btn-logout">
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

