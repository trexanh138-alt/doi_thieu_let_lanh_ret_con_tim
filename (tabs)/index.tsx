import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';
import { Product } from '../../types/models';
import { LopPalette as COLORS } from '../../constants/theme';

const SON_01_IMAGE = require('../../../assets/products/son-01.png');

const formatVND = (amount: number) =>
  `${Math.round(Number(amount) || 0).toLocaleString('vi-VN')} đ`;

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchProducts = useCallback(async (queryText = '') => {
    try {
      setErrorMsg('');
      const params: Record<string, string> = {};
      if (queryText.trim()) {
        params.search = queryText.trim();
      }
      const res = await api.get<Product[]>('/products', { params });
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch {
      setErrorMsg('Không tải được dữ liệu sơn từ MongoDB. Kiểm tra server và IP.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const featuredProducts = products.filter((p) => Boolean((p as any).isFeatured));
  const displayList = search.trim()
    ? products
    : featuredProducts.length > 0
      ? featuredProducts
      : products;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchProducts(search);
          }}
        />
      }
    >
      {/* Header thương hiệu */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.brandDot}>
            <Text style={styles.brandDotText}>l</Text>
          </View>
          <Text style={styles.brandName}>lớp.</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/notifications')}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Ô tìm kiếm */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm sơn, mã màu..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => fetchProducts(search)}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setSearch('');
              fetchProducts('');
            }}
          >
            <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Banner chính */}
      <View style={styles.heroCard}>
        <Text style={styles.badge}>BỘ SƯU TẬP 01</Text>
        <Text style={styles.heroTitle}>Đổi màu,{'\n'}đổi không gian.</Text>
        <Text style={styles.heroSubtitle}>
          Khám phá bảng màu sống ấm từ dữ liệu trực tiếp trên hệ thống.
        </Text>
        <TouchableOpacity
          style={styles.heroBtn}
          onPress={() => router.push('/(tabs)/palette')}
        >
          <Text style={styles.heroBtnText}>Xem bảng màu →</Text>
        </TouchableOpacity>
      </View>

      {/* Lối tắt chức năng */}
      <View style={styles.quickRow}>
        <TouchableOpacity
          style={styles.quickItem}
          onPress={() =>
            router.push({ pathname: '/(tabs)/store', params: { category: 'noi-that' } })
          }
        >
          <Ionicons name="home-outline" size={20} color={COLORS.primary} />
          <Text style={styles.quickLabel}>Nội thất</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickItem}
          onPress={() =>
            router.push({ pathname: '/(tabs)/store', params: { category: 'ngoai-that' } })
          }
        >
          <Ionicons name="sunny-outline" size={20} color={COLORS.primary} />
          <Text style={styles.quickLabel}>Ngoại thất</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickItem, { backgroundColor: COLORS.accent }]}
          onPress={() => router.push('/(tabs)/palette')}
        >
          <Ionicons name="color-palette-outline" size={20} color={COLORS.primary} />
          <Text style={styles.quickLabel}>Bảng màu</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickItem}
          onPress={() => router.push('/calculator')}
        >
          <Ionicons name="calculator-outline" size={20} color={COLORS.primary} />
          <Text style={styles.quickLabel}>Tính sơn</Text>
        </TouchableOpacity>
      </View>

      {/* Danh sách sản phẩm từ MongoDB */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {search.trim() ? 'Kết quả tìm kiếm' : 'Sơn được yêu thích'}
        </Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/store')}>
          <Text style={styles.seeAll}>Xem tất cả →</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginVertical: 24 }} />
      ) : errorMsg ? (
        <Text style={styles.errorText}>{errorMsg}</Text>
      ) : displayList.length === 0 ? (
        <Text style={styles.emptyText}>Chưa có sản phẩm nào trong MongoDB.</Text>
      ) : (
        <View style={styles.grid}>
          {displayList.map((rawItem, idx) => {
            const item = rawItem as any;
            const itemId = String(item._id ?? item.id ?? idx);
            return (
              <TouchableOpacity
                key={itemId}
                style={styles.productCard}
                onPress={() =>
                  router.push({ pathname: '/product/[id]', params: { id: itemId } })
                }
              >
                <Image
                  source={SON_01_IMAGE}
                  style={styles.productImg}
                  resizeMode="cover"
                />
                <Text style={styles.lineCode}>{item.lineCode || 'LỚP.'}</Text>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.name || 'Sản phẩm sơn Lớp.'}
                </Text>
                <Text style={styles.productPrice}>{formatVND(item.basePrice)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandDotText: { color: COLORS.accent, fontWeight: '800', fontSize: 16 },
  brandName: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    height: 44,
  },
  searchInput: { flex: 1, marginLeft: 8, color: COLORS.textPrimary, fontSize: 14 },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(200, 230, 119, 0.2)',
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginBottom: 10,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', lineHeight: 30 },
  heroSubtitle: { color: '#D6DFD8', fontSize: 13, marginTop: 6, lineHeight: 18 },
  heroBtn: {
    marginTop: 14,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  heroBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  quickRow: { flexDirection: 'row', gap: 8, marginBottom: 18 },
  quickItem: {
    flex: 1,
    backgroundColor: COLORS.softGreen,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 4,
  },
  quickLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  productCard: {
    width: '48.5%',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  productImg: { width: '100%', height: 120, borderRadius: 10, marginBottom: 8 },
  lineCode: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  productName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 2 },
  productPrice: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  errorText: { color: '#B91C1C', fontSize: 13, marginVertical: 12 },
  emptyText: { color: COLORS.textSecondary, fontSize: 13, marginVertical: 12 },
});