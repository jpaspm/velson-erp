import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import {
  LayoutDashboard, Wrench, ClipboardList, Factory, BookOpen,
  RefreshCcw, ShoppingCart, Warehouse, Truck, AlertTriangle,
  FileText, Receipt, Settings2, BarChart3, Users, ChevronRight,
  Zap, PenTool
} from 'lucide-react';

const NAV = [
  { group: 'Overview', items: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  ]},
  { group: 'Operations', items: [
    { to: '/service',    icon: Wrench,         label: 'Service',           badge: '' },
    { to: '/technical',  icon: ClipboardList,  label: 'Technical / Jobs',  badge: '5' },
    { to: '/production', icon: Factory,        label: 'Production' },
    { to: '/bom',        icon: BookOpen,       label: 'BOM' },
    { to: '/ccms',       icon: RefreshCcw,     label: 'CCMS' },
  ]},
  { group: 'Supply Chain', items: [
    { to: '/purchase',     icon: ShoppingCart, label: 'Purchase' },
    { to: '/store',        icon: Warehouse,    label: 'Store / Inventory' },
    { to: '/auto-reorder', icon: Zap,          label: 'Auto-Reorder',  badge: '🔴' },
    { to: '/dc',           icon: Truck,        label: 'Delivery Challan' },
    { to: '/nc',           icon: AlertTriangle,label: 'NC / Quality' },
  ]},
  { group: 'Sales & Billing', items: [
    { to: '/quotation',   icon: FileText,   label: 'Quotation' },
    { to: '/sales',       icon: Receipt,    label: 'Sales & Invoicing' },
    { to: '/maintenance', icon: Settings2,  label: 'Maintenance' },
  ]},
  { group: 'Finance', items: [
    { to: '/accounts', icon: PenTool,   label: 'Accounts' },
    { to: '/reports',  icon: BarChart3, label: 'Reports' },
  ]},
  { group: 'Administration', items: [
    { to: '/masters', icon: Users, label: 'Masters' },
  ]},
];

const PAGE_TITLES: Record<string, { title: string; dept: string }> = {
  '/dashboard':    { title: 'Management Dashboard',            dept: 'ALL MODULES' },
  '/service':      { title: 'Service – Rig Work Orders',       dept: 'SERVICE' },
  '/technical':    { title: 'Technical – Job Cards & Routing', dept: 'PRODUCTION' },
  '/production':   { title: 'Production – Work Execution',     dept: 'PRODUCTION' },
  '/bom':          { title: 'BOM – Bill of Materials',         dept: 'SERVICE & PRODUCTION' },
  '/ccms':         { title: 'CCMS – Change Control',           dept: 'SERVICE' },
  '/purchase':     { title: 'Purchase – PO & PR',              dept: 'PURCHASE' },
  '/store':        { title: 'Store – Inventory & GRN',         dept: 'STORE & QC' },
  '/auto-reorder': { title: 'Auto-Reorder Engine',             dept: 'STORE' },
  '/dc':           { title: 'Delivery Challan',                dept: 'STORE' },
  '/nc':           { title: 'NC – Non-Conformance & QC',       dept: 'QC' },
  '/quotation':    { title: 'Quotation & Performa Invoice',    dept: 'SALES & MARKETING' },
  '/sales':        { title: 'Sales – Tax Invoice & Billing',   dept: 'SALES & ACCOUNTS' },
  '/maintenance':  { title: 'Maintenance – Breakdown Tracker', dept: 'PRODUCTION' },
  '/accounts':     { title: 'Accounts – Indian Standards',     dept: 'ACCOUNTS' },
  '/reports':      { title: 'Reports & MIS Analytics',         dept: 'ALL TEAMS' },
  '/masters':      { title: 'Masters – Configuration',         dept: 'ADMIN' },
};

export default function Layout() {
  const loc = useLocation();
  const page = PAGE_TITLES[loc.pathname] ?? { title: 'Velson ERP', dept: '' };

  return (
    <div className="app-layout">
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      {/* Sidebar */}
      <aside className="app-sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
            </svg>
          </div>
          <div>
            <div className="logo-text">Velson ERP</div>
            <div className="logo-sub">velson.in · Drilling Co.</div>
          </div>
        </div>

        {NAV.map(grp => (
          <div className="nav-section" key={grp.group}>
            <div className="nav-section-label">{grp.group}</div>
            {grp.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <item.icon size={15} />
                {item.label}
                {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
              </NavLink>
            ))}
          </div>
        ))}
      </aside>

      {/* Main */}
      <div className="app-main">
        <header className="app-topbar">
          <h1 style={{ fontSize: 15, fontWeight: 600, flex: 1 }}>{page.title}</h1>
          <span style={{ fontSize: 11, background: 'var(--accent-light)', color: 'var(--accent)', padding: '3px 10px', borderRadius: 20, fontWeight: 500 }}>
            {page.dept}
          </span>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>FY 2025-26 · GST Reg.</span>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: '#fff', cursor: 'pointer' }}>
            GR
          </div>
        </header>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
