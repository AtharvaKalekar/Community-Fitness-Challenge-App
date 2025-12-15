import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminStats, getAllUsers } from '../utils/adminService';
import { useAuth } from '../context/AuthContext';
import ChallengeCreator from '../components/ChallengeCreator';
import ChallengeManager from '../components/ChallengeManager';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshChallenges, setRefreshChallenges] = useState(0);

    useEffect(() => {
        // Basic role check on frontend
        if (user && user.role !== 'admin') {
            navigate('/dashboard');
            return;
        }

        fetchData();
    }, [user, navigate]);

    const fetchData = async () => {
        setLoading(true);

        try {
            const statsResult = await getAdminStats();
            if (statsResult.success) {
                setStats(statsResult.data);
            } else {
                setError(statsResult.error);
            }

            const usersResult = await getAllUsers();
            if (usersResult.success) {
                setUsers(usersResult.data);
            }
        } catch (err) {
            setError('Failed to load admin data');
        }

        setLoading(false);
    };

    const handleChallengeCreated = () => {
        // Trigger generic refresh or specific challenge list refresh
        setRefreshChallenges(prev => prev + 1);
        fetchData(); // Refresh stats too
    };

    if (loading) return <div className="admin-loading">Loading admin dashboard...</div>;
    if (error) return <div className="admin-error">{error}</div>;

    return (
        <div className="admin-dashboard">
            <header className="admin-header">
                <h1>Admin Dashboard 🛡️</h1>
                <p>Welcome back, {user?.name}</p>
            </header>

            <div className="admin-tabs">
                <button
                    className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    Overview
                </button>
                <button
                    className={`tab-btn ${activeTab === 'challenges' ? 'active' : ''}`}
                    onClick={() => setActiveTab('challenges')}
                >
                    Challenges
                </button>
                <button
                    className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
                    onClick={() => setActiveTab('users')}
                >
                    Users
                </button>
            </div>

            {activeTab === 'overview' && stats && (
                <div className="admin-content">
                    <div className="stats-grid">
                        <div className="stat-card">
                            <h3>Total Users</h3>
                            <div className="number">{stats.counts.users}</div>
                        </div>
                        <div className="stat-card">
                            <h3>Total Challenges</h3>
                            <div className="number">{stats.counts.challenges.total}</div>
                            <div className="sub-stat">
                                {stats.counts.challenges.active} Active
                            </div>
                        </div>
                        <div className="stat-card">
                            <h3>Total Logs</h3>
                            <div className="number">{stats.counts.logs}</div>
                        </div>
                        <div className="stat-card">
                            <h3>Total Comments</h3>
                            <div className="number">{stats.counts.comments}</div>
                        </div>
                    </div>

                    <div className="recent-activity">
                        <h2>Recent Activity</h2>
                        <div className="activity-list">
                            {stats.recentActivity.map(log => (
                                <div key={log._id} className="activity-item">
                                    <span className="user">{log.user.name}</span>
                                    logged progress in
                                    <span className="challenge">{log.challenge.title}</span>
                                    <span className="time">
                                        {new Date(log.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'challenges' && (
                <div className="admin-content grid-2-col">
                    <div className="left-col">
                        <ChallengeCreator onChallengeCreated={handleChallengeCreated} />
                    </div>
                    <div className="right-col">
                        <ChallengeManager refreshTrigger={refreshChallenges} />
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="admin-content">
                    <div className="users-table-container">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Joined</th>
                                    <th>Role</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u._id}>
                                        <td>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`role-badge ${u.role}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
