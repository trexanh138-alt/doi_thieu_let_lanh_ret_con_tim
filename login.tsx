import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { LopPalette as COLORS } from '../constants/theme';

export default function LoginScreen() {
  const [phoneOrEmail, setPhoneOrEmail] = useState('090 123 4567');
  const [password, setPassword] = useState('123456');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!phoneOrEmail.trim() || !password.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập số điện thoại/email và mật khẩu.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/users/login', {
        identifier: phoneOrEmail.trim(),
        phone: phoneOrEmail.trim(),
        email: phoneOrEmail.trim(),
        password,
      });
      Alert.alert('Đăng nhập thành công', 'Chào mừng bạn quay lại Lớp.', [
        { text: 'Về trang chủ', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch {
      Alert.alert(
        'Thông báo kết nối',
        'Không xác thực được qua /api/users/login. Kiểm tra server Express hoặc dùng chế độ khách.',
        [
          { text: 'Thử lại', style: 'cancel' },
          { text: 'Tiếp tục (Khách)', onPress: () => router.replace('/(tabs)/profile') },
        ]
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đăng nhập</Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.brandBox}>
        <View style={styles.logoDot}>
          <Text style={styles.logoText}>l</Text>
        </View>
        <Text style={styles.brandTitle}>lớp.</Text>
        <Text style={styles.brandSub}>Đăng nhập để quản lý đơn sơn và sổ địa chỉ</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Số điện thoại hoặc Email</Text>
        <TextInput
          style={styles.input}
          value={phoneOrEmail}
          onChangeText={setPhoneOrEmail}
          placeholder="Nhập SĐT hoặc email"
          placeholderTextColor={COLORS.textSecondary}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Mật khẩu</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Nhập mật khẩu"
          placeholderTextColor={COLORS.textSecondary}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={handleLogin}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.loginBtnText}>Đăng nhập</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  brandBox: { alignItems: 'center', marginBottom: 20, gap: 6 },
  logoDot: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: COLORS.accent, fontWeight: '800', fontSize: 24 },
  brandTitle: { fontSize: 24, fontWeight: '800', color: COLORS.primary },
  brandSub: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  loginBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  loginBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});