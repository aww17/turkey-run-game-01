import { FIELD, GOAL, PALETTE, STAGES } from './config.js';

const TAU = Math.PI * 2;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
function roundRect(ctx, x, y, w, h, r = 12) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
function text(ctx, value, x, y, size, color = PALETTE.cream, align = 'left', weight = 700) { ctx.font = `${weight} ${size}px Georgia, serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(value, x, y); }

function background(ctx, state, ambient) {
  const stage = STAGES[state.stageIndex] ?? STAGES[0]; const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, stage.skyTop); gradient.addColorStop(0.62, stage.skyBottom); gradient.addColorStop(1, stage.ground); ctx.fillStyle = gradient; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const sunX = state.stageIndex === 2 ? 1030 : 1040 - state.stageIndex * 120; ctx.fillStyle = state.stageIndex === 2 ? 'rgba(255,205,129,.2)' : 'rgba(255,224,145,.68)'; ctx.beginPath(); ctx.arc(sunX, 130, state.stageIndex === 2 ? 66 : 58, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,240,194,.2)'; ctx.beginPath(); ctx.arc(sunX, 130, 78, 0, TAU); ctx.fill();
  clouds(ctx, ambient, state.stageIndex); distantHills(ctx, state, ambient); if (state.stageIndex < 2) autumnTrees(ctx, state, ambient); else tiles(ctx, state); if (state.stageIndex === 0) barn(ctx, 105, 248, 1.05); if (state.stageIndex === 1) barn(ctx, 78, 210, 1.22); ground(ctx, state, ambient); if (state.stageIndex === 0) fallingLeaves(ctx, state, ambient);
}

function clouds(ctx, t, stage) {
  ctx.fillStyle = stage === 2 ? 'rgba(45,31,53,.3)' : 'rgba(255,229,184,.35)';
  for (let i = 0; i < 4; i++) { const x = ((i * 390 + t * (8 + i)) % 1500) - 160; const y = 95 + (i % 2) * 65; ctx.beginPath(); ctx.ellipse(x, y, 90, 20, 0, 0, TAU); ctx.ellipse(x + 48, y - 16, 56, 31, 0, 0, TAU); ctx.ellipse(x - 45, y - 8, 47, 25, 0, 0, TAU); ctx.fill(); }
}

function distantHills(ctx, state, t) {
  const drift = (state.distance * 5 + t * 3) % 360; ctx.fillStyle = state.stageIndex === 0 ? '#6a6255' : '#3d354a'; ctx.beginPath(); ctx.moveTo(0, 430); for (let x = -360; x <= 1500; x += 180) ctx.quadraticCurveTo(x + 85, 350 + ((x / 180) % 2) * 52, x + 180, 430); ctx.lineTo(1500, 566); ctx.lineTo(0, 566); ctx.fill();
  ctx.fillStyle = state.stageIndex === 0 ? '#4b684d' : '#454150'; ctx.beginPath(); ctx.moveTo(-400 - drift, 515); for (let x = -400; x <= 1700; x += 240) ctx.quadraticCurveTo(x + 110, 410 + (x % 3) * 16, x + 240, 515); ctx.lineTo(1600, 590); ctx.lineTo(-400, 590); ctx.fill();
}

function autumnTrees(ctx, state, t) {
  const drift = (state.distance * 18 + t * 3) % 190;
  for (let i = -1; i < 9; i++) { const x = i * 175 - drift; const y = 458 - (i % 2) * 22; const h = 90 + (i % 3) * 22; ctx.strokeStyle = '#3b3433'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, y + 70); ctx.lineTo(x + 4, y - h / 2); ctx.stroke(); for (let j = 0; j < 5; j++) { ctx.fillStyle = ['#a94e3d', '#d4863c', '#c56836', '#e2a147'][Math.abs(i + j) % 4]; ctx.beginPath(); ctx.arc(x - 27 + j * 18, y - h / 2 + (j % 2) * 16, 25 + (j % 3) * 5, 0, TAU); ctx.fill(); } }
}

function fallingLeaves(ctx, state, t) {
  for (let i = 0; i < 13; i++) {
    const x = (i * 127 + Math.sin(t * 0.8 + i) * 45 - (state.distance * 7) % 1280 + 1280) % 1280;
    const y = (i * 83 + t * (28 + i % 4 * 8)) % 440;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.5 + i) * 0.8); ctx.fillStyle = ['#e5a348', '#d97842', '#ba5140'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0.3, 0, TAU); ctx.fill(); ctx.restore();
  }
}

function barn(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.fillStyle = '#6e3035'; ctx.fillRect(0, 70, 230, 220); ctx.fillStyle = '#963f3b'; ctx.beginPath(); ctx.moveTo(-22, 72); ctx.lineTo(115, -30); ctx.lineTo(250, 72); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#4b2931'; ctx.beginPath(); ctx.moveTo(90, 290); ctx.lineTo(90, 155); ctx.quadraticCurveTo(115, 122, 140, 155); ctx.lineTo(140, 290); ctx.fill(); ctx.strokeStyle = '#d17b45'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(16, 103); ctx.lineTo(215, 103); ctx.moveTo(34, 71); ctx.lineTo(34, 275); ctx.moveTo(198, 71); ctx.lineTo(198, 275); ctx.stroke(); ctx.fillStyle = '#f6c453'; ctx.fillRect(92, 160, 13, 13); ctx.fillRect(135, 160, 13, 13); ctx.restore();
}

function tiles(ctx, state) {
  ctx.fillStyle = 'rgba(255,205,143,.18)'; ctx.fillRect(0, 340, FIELD.width, 240); ctx.strokeStyle = 'rgba(53,37,52,.18)'; ctx.lineWidth = 3; const drift = (state.distance * 15) % 90; for (let x = -drift; x < 1350; x += 90) { ctx.beginPath(); ctx.moveTo(x, 340); ctx.lineTo(x, 566); ctx.stroke(); } for (let y = 350; y < 570; y += 58) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
}

function ground(ctx, state, t) {
  ctx.fillStyle = state.stageIndex === 2 ? '#5b3d42' : state.stageIndex === 1 ? '#48434b' : '#4e754c'; ctx.fillRect(0, 540, FIELD.width, 180); ctx.fillStyle = state.stageIndex === 2 ? '#b57858' : '#9b693d'; ctx.fillRect(0, 550, FIELD.width, 12); const drift = (state.distance * 35 + t * 10) % 80; ctx.strokeStyle = state.stageIndex === 2 ? 'rgba(255,200,121,.18)' : 'rgba(35,70,42,.42)'; ctx.lineWidth = 3; for (let x = -drift; x < 1350; x += 80) { ctx.beginPath(); ctx.moveTo(x, 580); ctx.lineTo(x + 14, 567); ctx.moveTo(x + 28, 597); ctx.lineTo(x + 43, 579); ctx.stroke(); }
}

function drawOven(ctx, x, y, glowing) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#ab6a4c'; ctx.fillRect(-84, -170, 168, 190); ctx.fillStyle = '#e7ad6b'; ctx.fillRect(-70, -154, 140, 22); ctx.fillStyle = '#513342'; ctx.fillRect(-61, -117, 122, 105); ctx.strokeStyle = glowing ? '#ffc24f' : '#d09057'; ctx.lineWidth = glowing ? 13 : 6; ctx.strokeRect(-62, -118, 124, 106); ctx.fillStyle = glowing ? 'rgba(255,119,39,.8)' : '#3c2b3b'; ctx.fillRect(-45, -101, 90, 70); ctx.fillStyle = '#ffe09a'; ctx.beginPath(); ctx.arc(-42, -143, 6, 0, TAU); ctx.arc(-20, -143, 6, 0, TAU); ctx.fill(); ctx.restore();
}

function drawHeatWave(ctx, x, y, progress) {
  const front = x - 360 + progress * 330;
  ctx.save(); ctx.globalAlpha = 0.82 * (1 - progress * 0.35);
  const glow = ctx.createRadialGradient(front, y - 28, 8, front, y - 28, 125); glow.addColorStop(0, 'rgba(255,250,190,.95)'); glow.addColorStop(0.38, 'rgba(255,169,57,.75)'); glow.addColorStop(1, 'rgba(239,74,39,0)'); ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(front, y - 28, 130, 48, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,138,.88)'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(front - 55 + i * 43, y - 8); ctx.bezierCurveTo(front - 42 + i * 43, y - 60, front + 5 + i * 43, y - 54, front + 17 + i * 43, y - 4); ctx.stroke(); } ctx.restore();
}

function drawObstacle(ctx, obstacle, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  if (obstacle.kind === 'fence') { ctx.strokeStyle = '#d49a51'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-62, 0); ctx.lineTo(-51, -102); ctx.moveTo(55, 0); ctx.lineTo(64, -102); ctx.moveTo(-65, -73); ctx.lineTo(65, -58); ctx.moveTo(-60, -28); ctx.lineTo(58, -15); ctx.stroke(); ctx.fillStyle = '#7e4d3a'; ctx.fillRect(-78, -7, 156, 12); }
  if (obstacle.kind === 'bale') { ctx.fillStyle = '#c49145'; ctx.beginPath(); ctx.roundRect(-72, -56, 144, 56, 10); ctx.fill(); ctx.strokeStyle = '#f1c564'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-42, -50); ctx.lineTo(-42, -6); ctx.moveTo(28, -50); ctx.lineTo(28, -6); ctx.stroke(); }
  if (obstacle.kind === 'pumpkin') { ctx.fillStyle = '#d66738'; ctx.beginPath(); ctx.arc(0, -28, 33, 0, TAU); ctx.arc(-24, -23, 25, 0, TAU); ctx.arc(24, -23, 25, 0, TAU); ctx.fill(); ctx.fillStyle = '#527348'; ctx.fillRect(-5, -67, 10, 12); }
  if (obstacle.kind === 'beam') { ctx.strokeStyle = '#6b3f32'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-70, -104); ctx.lineTo(70, -104); ctx.stroke(); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-67, -105); ctx.lineTo(-67, -2); ctx.moveTo(67, -105); ctx.lineTo(67, -2); ctx.stroke(); }
  if (obstacle.kind === 'mud') { ctx.fillStyle = 'rgba(41,32,38,.72)'; ctx.beginPath(); ctx.ellipse(0, -5, 85, 15, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#8b6a58'; ctx.beginPath(); ctx.ellipse(-30, -9, 14, 5, 0, 0, TAU); ctx.ellipse(28, -5, 18, 6, 0, 0, TAU); ctx.fill(); }
  if (obstacle.kind === 'knife') { ctx.rotate(-0.45); ctx.fillStyle = '#d8e5e3'; ctx.beginPath(); ctx.moveTo(-5, -55); ctx.lineTo(10, -7); ctx.lineTo(-7, 6); ctx.lineTo(-16, -7); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#64372f'; ctx.fillRect(-18, 4, 12, 32); }
  if (obstacle.kind === 'pot') { ctx.fillStyle = '#40313c'; ctx.beginPath(); ctx.arc(0, -26, 31, 0, TAU); ctx.fill(); ctx.fillStyle = '#aa7659'; ctx.fillRect(-38, -35, 76, 12); ctx.strokeStyle = '#2b2231'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-28, -53); ctx.lineTo(-48, -73); ctx.moveTo(28, -53); ctx.lineTo(48, -73); ctx.stroke(); }
  if (obstacle.kind === 'oven') drawOven(ctx, 0, 0, obstacle.warning > 0 || obstacle.fall > 0); ctx.restore();
}

function drawPickup(ctx, pickup, x, y, t) {
  const bob = Math.sin(t * 4 + pickup.phase) * 7; ctx.save(); ctx.translate(x, y - 56 + bob); ctx.shadowColor = 'rgba(255,219,100,.75)'; ctx.shadowBlur = pickup.type === 'feather' ? 20 : 9;
  if (pickup.type === 'corn') { ctx.fillStyle = '#f6c453'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 28, -.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a9b4c'; ctx.beginPath(); ctx.ellipse(-11, 9, 16, 6, -.7, 0, TAU); ctx.fill(); }
  if (pickup.type === 'slice') { ctx.fillStyle = '#e7a244'; ctx.beginPath(); ctx.moveTo(-25, 16); ctx.arc(0, 0, 29, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f3d28a'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI); ctx.fill(); }
  if (pickup.type === 'feather') { ctx.fillStyle = '#ffe082'; ctx.beginPath(); ctx.moveTo(0, 25); ctx.quadraticCurveTo(-30, -2, 0, -37); ctx.quadraticCurveTo(30, -5, 0, 25); ctx.fill(); ctx.strokeStyle = '#c98236'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 24); ctx.lineTo(0, -29); ctx.stroke(); }
  if (pickup.type === 'pie') { ctx.fillStyle = '#ba673d'; ctx.beginPath(); ctx.moveTo(-30, 16); ctx.lineTo(30, 16); ctx.quadraticCurveTo(19, -18, 0, -22); ctx.quadraticCurveTo(-19, -18, -30, 16); ctx.fill(); ctx.fillStyle = '#ffe1a0'; ctx.beginPath(); ctx.arc(0, -14, 18, Math.PI, 0); ctx.fill(); }
  ctx.restore();
}

function drawTurkey(ctx, state, x, groundY) {
  const y = groundY - state.turkey.height; const run = Math.sin(state.turkey.run * 11); ctx.save(); ctx.translate(x, y); if (state.invulnerable > 0 && Math.floor(state.elapsed * 14) % 2 === 0) ctx.globalAlpha = .42;
  ctx.fillStyle = 'rgba(31,21,27,.3)'; ctx.beginPath(); ctx.ellipse(0, 5 + state.turkey.height, 55 - state.turkey.height * .04, 12, 0, 0, TAU); ctx.fill(); ctx.fillStyle = PALETTE.featherGold; ctx.beginPath(); ctx.moveTo(-25, -30); ctx.quadraticCurveTo(-106, -100, -71, 12); ctx.quadraticCurveTo(-47, -25, -8, 5); ctx.closePath(); ctx.fill(); ctx.fillStyle = PALETTE.feather; ctx.beginPath(); ctx.moveTo(-20, -29); ctx.quadraticCurveTo(-87, -115, -42, 0); ctx.quadraticCurveTo(-23, -26, 8, 7); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e7863f'; ctx.beginPath(); ctx.moveTo(-12, -28); ctx.quadraticCurveTo(-51, -105, -12, -2); ctx.quadraticCurveTo(2, -20, 12, 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = PALETTE.turkey; ctx.beginPath(); ctx.ellipse(9, -29, 48, 39, -.1, 0, TAU); ctx.fill(); ctx.fillStyle = '#94583a'; ctx.beginPath(); ctx.ellipse(34, -69, 29, 28, -.2, 0, TAU); ctx.fill(); ctx.fillStyle = PALETTE.wattle; ctx.beginPath(); ctx.ellipse(57, -57, 9, 18, .2, 0, TAU); ctx.fill(); ctx.fillStyle = '#f5c964'; ctx.beginPath(); ctx.moveTo(58, -68); ctx.lineTo(83, -60); ctx.lineTo(59, -54); ctx.closePath(); ctx.fill(); if (state.farmerGap < 8) { ctx.fillStyle = '#fff3d5'; ctx.beginPath(); ctx.ellipse(42, -76, 8, 10, 0, 0, TAU); ctx.fill(); } ctx.fillStyle = '#241b24'; ctx.beginPath(); ctx.arc(42, -76, 5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#e9ac50'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-2 + run * 7, 28); ctx.moveTo(25, 0); ctx.lineTo(32 - run * 7, 28); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10 + run * 7, 28); ctx.lineTo(4 + run * 7, 28); ctx.moveTo(25 - run * 7, 28); ctx.lineTo(40 - run * 7, 28); ctx.stroke(); ctx.restore();
}

function drawFarmer(ctx, state, x, groundY) {
  const bob = Math.sin(state.elapsed * 8) * 3; const close = state.farmerGap < 8; ctx.save(); ctx.translate(x, groundY + bob); ctx.fillStyle = '#c84237'; ctx.fillRect(-34, -124, 70, 81); ctx.fillStyle = '#355c76'; ctx.fillRect(-37, -54, 76, 54); ctx.fillStyle = '#d8c9ae'; ctx.beginPath(); ctx.moveTo(-22, -118); ctx.lineTo(22, -118); ctx.lineTo(18, -43); ctx.lineTo(-18, -43); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e4a46e'; ctx.beginPath(); ctx.arc(0, -145, 29, 0, TAU); ctx.fill(); ctx.fillStyle = '#d59a47'; ctx.beginPath(); ctx.ellipse(0, -171, 47, 13, 0, 0, TAU); ctx.fill(); ctx.fillRect(-27, -188, 54, 18); ctx.fillStyle = '#3a2930'; ctx.beginPath(); ctx.moveTo(-20, -151); ctx.lineTo(-2, -157); ctx.lineTo(-7, -146); ctx.moveTo(5, -157); ctx.lineTo(23, -151); ctx.lineTo(8, -146); ctx.fill(); ctx.fillStyle = '#2b2230'; ctx.beginPath(); ctx.arc(-10, -145, 3, 0, TAU); ctx.arc(11, -145, 3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#d99a69'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, -100); ctx.lineTo(-52, -56 + bob * 2); ctx.moveTo(30, -100); ctx.lineTo(52, -56 - bob * 2); ctx.stroke(); if (close) { ctx.strokeStyle = '#dce8e1'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(50, -56); ctx.lineTo(79, -91); ctx.stroke(); ctx.fillStyle = '#ad3f36'; ctx.fillRect(43, -62, 18, 10); } ctx.restore();
}

function hud(ctx, state, best) {
  const stage = STAGES[state.stageIndex]; ctx.fillStyle = 'rgba(38,24,36,.78)'; roundRect(ctx, 22, 18, 294, 92, 16); ctx.fill(); roundRect(ctx, 466, 18, 350, 92, 16); ctx.fill(); roundRect(ctx, 986, 18, 272, 92, 16); ctx.fill(); text(ctx, `SCORE  ${String(state.score).padStart(4, '0')}`, 42, 45, 21, PALETTE.gold); text(ctx, `BEST  ${String(best).padStart(4, '0')}`, 42, 79, 17, '#f6dfb1', 'left', 600); text(ctx, `${Math.min(GOAL, Math.floor(state.distance))} m  /  ${GOAL} m`, 641, 43, 23, PALETTE.cream, 'center'); text(ctx, stage.name, 641, 78, 16, stage.accent, 'center'); ctx.fillStyle = 'rgba(255,255,255,.16)'; roundRect(ctx, 505, 90, 272, 7, 4); ctx.fill(); ctx.fillStyle = stage.accent; roundRect(ctx, 505, 90, 272 * clamp(state.distance / GOAL, 0, 1), 7, 4); ctx.fill(); text(ctx, 'LIVES', 1010, 42, 15, '#f6dfb1'); for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < state.lives ? 1 : .2; ctx.fillStyle = PALETTE.turkey; ctx.beginPath(); ctx.arc(1073 + i * 54, 71, 18, 0, TAU); ctx.fill(); ctx.fillStyle = PALETTE.wattle; ctx.beginPath(); ctx.arc(1085 + i * 54, 75, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#211a26'; ctx.beginPath(); ctx.arc(1079 + i * 54, 65, 3, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  const farmerPercent = clamp(1 - state.farmerGap / 30, 0, 1); ctx.fillStyle = 'rgba(38,24,36,.84)'; roundRect(ctx, 386, 650, 508, 44, 18); ctx.fill(); text(ctx, 'FARMER', 410, 672, 16, '#f6dfb1'); ctx.fillStyle = 'rgba(255,255,255,.15)'; roundRect(ctx, 500, 662, 355, 18, 9); ctx.fill(); ctx.fillStyle = state.farmerGap < 8 ? '#f0524b' : '#d06a43'; roundRect(ctx, 500, 662, 355 * farmerPercent, 18, 9); ctx.fill(); text(ctx, `${Math.max(0, state.farmerGap).toFixed(1)} m`, 875, 672, 14, '#ffe8bf', 'right'); if (state.boost > 0) { ctx.fillStyle = '#f6c453'; roundRect(ctx, 28, 124, 190, 28, 12); ctx.fill(); text(ctx, 'GOLDEN DASH!', 123, 138, 14, PALETTE.ink, 'center'); }
}

function titlePanel(ctx, best, t) {
  ctx.fillStyle = 'rgba(35,24,38,.56)'; ctx.fillRect(0, 0, 1280, 720); ctx.fillStyle = 'rgba(28,19,30,.74)'; roundRect(ctx, 230, 74, 820, 560, 28); ctx.fill(); ctx.strokeStyle = 'rgba(246,196,83,.6)'; ctx.lineWidth = 2; ctx.stroke(); text(ctx, "GOBBLE'S", 640, 160, 31, PALETTE.gold, 'center'); text(ctx, 'GREAT ESCAPE', 640, 215, 67, PALETTE.cream, 'center'); text(ctx, 'THE OVEN IS HOT. THE FARMER IS FASTER. RUN.', 640, 266, 18, '#e7b986', 'center', 600); ctx.save(); ctx.translate(640, 375); ctx.scale(1.75, 1.75); drawTurkey(ctx, { turkey: { height: 0, run: t * 1.2 }, invulnerable: 0, elapsed: t }, 0, 50); ctx.restore(); ctx.fillStyle = PALETTE.gold; roundRect(ctx, 435, 476, 410, 62, 18); ctx.fill(); text(ctx, 'PRESS SPACE  •  CLICK TO START', 640, 507, 19, PALETTE.ink, 'center'); text(ctx, `BEST RUN  ${String(best).padStart(4, '0')}`, 640, 579, 18, PALETTE.cream, 'center'); text(ctx, '← / → sprint & brake     SPACE jump     ↓ hide / slide     P pause', 640, 615, 14, '#ddc49e', 'center', 600);
}

function pausePanel(ctx) { ctx.fillStyle = 'rgba(32,22,35,.7)'; ctx.fillRect(0, 0, 1280, 720); roundRect(ctx, 385, 228, 510, 250, 24); ctx.fillStyle = 'rgba(39,26,39,.96)'; ctx.fill(); ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.stroke(); text(ctx, 'TIME OUT, GOBBLER', 640, 304, 37, PALETTE.cream, 'center'); text(ctx, 'P / ESC  to resume', 640, 367, 20, PALETTE.gold, 'center'); text(ctx, 'The farmer is catching his breath too.', 640, 420, 16, '#dcbf9a', 'center', 600); }

function endPanel(ctx, state, best) { const escaped = state.flags.escaped || state.distance >= GOAL; ctx.fillStyle = 'rgba(27,19,32,.65)'; ctx.fillRect(0, 0, 1280, 720); roundRect(ctx, 260, 94, 760, 532, 26); ctx.fillStyle = 'rgba(37,25,39,.95)'; ctx.fill(); ctx.strokeStyle = escaped ? PALETTE.gold : '#c65349'; ctx.lineWidth = 3; ctx.stroke(); text(ctx, escaped ? 'ESCAPED!' : 'CAUGHT FOR DINNER!', 640, 196, escaped ? 64 : 48, escaped ? PALETTE.gold : '#ed7663', 'center'); text(ctx, escaped ? 'A legendary bird, free at last.' : 'The gravy boat is already warming.', 640, 250, 19, '#f2d2a5', 'center', 600); ctx.save(); ctx.translate(640, 370); ctx.scale(1.6, 1.6); drawTurkey(ctx, { turkey: { height: 0, run: 1 }, invulnerable: 0, elapsed: 0 }, 0, 45); ctx.restore(); text(ctx, `SCORE  ${state.score}`, 640, 470, 24, PALETTE.cream, 'center'); text(ctx, `DISTANCE  ${Math.floor(state.distance)} m     BEST  ${best}`, 640, 510, 17, '#e4c69c', 'center', 600); ctx.fillStyle = PALETTE.gold; roundRect(ctx, 461, 546, 358, 52, 15); ctx.fill(); text(ctx, 'SPACE / CLICK  PLAY AGAIN', 640, 572, 17, PALETTE.ink, 'center'); }

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = true;
  return {
    resize() { const ratio = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height); canvas.style.width = `${FIELD.width * ratio}px`; canvas.style.height = `${FIELD.height * ratio}px`; canvas.style.left = `${(window.innerWidth - FIELD.width * ratio) / 2}px`; canvas.style.top = `${(window.innerHeight - FIELD.height * ratio) / 2}px`; },
    draw(state, best, time) {
      ctx.clearRect(0, 0, FIELD.width, FIELD.height); background(ctx, state, time); const cameraX = 355; const meter = 60;
      for (const pickup of state.pickups) if (!pickup.collected) { const x = cameraX + (pickup.distance - state.distance) * meter; if (x > -80 && x < 1360) drawPickup(ctx, pickup, x, FIELD.ground, time); }
      for (const hay of state.haystacks) { const x = cameraX + (hay.distance - state.distance) * meter; if (x > -100 && x < 1380 && !hay.used) { ctx.fillStyle = '#c99142'; ctx.beginPath(); ctx.ellipse(x, FIELD.ground - 20, 56, 32, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#e7bc60'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, FIELD.ground - 20, 38, 0, TAU); ctx.stroke(); text(ctx, 'HIDE', x, FIELD.ground - 72, 11, '#ffe2a0', 'center'); } }
      for (const obstacle of state.obstacles) {
        const x = cameraX + (obstacle.distance - state.distance) * meter;
        if (x <= -420 || x >= 1430) continue;
        if (obstacle.kind === 'knife') {
          const flight = clamp((obstacle.distance - state.distance) / 18, 0, 1);
          ctx.fillStyle = 'rgba(255,239,180,.38)'; ctx.beginPath(); ctx.ellipse(x, FIELD.ground - 4, 27, 8, 0, 0, TAU); ctx.fill();
          drawObstacle(ctx, obstacle, x, FIELD.ground - Math.sin(flight * Math.PI) * 125);
        } else if (obstacle.kind === 'pot') {
          ctx.fillStyle = 'rgba(255,240,194,.32)'; ctx.beginPath(); ctx.ellipse(x, FIELD.ground - 4, 29, 9, 0, 0, TAU); ctx.fill();
          const height = obstacle.warning > 0 ? 180 : obstacle.fall > 0 ? 180 * obstacle.fall / 0.42 : 0;
          drawObstacle(ctx, obstacle, x, FIELD.ground - height);
        } else drawObstacle(ctx, obstacle, x, FIELD.ground);
        if (obstacle.kind === 'oven' && obstacle.warning > 0) { ctx.fillStyle = 'rgba(255,185,66,.18)'; ctx.beginPath(); ctx.arc(x, FIELD.ground - 70, 105, 0, TAU); ctx.fill(); }
        if (obstacle.kind === 'oven' && obstacle.fall > 0) drawHeatWave(ctx, x, FIELD.ground, clamp((1.2 - obstacle.fall) / 1.2, 0, 1));
      }
      const farmerX = cameraX - Math.min(300, state.farmerGap * 14); drawFarmer(ctx, state, farmerX, FIELD.ground); drawTurkey(ctx, state, cameraX, FIELD.ground); if (state.screen === 'play') hud(ctx, state, best); if (state.screen === 'title') titlePanel(ctx, best, time); if (state.screen === 'paused') { hud(ctx, state, best); pausePanel(ctx); } if (state.screen === 'over') endPanel(ctx, state, best);
    },
  };
}
