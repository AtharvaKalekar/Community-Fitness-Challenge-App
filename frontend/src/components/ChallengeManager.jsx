import { useState, useEffect } from 'react';
import api from '../utils/api';
import './ChallengeManager.css';

const ChallengeManager = ({ refreshTrigger }) => {
    const [challenges, setChallenges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchChallenges();
    }, [refreshTrigger]);

    const fetchChallenges = async () => {
        try {
            const response = await api.get('/challenge/all');
            setChallenges(response.data.data.challenges);
        } catch (error) {
            console.error('Error fetching challenges:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEndChallenge = async (id, title) => {
        if (!window.confirm(`Are you sure you want to END the challenge "${title}"? This will stop new users from joining.`)) {
            return;
        }

        try {
            await api.put(`/challenge/${id}/status`, { isActive: false });
            // Refresh list
            fetchChallenges();
        } catch (error) {
            alert('Failed to end challenge');
        }
    };

    if (loading) return <div>Loading challenges...</div>;

    return (
        <div className="challenge-manager">
            <h3>🛡️ Manage Active Challenges</h3>

            <div className="manager-list">
                {challenges.map(challenge => (
                    <div key={challenge._id} className="manager-item">
                        <div className="manager-info">
                            <h4>{challenge.title}</h4>
                            <span className={`status-badge ${challenge.isActive ? 'active' : 'inactive'}`}>
                                {challenge.isActive ? 'Active' : 'Ended'}
                            </span>
                            <div className="manager-meta">
                                <span>👥 {challenge.participants} participants</span>
                                <span>⏱️ {challenge.duration} days</span>
                            </div>
                        </div>

                        {challenge.isActive && (
                            <button
                                className="btn-end-challenge"
                                onClick={() => handleEndChallenge(challenge._id, challenge.title)}
                            >
                                Stop / End Challenge
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ChallengeManager;
