import cron from 'node-cron';

const SCHEDULES: Record<string, string> = {
  'every-2-hours':  '0 */2 * * *',
  'every-6-hours':  '0 */6 * * *',
  'daily-8am':      '0 8 * * *',
  'on-transaction': '', // triggered manually
};

let currentTask: cron.ScheduledTask | null = null;

export function startReorderCron(scanFn: () => Promise<any>) {
  const schedule = SCHEDULES['every-2-hours'];
  if (!schedule) return;

  currentTask = cron.schedule(schedule, async () => {
    console.log(`[${new Date().toISOString()}] Auto-reorder scan started`);
    try {
      const result = await scanFn();
      console.log(`[Reorder] Scanned: ${result.scanned}, Triggered: ${result.triggered.length}`);
    } catch (err) {
      console.error('[Reorder] Scan failed:', err);
    }
  });

  console.log('[Reorder Engine] Cron scheduled:', schedule);
}

export function stopReorderCron() {
  currentTask?.stop();
}
