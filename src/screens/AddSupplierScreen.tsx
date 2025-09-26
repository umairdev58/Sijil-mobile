import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Title, Paragraph, TextInput, Button, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';
import apiService from '../services/api';
import { showMessage } from 'react-native-flash-message';

const AddSupplierScreen = () => {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const [form, setForm] = useState({ name: '', email: '', number: '', trn: '' });
  const [submitting, setSubmitting] = useState(false);
  const styles = createStyles(colors);

  const handleSave = async () => {
    if (!form.name.trim()) {
      showMessage({ message: 'Supplier name is required', type: 'danger' });
      return;
    }
    try {
      setSubmitting(true);
      const payload: any = {
        name: form.name.trim(),
        ename: form.name.trim(),
        companyName: form.name.trim(),
        isActive: true,
      };
      if (form.email) payload.email = form.email.trim();
      if (form.number) payload.number = form.number.trim();
      if (form.trn) payload.trn = form.trn.trim();

      const res = await apiService.createSupplier(payload);
      if (res.success) {
        showMessage({ message: 'Supplier created', type: 'success' });
        navigation.goBack();
      } else {
        showMessage({ message: res.message || 'Failed to create supplier', type: 'danger' });
      }
    } catch (e: any) {
      const serverMsg = e?.response?.data?.message || e?.message;
      showMessage({ message: serverMsg || 'Failed to create supplier', type: 'danger' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Add Supplier" showBack />
      <View style={styles.content}>
        <Title style={styles.title}>New Supplier</Title>
        <Paragraph style={styles.subtitle}>Enter supplier details</Paragraph>

        <TextInput
          label="Name"
          value={form.name}
          onChangeText={(t) => setForm({ ...form, name: t })}
          mode="outlined"
          style={styles.input}
        />
        <TextInput
          label="Email"
          value={form.email}
          onChangeText={(t) => setForm({ ...form, email: t })}
          mode="outlined"
          style={styles.input}
          keyboardType="email-address"
        />
        <TextInput
          label="Phone"
          value={form.number}
          onChangeText={(t) => setForm({ ...form, number: t })}
          mode="outlined"
          style={styles.input}
          keyboardType="phone-pad"
        />
        <TextInput
          label="TRN"
          value={form.trn}
          onChangeText={(t) => setForm({ ...form, trn: t })}
          mode="outlined"
          style={styles.input}
        />

        <Button mode="contained" onPress={handleSave} disabled={submitting}>
          {submitting ? 'Saving...' : 'Save Supplier'}
        </Button>
      </View>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: 4 },
  subtitle: { fontSize: 16, color: colors.textSecondary, marginBottom: 16 },
  input: { marginBottom: 12, backgroundColor: colors.surface },
});

export default AddSupplierScreen;
