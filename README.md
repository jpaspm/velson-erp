# Velson ERP – Drilling & Rig Modification Management System

**velson.in** · Full-stack ERP for end-to-end rig modification work order management

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 18 + TypeScript + Vite                    |
| Routing    | React Router v6                                 |
| Charts     | Recharts                                        |
| Backend    | Node.js + Express + TypeScript                  |
| Database   | PostgreSQL 15+                                  |
| Scheduler  | node-cron (auto-reorder scan)                   |
| Email      | Nodemailer (reorder alerts)                     |
| Styling    | Custom CSS (design tokens, no Tailwind needed)  |

---

## Project Structure

```
velson-erp/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example                  ← Copy to .env and fill in
│
├── src/
│   ├── main.tsx                  ← React entry point
│   ├── App.tsx                   ← Router setup (16 routes)
│   ├── index.css                 ← Global styles & design tokens
│   │
│   ├── db/
│   │   ├── pool.ts               ← PostgreSQL connection pool
│   │   ├── schema.sql            ← Full DB schema (run first)
│   │   └── seed.sql              ← Master data (run second)
│   │
│   ├── server.ts                 ← Express API server (all routes)
│   │
│   ├── services/
│   │   ├── reorderEngine.ts      ← node-cron scheduler
│   │   └── mailer.ts             ← Email alerts for auto-POs
│   │
│   ├── types/
│   │   └── index.ts              ← All TypeScript interfaces
│   │
│   ├── utils/
│   │   ├── api.ts                ← Axios API client (all endpoints)
│   │   └── format.ts             ← Indian number/currency/GST helpers
│   │
│   └── components/
│       ├── Layout.tsx            ← Sidebar + topbar
│       ├── ui.tsx                ← Reusable components (Card, Table, Badge…)
│       ├── dashboard/            ← Management dashboard with charts
│       ├── auto-reorder/         ← ★ Auto-reorder engine (full feature)
│       ├── service/              ← Service quotation & work orders
│       ├── technical/            ← Job cards & routing
│       ├── production/           ← Production execution
│       ├── bom/                  ← Bill of materials
│       ├── ccms/                 ← Change control
│       ├── purchase/             ← PO & PR management
│       ├── store/                ← Inventory, GRN, gate entry
│       ├── dc/                   ← Delivery challan
│       ├── nc/                   ← Non-conformance & QC
│       ├── quotation/            ← Sales quotation & performa
│       ├── sales/                ← Tax invoices (GST compliant)
│       ├── maintenance/          ← Breakdown tracking
│       ├── accounts/             ← Receipts, payments, ledger
│       ├── reports/              ← MIS analytics
│       └── masters/              ← Company, items, suppliers…
```

---

## Setup Instructions

### 1. Prerequisites
- Node.js 20+
- PostgreSQL 15+
- npm 9+

### 2. Clone & Install

```bash
git clone https://github.com/your-org/velson-erp.git
cd velson-erp
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials and SMTP settings
```

### 4. Database Setup

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE velson_erp;"

# Run schema (creates all tables, triggers, functions)
psql -U postgres -d velson_erp -f src/db/schema.sql

# Run seed data (masters: items, suppliers, customers, tax rates)
psql -U postgres -d velson_erp -f src/db/seed.sql
```

### 5. Run Development

```bash
# Terminal 1: API server (port 4000)
npx ts-node src/server.ts

