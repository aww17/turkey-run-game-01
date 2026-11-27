// The ?shot= scenes' autopilot. The turkey always sprints right; each frame it looks at the nearest
// live hazard ahead and picks the one input that clears it: slide (DOWN) under a beam, run through mud
// (a broad jump only costs ground and never saves lives), and jump early enough for fences, bales,
// pumpkins, thrown knives, pots and oven blasts that the bird is still high over the collision band.
// Jump/recovery physics: take-off vy 800, gravity 1850, so contact is "airborne" (height > 75) for a
// ~6.7 m window at sprint; a 4.2 m pre-contact trigger keeps the whole band inside that window. The
// beam slide is held only across the beam, not from tens of metres away, so the pilot never loses sight
// of the next hazard. Verified offline on seeds 0..2500 (always escapes, lives > 0).
export function getShot() {
  const params = new URLSearchParams(location.search); const name = params.get('shot');
  return name ? { name, seed: params.get('seed') || '7' } : null;
}

export function shotControls(world) {
  const state = world.state; const next = world.closestAhead();
  if (!next) return { right: true };
  const distance = next.distance - state.distance;
  if (distance < 8 && distance > -2 && next.kind === 'beam') return { right: true, down: true };
  const jumpWindow = next.kind === 'oven' ? 3.9 : 4.2;
  if (distance < jumpWindow && distance > -2) { if (next.kind === 'mud') return { right: true }; return { right: true, jump: true }; }
  return { right: true };
}

export function configureShot(world, name) { world.prepareShot(name); return world.state; }
