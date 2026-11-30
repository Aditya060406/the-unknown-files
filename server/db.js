import { neon } from '@neondatabase/serverless';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_STORE_PATH = path.resolve(__dirname, 'data', 'uf047-teams.json');

let schemaReadyPromise = null;

function getDbUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}

function getSql() {
  const url = getDbUrl();
  if (!url) return null;
  return neon(url);
}

async function ensureSchema(sql) {
  if (!sql) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS uf047_teams (
          team_id TEXT PRIMARY KEY,
          team_name TEXT NOT NULL,
          members TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'Registered',
          registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          started_at TIMESTAMPTZ,
          last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          submitted_at TIMESTAMPTZ,
          duration_seconds INTEGER,
          inspected_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
          inspection_log JSONB NOT NULL DEFAULT '[]'::jsonb,
          findings JSONB NOT NULL DEFAULT '{}'::jsonb,
          item_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
          total_score INTEGER NOT NULL DEFAULT 0,
          correct_count INTEGER NOT NULL DEFAULT 0,
          incorrect_count INTEGER NOT NULL DEFAULT 0,
          solved_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
          xp INTEGER NOT NULL DEFAULT 0
        )
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

function readLocalStore() {
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) return {};
    return JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, 'utf-8'));
  } catch {
    return {};
  }
}

function writeLocalStore(data) {
  fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  const tmp = `${LOCAL_STORE_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, LOCAL_STORE_PATH);
}

function normalizeRow(row) {
  if (!row) return null;
  const toIso = (val) => {
    if (!val) return null;
    if (val instanceof Date) return val.toISOString();
    return String(val);
  };
  return {
    teamId: row.team_id,
    teamName: row.team_name,
    members: row.members || '',
    status: row.status || 'Registered',
    registeredAt: toIso(row.registered_at),
    startedAt: toIso(row.started_at),
    lastActivityAt: toIso(row.last_activity_at),
    submittedAt: toIso(row.submitted_at),
    durationSeconds:
      row.duration_seconds === null || row.duration_seconds === undefined
        ? null
        : Number(row.duration_seconds),
    inspectedIds: Array.isArray(row.inspected_ids) ? row.inspected_ids : [],
    inspectionLog: Array.isArray(row.inspection_log) ? row.inspection_log : [],
    findings: row.findings && typeof row.findings === 'object' ? row.findings : {},
    itemScores: row.item_scores && typeof row.item_scores === 'object' ? row.item_scores : {},
    totalScore: Number(row.total_score || 0),
    correctCount: Number(row.correct_count || 0),
    incorrectCount: Number(row.incorrect_count || 0),
    solvedIds: Array.isArray(row.solved_ids) ? row.solved_ids : [],
    xp: Number(row.xp || 0),
  };
}

export async function createTeamRecord({ teamId, teamName, members }) {
  const now = new Date().toISOString();
  const record = {
    teamId,
    teamName,
    members: members || '',
    status: 'Registered',
    registeredAt: now,
    startedAt: null,
    lastActivityAt: now,
    submittedAt: null,
    durationSeconds: null,
    inspectedIds: [],
    inspectionLog: [],
    findings: {},
    itemScores: {},
    totalScore: 0,
    correctCount: 0,
    incorrectCount: 0,
    solvedIds: [],
    xp: 0,
  };

  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    const rows = await sql`
      INSERT INTO uf047_teams (
        team_id, team_name, members, status, registered_at, last_activity_at
      ) VALUES (
        ${record.teamId}, ${record.teamName}, ${record.members}, ${record.status}, ${now}, ${now}
      )
      RETURNING *
    `;
    return normalizeRow(rows[0]);
  }

  const store = readLocalStore();
  store[record.teamId] = record;
  writeLocalStore(store);
  return record;
}

export async function getTeamById(teamId) {
  if (!teamId) return null;
  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    const rows = await sql`SELECT * FROM uf047_teams WHERE team_id = ${teamId} LIMIT 1`;
    return normalizeRow(rows[0]);
  }
  const store = readLocalStore();
  return store[teamId] || null;
}

export async function saveTeamRecord(record) {
  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    const rows = await sql`
      UPDATE uf047_teams SET
        team_name = ${record.teamName},
        members = ${record.members || ''},
        status = ${record.status},
        started_at = ${record.startedAt},
        last_activity_at = ${record.lastActivityAt},
        submitted_at = ${record.submittedAt},
        duration_seconds = ${record.durationSeconds},
        inspected_ids = ${JSON.stringify(record.inspectedIds)}::jsonb,
        inspection_log = ${JSON.stringify(record.inspectionLog)}::jsonb,
        findings = ${JSON.stringify(record.findings)}::jsonb,
        item_scores = ${JSON.stringify(record.itemScores)}::jsonb,
        total_score = ${record.totalScore},
        correct_count = ${record.correctCount},
        incorrect_count = ${record.incorrectCount},
        solved_ids = ${JSON.stringify(record.solvedIds)}::jsonb,
        xp = ${record.xp}
      WHERE team_id = ${record.teamId}
      RETURNING *
    `;
    return normalizeRow(rows[0]);
  }

  const store = readLocalStore();
  store[record.teamId] = record;
  writeLocalStore(store);
  return record;
}

export async function listAllTeams() {
  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    const rows = await sql`SELECT * FROM uf047_teams ORDER BY registered_at DESC`;
    return rows.map(normalizeRow);
  }
  const store = readLocalStore();
  return Object.values(store).sort(
    (a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime()
  );
}

export async function deleteTeamById(teamId) {
  if (!teamId) return false;
  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    await sql`DELETE FROM uf047_teams WHERE team_id = ${teamId}`;
    return true;
  }
  const store = readLocalStore();
  delete store[teamId];
  writeLocalStore(store);
  return true;
}
