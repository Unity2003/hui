// API service for connecting to the TikTok Clone backend
const BASE_URL = 'http://YOUR_SERVER_IP:3000/api';

class ApiService {
    constructor() {
        this.token = null;
        this.user = null;
    }

    setToken(token) {
        this.token = token;
    }

    async request(endpoint, options = {}) {
        const url = `${BASE_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, { ...options, headers });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'حدث خطأ');
            }

            return data;
        } catch (err) {
            if (err.message === 'Network request failed') {
                throw new Error('لا يوجد اتصال بالانترنت');
            }
            throw err;
        }
    }

    // ─── Auth ────────────────────────────
    async register(username, email, password, displayName) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password, displayName }),
        });
        this.token = data.token;
        this.user = data.user;
        return data;
    }

    async login(username, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
        this.token = data.token;
        this.user = data.user;
        return data;
    }

    // ─── Videos ──────────────────────────
    async getFeed(page = 1) {
        return this.request(`/videos/feed?page=${page}`);
    }

    async getFollowingFeed(page = 1) {
        return this.request(`/videos/following?page=${page}`);
    }

    async uploadVideo(videoUri, description, music) {
        const formData = new FormData();
        formData.append('video', {
            uri: videoUri,
            type: 'video/mp4',
            name: 'video.mp4',
        });
        if (description) formData.append('description', description);
        if (music) formData.append('music', music);

        const url = `${BASE_URL}/videos/upload`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${this.token}`,
            },
            body: formData,
        });
        return response.json();
    }

    async likeVideo(videoId) {
        return this.request(`/videos/${videoId}/like`, { method: 'POST' });
    }

    async bookmarkVideo(videoId) {
        return this.request(`/videos/${videoId}/bookmark`, { method: 'POST' });
    }

    // ─── Comments ────────────────────────
    async getComments(videoId, page = 1) {
        return this.request(`/videos/${videoId}/comments?page=${page}`);
    }

    async addComment(videoId, text) {
        return this.request(`/videos/${videoId}/comments`, {
            method: 'POST',
            body: JSON.stringify({ text }),
        });
    }

    async likeComment(commentId) {
        return this.request(`/videos/comments/${commentId}/like`, { method: 'POST' });
    }

    // ─── Users ───────────────────────────
    async getUserProfile(username) {
        return this.request(`/users/${username}`);
    }

    async followUser(userId) {
        return this.request(`/users/${userId}/follow`, { method: 'POST' });
    }

    async getMyProfile() {
        return this.request('/users/me/profile');
    }
}

export const api = new ApiService();
export default api;
