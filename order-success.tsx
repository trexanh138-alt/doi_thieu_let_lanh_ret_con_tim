import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LopPalette as COLORS } from '../constants/theme';

export default function OrderSuccessScreen() {
  const params = useLocalSearchParams<{
    orderCode?: string;
    totalAmount?: string;
    recipientName?: string;
    fullAddress?: string;
    estimatedDelivery?: string;
  }>();

  const code = params.orderCode || '#LOP-0821';
  const totalNum = Number(params.totalAmount || 0);

  return (
    <View style={styles.screen}>
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')}>
          <Ionicons name="close" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đặt hàng thành công</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.heroBox}>
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={26} color={COLORS.primary} />
        </View>
        <Text style={styles.heroTitle}>Đặt hàng thành công!</Text>
        <Text style={styles.heroSub}>
          Cảm ơn bạn đã chọn Lớp. Đơn hàng đã được lưu vào hệ thống và sẽ sớm được chuẩn bị.
        </Text>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.row}>
          <Text style={styles.muted}>Mã đơn hàng</Text>
          <Text style={styles.bold}>{code}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.muted}>Dự kiến giao</Text>
          <Text style={styles.bold}>{params.estimatedDelivery || '22–23/08'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.muted}>Tổng thanh toán</Text>
          <Text style={styles.totalVal}>{totalNum.toLocaleString('vi-VN')} đ</Text>
        </View>
      </View>

      <View style={styles.addrCard}>
        <Ionicons name="location-outline" size={18} color={COLORS.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.bold}>Giao đến {params.recipientName || 'Nguyễn Minh An'}</Text>
          <Text style={styles.muted}>
            {params.fullAddress || '24 Nguyễn Gia Trí, Bình Thạnh, TP.HCM'}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.trackBtn}
          onPress={() =>
            router.push({
              pathname: '/order-tracking/[id]',
              params: { id: code.replace('#', '') },
            })
          }
        >
          <Text style={styles.trackBtnText}>Theo dõi đơn hàng →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  heroBox: {
    backgroundColor: COLORS.softGreen,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
  },
  checkCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  heroTitle: { fontSize: 19, fontWeight: '800', color: COLORS.textPrimary },
  heroSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  muted: { fontSize: 12, color: COLORS.textSecondary },
  bold: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  totalVal: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  addrCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  footer: { marginTop: 'auto', paddingBottom: 8 },
  trackBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  trackBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});