import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query, queryOne, transaction } from './db/pool.js';
import { startReorderCron } from './services/reorderEngine.js';
import { sendReorderAlert } from './services/mailer.js';

dotenv.config();

const app  = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

// ─── HELPERS ────────────────────────────────────────────────

function sendOk(res: express.Response, data: any) {
  res.json({ success: true, data });
}
function sendErr(res: express.Response, err: any, status = 500) {
  console.error(err);
  res.status(status).json({ success: false, error: String(err?.message ?? err) });
}

// ─── DASHBOARD ──────────────────────────────────────────────

app.get('/api/dashboard/kpis', async (_req, res) => {
  try {
    const [wo, inv, approvals, alerts] = await Promise.all([
      queryOne(`SELECT COUNT(*) AS cnt FROM work_order WHERE status NOT IN ('Closed','Cancelled')`),
      queryOne(`SELECT COALESCE(SUM(total_amount),0) AS total FROM service_invoice WHERE EXTRACT(MONTH FROM invoice_date)=EXTRACT(MONTH FROM NOW()) AND EXTRACT(YEAR FROM invoice_date)=EXTRACT(YEAR FROM NOW())`),
      queryOne(`SELECT COUNT(*) AS cnt FROM purchase_order WHERE status='Pending Approval'`),
      queryOne(`SELECT COUNT(*) AS cnt FROM item_master WHERE current_stock <= reorder_level`),
    ]);
    sendOk(res, { active_wo: wo?.cnt, monthly_revenue: inv?.total, pending_approvals: approvals?.cnt, stock_alerts: alerts?.cnt });
  } catch (e) { sendErr(res, e); }
});

// ─── MASTERS ────────────────────────────────────────────────

