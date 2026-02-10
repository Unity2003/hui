import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
    StatusBar,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Fallback dummy conversations when API is unavailable
const FALLBACK_CONVERSATIONS = [
    {
        id: 'local_1',
        user: { id: 'u1', name: 'أحمد', username: 'ahmed_gamer', avatar: 'https://i.pravatar.cc/150?img=11', verified: true, online: true },
        lastMessage: 'هلا! شفت الفيديو الجديد؟ 🔥',
        time: '2د',
        unread: 2,
    },
    {
        id: 'local_2',
        user: { id: 'u2', name: 'سارة', username: 'sara_lifestyle', avatar: 'https://i.pravatar.cc/150?img=5', verified: true, online: false },
        lastMessage: 'شكراً على المتابعة! ❤️',
        time: '15د',
        unread: 0,
    },
    {
        id: 'local_3',
        user: { id: 'u3', name: 'خالد الطباخ', username: 'chef_khalid', avatar: 'https://i.pravatar.cc/150?img=12', verified: false, online: true },
        lastMessage: 'الوصفة جاهزة بأرسلها لك',
        time: '1س',
        unread: 1,
    },
    {
        id: 'local_4',
        user: { id: 'u4', name: 'نورة', username: 'travel_nora', avatar: 'https://i.pravatar.cc/150?img=9', verified: true, online: false },
        lastMessage: 'وين هالمكان بالضبط؟!',
        time: '3س',
        unread: 0,
    },
    {
        id: 'local_5',
        user: { id: 'u5', name: 'عمر الكوميدي', username: 'funny_omar', avatar: 'https://i.pravatar.cc/150?img=15', verified: false, online: false },
        lastMessage: '😂😂😂 مرة حلوة',
        time: '1ي',
        unread: 0,
    },
];

// ─── Chat View ───────────────────────────
const ChatView = ({ conversation, onBack, api }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadMessages();
    }, []);

    const loadMessages = async () => {
        setLoading(true);
        try {
            const data = await api.get(`/messages/${conversation.id}`);
            if (data.messages) {
                setMessages(data.messages);
            }
        } catch (err) {
            console.log('Load messages fallback:', err.message);
            // Fallback to demo messages
            setMessages([
                { id: '1', text: 'هلا وغلا! 👋', sender: 'other', time: '10:30 ص' },
                { id: '2', text: 'هلا! كيفك؟', sender: 'me', time: '10:31 ص' },
                { id: '3', text: 'الحمدلله تمام، شفت فيديوك الجديد مرة حلو 🔥', sender: 'other', time: '10:32 ص' },
                { id: '4', text: 'شكراً يا قلبي! الله يسعدك ❤️', sender: 'me', time: '10:33 ص' },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!newMessage.trim()) return;
        const tempMsg = {
            id: 'temp_' + Date.now(),
            text: newMessage.trim(),
            sender: 'me',
            time: new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }),
        };

        // Optimistic update
        setMessages(prev => [...prev, tempMsg]);
        const msgText = newMessage.trim();
        setNewMessage('');

        try {
            const data = await api.post(`/messages/${conversation.id}`, { text: msgText });
            if (data.message) {
                setMessages(prev => prev.map(m => m.id === tempMsg.id ? data.message : m));
            }
        } catch (err) {
            console.log('Send message locally:', err.message);
            // Message stays in local state even if API fails
        }
    };

    const renderMessage = ({ item }) => (
        <View style={[styles.msgRow, item.sender === 'me' && styles.msgRowMe]}>
            {item.sender !== 'me' && (
                <Image source={{ uri: conversation.user.avatar }} style={styles.msgAvatar} />
            )}
            <View style={[styles.msgBubble, item.sender === 'me' ? styles.msgBubbleMe : styles.msgBubbleOther]}>
                <Text style={[styles.msgText, item.sender === 'me' && styles.msgTextMe]}>{item.text}</Text>
                <Text style={styles.msgTime}>{item.time}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            {/* Chat Header */}
            <View style={styles.chatHeader}>
                <TouchableOpacity onPress={onBack} style={styles.chatBackBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Image source={{ uri: conversation.user.avatar }} style={styles.chatAvatar} />
                <View style={styles.chatHeaderInfo}>
                    <View style={styles.chatNameRow}>
                        <Text style={styles.chatName}>{conversation.user.name}</Text>
                        {conversation.user.verified && (
                            <Ionicons name="checkmark-circle" size={14} color="#20D5EC" style={{ marginLeft: 4 }} />
                        )}
                    </View>
                    <Text style={styles.chatStatus}>
                        {conversation.user.online ? '🟢 متصل الآن' : '⚫ غير متصل'}
                    </Text>
                </View>
                <TouchableOpacity style={styles.chatAction}>
                    <Ionicons name="videocam-outline" size={22} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.chatAction}>
                    <Ionicons name="call-outline" size={20} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Messages */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FE2C55" />
                </View>
            ) : (
                <FlatList
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.id}
                    style={styles.messagesList}
                    contentContainerStyle={styles.messagesContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Input */}
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={styles.chatInputContainer}>
                    <TouchableOpacity style={styles.chatInputAction}>
                        <Ionicons name="camera-outline" size={22} color="#aaa" />
                    </TouchableOpacity>
                    <View style={styles.chatInputWrapper}>
                        <TextInput
                            style={styles.chatInput}
                            placeholder="اكتب رسالة..."
                            placeholderTextColor="#555"
                            value={newMessage}
                            onChangeText={setNewMessage}
                            textAlign="right"
                            multiline
                        />
                    </View>
                    <TouchableOpacity
                        style={[styles.chatSendBtn, newMessage.trim() && styles.chatSendBtnActive]}
                        onPress={handleSend}
                        disabled={!newMessage.trim()}
                    >
                        <Ionicons name="send" size={18} color={newMessage.trim() ? '#FE2C55' : '#555'} />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

