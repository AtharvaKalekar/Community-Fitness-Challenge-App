import { createContext, useState, useContext, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load user from localStorage on mount
    useEffect(() => {
        const loadUser = () => {
            try {
                const storedToken = localStorage.getItem('token');
                const storedUser = localStorage.getItem('user');

                if (storedToken && storedUser) {
                    setToken(storedToken);
                    setUser(JSON.parse(storedUser));
                }
            } catch (err) {
                console.error('Error loading user from localStorage:', err);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, []);

    // Register new user
    const register = async (name, email, password) => {
        try {
            setError(null);
            setLoading(true);

            const response = await api.post('/auth/register', {
                name,
                email,
                password
            });

            const { user: userData, token: userToken } = response.data.data;

            // Store in localStorage
            localStorage.setItem('token', userToken);
            localStorage.setItem('user', JSON.stringify(userData));

            // Update state
            setToken(userToken);
            setUser(userData);
            setLoading(false);

            return { success: true };
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Registration failed';
            setError(errorMessage);
            setLoading(false);
            return { success: false, error: errorMessage };
        }
    };

    // Login user
    const login = async (email, password) => {
        try {
            setError(null);
            setLoading(true);

            const response = await api.post('/auth/login', {
                email,
                password
            });

            const { user: userData, token: userToken } = response.data.data;

            // Store in localStorage
            localStorage.setItem('token', userToken);
            localStorage.setItem('user', JSON.stringify(userData));

            // Update state
            setToken(userToken);
            setUser(userData);
            setLoading(false);

            return { success: true };
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Login failed';
            setError(errorMessage);
            setLoading(false);
            return { success: false, error: errorMessage };
        }
    };

    // Logout user
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        setError(null);
    };

    // Check if user is authenticated
    const isAuthenticated = () => {
        return !!token && !!user;
    };

    const value = {
        user,
        token,
        loading,
        error,
        register,
        login,
        logout,
        isAuthenticated
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
