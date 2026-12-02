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
          leader_name TEXT NOT NULL DEFAULT '',
          members TEXT NOT NULL DEFAULT '',
          member_roster JSONB NOT NULL DEFAULT '[]'::jsonb,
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
          xp INTEGER NOT NULL DEFAULT 0,
          revision INTEGER NOT NULL DEFAULT 0
        )
      `;
      await sql`ALTER TABLE uf047_teams ADD COLUMN IF NOT EXISTS leader_name TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE uf047_teams ADD COLUMN IF NOT EXISTS member_roster JSONB NOT NULL DEFAULT '[]'::jsonb`;
      await sql`ALTER TABLE uf047_teams ADD COLUMN IF NOT EXISTS revision INTEGER NOT NULL DEFAULT 0`;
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
    leaderName: row.leader_name || '',
    members: row.members || '',
    memberRoster: Array.isArray(row.member_roster) ? row.member_roster : [],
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
    findings: {},
    itemScores: row.item_scores && typeof row.item_scores === 'object' ? row.item_scores : {},
    totalScore: Number(row.total_score || 0),
    correctCount: Number(row.correct_count || 0),
    incorrectCount: Number(row.incorrect_count || 0),
    solvedIds: Array.isArray(row.solved_ids) ? row.solved_ids : [],
    xp: Number(row.xp || 0),
    revision: Number(row.revision || 0),
  };
}

export async function createTeamRecord({ teamId, teamName, leaderName = '', members = '', memberRoster = [] }) {
  const now = new Date().toISOString();
  const record = {
    teamId,
    teamName,
    leaderName,
    members: members || '',
    memberRoster: Array.isArray(memberRoster) ? memberRoster : [],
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
    revision: 0,
  };

  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    const rows = await sql`
      INSERT INTO uf047_teams (
        team_id, team_name, leader_name, members, member_roster, status, registered_at, last_activity_at
      ) VALUES (
        ${record.teamId},
        ${record.teamName},
        ${record.leaderName},
        ${record.members},
        ${JSON.stringify(record.memberRoster)}::jsonb,
        ${record.status},
        ${now},
        ${now}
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

export async function findTeamByCodeOrName(identifier) {
  const clean = String(identifier || '').trim();
  if (!clean) return null;
  const upper = clean.toUpperCase();
  const lower = clean.toLowerCase();

  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    const byId = await sql`SELECT * FROM uf047_teams WHERE UPPER(team_id) = ${upper} LIMIT 1`;
    if (byId[0]) return normalizeRow(byId[0]);

    const byName = await sql`
      SELECT * FROM uf047_teams
      WHERE LOWER(team_name) = ${lower}
      ORDER BY registered_at DESC
    `;
    if (byName.length > 1) {
      const err = new Error('Multiple teams share that name. Enter the exact Team ID (e.g. UF047-XXXXX).');
      err.statusCode = 409;
      throw err;
    }
    return normalizeRow(byName[0]);
  }

  const all = Object.values(readLocalStore());
  const idMatch = all.find((t) => String(t.teamId || '').toUpperCase() === upper);
  if (idMatch) return idMatch;

  const nameMatches = all.filter((t) => String(t.teamName || '').toLowerCase() === lower);
  if (nameMatches.length > 1) {
    const err = new Error('Multiple teams share that name. Enter the exact Team ID (e.g. UF047-XXXXX).');
    err.statusCode = 409;
    throw err;
  }
  return nameMatches[0] || null;
}

export async function getTeamByExactName(teamName) {
  const lower = String(teamName || '').trim().toLowerCase();
  if (!lower) return null;
  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    const rows = await sql`SELECT * FROM uf047_teams WHERE LOWER(team_name) = ${lower} LIMIT 1`;
    return normalizeRow(rows[0]);
  }
  const all = Object.values(readLocalStore());
  return all.find((t) => String(t.teamName || '').toLowerCase() === lower) || null;
}

export async function saveTeamRecord(record) {
  const revision = Number(record.revision || 0);
  const sql = getSql();
  if (sql) {
    await ensureSchema(sql);
    const rows = await sql`
      UPDATE uf047_teams SET
        team_name = ${record.teamName},
        leader_name = ${record.leaderName || ''},
        members = ${record.members || ''},
        member_roster = ${JSON.stringify(record.memberRoster || [])}::jsonb,
        status = ${record.status},
        started_at = ${record.startedAt},
        last_activity_at = ${record.lastActivityAt},
        submitted_at = ${record.submittedAt},
        duration_seconds = ${record.durationSeconds},
        inspected_ids = ${JSON.stringify(record.inspectedIds)}::jsonb,
        inspection_log = ${JSON.stringify(record.inspectionLog)}::jsonb,
        findings = '{}'::jsonb,
        item_scores = ${JSON.stringify(record.itemScores)}::jsonb,
        total_score = ${record.totalScore},
        correct_count = ${record.correctCount},
        incorrect_count = ${record.incorrectCount},
        solved_ids = ${JSON.stringify(record.solvedIds)}::jsonb,
        xp = ${record.xp},
        revision = revision + 1
      WHERE team_id = ${record.teamId} AND revision = ${revision}
      RETURNING *
    `;
    if (!rows[0]) throwTeamWriteConflict();
    return normalizeRow(rows[0]);
  }

  const store = readLocalStore();
  if (!store[record.teamId] || Number(store[record.teamId].revision || 0) !== revision) {
    throwTeamWriteConflict();
  }
  store[record.teamId] = { ...record, findings: {}, revision: revision + 1 };
  writeLocalStore(store);
  return store[record.teamId];
}

function throwTeamWriteConflict() {
  const error = new Error('Team changed while saving. Please try again.');
  error.code = 'TEAM_WRITE_CONFLICT';
  error.statusCode = 409;
  throw error;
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
