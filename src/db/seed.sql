-- ============================================================
-- VELSON ERP - Seed Data
-- ============================================================

-- Company Master
INSERT INTO company_master (company_name, cin, pan, gstin, state_code, state_name, address, city, pincode, phone, email, website)
VALUES ('Velson Engineering Pvt Ltd', 'U28999TN2010PTC078234', 'AABCV1234L', '33AABCV1234L1Z9',
        '33', 'Tamil Nadu', 'Plot 42, SIPCOT Industrial Park, Hosur Road', 'Erode', '638052',
        '04294-220100', 'erp@velson.in', 'https://velson.in');

-- Tax Master
INSERT INTO tax_master (tax_code, description, cgst_pct, sgst_pct, igst_pct, hsn_sac, is_service) VALUES
  ('GST28',   'Drilling Equipment & Machinery',   14.00, 14.00, 28.00, '8430',   FALSE),
  ('GST18',   'General Engineering Parts',         9.00,  9.00, 18.00, '8412',   FALSE),
  ('GST18S',  'Service - Repair & Maintenance',    9.00,  9.00, 18.00, '998719', TRUE),
  ('GST18L',  'Labour & Supervision Charges',      9.00,  9.00, 18.00, '998711', TRUE),
  ('GST12',   'Pipes, Tubes & Fittings',           6.00,  6.00, 12.00, '7304',   FALSE),
  ('GST5',    'Steel & Iron Raw Material',         2.50,  2.50,  5.00, '7215',   FALSE),
  ('GST5C',   'Coal & Coke',                       2.50,  2.50,  5.00, '2701',   FALSE),
  ('NIL',     'Nil Rated',                         0.00,  0.00,  0.00, '',       FALSE);

-- Item Group Master
INSERT INTO item_group_master (group_code, group_name) VALUES
  ('DRL', 'Drilling Tools'),
  ('HYD', 'Hydraulic Components'),
  ('STE', 'Steel & Raw Material'),
  ('BRG', 'Bearings & Bushings'),
  ('ELE', 'Electrical & Electronic'),
  ('CON', 'Consumables'),
  ('FAS', 'Fasteners'),
  ('SEL', 'Seals & Gaskets');

-- Item Master (spares)
INSERT INTO item_master (item_code, item_name, item_group_id, uom, hsn_code, min_stock, reorder_level, reorder_qty, auto_po_enabled, current_stock, unit_rate, location)
SELECT 'IT-0042', 'Drill Bit 12"', id, 'Nos', '8207', 10, 15, 25, TRUE, 2, 4800, 'RACK-A3'
FROM item_group_master WHERE group_code='DRL';

INSERT INTO item_master (item_code, item_name, item_group_id, uom, hsn_code, min_stock, reorder_level, reorder_qty, auto_po_enabled, current_stock, unit_rate, location)
SELECT 'IT-0078', 'Hydraulic Seal Kit', id, 'Set', '8484', 15, 20, 50, TRUE, 3, 2800, 'RACK-B1'
FROM item_group_master WHERE group_code='HYD';

INSERT INTO item_master (item_code, item_name, item_group_id, uom, hsn_code, min_stock, reorder_level, reorder_qty, auto_po_enabled, current_stock, unit_rate, location)
SELECT 'IT-0091', 'SS Pipe 2" - IS 1239', id, 'Mtrs', '7304', 20, 30, 100, TRUE, 8, 320, 'YARD-C'
FROM item_group_master WHERE group_code='STE';

INSERT INTO item_master (item_code, item_name, item_group_id, uom, hsn_code, min_stock, reorder_level, reorder_qty, auto_po_enabled, current_stock, unit_rate, location)
SELECT 'IT-0103', 'Bearing 6205 SKF', id, 'Nos', '8482', 25, 35, 100, TRUE, 28, 185, 'RACK-A1'
FROM item_group_master WHERE group_code='BRG';

INSERT INTO item_master (item_code, item_name, item_group_id, uom, hsn_code, min_stock, reorder_level, reorder_qty, auto_po_enabled, current_stock, unit_rate, location)
SELECT 'IT-0115', 'Welding Electrode E7018', id, 'Kg', '8311', 50, 75, 200, FALSE, 145, 98, 'STORE-2'
FROM item_group_master WHERE group_code='CON';

INSERT INTO item_master (item_code, item_name, item_group_id, uom, hsn_code, min_stock, reorder_level, reorder_qty, auto_po_enabled, current_stock, unit_rate, location)
SELECT 'IT-0122', 'Hydraulic Oil 68', id, 'Ltrs', '2710', 200, 250, 500, TRUE, 320, 95, 'TANK-1'
FROM item_group_master WHERE group_code='CON';

