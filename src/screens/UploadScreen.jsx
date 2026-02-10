import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
    StatusBar,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';

const UploadScreen = ({ navigation }) => {
    const { api } = useAuth();
    const [videoUri, setVideoUri] = useState(null);
    const [thumbnail, setThumbnail] = useState(null);
    const [description, setDescription] = useState('');
    const [music, setMusic] = useState('');
    const [uploading, setUploading] = useState(false);

    const pickVideo = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('تنبيه', 'نحتاج الوصول للمكتبة لاختيار فيديو');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['videos'],
            allowsEditing: true,
            quality: 0.8,
            videoMaxDuration: 60,
        });

        if (!result.canceled && result.assets[0]) {
            setVideoUri(result.assets[0].uri);
            setThumbnail(result.assets[0].uri);
        }
    };

    const recordVideo = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('تنبيه', 'نحتاج الوصول للكاميرا لتصوير فيديو');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['videos'],
            allowsEditing: true,
            quality: 0.8,
            videoMaxDuration: 60,
        });

        if (!result.canceled && result.assets[0]) {
            setVideoUri(result.assets[0].uri);
            setThumbnail(result.assets[0].uri);
        }
    };

    const handleUpload = async () => {
        if (!videoUri) {
            Alert.alert('تنبيه', 'اختر فيديو أولاً');
            return;
        }
        if (!description.trim()) {
            Alert.alert('تنبيه', 'أضف وصف للفيديو');
            return;
        }

        setUploading(true);
        try {
            await api.uploadVideo(videoUri, description, music || '♫ Original Sound');
            Alert.alert('نجاح! 🎉', 'تم رفع الفيديو بنجاح', [
                {
                    text: 'تمام', onPress: () => {
                        setVideoUri(null);
                        setDescription('');
                        setMusic('');
                        navigation.navigate('HomeTab');
                    }
                },
            ]);
        } catch (err) {
            Alert.alert('خطأ', err.message || 'فشل رفع الفيديو');
        } finally {
            setUploading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="close" size={28} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>نشر فيديو</Text>
                <View style={{ width: 28 }} />
            </View>

            {/* Video Selection */}
            {!videoUri ? (
                <View style={styles.pickerSection}>
                    <View style={styles.pickerContainer}>
                        <TouchableOpacity style={styles.pickerBtn} onPress={recordVideo} activeOpacity={0.8}>
                            <LinearGradient colors={['#FE2C55', '#ff6b81']} style={styles.pickerGradient}>
                                <Ionicons name="videocam" size={40} color="#fff" />
                                <Text style={styles.pickerText}>تصوير فيديو</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.pickerBtn} onPress={pickVideo} activeOpacity={0.8}>
                            <LinearGradient colors={['#4ECDC4', '#45B7D1']} style={styles.pickerGradient}>
                                <Ionicons name="images" size={40} color="#fff" />
                                <Text style={styles.pickerText}>اختر من المكتبة</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.hintText}>مدة الفيديو: حتى 60 ثانية</Text>
                </View>
            ) : (
                <View style={styles.editSection}>
                    {/* Preview */}
                    <View style={styles.previewContainer}>
                        <View style={styles.previewBox}>
                            <Ionicons name="videocam" size={48} color="#FE2C55" />
                            <Text style={styles.previewText}>فيديو جاهز للنشر ✓</Text>
                        </View>
                        <TouchableOpacity style={styles.changeBtn} onPress={pickVideo}>
                            <Text style={styles.changeBtnText}>تغيير الفيديو</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Description */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>الوصف *</Text>
                        <TextInput
                            style={styles.descInput}
                            placeholder="اكتب وصف للفيديو... استخدم #هاشتاقات"
                            placeholderTextColor="#555"
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            maxLength={300}
                            textAlign="right"
                        />
                        <Text style={styles.charCount}>{description.length}/300</Text>
                    </View>

                    {/* Music */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>الموسيقى (اختياري)</Text>
                        <View style={styles.musicInput}>
                            <Ionicons name="musical-notes" size={20} color="#aaa" />
                            <TextInput
                                style={styles.musicTextInput}
                                placeholder="♫ Original Sound"
                                placeholderTextColor="#555"
                                value={music}
                                onChangeText={setMusic}
                                textAlign="right"
                            />
                        </View>
                    </View>

                    {/* Upload Button */}
                    <TouchableOpacity
                        style={[styles.uploadBtn, uploading && styles.uploadBtnDisabled]}
                        onPress={handleUpload}
                        disabled={uploading}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={['#FE2C55', '#ff6b81']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.uploadBtnGradient}
                        >
                            {uploading ? (
                                <View style={styles.uploadingRow}>
                                    <ActivityIndicator color="#fff" />
                                    <Text style={styles.uploadBtnText}>  جاري الرفع...</Text>
                                </View>
                            ) : (
                                <View style={styles.uploadingRow}>
                                    <Ionicons name="cloud-upload" size={22} color="#fff" />
                                    <Text style={styles.uploadBtnText}>  نشر الفيديو</Text>
                                </View>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 50, paddingHorizontal: 16, paddingBottom: 16 },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
    pickerSection: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
    pickerContainer: { flexDirection: 'row', marginBottom: 20 },
    pickerBtn: { flex: 1, marginHorizontal: 8, borderRadius: 16, overflow: 'hidden' },
    pickerGradient: { paddingVertical: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
    pickerText: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 10 },
    hintText: { color: '#666', fontSize: 13 },
    editSection: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
    previewContainer: { alignItems: 'center', marginBottom: 20 },
    previewBox: { backgroundColor: '#111', borderRadius: 16, padding: 30, alignItems: 'center', width: '100%', borderWidth: 1, borderColor: '#222' },
    previewText: { color: '#4ECDC4', fontSize: 16, fontWeight: '600', marginTop: 12 },
    changeBtn: { marginTop: 10 },
    changeBtnText: { color: '#FE2C55', fontSize: 14, fontWeight: '600' },
    inputGroup: { marginBottom: 16 },
    inputLabel: { color: '#aaa', fontSize: 13, fontWeight: '600', marginBottom: 8, textAlign: 'right' },
    descInput: { backgroundColor: '#111', borderRadius: 12, padding: 14, color: '#fff', fontSize: 15, minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: '#222' },
    charCount: { color: '#555', fontSize: 11, textAlign: 'left', marginTop: 4 },
    musicInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#222' },
    musicTextInput: { flex: 1, color: '#fff', fontSize: 15, marginLeft: 10 },
    uploadBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 10 },
    uploadBtnDisabled: { opacity: 0.7 },
    uploadBtnGradient: { paddingVertical: 16, alignItems: 'center' },
    uploadBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
    uploadingRow: { flexDirection: 'row', alignItems: 'center' },
});

export default UploadScreen;
