import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NOTIFICATIONS = [
    { id: '1', type: 'like', user: 'محمد', avatar: 'https://i.pravatar.cc/50?img=3', text: 'أعجب بفيديوك', time: '2س', read: false },
    { id: '2', type: 'follow', user: 'فاطمة', avatar: 'https://i.pravatar.cc/50?img=4', text: 'بدأت متابعتك', time: '3س', read: false },
    { id: '3', type: 'comment', user: 'عبدالله', avatar: 'https://i.pravatar.cc/50?img=6', text: 'علق على فيديوك: "ياخي أسطوري 🔥"', time: '5س', read: true },
    { id: '4', type: 'like', user: 'ريم', avatar: 'https://i.pravatar.cc/50?img=7', text: 'أعجبت بتعليقك', time: '1ي', read: true },
    { id: '5', type: 'follow', user: 'يوسف', avatar: 'https://i.pravatar.cc/50?img=8', text: 'بدأ متابعتك', time: '1ي', read: true },
    { id: '6', type: 'comment', user: 'لمى', avatar: 'https://i.pravatar.cc/50?img=10', text: 'علقت على فيديوك: "كيف سويتها؟"', time: '2ي', read: true },
    { id: '7', type: 'like', user: 'أمل', avatar: 'https://i.pravatar.cc/50?img=13', text: 'و 15 آخرين أعجبوا بفيديوك', time: '3ي', read: true },
    { id: '8', type: 'mention', user: 'سلطان', avatar: 'https://i.pravatar.cc/50?img=16', text: 'ذكرك في تعليق', time: '4ي', read: true },
];

const getNotificationIcon = (type) => {
    switch (type) {
        case 'like': return { name: 'heart', color: '#FE2C55' };
        case 'follow': return { name: 'person-add', color: '#4ECDC4' };
        case 'comment': return { name: 'chatbubble', color: '#45B7D1' };
        case 'mention': return { name: 'at', color: '#DDA0DD' };
        default: return { name: 'notifications', color: '#fff' };
    }
};

const InboxScreen = ({ navigation }) => {
    const renderNotification = ({ item }) => {
        const icon = getNotificationIcon(item.type);
        return (
            <TouchableOpacity style={[styles.notifItem, !item.read && styles.notifUnread]}>
                <View style={styles.notifLeft}>
                    <Image source={{ uri: item.avatar }} style={styles.notifAvatar} />
                    <View style={[styles.notifIconBadge, { backgroundColor: icon.color + '30' }]}>
                        <Ionicons name={icon.name} size={10} color={icon.color} />
                    </View>
                </View>
                <View style={styles.notifContent}>
                    <Text style={styles.notifText}>
                        <Text style={styles.notifUser}>{item.user}</Text> {item.text}
                    </Text>
                    <Text style={styles.notifTime}>{item.time}</Text>
                </View>
                {!item.read && <View style={styles.unreadDot} />}
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>الصندوق</Text>
                <TouchableOpacity
                    style={styles.dmButton}
                    onPress={() => navigation.navigate('Messages')}
                >
                    <Ionicons name="paper-plane-outline" size={20} color="#fff" />
                    <View style={styles.dmBadge}><Text style={styles.dmBadgeText}>3</Text></View>
                </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={styles.tabsRow}>
                <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                    <Text style={[styles.tabText, styles.activeTabText]}>الكل</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tab}>
                    <Text style={styles.tabText}>إعجابات</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tab}>
                    <Text style={styles.tabText}>تعليقات</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tab}>
                    <Text style={styles.tabText}>متابعات</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={NOTIFICATIONS}
                renderItem={renderNotification}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 50, paddingBottom: 12, paddingHorizontal: 16 },
    headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
    dmButton: { position: 'relative', padding: 8 },
    dmBadge: { position: 'absolute', top: 2, right: 2, backgroundColor: '#FE2C55', borderRadius: 8, minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
    dmBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
    tabsRow: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 8 },
    tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, backgroundColor: '#111' },
    activeTab: { backgroundColor: '#FE2C55' },
    tabText: { color: '#888', fontSize: 13, fontWeight: '600' },
    activeTabText: { color: '#fff' },
    listContent: { paddingBottom: 100 },
    notifItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: '#1a1a1a' },
    notifUnread: { backgroundColor: 'rgba(254,44,85,0.05)' },
    notifLeft: { position: 'relative', marginRight: 14 },
    notifAvatar: { width: 46, height: 46, borderRadius: 23 },
    notifIconBadge: { position: 'absolute', bottom: -2, right: -2, width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#000' },
    notifContent: { flex: 1 },
    notifText: { color: '#ccc', fontSize: 14, lineHeight: 20 },
    notifUser: { color: '#fff', fontWeight: '700' },
    notifTime: { color: '#555', fontSize: 12, marginTop: 4 },
    unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FE2C55' },
});

export default InboxScreen;