// ─── Main Messages Screen ────────────────
const MessagesScreen = () => {
    const { api } = useAuth();
    const [activeChat, setActiveChat] = useState(null);
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadConversations();
    }, []);

    // Also reload when coming back from chat
    useEffect(() => {
        if (!activeChat) loadConversations();
    }, [activeChat]);

    const loadConversations = async () => {
        try {
            const data = await api.get('/messages/conversations');
            if (data.conversations && data.conversations.length > 0) {
                setConversations(data.conversations);
            } else {
                setConversations(FALLBACK_CONVERSATIONS);
            }
        } catch (err) {
            console.log('Conversations fallback:', err.message);
            setConversations(FALLBACK_CONVERSATIONS);
        } finally {
            setLoading(false);
        }
    };

    const startConversation = async (targetUserId) => {
        try {
            const data = await api.post('/messages/conversations', { targetUserId });
            return data.conversationId;
        } catch (err) {
            console.log('Start conversation error:', err.message);
            return null;
        }
    };

    if (activeChat) {
        return <ChatView conversation={activeChat} onBack={() => setActiveChat(null)} api={api} />;
    }

    const renderConversation = ({ item }) => (
        <TouchableOpacity style={styles.convItem} onPress={() => setActiveChat(item)} activeOpacity={0.7}>
            <View style={styles.convAvatarContainer}>
                <Image source={{ uri: item.user.avatar }} style={styles.convAvatar} />
                {item.user.online && <View style={styles.onlineDot} />}
            </View>
            <View style={styles.convContent}>
                <View style={styles.convTop}>
                    <View style={styles.convNameRow}>
                        <Text style={styles.convName}>{item.user.name}</Text>
                        {item.user.verified && (
                            <Ionicons name="checkmark-circle" size={13} color="#20D5EC" style={{ marginLeft: 4 }} />
                        )}
                    </View>
                    <Text style={styles.convTime}>{item.time}</Text>
                </View>
                <View style={styles.convBottom}>
                    <Text style={styles.convMessage} numberOfLines={1}>{item.lastMessage}</Text>
                    {item.unread > 0 && (
                        <View style={styles.unreadBadge}>
                            <Text style={styles.unreadText}>{item.unread}</Text>
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>الرسائل</Text>
                <TouchableOpacity>
                    <Ionicons name="create-outline" size={22} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.searchBar}>
                <Ionicons name="search" size={18} color="#666" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="بحث..."
                    placeholderTextColor="#555"
                    textAlign="right"
                />
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FE2C55" />
                </View>
            ) : (
                <FlatList
                    data={conversations}
                    renderItem={renderConversation}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="chatbubbles-outline" size={48} color="#555" />
                            <Text style={styles.emptyText}>لا يوجد محادثات بعد</Text>
                            <Text style={styles.emptySubtext}>ابدأ محادثة مع أي مستخدم!</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 50, paddingBottom: 12, paddingHorizontal: 16 },
    headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
    searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111', marginHorizontal: 16, marginBottom: 12, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
    searchInput: { flex: 1, color: '#fff', fontSize: 14, marginLeft: 8 },
    listContent: { paddingBottom: 100 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
    emptyText: { color: '#888', fontSize: 16, marginTop: 12 },
    emptySubtext: { color: '#555', fontSize: 13, marginTop: 4 },
    // Conversation List
    convItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: '#1a1a1a' },
    convAvatarContainer: { position: 'relative', marginRight: 14 },
    convAvatar: { width: 52, height: 52, borderRadius: 26 },
    onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: '#4ECDC4', borderWidth: 2, borderColor: '#000' },
    convContent: { flex: 1 },
    convTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    convNameRow: { flexDirection: 'row', alignItems: 'center' },
    convName: { color: '#fff', fontSize: 15, fontWeight: '600' },
    convTime: { color: '#666', fontSize: 12 },
    convBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    convMessage: { color: '#888', fontSize: 14, flex: 1, marginRight: 8 },
    unreadBadge: { backgroundColor: '#FE2C55', borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
    unreadText: { color: '#fff', fontSize: 11, fontWeight: '700' },
    // Chat View
    chatHeader: { flexDirection: 'row', alignItems: 'center', paddingTop: 50, paddingBottom: 12, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: '#1a1a1a' },
    chatBackBtn: { marginRight: 12 },
    chatAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 10 },
    chatHeaderInfo: { flex: 1 },
    chatNameRow: { flexDirection: 'row', alignItems: 'center' },
    chatName: { color: '#fff', fontSize: 15, fontWeight: '600' },
    chatStatus: { color: '#888', fontSize: 11, marginTop: 1 },
    chatAction: { padding: 8, marginLeft: 4 },
    messagesList: { flex: 1 },
    messagesContent: { padding: 16, paddingBottom: 8 },
    msgRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 12 },
    msgRowMe: { flexDirection: 'row-reverse' },
    msgAvatar: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
    msgBubble: { maxWidth: '75%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
    msgBubbleMe: { backgroundColor: '#FE2C55', borderBottomRightRadius: 4, marginLeft: 8 },
    msgBubbleOther: { backgroundColor: '#1a1a1a', borderBottomLeftRadius: 4 },
    msgText: { color: '#fff', fontSize: 15, lineHeight: 22 },
    msgTextMe: { color: '#fff' },
    msgTime: { color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: 4, textAlign: 'right' },
    chatInputContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 0.5, borderTopColor: '#1a1a1a' },
    chatInputAction: { padding: 6 },
    chatInputWrapper: { flex: 1, backgroundColor: '#1a1a1a', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginHorizontal: 8, maxHeight: 100 },
    chatInput: { color: '#fff', fontSize: 15, padding: 0 },
    chatSendBtn: { padding: 6 },
    chatSendBtnActive: {},
});

export default MessagesScreen;
