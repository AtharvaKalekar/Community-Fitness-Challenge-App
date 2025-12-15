import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
    const { isAuthenticated } = useAuth();

    return (
        <div className="home-wrapper">
            {/* Background Overlay */}
            <div className="hero-bg-overlay"></div>

            <div className="home-container">
                <div className="home-content fade-in-up">
                    <div className="badge-wrapper">
                        <span className="badge-pill">🚀 v1.0 Live</span>
                        <span className="badge-text">Join the Movement</span>
                    </div>

                    <h1 className="hero-title">
                        Push Limits. <br />
                        <span className="text-gradient">Achieve More.</span>
                    </h1>

                    <p className="hero-description">
                        The ultimate community-driven fitness platform. Join expert-curated challenges, track your daily progress, and climb the global leaderboards.
                    </p>

                    <div className="hero-actions">
                        {isAuthenticated() ? (
                            <Link to="/dashboard" className="btn-primary-lg">
                                Go to Dashboard →
                            </Link>
                        ) : (
                            <>
                                <Link to="/signup" className="btn-primary-lg">
                                    Start Your Journey
                                </Link>
                                <Link to="/login" className="btn-secondary-lg">
                                    Member Login
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="hero-stats">
                        <div className="stat-item">
                            <span className="stat-number">2k+</span>
                            <span className="stat-label">Active Users</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-number">50+</span>
                            <span className="stat-label">Challenges</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-number">98%</span>
                            <span className="stat-label">Goal Completion</span>
                        </div>
                    </div>
                </div>

                <div className="home-visuals fade-in-delayed">
                    <div className="visual-card card-steps">
                        <div className="card-icon icon-steps">👟</div>
                        <div className="card-info">
                            <span className="card-label">Daily Steps</span>
                            <span className="card-value">12,453</span>
                        </div>
                        <div className="card-graph"></div>
                    </div>

                    <div className="visual-card card-calories">
                        <div className="card-icon icon-fire">🔥</div>
                        <div className="card-info">
                            <span className="card-label">Calories Burned</span>
                            <span className="card-value">856 kcal</span>
                        </div>
                    </div>

                    <div className="visual-card card-leaderboard">
                        <div className="card-header">
                            <span>🏆 Top Performers</span>
                        </div>
                        <div className="card-row">
                            <div className="avatar bg-purple">A</div>
                            <div className="name">Alex M.</div>
                            <div className="score">98%</div>
                        </div>
                        <div className="card-row">
                            <div className="avatar bg-green">S</div>
                            <div className="name">Sarah K.</div>
                            <div className="score">95%</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
