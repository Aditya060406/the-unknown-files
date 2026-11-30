import { isOrganizerRequestAuthorized } from '../../server/auth.js';
import { buildOrganizerAnalyticsSnapshot } from '../../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isOrganizerRequestAuthorized(req)) {
    return res.status(401).json({ error: 'Organizer authentication required.' });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  let closed = false;
  req.on('close', () => {
    closed = true;
  });

  let lastPayload = '';
  const sendSnapshot = async () => {
    try {
      const snapshot = await buildOrganizerAnalyticsSnapshot();
      const serialized = JSON.stringify(snapshot);
      if (serialized !== lastPayload) {
        lastPayload = serialized;
        res.write(`event: analytics\ndata: ${serialized}\n\n`);
      } else {
        res.write(`: heartbeat ${Date.now()}\n\n`);
      }
    } catch {
      res.write(`event: error\ndata: {"error":"sync_failed"}\n\n`);
    }
  };

  await sendSnapshot();

  const startedAt = Date.now();
  const interval = setInterval(async () => {
    // End gracefully at ~25s on serverless so EventSource auto-reconnects cleanly
    if (closed || Date.now() - startedAt > 25000) {
      clearInterval(interval);
      if (!closed) res.end();
      return;
    }
    await sendSnapshot();
  }, 2500);
}
