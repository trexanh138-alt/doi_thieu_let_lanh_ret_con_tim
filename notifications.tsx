import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LopPalette as COLORS } from '../constants/theme';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread?: boolean;
  targetRoute?: '/my-orders' | '/(tabs)/palette' | '/calculator';
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    title: 'Đơn hàng sơn đã được tiếp nhận',
    body: 'Hệ thống Lớp. đã ghi nhận đơn hàng trên máy chủ, kiểm tra trạng thái giao hàng ngay.',
    time: 'Vừa xong',
    unread: true,
    targetRoute: '/my-orders',
  },
  {
    id: '2',
    title: 'Bộ sưu tập màu sống ấm 01',
    body: 'Khám phá các mã màu trắng kem, xanh tự nhiên và đất ấm mới cập nhật trong bảng màu.',
    time: 'Hôm nay',
    unread: true,
    targetRoute: '/(tabs)/palette',
  },
  {
    id: '3',
    title: 'Mẹo tính sơn chuẩn không dư thừa',
    body: 'Dùng công cụ tính sơn để trừ diện tích cửa đi/cửa sổ và dự trù đúng quy cách 1L, 5L, 15L.',
    time: 'Hôm qua',
    targetRoute: '/calculator',
  },
];

export default function NotificationsScreen() {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thông báo</Text>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={styles.markRead}>Đọc hết</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.card, item.unread && styles.cardUnread]}
            onPress={() => {
              setItems((prev) =>
                prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
              );
              if (item.targetRoute) {
                router.push(item.targetRoute);
              }
            }}
          >
            <View style={styles.rowTop}>
              <View style={styles.rowLeft}>
                <View style={styles.iconBox}>
                  <Ionicons name="notifications-outline" size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.title}>{item.title}</Text>
              </View>
              <Text style={styles.time}>{item.time}</Text>
            </View>
            <Text style={styles.body}>{item.body}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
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
  markRead: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  content: { padding: 16, paddingBottom: 32, gap: 10 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  cardUnread: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.primary,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  time: { fontSize: 11, color: COLORS.textSecondary },
  body: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17 },
});