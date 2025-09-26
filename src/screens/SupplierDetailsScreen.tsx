import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Title, Paragraph, TextInput, Button, Chip } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../components/Header';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';
import apiService, { Supplier } from '../services/api';
import { showMessage } from 'react-native-flash-message';

const SupplierDetailsScreen = () => {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const supplierId = (route.params as any)?.supplierId;

  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', number: '', trn: '' });
  const styles = createStyles(colors);

  useEffect(() => {
    if (supplierId) {
      loadDetails();
    }
  }, [supplierId]);

  const loadDetails = async () => {
    try {
      const res = await apiService.getSupplierById(supplierId);
      if (res.success && res.data) {
        const s = res.data as any;
        setSupplier(s);
        setForm({
          name: s.name || s.ename || s.uname || s.companyName || '',
          email: s.email || '',
          number: s.number || '',
          trn: s.trn || '',
        });
      }
    } catch (e) {
      showMessage({ message: 'Failed to load supplier', type: 'danger' });
    }
  };

  const handleSave = async () => {
    if (!supplierId) return;
    try {
      const payload: any = {};
      if (form.name) payload.name = form.name;
      if (form.email) payload.email = form.email;
      if (form.number) payload.number = form.number;
      if (form.trn) payload.trn = form.trn;
      const res = await apiService.updateSupplier(supplierId, payload);
      if (res.success) {
        showMessage({ message: 'Supplier updated', type: 'success' });
        setEditing(false);
        loadDetails();
      } else {
        showMessage({ message: res.message || 'Failed to update supplier', type: 'danger' });
      }
    } catch (e) {
      showMessage({ message: 'Failed to update supplier', type: 'danger' });
    }
  };

  const handleDelete = () => {
    if (!supplierId) return;
    Alert.alert('Delete Supplier', 'Are you sure you want to delete this supplier?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: confirmDelete },
    ]);
  };

  const confirmDelete = async () => {
    try {
      const res = await apiService.deleteSupplier(supplierId);
      if (res.success) {
        showMessage({ message: 'Supplier deleted', type: 'success' });
        navigation.goBack();
      } else {
        showMessage({ message: 'Failed to delete supplier', type: 'danger' });
      }
    } catch (e) {
      showMessage({ message: 'Failed to delete supplier', type: 'danger' });
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Supplier Details"
        showBack
        rightAction={!editing ? { icon: 'pencil', onPress: () => setEditing(true) } : { icon: 'check', onPress: handleSave }}
      />
      <ScrollView style={styles.content}>
        <Title style={styles.title}>{form.name || 'Supplier'}</Title>
        <Paragraph style={styles.subtitle}>View or edit supplier information</Paragraph>

        {editing ? (
          <>
            <TextInput label="Name" value={form.name} onChangeText={(t) => setForm({ ...form, name: t })} mode="outlined" style={styles.input} />
            <TextInput label="Email" value={form.email} onChangeText={(t) => setForm({ ...form, email: t })} mode="outlined" style={styles.input} />
            <TextInput label="Phone" value={form.number} onChangeText={(t) => setForm({ ...form, number: t })} mode="outlined" style={styles.input} />
            <TextInput label="TRN" value={form.trn} onChangeText={(t) => setForm({ ...form, trn: t })} mode="outlined" style={styles.input} />
          </>
        ) : (
          <>
            <Paragraph style={styles.field}><Paragraph style={styles.label}>Email: </Paragraph><Paragraph style={styles.value}>{form.email || '-'}</Paragraph></Paragraph>
            <Paragraph style={styles.field}><Paragraph style={styles.label}>Phone: </Paragraph><Paragraph style={styles.value}>{form.number || '-'}</Paragraph></Paragraph>
            <Paragraph style={styles.field}><Paragraph style={styles.label}>TRN: </Paragraph><Paragraph style={styles.value}>{form.trn || '-'}</Paragraph></Paragraph>
          </>
        )}

        {!editing && (
          <Button mode="contained" onPress={() => setEditing(true)} style={styles.actionBtn}>
            Edit
          </Button>
        )}
        <Button mode="outlined" onPress={handleDelete} style={styles.deleteBtn}>
          Delete Supplier
        </Button>
      </ScrollView>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: 4 },
  subtitle: { fontSize: 16, color: colors.textSecondary, marginBottom: 16 },
  input: { marginBottom: 12, backgroundColor: colors.surface },
  field: { marginBottom: 12 },
  label: { color: colors.textSecondary },
  value: { color: colors.text },
  actionBtn: { marginTop: 8 },
  deleteBtn: { marginTop: 8 },
});

export default SupplierDetailsScreen;
