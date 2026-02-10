import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import VideoFeed from './src/components/VideoFeed';
import TopHeader from './src/components/TopHeader';
import BottomNav from './src/components/BottomNav';

export default function App() {
    const [activeTab, setActiveTab] = useState('home');

    return (
        <View style={styles.container}>
            <StatusBar style="light" translucent />
            <TopHeader />
            <VideoFeed />
            <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
});
