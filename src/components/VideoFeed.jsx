import React, { useState, useRef, useCallback } from 'react';
import {
    View,
    FlatList,
    Dimensions,
    StyleSheet,
    StatusBar,
    Platform,
} from 'react-native';
import VideoCard from './VideoCard';
import CommentsPanel from './CommentsPanel';
import { VIDEOS, COMMENTS_DATA } from '../data';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const VideoFeed = () => {
    const [videos, setVideos] = useState(VIDEOS);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [commentsVisible, setCommentsVisible] = useState(false);
    const [activeVideoId, setActiveVideoId] = useState(null);
    const [comments, setComments] = useState(COMMENTS_DATA);
    const flatListRef = useRef(null);

    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
        if (viewableItems.length > 0) {
            setCurrentIndex(viewableItems[0].index);
        }
    }, []);

    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 50,
    }).current;

    const handleLike = useCallback((videoId) => {
        setVideos((prev) =>
            prev.map((v) =>
                v.id === videoId
                    ? {
                        ...v,
                        isLiked: !v.isLiked,
                        likes: v.isLiked ? v.likes - 1 : v.likes + 1,
                    }
                    : v
            )
        );
    }, []);

    const handleBookmark = useCallback((videoId) => {
        setVideos((prev) =>
            prev.map((v) =>
                v.id === videoId
                    ? {
                        ...v,
                        isBookmarked: !v.isBookmarked,
                        bookmarks: v.isBookmarked ? v.bookmarks - 1 : v.bookmarks + 1,
                    }
                    : v
            )
        );
    }, []);

    const handleOpenComments = useCallback((videoId) => {
        setActiveVideoId(videoId);
        setCommentsVisible(true);
    }, []);

    const handleCloseComments = useCallback(() => {
        setCommentsVisible(false);
        setActiveVideoId(null);
    }, []);

    const handleAddComment = useCallback((videoId, text) => {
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
    }, []);

    const handleLikeComment = useCallback((videoId, commentId) => {
        setComments((prev) => ({
            ...prev,
            [videoId]: (prev[videoId] || []).map((c) =>
                c.id === commentId
                    ? { ...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1 }
                    : c
            ),
        }));
    }, []);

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
