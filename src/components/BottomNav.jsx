import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const BottomNav = ({ activeTab, onTabChange }) => {
    const tabs = [
        { key: 'home', label: 'الرئيسية', icon: 'home', iconOutline: 'home-outline' },
        { key: 'discover', label: 'اكتشف', icon: 'compass', iconOutline: 'compass-outline' },
        { key: 'create', label: '', icon: 'add', isSpecial: true },
        { key: 'inbox', label: 'الرسائل', icon: 'chatbubble-ellipses', iconOutline: 'chatbubble-ellipses-outline' },
        { key: 'profile', label: 'الملف', icon: 'person', iconOutline: 'person-outline' },
    ];

    return (
        <View style={styles.container}>
            <View style={styles.navBar}>
                {tabs.map((tab) => {
                    if (tab.isSpecial) {
                        return (
                            <TouchableOpacity
                                key={tab.key}
                                style={styles.createBtnContainer}
                                onPress={() => onTabChange(tab.key)}
                                activeOpacity={0.8}
                            >
                                <View style={styles.createBtn}>
                                    <View style={styles.createBtnLeft} />
                                    <View style={styles.createBtnRight} />
                                    <View style={styles.createBtnCenter}>
                                        <Ionicons name="add" size={28} color="#000" />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    }

                    const isActive = activeTab === tab.key;
                    return (
                        <TouchableOpacity
                            key={tab.key}
                            style={styles.tab}
                            onPress={() => onTabChange(tab.key)}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name={isActive ? tab.icon : tab.iconOutline}
                                size={24}
                                color={isActive ? '#fff' : '#888'}
                            />
                            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                                {tab.label}
                            </Text>
                            {tab.key === 'inbox' && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>5</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        backgroundColor: 'rgba(18,18,18,0.95)',
        paddingBottom: 20,
        paddingTop: 8,
        borderTopWidth: 0.3,
        borderTopColor: '#333',
    },
    tab: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 4,
        position: 'relative',
        minWidth: 50,
    },
    tabLabel: {
        color: '#888',
        fontSize: 10,
        marginTop: 2,
        fontWeight: '500',
    },
    tabLabelActive: {
        color: '#fff',
        fontWeight: '700',
    },
    createBtnContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    createBtn: {
        width: 48,
        height: 30,
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    createBtnLeft: {
        position: 'absolute',
        left: 0,
        width: 42,
        height: 30,
        backgroundColor: '#25F4EE',
        borderRadius: 8,
    },
    createBtnRight: {
        position: 'absolute',
        right: 0,
        width: 42,
        height: 30,
        backgroundColor: '#FE2C55',
        borderRadius: 8,
    },
    createBtnCenter: {
        width: 42,
        height: 30,
        backgroundColor: '#fff',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    badge: {
        position: 'absolute',
        top: 0,
        right: 2,
        backgroundColor: '#FE2C55',
        borderRadius: 8,
        minWidth: 16,
        height: 16,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
    },
});

export default BottomNav;
