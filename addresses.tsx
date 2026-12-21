import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LopPalette as COLORS } from '../constants/theme';

interface AddressItem {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  fullAddress: string;
  isDefault?: boolean;
}

export default function AddressesScreen() {
  const [addresses, setAddresses] = useState<AddressItem[]>([
    {
      id: '1',
      label: 'Nhà riêng',
      recipientName: 'Nguyễn Minh An',
      phone: '090 123 4567',
      fullAddress: '24 Nguyễn Gia Trí, Bình Thạnh, TP.HCM',
      isDefault: true,
    },
  ]);

  const [label, setLabel] = useState('Công trình');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  const handleAddAddress = () => {
    if (!recipientName.trim() || !phone.trim() || !fullAddress.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên người nhận, số điện thoại và địa chỉ.');
      return;
    }

    setAddresses((prev) => [
      {
        id: String(Date.now()),
        label: label.trim() || 'Địa chỉ mới',
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        fullAddress: fullAddress.trim(),
      },
      ...prev,
    ]);
    setRecipientName('');
    setPhone('');
    setFullAddress('');
  };

  const handleSetDefault = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sổ địa chỉ</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {addresses.map((addr) => (
          <TouchableOpacity
            key={addr.id}
            style={[styles.addrCard, addr.isDefault && styles.addrCardActive]}
            onPress={() => handleSetDefault(addr.id)}
          >
            <View style={styles.row}>
              <Text style={styles.labelTag}>{addr.label}</Text>
              {addr.isDefault && <Text style={styles.defaultBadge}>Mặc định</Text>}
            </View>
            <Text style={styles.name}>
              {addr.recipientName} · {addr.phone}
            </Text>
            <Text style={styles.addrText}>{addr.fullAddress}</Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>Thêm địa chỉ mới</Text>
        <View style={styles.formCard}>
          <TextInput
            style={styles.input}
            placeholder="Nhãn địa chỉ (VD: Nhà riêng, Công trình)"
            placeholderTextColor={COLORS.textSecondary}
            value={label}
            onChangeText={setLabel}
          />
          <TextInput
            style={styles.input}
            placeholder="Họ và tên người nhận"
            placeholderTextColor={COLORS.textSecondary}
            value={recipientName}
            onChangeText={setRecipientName}
          />
          <TextInput
            style={styles.input}
            placeholder="Số điện thoại"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <TextInput
            style={styles.input}
            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
            placeholderTextColor={COLORS.textSecondary}
            value={fullAddress}
            onChangeText={setFullAddress}
          />
          <TouchableOpacity style={styles.saveBtn} onPress={handleAddAddress}>
            <Text style={styles.saveBtnText}>Lưu địa chỉ</Text>
          </TouchableOpacity>
        </View>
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
  addrCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  addrCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.softGreen },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  labelTag: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  defaultBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  name: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  addrText: { fontSize: 12, color: COLORS.textSecondary },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 6 },
  formCard: {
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
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});