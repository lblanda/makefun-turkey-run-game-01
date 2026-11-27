// Gobble Run — every tunable number in one place: the field, the turkey, the
// farmer, the obstacles, the stages from farmyard to kitchen, and the scoring.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const STEP = 1 / 60;

// The turkey runs in place near the left; the world scrolls past it.
export const TURKEY = {
  x: 230,
  width: 64,
  height: 56,
  duckHeight: 34,
};

// The jump: a floaty arc, about 0.95 s in the air and 238 px high, so a
// well-timed jump clears an oven and lands past it even at the opening speed.
export const JUMP = {
  velocity: -1000,
  gravity: 2100,
  airtime: 2 * 1000 / 2100,
};

/**
 * How many seconds before an obstacle reaches the turkey to take off: late
 * enough to still be above it when it passes under, early enough to land
 * past it. The overlap has to sit inside the jump's high window, roughly
 * 0.1 s to 0.85 s after take-off.
 */
export function jumpTriggerSeconds(obstacleWidth, speed) {
  return Math.max(0.05, 0.80 - (obstacleWidth + TURKEY.width) / speed);
}

// The farmer runs behind. `gap` is the distance in pixels between the farmer's
// nose and the turkey's tail: 0 means caught.
export const FARMER = {
  width: 58,
  height: 96,
  startGap: 170,
  maxGap: 190,
  catchGap: 8,
  hitPenalty: 75,
  cleanRecovery: 10,
};

export const RUN = {
  baseSpeed: 320,
  speedPerMetre: 0.35,
  maxSpeed: 560,
  pixelsPerMetre: 40,
  escapeDistance: 1200,
  cornScore: 10,
  escapeBonus: 500,
  hearts: 3,
  invulnerableSeconds: 1.4,
};

// Stages the run passes through as the distance grows.
export const STAGES = [
  { name: 'Farmyard', from: 0, to: 400, sky: ['#ffd98a', '#ff9e57'], ground: '#c98a3d' },
  { name: 'Barn', from: 400, to: 800, sky: ['#ffb36b', '#e56b3d'], ground: '#a86a2e' },
  { name: 'Kitchen', from: 800, to: 1200, sky: ['#f7a56b', '#c94f43'], ground: '#8a5a34' },
  { name: 'Forest Gate', from: 1200, to: Infinity, sky: ['#9dc98a', '#5e8f4e'], ground: '#4e7a3a' },
];

// Obstacle shapes. A fence or hay bale is jumped; an oven is a long jump; a
// cleaver hangs from a wooden arch and must be ducked under — its blade stops
// below a standing turkey's head but above a ducking one's.
export const OBSTACLES = {
  fence: { width: 46, height: 62, kind: 'fence' },
  hay: { width: 72, height: 56, kind: 'hay' },
  oven: { width: 96, height: 88, kind: 'oven' },
  knife: { width: 60, height: 160, bladeTop: 440, bladeBottom: 560, kind: 'knife' },
};

export const CORN = { width: 30, height: 34 };

// Spawn patterns, picked per stage. Each entry is a row of obstacles and corn
// placed relative to the spawn line; `gap` is the metres of clear run after it.
export const PATTERNS = {
  farmyard: [
    { items: ['fence'], gap: 26 },
    { items: ['fence', 'corn', 'corn', 'corn'], gap: 30 },
    { items: ['hay'], gap: 24 },
    { items: ['fence', 'fence'], gap: 34 },
    { items: ['corn', 'corn', 'corn', 'corn'], gap: 22 },
    { items: ['hay', 'corn'], gap: 28 },
  ],
  barn: [
    { items: ['oven'], gap: 32 },
    { items: ['fence', 'oven'], gap: 40 },
    { items: ['knife'], gap: 26 },
    { items: ['hay', 'knife'], gap: 36 },
    { items: ['oven', 'corn', 'corn', 'corn'], gap: 38 },
    { items: ['knife', 'fence'], gap: 36 },
  ],
  kitchen: [
    { items: ['oven', 'knife'], gap: 44 },
    { items: ['knife', 'oven'], gap: 44 },
    { items: ['fence', 'knife', 'fence'], gap: 48 },
    { items: ['oven', 'oven'], gap: 48 },
    { items: ['knife', 'corn', 'corn', 'knife'], gap: 46 },
    { items: ['hay', 'oven', 'knife'], gap: 52 },
  ],
};

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance >= stage.from && distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function patternsFor(stageName) {
  if (stageName === 'Kitchen') return PATTERNS.kitchen;
  if (stageName === 'Barn') return PATTERNS.barn;
  return PATTERNS.farmyard;
}
