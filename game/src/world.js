// Gobble Run — the world: the turkey, the farmer on its tail, the obstacles,
// the corn, the stages and the rules. Pure logic, no canvas and no DOM, so the
// screenshot scenes can run it forward from a fixed seed and get the same frame.
import {
  VIEW, GROUND_Y, STEP, TURKEY, JUMP, FARMER, RUN, STAGES,
  OBSTACLES, CORN, stageFor, patternsFor,
} from './config.js';
import { createRng } from './rng.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_JUMP = 4;
export const EVENT_STAGE = 8;
export const EVENT_OVER = 16;
export const EVENT_ESCAPED = 32;

const SLOT_GAP = 300;

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function obstacleRect(obstacle) {
  if (obstacle.kind === 'knife') {
    // Only the hanging blade can hurt: it stops below a standing turkey's
    // head and above a ducking turkey's head.
    return { x: obstacle.x + 7, y: OBSTACLES.knife.bladeTop, w: 46, h: OBSTACLES.knife.bladeBottom - OBSTACLES.knife.bladeTop };
  }
  return { x: obstacle.x, y: obstacle.y, w: obstacle.w, h: obstacle.h };
}

export function createWorld(seed = 7) {
  const state = {
    screen: SCREEN_TITLE,
    outcome: null,
    distance: 0,
    score: 0,
    corn: 0,
    hearts: RUN.hearts,
    best: 0,
    speed: RUN.baseSpeed,
    stage: STAGES[0],
    time: 0,
    turkey: { x: TURKEY.x, y: GROUND_Y - TURKEY.height, vy: 0, ducking: false, grounded: true, invuln: 0 },
    farmerGap: FARMER.startGap,
    obstacles: [],
    corns: [],
    particles: [],
    nextSpawnAt: 14,
    dustTimer: 0,
    rng: createRng(seed),
  };

  function reset(nextSeed) {
    state.screen = SCREEN_TITLE;
    state.outcome = null;
    state.distance = 0;
    state.score = 0;
    state.corn = 0;
    state.hearts = RUN.hearts;
    state.speed = RUN.baseSpeed;
    state.stage = STAGES[0];
    state.time = 0;
    state.turkey = { x: TURKEY.x, y: GROUND_Y - TURKEY.height, vy: 0, ducking: false, grounded: true, invuln: 0 };
    state.farmerGap = FARMER.startGap;
    state.obstacles = [];
    state.corns = [];
    state.particles = [];
    state.nextSpawnAt = 14;
    state.dustTimer = 0;
    state.rng = createRng(nextSeed === undefined ? seed : nextSeed);
  }

  function start() {
    reset();
    state.screen = SCREEN_PLAY;
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = state.rng.next() * Math.PI * 2;
      const power = speed * (0.4 + state.rng.next() * 0.8);
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * power,
        vy: Math.sin(angle) * power - 60,
        life: 0.5 + state.rng.next() * 0.4,
        age: 0,
        color,
        size: 3 + state.rng.next() * 4,
      });
    }
  }

  function spawnPattern() {
    const patterns = patternsFor(state.stage.name);
    const pattern = state.rng.pick(patterns);
    let x = VIEW.width + 60;
    let widthPx = 0;
    for (const item of pattern.items) {
      if (item === 'corn') {
        // Corn floats at jump height over a jumpable obstacle, or on the
        // ground between obstacles — never at jump height after a cleaver,
        // where jumping for it would run the turkey into the blade.
        const prev = state.obstacles.length > 0 ? state.obstacles[state.obstacles.length - 1] : null;
        const overObstacle = prev !== null && prev.kind !== 'knife' && x - prev.x < 220;
        state.corns.push({ x, y: overObstacle ? 430 : GROUND_Y - CORN.height, w: CORN.width, h: CORN.height, taken: false });
        x += CORN.width + SLOT_GAP;
        widthPx += CORN.width + SLOT_GAP;
      } else {
        const shape = OBSTACLES[item];
        state.obstacles.push({
          kind: item,
          x,
          y: GROUND_Y - shape.height,
          w: shape.width,
          h: shape.height,
          seed: state.rng.next() * Math.PI * 2,
        });
        x += shape.width + SLOT_GAP;
        widthPx += shape.width + SLOT_GAP;
      }
    }
    state.nextSpawnAt = state.distance + widthPx / RUN.pixelsPerMetre + pattern.gap;
  }

  function endRun(outcome) {
    state.outcome = outcome;
    state.screen = SCREEN_OVER;
    if (outcome === 'escaped') state.score += RUN.escapeBonus;
    if (state.score > state.best) state.best = state.score;
  }

  function step(dt, input) {
    const turkey = state.turkey;
    state.time += dt;
    let events = EVENT_NONE;

    if (state.screen !== SCREEN_PLAY) {
      // Title and end screens still age their particles and the clock.
      for (const p of state.particles) {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 300 * dt;
      }
      state.particles = state.particles.filter((p) => p.age < p.life);
      return events;
    }

    // Speed grows with distance; the run gets harder the further it goes.
    state.speed = Math.min(RUN.maxSpeed, RUN.baseSpeed + state.distance * RUN.speedPerMetre);
    const move = state.speed * dt;
    state.distance += move / RUN.pixelsPerMetre;

    // Stage changes as the turkey runs from the farmyard to the kitchen.
    const stage = stageFor(state.distance);
    if (stage !== state.stage) {
      state.stage = stage;
      events |= EVENT_STAGE;
    }

    // Turkey physics: jump, duck, gravity, ground.
    turkey.ducking = Boolean(input.duck) && turkey.grounded;
    if (input.jump && turkey.grounded) {
      turkey.vy = JUMP.velocity;
      turkey.grounded = false;
      turkey.ducking = false;
      events |= EVENT_JUMP;
    }
    if (!turkey.grounded) {
      turkey.vy += JUMP.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= GROUND_Y - TURKEY.height) {
        turkey.y = GROUND_Y - TURKEY.height;
        turkey.vy = 0;
        turkey.grounded = true;
      }
    }
    if (turkey.invuln > 0) turkey.invuln -= dt;

    // The farmer gains on every stumble and falls back on a clean run.
    state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.cleanRecovery * dt);

    // Spawn and scroll the world.
    if (state.distance >= state.nextSpawnAt) spawnPattern();
    for (const obstacle of state.obstacles) obstacle.x -= move;
    for (const corn of state.corns) corn.x -= move;
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -220);
    state.corns = state.corns.filter((c) => c.x + c.w > -80 && !c.taken);

    // Dust puffs at the turkey's feet while it runs.
    state.dustTimer -= dt;
    if (turkey.grounded && state.dustTimer <= 0) {
      state.dustTimer = 0.09;
      state.particles.push({
        x: turkey.x + 8, y: GROUND_Y - 4,
        vx: -40 - state.rng.next() * 40, vy: -30 - state.rng.next() * 40,
        life: 0.4, age: 0, color: '#d9b380', size: 4 + state.rng.next() * 3,
      });
    }

    // Corn pickups.
    const turkeyRect = {
      x: turkey.x,
      // Ducking lowers the turkey's head: the rect is the bottom 34 px, so a
      // hanging cleaver passes over it while a standing turkey is caught.
      y: turkey.y + (turkey.ducking ? TURKEY.height - TURKEY.duckHeight : 0),
      w: TURKEY.width,
      h: turkey.ducking ? TURKEY.duckHeight : TURKEY.height,
    };
    for (const corn of state.corns) {
      if (!corn.taken && rectsOverlap(turkeyRect, corn)) {
        corn.taken = true;
        state.corn += 1;
        state.score += RUN.cornScore;
        events |= EVENT_PICKUP;
        burst(corn.x + 15, corn.y + 17, '#ffd94a', 8, 120);
      }
    }

    // Obstacle hits: lose a heart, the farmer lunges closer, feathers fly.
    if (turkey.invuln <= 0) {
      for (const obstacle of state.obstacles) {
        if (rectsOverlap(turkeyRect, obstacleRect(obstacle))) {
          state.hearts -= 1;
          turkey.invuln = RUN.invulnerableSeconds;
          state.farmerGap -= FARMER.hitPenalty;
          events |= EVENT_HIT;
          burst(turkey.x + 32, turkey.y + 20, '#ffffff', 10, 220);
          burst(turkey.x + 32, turkey.y + 20, '#8b5a2b', 8, 180);
          break;
        }
      }
    }

    // Particles age.
    for (const p of state.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 300 * dt;
    }
    state.particles = state.particles.filter((p) => p.age < p.life);

    // Caught: out of hearts, or the farmer closes the gap.
    if (state.hearts <= 0 || state.farmerGap <= FARMER.catchGap) {
      endRun('caught');
      return events | EVENT_OVER;
    }

    // Escaped: the forest gate at the end of the run.
    if (state.distance >= RUN.escapeDistance) {
      endRun('escaped');
      return events | EVENT_OVER | EVENT_ESCAPED;
    }

    state.score = Math.max(state.score, Math.floor(state.distance) + state.corn * RUN.cornScore);
    return events;
  }

  return {
    state,
    reset,
    start,
    step,
    STEP,
  };
}
