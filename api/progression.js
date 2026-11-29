import {
  buildProgressionSnapshot,
  signProgressionState,
  verifyProgressionToken,
} from '../server/evaluator.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const verifiedIds = verifyProgressionToken(body.progressToken);
    const progression = buildProgressionSnapshot(verifiedIds);
    const progressToken = signProgressionState(verifiedIds);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ progression, progressToken });
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Bad request' });
  }
}
