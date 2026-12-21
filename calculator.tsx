import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { Product } from '../types/models';
import { useCart, getVolumeMultiplier } from '../context/CartContext';
import { LopPalette as COLORS } from '../constants/theme';

export default function CalculatorScreen() {
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [lengthM, setLengthM] = useState('5');
  const [widthM, setWidthM] = useState('4');
  const [heightM, setHeightM] = useState('3.2');
  const [deductionM2, setDeductionM2] = useState('4');
  const [coats, setCoats] = useState<number>(2);
  const [packVolume, setPackVolume] = useState<number>(5);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get<Product[]>('/products');
        if (!active) return;
        setProducts(res.data);
        if (res.data.length > 0) {
          setSelectedProduct(res.data[0]);
          if (res.data[0].recommendedCoats) {
            setCoats(res.data[0].recommendedCoats);
          }
        }
      } catch {
        // Giữ giá trị mặc định nếu mất kết nối tạm thời
      } finally {
        if (active) setLoadingProducts(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const calcResult = useMemo(() => {
    const l = Math.max(0, parseFloat(lengthM) || 0);
    const w = Math.max(0, parseFloat(widthM) || 0);
    const h = Math.max(0, parseFloat(heightM) || 0);
    const ded = Math.max(0, parseFloat(deductionM2) || 0);

    const grossWallArea = 2 * (l + w) * h;
    const netPaintableArea = Math.max(0, grossWallArea - ded);
    const coverage = selectedProduct?.coveragePerLiter || 11;
    const rawLiters = (netPaintableArea * coats) / Math.max(1, coverage);
    const recommendedLiters = Math.max(1, Math.ceil(rawLiters * 1.1));
    const cansNeeded = Math.max(1, Math.ceil(recommendedLiters / Math.max(1, packVolume)));
    const unitPrice = selectedProduct
      ? Math.round(selectedProduct.basePrice * getVolumeMultiplier(packVolume))
      : 0;
    const estimatedCost = cansNeeded * unitPrice;

    return {
      netPaintableArea: Math.round(netPaintableArea * 10) / 10,
      recommendedLiters,
      cansNeeded,
      unitPrice,
      estimatedCost,
    };
  }, [lengthM, widthM, heightM, deductionM2, coats, packVolume, selectedProduct]);

  const handleAddCalculatedToCart = () => {
    if (!selectedProduct) {
      Alert.alert('Chưa có dòng sơn', 'Vui lòng tải hoặc chọn dòng sơn trước.');
      return;
    }
    addToCart(selectedProduct, packVolume, calcResult.cansNeeded, null);
    Alert.alert(
      'Đã thêm vào giỏ',
      `${calcResult.cansNeeded} thùng ${packVolume}L · ${selectedProduct.name} đã được thêm vào giỏ.`,
      [
        { text: 'Xem giỏ hàng', onPress: () => router.push('/(tabs)/cart') },
        { text: 'Ở lại', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tính lượng sơn</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>1. Chọn dòng sơn (từ MongoDB)</Text>
        {loadingProducts ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.prodRow}>
            {products.map((p) => {
              const active = selectedProduct?._id === p._id;
              return (
                <TouchableOpacity
                  key={p._id}
                  style={[styles.prodChip, active && styles.prodChipActive]}
                  onPress={() => {
                    setSelectedProduct(p);
                    if (p.recommendedCoats) setCoats(p.recommendedCoats);
                  }}
                >
                  <Text style={[styles.prodTitle, active && styles.prodTitleActive]}>
                    {p.name}
                  </Text>
                  <Text style={[styles.prodSub, active && styles.prodSubActive]}>
                    {p.coveragePerLiter} m²/L · {p.basePrice.toLocaleString('vi-VN')} đ/1L
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <Text style={styles.sectionLabel}>2. Kích thước phòng & diện tích trừ (m)</Text>
        <View style={styles.card}>
          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Chiều dài (m)</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                value={lengthM}
                onChangeText={setLengthM}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Chiều rộng (m)</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                value={widthM}
                onChangeText={setWidthM}
              />
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Chiều cao tường (m)</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                value={heightM}
                onChangeText={setHeightM}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Trừ cửa / cửa sổ (m²)</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                value={deductionM2}
                onChangeText={setDeductionM2}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Số lớp sơn</Text>
          <View style={styles.chipRow}>
            {[1, 2, 3].map((c) => {
              const active = coats === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[styles.smallChip, active && styles.smallChipActive]}
                  onPress={() => setCoats(c)}
                >
                  <Text style={[styles.smallChipText, active && styles.smallChipTextActive]}>
                    {c} lớp
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>Quy cách lon / thùng</Text>
          <View style={styles.chipRow}>
            {[1, 5, 15].map((v) => {
              const active = packVolume === v;
              return (
                <TouchableOpacity
                  key={v}
                  style={[styles.smallChip, active && styles.smallChipActive]}
                  onPress={() => setPackVolume(v)}
                >
                  <Text style={[styles.smallChipText, active && styles.smallChipTextActive]}>
                    {v}L
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.resultCard}>
          <Text style={styles.resultBadge}>KẾT QUẢ DỰ TÍNH (+10% HAO HỤT)</Text>
          <View style={styles.resRow}>
            <Text style={styles.resMuted}>Diện tích tường cần sơn</Text>
            <Text style={styles.resBold}>{calcResult.netPaintableArea} m²</Text>
          </View>
          <View style={styles.resRow}>
            <Text style={styles.resMuted}>Lượng sơn khuyến nghị</Text>
            <Text style={styles.resBold}>{calcResult.recommendedLiters} lít</Text>
          </View>
          <View style={styles.resRow}>
            <Text style={styles.resMuted}>Số thùng {packVolume}L cần mua</Text>
            <Text style={styles.resHighlight}>{calcResult.cansNeeded} thùng</Text>
          </View>
          <View style={[styles.resRow, styles.resDivider]}>
            <Text style={styles.resBold}>Chi phí dự kiến</Text>
            <Text style={styles.resTotal}>
              {calcResult.estimatedCost.toLocaleString('vi-VN')} đ
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.addBtn} onPress={handleAddCalculatedToCart}>
          <Text style={styles.addBtnText}>
            Thêm {calcResult.cansNeeded} thùng {packVolume}L vào giỏ →
          </Text>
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
  sectionLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 2 },
  prodRow: { marginBottom: 4 },
  prodChip: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
    minWidth: 160,
  },
  prodChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  prodTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  prodTitleActive: { color: '#FFFFFF' },
  prodSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  prodSubActive: { color: COLORS.accent },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  chipRow: { flexDirection: 'row', gap: 8 },
  smallChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  smallChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  smallChipText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  smallChipTextActive: { color: COLORS.primary },
  resultCard: {
    backgroundColor: COLORS.softGreen,
    borderRadius: 16,
    padding: 14,
    gap: 8,
    marginTop: 4,
  },
  resultBadge: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  resRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resMuted: { fontSize: 13, color: COLORS.textSecondary },
  resBold: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  resHighlight: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  resDivider: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 8, marginTop: 2 },
  resTotal: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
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
  addBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});