/**
 * Pointer-event helpers shared by every game — touch and mouse share this
 * same code path, matching the "pointerdown/move/up only" requirement.
 */

/** Fires on a simple tap/click, ignoring drags that moved too far to count as a tap. */
export function onTap(el, handler) {
  const MAX_DRIFT_PX = 12;
  let startX = 0;
  let startY = 0;
  let active = false;

  function down(e) {
    active = true;
    startX = e.clientX;
    startY = e.clientY;
  }
  function up(e) {
    if (!active) return;
    active = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) <= MAX_DRIFT_PX) {
      handler(e);
    }
  }
  function cancel() {
    active = false;
  }

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', cancel);

  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel);
  };
}

/** Drag tracking for stickers / food / the puppy's path — one active pointer at a time. */
export function onDrag(el, { onStart, onMove, onEnd } = {}) {
  let pointerId = null;

  function down(e) {
    if (pointerId !== null) return;
    pointerId = e.pointerId;
    // Capture keeps the drag tracking even if a fast real finger briefly
    // leaves the element's bounds. It's a nice-to-have, not essential — some
    // input sources report a pointerId the browser won't let us capture, and
    // that should never crash the drag.
    try {
      el.setPointerCapture?.(pointerId);
    } catch {
      // ignore — onMove/onEnd below key off the matching pointerId regardless
    }
    onStart?.(e);
  }
  function move(e) {
    if (e.pointerId !== pointerId) return;
    onMove?.(e);
  }
  function up(e) {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    onEnd?.(e);
  }

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);

  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
  };
}

/** Long-press detector — used by the hidden parent gate (hold ~3s without releasing or sliding away). */
export function onLongPress(el, durationMs, handler) {
  const MAX_DRIFT_PX = 20;
  let timer = null;
  let startX = 0;
  let startY = 0;

  function clear() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function down(e) {
    startX = e.clientX;
    startY = e.clientY;
    clear();
    timer = setTimeout(() => {
      timer = null;
      handler(e);
    }, durationMs);
  }
  function move(e) {
    if (timer === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > MAX_DRIFT_PX) clear();
  }

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', clear);
  el.addEventListener('pointercancel', clear);
  el.addEventListener('pointerleave', clear);

  return () => {
    clear();
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', clear);
    el.removeEventListener('pointercancel', clear);
    el.removeEventListener('pointerleave', clear);
  };
}
