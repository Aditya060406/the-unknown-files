import { isOrganizerRequestAuthorized } from '../../server/auth.js';
import { buildOrganizerAnalyticsSnapshot } from '../../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isOrganizerRequestAuthorized(req)) {
    return res.status(401).json({ error: 'Organizer authentication required.' });
  }
  try {
    const snapshot = await buildOrganizerAnalyticsSnapshot();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(snapshot);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to load analytics' });
  }
}
