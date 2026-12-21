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
import { api } from '../../services/api';
import { PaintColor } from '../../types/models';
import { LopPalette as COLORS } from '../../constants/theme';

const COLOR_GROUPS = [
  { key: '', label: 'Tất cả' },
  { key: 'whites-creams', label: 'Trắng & Kem' },
  { key: 'greens-nature', label: 'Xanh & Thiên nhiên' },
  { key: 'earthy-warm', label: 'Đất & Ấm áp' },
  { key: 'neutrals-dark', label: 'Trung tính & Đậm' },
];

export default function PaletteScreen() {
  const [group, setGroup] = useState('');
  const [colors, setColors] = useState<PaintColor[]>([]);
  const [selectedColor, setSelectedColor] = useState<PaintColor | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadColors = useCallback(async (selectedGroup: string) => {
    try {
      const params: Record<string, string> = {};
      if (selectedGroup) params.group = selectedGroup;
      const res = await api.get<PaintColor[]>('/colors', { params });
      setColors(res.data);
      if (res.data.length > 0) {
        setSelectedColor((prev) =>
          prev && res.data.some((c) => c._id === prev._id) ? prev : res.data[0]
        );
      } else {
        setSelectedColor(null);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadColors(group);
  }, [group, loadColors]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Bảng màu Lớp.</Text>
        <Text style={styles.count}>{colors.length} màu</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.groupRow}
      >
        {COLOR_GROUPS.map((g) => {
          const active = group === g.key;
          return (
            <TouchableOpacity
              key={g.key || 'all'}
              style={[styles.groupChip, active && styles.groupChipActive]}
              onPress={() => setGroup(g.key)}
            >
              <Text style={[styles.groupText, active && styles.groupTextActive]}>
                {g.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadColors(group);
            }}
          />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 28 }} />
        ) : colors.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có mã màu nào trong MongoDB.</Text>
        ) : (
          <View style={styles.grid}>
            {colors.map((item) => {
              const isSelected = selectedColor?._id === item._id;
              return (
                <TouchableOpacity
                  key={item._id}
                  style={[styles.swatchCard, isSelected && styles.swatchCardActive]}
                  onPress={() => setSelectedColor(item)}
                >
                  <View style={[styles.swatchBox, { backgroundColor: item.hex }]} />
                  <Text style={styles.colorCode}>{item.code}</Text>
                  <Text style={styles.colorName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.hexText}>{item.hex}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {selectedColor && (
          <View style={styles.previewCard}>
            <View style={[styles.previewCircle, { backgroundColor: selectedColor.hex }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.previewTitle}>
                {selectedColor.name} · {selectedColor.code}
              </Text>
              <Text style={styles.previewSub}>
                Mã HEX: {selectedColor.hex} · Ánh: {(selectedColor as any).undertone || 'Ấm nhẹ'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.applyBtn}
              onPress={() => router.push('/(tabs)/store')}
            >
              <Text style={styles.applyText}>Chọn sơn →</Text>
            </TouchableOpacity>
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
  count: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  groupRow: { paddingHorizontal: 16, gap: 8, paddingBottom: 10, alignItems: 'center' },
  groupChip: {
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 99,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  groupChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  groupText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  groupTextActive: { color: COLORS.primary, fontWeight: '700' },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  swatchCard: {
    width: '31.8%',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  swatchCardActive: { borderColor: COLORS.primary, borderWidth: 2 },
  swatchBox: {
    height: 64,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  colorCode: { fontSize: 10, fontWeight: '800', color: COLORS.textSecondary },
  colorName: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, marginTop: 1 },
  hexText: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2 },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 8,
  },
  previewCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
  },
  previewTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  previewSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  applyBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  applyText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  emptyText: { color: COLORS.textSecondary, fontSize: 13, marginTop: 12 },
});