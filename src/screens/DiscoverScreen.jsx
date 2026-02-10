import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    Image,
    Dimensions,
    StatusBar,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { formatCount } from '../data';

const { width } = Dimensions.get('window');

const TRENDING_TAGS = [
    { id: '1', tag: '#gaming', views: '2.5B', color: '#FF6B6B', icon: '🎮' },
    { id: '2', tag: '#cooking', views: '1.8B', color: '#4ECDC4', icon: '🍳' },
    { id: '3', tag: '#travel', views: '3.1B', color: '#45B7D1', icon: '✈️' },
    { id: '4', tag: '#comedy', views: '5.2B', color: '#96CEB4', icon: '😂' },
    { id: '5', tag: '#sports', views: '4.0B', color: '#FFEAA7', icon: '⚽' },
    { id: '6', tag: '#music', views: '6.8B', color: '#DDA0DD', icon: '🎵' },
    { id: '7', tag: '#fashion', views: '2.2B', color: '#FF69B4', icon: '👗' },
    { id: '8', tag: '#education', views: '1.5B', color: '#87CEEB', icon: '📚' },
];

const ALL_USERS = [
    { id: 'u1', username: 'ahmed_gamer', displayName: 'أحمد قيمر', avatar: 'https://i.pravatar.cc/150?img=11', verified: true, followers: 45200, bio: 'قيمر سعودي 🎮' },
    { id: 'u2', username: 'sara_lifestyle', displayName: 'سارة لايف ستايل', avatar: 'https://i.pravatar.cc/150?img=5', verified: true, followers: 128000, bio: 'محتوى جمال وأسلوب حياة' },
    { id: 'u3', username: 'chef_khalid', displayName: 'الشيف خالد', avatar: 'https://i.pravatar.cc/150?img=12', verified: false, followers: 67800, bio: 'وصفات سهلة وسريعة 🍕' },
    { id: 'u4', username: 'travel_nora', displayName: 'نورة المسافرة', avatar: 'https://i.pravatar.cc/150?img=9', verified: true, followers: 234000, bio: 'أجمل الأماكن حول العالم 🌍' },
    { id: 'u5', username: 'funny_omar', displayName: 'عمر الكوميدي', avatar: 'https://i.pravatar.cc/150?img=15', verified: false, followers: 891000, bio: 'يضحكك أو يرجعلك فلوسك 😂' },
    { id: 'u6', username: 'tech_ali', displayName: 'علي تك', avatar: 'https://i.pravatar.cc/150?img=20', verified: true, followers: 56000, bio: 'مراجعات تقنية 📱' },
    { id: 'u7', username: 'fitness_mona', displayName: 'منى فتنس', avatar: 'https://i.pravatar.cc/150?img=23', verified: false, followers: 189000, bio: 'رحلتي للياقة 💪' },
];

