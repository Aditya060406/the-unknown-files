// Client-safe achievement metadata and rank ladder (zero answer keys or solutions)

export const RANKS = [
  { level: 0, minXp: 0, title: 'RECRUIT' },
  { level: 1, minXp: 100, title: 'FIELD INVESTIGATOR' },
  { level: 2, minXp: 200, title: 'INTELLIGENCE ANALYST' },
  { level: 3, minXp: 300, title: 'CYBER OPERATIVE' },
  { level: 4, minXp: 400, title: 'ARCHIVE SPECIALIST' },
  { level: 5, minXp: 500, title: 'BLACKSITE CLEARANCE' },
  { level: 6, minXp: 600, title: 'SHADOW COMMANDER' },
  { level: 7, minXp: 700, title: 'DOOMSDAY PROTOCOL' },
];

export const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'E-01',
    title: 'THE IMPOSTOR',
    description: 'Exposed the look-alike portal domain impersonating the official gateway.',
    xpReward: 100,
  },
  {
    id: 'E-02',
    title: 'IDENTITY CRISIS',
    description: 'Uncovered the altered company charter, year, and headquarters.',
    xpReward: 100,
  },
  {
    id: 'E-03',
    title: 'GHOST PERSONNEL',
    description: 'Identified the fabricated investigator record and phantom node.',
    xpReward: 100,
  },
  {
    id: 'E-04',
    title: 'SYSTEM COLLAPSE',
    description: 'Proved the uptime bulletin hid a Level 4 breach and volume wipe.',
    xpReward: 100,
  },
  {
    id: 'E-05',
    title: 'DARK TRANSMISSION',
    description: 'Intercepted the unencrypted external data-export relay link.',
    xpReward: 100,
  },
  {
    id: 'E-06',
    title: 'BROKEN TRUST',
    description: 'Caught the expired, self-signed certificate behind the false seal.',
    xpReward: 100,
  },
  {
    id: 'E-07',
    title: 'THE FINAL TRUTH',
    description: 'Exposed the relabeled daytime surveillance photo and Zurich EXIF data.',
    xpReward: 100,
    isUltimate: true,
  },
];

export const DEFAULT_PROGRESSION = {
  xp: 0,
  maxXp: 700,
  level: 0,
  rank: 'RECRUIT',
  nextRank: 'FIELD INVESTIGATOR',
  nextLevelXp: 100,
  completedCount: 0,
  totalCount: 7,
  completionPct: 0,
  solvedIds: [],
  allSolved: false,
  achievements: ACHIEVEMENT_DEFINITIONS.map((a) => ({ ...a, unlocked: false })),
};
