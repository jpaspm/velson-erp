// ─── MASTER TYPES ────────────────────────────────────────────

export interface ItemMaster {
  id: string;
  item_code: string;
  item_name: string;
  item_group_id: string;
  group_name?: string;
  uom: string;
  hsn_code: string;
  tax_id: string;
  tax_code?: string;
  cgst_pct?: number;
  sgst_pct?: number;
  min_stock: number;
  reorder_level: number;
  reorder_qty: number;
  auto_po_enabled: boolean;
  current_stock: number;
  unit_rate: number;
  location: string;
  stock_status?: 'ok' | 'warning' | 'critical';
}

export interface SupplierMaster {
  id: string;
  supplier_code: string;
  supplier_name: string;
  gstin: string;
  pan: string;
  city: string;
  state: string;
  state_code: string;
  contact_person: string;
  phone: string;
  email: string;
  payment_terms: string;
  tds_applicable: boolean;
  tds_section: string;
  tds_rate: number;
}

export interface CustomerMaster {
  id: string;
  customer_code: string;
  customer_name: string;
  gstin: string;
  pan: string;
  city: string;
  state: string;
  state_code: string;
  contact_person: string;
  phone: string;
  email: string;
  credit_days: number;
  credit_limit: number;
  tds_applicable: boolean;
  tds_section: string;
  tds_rate: number;
}

export interface TaxMaster {
  id: string;
  tax_code: string;
  description: string;
  cgst_pct: number;
  sgst_pct: number;
  igst_pct: number;
  hsn_sac: string;
  is_service: boolean;
}

export interface EmployeeMaster {
  id: string;
  emp_code: string;
  emp_name: string;
  designation: string;
  department: string;
  phone: string;
  email: string;
}

// ─── OPERATIONS ──────────────────────────────────────────────

export interface WorkOrder {
  id: string;
  wo_no: string;
  wo_date: string;
  customer_id: string;
  customer_name?: string;
  vehicle_id: string;
  rig_id?: string;
  scope_of_work: string;
  planned_start: string;
  planned_end: string;
  actual_start?: string;
  actual_end?: string;
  status: 'Open' | 'In Progress' | 'QC Pending' | 'Completed' | 'Dispatched' | 'Cancelled';
}

export interface JobCard {
  id: string;
  jc_no: string;
  jc_date: string;
  wo_id: string;
  wo_no?: string;
  component_name: string;
  drawing_no: string;
  qty: number;
  material: string;
  assigned_to: string;
  assigned_name?: string;
  std_hours: number;
  actual_hours: number;
  status: 'Open' | 'In Progress' | 'QC' | 'Completed' | 'NC';
}

export interface BOMHeader {
  id: string;
  bom_no: string;
  bom_date: string;
  wo_id: string;
  assembly_name: string;
  drawing_no: string;
  revision: string;
  status: string;
}

export interface BOMDetail {
  id: string;
  bom_id: string;
  seq_no: number;
  item_id: string;
  item_name?: string;
  item_code?: string;
  qty: number;
  uom: string;
  material_spec: string;
}

// ─── PURCHASE ────────────────────────────────────────────────

export interface PurchaseOrder {
  id: string;
  po_no: string;
  po_date: string;
  supplier_id: string;
  supplier_name?: string;
  supplier_gstin?: string;
  supplier_email?: string;
  payment_terms: string;
  delivery_date: string;
  taxable_amount: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  total_amount: number;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Sent to Supplier' | 'Partial GRN' | 'GRN Done' | 'Cancelled';
  is_auto: boolean;
  details?: PurchaseOrderDetail[];
}

export interface PurchaseOrderDetail {
  id: string;
  po_id: string;
  item_id: string;
  item_name?: string;
  item_code?: string;
  qty: number;
  uom: string;
  unit_rate: number;
  taxable_amt: number;
  tax_id: string;
  tax_code?: string;
  cgst_amt: number;
  sgst_amt: number;
  total_amt: number;
  received_qty: number;
}

