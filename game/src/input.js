const KEY_ACTIONS = {
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowUp: 'jump', w: 'jump', W: 'jump', Enter: 'jump', ' ': 'jump',
  p: 'pause', P: 'pause', Escape: 'pause', m: 'mute', M: 'mute',
};

export function createInput(canvas) {
  const held = { left: false, right: false, down: false };
  const pressed = { jump: false, pause: false, mute: false, start: false };
  const buttons = [];
  const setKey = (event, isDown) => {
    if (isDown && event.repeat) return;
    const action = KEY_ACTIONS[event.key];
    if (!action) return;
    event.preventDefault();
    if (action in held) held[action] = isDown;
    else if (isDown) pressed[action] = true;
  };
  window.addEventListener('keydown', (event) => setKey(event, true), { passive: false });
  window.addEventListener('keyup', (event) => setKey(event, false), { passive: false });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 1280 / rect.width;
    const y = (event.clientY - rect.top) * 720 / rect.height;
    const hit = buttons.find((button) => x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h);
    if (hit) hit.action();
    else pressed.jump = true;
  });
  window.addEventListener('blur', () => { held.left = false; held.right = false; held.down = false; });
  return {
    held,
    pressed,
    buttons,
    clearButtons() { buttons.length = 0; },
    addButton(button) { buttons.push(button); },
    consume(name) { const value = pressed[name]; pressed[name] = false; return value; },
  };
}
