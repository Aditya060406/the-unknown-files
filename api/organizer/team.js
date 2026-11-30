import { isOrganizerRequestAuthorized } from '../../server/auth.js';
import { removeTeamRecord } from '../../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isOrganizerRequestAuthorized(req)) {
    return res.status(401).json({ error: 'Organizer authentication required.' });
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const teamId = url.searchParams.get('teamId') || '';
    if (!teamId) {
      return res.status(400).json({ error: 'teamId is required' });
    }
    await removeTeamRecord(teamId);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ deleted: true, teamId });
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Delete failed' });
  }
}
