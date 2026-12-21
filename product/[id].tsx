import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';
import { Product, PaintColor } from '../../types/models';
import { useCart } from '../../context/CartContext';
import { LopPalette as COLORS } from '../../constants/theme';

const formatVND = (amount: number) =>
  `${Math.round(Number(amount) || 0).toLocaleString('vi-VN')} đ`;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addItem } = useCart() as any;

  const [product, setProduct] = useState<Product | null>(null);
  const [colors, setColors] = useState<PaintColor[]>([]);
  const [selectedVolIdx, setSelectedVolIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<PaintColor | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setErrorMsg('');

        let found: Product | null = null;
        if (id) {
          try {
            const res = await api.get<Product>(`/products/${id}`);
            if (res.data && typeof res.data === 'object') {
              found = res.data;
            }
          } catch {
            const allRes = await api.get<Product[]>('/products');
            if (Array.isArray(allRes.data)) {
              found =
                allRes.data.find((p) => String(p._id) === String(id)) ||
                allRes.data[0] ||
                null;
            }
          }
        }

        if (active) {
          setProduct(found);
          setSelectedVolIdx(0);
        }

        try {
          const colorRes = await api.get<PaintColor[]>('/colors');
          if (active && Array.isArray(colorRes.data)) {
            setColors(colorRes.data.slice(0, 8));
          }
        } catch {
          if (active) setColors([]);
        }
      } catch {
        if (active) {
          setErrorMsg('Không tải được chi tiết sản phẩm từ hệ thống.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/store');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (errorMsg || !product) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.errorText}>
          {errorMsg || 'Không tìm thấy sản phẩm sơn.'}
        </Text>
        <TouchableOpacity style={styles.backFallbackBtn} onPress={handleBack}>
          <Text style={styles.backFallbackText}>Quay lại cửa hàng</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const pAny = product as any;
  const volumes: Array<{ liters?: number; label?: string; price?: number }> =
    Array.isArray(pAny.volumes) && pAny.volumes.length > 0 ? pAny.volumes : [];
  const activeVol = volumes[selectedVolIdx] || null;
  const unitPrice = Number(activeVol?.price ?? pAny.basePrice ?? 0);
  const volumeLabel =
    activeVol?.label || (activeVol?.liters ? `${activeVol.liters}L` : 'Tiêu chuẩn');

  const handleAddToCart = () => {
    const payload = {
      productId: String(pAny._id || id || ''),
      _id: String(pAny._id || id || ''),
      lineCode: pAny.lineCode || 'LỚP.',
      name: pAny.name || 'Sản phẩm sơn Lớp.',
      imageUrl: pAny.imageUrl || '',
      price: unitPrice,
      quantity,
      liters: activeVol?.liters,
      volumeLabel,
      colorCode: selectedColor?.code,
      colorName: selectedColor?.name,
      colorHex: selectedColor?.hex,
    };

    try {
      addItem(payload);
    } catch {
      addItem(payload, quantity);
    }

    setAddedNotice(true);
    setTimeout(() => {
      setAddedNotice(false);
    }, 1800);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={handleBack} style={styles.iconBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {pAny.lineCode || 'Chi tiết sơn'}
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/cart')}
          style={styles.iconBtn}
        >
          <Ionicons name="bag-outline" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {pAny.imageUrl ? (
          <Image source={{ uri: pAny.imageUrl }} style={styles.heroImg} />
        ) : (
          <View style={[styles.heroImg, styles.imgPlaceholder]}>
            <Text style={styles.placeholderCode}>{pAny.lineCode || 'LỚP.'}</Text>
          </View>
        )}

        <View style={styles.metaRow}>
          {pAny.category ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{pAny.category}</Text>
            </View>
          ) : null}
          {pAny.coveragePerLiter ? (
            <Text style={styles.specText}>
              Độ phủ: ~{pAny.coveragePerLiter} m²/L
              {pAny.recommendedCoats ? ` · ${pAny.recommendedCoats} lớp` : ''}
            </Text>
          ) : null}
        </View>

        <Text style={styles.title}>{pAny.name}</Text>
        <Text style={styles.price}>{formatVND(unitPrice)}</Text>

        {pAny.description ? (
          <Text style={styles.desc}>{pAny.description}</Text>
        ) : null}

        {volumes.length > 0 && (
          <View style={styles.block}>
            <Text style={styles.blockTitle}>Chọn quy cách / dung tích</Text>
            <View style={styles.optionRow}>
              {volumes.map((v, idx) => {
                const active = idx === selectedVolIdx;
                const label = v.label || (v.liters ? `${v.liters}L` : `Mẫu ${idx + 1}`);
                return (
                  <TouchableOpacity
                    key={`${label}-${idx}`}
                    style={[styles.optionChip, active && styles.optionChipActive]}
                    onPress={() => setSelectedVolIdx(idx)}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        active && styles.optionChipTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {colors.length > 0 && (
          <View style={styles.block}>
            <View style={styles.blockHeader}>
              <Text style={styles.blockTitle}>Màu pha gợi ý (tùy chọn)</Text>
              {selectedColor && (
                <TouchableOpacity onPress={() => setSelectedColor(null)}>
                  <Text style={styles.clearColor}>Bỏ chọn</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.colorGrid}>
              {colors.map((c) => {
                const isSelected = selectedColor?._id === c._id;
                return (
                  <TouchableOpacity
                    key={c._id}
                    style={[
                      styles.colorChip,
                      isSelected && styles.colorChipActive,
                    ]}
                    onPress={() => setSelectedColor(isSelected ? null : c)}
                  >
                    <View style={[styles.swatchDot, { backgroundColor: c.hex }]} />
                    <Text style={styles.colorLabel} numberOfLines={1}>
                      {c.code} · {c.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Số lượng</Text>
          <View style={styles.qtyBox}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              <Ionicons name="remove" size={18} color={COLORS.primary} />
            </TouchableOpacity>
            <Text style={styles.qtyVal}>{quantity}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity((q) => q + 1)}
            >
              <Ionicons name="add" size={18} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.totalHint}>Thành tiền</Text>
          <Text style={styles.totalPrice}>{formatVND(unitPrice * quantity)}</Text>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart}>
          <Ionicons name="bag-add-outline" size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>
            {addedNotice ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ hàng'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  centerScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: 8,
  },
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  heroImg: {
    width: '100%',
    height: 230,
    borderRadius: 16,
    backgroundColor: COLORS.card,
  },
  imgPlaceholder: {
    backgroundColor: COLORS.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderCode: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  tag: {
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  tagText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  specText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  price: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  desc: { fontSize: 13, lineHeight: 20, color: COLORS.textSecondary },
  block: { gap: 8, marginTop: 4 },
  blockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  blockTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  clearColor: { fontSize: 12, fontWeight: '700', color: '#B91C1C' },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionChipText: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  optionChipTextActive: { color: '#FFFFFF' },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxWidth: '48%',
  },
  colorChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.softGreen,
  },
  swatchDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
  },
  colorLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 4,
    gap: 12,
  },
  qtyBtn: { padding: 4 },
  qtyVal: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, minWidth: 20, textAlign: 'center' },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  totalHint: { fontSize: 11, color: COLORS.textSecondary },
  totalPrice: { fontSize: 17, fontWeight: '800', color: COLORS.primary },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  errorText: { color: '#B91C1C', fontSize: 13, textAlign: 'center' },
  backFallbackBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backFallbackText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});