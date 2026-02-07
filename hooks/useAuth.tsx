/**
 * Studio Capta - Authentication Hook
 * Manages user authentication state and JWT tokens for Capta & Presta integration
 */

import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { useAPI } from './useAPI';
import { ENDPOINTS } from '../config/api';

export interface User {
    id: string;
    email: string;
    name: string;
    organizationId: string;
    organizationName: string;
    role: 'ADMIN' | 'OPERATOR' | 'VIEWER';
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

interface AuthContextValue extends AuthState {
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = 'capta_token';
const REFRESH_KEY = 'capta_refresh_token';

/**
 * Authentication Provider Component
 * Wraps the app and provides auth context to all children
 */
export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
    });

    const api = useAPI<{ user: User; token: string; refreshToken: string }>();

    // Check for existing token on mount
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem(TOKEN_KEY);
            if (!token) {
                setState({ user: null, isAuthenticated: false, isLoading: false });
                return;
            }

            try {
                const response = await api.get(ENDPOINTS.AUTH.ME);
                setState({
                    user: (response as { user: User }).user,
                    isAuthenticated: true,
                    isLoading: false,
                });
            } catch {
                // Token invalid, clear storage
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(REFRESH_KEY);
                setState({ user: null, isAuthenticated: false, isLoading: false });
            }
        };

        checkAuth();
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        setState(prev => ({ ...prev, isLoading: true }));

        try {
            const response = await api.post(ENDPOINTS.AUTH.LOGIN, { email, password });
            const { user, token, refreshToken } = response as { user: User; token: string; refreshToken: string };

            localStorage.setItem(TOKEN_KEY, token);
            localStorage.setItem(REFRESH_KEY, refreshToken);

            setState({
                user,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error) {
            setState(prev => ({ ...prev, isLoading: false }));
            throw error;
        }
    }, [api]);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_KEY);
        setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
        });
    }, []);

    const refreshToken = useCallback(async () => {
        const refresh = localStorage.getItem(REFRESH_KEY);
        if (!refresh) {
            logout();
            return;
        }

        try {
            const response = await api.post(ENDPOINTS.AUTH.REFRESH, { refreshToken: refresh });
            const { token, refreshToken: newRefresh } = response as { token: string; refreshToken: string };

            localStorage.setItem(TOKEN_KEY, token);
            localStorage.setItem(REFRESH_KEY, newRefresh);
        } catch {
            logout();
        }
    }, [api, logout]);

    return (
        <AuthContext.Provider value={{ ...state, login, logout, refreshToken }}>
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Hook to access authentication state and methods
 * @throws Error if used outside AuthProvider
 */
export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default useAuth;
