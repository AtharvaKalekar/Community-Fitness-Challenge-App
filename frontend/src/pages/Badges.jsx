import { useState, useEffect } from 'react';
import { getAllBadges, getUserBadges } from '../utils/badgeService';
import BadgeList from '../components/BadgeList';
import './Badges.css';

const Badges = () => {
    const [badges, setBadges] = useState([]);
    const [userBadges, setUserBadges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, earned, locked

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        const [badgesRes, userBadgesRes] = await Promise.all([
            getAllBadges(),
            getUserBadges()
        ]);

        if (badgesRes.success) setBadges(badgesRes.data);
        if (userBadgesRes.success) setUserBadges(userBadgesRes.data);

        setLoading(false);
    };

    const getFilteredBadges = () => {
        if (filter === 'all') return badges;

        const userBadgeIds = userBadges.map(ub => ub.badge._id || ub.badge);

        if (filter === 'earned') {
            return badges.filter(b => userBadgeIds.includes(b._id));
        }
        if (filter === 'locked') {
            return badges.filter(b => !userBadgeIds.includes(b._id));
        }
        return badges;
    };

    if (loading) return (
        <div className="badges-page">
            <div className="badges-header"><h1>Loading Trophies...</h1></div>
        </div>
    );

    return (
        <div className="badges-page">
            <div className="badges-header">
                <h1>🏆 Your Trophy Case</h1>
                <div className="header-stats">
                    Badges Earned:
                    <span className="stat-highlight">
                        {userBadges.length} / {badges.length}
                    </span>
                </div>
            </div>

            <div className="badges-filter">
                <button
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All Badges
                </button>
                <button
                    className={`filter-btn ${filter === 'earned' ? 'active' : ''}`}
                    onClick={() => setFilter('earned')}
                >
                    Earned ({userBadges.length})
                </button>
                <button
                    className={`filter-btn ${filter === 'locked' ? 'active' : ''}`}
                    onClick={() => setFilter('locked')}
                >
                    Locked ({badges.length - userBadges.length})
                </button>
            </div>

            <div className="badges-content">
                <BadgeList
                    badges={getFilteredBadges()}
                    userBadges={userBadges}
                />
            </div>
        </div>
    );
};

export default Badges;
