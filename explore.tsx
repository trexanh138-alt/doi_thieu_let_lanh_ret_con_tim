import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { PaintColor } from '../types/models';
import { LopPalette as COLORS } from '../constants/theme';

export default function ExploreScreen() {
  const [colors, setColors] = useState<PaintColor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get<PaintColor[]>('/colors');
        if (active && Array.isArray(res.data)) {
          setColors(res.data.slice(0, 6));
        }
      } catch {
        if (active) setColors([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Khám phá không gian</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.banner}>
          <Text style={styles.badge}>PHỐI MÀU GỢI Ý</Text>
          <Text style={styles.bannerTitle}>Chọn sắc độ trước khi tính thùng sơn</Text>
          <Text style={styles.bannerSub}>
            Xem bảng màu thực tế từ hệ thống rồi tính lượng sơn sát diện tích phòng.
          </Text>
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.lightBtn}
              onPress={() => router.push('/(tabs)/palette')}
            >
              <Text style={styles.lightBtnText}>Bảng màu</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.accentBtn}
              onPress={() => router.push('/calculator')}
            >
              <Text style={styles.accentBtnText}>Tính sơn ngay →</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.secRow}>
          <Text style={styles.secTitle}>Màu nổi bật từ hệ thống</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/palette')}>
            <Text style={styles.link}>Tất cả →</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 16 }} />
        ) : (
          <View style={styles.swatchStrip}>
            {colors.map((c) => (
              <TouchableOpacity
                key={c._id}
                style={styles.swatchItem}
                onPress={() => router.push('/(tabs)/palette')}
              >
                <View style={[styles.box, { backgroundColor: c.hex }]} />
                <Text style={styles.code}>{c.code}</Text>
                <Text style={styles.cname} numberOfLines={1}>
                  {c.name}
                </Text>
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
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: 18,
    gap: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(200, 230, 119, 0.2)',
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  bannerTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  bannerSub: { color: '#D6DFD8', fontSize: 12, lineHeight: 18 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  lightBtn: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  lightBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
  accentBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  accentBtnText: { color: COLORS.primary, fontWeight: '800', fontSize: 12 },
  secRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  secTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  link: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  swatchStrip: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  swatchItem: {
    width: '31.8%',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  box: { height: 54, borderRadius: 8, marginBottom: 6 },
  code: { fontSize: 10, fontWeight: '800', color: COLORS.textSecondary },
  cname: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, marginTop: 1 },
});