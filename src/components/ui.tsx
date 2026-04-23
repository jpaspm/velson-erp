import { STATUS_COLORS } from '../utils/format';
import clsx from 'clsx';

// ─── Badge ────────────────────────────────────────────────────
type BadgeVariant = 'ok' | 'warn' | 'danger' | 'info' | 'gray';
export function Badge({ variant, children }: { variant: BadgeVariant; children: React.ReactNode }) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  const v = (STATUS_COLORS[status] || 'gray') as BadgeVariant;
  return <Badge variant={v}>{status}</Badge>;
}

// ─── Button ───────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'danger';
  size?: 'sm' | 'md';
}
export function Button({ variant = 'default', size = 'md', className, children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx('btn', variant === 'primary' && 'btn-primary', variant === 'danger' && 'btn-danger', size === 'sm' && 'btn-sm', className)}
      {...props}
    >
      {children}
    </button>
  );
}

// ─── Card ─────────────────────────────────────────────────────
export function Card({ title, action, onAction, children, className }: {
  title?: string; action?: string; onAction?: () => void;
  children: React.ReactNode; className?: string;
}) {
  return (
    <div className={clsx('card', className)}>
      {title && (
        <div className="card-header">
          <span className="card-title">{title}</span>
          {action && <span className="card-action" onClick={onAction}>{action}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

// ─── KPI ──────────────────────────────────────────────────────
export function KPI({ label, value, sub, upDown }: {
  label: string; value: string | number; sub?: string; upDown?: 'up' | 'down';
}) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub"><span className={upDown === 'up' ? 'kpi-up' : upDown === 'down' ? 'kpi-dn' : ''}>{sub}</span></div>}
    </div>
  );
}

// ─── Table ────────────────────────────────────────────────────
export function Table({ heads, children }: { heads: string[]; children: React.ReactNode }) {
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>{heads.map(h => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

// ─── Alert ────────────────────────────────────────────────────
export function Alert({ type = 'info', children }: {
  type?: 'info' | 'warn' | 'danger' | 'ok'; children: React.ReactNode;
}) {
  return <div className={`alert alert-${type}`}>{children}</div>;
}

// ─── FormInput / Select / Textarea ───────────────────────────
export function FormInput(props: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  const { label, ...rest } = props;
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <input className="form-input" {...rest} />
    </div>
  );
}

export function FormSelect({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <select className="form-select" {...props}>{children}</select>
    </div>
  );
}

export function FormTextarea({ label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <textarea className="form-textarea" {...props} />
    </div>
  );
}

// ─── Progress ─────────────────────────────────────────────────
export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const bg = color || (value >= 80 ? 'var(--ok)' : value >= 50 ? 'var(--accent)' : 'var(--warn)');
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${Math.min(100, value)}%`, background: bg }} />
    </div>
  );
}

// ─── Tabs ─────────────────────────────────────────────────────
export function Tabs({ tabs, active, onChange }: {
  tabs: string[]; active: string; onChange: (t: string) => void;
}) {
  return (
    <div className="tab-row">
      {tabs.map(t => (
        <div key={t} className={`tab${active === t ? ' active' : ''}`} onClick={() => onChange(t)}>{t}</div>
      ))}
    </div>
  );
}

// ─── SummaryBlock ─────────────────────────────────────────────
export function SummaryBlock({ rows, total }: {
  rows: { label: string; value: string }[];
  total?: { label: string; value: string; color?: string };
}) {
  return (
    <div className="summary-block">
      {rows.map(r => (
        <div className="sb-row" key={r.label}>
          <span className="sb-label">{r.label}</span>
          <span className="sb-val">{r.value}</span>
        </div>
      ))}
      {total && (
        <div className="sb-row sb-total">
          <span className="sb-label">{total.label}</span>
          <span className="sb-val" style={{ color: total.color || 'var(--accent)' }}>{total.value}</span>
        </div>
      )}
    </div>
  );
}
