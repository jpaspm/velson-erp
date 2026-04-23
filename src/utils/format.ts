// ─── Indian currency & number utilities ──────────────────────

export function fmtINR(amount: number | string | null | undefined): string {
  const n = Number(amount ?? 0);
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmtLakhs(amount: number | string): string {
  const n = Number(amount ?? 0);
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(2) + ' Cr';
  if (n >= 100000)   return '₹' + (n / 100000).toFixed(2) + ' L';
  return fmtINR(n);
}

export function fmtDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

// Amount in Indian words
const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
              'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
              'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function numToWords(n: number): string {
  if (n === 0) return '';
  if (n < 20)  return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
  if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + numToWords(n % 100) : '');
  if (n < 100000)   return numToWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + numToWords(n % 1000) : '');
  if (n < 10000000) return numToWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + numToWords(n % 100000) : '');
  return numToWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + numToWords(n % 10000000) : '');
}

export function amountInWords(amount: number): string {
  const rupees = Math.floor(amount);
  const paise  = Math.round((amount - rupees) * 100);
  let words = numToWords(rupees) + ' Rupees';
  if (paise > 0) words += ' and ' + numToWords(paise) + ' Paise';
  return words + ' Only';
}

// GST calculation helpers
export function calcGST(taxableAmt: number, cgstPct: number, sgstPct: number, igstPct = 0) {
  const cgst = (taxableAmt * cgstPct) / 100;
  const sgst = (taxableAmt * sgstPct) / 100;
  const igst = (taxableAmt * igstPct) / 100;
  return { cgst, sgst, igst, total: taxableAmt + cgst + sgst + igst };
}

export function calcTaxableFromGross(grossAmt: number, gstPct: number): number {
  return grossAmt / (1 + gstPct / 100);
}

export function calcTDS(amount: number, tdsRate: number): number {
  return (amount * tdsRate) / 100;
}

// Status badge colour map
export const STATUS_COLORS: Record<string, string> = {
  'Open':            'info',
  'In Progress':     'info',
  'Draft':           'gray',
  'Pending':         'warn',
  'Pending Approval':'warn',
  'Approved':        'info',
  'Completed':       'ok',
  'GRN Done':        'ok',
  'Paid':            'ok',
  'Passed':          'ok',
  'Resolved':        'ok',
  'Overdue':         'danger',
  'NC':              'danger',
  'Failed':          'danger',
  'Cancelled':       'danger',
  'QC Pending':      'warn',
  'Rework':          'warn',
  'Dispatched':      'ok',
};
