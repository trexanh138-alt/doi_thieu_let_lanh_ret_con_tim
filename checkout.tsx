import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { LopPalette as COLORS } from '../constants/theme';

export default function CheckoutScreen() {
  const { items, subtotal, shippingFee, totalAmount, clearCart } = useCart();

  const [recipientName, setRecipientName] = useState('Nguyễn Minh An');
  const [phone, setPhone] = useState('090 123 4567');
  const [fullAddress, setFullAddress] = useState('24 Nguyễn Gia Trí, Bình Thạnh, TP.HCM');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer'>('cod');
  const [submitting, setSubmitting] = useState(false);

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      Alert.alert('Giỏ hàng trống', 'Vui lòng chọn sản phẩm trước khi đặt hàng.');
      return;
    }
    if (!recipientName.trim() || !phone.trim() || !fullAddress.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ người nhận, SĐT và địa chỉ.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          colorName: i.colorName || '',
          colorCode: i.colorCode || '',
          volumeLiters: i.volumeLiters,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
        shippingAddress: {
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          fullAddress: fullAddress.trim(),
        },
        shippingMethod: 'Giao tiêu chuẩn',
        shippingFee,
        paymentMethod,
        totalAmount,
        estimatedDelivery: '22–23/08',
      };

      const res = await api.post('/orders', payload);
      clearCart();
      router.replace({
        pathname: '/order-success',
        params: {
          orderCode: res.data.orderCode,
          totalAmount: String(res.data.totalAmount),
          recipientName: res.data.shippingAddress.recipientName,
          fullAddress: res.data.shippingAddress.fullAddress,
          estimatedDelivery: res.data.estimatedDelivery || '22–23/08',
        },
      });
    } catch {
      Alert.alert('Lỗi đặt hàng', 'Không lưu được đơn hàng vào MongoDB. Kiểm tra kết nối Backend.');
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
        <Text style={styles.headerTitle}>Thanh toán</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>Địa chỉ giao hàng</Text>
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            value={recipientName}
            onChangeText={setRecipientName}
            placeholder="Họ và tên người nhận"
            placeholderTextColor={COLORS.textSecondary}
          />
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Số điện thoại"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            value={fullAddress}
            onChangeText={setFullAddress}
            placeholder="Địa chỉ nhận hàng"
            placeholderTextColor={COLORS.textSecondary}
          />
        </View>

        <Text style={styles.sectionLabel}>Phương thức thanh toán</Text>
        <TouchableOpacity
          style={[styles.payCard, paymentMethod === 'cod' && styles.payCardActive]}
          onPress={() => setPaymentMethod('cod')}
        >
          <Ionicons name="cash-outline" size={20} color={COLORS.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.payTitle}>Thanh toán khi nhận hàng</Text>
            <Text style={styles.paySub}>Trả tiền mặt cho tài xế khi nhận sơn</Text>
          </View>
          {paymentMethod === 'cod' && (
            <Ionicons name="checkmark" size={18} color={COLORS.primary} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.payCard, paymentMethod === 'bank_transfer' && styles.payCardActive]}
          onPress={() => setPaymentMethod('bank_transfer')}
        >
          <Ionicons name="qr-code-outline" size={20} color={COLORS.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.payTitle}>Chuyển khoản ngân hàng</Text>
            <Text style={styles.paySub}>Quét mã QR để thanh toán</Text>
          </View>
          {paymentMethod === 'bank_transfer' && (
            <Ionicons name="checkmark" size={18} color={COLORS.primary} />
          )}
        </TouchableOpacity>

        {paymentMethod === 'bank_transfer' && (
          <View style={styles.qrCard}>
            <Text style={styles.qrTitle}>Quét mã để thanh toán</Text>
            <View style={styles.qrImageWrap}>
              <Image
                source={{
                  uri: `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
                    `Thanh toan don hang LOP. - So tien ${totalAmount.toLocaleString('vi-VN')} VND`
                  )}`,
                }}
                style={styles.qrImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.qrAmount}>{totalAmount.toLocaleString('vi-VN')} đ</Text>
            <Text style={styles.qrHint}>Nội dung: Thanh toán đơn hàng Lớp.</Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.muted}>Tạm tính</Text>
            <Text style={styles.val}>{subtotal.toLocaleString('vi-VN')} đ</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.muted}>Phí giao hàng</Text>
            <Text style={styles.val}>{shippingFee.toLocaleString('vi-VN')} đ</Text>
          </View>
          <View style={[styles.row, styles.divider]}>
            <Text style={styles.totalLbl}>Tổng thanh toán</Text>
            <Text style={styles.totalAmt}>{totalAmount.toLocaleString('vi-VN')} đ</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handlePlaceOrder}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>
              Đặt hàng · {totalAmount.toLocaleString('vi-VN')} đ →
            </Text>
          )}
        </TouchableOpacity>
      </View>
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
  content: { padding: 16, paddingBottom: 100, gap: 10 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  payCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  payCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.softGreen },
  payTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  paySub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  qrCard: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  qrTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  qrImageWrap: {
    width: 236,
    height: 236,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  qrImage: { width: 220, height: 220 },
  qrAmount: { marginTop: 10, fontSize: 18, fontWeight: '800', color: COLORS.primary },
  qrHint: { marginTop: 4, fontSize: 11, color: COLORS.textSecondary },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  muted: { fontSize: 13, color: COLORS.textSecondary },
  val: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  divider: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 8, marginTop: 2 },
  totalLbl: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  totalAmt: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.card,
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});