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
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { LopPalette as COLORS } from '../constants/theme';

interface OrderSummary {
  _id: string;
  orderCode: string;
  status?: string;
  totalAmount: number;
  items?: { productName: string; volumeLiters: number; quantity: number }[];
  estimatedDelivery?: string;
}

export default function MyOrdersScreen() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const res = await api.get<OrderSummary[]>('/orders');
      setOrders(res.data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đơn hàng của tôi</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadOrders();
            }}
          />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 28 }} />
        ) : orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào trên hệ thống.</Text>
            <TouchableOpacity
              style={styles.shopBtn}
              onPress={() => router.push('/(tabs)/store')}
            >
              <Text style={styles.shopBtnText}>Mua sơn ngay</Text>
            </TouchableOpacity>
          </View>
        ) : (
          orders.map((ord) => {
            const firstItem = ord.items?.[0];
            const extraCount = Math.max(0, (ord.items?.length || 0) - 1);
            return (
              <TouchableOpacity
                key={ord._id}
                style={styles.orderCard}
                onPress={() =>
                  router.push({
                    pathname: '/order-tracking/[id]',
                    params: { id: (ord.orderCode || ord._id).replace('#', '') },
                  })
                }
              >
                <View style={styles.row}>
                  <Text style={styles.code}>{ord.orderCode}</Text>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusText}>{ord.status || 'Đã xác nhận'}</Text>
                  </View>
                </View>

                {firstItem && (
                  <Text style={styles.itemText} numberOfLines={1}>
                    {firstItem.productName} ({firstItem.volumeLiters}L × {firstItem.quantity})
                    {extraCount > 0 ? ` + ${extraCount} sản phẩm khác` : ''}
                  </Text>
                )}

                <View style={[styles.row, { marginTop: 6 }]}>
                  <Text style={styles.eta}>Dự kiến: {ord.estimatedDelivery || '22–23/08'}</Text>
                  <Text style={styles.total}>
                    {Number(ord.totalAmount || 0).toLocaleString('vi-VN')} đ
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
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
  content: { padding: 16, paddingBottom: 32, gap: 10 },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  shopBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  shopBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  orderCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  statusPill: {
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
  },
  statusText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  itemText: { fontSize: 13, color: COLORS.textPrimary, marginTop: 2 },
  eta: { fontSize: 12, color: COLORS.textSecondary },
  total: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
});