INSERT INTO item_master (item_code, item_name, item_group_id, uom, hsn_code, min_stock, reorder_level, reorder_qty, auto_po_enabled, current_stock, unit_rate, location)
SELECT 'IT-0134', 'O-Ring NBR 50mm', id, 'Nos', '4016', 50, 80, 500, TRUE, 22, 45, 'RACK-B2'
FROM item_group_master WHERE group_code='SEL';

INSERT INTO item_master (item_code, item_name, item_group_id, uom, hsn_code, min_stock, reorder_level, reorder_qty, auto_po_enabled, current_stock, unit_rate, location)
SELECT 'IT-0158', 'Allen Bolt M16x50 Gr8.8', id, 'Nos', '7318', 100, 150, 500, TRUE, 190, 12, 'RACK-C1'
FROM item_group_master WHERE group_code='FAS';

-- Supplier Master
INSERT INTO supplier_master (supplier_code, supplier_name, gstin, pan, city, state, state_code, contact_person, phone, email, payment_terms, tds_applicable, tds_section, tds_rate)
VALUES
  ('SUP-001', 'Kannan Hydraulics', '33AAACK1234M1Z5', 'AAACK1234M', 'Coimbatore', 'Tamil Nadu', '33', 'K. Kannan', '9842100001', 'supplier@kannanhydraulics.com', '30 Days', FALSE, '', 0),
  ('SUP-002', 'National Drill Tools', '36AAACN5678P1Z3', 'AAACN5678P', 'Hyderabad', 'Telangana', '36', 'Venkat Rao', '9849200002', 'sales@nationaldrilltools.com', '45 Days', FALSE, '', 0),
  ('SUP-003', 'Shree Steel CBE', '33AAACS2345Q1Z8', 'AAACS2345Q', 'Coimbatore', 'Tamil Nadu', '33', 'Suresh J', '9842300003', 'shree@shreesteel.com', '30 Days', FALSE, '', 0),
  ('SUP-004', 'SKF Authorised Dealer', '33AAACA9012R1Z1', 'AAACA9012R', 'Chennai', 'Tamil Nadu', '33', 'Aravind M', '9884400004', 'orders@skfchennai.com', 'Against Delivery', FALSE, '', 0),
  ('SUP-005', 'Lincoln Electric India', '27AAACL3456S1Z6', 'AAACL3456S', 'Mumbai', 'Maharashtra', '27', 'Rajesh P', '9821500005', 'lincoln@lincolnindia.com', '30 Days', FALSE, '', 0),
  ('SUP-006', 'Castrol India Ltd', '27AAACС7890T1Z4', 'AAACС7890T', 'Mumbai', 'Maharashtra', '27', 'Priya V', '9820600006', 'castrol@castrolindia.com', '30 Days', FALSE, '', 0);

-- Customer Master
INSERT INTO customer_master (customer_code, customer_name, gstin, pan, city, state, state_code, contact_person, phone, email, credit_days, tds_applicable, tds_section, tds_rate)
VALUES
  ('CUST-001', 'ONGC - Asset Rajamundry', '36AAACO1234K1Z2', 'AAACO1234K', 'Rajahmundry', 'Andhra Pradesh', '37', 'S. Krishnamurthy', '9849700001', 'purchase@ongcraj.com', 60, TRUE, '194C', 2.00),
  ('CUST-002', 'BPCL Mumbai', '27AAACB5678L1Z9', 'AAACB5678L', 'Mumbai', 'Maharashtra', '27', 'Rohan Shah', '9820800002', 'vendor@bpcl.com', 45, TRUE, '194C', 2.00),
  ('CUST-003', 'Oil India Limited', '05AAACO9012M1Z6', 'AAACO9012M', 'Duliajan', 'Assam', '18', 'A. Borah', '9435900003', 'purchase@oilindia.in', 45, TRUE, '194C', 2.00),
  ('CUST-004', 'HPCL Vizag', '37AAACH3456N1Z3', 'AAACH3456N', 'Visakhapatnam', 'Andhra Pradesh', '37', 'M. Rao', '9849000004', 'hpcl@hpclvizag.com', 30, TRUE, '194C', 2.00),
  ('CUST-005', 'Essar Oil Ltd', '24AAACE7890P1Z0', 'AAACE7890P', 'Vadodara', 'Gujarat', '24', 'N. Patel', '9824100005', 'vendor@essaroil.com', 60, TRUE, '194C', 2.00);

