import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

// ═══════════════════════════════════════════
// Change this URL to match your server:
//   - Local dev:  http://YOUR_PC_IP:3000/api
//   - Deployed:   https://your-app.onrender.com/api
// ═══════════════════════════════════════════
const API_URL = 'https://tiktok-server-jpnx.onrender.com/api';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadStoredAuth();
    }, []);

    const loadStoredAuth = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('auth_token');
            const storedUser = await AsyncStorage.getItem('auth_user');
            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
            }
        } catch (e) {
            console.log('Error loading auth:', e);
        } finally {
            setIsLoading(false);
        }
    };

    // ─── Core API request function ───────────
    const request = async (endpoint, options = {}) => {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        let res;
        try {
            res = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers: { ...headers, ...options.headers },
            });
        } catch (networkErr) {
            // Network error (no internet, server unreachable, DNS failure, etc.)
            throw new Error('لا يوجد اتصال بالسيرفر. تأكد من تشغيل السيرفر والاتصال بالإنترنت.');
        }

        // Try to parse JSON safely
        let data;
        try {
            const text = await res.text();
            data = JSON.parse(text);
        } catch (parseErr) {
            // Server returned non-JSON (HTML error page, plain text, etc.)
            throw new Error('السيرفر أرجع رد غير صالح. تأكد من رابط السيرفر.');
        }

        if (!res.ok) {
            throw new Error(data.error || `خطأ من السيرفر (${res.status})`);
        }

        return data;
    };

    // ─── Login ───────────────────────────────
    const login = async (username, password) => {
        const data = await request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
        setToken(data.token);
        setUser(data.user);
        await AsyncStorage.setItem('auth_token', data.token);
        await AsyncStorage.setItem('auth_user', JSON.stringify(data.user));
        return data;
    };

    // ─── Register ────────────────────────────
    const register = async (username, displayName, password, email) => {
        const data = await request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                username,
                displayName,
                password,
                email: email || `${username}@tiktok.app`,
            }),
        });
        setToken(data.token);
        setUser(data.user);
        await AsyncStorage.setItem('auth_token', data.token);
        await AsyncStorage.setItem('auth_user', JSON.stringify(data.user));
        return data;
    };

    // ─── Logout ──────────────────────────────
    const logout = async () => {
        setToken(null);
        setUser(null);
        await AsyncStorage.removeItem('auth_token');
        await AsyncStorage.removeItem('auth_user');
    };

    // ─── API helper object ───────────────────
    const api = {
        get: (endpoint) => request(endpoint),
        post: (endpoint, body) =>
            request(endpoint, {
                method: 'POST',
                body: body ? JSON.stringify(body) : undefined,
            }),
        delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
        uploadVideo: async (fileUri, description, music) => {
            const formData = new FormData();
            formData.append('video', {
                uri: fileUri,
                type: 'video/mp4',
                name: 'upload.mp4',
            });
            formData.append('description', description || '');
            formData.append('music', music || '♫ Original Sound');

            let res;
            try {
                res = await fetch(`${API_URL}/videos/upload`, {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    body: formData,
                });
            } catch (networkErr) {
                throw new Error('فشل الاتصال بالسيرفر أثناء رفع الفيديو');
            }

            let data;
            try {
                const text = await res.text();
                data = JSON.parse(text);
            } catch (parseErr) {
                throw new Error('السيرفر أرجع رد غير صالح أثناء رفع الفيديو');
            }

            if (!res.ok) throw new Error(data.error || 'فشل رفع الفيديو');
            return data;
        },
    };

    return (
        <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, api }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};

export default AuthContext;
