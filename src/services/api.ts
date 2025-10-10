import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Buffer } from 'buffer';

const API_BASE_URL = 'http://192.168.10.79:8000/api'; // Your computer's IP address
// const API_BASE_URL = 'http://13.233.143.160/api'; // EC2 IP address
// const API_BASE_URL = 'http://10.0.2.2:8000/api'; // For Android emulator
// const API_BASE_URL = 'http://localhost:8000/api'; // For iOS simulator

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface Customer {
  _id: string;
  ename: string;
  uname?: string;
  email?: string;
  number?: string;
  trn?: string;
  isActive: boolean;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
  fullName?: string;
}

export interface Sales {
  _id: string;
  customer: string;
  containerNo: string;
  supplier: string;
  invoiceDate: string;
  invoiceNumber: string;
  product: string;
  marka: string;
  description: string;
  return: number;
  quantity: number;
  rate: number;
  vatPercentage: number;
  vatAmount: number;
  discount: number;
  amount: number;
  dueDate: string;
  receivedAmount: number;
  outstandingAmount: number;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'overdue';
  lastPaymentDate?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// New interfaces for Freight and Transport
export interface FreightInvoice {
  _id: string;
  invoice_number: string;
  amount_pkr: number;
  conversion_rate: number;
  amount_aed: number;
  agent: string;
  invoice_date: string;
  note?: string;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'overdue';
  total_paid: number;
  outstanding_amount: number;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FreightPayment {
  _id: string;
  freight_invoice: string;
  amount: number;
  payment_date: string;
  payment_type: 'partial' | 'full';
  note?: string;
  createdBy: string;
  createdAt: string;
}

export interface TransportInvoice {
  _id: string;
  invoice_number: string;
  amount_pkr: number;
  conversion_rate: number;
  amount_aed: number;
  agent: string;
  invoice_date: string;
  note?: string;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'overdue';
  total_paid: number;
  outstanding_amount: number;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransportPayment {
  _id: string;
  transport_invoice: string;
  amount: number;
  payment_date: string;
  payment_type: 'partial' | 'full';
  note?: string;
  createdBy: string;
  createdAt: string;
}

// Dubai Transport and Clearance interfaces
export interface DubaiTransportInvoice {
  _id: string;
  invoice_number: string;
  amount_pkr: number;
  conversion_rate: number;
  amount_aed: number;
  agent: string;
  invoice_date: string;
  note?: string;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'overdue';
  total_paid: number;
  outstanding_amount: number;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DubaiTransportPayment {
  _id: string;
  dubai_transport_invoice: string;
  amount: number;
  payment_date: string;
  payment_type: 'partial' | 'full';
  note?: string;
  createdBy: string;
  createdAt: string;
}

export interface DubaiClearanceInvoice {
  _id: string;
  invoice_number: string;
  amount_pkr: number;
  conversion_rate: number;
  amount_aed: number;
  agent: string;
  invoice_date: string;
  note?: string;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'overdue';
  total_paid: number;
  outstanding_amount: number;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DubaiClearancePayment {
  _id: string;
  dubai_clearance_invoice: string;
  amount: number;
  payment_date: string;
  payment_type: 'partial' | 'full';
  note?: string;
  createdBy: string;
  createdAt: string;
}

// Daily Ledger interfaces
export interface DailyLedger {
  _id: string;
  date: string;
  opening_cash: number;
  opening_bank: number;
  receipts_cash: number;
  receipts_bank: number;
  payments_cash: number;
  payments_bank: number;
  auto_sales_inflow: number;
  notes?: string;
  closing_cash: number;
  closing_bank: number;
  is_closed: boolean;
  created_at: string;
  updated_at: string;
}

export interface LedgerEntry {
  _id: string;
  ledger_date: string;
  type: 'receipt' | 'payment';
  mode: 'cash' | 'bank';
  description: string;
  amount: number;
  reference_type?: 'manual' | 'sales_payment' | 'purchase_payment';
  reference_id?: string;
  reference_model?: 'Sales' | 'Purchase';
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// Container Statement interfaces
export interface ContainerStatementProduct {
  srNo: number;
  product: string;
  quantity: number;
  unitPrice: number;
  amountWithoutVAT: number;
}

export interface ContainerStatementExpense {
  _id: string;
  description: string;
  amount: number;
}

export interface ContainerStatement {
  _id: string;
  containerNo: string;
  products: ContainerStatementProduct[];
  expenses: ContainerStatementExpense[];
  grossSale: number;
  totalExpenses: number;
  netSale: number;
  totalQuantity: number;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface Supplier {
  _id: string;
  name?: string;
  ename?: string;
  uname?: string;
  companyName?: string;
  email?: string;
  number?: string;
  trn?: string;
  isActive: boolean;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<{ success: boolean; message?: string; token?: string; user?: User }> {
    const response: AxiosResponse = await this.api.post('/auth/login', credentials);
    return response.data;
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response: AxiosResponse = await this.api.get('/auth/me');
    return response.data;
  }

  // Customer endpoints
  async getCustomers(page = 1, limit = 10, search = '', isActive = ''): Promise<{ success: boolean; data: Customer[]; pagination: any }> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (isActive !== '') params.append('isActive', isActive);
    
    const response: AxiosResponse = await this.api.get(`/customers?${params.toString()}`);
    return response.data;
  }

