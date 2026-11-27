import { GOAL, SPAWN, SPEEDS, STAGES } from './config.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function stageAt(distance) {
  const found = STAGES.findIndex((stage) => distance < stage.end);
  return found < 0 ? STAGES.length - 1 : found;
}

export function createWorld(random) {
  const state = {
    distance: 0, score: 0, pickupScore: 0, lives: 3, farmerGap: 18, stageIndex: 0,
    screen: 'title', elapsed: 0, speed: SPEEDS.cruise, boost: 0, invulnerable: 0, stumble: 0,
    hidden: false, hideTimer: 0, farmerSurge: 0, stageBonuses: [false, false, false], lastSpawn: -5, nextKnife: 5,
    nextPickup: 20, nextOvenDistance: null, obstacles: [], pickups: [], haystacks: [], effects: [], turkey: { height: 0, vy: 0, run: 0 },
    flags: { stageClear: false, knife: false, oven: false, pot: false, surge: false, hit: false, pickup: false, jump: false, escaped: false, caught: false },
  };

  function reset() {
    const fresh = createWorld(random).state;
    Object.assign(state, fresh); state.screen = 'play';
    return state;
  }

  function addObstacle(kind, distance, opts = {}) {
    state.obstacles.push({ kind, distance, width: opts.width ?? ({ fence: 2.3, bale: 2.8, pumpkin: 2, beam: 2.8, mud: 3.5, knife: 0.65, oven: 4, pot: 1.5 }[kind] ?? 2), height: opts.height ?? 2, phase: 0, active: true, hit: false, warning: opts.warning ?? (kind === 'pot' ? 0.75 : 0), fall: 0 });
  }

  function spawnAhead() {
    const stage = state.stageIndex;
    const density = stage === 0 ? 1 : stage === 1 ? 0.84 : 0.7;
    while (state.lastSpawn < state.distance + SPAWN.lookAhead) {
      const gap = SPAWN.minGap + random() * (SPAWN.maxGap - SPAWN.minGap) * density;
      state.lastSpawn += gap;
      const roll = random();
      let kind = stage === 0 ? (roll < 0.3 ? 'fence' : roll < 0.53 ? 'bale' : roll < 0.7 ? 'pumpkin' : roll < 0.84 ? 'beam' : 'mud') : stage === 1 ? (roll < 0.28 ? 'fence' : roll < 0.52 ? 'bale' : roll < 0.68 ? 'pumpkin' : roll < 0.86 ? 'beam' : 'mud') : (roll < 0.2 ? 'fence' : roll < 0.39 ? 'bale' : roll < 0.55 ? 'pumpkin' : roll < 0.73 ? 'beam' : roll < 0.88 ? 'pot' : 'oven');
      if (stage === 2 && kind === 'mud') kind = 'pot';
      addObstacle(kind, state.lastSpawn);
      if (random() < 0.17 && stage < 2) state.haystacks.push({ distance: state.lastSpawn + 8, used: false });
    }
    while (state.nextPickup < state.distance + 130) {
      state.nextPickup += 25 + random() * 42;
      const rarePie = state.lives < 3 && random() < 0.16;
      const roll = random();
      state.pickups.push({ type: rarePie ? 'pie' : roll < 0.55 ? 'corn' : roll < 0.84 ? 'slice' : 'feather', distance: state.nextPickup, collected: false, phase: random() * 8 });
    }
    if (stage === 2) {
      if (state.nextOvenDistance === null) state.nextOvenDistance = state.distance + 70;
      while (state.nextOvenDistance < state.distance + SPAWN.lookAhead) {
        let ovenDistance = state.nextOvenDistance;
        const conflict = state.obstacles.find((obstacle) => obstacle.kind !== 'oven' && Math.abs(obstacle.distance - ovenDistance) < 8);
        if (conflict) ovenDistance = conflict.distance + 9;
        addObstacle('oven', ovenDistance, { width: 4, warning: 0.8 });
        state.nextOvenDistance = ovenDistance + 110;
      }
    }
  }

  function closestAhead() { return state.obstacles.filter((obstacle) => obstacle.active && obstacle.distance > state.distance - 2).sort((a, b) => a.distance - b.distance)[0]; }
  function setFlag(name) { state.flags[name] = true; }

  function collectPickup(pickup) {
    pickup.collected = true;
    state.pickupScore += { corn: 10, slice: 25, feather: 50, pie: 0 }[pickup.type];
    if (pickup.type === 'feather') state.boost = 1.5;
    if (pickup.type === 'pie') state.lives = Math.min(3, state.lives + 1);
    setFlag('pickup');
  }

  function caught() {
    if (state.screen === 'over') return;
    state.screen = 'over'; state.flags.caught = true;
    state.score = Math.floor(state.distance) + state.pickupScore;
  }

  function escaped() {
    state.distance = GOAL; state.stageIndex = 2; state.screen = 'over'; state.flags.escaped = true;
    state.stageBonuses = [true, true, true]; state.score = GOAL + state.pickupScore + 800;
  }

  function damage(kind) {
    if (state.invulnerable > 0) return;
    if (kind === 'knife' || kind === 'oven' || kind === 'pot') {
      state.lives -= 1; state.invulnerable = 1.5; state.farmerGap += 10; state.farmerSurge = 2; state.stumble = 0.55; setFlag('surge'); setFlag('hit');
      if (state.lives <= 0) caught();
    } else { state.stumble = 0.68; state.farmerGap += 6; setFlag('hit'); }
  }

  function update(dt, controls = {}) {
    if (state.screen !== 'play') return;
    state.elapsed += dt;
    for (const key of Object.keys(state.flags)) state.flags[key] = false;
    const stageBefore = state.stageIndex;
    state.stageIndex = stageAt(state.distance);
    const jumpPressed = Boolean(controls.jump);
    const down = Boolean(controls.down);
    const left = Boolean(controls.left);
    const right = Boolean(controls.right);
    if (jumpPressed && state.turkey.height <= 2 && !state.hidden) { state.turkey.vy = SPEEDS.jump; state.turkey.height = 1; state.hidden = false; setFlag('jump'); }
    if (state.turkey.height > 0) { state.turkey.vy -= 1850 * dt; state.turkey.height += state.turkey.vy * dt; if (state.turkey.height <= 0) { state.turkey.height = 0; state.turkey.vy = 0; } }
    const hay = state.haystacks.find((spot) => !spot.used && Math.abs(spot.distance - state.distance) < 2.4);
    if (down && hay && state.turkey.height <= 1) { state.hidden = true; hay.used = true; }
    else if (!down && state.hidden) { state.hidden = false; state.hideTimer = 0; }
    if (state.hidden) { state.hideTimer += dt; if (state.hideTimer > 2.5) { state.farmerGap += 10; state.hidden = false; state.hideTimer = 0; } }
    let target = right ? SPEEDS.sprint : left ? SPEEDS.brake : SPEEDS.cruise;
    if (state.boost > 0) { state.boost -= dt; target = Math.max(target, SPEEDS.sprint); }
    if (state.stumble > 0) { state.stumble -= dt; target = Math.min(target, 3.1); }
    const mud = state.obstacles.find((obstacle) => obstacle.kind === 'mud' && obstacle.active && Math.abs(obstacle.distance - state.distance) < obstacle.width / 2);
    if (mud) target = Math.min(target, 3);
    state.speed += (target - state.speed) * Math.min(1, dt * 7);
    if (!state.hidden) state.distance += state.speed * dt;
    state.turkey.run += dt * (state.speed / 5.5);
    state.invulnerable = Math.max(0, state.invulnerable - dt);
    state.farmerSurge = Math.max(0, state.farmerSurge - dt);
    state.nextKnife -= dt;
    state.stageIndex = stageAt(state.distance);
    if (state.stageIndex !== stageBefore) { state.stageBonuses[stageBefore] = true; setFlag('stageClear'); }
    for (let i = 0; i < state.stageBonuses.length; i++) if (state.distance >= STAGES[i].end && !state.stageBonuses[i]) { state.stageBonuses[i] = true; setFlag('stageClear'); }
    if (state.nextKnife <= 0 && state.farmerGap < 25 && state.stageIndex > 0) { addObstacle('knife', state.distance + 18, { width: 0.8, height: 2.5 }); state.nextKnife = 4 + random() * 3; setFlag('knife'); }
    spawnAhead();
    for (const obstacle of state.obstacles) {
      if (!obstacle.active) continue;
      obstacle.phase += dt;
      if (obstacle.kind === 'oven' && obstacle.distance - state.distance < 10 && obstacle.warning > 0) { obstacle.warning -= dt; if (obstacle.warning <= 0) { setFlag('oven'); obstacle.fall = 1.2; } }
      if (obstacle.kind === 'pot' && obstacle.distance - state.distance < 12 && obstacle.warning > 0) { obstacle.warning -= dt; if (obstacle.warning <= 0) { obstacle.fall = 0.42; setFlag('pot'); } }
      if (obstacle.fall > 0) obstacle.fall -= dt;
      const distance = obstacle.distance - state.distance;
      if (Math.abs(distance) < obstacle.width / 2 + 0.65 && !obstacle.hit && !state.hidden) {
        const airborne = state.turkey.height > (obstacle.kind === 'beam' ? 260 : 75);
        const sliding = down && state.turkey.height < 25;
        const safe = obstacle.kind === 'beam' ? sliding || airborne : obstacle.kind === 'mud' ? false : airborne;
        if (!safe && (obstacle.kind !== 'oven' || obstacle.fall > 0) && (obstacle.kind !== 'pot' || obstacle.fall <= 0)) { obstacle.hit = true; damage(obstacle.kind); }
      }
    }
    for (const pickup of state.pickups) if (!pickup.collected && Math.abs(pickup.distance - state.distance) < 1.4 && state.turkey.height < 300) collectPickup(pickup);
    const farmerSpeed = SPEEDS.farmer + state.stageIndex * 0.15 + (state.farmerSurge > 0 ? 1 : 0);
    if (!state.hidden) state.farmerGap += (state.speed - farmerSpeed) * dt / 1.05; else state.farmerGap -= (farmerSpeed * 0.25) * dt;
    state.farmerGap = clamp(state.farmerGap, -2, 46);
    if (state.farmerGap <= 0 || state.lives <= 0) caught();
    state.score = Math.floor(state.distance) + state.pickupScore + (state.stageBonuses[0] ? 100 : 0) + (state.stageBonuses[1] ? 200 : 0) + (state.stageBonuses[2] ? 500 : 0);
    if (state.distance >= GOAL) escaped();
    state.obstacles = state.obstacles.filter((obstacle) => obstacle.distance > state.distance - 14);
    state.pickups = state.pickups.filter((pickup) => !pickup.collected && pickup.distance > state.distance - 10);
    state.effects.push({ kind: 'dust', age: 0 });
    for (const effect of state.effects) effect.age += dt;
    state.effects = state.effects.filter((effect) => effect.age < 0.5);
  }

  function prepareShot(name) {
    state.screen = name === 'end' ? 'over' : name === 'start' ? 'title' : 'play';
    state.distance = name === 'kitchen' ? 1680 : name === 'play' ? 210 : name === 'end' ? GOAL : 0;
    state.stageIndex = stageAt(state.distance);
    state.score = name === 'start' ? 0 : Math.floor(state.distance) + (name === 'end' ? 800 : 145);
    state.pickupScore = name === 'start' ? 0 : name === 'end' ? 145 : 45;
    state.farmerGap = name === 'play' ? 9.5 : name === 'start' ? 18 : 15;
    state.lives = 3; state.lastSpawn = state.distance - 8; state.nextPickup = state.distance + 12; state.nextKnife = 99;
    state.obstacles = []; state.pickups = []; state.haystacks = []; state.stageBonuses = name === 'end' ? [true, true, true] : [false, false, false];
    if (name === 'play') { addObstacle('fence', state.distance + 7, { width: 2.5 }); addObstacle('knife', state.distance + 14, { width: 0.8 }); state.turkey.height = 180; state.turkey.vy = 0; state.pickups.push({ type: 'corn', distance: state.distance + 5, collected: false, phase: 2 }); }
    else if (name === 'kitchen') { addObstacle('oven', state.distance + 8, { width: 4, warning: 0.25 }); addObstacle('pot', state.distance + 24, { width: 1.5 }); state.turkey.height = 35; }
    if (name === 'end') state.flags.escaped = true;
    return state;
  }

  return { state, reset, update, addObstacle, prepareShot, escaped, caught, closestAhead };
}
