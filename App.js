import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/context/AuthContext';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import DiscoverScreen from './src/screens/DiscoverScreen';
import UploadScreen from './src/screens/UploadScreen';
import InboxScreen from './src/screens/InboxScreen';
import MessagesScreen from './src/screens/MessagesScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const DarkTheme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        background: '#000',
        card: '#000',
        text: '#fff',
        border: '#1a1a1a',
    },
};

const UploadButton = ({ onPress }) => (
    <TouchableOpacity style={styles.uploadBtn} onPress={onPress} activeOpacity={0.8}>
        <View style={styles.uploadBtnInner}>
            <View style={styles.uploadBtnLeft} />
            <View style={styles.uploadBtnCenter}>
                <Ionicons name="add" size={22} color="#000" />
            </View>
            <View style={styles.uploadBtnRight} />
        </View>
    </TouchableOpacity>
);

// Inbox Stack with Notifications + Messages
function InboxStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="InboxMain" component={InboxScreen} />
            <Stack.Screen name="Messages" component={MessagesScreen} />
        </Stack.Navigator>
    );
}

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#000',
                    borderTopColor: '#1a1a1a',
                    borderTopWidth: 0.5,
                    height: Platform.OS === 'ios' ? 85 : 65,
                    paddingBottom: Platform.OS === 'ios' ? 25 : 10,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: '#fff',
                tabBarInactiveTintColor: '#888',
                tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
                tabBarIcon: ({ color, size, focused }) => {
                    let iconName;
                    if (route.name === 'HomeTab') iconName = focused ? 'home' : 'home-outline';
                    else if (route.name === 'Discover') iconName = focused ? 'search' : 'search-outline';
                    else if (route.name === 'Upload') iconName = 'add';
                    else if (route.name === 'Inbox') iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
                    else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="HomeTab" component={HomeScreen} options={{ tabBarLabel: 'الرئيسية' }} />
            <Tab.Screen name="Discover" component={DiscoverScreen} options={{ tabBarLabel: 'اكتشف' }} />
            <Tab.Screen
                name="Upload"
                component={UploadScreen}
                options={{
                    tabBarLabel: '',
                    tabBarButton: (props) => <UploadButton {...props} />,
                }}
            />
            <Tab.Screen
                name="Inbox"
                component={InboxStack}
                options={{ tabBarLabel: 'الصندوق', tabBarBadge: 3 }}
            />
            <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'الملف' }} />
        </Tab.Navigator>
    );
}

function AuthStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
    );
}

function AppNavigator() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <Ionicons name="musical-notes" size={48} color="#FE2C55" />
            </View>
        );
    }

    return (
        <NavigationContainer theme={DarkTheme}>
            {user ? <MainTabs /> : <AuthStack />}
        </NavigationContainer>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <AppNavigator />
        </AuthProvider>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
    uploadBtn: {
        top: -10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    uploadBtnInner: {
        flexDirection: 'row',
        borderRadius: 10,
        overflow: 'hidden',
        height: 30,
        width: 48,
    },
    uploadBtnLeft: {
        backgroundColor: '#25F4EE',
        width: 20,
        borderRadius: 6,
        marginRight: -6,
    },
    uploadBtnCenter: {
        backgroundColor: '#fff',
        width: 30,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
        borderRadius: 6,
    },
    uploadBtnRight: {
        backgroundColor: '#FE2C55',
        width: 20,
        borderRadius: 6,
        marginLeft: -6,
    },
});
