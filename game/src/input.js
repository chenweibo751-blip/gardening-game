// Willowmere Garden — mouse + keyboard input. Translates raw events into
// game intents and hands them to main.js through callbacks.
const WGInput = (function () {
  function attach(canvas, hooks) {
    const pos = { x: 0, y: 0, inside: false };

    function toGame(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * WG.CANVAS_W,
        y: ((e.clientY - r.top) / r.height) * WG.CANVAS_H,
      };
    }

    canvas.addEventListener('mousemove', function (e) {
      const p = toGame(e);
      pos.x = p.x;
      pos.y = p.y;
      pos.inside = true;
      if (hooks.onMove) hooks.onMove(p.x, p.y);
    });
    canvas.addEventListener('mouseleave', function () {
      pos.inside = false;
      if (hooks.onMove) hooks.onMove(-1, -1);
    });
    canvas.addEventListener('mousedown', function (e) {
      const p = toGame(e);
      WGAudio.unlock();
      if (hooks.onClick) hooks.onClick(p.x, p.y, e.button);
    });
    canvas.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });

    window.addEventListener('keydown', function (e) {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === '1' && hooks.onTool) hooks.onTool(WG.TOOLS.HOE);
      else if (k === '2' && hooks.onTool) hooks.onTool(WG.TOOLS.CAN);
      else if (k === '3' && hooks.onTool) hooks.onTool(WG.TOOLS.HAND);
      else if (k >= '4' && k <= '9' && hooks.onSeedKey) hooks.onSeedKey(parseInt(k, 10) - 4);
      else if (k === '0' && hooks.onSeedKey) hooks.onSeedKey(6);
      else if (k === '-' && hooks.onSeedKey) hooks.onSeedKey(7);
      else if (k === ' ' && hooks.onEndDay) {
        e.preventDefault();
        hooks.onEndDay();
      } else if (k === 'p' && hooks.onPause) hooks.onPause();
      else if (k === 'm' && hooks.onMute) hooks.onMute();
      else if (k === 'enter' && hooks.onConfirm) hooks.onConfirm();
      else if (k === 'escape' && hooks.onPause) hooks.onPause();
    });

    return pos;
  }

  return { attach: attach };
})();
