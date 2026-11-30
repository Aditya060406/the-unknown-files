import { isOrganizerRequestAuthorized } from '../../server/auth.js';
import { buildCsvExport } from '../../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isOrganizerRequestAuthorized(req)) {
    return res.status(401).json({ error: 'Organizer authentication required.' });
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const type = url.searchParams.get('type') || 'teams';
    const teamId = url.searchParams.get('teamId') || '';
    const { filename, csv } = await buildCsvExport(type, teamId);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(csv);
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Export failed' });
  }
}
