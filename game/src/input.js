// Gobble Run — keyboard and mouse input. The game polls `jump` (an edge: true
// only on the frame the key or click lands) and `duck` (held), and listens for
// the pause, mute and restart keys. Space, ArrowUp and W jump; ArrowDown and S
// duck; a click on the canvas jumps too, and starts or restarts from the
// title and end screens.
const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW', 'KeyJ']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);

export function createInput(canvas, handlers) {
  let jumpQueued = false;
  let duckHeld = false;

  function onKeyDown(event) {
    if (JUMP_KEYS.has(event.code)) {
      event.preventDefault();
      if (!event.repeat) jumpQueued = true;
      handlers.onAction();
    } else if (DUCK_KEYS.has(event.code)) {
      event.preventDefault();
      duckHeld = true;
    } else if (event.code === 'KeyP') {
      handlers.onPause();
    } else if (event.code === 'KeyM') {
      handlers.onMute();
    } else if (event.code === 'KeyR') {
      handlers.onRestart();
    } else if (event.code === 'Enter') {
      handlers.onAction();
    }
  }

  function onKeyUp(event) {
    if (DUCK_KEYS.has(event.code)) duckHeld = false;
  }

  function onPointerDown(event) {
    event.preventDefault();
    jumpQueued = true;
    handlers.onAction();
  }

  function onBlur() {
    duckHeld = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // Read and clear the jump edge for this frame.
    takeJump() {
      const value = jumpQueued;
      jumpQueued = false;
      return value;
    },
    duck() {
      return duckHeld;
    },
    detach() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