  async createCustomer(customerData: { ename: string; uname?: string; email?: string; number?: string; trn?: string }): Promise<ApiResponse<Customer>> {
    const response: AxiosResponse = await this.api.post('/customers', customerData);
    return response.data;
  }

  async updateCustomer(id: string, customerData: Partial<Customer>): Promise<ApiResponse<Customer>> {
    const response: AxiosResponse = await this.api.put(`/customers/${id}`, customerData);
    return response.data;
  }

  async deleteCustomer(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/customers/${id}`);
    return response.data;
  }

  // Sales endpoints
  async getSales(page = 1, limit = 10): Promise<{ success: boolean; data: Sales[]; pagination: any }> {
    const token = await AsyncStorage.getItem('token');
    const response: AxiosResponse = await this.api.get(`/sales?page=${page}&limit=${limit}` , {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  }

  async getSalesStatistics(): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.get('/sales/statistics');
    return response.data;
  }

  async getCustomerOutstanding(filters: any = {}): Promise<{ success: boolean; data: any[]; pagination: any; summary: any }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response: AxiosResponse = await this.api.get(`/sales/customer-outstanding?${params.toString()}`);
    return response.data;
  }

  // Get all transactions for a specific customer using existing sales endpoint
  async getCustomerTransactions(customerName: string, page = 1, limit = 20): Promise<{ success: boolean; data: any[]; pagination: any; summary: any }> {
    const response: AxiosResponse = await this.api.get(`/sales?page=${page}&limit=${limit}&customer=${encodeURIComponent(customerName)}`);
    return response.data;
  }

  // Download PDF
  async downloadCustomerOutstandingPDF(filters: any = {}): Promise<void> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await this.api.get(`/sales/customer-outstanding/pdf?${params.toString()}`, {
        responseType: 'arraybuffer',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      // Create a temporary file path
      const fileName = `customer-outstanding.pdf`;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      // Convert arraybuffer to base64 using Buffer
      const buffer = Buffer.from(response.data);
      const base64Data = buffer.toString('base64');
      
      // Write file using FileSystem with base64 encoding
      await FileSystem.writeAsStringAsync(fileUri, base64Data, {
        encoding: 'base64',
      });
      
      // Check if sharing is available and share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        throw new Error('Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw error;
    }
  }

  // Get customer by ID
  async getCustomerById(id: string): Promise<ApiResponse<Customer>> {
    const response: AxiosResponse = await this.api.get(`/customers/${id}`);
    return response.data;
  }

  // Create sale
  async createSale(saleData: {
    customer: string;
    containerNo: string;
    supplier: string;
    invoiceDate: string;
    product: string;
    marka: string;
    description: string;
    quantity: number;
    rate: number;
    vatPercentage?: number;
    discount?: number;
    dueDate: string;
  }): Promise<ApiResponse<Sales>> {
    const response: AxiosResponse = await this.api.post('/sales', saleData);
    return response.data;
  }

  // Update sale
  async updateSale(id: string, saleData: any): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.put(`/sales/${id}`, saleData);
    return response.data;
  }

  // Delete sale
  async deleteSale(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/sales/${id}`);
    return response.data;
  }

