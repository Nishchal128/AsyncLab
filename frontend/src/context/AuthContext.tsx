import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authAPI } from '../services/api';
import type { User } from '../types';

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, username: string) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
    isAuthLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [isAuthLoading, setIsAuthLoading] = useState<boolean>(!!token);

    useEffect(() => {
        if (token) {
            setIsAuthLoading(true);
            // Verify token and get user profile
            authAPI.getProfile()
                .then((response) => {
                    const profile = response.data || {};
                    setUser({
                        id: profile.id || profile.userId || profile._id || '',
                        email: profile.email || '',
                        username: profile.username || 'User',
                        streak: profile.streak,
                    });
                })
                .catch(() => {
                    // Token invalid, clear it
                    logout();
                })
                .finally(() => {
                    setIsAuthLoading(false);
                });
        } else {
            setIsAuthLoading(false);
        }
    }, [token]);

    const login = async (email: string, password: string) => {
        const response = await authAPI.login(email, password);
        const { access_token, user: userData } = response.data;
        localStorage.setItem('token', access_token);
        setToken(access_token);
        setUser(userData);
    };

    const register = async (email: string, password: string, username: string) => {
        const response = await authAPI.register(email, password, username);
        const { access_token, user: userData } = response.data;
        localStorage.setItem('token', access_token);
        setToken(access_token);
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                register,
                logout,
                isAuthenticated: !!token,
                isAuthLoading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
