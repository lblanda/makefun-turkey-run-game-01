// Gobble Run — the screenshot scenes behind ?shot=title|chase|kitchen|end.
// Each one plays the real rules forward from a fresh world for a fixed number
// of steps, steered by a simple autopilot, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { STEP, GROUND_Y, TURKEY, RUN, OBSTACLES, jumpTriggerSeconds } from './config.js';
import { EVENT_HIT, EVENT_OVER, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const SAMPLE = STEP;
const TITLE_SECONDS = 4;
const CHASE_SECONDS = 22;
const KITCHEN_SECONDS = 210;
const END_LIMIT_SECONDS = 600;

/** The next obstacle the turkey will meet, if any. */
function nextObstacle(state) {
  let best = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.x + obstacle.w < TURKEY.x) continue;
    if (best === null || obstacle.x < best.x) best = obstacle;
  }
  return best;
}

/**
 * Steer the turkey: jump for a fence, a hay bale or an oven in range, duck
 * under a cleaver in range, and otherwise run. `careless` never jumps or
 * ducks, so the turkey is caught — that is the end scene.
 */
function autopilot(state, careless) {
  if (careless) return { jump: false, duck: false };
  const turkey = state.turkey;
  const obstacle = nextObstacle(state);
  if (!obstacle) return { jump: false, duck: false };
  const distancePx = obstacle.x - (TURKEY.x + TURKEY.width);
  const timeToReach = distancePx / Math.max(1, state.speed);
  if (obstacle.kind === 'knife') {
    // Duck once the arch is close, and stay down until it has passed.
    const duck = distancePx < state.speed * 0.45 && obstacle.x + obstacle.w > TURKEY.x - 10;
    return { jump: false, duck };
  }
  const jump = turkey.grounded && timeToReach < jumpTriggerSeconds(obstacle.w, state.speed) && timeToReach > 0;
  return { jump, duck: false };
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * title: the title screen after a few idle seconds.
 * chase: a farmyard run mid-chase, farmer close, corn on the ground.
 * kitchen: the same run pushed into the kitchen stage.
 * end: a careless run that ends caught.
 */
export function stageShot(name, world) {
  const state = world.state;
  if (name === 'chase' || name === 'kitchen' || name === 'end') {
    world.reset(7);
    world.start();
    const limit = name === 'chase' ? CHASE_SECONDS : name === 'kitchen' ? KITCHEN_SECONDS : END_LIMIT_SECONDS;
    const careless = name === 'end';
    // Chase scene: let the turkey stumble twice late in the run, so the
    // farmer is breathing down its neck in the frame. A stumble is counted
    // when the hit lands, not when the jump is skipped.
    let stumbles = 0;
    for (let index = 0; index < limit / SAMPLE; index += 1) {
      let input = autopilot(state, careless);
      if (name === 'chase' && stumbles < 2 && state.distance > 120 && state.turkey.invuln <= 0) {
        const obstacle = nextObstacle(state);
        if (obstacle && obstacle.kind !== 'knife' && obstacle.x - (TURKEY.x + TURKEY.width) < 300) {
          input = { jump: false, duck: false };
        }
      }
      const events = world.step(SAMPLE, input);
      if (events & EVENT_HIT) stumbles += 1;
      if (name === 'chase' && events & EVENT_OVER) break;
      if (name === 'kitchen' && state.stage.name === 'Kitchen' && state.distance > 860) break;
      if (name === 'end' && events & EVENT_OVER) break;
      if (name === 'chase' && state.distance > 150 && stumbles >= 2) break;
    }
    const over = state.screen === SCREEN_OVER;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY };
  }
  // title (and anything else): a few idle seconds on the title screen.
  world.reset(7);
  for (let index = 0; index < TITLE_SECONDS / SAMPLE; index += 1) {
    world.step(SAMPLE, { jump: false, duck: false });
  }
  return { screen: SCREEN_TITLE };
}
