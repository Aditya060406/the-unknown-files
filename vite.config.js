import { defineConfig, loadEnv } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  buildProgressionSnapshot,
  evaluateFindings,
  signProgressionState,
  verifyProgressionToken,
} from './server/evaluator.js';
import {
  buildOrganizerCookieHeader,
  createOrganizerSessionToken,
  isOrganizerRequestAuthorized,
  verifyOrganizerPasskeyInput,
} from './server/auth.js';
import {
  buildCsvExport,
  buildOrganizerAnalyticsSnapshot,
  buildPublicLeaderboardSnapshot,
  getParticipantTeamState,
  registerParticipantTeam,
  removeParticipantTeam,
  removeTeamRecord,
  syncParticipantTeamEvent,
} from './server/analyticsService.js';

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function createApiMiddleware() {
  return async (req, res, next) => {
    const rawUrl = req.url || '/';
    const urlPath = rawUrl.split('?')[0];
    if (!urlPath.startsWith('/api/')) return next();

    try {
      if (req.method === 'GET' && urlPath === '/api/health') {
        return sendJson(res, 200, { ok: true, caseId: 'UF-047' });
      }

      if (req.method === 'POST' && urlPath === '/api/score') {
        const body = await readJsonBody(req);
        const result = evaluateFindings(body.findings, body.progressToken);
        return sendJson(res, 200, result);
      }

      if (req.method === 'GET' && urlPath === '/api/leaderboard') {
        try {
          const snapshot = await buildPublicLeaderboardSnapshot();
          return sendJson(res, 200, snapshot);
        } catch {
          return sendJson(res, 500, { error: 'Failed to load leaderboard' });
        }
      }

      if (req.method === 'POST' && urlPath === '/api/progression') {
        const body = await readJsonBody(req);
        const verifiedIds = verifyProgressionToken(body.progressToken);
        return sendJson(res, 200, {
          progression: buildProgressionSnapshot(verifiedIds),
          progressToken: signProgressionState(verifiedIds),
        });
      }

      if (req.method === 'POST' && urlPath === '/api/teams/register') {
        const body = await readJsonBody(req);
        const result = await registerParticipantTeam({
          mode: body.mode,
          teamName: body.teamName,
          memberName: body.memberName,
          members: body.members,
          memberList: body.memberList,
          teamCode: body.teamCode,
        });
        return sendJson(res, 201, result);
      }

      if ((req.method === 'GET' || req.method === 'POST') && urlPath === '/api/teams/state') {
        const url = new URL(rawUrl, 'http://localhost');
        const body = req.method === 'POST' ? await readJsonBody(req) : {};
        const teamToken =
          req.headers?.['x-team-token'] ||
          url.searchParams.get('teamToken') ||
          body.teamToken ||
          '';
        const result = await getParticipantTeamState(teamToken);
        return sendJson(res, 200, result);
      }

      if ((req.method === 'POST' || req.method === 'DELETE') && urlPath === '/api/teams/remove') {
        const body = await readJsonBody(req);
        const teamToken = req.headers?.['x-team-token'] || body.teamToken || '';
        const result = await removeParticipantTeam(teamToken);
        return sendJson(res, 200, result);
      }

      if (req.method === 'POST' && urlPath === '/api/teams/event') {
        const body = await readJsonBody(req);
        const result = await syncParticipantTeamEvent({
          teamToken: body.teamToken,
          eventType: body.eventType,
          evidenceId: body.evidenceId,
          findings: body.findings,
          progressToken: body.progressToken,
        });
        return sendJson(res, 200, result);
      }

      if (urlPath === '/api/organizer/auth') {
        if (req.method === 'GET') {
          const authorized = isOrganizerRequestAuthorized(req);
          return sendJson(res, authorized ? 200 : 401, { authorized });
        }
        if (req.method === 'DELETE') {
          res.setHeader('Set-Cookie', buildOrganizerCookieHeader('', 0));
          return sendJson(res, 200, { authorized: false });
        }
        if (req.method === 'POST') {
          const body = await readJsonBody(req);
          if (!verifyOrganizerPasskeyInput(body.passkey)) {
            return sendJson(res, 401, {
              authorized: false,
              error: 'The organizer passkey is not correct.',
            });
          }
          const token = createOrganizerSessionToken();
          res.setHeader('Set-Cookie', buildOrganizerCookieHeader('', 0));
          return sendJson(res, 200, { authorized: true, sessionToken: token });
        }
      }

      if (req.method === 'GET' && urlPath === '/api/organizer/analytics') {
        if (!isOrganizerRequestAuthorized(req)) {
          return sendJson(res, 401, { error: 'Organizer authentication required.' });
        }
        const snapshot = await buildOrganizerAnalyticsSnapshot();
        return sendJson(res, 200, snapshot);
      }

      if (req.method === 'GET' && urlPath === '/api/organizer/stream') {
        if (!isOrganizerRequestAuthorized(req)) {
          return sendJson(res, 401, { error: 'Organizer authentication required.' });
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');

        let closed = false;
        req.on('close', () => {
          closed = true;
        });

        let lastPayload = '';
        const pushSnapshot = async () => {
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

        await pushSnapshot();
        const timer = setInterval(async () => {
          if (closed) {
            clearInterval(timer);
            return;
          }
          await pushSnapshot();
        }, 2000);
        return;
      }

      if (req.method === 'GET' && urlPath === '/api/organizer/export') {
        if (!isOrganizerRequestAuthorized(req)) {
          return sendJson(res, 401, { error: 'Organizer authentication required.' });
        }
        const url = new URL(rawUrl, 'http://localhost');
        const type = url.searchParams.get('type') || 'teams';
        const teamId = url.searchParams.get('teamId') || '';
        const { filename, csv } = await buildCsvExport(type, teamId);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Cache-Control', 'no-store');
        res.end(csv);
        return;
      }

      if (req.method === 'DELETE' && urlPath === '/api/organizer/team') {
        if (!isOrganizerRequestAuthorized(req)) {
          return sendJson(res, 401, { error: 'Organizer authentication required.' });
        }
        const url = new URL(rawUrl, 'http://localhost');
        const teamId = url.searchParams.get('teamId') || '';
        if (!teamId) {
          return sendJson(res, 400, { error: 'teamId is required' });
        }
        await removeTeamRecord(teamId);
        return sendJson(res, 200, { deleted: true, teamId });
      }

      return sendJson(res, 404, { error: 'Endpoint not found' });
    } catch (err) {
      return sendJson(res, err?.statusCode || 400, { error: err?.message || 'Bad request' });
    }
  };
}

function unknownFilesApiPlugin() {
  const middleware = createApiMiddleware();
  return {
    name: 'unknown-files-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [k, v] of Object.entries(env)) {
    if (!(k in process.env)) {
      process.env[k] = v;
    }
  }
  const teamStore = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    'server',
    'data',
    'uf047-teams.json'
  );
  return {
    plugins: [react(), tailwindcss(), unknownFilesApiPlugin()],
    server: {
      watch: { ignored: [teamStore, `${teamStore}.tmp`] },
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/ROUND1_ANSWERS.md'] },
    },
  };
});
