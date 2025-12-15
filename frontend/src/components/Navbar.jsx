import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    <span>FitTogether</span>
                </Link>

                <ul className="navbar-menu">
                    {isAuthenticated() ? (
                        <>
                            <li>
                                <Link to="/dashboard" className="navbar-link">
                                    Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link to="/challenges" className="navbar-link">
                                    Challenges
                                </Link>
                            </li>
                            <li>
                                <Link to="/badges" className="navbar-link">
                                    Badges
                                </Link>
                            </li>
                            {user?.role === 'admin' && (
                                <li>
                                    <Link to="/admin" className="navbar-link">
                                        Admin
                                    </Link>
                                </li>
                            )}
                            <li className="navbar-user">
                                <span>Hi, {user?.name}</span>
                            </li>
                            <li>
                                <button onClick={logout} className="navbar-btn">
                                    Logout
                                </button>
                            </li>
                        </>
                    ) : (
                        <>
                            <li>
                                <Link to="/login" className="navbar-link">
                                    Login
                                </Link>
                            </li>
                            <li>
                                <Link to="/signup" className="navbar-btn-primary">
                                    Sign Up
                                </Link>
                            </li>
                        </>
                    )}
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;
