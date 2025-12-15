import BadgeCard from './BadgeCard';
import './BadgeComponents.css';

const BadgeList = ({ badges, userBadges }) => {
    // Helper to check if earned
    const getUserBadge = (badgeId) => {
        return userBadges.find(ub => ub.badge._id === badgeId || ub.badge === badgeId);
    };

    if (!badges || badges.length === 0) {
        return <div className="empty-state">No badges available yet.</div>;
    }

    return (
        <div className="badge-grid">
            {badges.map(badge => {
                const earnedRecord = getUserBadge(badge._id);
                return (
                    <BadgeCard
                        key={badge._id}
                        badge={badge}
                        earned={!!earnedRecord}
                        earnedAt={earnedRecord?.earnedAt}
                    />
                );
            })}
        </div>
    );
};

export default BadgeList;
