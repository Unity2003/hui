import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
    View,
    FlatList,
    Dimensions,
    StyleSheet,
    StatusBar,
    Platform,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import VideoCard from './VideoCard';
import CommentsPanel from './CommentsPanel';
import { useAuth } from '../context/AuthContext';
import { VIDEOS, COMMENTS_DATA } from '../data';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const VideoFeed = () => {
    const { api, token } = useAuth();
    const [videos, setVideos] = useState(VIDEOS);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [commentsVisible, setCommentsVisible] = useState(false);
    const [activeVideoId, setActiveVideoId] = useState(null);
    const [comments, setComments] = useState(COMMENTS_DATA);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const flatListRef = useRef(null);

    // Load videos from API, fallback to local data
    const loadVideos = useCallback(async (pageNum = 1, append = false) => {
        try {
            const data = await api.get(`/videos/feed?page=${pageNum}&limit=10`);
            if (data.videos && data.videos.length > 0) {
                // Server already returns data in correct format with user object
                const mapped = data.videos.map((v) => ({
                    id: v.id,
                    uri: v.uri || v.video_url,
                    user: v.user || {
                        id: v.user_id,
                        username: v.username,
                        displayName: v.display_name || v.displayName,
                        avatar: v.avatar || 'https://i.pravatar.cc/150?img=30',
                        verified: !!v.verified,
                    },
                    description: v.description || '',
                    music: v.music || '♫ Original Sound',
                    likes: v.likes || v.likes_count || 0,
                    comments: v.comments || v.comments_count || 0,
                    shares: v.shares || v.shares_count || 0,
                    bookmarks: v.bookmarks || v.bookmarks_count || 0,
                    isLiked: v.isLiked || false,
                    isBookmarked: v.isBookmarked || false,
                }));
                if (append) {
                    setVideos((prev) => [...prev, ...mapped]);
                } else {
                    setVideos(mapped);
                }
            }
        } catch (err) {
            console.log('Using local data:', err.message);
        }
    }, [api]);

    useEffect(() => {
        if (token) loadVideos();
    }, [token]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        setPage(1);
        await loadVideos(1, false);
        setRefreshing(false);
    }, [loadVideos]);

    const onEndReached = useCallback(async () => {
        if (loadingMore) return;
        setLoadingMore(true);
        const nextPage = page + 1;
        setPage(nextPage);
        await loadVideos(nextPage, true);
        setLoadingMore(false);
    }, [page, loadingMore, loadVideos]);

    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
        if (viewableItems.length > 0) {
            setCurrentIndex(viewableItems[0].index);
        }
    }, []);

    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 50,
    }).current;

    const handleLike = useCallback(async (videoId) => {
        // Optimistic update
        setVideos((prev) =>
            prev.map((v) =>
                v.id === videoId
                    ? { ...v, isLiked: !v.isLiked, likes: v.isLiked ? v.likes - 1 : v.likes + 1 }
                    : v
            )
        );
        try {
            await api.post(`/videos/${videoId}/like`);
        } catch (err) {
            // Revert on error
            setVideos((prev) =>
                prev.map((v) =>
                    v.id === videoId
                        ? { ...v, isLiked: !v.isLiked, likes: v.isLiked ? v.likes - 1 : v.likes + 1 }
                        : v
                )
            );
        }
    }, [api]);

    const handleBookmark = useCallback(async (videoId) => {
        setVideos((prev) =>
            prev.map((v) =>
                v.id === videoId
                    ? { ...v, isBookmarked: !v.isBookmarked, bookmarks: v.isBookmarked ? v.bookmarks - 1 : v.bookmarks + 1 }
                    : v
            )
        );
        try {
            await api.post(`/videos/${videoId}/bookmark`);
        } catch (err) {
            setVideos((prev) =>
                prev.map((v) =>
                    v.id === videoId
                        ? { ...v, isBookmarked: !v.isBookmarked, bookmarks: v.isBookmarked ? v.bookmarks - 1 : v.bookmarks + 1 }
                        : v
                )
            );
        }
    }, [api]);

    const handleOpenComments = useCallback((videoId) => {
        setActiveVideoId(videoId);
        setCommentsVisible(true);
        loadComments(videoId);
    }, []);

    const loadComments = async (videoId) => {
        try {
            const data = await api.get(`/videos/${videoId}/comments`);
            if (data.comments) {
                setComments((prev) => ({ ...prev, [videoId]: data.comments }));
            }
        } catch (err) {
            console.log('Using local comments:', err.message);
        }
    };

    const handleCloseComments = useCallback(() => {
        setCommentsVisible(false);
        setActiveVideoId(null);
    }, []);

    const handleAddComment = useCallback(async (videoId, text) => {
        const newComment = {
            id: 'c_' + Date.now(),
            user: 'أنت',
            avatar: 'https://i.pravatar.cc/50?img=30',
            text,
            likes: 0,
            time: 'الآن',
            isLiked: false,
        };
        setComments((prev) => ({
            ...prev,
            [videoId]: [newComment, ...(prev[videoId] || [])],
        }));
        setVideos((prev) =>
            prev.map((v) =>
                v.id === videoId ? { ...v, comments: v.comments + 1 } : v
            )
        );
        try {
            await api.post(`/videos/${videoId}/comments`, { text });
        } catch (err) {
            console.log('Comment error:', err.message);
        }
    }, [api]);

    const handleLikeComment = useCallback(async (videoId, commentId) => {
        setComments((prev) => ({
            ...prev,
            [videoId]: (prev[videoId] || []).map((c) =>
                c.id === commentId
                    ? { ...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1 }
                    : c
            ),
        }));
        try {
            await api.post(`/videos/comments/${commentId}/like`);
        } catch (err) {
            console.log('Like comment error:', err.message);
        }
    }, [api]);

    const renderItem = useCallback(
        ({ item, index }) => (
            <VideoCard
                video={item}
                isActive={index === currentIndex}
                onLike={handleLike}
                onBookmark={handleBookmark}
                onComment={handleOpenComments}
            />
        ),
        [currentIndex, handleLike, handleBookmark, handleOpenComments]
    );

    const getItemLayout = useCallback(
        (_, index) => ({
            length: SCREEN_HEIGHT,
            offset: SCREEN_HEIGHT * index,
            index,
        }),
        []
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            <FlatList
                ref={flatListRef}
                data={videos}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                pagingEnabled
                showsVerticalScrollIndicator={false}
                snapToInterval={SCREEN_HEIGHT}
                snapToAlignment="start"
                decelerationRate="fast"
                getItemLayout={getItemLayout}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                removeClippedSubviews={Platform.OS !== 'web'}
                maxToRenderPerBatch={2}
                windowSize={3}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FE2C55" />
                }
                onEndReached={onEndReached}
                onEndReachedThreshold={0.5}
                ListFooterComponent={loadingMore ? <ActivityIndicator color="#FE2C55" style={{ padding: 20 }} /> : null}
            />
            {commentsVisible && activeVideoId && (
                <CommentsPanel
                    visible={commentsVisible}
                    comments={comments[activeVideoId] || []}
                    videoId={activeVideoId}
                    onClose={handleCloseComments}
                    onAddComment={handleAddComment}
                    onLikeComment={handleLikeComment}
                    commentCount={videos.find((v) => v.id === activeVideoId)?.comments || 0}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
});

export default VideoFeed;
