import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LopPalette as COLORS } from '../../constants/theme';

const MENU_ITEMS = [
  {
    icon: 'receipt-outline' as const,
    title: 'Đơn hàng của tôi',
    subtitle: 'Xem lịch sử đơn và trạng thái giao sơn',
    route: '/my-orders' as const,
  },
  {
    icon: 'location-outline' as const,
    title: 'Sổ địa chỉ',
    subtitle: 'Quản lý địa chỉ giao hàng công trình / nhà ở',
    route: '/addresses' as const,
  },
  {
    icon: 'calculator-outline' as const,
    title: 'Công cụ tính lượng sơn',
    subtitle: 'Tính diện tích tường, số lớp và quy cách thùng',
    route: '/calculator' as const,
  },
  {
    icon: 'notifications-outline' as const,
    title: 'Thông báo',
    subtitle: 'Cập nhật đơn hàng và ưu đãi sơn Lớp.',
    route: '/notifications' as const,
  },
];

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>Tài khoản</Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>MA</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>Nguyễn Minh An</Text>
          <Text style={styles.sub}>090 123 4567 · minhan.lop@example.com</Text>
        </View>
        <TouchableOpacity
          style={styles.authPill}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.authPillText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.menuCard}>
        {MENU_ITEMS.map((item, idx) => (
          <TouchableOpacity
            key={item.title}
            style={[styles.menuRow, idx < MENU_ITEMS.length - 1 && styles.menuBorder]}
            onPress={() => router.push(item.route)}
          >
            <View style={styles.iconBadge}>
              <Ionicons name={item.icon} size={18} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSub}>{item.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontWeight: '800', color: COLORS.primary, fontSize: 15 },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  authPill: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  authPillText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  menuCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  menuSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});