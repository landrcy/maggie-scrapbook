// True 2D physical paper-corner peel engine
// Reflects the peeled corner mathematically across the 45-degree crease (x + y = C)
// so grabbing & dragging any Maggie artwork or paper-styled photo literally peels it back
// to reveal the untouched real Maggie photograph underneath.

import { paperAudio } from './audio.js';

const REST_PEEL = 0.058;
const HOVER_PEEL = 0.115;
const OPEN_PEEL = 0.94;

// Clip axis-aligned box [0,w] x [0,h] against half-plane (x + y <= C) or (x + y >= C)
function clipRectHalfPlane(w, h, C, keepLess) {
  const poly = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const out = [];
  const inside = (pt) => (keepLess ? pt[0] + pt[1] <= C : pt[0] + pt[1] >= C);
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const inA = inside(a);
    const inB = inside(b);
    if (inA && inB) {
      out.push(b);
    } else if (inA && !inB) {
      const t = (C - (a[0] + a[1])) / ((b[0] - a[0]) + (b[1] - a[1]));
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    } else if (!inA && inB) {
      const t = (C - (a[0] + a[1])) / ((b[0] - a[0]) + (b[1] - a[1]));
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      out.push(b);
    }
  }
  return out;
}

function toClipPolygon(pts, w, h) {
  if (!pts.length) return 'polygon(0% 0%, 0% 0%, 0% 0%)';
  const coords = pts
    .map(([x, y]) => `${((x / w) * 100).toFixed(2)}% ${((y / h) * 100).toFixed(2)}%`)
    .join(', ');
  return `polygon(${coords})`;
}

export function applyPeelVisual(el, amount) {
  const w = el.clientWidth || 300;
  const h = el.clientHeight || 300;
  const d = Math.max(0, Math.min(1, amount));
  const L = d * (w + h);
  const C = w + h - L;

  const topLayer = el.querySelector('.peel-top');
  const flapEl = el.querySelector('.peel-flap');
  const flapWrap = el.querySelector('.peel-flap-wrap');
  if (!topLayer || !flapEl || !flapWrap) return;

  // Remaining unpeeled paper sheet: x + y <= C
  const topPts = clipRectHalfPlane(w, h, C, true);
  topLayer.style.clipPath = toClipPolygon(topPts, w, h);

  // Peeled-off triangle/quad (x + y >= C), reflected mathematically across x + y = C: (x', y') = (C - y, C - x)
  const peeledPts = clipRectHalfPlane(w, h, C, false);
  const reflected = peeledPts.map(([x, y]) => [C - y, C - x]);
  flapEl.style.clipPath = toClipPolygon(reflected, w, h);

  // Scale drop shadow depth subtly with peel lift
  const lift = Math.sin(Math.min(1, d) * Math.PI);
  flapWrap.style.opacity = d < 0.008 || d > 0.992 ? '0' : '1';
  flapWrap.style.filter = `drop-shadow(${(-2 - lift * 6).toFixed(1)}px ${(-2 - lift * 5).toFixed(1)}px ${(3 + lift * 9).toFixed(1)}px rgba(42, 30, 18, ${(0.16 + lift * 0.16).toFixed(2)}))`;

  el.dataset.peelAmt = d.toFixed(3);
  el.classList.toggle('is-peeled-open', d > 0.55);
}

export function animatePeelTo(el, target, duration = 340) {
  if (el._peelAnim) cancelAnimationFrame(el._peelAnim);
  const start = parseFloat(el.dataset.peelAmt ?? REST_PEEL);
  const t0 = performance.now();
  const step = (now) => {
    const u = Math.min(1, (now - t0) / duration);
    const ease = 1 - Math.pow(1 - u, 3);
    applyPeelVisual(el, start + (target - start) * ease);
    if (u < 1) {
      el._peelAnim = requestAnimationFrame(step);
    } else {
      el._peelAnim = null;
    }
  };
  el._peelAnim = requestAnimationFrame(step);
}

// Initialize all .peelable elements inside a container with resting corner curl
export function initPeelables(container) {
  container.querySelectorAll('.peelable').forEach((el) => {
    const startAmt = el.dataset.peelInit ? parseFloat(el.dataset.peelInit) : REST_PEEL;
    applyPeelVisual(el, startAmt);
  });
}

