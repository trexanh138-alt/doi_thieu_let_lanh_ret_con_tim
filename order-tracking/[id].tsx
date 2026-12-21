import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';
import { LopPalette as COLORS } from '../../constants/theme';

interface OrderItemDoc {
  productId: string;
  productName: string;
  colorName?: string;
  colorCode?: string;
  volumeLiters: number;
  quantity: number;
  unitPrice: number;
}

interface OrderDoc {
  _id: string;
  orderCode: string;
  status: string;
  items: OrderItemDoc[];
  shippingAddress: {
    recipientName: string;
    phone: string;
    fullAddress: string;
  };
  shippingFee: number;
  totalAmount: number;
  estimatedDelivery?: string;
  createdAt?: string;
}

const STEPS = [
  { key: 'confirmed', label: 'Đã xác nhận đơn hàng', sub: 'Hệ thống đã tiếp nhận đơn trên MongoDB' },
  { key: 'mixing', label: 'Đang pha màu & đóng gói', sub: 'Kiểm tra mã màu, dung tích 1L/5L/15L' },
  { key: 'shipping', label: 'Đang giao hàng', sub: 'Tài xế đang vận chuyển tới địa chỉ nhận' },
  { key: 'delivered', label: 'Giao thành công', sub: 'Bàn giao đầy đủ sơn và hóa đơn' },
];

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      const res = await api.get<OrderDoc[]>('/orders');
      const target = (id || '').replace('#', '').toLowerCase();
      const found =
        res.data.find(
          (o) =>
            o._id.toLowerCase() === target ||
            (o.orderCode || '').replace('#', '').toLowerCase() === target
        ) || res.data[0] || null;
      setOrder(found);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const activeStepIndex = (() => {
    const st = (order?.status || 'confirmed').toLowerCase();
    if (st.includes('deliver') || st.includes('complete') || st.includes('hoan')) return 3;
    if (st.includes('ship') || st.includes('giao')) return 2;
    if (st.includes('mix') || st.includes('pack') || st.includes('pha')) return 1;
    return 0;
  })();

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Theo dõi đơn hàng</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadOrder();
            }}
          />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 28 }} />
        ) : !order ? (
          <View style={styles.card}>
            <Text style={styles.muted}>Chưa tìm thấy đơn hàng nào trong hệ thống.</Text>
          </View>
        ) : (
          <>
            <View style={styles.summaryTop}>
              <View style={styles.row}>
                <Text style={styles.orderCode}>{order.orderCode}</Text>
                <Text style={styles.eta}>Dự kiến: {order.estimatedDelivery || '22–23/08'}</Text>
              </View>
              <Text style={styles.totalText}>
                Tổng tiền: {Number(order.totalAmount || 0).toLocaleString('vi-VN')} đ
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Tiến trình đơn hàng</Text>
              {STEPS.map((step, idx) => {
                const done = idx <= activeStepIndex;
                return (
                  <View key={step.key} style={styles.stepRow}>
                    <View style={[styles.dot, done && styles.dotActive]}>
                      {done && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.stepTitle, done && styles.stepTitleDone]}>
                        {step.label}
                      </Text>
                      <Text style={styles.stepSub}>{step.sub}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Sản phẩm trong đơn</Text>
              {(order.items || []).map((item, idx) => (
                <View key={`${item.productId}_${idx}`} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.productName}</Text>
                    <Text style={styles.stepSub}>
                      {item.colorName ? `${item.colorName} · ` : ''}
                      {item.volumeLiters}L × {item.quantity}
                    </Text>
                  </View>
                  <Text style={styles.itemPrice}>
                    {(item.unitPrice * item.quantity).toLocaleString('vi-VN')} đ
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Thông tin giao nhận</Text>
              <Text style={styles.itemName}>{order.shippingAddress?.recipientName}</Text>
              <Text style={styles.stepSub}>{order.shippingAddress?.phone}</Text>
              <Text style={styles.stepSub}>{order.shippingAddress?.fullAddress}</Text>
            </View>
          </>
        )}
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
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  summaryTop: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderCode: { color: COLORS.accent, fontWeight: '800', fontSize: 16 },
  eta: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  totalText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  dotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  stepTitleDone: { color: COLORS.textPrimary, fontWeight: '700' },
  stepSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  itemName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  itemPrice: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  muted: { fontSize: 13, color: COLORS.textSecondary },
});