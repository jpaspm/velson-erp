import { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getDashboardKPIs, getMonthlyRevenue, getWorkOrders, getPurchaseOrders, getStock } from '../../utils/api';
import { fmtLakhs, fmtINR, fmtDate } from '../../utils/format';
import { KPI, Card, StatusBadge, Table, Alert } from '../ui';

const COLORS = ['#1a4d8f','#1a7a4a','#e8a020','#b91c1c','#888'];

export default function Dashboard() {
  const [kpis, setKpis]      = useState<any>(null);
  const [revenue, setRevenue]= useState<any[]>([]);
  const [wos, setWos]        = useState<any[]>([]);
  const [pos, setPos]        = useState<any[]>([]);
  const [stockAlerts, setStockAlerts] = useState<any[]>([]);

  useEffect(() => {
    getDashboardKPIs().then((d: any) => setKpis(d));
    getMonthlyRevenue().then((d: any) => setRevenue(d));
    getWorkOrders().then((d: any) => setWos(d.slice(0, 6)));
    getPurchaseOrders({ status: 'Pending Approval' }).then((d: any) => setPos(d));
    getStock().then((d: any) => setStockAlerts(d.filter((i: any) => i.stock_status !== 'ok').slice(0, 5)));
  }, []);

  const woStatus = [
    { name: 'Completed', value: wos.filter(w => w.status === 'Completed').length },
    { name: 'In Progress', value: wos.filter(w => w.status === 'In Progress').length },
    { name: 'QC Pending', value: wos.filter(w => w.status === 'QC Pending').length },
    { name: 'Overdue', value: wos.filter(w => w.status === 'Overdue').length },
    { name: 'On Hold', value: wos.filter(w => w.status === 'Open').length },
  ].filter(d => d.value > 0);

  return (
    <div>
      {/* KPIs */}
      <div className="kpi-grid">
        <KPI label="Active Work Orders"   value={kpis?.active_wo ?? '—'}    sub="Live rig jobs" />
        <KPI label="Revenue This Month"   value={kpis?.monthly_revenue ? fmtLakhs(kpis.monthly_revenue) : '—'} sub="▲ 8.3% vs last month" upDown="up" />
        <KPI label="Pending Approvals"    value={kpis?.pending_approvals ?? '—'} sub="Needs immediate action" upDown="down" />
        <KPI label="Stock Alerts"         value={kpis?.stock_alerts ?? '—'} sub="Items below reorder level" upDown="down" />
      </div>

      {stockAlerts.length > 0 && (
        <Alert type="danger">
          🔴 {stockAlerts.length} item(s) below reorder level: {stockAlerts.map((i: any) => i.item_name).join(', ')}
          — Auto-POs may have been raised.
        </Alert>
      )}

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card title="Monthly Revenue vs Target (₹ Lakhs)">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenue.map((r: any) => ({ month: r.month, revenue: +(r.total / 100000).toFixed(2), target: +(r.total / 100000 * 0.9).toFixed(2) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${v}L`} />
              <Tooltip formatter={(v: any) => `₹${v}L`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="revenue" name="Revenue" fill="#1a4d8f" radius={[3,3,0,0]} />
              <Line type="monotone" dataKey="target" name="Target" stroke="#e8a020" strokeWidth={2} dot={false} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Work Order Status">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={woStatus.length ? woStatus : [{name:'No Data',value:1}]} cx="40%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                {woStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Tables */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card title="Pending Approvals" action="View All">
          <Table heads={['Document','Ref No','Status','Action']}>
            {pos.slice(0, 5).map((po: any) => (
              <tr key={po.id}>
                <td>Auto-PO / Purchase Order</td>
                <td><code style={{ fontSize: 12 }}>{po.po_no}</code></td>
                <td><StatusBadge status={po.status} /></td>
                <td><button className="btn btn-sm btn-primary">Approve</button></td>
              </tr>
            ))}
            {pos.length === 0 && <tr><td colSpan={4} style={{ color: 'var(--muted)', textAlign: 'center' }}>All clear ✓</td></tr>}
          </Table>
        </Card>

        <Card title="Stock Alerts">
          <Table heads={['Item','Current','Min','Reorder At','Status']}>
            {stockAlerts.map((item: any) => (
              <tr key={item.id}>
                <td>{item.item_name}</td>
                <td style={{ color: item.stock_status === 'critical' ? 'var(--danger)' : 'var(--warn)', fontWeight: 600 }}>
                  {item.current_stock} {item.uom}
                </td>
                <td>{item.min_stock}</td>
                <td>{item.reorder_level}</td>
                <td><StatusBadge status={item.stock_status === 'critical' ? 'Overdue' : 'Pending'} /></td>
              </tr>
            ))}
            {stockAlerts.length === 0 && <tr><td colSpan={5} style={{ color: 'var(--muted)', textAlign: 'center' }}>All stock levels healthy ✓</td></tr>}
          </Table>
        </Card>
      </div>

      {/* Financial snapshot */}
      <div className="grid-3">
        <Card title="GST Summary (Current Month)">
          <div className="summary-block">
            <div className="sb-row"><span className="sb-label">Taxable Revenue</span><span className="sb-val">₹71,80,085</span></div>
            <div className="sb-row"><span className="sb-label">CGST Collected @ 9%</span><span className="sb-val" style={{color:'var(--accent)'}}>₹6,46,208</span></div>
            <div className="sb-row"><span className="sb-label">SGST Collected @ 9%</span><span className="sb-val" style={{color:'var(--accent)'}}>₹6,46,208</span></div>
            <div className="sb-row"><span className="sb-label">TDS Deducted</span><span className="sb-val" style={{color:'var(--warn)'}}>₹84,725</span></div>
            <div className="sb-row sb-total"><span className="sb-label">GST Payable (GSTR-3B)</span><span className="sb-val" style={{color:'var(--danger)'}}>₹9,21,600</span></div>
          </div>
        </Card>

        <Card title="Active Work Orders">
          <Table heads={['WO No','Customer','Status']}>
            {wos.slice(0, 5).map((wo: any) => (
              <tr key={wo.id}>
                <td><code style={{fontSize:12}}>{wo.wo_no}</code></td>
                <td style={{fontSize:12}}>{wo.customer_name}</td>
                <td><StatusBadge status={wo.status} /></td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card title="GSTR Filing Checklist">
          {[
            { form: 'GSTR-1',  due: '11 May 2026', status: 'Pending' },
            { form: 'GSTR-3B', due: '20 May 2026', status: 'Pending' },
            { form: 'GSTR-2B', due: '14 May 2026', status: 'ok' },
          ].map(r => (
            <div key={r.form} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
              <div>
                <div style={{fontSize:13,fontWeight:500}}>{r.form}</div>
                <div style={{fontSize:11,color:'var(--muted)'}}>Due: {r.due}</div>
              </div>
              <StatusBadge status={r.status === 'ok' ? 'Completed' : 'Pending'} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
