import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Image,
    Animated,
    ActivityIndicator,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons, FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { formatCount } from '../data';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const VideoCard = ({ video, isActive, onLike, onBookmark, onComment }) => {
    const videoRef = useRef(null);
    const [isPaused, setIsPaused] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const heartScale = useRef(new Animated.Value(0)).current;
    const heartOpacity = useRef(new Animated.Value(0)).current;
    const pauseOpacity = useRef(new Animated.Value(0)).current;
    const lastTap = useRef(0);
    const musicScroll = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (videoRef.current) {
            if (isActive && !isPaused) {
                videoRef.current.playAsync();
            } else {
                videoRef.current.pauseAsync();
            }
        }
    }, [isActive, isPaused]);

    // Music scroll animation
    useEffect(() => {
        if (isActive) {
            const animation = Animated.loop(
                Animated.timing(musicScroll, {
                    toValue: -200,
                    duration: 8000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        }
    }, [isActive]);

    const showHeartAnimation = useCallback(() => {
        heartScale.setValue(0);
        heartOpacity.setValue(1);
        Animated.sequence([
            Animated.spring(heartScale, {
                toValue: 1,
                friction: 3,
                tension: 100,
                useNativeDriver: true,
            }),
            Animated.timing(heartOpacity, {
                toValue: 0,
                duration: 400,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleDoubleTap = useCallback(() => {
        const now = Date.now();
        if (now - lastTap.current < 300) {
            if (!video.isLiked) {
                onLike(video.id);
            }
            showHeartAnimation();
        } else {
            // Single tap: toggle pause
            setIsPaused((prev) => {
                const newPaused = !prev;
                // Show pause icon briefly
                pauseOpacity.setValue(1);
                Animated.timing(pauseOpacity, {
                    toValue: 0,
                    duration: 800,
                    delay: 300,
                    useNativeDriver: true,
                }).start();
                return newPaused;
            });
        }
        lastTap.current = now;
    }, [video.id, video.isLiked, onLike, showHeartAnimation]);

    const discAnimation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isActive && !isPaused) {
            const spin = Animated.loop(
                Animated.timing(discAnimation, {
                    toValue: 1,
                    duration: 3000,
                    useNativeDriver: true,
                })
            );
            spin.start();
            return () => spin.stop();
        }
    }, [isActive, isPaused]);

    const spin = discAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <View style={styles.container}>
            <TouchableWithoutFeedback onPress={handleDoubleTap}>
                <View style={styles.videoWrapper}>
                    <Video
                        ref={videoRef}
                        source={{ uri: video.uri }}
                        style={styles.video}
                        resizeMode={ResizeMode.COVER}
                        isLooping
                        shouldPlay={isActive && !isPaused}
                        isMuted={false}
                        onLoadStart={() => setIsLoading(true)}
                        onLoad={() => setIsLoading(false)}
                    />

                    {isLoading && (
                        <View style={styles.loadingOverlay}>
                            <ActivityIndicator size="large" color="#FE2C55" />
                        </View>
                    )}

                    {/* Double tap heart */}
                    <Animated.View
                        style={[
                            styles.heartCenter,
                            {
                                transform: [{ scale: heartScale }],
                                opacity: heartOpacity,
                            },
                        ]}
                    >
                        <Ionicons name="heart" size={100} color="#FE2C55" />
                    </Animated.View>

                    {/* Pause icon */}
                    <Animated.View style={[styles.pauseIcon, { opacity: pauseOpacity }]}>
                        <Ionicons
                            name={isPaused ? 'pause' : 'play'}
                            size={60}
                            color="rgba(255,255,255,0.7)"
                        />
                    </Animated.View>

                    {/* Bottom gradient */}
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.8)']}
                        style={styles.bottomGradient}
                    />

                    {/* Video info */}
                    <View style={styles.bottomSection}>
                        <View style={styles.bottomLeft}>
                            <View style={styles.userRow}>
                                <Text style={styles.username}>@{video.user.username}</Text>
                                {video.user.verified && (
                                    <View style={styles.verifiedBadge}>
                                        <Ionicons name="checkmark-circle" size={14} color="#20D5EC" />
                                    </View>
                                )}
                            </View>
                            <Text style={styles.description} numberOfLines={2}>
                                {video.description}
                            </Text>
                            <View style={styles.musicRow}>
                                <Ionicons name="musical-notes" size={14} color="#fff" />
                                <View style={styles.musicTextContainer}>
                                    <Animated.Text
                                        style={[
                                            styles.musicText,
                                            { transform: [{ translateX: musicScroll }] },
                                        ]}
                                    >
                                        {video.music}    {video.music}
                                    </Animated.Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Right sidebar actions */}
                    <View style={styles.rightSidebar}>
                        {/* Avatar */}
                        <View style={styles.avatarContainer}>
                            <Image source={{ uri: video.user.avatar }} style={styles.avatar} />
                            <View style={styles.followBadge}>
                                <Ionicons name="add" size={12} color="#fff" />
                            </View>
                        </View>

                        {/* Like */}
                        <TouchableOpacity
                            style={styles.actionBtn}
                            onPress={() => onLike(video.id)}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name={video.isLiked ? 'heart' : 'heart-outline'}
                                size={33}
                                color={video.isLiked ? '#FE2C55' : '#fff'}
                            />
                            <Text style={styles.actionText}>{formatCount(video.likes)}</Text>
                        </TouchableOpacity>

                        {/* Comment */}
                        <TouchableOpacity
                            style={styles.actionBtn}
                            onPress={() => onComment(video.id)}
                            activeOpacity={0.7}
                        >
                            <FontAwesome name="commenting" size={30} color="#fff" />
                            <Text style={styles.actionText}>{formatCount(video.comments)}</Text>
                        </TouchableOpacity>

                        {/* Bookmark */}
                        <TouchableOpacity
                            style={styles.actionBtn}
                            onPress={() => onBookmark(video.id)}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name={video.isBookmarked ? 'bookmark' : 'bookmark-outline'}
                                size={30}
                                color={video.isBookmarked ? '#FACD00' : '#fff'}
                            />
                            <Text style={styles.actionText}>{formatCount(video.bookmarks)}</Text>
                        </TouchableOpacity>

                        {/* Share */}
                        <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
                            <Ionicons name="arrow-redo" size={30} color="#fff" />
                            <Text style={styles.actionText}>{formatCount(video.shares)}</Text>
                        </TouchableOpacity>

                        {/* Music disc */}
                        <Animated.View style={[styles.musicDisc, { transform: [{ rotate: spin }] }]}>
                            <Image
                                source={{ uri: video.user.avatar }}
                                style={styles.musicDiscImage}
                            />
                        </Animated.View>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
        backgroundColor: '#000',
    },
    videoWrapper: {
        flex: 1,
    },
    video: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    heartCenter: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -50,
        marginTop: -50,
        zIndex: 10,
    },
    pauseIcon: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -30,
        marginTop: -30,
        zIndex: 10,
    },
    bottomGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 250,
    },
    bottomSection: {
        position: 'absolute',
        bottom: 80,
        left: 0,
        right: 80,
        paddingHorizontal: 16,
    },
    bottomLeft: {
        flex: 1,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    username: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    verifiedBadge: {
        marginLeft: 6,
    },
    description: {
        color: '#fff',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 8,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    musicRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    musicTextContainer: {
        marginLeft: 8,
        overflow: 'hidden',
        width: 180,
    },
    musicText: {
        color: '#fff',
        fontSize: 13,
        width: 400,
    },
    rightSidebar: {
        position: 'absolute',
        right: 8,
        bottom: 100,
        alignItems: 'center',
    },
    avatarContainer: {
        marginBottom: 20,
        alignItems: 'center',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 2,
        borderColor: '#fff',
    },
    followBadge: {
        position: 'absolute',
        bottom: -8,
        backgroundColor: '#FE2C55',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionBtn: {
        alignItems: 'center',
        marginBottom: 16,
    },
    actionText: {
        color: '#fff',
        fontSize: 12,
        marginTop: 2,
        fontWeight: '600',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    musicDisc: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        borderWidth: 8,
        borderColor: '#333',
        overflow: 'hidden',
        marginTop: 8,
    },
    musicDiscImage: {
        width: '100%',
        height: '100%',
    },
});

export default React.memo(VideoCard);
