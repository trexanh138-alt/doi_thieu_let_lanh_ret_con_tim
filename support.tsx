import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LopPalette as COLORS } from '../constants/theme';

const FAQS = [
  {
    q: 'Cách quy đổi dung tích 1L, 5L, 15L hoạt động thế nào?',
    a: 'Thùng lớn (5L và 15L) có mức giá ưu đãi hơn so với mua lẻ từng lon 1L; bạn có thể đổi dung tích trực tiếp ở màn hình chi tiết sản phẩm hoặc màn hình tính sơn.',
  },
  {
    q: 'Khi nào đơn hàng được miễn phí giao hàng?',
    a: 'Đơn hàng có tạm tính từ 800.000 đ trở lên được miễn phí giao hàng; đơn dưới ngưỡng này có phí giao tiêu chuẩn 25.000 đ.',
  },
  {
    q: 'Làm sao theo dõi đơn sơn và tính lượng sơn chuẩn?',
    a: 'Dùng nút lối tắt bên dưới để mở nhanh công cụ tính lượng sơn, xem bảng màu hoặc kiểm tra lịch sử và trạng thái đơn hàng.',
  },
];

export default function SupportScreen() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hỗ trợ khách hàng</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.contactCard}>
          <Ionicons name="headset-outline" size={24} color={COLORS.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.contactTitle}>Tư vấn chọn màu & khối lượng sơn</Text>
            <Text style={styles.contactSub}>Hỗ trợ giải đáp cho công trình và nhà ở</Text>
          </View>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={() =>
              Alert.alert(
                'Hỗ trợ Lớp.',
                'Liên hệ đội ngũ hỗ trợ qua hotline 1900 636 LOP hoặc email support@lop.vn.'
              )
            }
          >
            <Text style={styles.callBtnText}>Liên hệ</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quickRow}>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => router.push('/calculator')}
          >
            <Ionicons name="calculator-outline" size={18} color={COLORS.primary} />
            <Text style={styles.quickText}>Tính sơn</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => router.push('/my-orders')}
          >
            <Ionicons name="receipt-outline" size={18} color={COLORS.primary} />
            <Text style={styles.quickText}>Đơn của tôi</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => router.push('/(tabs)/palette')}
          >
            <Ionicons name="color-palette-outline" size={18} color={COLORS.primary} />
            <Text style={styles.quickText}>Bảng màu</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.secTitle}>Câu hỏi thường gặp</Text>
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <TouchableOpacity
              key={item.q}
              style={styles.faqCard}
              onPress={() => setOpenIndex(isOpen ? null : idx)}
            >
              <View style={styles.faqRow}>
                <Text style={styles.question}>{item.q}</Text>
                <Ionicons
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={COLORS.textSecondary}
                />
              </View>
              {isOpen && <Text style={styles.answer}>{item.a}</Text>}
            </TouchableOpacity>
          );
        })}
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
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.softGreen,
    borderRadius: 14,
    padding: 14,
  },
  contactTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  contactSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  callBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  callBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  quickRow: { flexDirection: 'row', gap: 8, marginVertical: 2 },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 10,
  },
  quickText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  faqCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  faqRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  question: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  answer: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
});