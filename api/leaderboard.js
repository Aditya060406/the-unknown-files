import { buildPublicLeaderboardSnapshot } from '../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const snapshot = await buildPublicLeaderboardSnapshot();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(snapshot);
  } catch {
    return res.status(500).json({ error: 'Failed to load leaderboard' });
  }
}