  // Get sale by ID
  async getSaleById(id: string): Promise<ApiResponse<any>> {
    const token = await AsyncStorage.getItem('token');
    const response: AxiosResponse = await this.api.get(`/sales/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  }

  // Sales payments
  async addSalePayment(id: string, paymentData: {
    amount: number;
    payment_date: string;
    payment_type: 'partial' | 'full';
    note?: string;
  }): Promise<ApiResponse<any>> {
    const mapped = {
      amount: paymentData.amount,
      paymentType: paymentData.payment_type,
      paymentDate: paymentData.payment_date,
      notes: paymentData.note,
    } as any;
    const token = await AsyncStorage.getItem('token');
    const response: AxiosResponse = await this.api.post(`/sales/${id}/payments`, mapped, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }

  async getSalePaymentHistory(id: string): Promise<ApiResponse<any[]>> {
    const token = await AsyncStorage.getItem('token');
    const response: AxiosResponse = await this.api.get(`/sales/${id}/payments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }

  // Get sales with filters
  async getSalesWithFilters(filters: any = {}): Promise<{ success: boolean; data: any[]; pagination: any }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const token = await AsyncStorage.getItem('token');
    const response: AxiosResponse = await this.api.get(`/sales?${params.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  }

  // Get sales report
  async getSalesReport(filters: any = {}): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response: AxiosResponse = await this.api.get(`/sales/report?${params.toString()}`);
    return response.data;
  }

  // Get purchases
  async getPurchases(page = 1, limit = 10): Promise<{ success: boolean; data: any[]; pagination: any }> {
    const response: AxiosResponse = await this.api.get(`/purchases?page=${page}&limit=${limit}`);
    return response.data;
  }

  // Create purchase
  async createPurchase(purchaseData: any): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.post('/purchases', purchaseData);
    return response.data;
  }

  // Update purchase
  async updatePurchase(id: string, purchaseData: any): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.put(`/purchases/${id}`, purchaseData);
    return response.data;
  }

  // Delete purchase
  async deletePurchase(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/purchases/${id}`);
    return response.data;
  }

  // Get purchase by ID
  async getPurchaseById(id: string): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.get(`/purchases/${id}`);
    return response.data;
  }

  // Get purchase statistics
  async getPurchaseStatistics(): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.get('/purchases/statistics');
    return response.data;
  }

  // Get users
  async getUsers(page = 1, limit = 10): Promise<{ success: boolean; data: any[]; pagination: any }> {
    const response: AxiosResponse = await this.api.get(`/users?page=${page}&limit=${limit}`);
    return response.data;
  }

  // Create user
  async createUser(userData: any): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.post('/users', userData);
    return response.data;
  }

  // Update user
  async updateUser(id: string, userData: any): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.put(`/users/${id}`, userData);
    return response.data;
  }

  // Delete user
  async deleteUser(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/users/${id}`);
    return response.data;
  }

  // Get user by ID
  async getUserById(id: string): Promise<ApiResponse<any>> {
    const response: AxiosResponse = await this.api.get(`/users/${id}`);
    return response.data;
  }

  // Supplier endpoints
  async getSuppliers(page = 1, limit = 10): Promise<{ success: boolean; data: Supplier[]; pagination: any }> {
    const response: AxiosResponse = await this.api.get(`/suppliers?page=${page}&limit=${limit}`);
    return response.data;
  }

  async createSupplier(supplierData: { name: string; email?: string; number?: string; trn?: string }): Promise<ApiResponse<Supplier>> {
    const response: AxiosResponse = await this.api.post('/suppliers', supplierData);
    return response.data;
  }

  async updateSupplier(id: string, supplierData: Partial<Supplier>): Promise<ApiResponse<Supplier>> {
    const response: AxiosResponse = await this.api.put(`/suppliers/${id}`, supplierData);
    return response.data;
  }

  async deleteSupplier(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/suppliers/${id}`);
    return response.data;
  }

  async getSupplierById(id: string): Promise<ApiResponse<Supplier>> {
    const response: AxiosResponse = await this.api.get(`/suppliers/${id}`);
    return response.data;
  }

