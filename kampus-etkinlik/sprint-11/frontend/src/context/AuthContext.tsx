import React, { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../api/auth-service';
import { TOKEN_KEY, getErrorStatus } from '../api/client';
import type { User } from '../types/campus-events';

interface AuthContextValue {
    user: User | null;
    loading: boolean; // sayfa açılırken token kontrol ediliyor mu?
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Uygulama açılırken: token varsa /auth/me ile kullanıcıyı geri yükle
    useEffect(() => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            setLoading(false);
            return;
        }

        let cancelled = false;
        authService
            .getCurrentUser()
            .then((u) => {
                if (!cancelled) setUser(u);
            })
            .catch((err) => {
                // 401: token geçersiz ya da süresi dolmuş -> sil
                if (getErrorStatus(err) === 401) {
                    localStorage.removeItem(TOKEN_KEY);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    async function login(email: string, password: string) {
        const { token, user: loggedIn } = await authService.login({ email, password });
        localStorage.setItem(TOKEN_KEY, token);
        setUser(loggedIn);
    }

    function logout() {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const value = useContext(AuthContext);
    if (value === null) {
        throw new Error("AuthProvider yok");
    }
    return value;
}
