import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Dimensions,
    ActivityIndicator,
    StatusBar,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { formatCount } from '../data';

const { width } = Dimensions.get('window');

const ProfileScreen = ({ route, navigation }) => {
    const { user, logout, api } = useAuth();
    const [profile, setProfile] = useState(null);
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('videos');
    const [isFollowing, setIsFollowing] = useState(false);

    // Determine if looking at own profile or someone else's
    const targetUsername = route?.params?.username;
    const isOwnProfile = !targetUsername || targetUsername === user?.username;

    const loadProfile = useCallback(async () => {
        try {
            if (isOwnProfile) {
                // GET /api/users/me/profile
                const data = await api.get('/users/me/profile');
                setProfile(data.user);
            } else {
                // GET /api/users/:username
                const data = await api.get(`/users/${targetUsername}`);
                setProfile(data.user);
                setIsFollowing(data.user?.isFollowing || false);
                setVideos(data.videos || []);
            }
        } catch (err) {
            console.log('Profile load error:', err.message);
            // Fallback to local user data
            if (isOwnProfile && user) {
                setProfile({
                    ...user,
                    followers_count: user.followers_count || 0,
                    following_count: user.following_count || 0,
                    likes_count: user.likes_count || 0,
                    bio: user.bio || '',
                });
            }
        } finally {
            setLoading(false);
        }
    }, [targetUsername, isOwnProfile, api, user]);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    const handleFollow = async () => {
        if (!profile?.id) return;
        const newFollowing = !isFollowing;
        setIsFollowing(newFollowing);
        setProfile((prev) => ({
            ...prev,
            followers_count: newFollowing
                ? (prev.followers_count || 0) + 1
                : Math.max(0, (prev.followers_count || 0) - 1),
        }));
        try {
            await api.post(`/users/${profile.id}/follow`);
        } catch (err) {
            // Revert
            setIsFollowing(!newFollowing);
            setProfile((prev) => ({
                ...prev,
                followers_count: !newFollowing
                    ? (prev.followers_count || 0) + 1
                    : Math.max(0, (prev.followers_count || 0) - 1),
            }));
        }
    };

    const handleLogout = () => {
        logout();
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FE2C55" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <LinearGradient
                    colors={['#1a0a2e', '#16213e', '#0f3460']}
                    style={styles.header}
                >
                    <View style={styles.headerTop}>
                        {!isOwnProfile && (
                            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                                <Ionicons name="arrow-back" size={24} color="#fff" />
                            </TouchableOpacity>
                        )}
                        <Text style={styles.headerUsername}>@{profile?.username || user?.username}</Text>
                        {isOwnProfile && (
                            <TouchableOpacity onPress={handleLogout} style={styles.settingsBtn}>
                                <Ionicons name="log-out-outline" size={24} color="#fff" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Avatar */}
                    <View style={styles.avatarContainer}>
                        <Image
                            source={{ uri: profile?.avatar || `https://i.pravatar.cc/150?u=${profile?.username}` }}
                            style={styles.avatar}
                        />
                        {profile?.verified ? (
                            <View style={styles.verifiedBadge}>
                                <Ionicons name="checkmark-circle" size={24} color="#20D5EC" />
                            </View>
                        ) : null}
                    </View>

                    <Text style={styles.displayName}>{profile?.display_name || profile?.username}</Text>

                    {/* Stats */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{formatCount(profile?.following_count || 0)}</Text>
                            <Text style={styles.statLabel}>متابَع</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{formatCount(profile?.followers_count || 0)}</Text>
                            <Text style={styles.statLabel}>متابِع</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{formatCount(profile?.likes_count || 0)}</Text>
                            <Text style={styles.statLabel}>إعجاب</Text>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionRow}>
                        {isOwnProfile ? (
                            <TouchableOpacity style={styles.editBtn}>
                                <Text style={styles.editBtnText}>تعديل الملف الشخصي</Text>
                            </TouchableOpacity>
                        ) : (
                            <>
                                <TouchableOpacity
                                    style={[styles.followBtn, isFollowing && styles.followingBtn]}
                                    onPress={handleFollow}
                                >
                                    <Text style={[styles.followBtnText, isFollowing && styles.followingBtnText]}>
                                        {isFollowing ? 'متابَع ✓' : 'متابعة'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.messageBtn}>
                                    <Ionicons name="chatbubble-outline" size={18} color="#fff" />
                                </TouchableOpacity>
                            </>
                        )}
                    </View>

                    {/* Bio */}
                    {profile?.bio ? (
                        <Text style={styles.bio}>{profile.bio}</Text>
                    ) : null}
                </LinearGradient>

                {/* Content Tabs */}
                <View style={styles.tabsContainer}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'videos' && styles.activeTab]}
                        onPress={() => setActiveTab('videos')}
                    >
                        <Ionicons name="grid-outline" size={22} color={activeTab === 'videos' ? '#fff' : '#666'} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'liked' && styles.activeTab]}
                        onPress={() => setActiveTab('liked')}
                    >
                        <Ionicons name="heart-outline" size={22} color={activeTab === 'liked' ? '#fff' : '#666'} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'bookmarks' && styles.activeTab]}
                        onPress={() => setActiveTab('bookmarks')}
                    >
                        <Ionicons name="bookmark-outline" size={22} color={activeTab === 'bookmarks' ? '#fff' : '#666'} />
                    </TouchableOpacity>
                </View>

                {/* Video Grid or Empty State */}
                {videos.length > 0 ? (
                    <View style={styles.videoGrid}>
                        {videos.map((v) => (
                            <TouchableOpacity key={v.id} style={styles.videoThumb}>
                                <View style={styles.videoThumbInner}>
                                    <Ionicons name="play" size={24} color="rgba(255,255,255,0.8)" />
                                </View>
                                <View style={styles.videoThumbStats}>
                                    <Ionicons name="heart" size={12} color="#fff" />
                                    <Text style={styles.videoThumbCount}>{formatCount(v.likes_count || 0)}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                ) : (
                    <View style={styles.emptyContent}>
                        <Ionicons name="videocam-outline" size={64} color="#333" />
                        <Text style={styles.emptyText}>لا توجد فيديوهات بعد</Text>
                        {isOwnProfile && (
                            <TouchableOpacity
                                style={styles.uploadPromptBtn}
                                onPress={() => navigation.navigate('Upload')}
                            >
                                <Text style={styles.uploadPromptText}>ابدأ بنشر أول فيديو 🎬</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const GRID_SIZE = (width - 6) / 3;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
    header: { paddingTop: 50, paddingBottom: 20, alignItems: 'center' },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%', paddingHorizontal: 16, marginBottom: 20 },
    backBtn: { position: 'absolute', left: 16 },
    headerUsername: { fontSize: 17, fontWeight: '700', color: '#fff' },
    settingsBtn: { position: 'absolute', right: 16 },
    avatarContainer: { position: 'relative', marginBottom: 12 },
    avatar: { width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: '#FE2C55' },
    verifiedBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#000', borderRadius: 12 },
    displayName: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 16 },
    statsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    statItem: { alignItems: 'center', paddingHorizontal: 20 },
    statNumber: { fontSize: 18, fontWeight: '800', color: '#fff' },
    statLabel: { fontSize: 12, color: '#aaa', marginTop: 2 },
    statDivider: { width: 1, height: 20, backgroundColor: '#333' },
    actionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    editBtn: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, paddingHorizontal: 40, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
    editBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    followBtn: { backgroundColor: '#FE2C55', borderRadius: 8, paddingHorizontal: 40, paddingVertical: 10 },
    followingBtn: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#666' },
    followBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    followingBtnText: { color: '#aaa' },
    messageBtn: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, padding: 10, marginLeft: 8 },
    bio: { color: '#ccc', fontSize: 13, textAlign: 'center', paddingHorizontal: 40, marginBottom: 8 },
    tabsContainer: { flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: '#333' },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 14 },
    activeTab: { borderBottomWidth: 2, borderBottomColor: '#fff' },
    videoGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 1 },
    videoThumb: { width: GRID_SIZE, height: GRID_SIZE * 1.3, margin: 1, backgroundColor: '#111', justifyContent: 'center', alignItems: 'center', borderRadius: 2 },
    videoThumbInner: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    videoThumbStats: { position: 'absolute', bottom: 6, left: 6, flexDirection: 'row', alignItems: 'center' },
    videoThumbCount: { color: '#fff', fontSize: 11, fontWeight: '600', marginLeft: 3 },
    emptyContent: { alignItems: 'center', justifyContent: 'center', paddingTop: 60, paddingBottom: 100 },
    emptyText: { color: '#666', fontSize: 16, marginTop: 16 },
    uploadPromptBtn: { marginTop: 16, backgroundColor: '#FE2C55', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20 },
    uploadPromptText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});

export default ProfileScreen;
