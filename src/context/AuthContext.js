import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

// Change this to your server URL — use your PC's local IP for device testing
// For APK: change to your deployed server URL (e.g. Render.com)
const API_URL = 'https://tiktok-clone-server.onrender.com/api';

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

    const request = async (endpoint, options = {}) => {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        try {
            const res = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers: { ...headers, ...options.headers },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Request failed');
            return data;
        } catch (err) {
            // If network error, throw it so components can fallback to local data
            throw err;
        }
    };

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

    const logout = async () => {
        setToken(null);
        setUser(null);
        await AsyncStorage.removeItem('auth_token');
        await AsyncStorage.removeItem('auth_user');
    };

    const api = {
        get: (endpoint) => request(endpoint),
        post: (endpoint, body) => request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
        delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
        uploadVideo: async (fileUri, description, music) => {
            const formData = new FormData();
            formData.append('video', {
                uri: fileUri,
                type: 'video/mp4',
                name: 'upload.mp4',
            });
            formData.append('description', description);
            formData.append('music', music || '♫ Original Sound');

            const res = await fetch(`${API_URL}/videos/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData,
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Upload failed');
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
