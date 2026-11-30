(() => {
  const PROFILES = {
    normal: { hidden: 5, idle: 15, active: 36, voice: 45 },
    strong: { hidden: 3, idle: 12, active: 30, voice: 36 },
  };
  const RECHECK_MS = 200;
  const RECENT_INPUT_MS = 2400;
  const ACTIVITIES = ['pointerdown', 'keydown'];
  let state = { visible: true, strong: false };
  let lastInput = -Infinity;
  let timer;
  let disposed = false;
  let original;

  function getTicker() {
    const ticker = typeof app !== 'undefined' ? app?.ticker : null;
    return ticker && typeof ticker.maxFPS === 'number' && typeof ticker.minFPS === 'number' ? ticker : null;
  }

  function restore() {
    if (!original) return;
    const { ticker, maxFPS, minFPS } = original;
    // In Pixi 6, writing minFPS while maxFPS is unlimited clamps it to zero.
    ticker.maxFPS = Math.max(1, minFPS, maxFPS);
    ticker.minFPS = minFPS;
    ticker.maxFPS = maxFPS;
    original = null;
  }

  function frameLimit(visible) {
    const rates = state.strong ? PROFILES.strong : PROFILES.normal;
    if (!visible) return rates.hidden;
    const inCall = !!window.Call?.active;
    const speaking = typeof voicePlaying !== 'undefined' && voicePlaying;
    if (inCall || speaking) return rates.voice;
    const interacting = performance.now() - lastInput < RECENT_INPUT_MS
      || (typeof reacting !== 'undefined' && reacting)
      || (typeof dragging !== 'undefined' && dragging)
      || (typeof swapping !== 'undefined' && swapping)
      || (typeof chatOpen !== 'undefined' && chatOpen)
      || (typeof chatBusy !== 'undefined' && chatBusy);
    return interacting ? rates.active : rates.idle;
  }

  function sync() {
    clearTimeout(timer);
    if (disposed || (typeof MANUAL !== 'undefined' && MANUAL)) return;
    const ticker = getTicker();
    if (!ticker) {
      timer = setTimeout(sync, RECHECK_MS);
      return;
    }
    if (original?.ticker !== ticker) {
      restore();
      original = { ticker, maxFPS: ticker.maxFPS, minFPS: ticker.minFPS };
    }

    const visible = state.visible && !document.hidden;
    const desired = frameLimit(visible);
    const maxFPS = original.maxFPS > 0 ? Math.min(original.maxFPS, desired) : desired;
    const minFPS = Math.min(original.minFPS, maxFPS);

    if (ticker.minFPS > minFPS) ticker.minFPS = minFPS;
    if (ticker.maxFPS !== maxFPS) ticker.maxFPS = maxFPS;
    if (ticker.minFPS !== minFPS) ticker.minFPS = minFPS;
    if (visible) timer = setTimeout(sync, RECHECK_MS);
  }

  function onActivity() {
    lastInput = performance.now();
    sync();
  }

  for (const event of ACTIVITIES) addEventListener(event, onActivity, { capture: true, passive: true });
  addEventListener('visibilitychange', sync);
  pet.onMessage(message => {
    if (message?.type !== 'settings') return;
    state = { strong: message.strong === true, visible: message.visible !== false };
    sync();
  });
  pet.onUnload(() => {
    disposed = true;
    clearTimeout(timer);
    for (const event of ACTIVITIES) removeEventListener(event, onActivity, true);
    removeEventListener('visibilitychange', sync);
    restore();
  });
  sync();
  pet.send({ type: 'ready' });
})();
