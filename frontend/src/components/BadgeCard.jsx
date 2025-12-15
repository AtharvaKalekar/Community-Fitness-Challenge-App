import './BadgeComponents.css';

const BadgeCard = ({ badge, earned, earnedAt }) => {
    return (
        <div className={`badge-card ${earned ? 'earned' : 'locked'}`}>
            <div className="badge-icon-wrapper">
                {badge.icon || '🏅'}
                {!earned && (
                    <div className="badge-lock-overlay">🔒</div>
                )}
            </div>

            <h3 className="badge-name">{badge.name}</h3>

            <div className="badge-meta">
                <span className={`badge-pill rarity-${badge.rarity}`}>
                    {badge.rarity}
                </span>
                <span className="badge-pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#94a3b8' }}>
                    {badge.category}
                </span>
            </div>

            <p className="badge-description">{badge.description}</p>

            {earned && (
                <div className="badge-earned-date">
                    <span>✓ Earned</span>
                    <span>{new Date(earnedAt).toLocaleDateString()}</span>
                </div>
            )}
        </div>
    );
};

export default BadgeCard;
