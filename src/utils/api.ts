import axios from 'axios';
import type { ApiResponse } from '../types';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const api = axios.create({ baseURL: BASE });

api.interceptors.response.use(
  (r) => r,
  (e) => { console.error('API error:', e.response?.data || e.message); return Promise.reject(e); }
);

// Generic helpers
async function get<T>(url: string, params?: any): Promise<T> {
  const { data } = await api.get<ApiResponse<T>>(url, { params });
  return data.data;
}
async function post<T>(url: string, body: any): Promise<T> {
  const { data } = await api.post<ApiResponse<T>>(url, body);
  return data.data;
}
async function put<T>(url: string, body: any): Promise<T> {
  const { data } = await api.put<ApiResponse<T>>(url, body);
  return data.data;
}
async function patch<T>(url: string, body?: any): Promise<T> {
  const { data } = await api.patch<ApiResponse<T>>(url, body);
  return data.data;
}

// Dashboard
export const getDashboardKPIs      = () => get('/dashboard/kpis');

// Masters
export const getItems              = () => get('/masters/items');
export const createItem            = (body: any) => post('/masters/items', body);
export const updateItem            = (id: string, body: any) => put(`/masters/items/${id}`, body);
export const getSuppliers          = () => get('/masters/suppliers');
export const getCustomers          = () => get('/masters/customers');
export const getTaxes              = () => get('/masters/taxes');

// Stock
export const getStock              = () => get('/stock');
export const postStockTxn          = (body: any) => post('/stock/transaction', body);

// Auto-reorder
export const getReorderConfig      = () => get('/reorder/config');
export const updateReorderConfig   = (body: any) => put('/reorder/config', body);
export const getReorderLogs        = (limit = 50) => get('/reorder/logs', { limit });
export const runReorderScan        = () => post('/reorder/scan', {});

// Purchase Orders
export const getPurchaseOrders     = (params?: any) => get('/purchase-orders', params);
export const getPurchaseOrder      = (id: string) => get(`/purchase-orders/${id}`);
export const createPurchaseOrder   = (body: any) => post('/purchase-orders', body);
export const approvePurchaseOrder  = (id: string) => patch(`/purchase-orders/${id}/approve`);

// Work Orders
export const getWorkOrders         = () => get('/work-orders');
export const createWorkOrder       = (body: any) => post('/work-orders', body);

// Job Cards
export const getJobCards           = () => get('/job-cards');
export const createJobCard         = (body: any) => post('/job-cards', body);

// Invoices
export const getInvoices           = () => get('/invoices');
export const createInvoice         = (body: any) => post('/invoices', body);

// Accounts
export const getReceipts           = () => get('/accounts/receipts');
export const createReceipt         = (body: any) => post('/accounts/receipts', body);
export const getLedger             = (params: any) => get('/accounts/ledger', params);

// NC
export const getNCs                = () => get('/nc');
export const createNC              = (body: any) => post('/nc', body);

// Reports
export const getMonthlyRevenue     = () => get('/reports/monthly-revenue');
export const getStockBelowMin      = () => get('/reports/stock-below-min');
export const getCompletedJobs      = () => get('/reports/completed-jobs');

export default api;
