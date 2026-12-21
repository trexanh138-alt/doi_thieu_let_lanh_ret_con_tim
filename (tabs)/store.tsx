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
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';
import { Product } from '../../types/models';
import { LopPalette as COLORS } from '../../constants/theme';

const CATEGORIES = [
  { key: '', label: 'Tất cả' },
  { key: 'noi-that', label: 'Nội thất' },
  { key: 'ngoai-that', label: 'Ngoại thất' },
  { key: 'chong-tham', label: 'Chống thấm' },
  { key: 'son-lot', label: 'Sơn lót' },
  { key: 'dung-cu', label: 'Dụng cụ' },
];

const formatVND = (amount: number) => `${amount.toLocaleString('vi-VN')} đ`;

export default function StoreScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const [selectedCategory, setSelectedCategory] = useState<string>(params.category || '');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (params.category !== undefined) {
      setSelectedCategory(params.category);
    }
  }, [params.category]);

  const loadProducts = useCallback(async (cat: string, queryText: string) => {
    try {
      setErrorMsg('');
      const queryParams: Record<string, string> = {};
      if (cat) queryParams.category = cat;
      if (queryText.trim()) queryParams.search = queryText.trim();

      const res = await api.get<Product[]>('/products', { params: queryParams });
      setProducts(res.data);
    } catch {
      setErrorMsg('Không tải được danh sách sản phẩm từ MongoDB.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadProducts(selectedCategory, search);
  }, [selectedCategory, loadProducts]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Cửa hàng sơn</Text>
        <Text style={styles.countText}>{products.length} sản phẩm</Text>
      </View>

      {/* Tìm kiếm */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm tên sơn, mã dòng (ví dụ: LOP-NT)..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => {
            setLoading(true);
            loadProducts(selectedCategory, search);
          }}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setSearch('');
              setLoading(true);
              loadProducts(selectedCategory, '');
            }}
          >
            <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Bộ lọc danh mục */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catRow}
      >
        {CATEGORIES.map((c) => {
          const active = selectedCategory === c.key;
          return (
            <TouchableOpacity
              key={c.key || 'all'}
              style={[styles.catChip, active && styles.catChipActive]}
              onPress={() => setSelectedCategory(c.key)}
            >
              <Text style={[styles.catText, active && styles.catTextActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadProducts(selectedCategory, search);
            }}
          />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 28 }} />
        ) : errorMsg ? (
          <Text style={styles.errorText}>{errorMsg}</Text>
        ) : products.length === 0 ? (
          <Text style={styles.emptyText}>Không có sản phẩm nào khớp bộ lọc hiện tại.</Text>
        ) : (
          <View style={styles.grid}>
            {products.map((item) => (
              <TouchableOpacity
                key={item._id}
                style={styles.card}
                onPress={() =>
                  router.push({ pathname: '/product/[id]', params: { id: item._id } })
                }
              >
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.img} />
                ) : (
                  <View style={[styles.img, styles.placeholder]}>
                    <Text style={styles.placeholderText}>{item.lineCode}</Text>
                  </View>
                )}
                <Text style={styles.lineCode}>{item.lineCode}</Text>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.spec} numberOfLines={1}>
                  {item.coveragePerLiter} m²/L · {item.recommendedCoats} lớp
                </Text>
                <Text style={styles.price}>{formatVND(item.basePrice)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  countText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 42,
    marginBottom: 10,
  },
  searchInput: { flex: 1, marginLeft: 8, color: COLORS.textPrimary, fontSize: 13 },
  catRow: { paddingHorizontal: 16, gap: 8, paddingBottom: 10, alignItems: 'center' },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 34,
    justifyContent: 'center',
  },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  catTextActive: { color: '#FFFFFF' },
  listContent: { paddingHorizontal: 16, paddingBottom: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: {
    width: '48.5%',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  img: { width: '100%', height: 115, borderRadius: 10, marginBottom: 8 },
  placeholder: {
    backgroundColor: COLORS.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { color: COLORS.primary, fontWeight: '800', fontSize: 12 },
  lineCode: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 2 },
  spec: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  price: { fontSize: 13, fontWeight: '800', color: COLORS.primary, marginTop: 6 },
  errorText: { color: '#B91C1C', fontSize: 13, marginTop: 12 },
  emptyText: { color: COLORS.textSecondary, fontSize: 13, marginTop: 12 },
});