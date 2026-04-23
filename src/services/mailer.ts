import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST || 'smtp.gmail.com',
  port:   Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendReorderAlert(triggered: any[], notifyEmails: string) {
  if (!notifyEmails || !process.env.SMTP_USER) return;

  const rows = triggered.map(t =>
    `<tr>
      <td style="padding:8px 12px;border-bottom:1px solid #eee">${t.item}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eee">${t.po_no}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eee">₹${Number(t.total).toLocaleString('en-IN')}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eee;color:${t.status === 'Pending Approval' ? '#b91c1c' : '#1a7a4a'}">${t.status}</td>
    </tr>`
  ).join('');

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px">
    <div style="background:#1a4d8f;padding:16px 20px;border-radius:8px 8px 0 0">
      <h2 style="color:#fff;margin:0;font-size:16px">⚙ Velson ERP – Auto-Reorder Alert</h2>
    </div>
    <div style="border:1px solid #ddd;border-top:none;padding:20px;border-radius:0 0 8px 8px">
      <p style="color:#444;margin-top:0">${triggered.length} auto-PO(s) raised at ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead>
          <tr style="background:#f5f5f5">
            <th style="padding:8px 12px;text-align:left">Item</th>
            <th style="padding:8px 12px;text-align:left">PO No</th>
            <th style="padding:8px 12px;text-align:left">Total (₹)</th>
            <th style="padding:8px 12px;text-align:left">Status</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:16px;font-size:12px;color:#888">
        Please log in to Velson ERP to approve pending POs.<br>
        This is an automated alert from <a href="https://velson.in">velson.in</a> ERP system.
      </p>
    </div>
  </div>`;

  await transporter.sendMail({
    from:    `"Velson ERP" <${process.env.SMTP_USER}>`,
    to:      notifyEmails,
    subject: `[Velson ERP] Auto-Reorder: ${triggered.length} PO(s) raised – Action Required`,
    html,
  });
}
