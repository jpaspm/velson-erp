import { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import toast from 'react-hot-toast';
import {
  getStock, getReorderConfig, updateReorderConfig,
  getReorderLogs, runReorderScan, getPurchaseOrders, approvePurchaseOrder
} from '../../utils/api';
import { fmtINR, fmtDateTime } from '../../utils/format';
import { Card, KPI, Table, Button, Alert, Tabs, StatusBadge } from '../ui';
import type { ItemMaster, ReorderConfig, ReorderLog, PurchaseOrder } from '../../types';

export default function AutoReorderModule() {
  const [tab, setTab]         = useState('Stock Monitor');
  const [items, setItems]     = useState<ItemMaster[]>([]);
  const [config, setConfig]   = useState<ReorderConfig | null>(null);
  const [logs, setLogs]       = useState<ReorderLog[]>([]);
  const [autoPOs, setAutoPOs] = useState<PurchaseOrder[]>([]);
  const [scanning, setScanning] = useState(false);

  const load = useCallback(async () => {
    const [s, c, l, p] = await Promise.all([
      getStock() as any,
      getReorderConfig() as any,
      getReorderLogs(50) as any,
      getPurchaseOrders({ is_auto: true }) as any,
    ]);
    setItems(s);
    setConfig(c);
    setLogs(l);
    setAutoPOs(p);
  }, []);

  useEffect(() => { load(); }, [load]);

  const critical = items.filter(i => i.stock_status === 'critical');
  const warning  = items.filter(i => i.stock_status === 'warning');
  const pending  = autoPOs.filter(p => p.status === 'Pending Approval');

  async function handleScan() {
    setScanning(true);
    try {
      const res: any = await runReorderScan();
      toast.success(`Scan complete. ${res.triggered?.length ?? 0} auto-PO(s) raised.`);
      await load();
    } catch { toast.error('Scan failed'); }
    finally { setScanning(false); }
  }

  async function handleApprove(id: string) {
    await approvePurchaseOrder(id);
    toast.success('PO Approved');
    await load();
  }

  async function handleConfigSave() {
    if (!config) return;
    await updateReorderConfig(config);
    toast.success('Configuration saved');
  }

  const barData = items.map(i => ({
    name:    i.item_code,
    current: i.current_stock,
    min:     i.min_stock,
    reorder: i.reorder_level,
    color:   i.stock_status === 'critical' ? '#b91c1c' : i.stock_status === 'warning' ? '#b85c00' : '#1a7a4a',
  }));

  return (
    <div>
      {/* Engine Status Bar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16, flexWrap:'wrap', gap:10 }}>
        <div>
          <div className="page-title">Auto-Reorder Engine</div>
          <div className="page-subtitle">PostgreSQL trigger + scheduled cron · Indian GST-compliant POs</div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div className="pulse-dot" />
          <span style={{ fontSize:12, color:'var(--muted)' }}>Engine active · Scan every 2 hrs</span>
          <Button variant="primary" size="sm" onClick={handleScan} disabled={scanning}>
            {scanning ? 'Scanning…' : '▶ Run Scan Now'}
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <KPI label="Below Reorder Level" value={critical.length} sub="Auto-PO triggered" upDown={critical.length > 0 ? 'down' : undefined} />
        <KPI label="Approaching Minimum" value={warning.length}  sub="Within 20% of min stock" />
        <KPI label="Auto-POs Raised"     value={autoPOs.length}  sub="All time" />
        <KPI label="Pending Approval"    value={pending.length}  sub={pending.length ? 'Needs Ganapathy Sir' : 'All clear'} upDown={pending.length > 0 ? 'down' : undefined} />
      </div>

      {critical.length > 0 && (
        <Alert type="danger">
          🔴 {critical.length} item(s) below reorder level — Auto-POs raised: {critical.map(i => i.item_name).join(', ')}
        </Alert>
      )}
      {warning.length > 0 && (
        <Alert type="warn">
          ⚠ {warning.length} item(s) approaching minimum stock: {warning.map(i => i.item_name).join(', ')}
        </Alert>
      )}
      {critical.length === 0 && warning.length === 0 && (
        <Alert type="ok">✓ All stock levels healthy. No reorders required.</Alert>
      )}

      <Tabs
        tabs={['Stock Monitor','Threshold Config','Auto-POs Generated','Audit Log']}
        active={tab}
        onChange={setTab}
      />

      {/* ── STOCK MONITOR ── */}
      {tab === 'Stock Monitor' && (
        <Card title="Live Stock vs Thresholds">
          <div style={{ display:'flex', gap:20, marginBottom:14, fontSize:11, color:'var(--muted)', flexWrap:'wrap' }}>
            {[['#1a7a4a','Healthy'],['#b85c00','Near minimum'],['#b91c1c','Below reorder – auto-PO triggered'],['var(--accent2)','Min stock line'],['var(--danger)','Reorder level']].map(([c,l]) => (
              <span key={l} style={{ display:'flex', alignItems:'center', gap:5 }}>
                <span style={{ width:10, height:4, background:c, borderRadius:2, display:'inline-block' }} />
                {l}
              </span>
            ))}
          </div>

          {items.map(item => {
            const max = Math.max(item.current_stock, item.min_stock * 2, item.reorder_qty, 1);
            const pct = (n: number) => Math.min(100, Math.round((n / max) * 100));
            const color = item.stock_status === 'critical' ? '#b91c1c' : item.stock_status === 'warning' ? '#b85c00' : '#1a7a4a';
            return (
              <div key={item.id} style={{ marginBottom:16 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4, flexWrap:'wrap', gap:6 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ fontSize:13, fontWeight:500 }}>{item.item_name}</span>
                    <span style={{ fontSize:11, color:'var(--muted)' }}>{item.item_code}</span>
                    <StatusBadge status={item.stock_status === 'critical' ? 'Overdue' : item.stock_status === 'warning' ? 'Pending' : 'Completed'} />
                    {item.auto_po_enabled
                      ? <span className="badge badge-info">Auto-PO ON</span>
                      : <span className="badge badge-gray">Manual</span>}
                  </div>
                  <div style={{ display:'flex', gap:14, fontSize:12 }}>
                    <span style={{ color:'var(--muted)' }}>Current: <b style={{ color }}>{item.current_stock} {item.uom}</b></span>
                    <span style={{ color:'var(--muted)' }}>Min: {item.min_stock}</span>
                    <span style={{ color:'var(--muted)' }}>Reorder at: {item.reorder_level}</span>
                    <span style={{ color:'var(--muted)' }}>Order qty: {item.reorder_qty}</span>
                  </div>
                </div>
                <div className="stock-bar">
                  <div className="stock-fill" style={{ width:`${pct(item.current_stock)}%`, background:color }} />
                  <div className="threshold-line" style={{ left:`${pct(item.min_stock)}%` }} title={`Min: ${item.min_stock}`} />
                  <div className="reorder-line"   style={{ left:`${pct(item.reorder_level)}%` }} title={`Reorder at: ${item.reorder_level}`} />
                </div>
              </div>
            );
          })}

          <div style={{ marginTop:20 }}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="current" name="Current Stock" radius={[3,3,0,0]}>
                  {barData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* ── THRESHOLD CONFIG ── */}
      {tab === 'Threshold Config' && config && (
        <div>
          <Card title="Global Auto-Reorder Settings" className="mb-4" style={{ marginBottom:16 }}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Engine Mode</label>
                <select className="form-select" value={config.engine_mode} onChange={e => setConfig({ ...config, engine_mode: e.target.value as any })}>
                  <option value="fully-auto">Fully automatic (auto-raise PO, no approval)</option>
                  <option value="semi-auto">Semi-automatic (draft PO, needs approval above threshold)</option>
                  <option value="alert-only">Alert only (no PO raised)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Approval Required Above (₹)</label>
                <input className="form-input" type="number" value={config.approval_above}
                  onChange={e => setConfig({ ...config, approval_above: +e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Scan Frequency</label>
                <select className="form-select" value={config.scan_frequency} onChange={e => setConfig({ ...config, scan_frequency: e.target.value })}>
                  <option value="every-2-hours">Every 2 hours</option>
                  <option value="every-6-hours">Every 6 hours</option>
                  <option value="daily-8am">Daily at 8:00 AM</option>
                  <option value="on-transaction">On every GRN / Issue transaction</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Block Duplicate PO (days)</label>
                <input className="form-input" type="number" value={config.block_duplicate_days}
                  onChange={e => setConfig({ ...config, block_duplicate_days: +e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notify Emails (comma-separated)</label>
              <input className="form-input" value={config.notify_emails}
                onChange={e => setConfig({ ...config, notify_emails: e.target.value })} />
            </div>
            <div style={{ display:'flex', gap:20, marginBottom:12 }}>
              {[
                { key:'consolidate_po', label:'Consolidate POs by supplier', sub:'Combine items from same supplier into one PO' },
                { key:'use_last_po_rate', label:'Use last PO rate as default', sub:'Pull rate from most recent PO for same item' },
              ].map(opt => (
                <div key={opt.key} style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--surface2)', borderRadius:8, padding:'12px 14px' }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:500 }}>{opt.label}</div>
                    <div style={{ fontSize:11, color:'var(--muted)' }}>{opt.sub}</div>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" checked={(config as any)[opt.key]}
                      onChange={e => setConfig({ ...config, [opt.key]: e.target.checked } as any)} />
                    <div className="toggle-track" />
                    <div className="toggle-thumb" />
                  </label>
                </div>
              ))}
            </div>
            <Button variant="primary" onClick={handleConfigSave}>Save Settings</Button>
          </Card>

          <Card title="Per-Item Threshold Configuration">
            <Table heads={['Item','Code','UOM','Current Stock','Min Stock','Reorder At','Order Qty','Last Rate','Auto-PO']}>
              {items.map(item => (
                <tr key={item.id}>
                  <td style={{ fontWeight:500 }}>{item.item_name}</td>
                  <td style={{ fontSize:12, color:'var(--muted)' }}>{item.item_code}</td>
                  <td>{item.uom}</td>
                  <td style={{ fontWeight:600, color: item.stock_status === 'critical' ? 'var(--danger)' : item.stock_status === 'warning' ? 'var(--warn)' : 'var(--ok)' }}>
                    {item.current_stock}
                  </td>
                  <td>{item.min_stock}</td>
                  <td>{item.reorder_level}</td>
                  <td>{item.reorder_qty}</td>
                  <td>{fmtINR(item.unit_rate)}</td>
                  <td>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked={item.auto_po_enabled} />
                      <div className="toggle-track" />
                      <div className="toggle-thumb" />
                    </label>
                  </td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>
      )}

      {/* ── AUTO-POs ── */}
      {tab === 'Auto-POs Generated' && (
        <div>
          {autoPOs.map(po => (
            <Card key={po.id} style={{ marginBottom:14 }}>
              <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
                    <span style={{ fontSize:14, fontWeight:600 }}>{po.po_no}</span>
                    {po.status === 'Pending Approval' && <span className="badge badge-danger">⚠ Approval Required</span>}
                    <StatusBadge status={po.status} />
                  </div>
                  <div style={{ fontSize:12, color:'var(--muted)' }}>Supplier: {po.supplier_name} · Raised: {fmtDateTime(po.auto_triggered_at || po.po_date)}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:12, color:'var(--muted)' }}>Taxable: {fmtINR(po.taxable_amount)}</div>
                  <div style={{ fontSize:12, color:'var(--muted)' }}>CGST+SGST: {fmtINR((po.cgst_amount||0)+(po.sgst_amount||0))}</div>
                  <div style={{ fontSize:16, fontWeight:700, color:'var(--accent)' }}>{fmtINR(po.total_amount)}</div>
                </div>
              </div>
              <div style={{ borderTop:'1px solid var(--border)', marginTop:12, paddingTop:10, display:'flex', gap:8, flexWrap:'wrap' }}>
                {po.status === 'Pending Approval' && (
                  <>
                    <Button variant="primary" size="sm" onClick={() => handleApprove(po.id)}>Approve PO</Button>
                    <Button size="sm">Edit Qty / Rate</Button>
                    <Button size="sm">Cancel</Button>
                  </>
                )}
                {po.status === 'Approved' && (
                  <>
                    <Button size="sm">Send to Supplier</Button>
                    <Button size="sm">Download PDF</Button>
                  </>
                )}
                {po.status === 'Sent to Supplier' && (
                  <>
                    <Button size="sm">Record GRN</Button>
                    <Button size="sm">Track Delivery</Button>
                  </>
                )}
                {po.status === 'GRN Done' && (
                  <span className="badge badge-ok" style={{ padding:'6px 12px' }}>✓ Closed</span>
                )}
              </div>
            </Card>
          ))}
          {autoPOs.length === 0 && <Alert type="info">No auto-POs raised yet. Run a scan or wait for the scheduled scan.</Alert>}
        </div>
      )}

      {/* ── AUDIT LOG ── */}
      {tab === 'Audit Log' && (
        <Card title="Reorder Audit Trail">
          <Table heads={['Date & Time','Item','Stock','Reorder Level','Action','PO No','Type']}>
            {logs.map(log => (
              <tr key={log.id}>
                <td style={{ fontSize:11, whiteSpace:'nowrap' }}>{fmtDateTime(log.logged_at)}</td>
                <td>{log.item_name}</td>
                <td style={{ color: log.current_stock <= log.reorder_level ? 'var(--danger)' : 'var(--ok)', fontWeight:600 }}>
                  {log.current_stock} {/* uom */}
                </td>
                <td>{log.reorder_level}</td>
                <td style={{ fontSize:12 }}>{log.action_taken}</td>
                <td><code style={{ fontSize:11 }}>{log.po_no || '—'}</code></td>
                <td>
                  <span className={`badge ${log.log_type === 'auto_po' ? 'badge-info' : log.log_type === 'warning' ? 'badge-warn' : 'badge-gray'}`}>
                    {log.log_type}
                  </span>
                </td>
              </tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={7} style={{ color:'var(--muted)', textAlign:'center' }}>No logs yet</td></tr>}
          </Table>
        </Card>
      )}
    </div>
  );
}
