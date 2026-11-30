import { getOrganizerPasskey, loadAnswerKey } from '../../server/evaluator.js';
import { isOrganizerRequestAuthorized } from '../../server/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const sessionOk = isOrganizerRequestAuthorized(req);
    const passOk = String(body.passkey || '').trim() === getOrganizerPasskey();
    if (!sessionOk && !passOk) {
      return res.status(401).json({
        authorized: false,
        error: 'The passkey is not correct.',
      });
    }
    const answerKey = loadAnswerKey();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ authorized: true, answerKey });
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Bad request' });
  }
}
