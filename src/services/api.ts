import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.1.41:8000/api'; // Your computer's IP address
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

// Daily Ledger interface
export interface DailyLedgerEntry {
  _id: string;
  date: string;
  description: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  reference?: string;
  note?: string;
  createdBy: string;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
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
  async getCustomers(page = 1, limit = 10): Promise<{ success: boolean; data: Customer[]; pagination: any }> {
    const response: AxiosResponse = await this.api.get(`/customers?page=${page}&limit=${limit}`);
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
    const response: AxiosResponse = await this.api.get(`/sales?page=${page}&limit=${limit}`);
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

  // Download PDF
  async downloadCustomerOutstandingPDF(filters: any = {}): Promise<void> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    const token = await AsyncStorage.getItem('token');
    const response = await this.api.get(`/sales/customer-outstanding/pdf?${params.toString()}`, {
      responseType: 'blob',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    
    // Handle PDF download (implementation depends on platform)
    return response.data;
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
    const response: AxiosResponse = await this.api.get(`/sales/${id}`);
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
    const response: AxiosResponse = await this.api.get(`/sales?${params.toString()}`);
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
  async getDailyLedger(filters: any = {}): Promise<{ success: boolean; data: DailyLedgerEntry[]; pagination: any; summary: any }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response: AxiosResponse = await this.api.get(`/daily-ledger?${params.toString()}`);
    return response.data;
  }

  async createDailyLedgerEntry(entryData: {
    date: string;
    description: string;
    type: 'income' | 'expense';
    category: string;
    amount: number;
    reference?: string;
    note?: string;
  }): Promise<ApiResponse<DailyLedgerEntry>> {
    const response: AxiosResponse = await this.api.post('/daily-ledger', entryData);
    return response.data;
  }

  async updateDailyLedgerEntry(id: string, entryData: Partial<DailyLedgerEntry>): Promise<ApiResponse<DailyLedgerEntry>> {
    const response: AxiosResponse = await this.api.put(`/daily-ledger/${id}`, entryData);
    return response.data;
  }

  async deleteDailyLedgerEntry(id: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/daily-ledger/${id}`);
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
    const response: AxiosResponse = await this.api.post(`/freight-invoices/${id}/payment`, paymentData);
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
    note?: string;
  }): Promise<ApiResponse<TransportInvoice>> {
    const response: AxiosResponse = await this.api.post('/transport-invoices', invoiceData);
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
    const response: AxiosResponse = await this.api.post(`/transport-invoices/${id}/payment`, paymentData);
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
    note?: string;
  }): Promise<ApiResponse<DubaiTransportInvoice>> {
    const response: AxiosResponse = await this.api.post('/dubai-transport-invoices', invoiceData);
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
    const response: AxiosResponse = await this.api.post(`/dubai-transport-invoices/${id}/payment`, paymentData);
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
    note?: string;
  }): Promise<ApiResponse<DubaiClearanceInvoice>> {
    const response: AxiosResponse = await this.api.post('/dubai-clearance-invoices', invoiceData);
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
    const response: AxiosResponse = await this.api.post(`/dubai-clearance-invoices/${id}/payment`, paymentData);
    return response.data;
  }

  async getDubaiClearancePaymentHistory(id: string): Promise<ApiResponse<DubaiClearancePayment[]>> {
    const response: AxiosResponse = await this.api.get(`/dubai-clearance-invoices/${id}/payments`);
    return response.data;
  }
}

export default new ApiService();