-- Employee Master
INSERT INTO employee_master (emp_code, emp_name, designation, department, phone, email) VALUES
  ('EMP-001', 'Ganapathy R', 'Managing Director', 'Management', '9842111001', 'ganapathy@velson.in'),
  ('EMP-002', 'Ramesh K', 'CNC Operator', 'Production', '9842111002', 'ramesh@velson.in'),
  ('EMP-003', 'Suresh M', 'TIG Welder', 'Production', '9842111003', 'suresh@velson.in'),
  ('EMP-004', 'K. Muthupandi', 'QC Inspector', 'Quality', '9842111004', 'muthu@velson.in'),
  ('EMP-005', 'Rajesh S', 'Sales Executive', 'Sales', '9842111005', 'rajesh@velson.in'),
  ('EMP-006', 'Anbu P', 'Fabrication Operator', 'Production', '9842111006', 'anbu@velson.in'),
  ('EMP-007', 'Kumar S', 'Store Incharge', 'Store', '9842111007', 'kumar@velson.in'),
  ('EMP-008', 'Priya V', 'Accounts Executive', 'Accounts', '9842111008', 'priya@velson.in');

-- Machine Master
INSERT INTO machine_master (machine_code, machine_name, machine_type, location) VALUES
  ('VEL-M001', 'CNC Lathe L-20', 'CNC Lathe', 'Shop Floor 1'),
  ('VEL-M002', 'VMC BFW V-25', 'Vertical Machining Centre', 'Shop Floor 1'),
  ('VEL-M003', 'Radial Drill RD-50', 'Drilling Machine', 'Shop Floor 2'),
  ('VEL-M004', 'CNC Lathe L-15', 'CNC Lathe', 'Shop Floor 2'),
  ('VEL-W001', 'MIG Welder OTC', 'MIG Welder', 'Welding Bay'),
  ('VEL-W002', 'TIG Welder Lincoln', 'TIG Welder', 'Welding Bay');

-- Process Master
INSERT INTO process_master (process_code, process_name, std_time_hrs) VALUES
  ('PROC-01', 'CNC Machining', 4.00),
  ('PROC-02', 'TIG Welding', 3.00),
  ('PROC-03', 'MIG Welding', 2.00),
  ('PROC-04', 'Drilling & Boring', 2.00),
  ('PROC-05', 'Grinding & Lapping', 1.50),
  ('PROC-06', 'Fabrication', 5.00),
  ('PROC-07', 'Surface Treatment', 1.00),
  ('PROC-08', 'Assembly', 2.00),
  ('PROC-09', 'QC Inspection', 1.00),
  ('PROC-10', 'Painting & Marking', 1.00);

-- Ledger Master
INSERT INTO ledger_master (ledger_code, ledger_name, ledger_group, opening_balance, balance_type) VALUES
  ('HDFC-CA',   'HDFC Bank CA - 1234567890',    'Bank Accounts',     4621375.00, 'Dr'),
  ('SBI-CA',    'SBI CA - 0987654321',           'Bank Accounts',      250000.00, 'Dr'),
  ('CGST-PAY',  'CGST Payable',                  'Duties & Taxes',     458400.00, 'Cr'),
  ('SGST-PAY',  'SGST Payable',                  'Duties & Taxes',     458400.00, 'Cr'),
  ('IGST-PAY',  'IGST Payable',                  'Duties & Taxes',          0.00, 'Cr'),
  ('TDS-REC',   'TDS Receivable',                'Current Assets',      84725.00, 'Dr'),
  ('CASH',      'Cash in Hand',                  'Cash in Hand',        15000.00, 'Dr'),
  ('DEBTORS',   'Sundry Debtors',                'Current Assets',   7500000.00, 'Dr'),
  ('CREDITORS', 'Sundry Creditors',              'Current Liabilities', 950000.00, 'Cr'),
  ('SALES',     'Service Revenue',               'Sales Accounts',          0.00, 'Cr'),
  ('PURCHASE',  'Purchase Account',              'Purchase Accounts',       0.00, 'Dr');

-- Auto-reorder config
INSERT INTO reorder_config (engine_mode, approval_above, scan_frequency, consolidate_po, block_duplicate_days, use_last_po_rate, notify_emails)
VALUES ('semi-auto', 50000, 'every-2-hours', TRUE, 7, TRUE, 'ganapathy@velson.in,store@velson.in');

-- Vehicle/Rig Master
INSERT INTO vehicle_master (rig_id, rig_name, customer_id, make, model)
SELECT 'RIG-VEL-001', 'ONGC Rig Alpha', id, 'National Oilwell', 'API 4000'
FROM customer_master WHERE customer_code = 'CUST-001';

INSERT INTO vehicle_master (rig_id, rig_name, customer_id, make, model)
SELECT 'RIG-VEL-003', 'BPCL Rig Delta', id, 'Varco', 'TDS-9SA'
FROM customer_master WHERE customer_code = 'CUST-002';
