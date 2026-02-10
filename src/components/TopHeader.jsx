import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TopHeader = () => {
    const [activeTab, setActiveTab] = useState('forYou');

    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.sideBtn}>
                <Ionicons name="tv-outline" size={22} color="#fff" />
            </TouchableOpacity>

            <View style={styles.centerTabs}>
                <TouchableOpacity
                    onPress={() => setActiveTab('following')}
                    style={styles.tab}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'following' && styles.tabTextActive,
                        ]}
                    >
                        المتابَعون
                    </Text>
                    {activeTab === 'following' && <View style={styles.indicator} />}
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setActiveTab('forYou')}
                    style={styles.tab}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'forYou' && styles.tabTextActive,
                        ]}
                    >
                        لك
                    </Text>
                    {activeTab === 'forYou' && <View style={styles.indicator} />}
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.sideBtn}>
                <Ionicons name="search-outline" size={22} color="#fff" />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 10,
    },
    sideBtn: {
        width: 30,
        alignItems: 'center',
    },
    centerTabs: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
    },
    tab: {
        alignItems: 'center',
    },
    tabText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 17,
        fontWeight: '600',
    },
    tabTextActive: {
        color: '#fff',
        fontWeight: '800',
    },
    indicator: {
        width: 28,
        height: 3,
        backgroundColor: '#fff',
        borderRadius: 1.5,
        marginTop: 4,
    },
});

export default TopHeader;
