import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!username.trim() || !password.trim()) {
            Alert.alert('تنبيه', 'يرجى إدخال اسم المستخدم وكلمة المرور');
            return;
        }
        setLoading(true);
        try {
            await login(username.trim(), password);
        } catch (err) {
            Alert.alert('خطأ', err.message || 'فشل تسجيل الدخول');
        } finally {
            setLoading(false);
        }
    };

    const fillDemo = (user) => {
        setUsername(user);
        setPassword('demo123');
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#1a0a2e', '#16213e', '#0f3460']}
                style={styles.gradient}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <View style={styles.logoIcon}>
                            <Ionicons name="musical-notes" size={40} color="#fff" />
                        </View>
                        <Text style={styles.logoText}>TikTok Clone</Text>
                        <Text style={styles.logoSubtext}>سجّل دخول وابدأ المشاركة</Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <View style={styles.inputContainer}>
                            <Ionicons name="person-outline" size={20} color="#aaa" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="اسم المستخدم"
                                placeholderTextColor="#666"
                                value={username}
                                onChangeText={setUsername}
                                autoCapitalize="none"
                                textAlign="right"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed-outline" size={20} color="#aaa" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="كلمة المرور"
                                placeholderTextColor="#666"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                textAlign="right"
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={20}
                                    color="#aaa"
                                />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
                            onPress={handleLogin}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={['#FE2C55', '#ff6b81']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.loginBtnGradient}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.loginBtnText}>تسجيل الدخول</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.registerLink}
                            onPress={() => navigation.navigate('Register')}
                        >
                            <Text style={styles.registerLinkText}>
                                ما عندك حساب؟{' '}
                                <Text style={styles.registerLinkBold}>سجّل الآن</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Demo Accounts */}
                    <View style={styles.demoSection}>
                        <Text style={styles.demoTitle}>حسابات تجريبية</Text>
                        <View style={styles.demoRow}>
                            {['ahmed_gamer', 'sara_lifestyle', 'chef_khalid'].map((u) => (
                                <TouchableOpacity
                                    key={u}
                                    style={styles.demoChip}
                                    onPress={() => fillDemo(u)}
                                >
                                    <Text style={styles.demoChipText}>@{u.split('_')[0]}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    gradient: { flex: 1 },
    keyboardView: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 },
    logoContainer: { alignItems: 'center', marginBottom: 40 },
    logoIcon: {
        width: 80,
        height: 80,
        borderRadius: 20,
        backgroundColor: '#FE2C55',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#FE2C55',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 10,
    },
    logoText: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: 1 },
    logoSubtext: { fontSize: 14, color: '#aaa', marginTop: 8 },
    form: { marginBottom: 30 },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    inputIcon: { marginRight: 12 },
    input: { flex: 1, color: '#fff', fontSize: 16 },
    loginBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 8 },
    loginBtnDisabled: { opacity: 0.7 },
    loginBtnGradient: { paddingVertical: 16, alignItems: 'center' },
    loginBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
    registerLink: { alignItems: 'center', marginTop: 20 },
    registerLinkText: { color: '#aaa', fontSize: 14 },
    registerLinkBold: { color: '#FE2C55', fontWeight: '700' },
    demoSection: { alignItems: 'center' },
    demoTitle: { color: '#666', fontSize: 12, marginBottom: 10 },
    demoRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
    demoChip: {
        backgroundColor: 'rgba(254,44,85,0.15)',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginHorizontal: 4,
        marginVertical: 4,
        borderWidth: 1,
        borderColor: 'rgba(254,44,85,0.3)',
    },
    demoChipText: { color: '#FE2C55', fontSize: 12, fontWeight: '600' },
});

export default LoginScreen;
