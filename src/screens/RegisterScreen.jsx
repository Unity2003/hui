import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    StatusBar,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const RegisterScreen = ({ navigation }) => {
    const { register } = useAuth();
    const [username, setUsername] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!username.trim() || !displayName.trim() || !password.trim()) {
            Alert.alert('تنبيه', 'يرجى ملء جميع الحقول');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('تنبيه', 'كلمات المرور غير متطابقة');
            return;
        }
        if (password.length < 6) {
            Alert.alert('تنبيه', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            return;
        }
        setLoading(true);
        try {
            await register(username.trim(), displayName.trim(), password);
        } catch (err) {
            Alert.alert('خطأ', err.message || 'فشل إنشاء الحساب');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#1a0a2e', '#16213e', '#0f3460']}
                style={styles.gradient}
            >
                <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={styles.keyboardView}
                    >
                        {/* Header */}
                        <View style={styles.headerContainer}>
                            <View style={styles.logoIcon}>
                                <Ionicons name="person-add" size={36} color="#fff" />
                            </View>
                            <Text style={styles.headerTitle}>إنشاء حساب جديد</Text>
                            <Text style={styles.headerSubtitle}>انضم للمجتمع وابدأ بمشاركة فيديوهاتك</Text>
                        </View>

                        {/* Form */}
                        <View style={styles.form}>
                            <View style={styles.inputContainer}>
                                <Ionicons name="at-outline" size={20} color="#aaa" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="اسم المستخدم (بالإنجليزي)"
                                    placeholderTextColor="#666"
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                    textAlign="right"
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Ionicons name="person-outline" size={20} color="#aaa" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="الاسم الظاهر"
                                    placeholderTextColor="#666"
                                    value={displayName}
                                    onChangeText={setDisplayName}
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

                            <View style={styles.inputContainer}>
                                <Ionicons name="shield-checkmark-outline" size={20} color="#aaa" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="تأكيد كلمة المرور"
                                    placeholderTextColor="#666"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showPassword}
                                    textAlign="right"
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.registerBtn, loading && styles.registerBtnDisabled]}
                                onPress={handleRegister}
                                disabled={loading}
                                activeOpacity={0.8}
                            >
                                <LinearGradient
                                    colors={['#FE2C55', '#ff6b81']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.registerBtnGradient}
                                >
                                    {loading ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <Text style={styles.registerBtnText}>إنشاء الحساب</Text>
                                    )}
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.loginLink}
                                onPress={() => navigation.goBack()}
                            >
                                <Text style={styles.loginLinkText}>
                                    عندك حساب؟{' '}
                                    <Text style={styles.loginLinkBold}>سجّل دخول</Text>
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </KeyboardAvoidingView>
                </ScrollView>
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    gradient: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: 'center' },
    keyboardView: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 },
    headerContainer: { alignItems: 'center', marginBottom: 36 },
    logoIcon: {
        width: 80,
        height: 80,
        borderRadius: 20,
        backgroundColor: '#25D366',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#25D366',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 10,
    },
    headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
    headerSubtitle: { fontSize: 13, color: '#aaa', marginTop: 8 },
    form: {},
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    inputIcon: { marginRight: 12 },
    input: { flex: 1, color: '#fff', fontSize: 15 },
    registerBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 8 },
    registerBtnDisabled: { opacity: 0.7 },
    registerBtnGradient: { paddingVertical: 16, alignItems: 'center' },
    registerBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
    loginLink: { alignItems: 'center', marginTop: 20 },
    loginLinkText: { color: '#aaa', fontSize: 14 },
    loginLinkBold: { color: '#FE2C55', fontWeight: '700' },
});

export default RegisterScreen;
