import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  Card,
  Title,
  TextInput,
  Button,
  
  ActivityIndicator,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { Customer } from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';

const AddCustomerScreen = () => {
  const [loading, setLoading] = useState(false);
  const { colors } = useTheme();
  const [formData, setFormData] = useState({
    ename: '',
    uname: '',
    email: '',
    number: '',
    trn: '',
  });
  // Using custom color utility instead of react-native-paper theme
  
  const navigation = useNavigation();

  const handleSubmit = async () => {
    if (!formData.ename) {
      showMessage({
        message: 'Error',
        description: 'English name is required',
        type: 'danger',
      });
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.createCustomer(formData);
      if (response.success) {
        showMessage({
          message: 'Success',
          description: 'Customer created successfully',
          type: 'success',
        });
        navigation.goBack();
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to create customer',
        type: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <Header title="Add Customer" showBack />
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Title style={styles.headerTitle}>Add New Customer</Title>
          </View>

      <Card style={styles.card}>
        <Card.Content>
          <TextInput
            label="English Name *"
            value={formData.ename}
            onChangeText={(text) => setFormData({ ...formData, ename: text })}
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Urdu Name"
            value={formData.uname}
            onChangeText={(text) => setFormData({ ...formData, uname: text })}
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Email"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <TextInput
            label="Phone Number"
            value={formData.number}
            onChangeText={(text) => setFormData({ ...formData, number: text })}
            mode="outlined"
            keyboardType="phone-pad"
            style={styles.input}
          />

          <TextInput
            label="TRN"
            value={formData.trn}
            onChangeText={(text) => setFormData({ ...formData, trn: text })}
            mode="outlined"
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
            style={styles.button}
          >
            Create Customer
          </Button>
        </Card.Content>
      </Card>
        </View>
      </ScrollView>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  input: {
    marginBottom: 16,
    backgroundColor: colors.surface,
  },
  button: {
    marginTop: 8,
    borderRadius: 8,
  },
});

export default AddCustomerScreen;
