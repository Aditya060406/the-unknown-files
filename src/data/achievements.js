// Client-safe 3-badge achievement metadata and rank ladder (zero answer keys)

export const MAX_MYSTERIES = 3;
export const MAX_BADGES = 3;
export const MAX_SCORE = 45;
export const MAX_XP = 300;

export const RANKS = [
  { level: 0, minXp: 0, title: 'RECRUIT' },
  { level: 1, minXp: 100, title: 'FIELD INVESTIGATOR' },
  { level: 2, minXp: 200, title: 'CYBER OPERATIVE' },
  { level: 3, minXp: 300, title: 'DOOMSDAY PROTOCOL' },
];

export const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'B-01',
    tier: 1,
    title: 'FIRST SIGNAL',
    description: 'Verified 1 of 3 chosen mysteries from the archive.',
    xpReward: 100,
  },
  {
    id: 'B-02',
    tier: 2,
    title: 'SHADOW BREACH',
    description: 'Verified 2 of 3 chosen mysteries from the archive.',
    xpReward: 100,
  },
  {
    id: 'B-03',
    tier: 3,
    title: 'DOOMSDAY PROTOCOL',
    description: 'Verified all 3 chosen mysteries. The archive has been exposed.',
    xpReward: 100,
    isUltimate: true,
  },
];

export const DEFAULT_PROGRESSION = {
  xp: 0,
  maxXp: MAX_XP,
  level: 0,
  rank: 'RECRUIT',
  nextRank: 'FIELD INVESTIGATOR',
  nextLevelXp: 100,
  completedCount: 0,
  totalCount: MAX_MYSTERIES,
  badgesCount: 0,
  totalBadges: MAX_BADGES,
  completionPct: 0,
  solvedIds: [],
  allSolved: false,
  achievements: ACHIEVEMENT_DEFINITIONS.map((a) => ({ ...a, unlocked: false })),
};
