import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  buildProgressionSnapshot,
  evaluateFindings,
  getOrganizerPasskey,
  loadAnswerKey,
  signProgressionState,
  verifyProgressionToken,
} from './server/evaluator.js';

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
    const urlPath = (req.url || '').split('?')[0];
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

      if (req.method === 'POST' && urlPath === '/api/progression') {
        const body = await readJsonBody(req);
        const verifiedIds = verifyProgressionToken(body.progressToken);
        return sendJson(res, 200, {
          progression: buildProgressionSnapshot(verifiedIds),
          progressToken: signProgressionState(verifiedIds),
        });
      }

      if (req.method === 'POST' && urlPath === '/api/organizer/unlock') {
        const body = await readJsonBody(req);
        if (String(body.passkey || '').trim() !== getOrganizerPasskey()) {
          return sendJson(res, 401, {
            authorized: false,
            error: 'The passkey is not correct.',
          });
        }
        return sendJson(res, 200, {
          authorized: true,
          answerKey: loadAnswerKey(),
        });
      }

      return sendJson(res, 404, { error: 'Endpoint not found' });
    } catch (err) {
      return sendJson(res, 400, { error: err?.message || 'Bad request' });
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

export default defineConfig({
  plugins: [react(), tailwindcss(), unknownFilesApiPlugin()],
});
