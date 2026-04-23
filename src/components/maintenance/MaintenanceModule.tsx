import { useState } from 'react';
import { Card, Alert } from '../ui';

// MaintenanceModule – implement by wiring src/utils/api.ts → maintenance
export default function MaintenanceModule() {
  return (
    <div>
      <div className="page-header">
        <div className="page-title">Maintenance – Breakdown Tracker</div>
        <div className="page-subtitle">Scaffold ready — implement data-fetching from /api/maintenance</div>
      </div>
      <Alert type="info">
        Connect this module using the <code>getItems / post*</code> helpers in <code>src/utils/api.ts</code>.
        Follow the patterns in <code>AutoReorderModule.tsx</code> and <code>Dashboard.tsx</code>.
        All Indian standards (GST, TDS, HSN/SAC) helpers are in <code>src/utils/format.ts</code>.
      </Alert>
      <Card title="Quick Reference – API Endpoints">
        <ul style={{fontSize:13,lineHeight:2.2,paddingLeft:20}}>
          <li><code>GET  /api/maintenance</code> — list records</li>
          <li><code>POST /api/maintenance</code> — create record</li>
          <li>All responses: <code>{ success: boolean, data: T[] }</code></li>
        </ul>
      </Card>
    </div>
  );
}
