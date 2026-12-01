import {
  buildOrganizerCookieHeader,
  createOrganizerSessionToken,
  isOrganizerRequestAuthorized,
  verifyOrganizerPasskeyInput,
} from '../../server/auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const authorized = isOrganizerRequestAuthorized(req);
    return res.status(authorized ? 200 : 401).json({ authorized });
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', buildOrganizerCookieHeader('', 0));
    return res.status(200).json({ authorized: false });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    if (!verifyOrganizerPasskeyInput(body.passkey)) {
      return res.status(401).json({
        authorized: false,
        error: 'The organizer passkey is not correct.',
      });
    }
    const token = createOrganizerSessionToken();
    // Clear any legacy persistent cookie so refreshing always prompts for the passkey
    res.setHeader('Set-Cookie', buildOrganizerCookieHeader('', 0));
    return res.status(200).json({ authorized: true, sessionToken: token });
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Bad request' });
  }
}