# Terminal 2: React dev server (port 3000)
npm run dev
```

Open http://localhost:3000

### 6. Production Build

```bash
npm run build
# Serve dist/ with Nginx or any static host
# Run API server with pm2: pm2 start src/server.ts --interpreter ts-node
```

---

## Indian Financial Standards

All billing, costing, and banking follows Indian statutory requirements:

| Feature              | Implementation                                              |
|----------------------|-------------------------------------------------------------|
| GST                  | CGST + SGST (intra-state) / IGST (inter-state) with %      |
| HSN / SAC Codes      | Configured per item and service line                        |
| GSTIN                | Stored for company, all customers and suppliers             |
| State Code           | 33 (Tamil Nadu) default, configurable per party             |
| TDS                  | Sec 194C (2%), 194J (10%), 194I (10%) per customer config   |
| Invoice Format       | Tax invoice with IRN field for e-Invoice (GSTN API ready)   |
| E-Way Bill           | DC module has E-Way Bill number field (GSTN API ready)      |
| Amount in Words      | `amountInWords()` utility (Indian crore/lakh format)        |
| Bank Payments        | NEFT / RTGS / IMPS / UPI / Cheque with UTR number           |
| Financial Year       | April–March (configured in company master)                  |
| GSTR Filing          | Dashboard shows GSTR-1, GSTR-3B, GSTR-2B due dates         |
| CIN / PAN            | Stored in company and party masters                         |

---

## Auto-Reorder Engine

The auto-reorder system works at **two levels**:

### Level 1 – PostgreSQL Trigger (`schema.sql`)
The `trg_auto_reorder` trigger fires on every `UPDATE` to `item_master.current_stock`.
When stock drops to or below `reorder_level`, it automatically:
1. Checks for duplicate POs within the block period
2. Fetches the preferred supplier and last PO rate
3. Creates a `purchase_order` + `purchase_order_details`
4. Logs the action to `reorder_log`

### Level 2 – Node-cron Scheduler (`reorderEngine.ts`)
Runs every 2 hours (configurable) and calls the full scan:
1. Finds all items below reorder level with `auto_po_enabled = TRUE`
2. Applies duplicate-block logic
3. Creates POs with approval routing:
   - **Below ₹50,000** → Auto-approved, email sent to supplier
   - **Above ₹50,000** → Status `Pending Approval`, email alert to management
4. Sends HTML email alert via Nodemailer

### Level 3 – Manual Scan
`POST /api/reorder/scan` triggers an immediate scan.
Available from the UI "Run Scan Now" button.

---

## Modules Overview

| Module | Priority | Description |
|--------|----------|-------------|
| Service | 1 | Rig work order booking & service quotations |
| Technical | 2 | Job cards, process routing, waiting approvals |
| BOM | 3 | Bill of materials per work order |
| Production | 4 | Job execution, process cards, WO confirmation |
| CCMS | 5 | Change control with customer/internal approval |
| Purchase | 6 | PO, PR, auto-PO management |
| Store | 7 | Gate entry, GRN, material request & issue |
| Auto-Reorder | 7a | Threshold-based automatic spare ordering |
| DC | 8 | Delivery challan with e-Way Bill |
| NC | 9 | Non-conformance reports & QC inspections |
| Quotation | 10 | Sales quotation & performa invoice |
| Sales | 11 | Tax invoices with CGST/SGST/IGST/TDS |
| Maintenance | 12 | Machine breakdown tracking & MTTR |
| Accounts | 13 | Receipts (NEFT/RTGS/UPI), payments, ledger |
| Reports | 14 | MIS: revenue, stock, jobs, QC analytics |
| Masters | 15 | All configuration masters |

---

## API Reference

All endpoints return `{ success: boolean, data: T }`.

```
GET  /api/dashboard/kpis
GET  /api/masters/items          POST /api/masters/items
GET  /api/masters/suppliers
GET  /api/masters/customers
GET  /api/masters/taxes
GET  /api/stock                  POST /api/stock/transaction
GET  /api/reorder/config         PUT  /api/reorder/config
GET  /api/reorder/logs           POST /api/reorder/scan
GET  /api/purchase-orders        POST /api/purchase-orders
GET  /api/purchase-orders/:id
PATCH /api/purchase-orders/:id/approve
GET  /api/work-orders            POST /api/work-orders
GET  /api/job-cards              POST /api/job-cards
GET  /api/invoices               POST /api/invoices
GET  /api/accounts/receipts      POST /api/accounts/receipts
GET  /api/accounts/ledger
GET  /api/nc                     POST /api/nc
GET  /api/reports/monthly-revenue
GET  /api/reports/stock-below-min
GET  /api/reports/completed-jobs
```

---

## License

Proprietary — Velson Engineering Pvt Ltd, Erode, Tamil Nadu.
GSTIN: 33AABCV1234L1Z9
