import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import VideoFeed from '../components/VideoFeed';
import TopHeader from '../components/TopHeader';

const HomeScreen = () => {
    return (
        <View style={styles.container}>
            <StatusBar style="light" translucent />
            <TopHeader />
            <VideoFeed />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
});

export default HomeScreen;