app.get('/api/masters/items', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT im.*, ig.group_name, tm.tax_code, tm.cgst_pct, tm.sgst_pct
      FROM item_master im
      LEFT JOIN item_group_master ig ON ig.id = im.item_group_id
      LEFT JOIN tax_master tm ON tm.id = im.tax_id
      WHERE im.active = TRUE ORDER BY im.item_code`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

app.post('/api/masters/items', async (req, res) => {
  try {
    const { item_code, item_name, item_group_id, uom, hsn_code, tax_id,
            min_stock, reorder_level, reorder_qty, auto_po_enabled, unit_rate, location } = req.body;
    const row = await queryOne(
      `INSERT INTO item_master (item_code,item_name,item_group_id,uom,hsn_code,tax_id,
       min_stock,reorder_level,reorder_qty,auto_po_enabled,unit_rate,location)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [item_code, item_name, item_group_id, uom, hsn_code, tax_id,
       min_stock, reorder_level, reorder_qty, auto_po_enabled ?? true, unit_rate, location]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

app.put('/api/masters/items/:id', async (req, res) => {
  try {
    const { min_stock, reorder_level, reorder_qty, auto_po_enabled, unit_rate, location } = req.body;
    const row = await queryOne(
      `UPDATE item_master SET min_stock=$1,reorder_level=$2,reorder_qty=$3,
       auto_po_enabled=$4,unit_rate=$5,location=$6,updated_at=NOW()
       WHERE id=$7 RETURNING *`,
      [min_stock, reorder_level, reorder_qty, auto_po_enabled, unit_rate, location, req.params.id]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

app.get('/api/masters/suppliers', async (_req, res) => {
  try {
    sendOk(res, await query(`SELECT * FROM supplier_master WHERE active=TRUE ORDER BY supplier_name`));
  } catch (e) { sendErr(res, e); }
});

app.get('/api/masters/customers', async (_req, res) => {
  try {
    sendOk(res, await query(`SELECT * FROM customer_master WHERE active=TRUE ORDER BY customer_name`));
  } catch (e) { sendErr(res, e); }
});

app.get('/api/masters/taxes', async (_req, res) => {
  try {
    sendOk(res, await query(`SELECT * FROM tax_master WHERE active=TRUE ORDER BY tax_code`));
  } catch (e) { sendErr(res, e); }
});

// ─── STOCK / INVENTORY ──────────────────────────────────────

app.get('/api/stock', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT im.*, ig.group_name,
        CASE
          WHEN im.current_stock <= im.reorder_level THEN 'critical'
          WHEN im.current_stock <= im.min_stock * 1.2 THEN 'warning'
          ELSE 'ok'
        END AS stock_status
      FROM item_master im
      LEFT JOIN item_group_master ig ON ig.id = im.item_group_id
      WHERE im.active=TRUE ORDER BY stock_status DESC, im.item_code`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

app.post('/api/stock/transaction', async (req, res) => {
  try {
    const { txn_type, item_id, qty, direction, ref_doc_no, ref_doc_type, unit_rate, location, remarks } = req.body;
    const row = await queryOne(
      `INSERT INTO stock_transaction (txn_type,item_id,qty,direction,ref_doc_no,ref_doc_type,unit_rate,location,remarks)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [txn_type, item_id, qty, direction, ref_doc_no, ref_doc_type, unit_rate, location, remarks]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

// ─── AUTO-REORDER ────────────────────────────────────────────

app.get('/api/reorder/config', async (_req, res) => {
  try {
    sendOk(res, await queryOne(`SELECT * FROM reorder_config LIMIT 1`));
  } catch (e) { sendErr(res, e); }
});

app.put('/api/reorder/config', async (req, res) => {
  try {
    const { engine_mode, approval_above, scan_frequency, consolidate_po,
            block_duplicate_days, use_last_po_rate, notify_emails } = req.body;
    const row = await queryOne(
      `UPDATE reorder_config SET engine_mode=$1,approval_above=$2,scan_frequency=$3,
       consolidate_po=$4,block_duplicate_days=$5,use_last_po_rate=$6,notify_emails=$7,updated_at=NOW()
       RETURNING *`,
      [engine_mode, approval_above, scan_frequency, consolidate_po,
       block_duplicate_days, use_last_po_rate, notify_emails]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

app.get('/api/reorder/logs', async (req, res) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 50;
    sendOk(res, await query(`SELECT * FROM reorder_log ORDER BY logged_at DESC LIMIT $1`, [limit]));
  } catch (e) { sendErr(res, e); }
});

app.post('/api/reorder/scan', async (_req, res) => {
  try {
    const result = await runManualReorderScan();
    sendOk(res, result);
  } catch (e) { sendErr(res, e); }
});

// ─── PURCHASE ORDERS ────────────────────────────────────────

app.get('/api/purchase-orders', async (req, res) => {
  try {
    const { is_auto, status } = req.query;
    let sql = `
      SELECT po.*, sm.supplier_name,
        COUNT(pod.id) AS line_count
      FROM purchase_order po
      LEFT JOIN supplier_master sm ON sm.id = po.supplier_id
      LEFT JOIN purchase_order_details pod ON pod.po_id = po.id
      WHERE 1=1`;
    const params: any[] = [];
    if (is_auto !== undefined) { params.push(is_auto === 'true'); sql += ` AND po.is_auto=$${params.length}`; }
    if (status) { params.push(status); sql += ` AND po.status=$${params.length}`; }
    sql += ` GROUP BY po.id, sm.supplier_name ORDER BY po.po_date DESC`;
    sendOk(res, await query(sql, params));
  } catch (e) { sendErr(res, e); }
});

app.get('/api/purchase-orders/:id', async (req, res) => {
  try {
    const [po, details] = await Promise.all([
      queryOne(`SELECT po.*, sm.supplier_name, sm.gstin AS supplier_gstin, sm.email AS supplier_email
                FROM purchase_order po LEFT JOIN supplier_master sm ON sm.id=po.supplier_id
                WHERE po.id=$1`, [req.params.id]),
      query(`SELECT pod.*, im.item_name, im.item_code, im.uom, tm.tax_code
             FROM purchase_order_details pod
             JOIN item_master im ON im.id=pod.item_id
             LEFT JOIN tax_master tm ON tm.id=pod.tax_id
             WHERE pod.po_id=$1 ORDER BY pod.id`, [req.params.id]),
    ]);
    sendOk(res, { ...po, details });
  } catch (e) { sendErr(res, e); }
});

app.post('/api/purchase-orders', async (req, res) => {
  try {
    const { supplier_id, pr_id, payment_terms, delivery_date, details } = req.body;
    const po_no = await queryOne<{next_doc_no:string}>(`SELECT next_doc_no('purchase_order') AS next_doc_no`);

    let taxable = 0, cgst = 0, sgst = 0, igst = 0;
    for (const d of details) {
      taxable += d.taxable_amt;
      cgst += d.cgst_amt;
      sgst += d.sgst_amt;
      igst += d.igst_amt;
    }

    const poRow = await transaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO purchase_order (po_no,po_date,supplier_id,pr_id,payment_terms,delivery_date,
         taxable_amount,cgst_amount,sgst_amount,igst_amount,total_amount,status)
         VALUES($1,CURRENT_DATE,$2,$3,$4,$5,$6,$7,$8,$9,$10,'Draft') RETURNING *`,
        [po_no?.next_doc_no, supplier_id, pr_id, payment_terms, delivery_date,
         taxable, cgst, sgst, igst, taxable + cgst + sgst + igst]);
      const poId = rows[0].id;
      for (const d of details) {
        await client.query(
          `INSERT INTO purchase_order_details (po_id,item_id,qty,uom,unit_rate,taxable_amt,tax_id,cgst_amt,sgst_amt,total_amt)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [poId, d.item_id, d.qty, d.uom, d.unit_rate, d.taxable_amt, d.tax_id, d.cgst_amt, d.sgst_amt, d.total_amt]);
      }
      return rows[0];
    });
    sendOk(res, poRow);
  } catch (e) { sendErr(res, e); }
});

app.patch('/api/purchase-orders/:id/approve', async (req, res) => {
  try {
    const row = await queryOne(
      `UPDATE purchase_order SET status='Approved' WHERE id=$1 RETURNING *`, [req.params.id]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

// ─── WORK ORDERS ────────────────────────────────────────────

app.get('/api/work-orders', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT wo.*, cm.customer_name, vm.rig_id
      FROM work_order wo
      LEFT JOIN customer_master cm ON cm.id=wo.customer_id
      LEFT JOIN vehicle_master vm ON vm.id=wo.vehicle_id
      ORDER BY wo.wo_date DESC`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

app.post('/api/work-orders', async (req, res) => {
  try {
    const { customer_id, vehicle_id, booking_id, scope_of_work, planned_start, planned_end } = req.body;
    const wo_no = await queryOne<{next_doc_no:string}>(`SELECT next_doc_no('work_order') AS next_doc_no`);
    const row = await queryOne(
      `INSERT INTO work_order (wo_no,wo_date,customer_id,vehicle_id,booking_id,scope_of_work,planned_start,planned_end)
       VALUES($1,CURRENT_DATE,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [wo_no?.next_doc_no, customer_id, vehicle_id, booking_id, scope_of_work, planned_start, planned_end]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

// ─── JOB CARDS ──────────────────────────────────────────────

app.get('/api/job-cards', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT jc.*, wo.wo_no, em.emp_name AS assigned_name
      FROM job_card jc
      LEFT JOIN work_order wo ON wo.id=jc.wo_id
      LEFT JOIN employee_master em ON em.id=jc.assigned_to
      ORDER BY jc.jc_date DESC`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

app.post('/api/job-cards', async (req, res) => {
  try {
    const { wo_id, component_name, drawing_no, qty, material, assigned_to, std_hours } = req.body;
    const jc_no = await queryOne<{next_doc_no:string}>(`SELECT next_doc_no('job_card') AS next_doc_no`);
    const row = await queryOne(
      `INSERT INTO job_card (jc_no,jc_date,wo_id,component_name,drawing_no,qty,material,assigned_to,std_hours)
       VALUES($1,CURRENT_DATE,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [jc_no?.next_doc_no, wo_id, component_name, drawing_no, qty, material, assigned_to, std_hours]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

// ─── SERVICE INVOICES ───────────────────────────────────────

app.get('/api/invoices', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT si.*, cm.customer_name, cm.gstin AS customer_gstin, wo.wo_no
      FROM service_invoice si
      JOIN customer_master cm ON cm.id=si.customer_id
      LEFT JOIN work_order wo ON wo.id=si.wo_id
      ORDER BY si.invoice_date DESC`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

app.post('/api/invoices', async (req, res) => {
  try {
    const { customer_id, wo_id, customer_po_no, place_of_supply, details } = req.body;
    const inv_no = await queryOne<{next_doc_no:string}>(`SELECT next_doc_no('service_invoice') AS next_doc_no`);

    let taxable = 0, cgst = 0, sgst = 0, igst = 0;
    for (const d of details) {
      taxable += Number(d.taxable_amt);
      cgst    += Number(d.cgst_amt);
      sgst    += Number(d.sgst_amt);
      igst    += Number(d.igst_amt ?? 0);
    }
    const total = taxable + cgst + sgst + igst;

    // TDS check
    const cust = await queryOne(`SELECT tds_rate, tds_section FROM customer_master WHERE id=$1`, [customer_id]);
    const tds_rate   = cust?.tds_rate  ?? 0;
    const tds_amount = (total * tds_rate) / 100;
    const net_payable = total - tds_amount;

    const invRow = await transaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO service_invoice (invoice_no,invoice_date,customer_id,wo_id,customer_po_no,
         place_of_supply,taxable_amount,cgst_amount,sgst_amount,igst_amount,total_amount,
         tds_section,tds_rate,tds_amount,net_payable,status)
         VALUES($1,CURRENT_DATE,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'Draft') RETURNING *`,
        [inv_no?.next_doc_no, customer_id, wo_id, customer_po_no, place_of_supply,
         taxable, cgst, sgst, igst, total, cust?.tds_section, tds_rate, tds_amount, net_payable]);
      const invId = rows[0].id;
      for (const d of details) {
        await client.query(
          `INSERT INTO service_invoice_details (invoice_id,description,sac_code,qty,unit_rate,
           taxable_amt,tax_id,cgst_amt,sgst_amt,total_amt)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [invId, d.description, d.sac_code, d.qty, d.unit_rate,
           d.taxable_amt, d.tax_id, d.cgst_amt, d.sgst_amt, d.total_amt]);
      }
      return rows[0];
    });
    sendOk(res, invRow);
  } catch (e) { sendErr(res, e); }
});

// ─── ACCOUNTS ────────────────────────────────────────────────

app.get('/api/accounts/receipts', async (_req, res) => {
  try {
    sendOk(res, await query(`
      SELECT re.*, cm.customer_name FROM receipt_entry re
      LEFT JOIN customer_master cm ON cm.id=re.customer_id
      ORDER BY re.receipt_date DESC`));
  } catch (e) { sendErr(res, e); }
});

app.post('/api/accounts/receipts', async (req, res) => {
  try {
    const { customer_id, payment_mode, bank_account, utr_no, amount, tds_amount, tds_certificate, against_invoice, remarks } = req.body;
    const rcp_no = await queryOne<{next_doc_no:string}>(`SELECT next_doc_no('receipt') AS next_doc_no`);
    const row = await queryOne(
      `INSERT INTO receipt_entry (receipt_no,receipt_date,customer_id,payment_mode,bank_account,utr_no,amount,tds_amount,tds_certificate,against_invoice,remarks)
       VALUES($1,CURRENT_DATE,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [rcp_no?.next_doc_no, customer_id, payment_mode, bank_account, utr_no, amount, tds_amount, tds_certificate, against_invoice, remarks]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

app.get('/api/accounts/ledger', async (req, res) => {
  try {
    const { customer_id, from_date, to_date } = req.query;
    const rows = await query(`
      SELECT 'Invoice' AS txn_type, invoice_no AS doc_no, invoice_date AS txn_date,
             total_amount AS debit_amt, 0 AS credit_amt
      FROM service_invoice WHERE customer_id=$1
        AND invoice_date BETWEEN $2 AND $3
      UNION ALL
      SELECT 'Receipt', receipt_no, receipt_date, 0, amount
      FROM receipt_entry WHERE customer_id=$1
        AND receipt_date BETWEEN $2 AND $3
      ORDER BY txn_date`,
      [customer_id, from_date || '2026-04-01', to_date || 'now()']);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

// ─── NC / QC ─────────────────────────────────────────────────

app.get('/api/nc', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT nc.*, jc.jc_no, jc.component_name, em.emp_name AS detected_by_name
      FROM nc_report nc
      LEFT JOIN job_card jc ON jc.id=nc.jc_id
      LEFT JOIN employee_master em ON em.id=nc.detected_by
      ORDER BY nc.nc_date DESC`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

app.post('/api/nc', async (req, res) => {
  try {
    const { jc_id, nc_type, description, detected_by, disposition } = req.body;
    const nc_no = await queryOne<{next_doc_no:string}>(`SELECT next_doc_no('nc_report') AS next_doc_no`);
    const row = await queryOne(
      `INSERT INTO nc_report (nc_no,nc_date,jc_id,nc_type,description,detected_by,disposition)
       VALUES($1,CURRENT_DATE,$2,$3,$4,$5,$6) RETURNING *`,
      [nc_no?.next_doc_no, jc_id, nc_type, description, detected_by, disposition]);
    sendOk(res, row);
  } catch (e) { sendErr(res, e); }
});

// ─── REPORTS ─────────────────────────────────────────────────

app.get('/api/reports/monthly-revenue', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT TO_CHAR(invoice_date,'Mon YYYY') AS month,
             EXTRACT(YEAR FROM invoice_date)*100 + EXTRACT(MONTH FROM invoice_date) AS sort_key,
             COUNT(*) AS invoice_count,
             SUM(taxable_amount) AS taxable,
             SUM(total_amount) AS total,
             SUM(cgst_amount+sgst_amount+igst_amount) AS gst_collected
      FROM service_invoice
      WHERE invoice_date >= NOW() - INTERVAL '6 months'
        AND status != 'Cancelled'
      GROUP BY 1,2 ORDER BY 2`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

app.get('/api/reports/stock-below-min', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT im.*, ig.group_name,
        im.reorder_level - im.current_stock AS shortage
      FROM item_master im
      LEFT JOIN item_group_master ig ON ig.id=im.item_group_id
      WHERE im.current_stock <= im.min_stock AND im.active=TRUE
      ORDER BY shortage DESC`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

app.get('/api/reports/completed-jobs', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT jc.*, wo.wo_no, cm.customer_name,
        ROUND((jc.actual_hours - jc.std_hours)::numeric,2) AS hour_variance
      FROM job_card jc
      LEFT JOIN work_order wo ON wo.id=jc.wo_id
      LEFT JOIN customer_master cm ON cm.id=wo.customer_id
      WHERE jc.status='Completed'
      ORDER BY jc.jc_date DESC LIMIT 100`);
    sendOk(res, rows);
  } catch (e) { sendErr(res, e); }
});

// ─── MANUAL SCAN HELPER ──────────────────────────────────────

async function runManualReorderScan() {
  const items = await query(`
    SELECT im.*, s.id AS preferred_supplier_id
    FROM item_master im
    LEFT JOIN LATERAL (
      SELECT po.supplier_id AS id FROM purchase_order po
      JOIN purchase_order_details pod ON pod.po_id=po.id
      WHERE pod.item_id=im.id ORDER BY po.po_date DESC LIMIT 1
    ) s ON TRUE
    WHERE im.auto_po_enabled=TRUE AND im.current_stock <= im.reorder_level`);

  const config = await queryOne(`SELECT * FROM reorder_config LIMIT 1`);
  const triggered: any[] = [];

  for (const item of items) {
    // Check duplicate block
    const existing = await queryOne(
      `SELECT id FROM purchase_order po
       JOIN purchase_order_details pod ON pod.po_id=po.id
       WHERE pod.item_id=$1 AND po.is_auto=TRUE
         AND po.created_at > NOW() - ($2 || ' days')::INTERVAL
         AND po.status NOT IN ('Cancelled','GRN Done')`,
      [item.id, config?.block_duplicate_days ?? 7]);
    if (existing) continue;

    const lastRate = await queryOne(
      `SELECT unit_rate FROM purchase_order_details pod
       JOIN purchase_order po ON po.id=pod.po_id
       WHERE pod.item_id=$1 ORDER BY po.po_date DESC LIMIT 1`,
      [item.id]);

    const rate     = lastRate?.unit_rate ?? item.unit_rate ?? 0;
    const taxable  = rate * item.reorder_qty;
    const cgst     = taxable * 0.09;
    const sgst     = taxable * 0.09;
    const total    = taxable + cgst + sgst;
    const approvalNeeded = total >= (config?.approval_above ?? 50000);

    if (!item.preferred_supplier_id) continue;

    const po_no_row = await queryOne<{next_doc_no:string}>(`SELECT next_doc_no('auto_purchase_order') AS next_doc_no`);

    const poRow = await queryOne(
      `INSERT INTO purchase_order (po_no,po_date,supplier_id,taxable_amount,cgst_amount,sgst_amount,total_amount,status,is_auto,auto_triggered_at)
       VALUES($1,CURRENT_DATE,$2,$3,$4,$5,$6,$7,TRUE,NOW()) RETURNING *`,
      [po_no_row?.next_doc_no, item.preferred_supplier_id, taxable, cgst, sgst, total,
       approvalNeeded ? 'Pending Approval' : 'Approved']);

    await queryOne(
      `INSERT INTO purchase_order_details (po_id,item_id,qty,uom,unit_rate,taxable_amt,cgst_amt,sgst_amt,total_amt)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [poRow?.id, item.id, item.reorder_qty, item.uom, rate, taxable, cgst, sgst, total]);

    await queryOne(
      `INSERT INTO reorder_log (item_id,item_code,item_name,current_stock,reorder_level,min_stock,action_taken,po_id,po_no,log_type)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,'auto_po')`,
      [item.id, item.item_code, item.item_name, item.current_stock,
       item.reorder_level, item.min_stock,
       `Auto-PO ${po_no_row?.next_doc_no} raised`, poRow?.id, po_no_row?.next_doc_no]);

    triggered.push({ item: item.item_name, po_no: po_no_row?.next_doc_no, total, status: approvalNeeded ? 'Pending Approval' : 'Approved' });
  }

  if (triggered.length > 0) {
    await sendReorderAlert(triggered, config?.notify_emails ?? '');
  }

  return { scanned: items.length, triggered };
}

// ─── START ───────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`Velson ERP API running on http://localhost:${PORT}`);
  startReorderCron(runManualReorderScan);
});

export default app;