// ─── STORE ────────────────────────────────────────────────────

export interface StockTransaction {
  id: string;
  txn_date: string;
  txn_type: string;
  item_id: string;
  qty: number;
  direction: 'IN' | 'OUT';
  ref_doc_no: string;
  ref_doc_type: string;
  unit_rate: number;
  location: string;
}

export interface GRNHeader {
  id: string;
  grn_no: string;
  grn_date: string;
  supplier_id: string;
  supplier_name?: string;
  invoice_no: string;
  invoice_amt: number;
  status: string;
}

// ─── SALES & BILLING ─────────────────────────────────────────

export interface ServiceInvoice {
  id: string;
  invoice_no: string;
  invoice_date: string;
  customer_id: string;
  customer_name?: string;
  customer_gstin?: string;
  wo_id?: string;
  wo_no?: string;
  customer_po_no: string;
  place_of_supply: string;
  taxable_amount: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  total_amount: number;
  tds_section: string;
  tds_rate: number;
  tds_amount: number;
  net_payable: number;
  irn_number?: string;
  status: 'Draft' | 'Confirmed' | 'Paid' | 'Partial' | 'Overdue' | 'Cancelled';
  paid_amount: number;
}

export interface InvoiceDetail {
  id?: string;
  invoice_id?: string;
  description: string;
  sac_code: string;
  qty: number;
  unit_rate: number;
  taxable_amt: number;
  tax_id: string;
  cgst_amt: number;
  sgst_amt: number;
  total_amt: number;
}

// ─── AUTO-REORDER ────────────────────────────────────────────

export interface ReorderConfig {
  id: string;
  engine_mode: 'fully-auto' | 'semi-auto' | 'alert-only';
  approval_above: number;
  scan_frequency: string;
  consolidate_po: boolean;
  block_duplicate_days: number;
  use_last_po_rate: boolean;
  notify_emails: string;
}

export interface ReorderLog {
  id: string;
  logged_at: string;
  item_id: string;
  item_code: string;
  item_name: string;
  current_stock: number;
  reorder_level: number;
  min_stock: number;
  action_taken: string;
  po_no?: string;
  log_type: 'info' | 'auto_po' | 'warning';
}

// ─── ACCOUNTS ────────────────────────────────────────────────

export interface ReceiptEntry {
  id: string;
  receipt_no: string;
  receipt_date: string;
  customer_id: string;
  customer_name?: string;
  payment_mode: 'NEFT' | 'RTGS' | 'IMPS' | 'UPI' | 'Cheque' | 'Cash';
  bank_account: string;
  utr_no: string;
  amount: number;
  tds_amount: number;
  tds_certificate: string;
  against_invoice: string;
}

// ─── QC / NC ─────────────────────────────────────────────────

export interface NCReport {
  id: string;
  nc_no: string;
  nc_date: string;
  jc_id: string;
  jc_no?: string;
  component_name?: string;
  nc_type: string;
  description: string;
  detected_by: string;
  detected_by_name?: string;
  disposition: 'Rework' | 'Scrap' | 'Accept as-is' | 'Return to Supplier';
  status: 'Open' | 'In Review' | 'Approved' | 'Closed';
}

// ─── MAINTENANCE ─────────────────────────────────────────────

export interface BreakdownEntry {
  id: string;
  breakdown_no: string;
  reported_at: string;
  machine_id: string;
  machine_name?: string;
  breakdown_type: string;
  description: string;
  reported_by: string;
  impact: string;
  status: 'Reported' | 'Waiting Clearance' | 'Under Repair' | 'Accepted' | 'Resolved';
  downtime_hrs?: number;
}

// ─── API RESPONSE ─────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface DashboardKPIs {
  active_wo: number;
  monthly_revenue: number;
  pending_approvals: number;
  stock_alerts: number;
}