const DiscoverScreen = ({ navigation }) => {
    const { api } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [followedUsers, setFollowedUsers] = useState({});

    const handleSearch = useCallback(async (query) => {
        setSearchQuery(query);
        if (!query.trim()) {
            setSearchResults([]);
            return;
        }
        setSearching(true);

        // Try API search first
        try {
            const data = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
            if (data.users && data.users.length > 0) {
                setSearchResults(data.users);
                setSearching(false);
                return;
            }
        } catch (err) {
            console.log('API search failed, using local:', err.message);
        }

        // Fallback to local search
        const filtered = ALL_USERS.filter(
            (u) =>
                u.username.toLowerCase().includes(query.toLowerCase()) ||
                u.displayName.includes(query) ||
                u.bio.includes(query)
        );
        setSearchResults(filtered);
        setSearching(false);
    }, [api]);

    const handleFollow = useCallback(async (userId) => {
        setFollowedUsers((prev) => ({ ...prev, [userId]: !prev[userId] }));
        try {
            await api.post(`/users/${userId}/follow`);
        } catch (err) {
            // Revert
            setFollowedUsers((prev) => ({ ...prev, [userId]: !prev[userId] }));
        }
    }, [api]);

    const renderTag = ({ item }) => (
        <TouchableOpacity style={[styles.tagCard, { borderLeftColor: item.color }]}>
            <View style={[styles.tagIcon, { backgroundColor: item.color + '20' }]}>
                <Text style={styles.tagEmoji}>{item.icon}</Text>
            </View>
            <View style={styles.tagInfo}>
                <Text style={styles.tagName}>{item.tag}</Text>
                <Text style={styles.tagViews}>{item.views} مشاهدة</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#555" />
        </TouchableOpacity>
    );

    const renderUser = ({ item }) => {
        const isFollowed = followedUsers[item.id];
        return (
            <TouchableOpacity style={styles.userCard} activeOpacity={0.7}>
                <Image source={{ uri: item.avatar }} style={styles.userAvatar} />
                <View style={styles.userInfo}>
                    <View style={styles.userNameRow}>
                        <Text style={styles.userDisplayName}>{item.displayName}</Text>
                        {item.verified && <Ionicons name="checkmark-circle" size={14} color="#20D5EC" style={{ marginLeft: 4 }} />}
                    </View>
                    <Text style={styles.userUsername}>@{item.username}</Text>
                    <Text style={styles.userBio} numberOfLines={1}>{item.bio}</Text>
                    <Text style={styles.userFollowers}>{formatCount(item.followers)} متابع</Text>
                </View>
                <TouchableOpacity
                    style={[styles.followChip, isFollowed && styles.followChipActive]}
                    onPress={() => handleFollow(item.id)}
                >
                    <Text style={[styles.followChipText, isFollowed && styles.followChipTextActive]}>
                        {isFollowed ? 'متابَع ✓' : 'متابعة'}
                    </Text>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    };

    const displayList = searchQuery.trim() ? searchResults : ALL_USERS;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            {/* Search Bar */}
            <View style={styles.searchBarContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color="#666" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="ابحث عن مستخدمين أو هاشتاقات..."
                        placeholderTextColor="#555"
                        value={searchQuery}
                        onChangeText={handleSearch}
                        textAlign="right"
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => handleSearch('')}>
                            <Ionicons name="close-circle" size={18} color="#666" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {searching ? (
                <ActivityIndicator color="#FE2C55" style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                    ListHeaderComponent={() => (
                        <>
                            {!searchQuery.trim() && (
                                <>
                                    {/* Trending Tags */}
                                    <Text style={styles.sectionTitle}>🔥 الترندات</Text>
                                    <FlatList
                                        data={TRENDING_TAGS}
                                        renderItem={renderTag}
                                        keyExtractor={(item) => item.id}
                                        scrollEnabled={false}
                                    />
                                    <Text style={[styles.sectionTitle, { marginTop: 24 }]}>✨ مقترحين لك</Text>
                                </>
                            )}
                            {searchQuery.trim() && (
                                <Text style={styles.sectionTitle}>
                                    نتائج البحث ({displayList.length})
                                </Text>
                            )}
                        </>
                    )}
                    data={displayList}
                    renderItem={renderUser}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        searchQuery.trim() ? (
                            <View style={styles.emptyState}>
                                <Ionicons name="search-outline" size={48} color="#333" />
                                <Text style={styles.emptyText}>لا توجد نتائج</Text>
                            </View>
                        ) : null
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    searchBarContainer: { paddingHorizontal: 16, paddingTop: 50, paddingBottom: 8 },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    searchInput: { flex: 1, color: '#fff', fontSize: 15, marginLeft: 10 },
    listContent: { paddingHorizontal: 16, paddingBottom: 100, paddingTop: 8 },
    sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 14 },
    tagCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#111',
        borderRadius: 12,
        padding: 14,
        marginBottom: 8,
        borderLeftWidth: 3,
    },
    tagIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    tagEmoji: { fontSize: 18 },
    tagInfo: { flex: 1 },
    tagName: { color: '#fff', fontSize: 15, fontWeight: '600' },
    tagViews: { color: '#666', fontSize: 12, marginTop: 2 },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#111',
        borderRadius: 12,
        padding: 14,
        marginBottom: 8,
    },
    userAvatar: { width: 50, height: 50, borderRadius: 25, marginRight: 12 },
    userInfo: { flex: 1 },
    userNameRow: { flexDirection: 'row', alignItems: 'center' },
    userDisplayName: { color: '#fff', fontSize: 15, fontWeight: '600' },
    userUsername: { color: '#888', fontSize: 13, marginTop: 1 },
    userBio: { color: '#666', fontSize: 12, marginTop: 2 },
    userFollowers: { color: '#555', fontSize: 11, marginTop: 2 },
    followChip: {
        backgroundColor: '#FE2C55',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    followChipActive: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#555',
    },
    followChipText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    followChipTextActive: { color: '#aaa' },
    emptyState: { alignItems: 'center', paddingTop: 40 },
    emptyText: { color: '#666', fontSize: 16, marginTop: 12 },
});

export default DiscoverScreen;
