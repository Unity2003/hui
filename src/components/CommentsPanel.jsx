import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    TextInput,
    Image,
    Dimensions,
    Animated,
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCount } from '../data';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const PANEL_HEIGHT = SCREEN_HEIGHT * 0.65;

const CommentsPanel = ({
    visible,
    comments,
    videoId,
    onClose,
    onAddComment,
    onLikeComment,
    commentCount,
}) => {
    const [newComment, setNewComment] = useState('');
    const slideAnim = useRef(new Animated.Value(PANEL_HEIGHT)).current;
    const backdropOpacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    friction: 8,
                    tension: 65,
                    useNativeDriver: true,
                }),
                Animated.timing(backdropOpacity, {
                    toValue: 1,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const handleClose = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: PANEL_HEIGHT,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(backdropOpacity, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start(() => onClose());
    };

    const handleSend = () => {
        if (newComment.trim()) {
            onAddComment(videoId, newComment.trim());
            setNewComment('');
        }
    };

    const renderComment = ({ item }) => (
        <View style={styles.commentItem}>
            <Image source={{ uri: item.avatar }} style={styles.commentAvatar} />
            <View style={styles.commentContent}>
                <Text style={styles.commentUser}>{item.user}</Text>
                <Text style={styles.commentText}>{item.text}</Text>
                <View style={styles.commentMeta}>
                    <Text style={styles.commentTime}>{item.time}</Text>
                    <TouchableOpacity style={styles.replyBtn}>
                        <Text style={styles.replyText}>رد</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <TouchableOpacity
                style={styles.commentLikeBtn}
                onPress={() => onLikeComment(videoId, item.id)}
            >
                <Ionicons
                    name={item.isLiked ? 'heart' : 'heart-outline'}
                    size={16}
                    color={item.isLiked ? '#FE2C55' : '#888'}
                />
                <Text style={[styles.commentLikeCount, item.isLiked && { color: '#FE2C55' }]}>
                    {formatCount(item.likes)}
                </Text>
            </TouchableOpacity>
        </View>
    );

    if (!visible) return null;

    return (
        <View style={StyleSheet.absoluteFill}>
            <TouchableWithoutFeedback onPress={handleClose}>
                <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
            </TouchableWithoutFeedback>

            <Animated.View
                style={[
                    styles.panel,
                    { transform: [{ translateY: slideAnim }] },
                ]}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.panelInner}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.dragHandle} />
                        <Text style={styles.headerTitle}>{formatCount(commentCount)} تعليق</Text>
                        <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Comments list */}
                    <FlatList
                        data={comments}
                        renderItem={renderComment}
                        keyExtractor={(item) => item.id}
                        style={styles.commentsList}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 16 }}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Ionicons name="chatbubble-outline" size={48} color="#555" />
                                <Text style={styles.emptyText}>لا يوجد تعليقات بعد</Text>
                                <Text style={styles.emptySubtext}>كن أول من يعلق!</Text>
                            </View>
                        }
                    />

                    {/* Input */}
                    <View style={styles.inputContainer}>
                        <Image
                            source={{ uri: 'https://i.pravatar.cc/50?img=30' }}
                            style={styles.inputAvatar}
                        />
                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={styles.input}
                                placeholder="أضف تعليقاً..."
                                placeholderTextColor="#666"
                                value={newComment}
                                onChangeText={setNewComment}
                                multiline
                                maxLength={300}
                                textAlign="right"
                            />
                        </View>
                        <TouchableOpacity
                            style={[styles.sendBtn, !newComment.trim() && styles.sendBtnDisabled]}
                            onPress={handleSend}
                            disabled={!newComment.trim()}
                        >
                            <Ionicons
                                name="send"
                                size={20}
                                color={newComment.trim() ? '#FE2C55' : '#555'}
                            />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    panel: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: PANEL_HEIGHT,
        backgroundColor: '#1a1a1a',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        overflow: 'hidden',
    },
    panelInner: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: '#333',
    },
    dragHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#555',
        borderRadius: 2,
        marginBottom: 8,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
    closeBtn: {
        position: 'absolute',
        right: 16,
        top: 18,
    },
    commentsList: {
        flex: 1,
        paddingHorizontal: 16,
    },
    commentItem: {
        flexDirection: 'row',
        paddingVertical: 12,
    },
    commentAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: 12,
    },
    commentContent: {
        flex: 1,
    },
    commentUser: {
        color: '#888',
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 2,
    },
    commentText: {
        color: '#fff',
        fontSize: 14,
        lineHeight: 20,
        textAlign: 'right',
    },
    commentMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
    },
    commentTime: {
        color: '#666',
        fontSize: 12,
    },
    replyBtn: {
        marginLeft: 16,
    },
    replyText: {
        color: '#666',
        fontSize: 12,
        fontWeight: '600',
    },
    commentLikeBtn: {
        alignItems: 'center',
        paddingLeft: 12,
        paddingTop: 8,
    },
    commentLikeCount: {
        color: '#888',
        fontSize: 11,
        marginTop: 2,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyText: {
        color: '#888',
        fontSize: 16,
        marginTop: 12,
    },
    emptySubtext: {
        color: '#555',
        fontSize: 13,
        marginTop: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderTopWidth: 0.5,
        borderTopColor: '#333',
        backgroundColor: '#1a1a1a',
    },
    inputAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 10,
    },
    inputWrapper: {
        flex: 1,
        backgroundColor: '#2a2a2a',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 8,
        maxHeight: 80,
    },
    input: {
        color: '#fff',
        fontSize: 14,
        padding: 0,
    },
    sendBtn: {
        marginLeft: 10,
        padding: 6,
    },
    sendBtnDisabled: {
        opacity: 0.5,
    },
});

export default CommentsPanel;
