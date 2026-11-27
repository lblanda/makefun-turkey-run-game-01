// Gobble Run — every pixel the game shows, drawn on one canvas with plain 2D
// shapes: the turkey, the farmer, the farmyard, the barn, the kitchen, the
// HUD, and the title and end screens. Original art, autumn palette.
import { VIEW, GROUND_Y, TURKEY, FARMER, RUN, OBSTACLES, CORN } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './world.js';

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function outlineText(ctx, str, x, y, size, color, outline, align = 'center') {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(4, size / 8);
  ctx.strokeStyle = outline;
  ctx.lineJoin = 'round';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawSky(ctx, state) {
  const stage = state.stage;
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, stage.sky[0]);
  gradient.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);

  if (state.stage.name === 'Kitchen') {
    drawKitchenWall(ctx, state);
    return;
  }

  // Sun and drifting clouds.
  ellipse(ctx, 1120, 92, 46, 46, '#fff3c4');
  ellipse(ctx, 1120, 92, 60, 60, 'rgba(255, 243, 196, 0.35)');
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 430 - state.distance * 12 - state.time * 12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 52, 20, 'rgba(255, 255, 255, 0.85)');
    ellipse(ctx, cx + 38, cy + 6, 38, 16, 'rgba(255, 255, 255, 0.85)');
    ellipse(ctx, cx - 40, cy + 8, 34, 14, 'rgba(255, 255, 255, 0.85)');
  }

  // Distant hills, barn and trees, scrolling slower than the foreground.
  ctx.fillStyle = '#b5762f';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width; x += 80) {
    const px = x - ((state.distance * 8) % 160);
    ctx.lineTo(px, GROUND_Y - 60 - Math.sin((x + state.distance * 8) * 0.01) * 26);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  const barnX = ((940 - state.distance * 8) % 1700 + 1700) % 1700 - 220;
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(barnX, GROUND_Y - 150, 150, 150);
  ctx.fillStyle = '#7e2a1d';
  ctx.beginPath();
  ctx.moveTo(barnX - 12, GROUND_Y - 150);
  ctx.lineTo(barnX + 75, GROUND_Y - 205);
  ctx.lineTo(barnX + 162, GROUND_Y - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(barnX + 58, GROUND_Y - 92, 34, 92);
  ctx.strokeStyle = '#7e2a1d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barnX + 58, GROUND_Y - 92);
  ctx.lineTo(barnX + 92, GROUND_Y);
  ctx.moveTo(barnX + 92, GROUND_Y - 92);
  ctx.lineTo(barnX + 58, GROUND_Y);
  ctx.stroke();

  for (let i = 0; i < 3; i += 1) {
    const tx = ((i * 560 + 300 - state.distance * 14) % 1500 + 1500) % 1500 - 110;
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(tx, GROUND_Y - 90, 14, 90);
    ellipse(ctx, tx + 7, GROUND_Y - 118, 52, 44, '#c96f2e');
    ellipse(ctx, tx - 30, GROUND_Y - 92, 30, 26, '#d97f35');
    ellipse(ctx, tx + 44, GROUND_Y - 92, 30, 26, '#b85f26');
  }
}

function drawKitchenWall(ctx, state) {
  // The kitchen stage is indoors: tiled wall, a window on the yard, hanging
  // pans and a stove silhouette.
  ctx.fillStyle = '#e8b07e';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  ctx.strokeStyle = 'rgba(122, 74, 33, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 0; y < GROUND_Y; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let x = 0; x < VIEW.width; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Window on the farmyard outside.
  const wx = 120;
  const wy = 90;
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(wx - 10, wy - 10, 300, 220);
  const sky = ctx.createLinearGradient(0, wy, 0, wy + 200);
  sky.addColorStop(0, '#ffd98a');
  sky.addColorStop(1, '#ff9e57');
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, 280, 200);
  ellipse(ctx, wx + 210, wy + 40, 26, 26, '#fff3c4');
  ctx.fillStyle = '#7a9a4a';
  ctx.fillRect(wx, wy + 150, 280, 50);
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(wx + 30, wy + 110, 70, 60);
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(wx + 140, wy);
  ctx.lineTo(wx + 140, wy + 200);
  ctx.moveTo(wx, wy + 100);
  ctx.lineTo(wx + 280, wy + 100);
  ctx.stroke();
  // Hanging pans.
  for (let i = 0; i < 3; i += 1) {
    const px = 560 + i * 90;
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 96);
    ctx.stroke();
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath();
    ctx.arc(px, 128, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(px, 128, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stove silhouette on the right.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(1020, GROUND_Y - 190, 220, 190);
  ctx.fillStyle = '#2c1a0c';
  ctx.fillRect(1040, GROUND_Y - 170, 180, 60);
  ellipse(ctx, 1130, GROUND_Y - 140, 34, 18, '#ff7b2f');
  ellipse(ctx, 1130, GROUND_Y - 140, 18, 10, '#ffd94a');
}

function drawGround(ctx, state) {
  const stage = state.stage;
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
  if (state.stage.name === 'Kitchen') {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 2;
    for (let x = -((state.distance * RUN.pixelsPerMetre) % 90); x < VIEW.width; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 8);
      ctx.lineTo(x, VIEW.height);
      ctx.stroke();
    }
    return;
  }
  // Grass tufts and fence posts scrolling past.
  const offset = (state.distance * RUN.pixelsPerMetre) % 120;
  ctx.strokeStyle = '#7a9a3a';
  ctx.lineWidth = 3;
  for (let x = -offset; x < VIEW.width; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 26);
    ctx.lineTo(x - 8, GROUND_Y + 10);
    ctx.moveTo(x + 8, GROUND_Y + 26);
    ctx.lineTo(x + 14, GROUND_Y + 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4a21';
  for (let x = -((state.distance * RUN.pixelsPerMetre) % 260); x < VIEW.width; x += 260) {
    ctx.fillRect(x, GROUND_Y - 44, 10, 44);
  }
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(0, GROUND_Y - 40, VIEW.width, 6);
  ctx.fillRect(0, GROUND_Y - 22, VIEW.width, 6);
}

function drawTurkey(ctx, state) {
  const turkey = state.turkey;
  const runPhase = state.time * 16;
  const bob = turkey.grounded ? Math.abs(Math.sin(runPhase)) * 3 : 0;
  const ducking = turkey.ducking;
  const x = turkey.x;
  const y = turkey.y + bob;

  // Blink while invulnerable after a hit — only mid-run; the end screen
  // always shows the turkey. Rounded so a staged frame never lands on a
  // floating-point blink boundary and hides the prompt.
  if (turkey.invuln > 0 && state.screen === SCREEN_PLAY && Math.round(state.time * 12) % 2 === 0) return;

  ctx.save();
  ctx.translate(x, y);

  // Legs, stepping.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = turkey.grounded ? Math.sin(runPhase) * 12 : 6;
  ctx.beginPath();
  ctx.moveTo(24, 50);
  ctx.lineTo(24 + legSwing, 58);
  ctx.moveTo(40, 50);
  ctx.lineTo(40 - legSwing, 58);
  ctx.stroke();

  // Tail fan.
  const tailColors = ['#a8541f', '#c96f2e', '#8b5a2b', '#d97f35', '#a8541f'];
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.translate(8, ducking ? 26 : 20);
    ctx.rotate(-0.9 + i * 0.45);
    ellipse(ctx, 0, -16, 7, 20, tailColors[i]);
    ctx.restore();
  }

  // Body.
  const bodyRy = ducking ? 15 : 21;
  const bodyCy = ducking ? 36 : 30;
  ellipse(ctx, 32, bodyCy, 30, bodyRy, '#8b5a2b');
  ellipse(ctx, 38, bodyCy + 6, 20, bodyRy - 8, '#a06a35');

  // Wing.
  ellipse(ctx, 28, bodyCy + 2, 14, 9, '#6e4218');

  // Head, beak and wattle.
  const headY = ducking ? 22 : 8;
  ellipse(ctx, 54, headY, 11, 11, '#a06a35');
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(62, headY - 2);
  ctx.lineTo(74, headY + 3);
  ctx.lineTo(62, headY + 7);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 60, headY + 12, 4, 7, '#d92b2b');
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(57, headY - 3, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(58, headY - 3, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFarmer(ctx, state) {
  const gap = state.farmerGap;
  const x = TURKEY.x - gap - FARMER.width;
  if (x + FARMER.width < -40) return;
  const runPhase = state.time * 16 + 2;
  const y = GROUND_Y - FARMER.height;
  const close = gap < 80;

  ctx.save();
  ctx.translate(x, y);

  // Legs in blue overalls, pumping.
  ctx.strokeStyle = '#2f4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = Math.sin(runPhase) * 16;
  ctx.beginPath();
  ctx.moveTo(20, 62);
  ctx.lineTo(20 + swing, 94);
  ctx.moveTo(38, 62);
  ctx.lineTo(38 - swing, 94);
  ctx.stroke();

  // Red shirt and overalls.
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, 8, 26, 44, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#2f4a7a';
  ctx.fillRect(12, 44, 36, 26);

  // Reaching arm when close, pumping otherwise.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(48, 34);
  if (close) {
    ctx.lineTo(66, 30);
  } else {
    ctx.lineTo(52 + Math.sin(runPhase) * 8, 52);
  }
  ctx.stroke();

  // Head, straw hat, angry brows and moustache.
  ellipse(ctx, 30, 14, 13, 13, '#f0c08a');
  ctx.fillStyle = '#e8c95a';
  ellipse(ctx, 30, 4, 20, 6, '#e8c95a');
  ellipse(ctx, 30, 0, 12, 7, '#d9b84a');
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(20, 10);
  ctx.lineTo(27, 13);
  ctx.moveTo(40, 10);
  ctx.lineTo(33, 13);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(22, 20, 16, 4);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(24, 13, 1.8, 0, Math.PI * 2);
  ctx.arc(36, 13, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  if (close) {
    outlineText(ctx, '!', x + FARMER.width / 2, y - 18, 30, '#ffd94a', '#7a1a1a');
  }
}

function drawObstacle(ctx, obstacle, state) {
  const { x, y, w, h, kind } = obstacle;
  if (kind === 'fence') {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x, y, 8, h);
    ctx.fillRect(x + w - 8, y, 8, h);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(x - 4, y + 10, w + 8, 8);
    ctx.fillRect(x - 4, y + 32, w + 8, 8);
    return;
  }
  if (kind === 'hay') {
    ctx.fillStyle = '#e8b93c';
    roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = '#b8892a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h, 14 + i * 10, Math.PI, 0);
      ctx.stroke();
    }
    return;
  }
  if (kind === 'oven') {
    // A hot black oven with a fire-lit door and a smoking chimney.
    ctx.fillStyle = '#222';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x + 8, y + 8, w - 16, 18);
    const flicker = Math.sin(state.time * 9 + obstacle.seed) * 4;
    ctx.fillStyle = '#ff7b2f';
    roundRect(ctx, x + 22, y + 40, w - 44, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    roundRect(ctx, x + 30, y + 48 + flicker * 0.3, w - 60, 24, 5);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.fillRect(x + w - 30, y - 26, 18, 28);
    ctx.fillStyle = 'rgba(180, 180, 180, 0.5)';
    ellipse(ctx, x + w - 21, y - 34 - ((state.time * 20 + obstacle.seed * 10) % 24), 8, 6, 'rgba(180, 180, 180, 0.5)');
    text(ctx, 'HOT', x + w / 2, y + 16, 13, '#ffb37a');
    return;
  }
  // knife: a wooden arch with a cleaver hanging at head height — duck under it.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x, y, 8, h);
  ctx.fillRect(x + w - 8, y, 8, h);
  ctx.fillRect(x, y, w, 10);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x + w / 2 - 3, y + 10, 6, 26);
  // Cleaver: brown handle, silver blade down to the duck line.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x + 12, OBSTACLES.knife.bladeTop - 26, 36, 12);
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath();
  ctx.moveTo(x + 7, OBSTACLES.knife.bladeTop);
  ctx.lineTo(x + 53, OBSTACLES.knife.bladeTop);
  ctx.lineTo(x + 53, OBSTACLES.knife.bladeBottom);
  ctx.lineTo(x + 30, OBSTACLES.knife.bladeBottom - 12);
  ctx.lineTo(x + 7, OBSTACLES.knife.bladeBottom);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa3ab';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 12, OBSTACLES.knife.bladeTop + 8);
  ctx.lineTo(x + 48, OBSTACLES.knife.bladeTop + 8);
  ctx.stroke();
  text(ctx, 'DUCK!', x + w / 2, y - 16, 16, '#fff', 'center');
}

function drawCorn(ctx, corn, state) {
  const bob = Math.sin(state.time * 5 + corn.x * 0.05) * 3;
  ctx.save();
  ctx.translate(corn.x + 15, corn.y + 17 + bob);
  ctx.rotate(Math.sin(state.time * 3 + corn.x * 0.02) * 0.12);
  ellipse(ctx, 0, 0, 11, 15, '#ffd94a');
  ctx.fillStyle = '#e8b93c';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.arc(i * 5, -6, 2, 0, Math.PI * 2);
    ctx.arc(i * 5, 0, 2, 0, Math.PI * 2);
    ctx.arc(i * 5, 6, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4e8a3a';
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.lineTo(0, 20);
  ctx.lineTo(8, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state) {
  // Top bar: score left, distance progress centre, hearts right.
  ctx.fillStyle = 'rgba(43, 26, 16, 0.55)';
  roundRect(ctx, 16, 12, 1240, 56, 12);
  ctx.fill();

  text(ctx, `SCORE ${state.score}`, 36, 40, 26, '#fff', 'left');
  text(ctx, `CORN ${state.corn}`, 250, 40, 20, '#ffd94a', 'left');

  // Distance to the forest gate.
  const barX = 470;
  const barW = 340;
  const barY = 26;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  roundRect(ctx, barX, barY, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  const fill = Math.min(1, state.distance / RUN.escapeDistance);
  if (fill > 0) {
    roundRect(ctx, barX, barY, Math.max(16, barW * fill), 16, 8);
    ctx.fill();
  }
  for (const mark of [400, 800]) {
    const mx = barX + (mark / RUN.escapeDistance) * barW;
    ctx.fillStyle = '#fff';
    ctx.fillRect(mx - 1, barY - 3, 2, 22);
  }
  text(ctx, `${Math.floor(state.distance)}m / ${RUN.escapeDistance}m — ${state.stage.name}`, barX + barW / 2, barY + 34, 16, '#fff');

  // Hearts.
  for (let i = 0; i < RUN.hearts; i += 1) {
    const hx = 1020 + i * 44;
    const hy = 40;
    ctx.fillStyle = i < state.hearts ? '#e63946' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 16, hy - 6, hx - 8, hy - 18, hx, hy - 8);
    ctx.bezierCurveTo(hx + 8, hy - 18, hx + 16, hy - 6, hx, hy + 10);
    ctx.fill();
  }
  text(ctx, state.audioMuted ? 'MUTED (M)' : 'M sound on', 1244, 40, 14, '#e8c99a', 'right');

  // Chase meter: how close the farmer is, bottom left.
  const meterX = 16;
  const meterY = 664;
  const meterW = 220;
  ctx.fillStyle = 'rgba(43, 26, 16, 0.55)';
  roundRect(ctx, meterX - 6, meterY - 8, meterW + 12, 34, 9);
  ctx.fill();
  text(ctx, 'FARMER', meterX + 4, meterY + 8, 13, '#ffb37a', 'left');
  const gapRatio = 1 - state.farmerGap / FARMER.maxGap;
  ctx.fillStyle = gapRatio > 0.7 ? '#e63946' : '#ffd94a';
  ctx.fillRect(meterX + 78, meterY, Math.max(4, meterW - 86) * gapRatio, 14);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(meterX + 78, meterY, meterW - 86, 14);
  if (state.farmerGap < 80) {
    const blink = Math.round(state.time * 6) % 2 === 0;
    if (blink) text(ctx, 'HE IS RIGHT BEHIND YOU!', 640, 120, 28, '#e63946');
  }
}

function drawTitle(ctx, state) {
  drawSky(ctx, state);
  drawGround(ctx, state);
  // The turkey waits at the fence, the farmer peeks in from the right.
  const idle = { ...state, turkey: { ...state.turkey, y: GROUND_Y - TURKEY.height } };
  drawTurkey(ctx, idle);
  ctx.save();
  ctx.globalAlpha = 0.9;
  drawFarmer(ctx, { ...state, farmerGap: 60, time: state.time });
  ctx.restore();

  ctx.fillStyle = 'rgba(43, 26, 16, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, 'GOBBLE RUN', 640, 150, 96, '#ffd94a', '#7a1a1a');
  outlineText(ctx, "A Turkey's Great Escape", 640, 225, 34, '#fff', '#7a1a1a');
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', 640, 285, 22, '#ffe9c4');

  ctx.fillStyle = 'rgba(255, 248, 230, 0.94)';
  roundRect(ctx, 380, 320, 520, 190, 14);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  text(ctx, 'HOW TO RUN', 640, 348, 20, '#7a4a21');
  text(ctx, 'SPACE / ↑ / click — jump the fences, hay and ovens', 640, 384, 20, '#3a2410');
  text(ctx, '↓ — duck under the hanging carving knife', 640, 414, 20, '#3a2410');
  text(ctx, 'Grab corn for points · 3 stumbles and he catches you', 640, 444, 20, '#3a2410');
  text(ctx, 'Reach the forest gate at 1200m to escape!', 640, 474, 20, '#3a2410');

  if (Math.round(state.time * 2) % 2 === 0) {
    outlineText(ctx, 'PRESS SPACE OR CLICK TO RUN', 640, 560, 30, '#fff', '#7a1a1a');
  }
  if (state.best > 0) text(ctx, `Best escape: ${state.best} points`, 640, 610, 20, '#ffe9c4');
}

function drawOver(ctx, state) {
  // Keep the last frame of the run behind a dim overlay.
  drawSky(ctx, state);
  drawGround(ctx, state);
  for (const corn of state.corns) drawCorn(ctx, corn, state);
  for (const obstacle of state.obstacles) drawObstacle(ctx, obstacle, state);
  drawParticles(ctx, state);
  drawTurkey(ctx, state);
  drawFarmer(ctx, state);

  ctx.fillStyle = state.outcome === 'escaped' ? 'rgba(30, 80, 30, 0.55)' : 'rgba(60, 10, 10, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  if (state.outcome === 'escaped') {
    outlineText(ctx, 'ESCAPED!', 640, 170, 96, '#7ec850', '#1e4d1e');
    text(ctx, 'You made it to the forest. No Thanksgiving dinner today!', 640, 250, 26, '#eaffea');
    text(ctx, `Escape bonus +${RUN.escapeBonus}`, 640, 300, 22, '#ffd94a');
  } else {
    outlineText(ctx, 'CAUGHT!', 640, 170, 96, '#ff6b5e', '#4d0d0d');
    text(ctx, `The farmer got you at ${Math.floor(state.distance)}m — dinner is served.`, 640, 250, 26, '#ffe9c4');
    text(ctx, 'Three stumbles, or one farmer too close, ends the run.', 640, 300, 22, '#ffe9c4');
  }
  text(ctx, `SCORE ${state.score}`, 640, 370, 40, '#fff');
  text(ctx, `Distance ${Math.floor(state.distance)}m · Corn ${state.corn} · Best ${state.best}`, 640, 420, 22, '#ffe9c4');
  // No blink here: the end scene's staged clock lands on an arbitrary phase,
  // and the restart prompt must read in the screenshot either way.
  outlineText(ctx, 'PRESS R OR CLICK TO RUN AGAIN', 640, 500, 28, '#fff', '#4d0d0d');
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.screen === SCREEN_TITLE) {
    drawTitle(ctx, state);
    return;
  }
  if (state.screen === SCREEN_OVER) {
    drawOver(ctx, state);
    return;
  }
  drawSky(ctx, state);
  drawGround(ctx, state);
  for (const corn of state.corns) drawCorn(ctx, corn, state);
  for (const obstacle of state.obstacles) drawObstacle(ctx, obstacle, state);
  drawParticles(ctx, state);
  drawFarmer(ctx, state);
  drawTurkey(ctx, state);
  drawHud(ctx, state);
}