// Wire delegated live drag-to-peel + hover tease + corner quick-toggle inside a root element
export function bindPeelDelegation(rootEl) {
  let active = null;

  rootEl.addEventListener('pointerover', (e) => {
    if (active) return;
    const hit = e.target.closest('.peel-hit');
    if (!hit) return;
    const el = hit.closest('.peelable');
    if (!el) return;
    const cur = parseFloat(el.dataset.peelAmt ?? REST_PEEL);
    if (cur < 0.25) animatePeelTo(el, HOVER_PEEL, 180);
  });

  rootEl.addEventListener('pointerout', (e) => {
    if (active) return;
    const hit = e.target.closest('.peel-hit');
    if (!hit) return;
    const el = hit.closest('.peelable');
    if (!el) return;
    const cur = parseFloat(el.dataset.peelAmt ?? REST_PEEL);
    if (cur < 0.25) animatePeelTo(el, REST_PEEL, 220);
  });

  rootEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = e.target.closest('.peelable');
    if (!el) return;
    const onCorner = !!e.target.closest('.peel-hit');
    const isAlreadyOpen = parseFloat(el.dataset.peelAmt ?? REST_PEEL) > 0.55;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
    // Allow immediate drag-peel from the bottom-right corner OR from top-left tab when peeled open,
    // or anywhere on the card once pointer drags diagonally!
    const nearCorner = onCorner || (relX > 0.66 && relY > 0.66) || (isAlreadyOpen && relX < 0.34 && relY < 0.34);

    active = {
      el,
      rect,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startAmt: parseFloat(el.dataset.peelAmt ?? REST_PEEL),
      nearCorner,
      isDraggingPeel: false,
      playedSound: false,
    };
    if (nearCorner) {
      e.stopPropagation();
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  rootEl.addEventListener('pointermove', (e) => {
    if (!active || e.pointerId !== active.pointerId) return;
    const dx = e.clientX - active.startX;
    const dy = e.clientY - active.startY;
    const dist = Math.hypot(dx, dy);

    if (!active.isDraggingPeel) {
      if (dist < 6) return;
      if (!active.nearCorner) {
        // Start peeling anywhere on the image if user clearly drags diagonally!
        active.isDraggingPeel = true;
        try { active.el.setPointerCapture(active.pointerId); } catch (_) {}
      } else {
        active.isDraggingPeel = true;
      }
    }

    if (active.el._peelAnim) {
      cancelAnimationFrame(active.el._peelAnim);
      active.el._peelAnim = null;
    }

    if (!active.playedSound) {
      active.playedSound = true;
      paperAudio.playCardSlide();
    }

    // Compute exact peel amount directly under pointer along bottom-right -> top-left diagonal!
    const { rect } = active;
    const px = Math.max(-rect.width * 0.15, Math.min(rect.width * 1.05, e.clientX - rect.left));
    const py = Math.max(-rect.height * 0.15, Math.min(rect.height * 1.05, e.clientY - rect.top));
    // Tip of folded corner sits at (W - L, H - L), so diagonal projection of (W - px, H - py) onto (1,1) gives L directly!
    const L = ((rect.width - px) + (rect.height - py)) * 0.68;
    const amt = Math.max(0.04, Math.min(0.98, L / (rect.width + rect.height)));
    applyPeelVisual(active.el, amt);
  });

  const finishDrag = (e) => {
    if (!active || e.pointerId !== active.pointerId) return;
    const { el, isDraggingPeel, nearCorner, startAmt } = active;
    active = null;
    try { el.releasePointerCapture(e.pointerId); } catch (_) {}

    if (isDraggingPeel) {
      el.dataset.justPeeledAt = String(performance.now());
      const cur = parseFloat(el.dataset.peelAmt ?? REST_PEEL);
      const snapTo = cur >= 0.38 ? OPEN_PEEL : REST_PEEL;
      animatePeelTo(el, snapTo, 280);
    } else if (nearCorner) {
      // Quick tap on the curled corner toggles full peel open/shut smoothly!
      el.dataset.justPeeledAt = String(performance.now());
      paperAudio.playCardSlide();
      const target = startAmt > 0.45 ? REST_PEEL : OPEN_PEEL;
      animatePeelTo(el, target, 360);
    }
  };

  rootEl.addEventListener('pointerup', finishDrag);
  rootEl.addEventListener('pointercancel', finishDrag);
}