  // Daily Ledger endpoints
  async getDailyLedger(date: string): Promise<{ success: boolean; data: { ledger: DailyLedger; entries: LedgerEntry[] } }> {
    const response: AxiosResponse = await this.api.get(`/daily-ledger/${date}`);
    return response.data;
  }

  async createOrUpdateDailyLedger(data: { 
    date: string; 
    opening_cash?: number; 
    opening_bank?: number; 
    notes?: string 
  }): Promise<ApiResponse<DailyLedger>> {
    const response: AxiosResponse = await this.api.post('/daily-ledger', data);
    return response.data;
  }

  async addLedgerEntry(data: { 
    ledger_date: string; 
    type: 'receipt' | 'payment'; 
    mode: 'cash' | 'bank'; 
    description: string; 
    amount: number; 
    reference_type?: string; 
    reference_id?: string; 
    reference_model?: string 
  }): Promise<ApiResponse<LedgerEntry>> {
    const response: AxiosResponse = await this.api.post('/daily-ledger/entries', data);
    return response.data;
  }

  async deleteLedgerEntry(entryId: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/daily-ledger/entries/${entryId}`);
    return response.data;
  }

  async closeDailyLedger(date: string): Promise<ApiResponse<DailyLedger>> {
    const response: AxiosResponse = await this.api.put(`/daily-ledger/${date}/close`);
    return response.data;
  }

  async getLedgerSummary(): Promise<{ success: boolean; data: any }> {
    const response: AxiosResponse = await this.api.get('/daily-ledger/summary');
    return response.data;
  }

  // Freight Invoice endpoints
  async getFreightInvoices(filters: any = {}): Promise<{ success: boolean; data: FreightInvoice[]; pagination: any; summary: any }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response: AxiosResponse = await this.api.get(`/freight-invoices?${params.toString()}`);
    return response.data;
  }

  async createFreightInvoice(invoiceData: {
    amount_pkr: number;
    conversion_rate: number;
    agent: string;
    invoice_date: string;
    note?: string;
  }): Promise<ApiResponse<FreightInvoice>> {
    const response: AxiosResponse = await this.api.post('/freight-invoices', invoiceData);
    return response.data;
  }

  async updateFreightInvoice(id: string, invoiceData: Partial<FreightInvoice>): Promise<ApiResponse<FreightInvoice>> {
    const response: AxiosResponse = await this.api.put(`/freight-invoices/${id}`, invoiceData);
    return response.data;
  }

  async deleteFreightInvoice(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/freight-invoices/${id}`);
    return response.data;
  }

  async getFreightInvoiceById(id: string): Promise<ApiResponse<FreightInvoice>> {
    const response: AxiosResponse = await this.api.get(`/freight-invoices/${id}`);
    return response.data;
  }

  async addFreightPayment(id: string, paymentData: {
    amount: number;
    payment_date: string;
    payment_type: 'partial' | 'full';
    note?: string;
  }): Promise<ApiResponse<FreightPayment>> {
    // Backend expects keys: amount, paymentType, paymentMethod (optional), reference (optional), notes (optional), paymentDate
    const mapped = {
      amount: paymentData.amount,
      paymentType: paymentData.payment_type,
      paymentDate: paymentData.payment_date,
      notes: paymentData.note,
    } as any;
    const response: AxiosResponse = await this.api.post(`/freight-invoices/${id}/payment`, mapped);
    return response.data;
  }

  async getFreightPaymentHistory(id: string): Promise<ApiResponse<FreightPayment[]>> {
    const response: AxiosResponse = await this.api.get(`/freight-invoices/${id}/payments`);
    return response.data;
  }

  // Transport Invoice endpoints
  async getTransportInvoices(filters: any = {}): Promise<{ success: boolean; data: TransportInvoice[]; pagination: any; summary: any }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response: AxiosResponse = await this.api.get(`/transport-invoices?${params.toString()}`);
    return response.data;
  }

  async createTransportInvoice(invoiceData: {
    amount_pkr: number;
    conversion_rate: number;
    agent: string;
    invoice_date: string;
    due_date?: string;
    note?: string;
  }): Promise<ApiResponse<TransportInvoice>> {
    const payload = {
      ...invoiceData,
      due_date: invoiceData.due_date || invoiceData.invoice_date,
    };
    const response: AxiosResponse = await this.api.post('/transport-invoices', payload);
    return response.data;
  }

  async updateTransportInvoice(id: string, invoiceData: Partial<TransportInvoice>): Promise<ApiResponse<TransportInvoice>> {
    const response: AxiosResponse = await this.api.put(`/transport-invoices/${id}`, invoiceData);
    return response.data;
  }

  async deleteTransportInvoice(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/transport-invoices/${id}`);
    return response.data;
  }

  async getTransportInvoiceById(id: string): Promise<ApiResponse<TransportInvoice>> {
    const response: AxiosResponse = await this.api.get(`/transport-invoices/${id}`);
    return response.data;
  }

  async addTransportPayment(id: string, paymentData: {
    amount: number;
    payment_date: string;
    payment_type: 'partial' | 'full';
    note?: string;
  }): Promise<ApiResponse<TransportPayment>> {
    const mapped = {
      amount: paymentData.amount,
      paymentType: paymentData.payment_type,
      paymentDate: paymentData.payment_date,
      notes: paymentData.note,
    } as any;
    const response: AxiosResponse = await this.api.post(`/transport-invoices/${id}/payment`, mapped);
    return response.data;
  }

  async getTransportPaymentHistory(id: string): Promise<ApiResponse<TransportPayment[]>> {
    const response: AxiosResponse = await this.api.get(`/transport-invoices/${id}/payments`);
    return response.data;
  }

  // Dubai Transport Invoice endpoints
  async getDubaiTransportInvoices(filters: any = {}): Promise<{ success: boolean; data: DubaiTransportInvoice[]; pagination: any; summary: any }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response: AxiosResponse = await this.api.get(`/dubai-transport-invoices?${params.toString()}`);
    return response.data;
  }

  async createDubaiTransportInvoice(invoiceData: {
    amount_pkr: number;
    conversion_rate: number;
    agent: string;
    invoice_date: string;
    due_date?: string;
    note?: string;
  }): Promise<ApiResponse<DubaiTransportInvoice>> {
    const payload = {
      ...invoiceData,
      due_date: invoiceData.due_date || invoiceData.invoice_date,
    };
    const response: AxiosResponse = await this.api.post('/dubai-transport-invoices', payload);
    return response.data;
  }

  async updateDubaiTransportInvoice(id: string, invoiceData: Partial<DubaiTransportInvoice>): Promise<ApiResponse<DubaiTransportInvoice>> {
    const response: AxiosResponse = await this.api.put(`/dubai-transport-invoices/${id}`, invoiceData);
    return response.data;
  }

  async deleteDubaiTransportInvoice(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/dubai-transport-invoices/${id}`);
    return response.data;
  }

  async getDubaiTransportInvoiceById(id: string): Promise<ApiResponse<DubaiTransportInvoice>> {
    const response: AxiosResponse = await this.api.get(`/dubai-transport-invoices/${id}`);
    return response.data;
  }

  async addDubaiTransportPayment(id: string, paymentData: {
    amount: number;
    payment_date: string;
    payment_type: 'partial' | 'full';
    note?: string;
  }): Promise<ApiResponse<DubaiTransportPayment>> {
    const mapped = {
      amount: paymentData.amount,
      paymentType: paymentData.payment_type,
      paymentDate: paymentData.payment_date,
      notes: paymentData.note,
    } as any;
    const response: AxiosResponse = await this.api.post(`/dubai-transport-invoices/${id}/payment`, mapped);
    return response.data;
  }

  async getDubaiTransportPaymentHistory(id: string): Promise<ApiResponse<DubaiTransportPayment[]>> {
    const response: AxiosResponse = await this.api.get(`/dubai-transport-invoices/${id}/payments`);
    return response.data;
  }

  // Dubai Clearance Invoice endpoints
  async getDubaiClearanceInvoices(filters: any = {}): Promise<{ success: boolean; data: DubaiClearanceInvoice[]; pagination: any; summary: any }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response: AxiosResponse = await this.api.get(`/dubai-clearance-invoices?${params.toString()}`);
    return response.data;
  }

  async createDubaiClearanceInvoice(invoiceData: {
    amount_pkr: number;
    conversion_rate: number;
    agent: string;
    invoice_date: string;
    due_date?: string;
    note?: string;
  }): Promise<ApiResponse<DubaiClearanceInvoice>> {
    const payload = {
      ...invoiceData,
      due_date: invoiceData.due_date || invoiceData.invoice_date,
    };
    const response: AxiosResponse = await this.api.post('/dubai-clearance-invoices', payload);
    return response.data;
  }

  async updateDubaiClearanceInvoice(id: string, invoiceData: Partial<DubaiClearanceInvoice>): Promise<ApiResponse<DubaiClearanceInvoice>> {
    const response: AxiosResponse = await this.api.put(`/dubai-clearance-invoices/${id}`, invoiceData);
    return response.data;
  }

  async deleteDubaiClearanceInvoice(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/dubai-clearance-invoices/${id}`);
    return response.data;
  }

  async getDubaiClearanceInvoiceById(id: string): Promise<ApiResponse<DubaiClearanceInvoice>> {
    const response: AxiosResponse = await this.api.get(`/dubai-clearance-invoices/${id}`);
    return response.data;
  }

  async addDubaiClearancePayment(id: string, paymentData: {
    amount: number;
    payment_date: string;
    payment_type: 'partial' | 'full';
    note?: string;
  }): Promise<ApiResponse<DubaiClearancePayment>> {
    const mapped = {
      amount: paymentData.amount,
      paymentType: paymentData.payment_type,
      paymentDate: paymentData.payment_date,
      notes: paymentData.note,
    } as any;
    const response: AxiosResponse = await this.api.post(`/dubai-clearance-invoices/${id}/payment`, mapped);
    return response.data;
  }

  async getDubaiClearancePaymentHistory(id: string): Promise<ApiResponse<DubaiClearancePayment[]>> {
    const response: AxiosResponse = await this.api.get(`/dubai-clearance-invoices/${id}/payments`);
    return response.data;
  }

  // Container Statement endpoints
  async getContainerStatement(containerNo: string): Promise<ApiResponse<ContainerStatement>> {
    const response: AxiosResponse = await this.api.get(`/container-statements/${containerNo}`);
    return response.data;
  }

  async getAllContainerStatements(page = 1, limit = 20): Promise<{ success: boolean; data: ContainerStatement[]; pagination: any }> {
    const response: AxiosResponse = await this.api.get(`/container-statements?page=${page}&limit=${limit}`);
    return response.data;
  }

  async createContainerStatement(statementData: {
    containerNo: string;
    products: ContainerStatementProduct[];
    expenses: ContainerStatementExpense[];
  }): Promise<ApiResponse<ContainerStatement>> {
    const response: AxiosResponse = await this.api.post('/container-statements', statementData);
    return response.data;
  }

  async addContainerStatementExpense(statementId: string, expenseData: {
    description: string;
    amount: number;
  }): Promise<ApiResponse<ContainerStatement>> {
    const response: AxiosResponse = await this.api.post(`/container-statements/${statementId}/expenses`, expenseData);
    return response.data;
  }

  async removeContainerStatementExpense(statementId: string, expenseId: string): Promise<ApiResponse<ContainerStatement>> {
    const response: AxiosResponse = await this.api.delete(`/container-statements/${statementId}/expenses/${expenseId}`);
    return response.data;
  }

  async downloadContainerStatementPDF(containerNo: string): Promise<void> {
    try {
      const response: AxiosResponse = await this.api.get(`/container-statements/${containerNo}/pdf`, {
        responseType: 'arraybuffer'
      });
      
      // Create a temporary file path
      const fileName = `container-statement-${containerNo}.pdf`;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      // Convert arraybuffer to base64 using Buffer
      const buffer = Buffer.from(response.data);
      const base64Data = buffer.toString('base64');
      
      // Write file using FileSystem with base64 encoding
      await FileSystem.writeAsStringAsync(fileUri, base64Data, {
        encoding: 'base64',
      });
      
      // Check if sharing is available and share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        throw new Error('Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw error;
    }
  }

}

export default new ApiService();
