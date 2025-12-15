import React from 'react';
import './BadgeComponents.css';

const BadgePopup = ({ badge, onClose }) => {
    if (!badge) return null;

    return (
        <div className="badge-popup-overlay">
            <div className="badge-popup-content">
                <div className="badge-popup-header">
                    <div className="badge-popup-title">New Badge!</div>
                    <div className="badge-popup-subtitle">You've unlocked a new achievement</div>
                </div>

                <div className="badge-popup-icon">
                    {badge.icon || '🏆'}
                </div>

                <h2 className="badge-popup-name">{badge.name}</h2>
                <p className="badge-popup-desc">{badge.description}</p>

                <button className="badge-popup-btn" onClick={onClose}>
                    Awesome!
                </button>
            </div>
        </div>
    );
};

export default BadgePopup;
