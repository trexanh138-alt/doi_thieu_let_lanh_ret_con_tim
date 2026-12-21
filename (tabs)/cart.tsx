import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../../context/CartContext';
import { LopPalette as COLORS } from '../../constants/theme';

const formatVND = (amount: number) =>
  `${Math.round(Number(amount) || 0).toLocaleString('vi-VN')} đ`;

export default function CartScreen() {
  const {
    items,
    updateQty,
    removeItem,
    clearCart,
    subtotal,
    shippingFee,
    totalAmount,
  } = useCart();

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Giỏ hàng</Text>
        {items.length > 0 && (
          <TouchableOpacity onPress={clearCart}>
            <Text style={styles.clearText}>Xóa tất cả</Text>
          </TouchableOpacity>
        )}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons name="bag-outline" size={54} color={COLORS.textSecondary} />
          <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
          <Text style={styles.emptySub}>
            Chọn sơn theo dung tích hoặc tính lượng sơn trước khi đặt hàng.
          </Text>
          <View style={styles.emptyBtnRow}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => router.push('/(tabs)/store')}
            >
              <Text style={styles.primaryBtnText}>Xem cửa hàng</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => router.push('/calculator')}
            >
              <Text style={styles.secondaryBtnText}>Tính sơn</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.listContent}>
            {items.map((rawItem, idx) => {
              const item = rawItem as any;
              const id = String(item.productId ?? item._id ?? item.id ?? idx);
              const volLabel: string | undefined = item.volumeLabel;
              const liters: number | undefined = item.liters;
              const colorName: string | undefined = item.colorName;
              const unitPrice = Number(item.price ?? item.unitPrice ?? 0);
              const qty = Math.max(1, Number(item.quantity ?? item.qty ?? 1));
              const imageUrl: string | undefined = item.imageUrl;
              const lineCode: string = item.lineCode || 'LỚP.';
              const name: string = item.name || 'Sản phẩm sơn Lớp.';

              return (
                <View key={`${id}-${volLabel ?? liters ?? idx}`} style={styles.card}>
                  {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.thumb} />
                  ) : (
                    <View style={[styles.thumb, styles.thumbPlaceholder]}>
                      <Text style={styles.thumbCode}>{lineCode}</Text>
                    </View>
                  )}

                  <View style={styles.infoCol}>
                    <View style={styles.topRow}>
                      <Text style={styles.name} numberOfLines={2}>
                        {name}
                      </Text>
                      <TouchableOpacity onPress={() => removeItem(id)}>
                        <Ionicons name="trash-outline" size={18} color="#B91C1C" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.meta}>
                      {volLabel || (liters ? `${liters}L` : 'Tiêu chuẩn')}
                      {colorName ? ` · Màu: ${colorName}` : ''}
                    </Text>

                    <View style={styles.bottomRow}>
                      <Text style={styles.price}>{formatVND(unitPrice * qty)}</Text>

                      <View style={styles.qtyBox}>
                        <TouchableOpacity
                          style={styles.qtyBtn}
                          onPress={() => updateQty(id, qty - 1)}
                        >
                          <Ionicons name="remove" size={16} color={COLORS.primary} />
                        </TouchableOpacity>
                        <Text style={styles.qtyText}>{qty}</Text>
                        <TouchableOpacity
                          style={styles.qtyBtn}
                          onPress={() => updateQty(id, qty + 1)}
                        >
                          <Ionicons name="add" size={16} color={COLORS.primary} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.summaryBox}>
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Tạm tính</Text>
              <Text style={styles.sumVal}>{formatVND(subtotal)}</Text>
            </View>
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Phí vận chuyển</Text>
              <Text style={styles.sumVal}>{formatVND(shippingFee)}</Text>
            </View>
            <View style={[styles.sumRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Tổng thanh toán</Text>
              <Text style={styles.totalVal}>{formatVND(totalAmount)}</Text>
            </View>

            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={() => router.push('/checkout')}
            >
              <Text style={styles.checkoutBtnText}>Tiến hành thanh toán →</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  clearText: { fontSize: 13, fontWeight: '700', color: '#B91C1C' },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 10,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  emptySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyBtnRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  secondaryBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },
  secondaryBtnText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  listContent: { padding: 16, paddingBottom: 24, gap: 12 },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  thumb: { width: 76, height: 76, borderRadius: 10 },
  thumbPlaceholder: {
    backgroundColor: COLORS.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbCode: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  infoCol: { flex: 1, justifyContent: 'space-between' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  price: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.softGreen,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
    gap: 6,
  },
  qtyBtn: { padding: 4 },
  qtyText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    minWidth: 16,
    textAlign: 'center',
  },
  summaryBox: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 8,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumLabel: { fontSize: 13, color: COLORS.textSecondary },
  sumVal: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  totalRow: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingTop: 8,
    marginTop: 2,
  },
  totalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  totalVal: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  checkoutBtn: {
    marginTop: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  checkoutBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
});