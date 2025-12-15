import { useState, useEffect } from 'react';
import { getAllChallenges, joinChallenge } from '../utils/challengeService';
import ChallengeCard from '../components/ChallengeCard';
import './Challenges.css';

const Challenges = () => {
    const [challenges, setChallenges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        fetchChallenges();
    }, []);

    const fetchChallenges = async () => {
        setLoading(true);
        setError('');

        const result = await getAllChallenges();

        if (result.success) {
            setChallenges(result.data);
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    const handleJoinChallenge = async (challengeId) => {
        setError('');
        setSuccessMessage('');

        const result = await joinChallenge(challengeId);

        if (result.success) {
            setSuccessMessage(result.message || 'Successfully joined challenge!');

            // Update the challenges list to reflect the join
            setChallenges(challenges.map(challenge =>
                challenge._id === challengeId
                    ? { ...challenge, isJoined: true, participants: (challenge.participants || 0) + 1 }
                    : challenge
            ));

            // Clear success message after 3 seconds
            setTimeout(() => setSuccessMessage(''), 3000);
        } else {
            setError(result.error);
        }
    };

    if (loading) {
        return (
            <div className="challenges-container">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading challenges...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="challenges-container">
            <div className="challenges-header">
                <h1>🏆 Available Challenges</h1>
                <p>Join a challenge and start your fitness journey today!</p>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {successMessage && (
                <div className="alert alert-success">
                    {successMessage}
                </div>
            )}

            {challenges.length === 0 ? (
                <div className="empty-state">
                    <h2>No challenges available</h2>
                    <p>Check back soon for new challenges!</p>
                </div>
            ) : (
                <div className="challenges-grid">
                    {challenges.map(challenge => (
                        <ChallengeCard
                            key={challenge._id}
                            challenge={challenge}
                            isJoined={challenge.isJoined}
                            onJoin={handleJoinChallenge}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Challenges;
