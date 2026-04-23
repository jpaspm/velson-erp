-- ============================================================
-- VELSON ERP - PostgreSQL Schema
-- Indian standards: GST (CGST/SGST/IGST), HSN/SAC, TDS, INR
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── MASTER TABLES ───────────────────────────────────────────

CREATE TABLE company_master (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name     VARCHAR(200) NOT NULL,
  cin              VARCHAR(21),
  pan              VARCHAR(10) NOT NULL,
  gstin            VARCHAR(15) NOT NULL,
  state_code       VARCHAR(5)  DEFAULT '33',
  state_name       VARCHAR(50) DEFAULT 'Tamil Nadu',
  address          TEXT,
  city             VARCHAR(100),
  pincode          VARCHAR(6),
  phone            VARCHAR(15),
  email            VARCHAR(100),
  website          VARCHAR(100),
  fy_start_month   SMALLINT DEFAULT 4,
  logo_url         TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE tax_master (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tax_code   VARCHAR(20) UNIQUE NOT NULL,
  description VARCHAR(100),
  cgst_pct   NUMERIC(5,2) DEFAULT 0,
  sgst_pct   NUMERIC(5,2) DEFAULT 0,
  igst_pct   NUMERIC(5,2) DEFAULT 0,
  hsn_sac    VARCHAR(20),
  is_service BOOLEAN DEFAULT FALSE,
  active     BOOLEAN DEFAULT TRUE
);

CREATE TABLE item_group_master (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_code  VARCHAR(20) UNIQUE NOT NULL,
  group_name  VARCHAR(100) NOT NULL,
  description TEXT,
  active      BOOLEAN DEFAULT TRUE
);

CREATE TABLE item_master (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_code     VARCHAR(30) UNIQUE NOT NULL,
  item_name     VARCHAR(200) NOT NULL,
  item_group_id UUID REFERENCES item_group_master(id),
  uom           VARCHAR(20) NOT NULL,
  hsn_code      VARCHAR(20),
  tax_id        UUID REFERENCES tax_master(id),
  min_stock     NUMERIC(12,3) DEFAULT 0,
  reorder_level NUMERIC(12,3) DEFAULT 0,
  reorder_qty   NUMERIC(12,3) DEFAULT 0,
  auto_po_enabled BOOLEAN DEFAULT TRUE,
  current_stock NUMERIC(12,3) DEFAULT 0,
  unit_rate     NUMERIC(12,2) DEFAULT 0,
  location      VARCHAR(50),
  active        BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE supplier_master (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_code   VARCHAR(20) UNIQUE NOT NULL,
  supplier_name   VARCHAR(200) NOT NULL,
  gstin           VARCHAR(15),
  pan             VARCHAR(10),
  address         TEXT,
  city            VARCHAR(100),
  state           VARCHAR(50),
  state_code      VARCHAR(5),
  pincode         VARCHAR(6),
  contact_person  VARCHAR(100),
  phone           VARCHAR(15),
  email           VARCHAR(100),
  bank_name       VARCHAR(100),
  bank_account    VARCHAR(30),
  bank_ifsc       VARCHAR(11),
  payment_terms   VARCHAR(50) DEFAULT '30 Days',
  tds_applicable  BOOLEAN DEFAULT FALSE,
  tds_section     VARCHAR(20),
  tds_rate        NUMERIC(5,2) DEFAULT 0,
  active          BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE customer_master (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_code   VARCHAR(20) UNIQUE NOT NULL,
  customer_name   VARCHAR(200) NOT NULL,
  gstin           VARCHAR(15),
  pan             VARCHAR(10),
  address         TEXT,
  city            VARCHAR(100),
  state           VARCHAR(50),
  state_code      VARCHAR(5),
  pincode         VARCHAR(6),
  contact_person  VARCHAR(100),
  phone           VARCHAR(15),
  email           VARCHAR(100),
  credit_days     SMALLINT DEFAULT 30,
  credit_limit    NUMERIC(15,2) DEFAULT 0,
  tds_applicable  BOOLEAN DEFAULT FALSE,
  tds_section     VARCHAR(20) DEFAULT '194C',
  tds_rate        NUMERIC(5,2) DEFAULT 2,
  active          BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE employee_master (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  emp_code     VARCHAR(20) UNIQUE NOT NULL,
  emp_name     VARCHAR(100) NOT NULL,
  designation  VARCHAR(100),
  department   VARCHAR(100),
  phone        VARCHAR(15),
  email        VARCHAR(100),
  active       BOOLEAN DEFAULT TRUE
);

CREATE TABLE machine_master (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  machine_code VARCHAR(20) UNIQUE NOT NULL,
  machine_name VARCHAR(100) NOT NULL,
  machine_type VARCHAR(50),
  location     VARCHAR(50),
  active       BOOLEAN DEFAULT TRUE
);

CREATE TABLE process_master (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  process_code  VARCHAR(20) UNIQUE NOT NULL,
  process_name  VARCHAR(100) NOT NULL,
  std_time_hrs  NUMERIC(6,2) DEFAULT 0,
  machine_id    UUID REFERENCES machine_master(id),
  active        BOOLEAN DEFAULT TRUE
);

CREATE TABLE ledger_master (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ledger_code   VARCHAR(20) UNIQUE NOT NULL,
  ledger_name   VARCHAR(200) NOT NULL,
  ledger_group  VARCHAR(100),
  opening_balance NUMERIC(15,2) DEFAULT 0,
  balance_type  VARCHAR(2) DEFAULT 'Dr',
  active        BOOLEAN DEFAULT TRUE
);

-- ─── SERVICE MODULE ───────────────────────────────────────────

CREATE TABLE vehicle_master (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rig_id       VARCHAR(30) UNIQUE NOT NULL,
  rig_name     VARCHAR(100),
  customer_id  UUID REFERENCES customer_master(id),
  make         VARCHAR(50),
  model        VARCHAR(50),
  year         SMALLINT,
  active       BOOLEAN DEFAULT TRUE
);

CREATE TABLE service_quotation (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quot_no        VARCHAR(30) UNIQUE NOT NULL,
  quot_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_till     DATE,
  customer_id    UUID NOT NULL REFERENCES customer_master(id),
  vehicle_id     UUID REFERENCES vehicle_master(id),
  work_type      VARCHAR(100),
  description    TEXT,
  est_labour     NUMERIC(12,2) DEFAULT 0,
  est_spares     NUMERIC(12,2) DEFAULT 0,
  est_total      NUMERIC(12,2) DEFAULT 0,
  priority       VARCHAR(20) DEFAULT 'Normal',
  status         VARCHAR(30) DEFAULT 'Draft',
  created_by     UUID REFERENCES employee_master(id),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE service_booking (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_no      VARCHAR(30) UNIQUE NOT NULL,
  booking_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  quot_id         UUID REFERENCES service_quotation(id),
  customer_id     UUID NOT NULL REFERENCES customer_master(id),
  vehicle_id      UUID REFERENCES vehicle_master(id),
  work_description TEXT,
  priority        VARCHAR(20) DEFAULT 'Normal',
  promised_date   DATE,
  status          VARCHAR(30) DEFAULT 'Open',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE work_order (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wo_no           VARCHAR(30) UNIQUE NOT NULL,
  wo_date         DATE NOT NULL DEFAULT CURRENT_DATE,
  booking_id      UUID REFERENCES service_booking(id),
  customer_id     UUID NOT NULL REFERENCES customer_master(id),
  vehicle_id      UUID REFERENCES vehicle_master(id),
  scope_of_work   TEXT,
  planned_start   DATE,
  planned_end     DATE,
  actual_start    DATE,
  actual_end      DATE,
  status          VARCHAR(30) DEFAULT 'Open',
  confirmed_by    UUID REFERENCES employee_master(id),
  confirmed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── BOM MODULE ───────────────────────────────────────────────

CREATE TABLE bom_header (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bom_no         VARCHAR(30) UNIQUE NOT NULL,
  bom_date       DATE NOT NULL DEFAULT CURRENT_DATE,
  wo_id          UUID REFERENCES work_order(id),
  assembly_name  VARCHAR(200) NOT NULL,
  drawing_no     VARCHAR(50),
  revision       VARCHAR(10) DEFAULT 'A',
  status         VARCHAR(30) DEFAULT 'Draft',
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE bom_details (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bom_id        UUID NOT NULL REFERENCES bom_header(id) ON DELETE CASCADE,
  seq_no        SMALLINT NOT NULL,
  item_id       UUID NOT NULL REFERENCES item_master(id),
  qty           NUMERIC(12,3) NOT NULL,
  uom           VARCHAR(20),
  material_spec VARCHAR(100),
  remarks       TEXT
);

-- ─── TECHNICAL / JOB CARD MODULE ──────────────────────────────

CREATE TABLE job_card (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  jc_no          VARCHAR(30) UNIQUE NOT NULL,
  jc_date        DATE NOT NULL DEFAULT CURRENT_DATE,
  wo_id          UUID REFERENCES work_order(id),
  bom_id         UUID REFERENCES bom_header(id),
  component_name VARCHAR(200) NOT NULL,
  drawing_no     VARCHAR(50),
  qty            NUMERIC(12,3) NOT NULL DEFAULT 1,
  material       VARCHAR(100),
  assigned_to    UUID REFERENCES employee_master(id),
  std_hours      NUMERIC(6,2) DEFAULT 0,
  actual_hours   NUMERIC(6,2) DEFAULT 0,
  status         VARCHAR(30) DEFAULT 'Open',
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE job_card_process (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  jc_id         UUID NOT NULL REFERENCES job_card(id) ON DELETE CASCADE,
  seq_no        SMALLINT NOT NULL,
  process_id    UUID REFERENCES process_master(id),
  operator_id   UUID REFERENCES employee_master(id),
  machine_id    UUID REFERENCES machine_master(id),
  planned_start TIMESTAMPTZ,
  actual_start  TIMESTAMPTZ,
  actual_end    TIMESTAMPTZ,
  status        VARCHAR(30) DEFAULT 'Pending',
  remarks       TEXT
);

-- ─── CCMS MODULE ──────────────────────────────────────────────

CREATE TABLE ccms (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ccms_no          VARCHAR(30) UNIQUE NOT NULL,
  ccms_date        DATE NOT NULL DEFAULT CURRENT_DATE,
  wo_id            UUID REFERENCES work_order(id),
  change_type      VARCHAR(100),
  description      TEXT,
  initiated_by     UUID REFERENCES employee_master(id),
  cost_impact      NUMERIC(12,2) DEFAULT 0,
  customer_approval VARCHAR(20) DEFAULT 'Awaited',
  internal_approval VARCHAR(20) DEFAULT 'Pending',
  approved_by      UUID REFERENCES employee_master(id),
  status           VARCHAR(30) DEFAULT 'Open',
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PRODUCTION MODULE ────────────────────────────────────────

CREATE TABLE process_card (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pc_no        VARCHAR(30) UNIQUE NOT NULL,
  jc_id        UUID NOT NULL REFERENCES job_card(id),
  process_id   UUID REFERENCES process_master(id),
  operator_id  UUID REFERENCES employee_master(id),
  started_at   TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  qty_input    NUMERIC(12,3),
  qty_output   NUMERIC(12,3),
  qty_rejected NUMERIC(12,3) DEFAULT 0,
  status       VARCHAR(30) DEFAULT 'Open',
  remarks      TEXT,
  barcode      VARCHAR(50),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── STORE MODULE ─────────────────────────────────────────────

CREATE TABLE gate_entry (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ge_no        VARCHAR(30) UNIQUE NOT NULL,
  ge_date      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  supplier_id  UUID REFERENCES supplier_master(id),
  po_id        UUID,
  vehicle_no   VARCHAR(20),
  dc_no        VARCHAR(50),
  invoice_no   VARCHAR(50),
  remarks      TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE grn_header (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  grn_no       VARCHAR(30) UNIQUE NOT NULL,
  grn_date     DATE NOT NULL DEFAULT CURRENT_DATE,
  ge_id        UUID REFERENCES gate_entry(id),
  supplier_id  UUID NOT NULL REFERENCES supplier_master(id),
  po_id        UUID,
  invoice_no   VARCHAR(50),
  invoice_date DATE,
  invoice_amt  NUMERIC(12,2),
  status       VARCHAR(30) DEFAULT 'Draft',
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE grn_details (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  grn_id        UUID NOT NULL REFERENCES grn_header(id) ON DELETE CASCADE,
  item_id       UUID NOT NULL REFERENCES item_master(id),
  po_qty        NUMERIC(12,3),
  received_qty  NUMERIC(12,3) NOT NULL,
  rejected_qty  NUMERIC(12,3) DEFAULT 0,
  accepted_qty  NUMERIC(12,3),
  unit_rate     NUMERIC(12,2),
  qc_status     VARCHAR(20) DEFAULT 'Pending'
);

CREATE TABLE material_request (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mr_no         VARCHAR(30) UNIQUE NOT NULL,
  mr_date       DATE NOT NULL DEFAULT CURRENT_DATE,
  jc_id         UUID REFERENCES job_card(id),
  wo_id         UUID REFERENCES work_order(id),
  requested_by  UUID REFERENCES employee_master(id),
  approved_by   UUID REFERENCES employee_master(id),
  status        VARCHAR(30) DEFAULT 'Pending',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE material_request_details (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mr_id      UUID NOT NULL REFERENCES material_request(id) ON DELETE CASCADE,
  item_id    UUID NOT NULL REFERENCES item_master(id),
  req_qty    NUMERIC(12,3) NOT NULL,
  issued_qty NUMERIC(12,3) DEFAULT 0,
  remarks    TEXT
);

CREATE TABLE stock_transaction (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  txn_date     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  txn_type     VARCHAR(30) NOT NULL,
  item_id      UUID NOT NULL REFERENCES item_master(id),
  qty          NUMERIC(12,3) NOT NULL,
  direction    VARCHAR(4) NOT NULL CHECK (direction IN ('IN','OUT')),
  ref_doc_no   VARCHAR(50),
  ref_doc_type VARCHAR(30),
  unit_rate    NUMERIC(12,2),
  location     VARCHAR(50),
  remarks      TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PURCHASE MODULE ──────────────────────────────────────────

CREATE TABLE purchase_request (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pr_no         VARCHAR(30) UNIQUE NOT NULL,
  pr_date       DATE NOT NULL DEFAULT CURRENT_DATE,
  mr_id         UUID REFERENCES material_request(id),
  requested_by  UUID REFERENCES employee_master(id),
  approved_by   UUID REFERENCES employee_master(id),
  status        VARCHAR(30) DEFAULT 'Pending',
  is_auto       BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE purchase_request_details (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pr_id        UUID NOT NULL REFERENCES purchase_request(id) ON DELETE CASCADE,
  item_id      UUID NOT NULL REFERENCES item_master(id),
  req_qty      NUMERIC(12,3) NOT NULL,
  approved_qty NUMERIC(12,3),
  remarks      TEXT
);

CREATE TABLE purchase_order (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  po_no          VARCHAR(30) UNIQUE NOT NULL,
  po_date        DATE NOT NULL DEFAULT CURRENT_DATE,
  supplier_id    UUID NOT NULL REFERENCES supplier_master(id),
  pr_id          UUID REFERENCES purchase_request(id),
  payment_terms  VARCHAR(50),
  delivery_date  DATE,
  taxable_amount NUMERIC(15,2) DEFAULT 0,
  cgst_amount    NUMERIC(12,2) DEFAULT 0,
  sgst_amount    NUMERIC(12,2) DEFAULT 0,
  igst_amount    NUMERIC(12,2) DEFAULT 0,
  total_amount   NUMERIC(15,2) DEFAULT 0,
  status         VARCHAR(30) DEFAULT 'Draft',
  is_auto        BOOLEAN DEFAULT FALSE,
  auto_triggered_at TIMESTAMPTZ,
  sent_to_supplier  BOOLEAN DEFAULT FALSE,
  sent_at           TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE purchase_order_details (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  po_id        UUID NOT NULL REFERENCES purchase_order(id) ON DELETE CASCADE,
  item_id      UUID NOT NULL REFERENCES item_master(id),
  qty          NUMERIC(12,3) NOT NULL,
  uom          VARCHAR(20),
  unit_rate    NUMERIC(12,2) NOT NULL,
  taxable_amt  NUMERIC(12,2),
  tax_id       UUID REFERENCES tax_master(id),
  cgst_amt     NUMERIC(12,2) DEFAULT 0,
  sgst_amt     NUMERIC(12,2) DEFAULT 0,
  igst_amt     NUMERIC(12,2) DEFAULT 0,
  total_amt    NUMERIC(12,2),
  received_qty NUMERIC(12,3) DEFAULT 0
);

-- ─── AUTO-REORDER MODULE ──────────────────────────────────────

CREATE TABLE reorder_config (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  engine_mode      VARCHAR(30) DEFAULT 'semi-auto',
  approval_above   NUMERIC(12,2) DEFAULT 50000,
  scan_frequency   VARCHAR(50) DEFAULT 'every-2-hours',
  consolidate_po   BOOLEAN DEFAULT TRUE,
  block_duplicate_days SMALLINT DEFAULT 7,
  use_last_po_rate BOOLEAN DEFAULT TRUE,
  notify_emails    TEXT DEFAULT 'ganapathy@velson.in,store@velson.in',
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE reorder_log (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  logged_at    TIMESTAMPTZ DEFAULT NOW(),
  item_id      UUID REFERENCES item_master(id),
  item_code    VARCHAR(30),
  item_name    VARCHAR(200),
  current_stock NUMERIC(12,3),
  reorder_level NUMERIC(12,3),
  min_stock    NUMERIC(12,3),
  action_taken VARCHAR(100),
  po_id        UUID REFERENCES purchase_order(id),
  po_no        VARCHAR(30),
  log_type     VARCHAR(20) DEFAULT 'info'
);

-- ─── DC MODULE ────────────────────────────────────────────────

CREATE TABLE delivery_challan (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dc_no          VARCHAR(30) UNIQUE NOT NULL,
  dc_date        DATE NOT NULL DEFAULT CURRENT_DATE,
  customer_id    UUID REFERENCES customer_master(id),
  wo_id          UUID REFERENCES work_order(id),
  dispatch_mode  VARCHAR(50),
  vehicle_no     VARCHAR(20),
  eway_bill_no   VARCHAR(30),
  dc_type        VARCHAR(20) DEFAULT 'Non-Returnable',
  status         VARCHAR(30) DEFAULT 'Draft',
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE delivery_challan_details (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dc_id        UUID NOT NULL REFERENCES delivery_challan(id) ON DELETE CASCADE,
  item_id      UUID REFERENCES item_master(id),
  description  VARCHAR(200),
  part_no      VARCHAR(50),
  qty          NUMERIC(12,3) NOT NULL,
  uom          VARCHAR(20),
  dc_type      VARCHAR(20)
);

-- ─── NC / QC MODULE ───────────────────────────────────────────

CREATE TABLE qc_inspection (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  qc_no           VARCHAR(30) UNIQUE NOT NULL,
  qc_date         DATE NOT NULL DEFAULT CURRENT_DATE,
  jc_id           UUID REFERENCES job_card(id),
  grn_id          UUID REFERENCES grn_header(id),
  inspection_type VARCHAR(30) DEFAULT 'In-Process',
  inspector_id    UUID REFERENCES employee_master(id),
  overall_result  VARCHAR(20) DEFAULT 'Pending',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE qc_inspection_details (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  qc_id            UUID NOT NULL REFERENCES qc_inspection(id) ON DELETE CASCADE,
  characteristic   VARCHAR(100) NOT NULL,
  specification    VARCHAR(100),
  actual_value     VARCHAR(100),
  method           VARCHAR(50),
  result           VARCHAR(20) DEFAULT 'Pending'
);

CREATE TABLE nc_report (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nc_no         VARCHAR(30) UNIQUE NOT NULL,
  nc_date       DATE NOT NULL DEFAULT CURRENT_DATE,
  jc_id         UUID REFERENCES job_card(id),
  qc_id         UUID REFERENCES qc_inspection(id),
  nc_type       VARCHAR(50),
  description   TEXT,
  detected_by   UUID REFERENCES employee_master(id),
  disposition   VARCHAR(30) DEFAULT 'Rework',
  approved_by   UUID REFERENCES employee_master(id),
  status        VARCHAR(30) DEFAULT 'Open',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── QUOTATION & SALES MODULE ─────────────────────────────────

CREATE TABLE sales_quotation (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quot_no         VARCHAR(30) UNIQUE NOT NULL,
  quot_date       DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_till      DATE,
  customer_id     UUID NOT NULL REFERENCES customer_master(id),
  taxable_amount  NUMERIC(15,2) DEFAULT 0,
  cgst_amount     NUMERIC(12,2) DEFAULT 0,
  sgst_amount     NUMERIC(12,2) DEFAULT 0,
  igst_amount     NUMERIC(12,2) DEFAULT 0,
  total_amount    NUMERIC(15,2) DEFAULT 0,
  status          VARCHAR(30) DEFAULT 'Draft',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sales_quotation_details (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quot_id      UUID NOT NULL REFERENCES sales_quotation(id) ON DELETE CASCADE,
  description  VARCHAR(200) NOT NULL,
  hsn_sac      VARCHAR(20),
  qty          NUMERIC(12,3) NOT NULL DEFAULT 1,
  unit_rate    NUMERIC(12,2) NOT NULL,
  taxable_amt  NUMERIC(12,2),
  tax_id       UUID REFERENCES tax_master(id),
  cgst_amt     NUMERIC(12,2) DEFAULT 0,
  sgst_amt     NUMERIC(12,2) DEFAULT 0,
  total_amt    NUMERIC(12,2)
);

CREATE TABLE service_invoice (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_no        VARCHAR(30) UNIQUE NOT NULL,
  invoice_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  customer_id       UUID NOT NULL REFERENCES customer_master(id),
  wo_id             UUID REFERENCES work_order(id),
  customer_po_no    VARCHAR(50),
  place_of_supply   VARCHAR(5) DEFAULT '33',
  taxable_amount    NUMERIC(15,2) DEFAULT 0,
  cgst_amount       NUMERIC(12,2) DEFAULT 0,
  sgst_amount       NUMERIC(12,2) DEFAULT 0,
  igst_amount       NUMERIC(12,2) DEFAULT 0,
  total_amount      NUMERIC(15,2) DEFAULT 0,
  tds_section       VARCHAR(20),
  tds_rate          NUMERIC(5,2) DEFAULT 0,
  tds_amount        NUMERIC(12,2) DEFAULT 0,
  net_payable       NUMERIC(15,2),
  amount_in_words   TEXT,
  irn_number        VARCHAR(64),
  status            VARCHAR(30) DEFAULT 'Draft',
  paid_amount       NUMERIC(15,2) DEFAULT 0,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE service_invoice_details (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id   UUID NOT NULL REFERENCES service_invoice(id) ON DELETE CASCADE,
  description  VARCHAR(200) NOT NULL,
  sac_code     VARCHAR(20),
  qty          NUMERIC(12,3) NOT NULL DEFAULT 1,
  unit_rate    NUMERIC(12,2) NOT NULL,
  taxable_amt  NUMERIC(12,2),
  tax_id       UUID REFERENCES tax_master(id),
  cgst_amt     NUMERIC(12,2) DEFAULT 0,
  sgst_amt     NUMERIC(12,2) DEFAULT 0,
  igst_amt     NUMERIC(12,2) DEFAULT 0,
  total_amt    NUMERIC(12,2)
);

-- ─── MARKETING MODULE ─────────────────────────────────────────

CREATE TABLE marketing_log (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enquiry_no   VARCHAR(30) UNIQUE NOT NULL,
  enquiry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  customer_id  UUID REFERENCES customer_master(id),
  contact_name VARCHAR(100),
  phone        VARCHAR(15),
  email        VARCHAR(100),
  description  TEXT,
  est_value    NUMERIC(12,2),
  stage        VARCHAR(30) DEFAULT 'Prospect',
  assigned_to  UUID REFERENCES employee_master(id),
  follow_up    DATE,
  remarks      TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── MAINTENANCE MODULE ───────────────────────────────────────

CREATE TABLE breakdown_entry (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  breakdown_no    VARCHAR(30) UNIQUE NOT NULL,
  reported_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  machine_id      UUID REFERENCES machine_master(id),
  breakdown_type  VARCHAR(30),
  description     TEXT,
  reported_by     UUID REFERENCES employee_master(id),
  impact          VARCHAR(30) DEFAULT 'Production Stop',
  status          VARCHAR(30) DEFAULT 'Reported',
  cleared_at      TIMESTAMPTZ,
  accepted_at     TIMESTAMPTZ,
  resolved_at     TIMESTAMPTZ,
  downtime_hrs    NUMERIC(6,2),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ACCOUNTS MODULE ──────────────────────────────────────────

CREATE TABLE receipt_entry (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  receipt_no      VARCHAR(30) UNIQUE NOT NULL,
  receipt_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  customer_id     UUID REFERENCES customer_master(id),
  payment_mode    VARCHAR(20) NOT NULL,
  bank_account    VARCHAR(50),
  utr_no          VARCHAR(50),
  amount          NUMERIC(15,2) NOT NULL,
  tds_amount      NUMERIC(12,2) DEFAULT 0,
  tds_certificate VARCHAR(50),
  against_invoice VARCHAR(50),
  remarks         TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payment_entry (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_no      VARCHAR(30) UNIQUE NOT NULL,
  payment_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  supplier_id     UUID REFERENCES supplier_master(id),
  payment_mode    VARCHAR(20) NOT NULL,
  bank_account    VARCHAR(50),
  utr_no          VARCHAR(50),
  amount          NUMERIC(15,2) NOT NULL,
  tds_amount      NUMERIC(12,2) DEFAULT 0,
  against_po      VARCHAR(50),
  remarks         TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE voucher_entry (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  voucher_no   VARCHAR(30) UNIQUE NOT NULL,
  voucher_date DATE NOT NULL DEFAULT CURRENT_DATE,
  voucher_type VARCHAR(30) NOT NULL,
  narration    TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE voucher_details (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  voucher_id   UUID NOT NULL REFERENCES voucher_entry(id) ON DELETE CASCADE,
  ledger_id    UUID NOT NULL REFERENCES ledger_master(id),
  debit_amt    NUMERIC(15,2) DEFAULT 0,
  credit_amt   NUMERIC(15,2) DEFAULT 0
);

-- ─── AUTO-NUMBERING ───────────────────────────────────────────

CREATE TABLE doc_numbering (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doc_type    VARCHAR(50) UNIQUE NOT NULL,
  prefix      VARCHAR(20) NOT NULL,
  last_number INTEGER DEFAULT 0,
  fy          VARCHAR(9)
);

INSERT INTO doc_numbering (doc_type, prefix, fy) VALUES
  ('service_quotation',   'SQ-2026-',    '2025-26'),
  ('service_booking',     'SB-2026-',    '2025-26'),
  ('work_order',          'WO-2026-',    '2025-26'),
  ('job_card',            'JC-2026-',    '2025-26'),
  ('bom',                 'BOM-2026-',   '2025-26'),
  ('ccms',                'CCM-2026-',   '2025-26'),
  ('purchase_request',    'PR-2026-',    '2025-26'),
  ('purchase_order',      'PO-2026-',    '2025-26'),
  ('auto_purchase_order', 'APO-2026-',   '2025-26'),
  ('grn',                 'GRN-2026-',   '2025-26'),
  ('gate_entry',          'GE-2026-',    '2025-26'),
  ('material_request',    'MR-2026-',    '2025-26'),
  ('delivery_challan',    'DC-2026-',    '2025-26'),
  ('nc_report',           'NC-2026-',    '2025-26'),
  ('sales_quotation',     'Q-2026-',     '2025-26'),
  ('service_invoice',     'INV-2026-',   '2025-26'),
  ('receipt',             'RCP-2026-',   '2025-26'),
  ('payment',             'PAY-2026-',   '2025-26'),
  ('voucher',             'VCH-2026-',   '2025-26'),
  ('breakdown',           'BD-2026-',    '2025-26'),
  ('process_card',        'PC-2026-',    '2025-26');

-- ─── FUNCTION: next document number ───────────────────────────

CREATE OR REPLACE FUNCTION next_doc_no(p_type VARCHAR)
RETURNS VARCHAR AS $$
DECLARE
  v_prefix   VARCHAR;
  v_num      INTEGER;
  v_result   VARCHAR;
BEGIN
  UPDATE doc_numbering
     SET last_number = last_number + 1
   WHERE doc_type = p_type
  RETURNING prefix, last_number INTO v_prefix, v_num;
  v_result := v_prefix || LPAD(v_num::TEXT, 4, '0');
  RETURN v_result;
END;
$$ LANGUAGE plpgsql;

-- ─── TRIGGER: auto-update item stock on transaction ───────────

CREATE OR REPLACE FUNCTION update_stock_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.direction = 'IN' THEN
    UPDATE item_master SET current_stock = current_stock + NEW.qty WHERE id = NEW.item_id;
  ELSE
    UPDATE item_master SET current_stock = GREATEST(0, current_stock - NEW.qty) WHERE id = NEW.item_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_stock_balance
AFTER INSERT ON stock_transaction
FOR EACH ROW EXECUTE FUNCTION update_stock_balance();

-- ─── TRIGGER: auto-reorder check after stock update ──────────

CREATE OR REPLACE FUNCTION check_reorder()
RETURNS TRIGGER AS $$
DECLARE
  v_item     item_master%ROWTYPE;
  v_config   reorder_config%ROWTYPE;
  v_po_id    UUID;
  v_po_no    VARCHAR;
  v_last_rate NUMERIC(12,2);
  v_total    NUMERIC(12,2);
  v_tax_id   UUID;
BEGIN
  SELECT * INTO v_item FROM item_master WHERE id = NEW.item_id;
  IF NOT FOUND OR NOT v_item.auto_po_enabled THEN RETURN NEW; END IF;
  IF v_item.current_stock > v_item.reorder_level THEN RETURN NEW; END IF;

  SELECT * INTO v_config FROM reorder_config LIMIT 1;
  IF NOT FOUND THEN RETURN NEW; END IF;

  -- Block duplicate PO within configured days
  IF EXISTS (
    SELECT 1 FROM purchase_order po
    JOIN purchase_order_details pod ON pod.po_id = po.id
    WHERE pod.item_id = v_item.id
      AND po.is_auto = TRUE
      AND po.created_at > NOW() - (v_config.block_duplicate_days || ' days')::INTERVAL
      AND po.status NOT IN ('Cancelled','GRN Done')
  ) THEN
    RETURN NEW;
  END IF;

  -- Get last PO rate
  SELECT pod.unit_rate INTO v_last_rate
  FROM purchase_order_details pod
  JOIN purchase_order po ON po.id = pod.po_id
  WHERE pod.item_id = v_item.id
  ORDER BY po.po_date DESC LIMIT 1;

  v_last_rate := COALESCE(v_last_rate, v_item.unit_rate, 0);

  -- Get tax
  SELECT id INTO v_tax_id FROM tax_master WHERE tax_code = 'GST18' LIMIT 1;

  v_total := v_last_rate * v_item.reorder_qty;
  v_po_no := next_doc_no('auto_purchase_order');

  -- Create PO header
  INSERT INTO purchase_order (
    po_no, po_date, supplier_id, taxable_amount,
    cgst_amount, sgst_amount, total_amount,
    status, is_auto, auto_triggered_at
  )
  SELECT
    v_po_no, CURRENT_DATE, s.id,
    v_total, v_total * 0.09, v_total * 0.09, v_total * 1.18,
    CASE WHEN v_total >= v_config.approval_above THEN 'Pending Approval' ELSE 'Approved' END,
    TRUE, NOW()
  FROM (
    SELECT supplier_id FROM purchase_order_details pod
    JOIN purchase_order po ON po.id = pod.po_id
    WHERE pod.item_id = v_item.id
    ORDER BY po.po_date DESC LIMIT 1
  ) s
  RETURNING id INTO v_po_id;

  IF v_po_id IS NULL THEN RETURN NEW; END IF;

  -- PO detail line
  INSERT INTO purchase_order_details (
    po_id, item_id, qty, uom, unit_rate,
    taxable_amt, tax_id,
    cgst_amt, sgst_amt, total_amt
  ) VALUES (
    v_po_id, v_item.id, v_item.reorder_qty, v_item.uom, v_last_rate,
    v_total, v_tax_id,
    v_total * 0.09, v_total * 0.09, v_total * 1.18
  );

  -- Log
  INSERT INTO reorder_log (
    item_id, item_code, item_name, current_stock,
    reorder_level, min_stock, action_taken, po_id, po_no, log_type
  ) VALUES (
    v_item.id, v_item.item_code, v_item.item_name, v_item.current_stock,
    v_item.reorder_level, v_item.min_stock,
    'Auto-PO ' || v_po_no || ' raised (stock: ' || v_item.current_stock || ')',
    v_po_id, v_po_no, 'auto_po'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_auto_reorder
AFTER UPDATE OF current_stock ON item_master
FOR EACH ROW EXECUTE FUNCTION check_reorder();

-- ─── INDEXES ──────────────────────────────────────────────────

CREATE INDEX idx_item_stock     ON item_master(current_stock);
CREATE INDEX idx_item_reorder   ON item_master(reorder_level);
CREATE INDEX idx_po_status      ON purchase_order(status);
CREATE INDEX idx_po_auto        ON purchase_order(is_auto);
CREATE INDEX idx_jc_status      ON job_card(status);
CREATE INDEX idx_wo_status      ON work_order(status);
CREATE INDEX idx_stock_txn_item ON stock_transaction(item_id, txn_date);
CREATE INDEX idx_invoice_cust   ON service_invoice(customer_id, invoice_date);
CREATE INDEX idx_reorder_log    ON reorder_log(logged_at DESC);
