// Gobble Run — the entry point: the loop, the screens, the sounds and the
// best score. Played live, or staged once for a screenshot (?shot=title,
// ?shot=chase, ?shot=kitchen, ?shot=end, with ?seed= for the world seed).
import { VIEW, STEP } from './config.js';
import { createWorld, EVENT_HIT, EVENT_PICKUP, EVENT_JUMP, EVENT_STAGE, EVENT_OVER, EVENT_ESCAPED, SCREEN_PLAY } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'gobble-run-best';

function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Private mode or no storage: the run still plays, the best just is not kept.
  }
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');

const world = createWorld(seed);
const audio = createAudio();
world.state.best = readBest();

if (shot) {
  // Screenshot mode: stage one scene, draw it once, and stop. No loop, no
  // sound, no input — the frame is the same every time for the same seed.
  const staged = stageShot(shot, world);
  world.state.screen = staged.screen;
  render(ctx, world.state);
} else {
  let paused = false;
  let wasDucking = false;
  let lastTime = performance.now();

  const input = createInput(canvas, {
    onAction() {
      audio.unlock();
      const state = world.state;
      if (state.screen !== SCREEN_PLAY) {
        audio.click();
        world.start();
        world.state.best = readBest();
        paused = false;
      }
    },
    onPause() {
      if (world.state.screen === SCREEN_PLAY) paused = !paused;
    },
    onMute() {
      audio.setMuted(!audio.isMuted());
      world.state.audioMuted = audio.isMuted();
    },
    onRestart() {
      const state = world.state;
      if (state.screen !== SCREEN_PLAY) {
        world.start();
        world.state.best = readBest();
        paused = false;
      }
    },
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const state = world.state;

    if (state.screen === SCREEN_PLAY && !paused) {
      // Fixed-step the world so the run plays the same on any display.
      let remaining = dt;
      while (remaining > 0) {
        const stepDt = Math.min(STEP, remaining);
        const ducking = input.duck();
        if (ducking && !wasDucking) audio.whoosh();
        wasDucking = ducking;
        const events = world.step(stepDt, { jump: input.takeJump(), duck: ducking });
        if (events & EVENT_JUMP) audio.jump();
        if (events & EVENT_PICKUP) audio.pickup();
        if (events & EVENT_HIT) audio.hit();
        if (events & EVENT_STAGE) audio.stageUp();
        if (events & EVENT_OVER) {
          if (events & EVENT_ESCAPED) audio.escaped();
          else audio.caught();
          writeBest(state.best);
        }
        if (events & EVENT_OVER) break;
        remaining -= stepDt;
      }
    } else {
      // Title and end screens still animate: clouds drift, the turkey waits.
      world.step(dt, { jump: false, duck: false });
      input.takeJump();
    }

    render(ctx, state);
    if (paused && state.screen === SCREEN_PLAY) {
      ctx.fillStyle = 'rgba(43, 26, 16, 0.5)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 56px "Trebuchet MS", "Segoe UI", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PAUSED — press P to run on', VIEW.width / 2, VIEW.height / 2);
    }
    window.requestAnimationFrame(frame);
  }

  world.state.audioMuted = false;
  window.requestAnimationFrame(frame);
}
