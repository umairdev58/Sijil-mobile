import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Text, Dimensions } from 'react-native';
import { Title, Paragraph, TextInput, Button, Chip, Card, ActivityIndicator } from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../components/Header';
import apiService, { Supplier } from '../services/api';
import { showMessage } from 'react-native-flash-message';

const SupplierDetailsScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const supplierId = (route.params as any)?.supplierId;

  const [supplierData, setSupplierData] = useState<Supplier | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', number: '', trn: '' });
  const styles = createStyles(colors);

  useEffect(() => {
    if (supplierId) {
      loadDetails();
    }
  }, [supplierId]);

  const loadDetails = async () => {
    try {
      setLoading(true);
      // For now, we'll use the getSuppliers endpoint and filter
      const response = await apiService.getSuppliers(1, 100);
      if (response.success) {
        const foundSupplier = response.data.find((s: Supplier) => s._id === supplierId);
        if (foundSupplier) {
          setSupplierData(foundSupplier);
          setForm({
            name: foundSupplier.name || foundSupplier.ename || foundSupplier.uname || foundSupplier.companyName || '',
            email: foundSupplier.email || '',
            number: foundSupplier.number || '',
            trn: foundSupplier.trn || '',
          });
        }
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch supplier details',
        type: 'danger',
      });
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!supplierData) {
    return (
      <View style={styles.container}>
        <Header title="Supplier Details" showBack />
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>Supplier Not Found</Title>
            <Paragraph style={styles.paragraph}>The supplier you're looking for doesn't exist.</Paragraph>
            <Button mode="contained" onPress={() => navigation.goBack()} style={styles.button}>
              Go Back
            </Button>
          </Card.Content>
        </Card>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header 
        title="Supplier Details" 
        showBack
        rightAction={!editing ? {
          icon: 'pencil',
          onPress: () => setEditing(true)
        } : {
          icon: 'check',
          onPress: handleSave
        }}
      />
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Modern Header Section */}
          <View style={styles.headerSection}>
            <View style={styles.supplierHeader}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>
                  {(form.name || 'S').split(' ').map(n => n.charAt(0)).join('')}
                </Text>
              </View>
              <View style={styles.supplierInfo}>
                <Text style={styles.supplierName}>{form.name}</Text>
                <View style={styles.statusContainer}>
                  <Chip 
                    mode="flat" 
                    style={styles.statusChip}
                    textStyle={styles.statusText}
                  >
                    Active Supplier
                  </Chip>
                </View>
              </View>
            </View>
            
            {!editing && (
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={handleDelete}
                >
                  <MaterialCommunityIcons name="delete" size={16} color={colors.error} />
                  <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Contact Information Card */}
          <Card style={styles.infoCard}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="email" size={20} color={colors.primary} />
                <Text style={styles.cardTitle}>Contact Information</Text>
              </View>
              
              <View style={styles.infoGrid}>
                {form.email && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabel}>
                      <MaterialCommunityIcons name="email-outline" size={16} color={colors.onSurfaceVariant} />
                      <Text style={styles.labelText}>Email</Text>
                    </View>
                    {editing ? (
                      <TextInput
                        value={form.email}
                        onChangeText={(text) => setForm({ ...form, email: text })}
                        mode="outlined"
                        keyboardType="email-address"
                        style={styles.input}
                        dense
                      />
                    ) : (
                      <Text style={styles.infoValue}>{form.email}</Text>
                    )}
                  </View>
                )}
                
                {form.number && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabel}>
                      <MaterialCommunityIcons name="phone-outline" size={16} color={colors.onSurfaceVariant} />
                      <Text style={styles.labelText}>Phone</Text>
                    </View>
                    {editing ? (
                      <TextInput
                        value={form.number}
                        onChangeText={(text) => setForm({ ...form, number: text })}
                        mode="outlined"
                        keyboardType="phone-pad"
                        style={styles.input}
                        dense
                      />
                    ) : (
                      <Text style={styles.infoValue}>{form.number}</Text>
                    )}
                  </View>
                )}
                
                {form.trn && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabel}>
                      <MaterialCommunityIcons name="card-account-details-outline" size={16} color={colors.onSurfaceVariant} />
                      <Text style={styles.labelText}>TRN</Text>
                    </View>
                    {editing ? (
                      <TextInput
                        value={form.trn}
                        onChangeText={(text) => setForm({ ...form, trn: text })}
                        mode="outlined"
                        style={styles.input}
                        dense
                      />
                    ) : (
                      <Text style={styles.infoValue}>{form.trn}</Text>
                    )}
                  </View>
                )}
              </View>
            </Card.Content>
          </Card>

          {/* Supplier Information Card */}
          <Card style={styles.infoCard}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="truck" size={20} color={colors.primary} />
                <Text style={styles.cardTitle}>Supplier Information</Text>
              </View>
              
              <View style={styles.infoGrid}>
                <View style={styles.infoRow}>
                  <View style={styles.infoLabel}>
                    <MaterialCommunityIcons name="account" size={16} color={colors.onSurfaceVariant} />
                    <Text style={styles.labelText}>Supplier Name</Text>
                  </View>
                  {editing ? (
                    <TextInput
                      value={form.name}
                      onChangeText={(text) => setForm({ ...form, name: text })}
                      mode="outlined"
                      style={styles.input}
                      dense
                    />
                  ) : (
                    <Text style={styles.infoValue}>{form.name}</Text>
                  )}
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
};

const { width } = Dimensions.get('window');

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  
  // Modern Header Section
  headerSection: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  supplierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  supplierInfo: {
    flex: 1,
  },
  supplierName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.onSurface,
    marginBottom: 8,
  },
  statusContainer: {
    alignSelf: 'flex-start',
  },
  statusChip: {
    backgroundColor: colors.success + '20',
  },
  statusText: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.primary + '10',
    borderWidth: 1,
    borderColor: colors.primary + '20',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  deleteButton: {
    backgroundColor: colors.error + '10',
    borderColor: colors.error + '20',
  },
  
  // Information Cards
  infoCard: {
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onSurface,
  },
  infoGrid: {
    gap: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  labelText: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: colors.onSurface,
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  input: {
    backgroundColor: colors.surface,
    flex: 2,
  },
  
  // Legacy styles for compatibility
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.onSurface,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: colors.onSurfaceVariant,
    marginBottom: 16,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    color: colors.onSurfaceVariant,
  },
  value: {
    color: colors.onSurface,
  },
  actionBtn: {
    marginTop: 8,
  },
  deleteBtn: {
    marginTop: 8,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  button: {
    marginTop: 16,
  },
  paragraph: {
    color: colors.onSurfaceVariant,
  },
});

export default SupplierDetailsScreen;
