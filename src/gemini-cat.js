(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agWcGeminiCat = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  // Gemini Pixel Cat Companion + Shared Free-Drag / Gravity-Drop / Return-Home Physics
  // Standalone plugin module for Whale & Cat Companion (agy-whale-cat-companion).

  const CAT_CLASS = 'ag-wc-gemini-cat';
  const CAT_STYLE_ID = 'ag-wc-gemini-cat-css';
  const GRAVITY = 1320;
  const HOLD_DRAG_MS = 190;
  const MOVE_DRAG_PX = 5;
  const SLEEP_AFTER_MS = 60000;
  const EXTRA_MIN_MS = 22000;
  const EXTRA_SPAN_MS = 22000;
  const WAKE_STRETCH_MS = 1550;
  const WAKE_POOF_MS = 1200;

  const MAIN_BANDS = ['#7f8fe9', '#928ef0', '#a68df3', '#b98ef3', '#cc94f0', '#de9eed', '#eca9ea'];
  const SHADE_BANDS = ['#6672c9', '#7671cf', '#886fd2', '#9970d2', '#ab75ce', '#bd7ec9', '#cb89c6'];

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function easeOutCubic(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) {
    x = clamp(x, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function ensureStyles(doc) {
    if (!doc || !doc.head) return;
    let style = doc.getElementById && doc.getElementById(CAT_STYLE_ID);
    const css =
      `.${CAT_CLASS}{position:absolute;right:76px;bottom:calc(100% + var(--ag-cs-crab-lift, 0px));z-index:12!important;width:122px;height:88px;pointer-events:none;user-select:none;transition:opacity 120ms ease,bottom 160ms ease,right 180ms ease;will-change:transform;}` +
      `.${CAT_CLASS}[data-solo="1"]{right:4px;}` +
      `.${CAT_CLASS}[data-coexist-cs="1"][data-has-clawd="1"]{right:64px;}` +
      `.${CAT_CLASS}[data-coexist-cs="1"][data-has-clawd="0"]{right:4px;}` +
      `[data-ag-cs-crab-lifted="1"] .${CAT_CLASS}{z-index:14!important;}` +
      `[data-testid="agent-input-box"][data-ag-cs-crab-tucked="1"] .${CAT_CLASS}{opacity:0!important;pointer-events:none!important;}` +
      `html[data-ag-wc-intro-cat-hidden="1"] .${CAT_CLASS}{visibility:hidden!important;}` +
      `.${CAT_CLASS}-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated;pointer-events:none;}` +
      `.${CAT_CLASS}-hit{position:absolute;left:31px;top:34px;width:54px;height:52px;pointer-events:auto;touch-action:none;cursor:grab;}` +
      `.${CAT_CLASS}[data-drag-enabled="0"] .${CAT_CLASS}-hit{cursor:pointer;}` +
      `.${CAT_CLASS}[data-dragging="1"],[data-ag-cs-crab-lifted="1"] .${CAT_CLASS}[data-dragging="1"]{z-index:2147483000!important;transition:none!important;will-change:transform;}` +
      `.${CAT_CLASS}[data-dragging="1"] .${CAT_CLASS}-hit{cursor:grabbing;}` +
      `.${CAT_CLASS}[data-returning="1"],[data-ag-cs-crab-lifted="1"] .${CAT_CLASS}[data-returning="1"]{z-index:2147483000!important;transition:none!important;will-change:transform;}` +
      `.ag-cs-crab[data-ag-wc-freedrag="1"],[data-ag-cs-crab-lifted="1"] .ag-cs-crab[data-ag-wc-freedrag="1"]{z-index:2147483000!important;transition:none!important;will-change:transform;}` +
      `.ag-cs-crab[data-ag-wc-freedrag="1"] .ag-cs-crab-hit{cursor:grabbing;}` +
      `.ag-wc-pet-dust-canvas{position:fixed;inset:0;width:100vw;height:100vh;display:block;pointer-events:none;z-index:2147482999;contain:strict;}`;
    if (!style) {
      style = doc.createElement('style');
      style.id = CAT_STYLE_ID;
      style.textContent = css;
      doc.head.appendChild(style);
    } else if (style.textContent !== css) {
      style.textContent = css;
    }
  }

  // Single pooled Canvas2D dust/splash layer per document
  const dustLayers = typeof WeakMap === 'function' ? new WeakMap() : null;

  function getOrCreateDustLayer(doc, win) {
    if (!doc || !doc.body || !win || typeof win.requestAnimationFrame !== 'function') return null;
    let layer = dustLayers ? dustLayers.get(doc) : null;
    if (layer && layer.canvas && layer.canvas.parentNode === doc.body) return layer;

    const canvas = doc.createElement('canvas');
    canvas.className = 'ag-wc-pet-dust-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('data-ag-no-i18n', '');
    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx) return null;

    doc.body.appendChild(canvas);
    layer = {
      doc, win, canvas, ctx,
      particles: [],
      rafId: 0, lastTs: 0, w: 0, h: 0, dpr: 1,
    };
    if (dustLayers) dustLayers.set(doc, layer);
    return layer;
  }

  function destroyDustLayer(doc) {
    if (!doc || !dustLayers) return;
    const layer = dustLayers.get(doc);
    if (!layer) return;
    if (layer.rafId && layer.win && typeof layer.win.cancelAnimationFrame === 'function') {
      try { layer.win.cancelAnimationFrame(layer.rafId); } catch {}
    }
    layer.rafId = 0;
    layer.lastTs = 0;
    layer.particles.length = 0;
    try { layer.canvas?.remove?.(); } catch {}
    dustLayers.delete(doc);
  }

  function stepDustLayer(layer, now) {
    const { ctx, canvas, particles, win } = layer;
    if (!canvas.parentNode) {
      layer.rafId = 0;
      layer.lastTs = 0;
      particles.length = 0;
      return;
    }
    const dtMs = layer.lastTs ? Math.min(Math.max(0, now - layer.lastTs), 50) : 16;
    layer.lastTs = now;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!particles.length) {
      layer.rafId = 0;
      layer.lastTs = 0;
      return;
    }
    ctx.scale(layer.dpr, layer.dpr);

    let write = 0;
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      pt.age += dtMs;
      if (pt.age >= pt.maxLife) continue;
      const s = pt.age / 1000;
      const p = pt.age / pt.maxLife;
      const px = pt.x + pt.vx * s;
      const py = pt.y + pt.vy * s + 75 * s * s;
      ctx.globalAlpha = 0.85 * (1 - p);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(px), Math.round(py), pt.sz, pt.sz);
      particles[write++] = pt;
    }
    particles.length = write;
    ctx.globalAlpha = 1;

    if (particles.length > 0) {
      layer.rafId = win.requestAnimationFrame((ts) => stepDustLayer(layer, ts));
    } else {
      layer.rafId = 0;
      layer.lastTs = 0;
    }
  }

  function spawnDomDust(doc, win, clientX, clientY, color, count) {
    const layer = getOrCreateDustLayer(doc, win);
    if (!layer) return;
    const vw = Math.max(300, win.innerWidth || doc.documentElement?.clientWidth || 1200);
    const vh = Math.max(220, win.innerHeight || doc.documentElement?.clientHeight || 800);
    const dpr = Math.min(win.devicePixelRatio || 1, 2);
    if (layer.w !== vw || layer.h !== vh || layer.dpr !== dpr) {
      layer.w = vw;
      layer.h = vh;
      layer.dpr = dpr;
      layer.canvas.width = Math.round(vw * dpr);
      layer.canvas.height = Math.round(vh * dpr);
    }
    for (let i = 0; i < count; i++) {
      const sz = 3 + Math.floor(Math.random() * 2.5);
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 22 + Math.random() * 38;
      layer.particles.push({
        x: clientX + (Math.random() - 0.5) * 14,
        y: clientY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.55 - 8,
        sz,
        color,
        age: 0,
        maxLife: 280 + Math.random() * 140,
      });
    }
    if (layer.particles.length > 64) {
      layer.particles.splice(0, layer.particles.length - 64);
    }
    if (!layer.rafId) {
      layer.lastTs = 0;
      layer.rafId = win.requestAnimationFrame((ts) => stepDustLayer(layer, ts));
    }
  }

  function drawGeminiStar(ctx, x, y, s, color, alpha) {
    if (alpha <= 0.02 || s <= 0.5) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    const arm = Math.max(1.5, Math.round(s));
    const len = Math.max(3, Math.round(s * 3.4));
    ctx.fillRect(Math.round(x - arm * 0.5), Math.round(y - len * 0.5), arm, len);
    ctx.fillRect(Math.round(x - len * 0.5), Math.round(y - arm * 0.5), len, arm);
    if (arm >= 2) {
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = alpha * 0.85;
      const core = Math.max(1, Math.round(arm * 0.9));
      ctx.fillRect(Math.round(x - core * 0.5), Math.round(y - core * 0.5), core, core);
    }
    ctx.restore();
  }

  function drawPixelSparkle(ctx, x, y, s, color, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x - s * 0.5), Math.round(y - s * 1.5), Math.round(s), Math.round(s * 3));
    ctx.fillRect(Math.round(x - s * 1.5), Math.round(y - s * 0.5), Math.round(s * 3), Math.round(s));
    ctx.restore();
  }

  function drawHairpin(r, hx, hy, t) {
    const starPulse = 0.5 + 0.5 * Math.sin(t * 4.5);
    r(hx - 0.5, hy - 2.3, 1.0, 4.6, '#e3ae3b');
    r(hx - 2.3, hy - 0.5, 4.6, 1.0, '#e3ae3b');
    r(hx - 1.3, hy - 1.3, 2.6, 2.6, '#f0c85d');
    r(hx - 0.9, hy - 0.9, 0.9, 0.9, '#9de3ff');
    r(hx, hy - 0.9, 0.9, 0.9, '#ffffff');
    r(hx - 0.9, hy, 0.9, 0.9, '#c496ff');
    r(hx, hy, 0.9, 0.9, '#f3a4f5');
    r(hx - 0.35, hy - 1.8, 0.7, 0.9, '#dff6ff');
    r(hx - 0.35, hy + 0.9, 0.7, 0.9, '#d6a4ff');
    r(hx - 1.8, hy - 0.35, 0.9, 0.7, '#b2e9ff');
    r(hx + 0.9, hy - 0.35, 0.9, 0.7, '#f8c2f8');
    if (starPulse > 0.35) {
      r(hx + 2.1, hy - 2.1, 0.7, 0.7, `rgba(255, 240, 165, ${(starPulse * 0.95).toFixed(2)})`);
    }
  }

  function drawPixelExclamation(r, x, y, color) {
    r(x - 0.55, y - 3.6, 1.15, 2.3, color);
    r(x - 0.55, y - 0.7, 1.15, 1.05, color);
  }

  function drawRailPaws(ctx, cx, railY, p, liftY) {
    ctx.save();
    const r = (gx, gy, gw, gh, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(cx + gx * p), Math.round(railY + gy * p), Math.round(gw * p), Math.round(gh * p));
    };
    r(-4.6, -1.3 + liftY, 2.2, 1.4, '#eeaee9');
    r(-4.3, -1.5 + liftY, 1.6, 0.6, '#fae0f8');
    r(2.4, -1.3 + liftY, 2.2, 1.4, '#eeaee9');
    r(2.7, -1.5 + liftY, 1.6, 0.6, '#fae0f8');
    ctx.restore();
  }

  function drawGeminiCat(ctx, cx, cy, p, t, opts) {
    const {
      mood = 'idle',
      facing = 1,
      rot = 0,
      squashX = 1,
      squashY = 1,
      hopPhase = 0,
      laptopInk = '#70696b',
      wakeElapsed = 0,
      eyeLookX = 0,
      forceBlink = false,
      happyEyesOverride = false,
      armsOverride = null,
      tailShow = 1,
      earTwitchOverride = null,
      sleepVariant = 'A',
    } = opts || {};

    ctx.save();
    const isHappy = mood === 'happy';
    const isWave = mood === 'wave';
    const isLaptop = mood === 'laptop';
    const isSleep = mood === 'sleeping';
    const isDrag = mood === 'drag';
    const isHop = mood === 'hop';
    const isWakePoof = mood === 'wake-poof';
    const isWakeStretch = mood === 'wake-stretch';

    const r = (gx, gy, gw, gh, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(gx * p), Math.round(gy * p), Math.round(gw * p), Math.round(gh * p));
    };

    const drawMatchedLaptop = (bodyCx, footY, alpha) => {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const u = 2;
      const lx = Math.round(bodyCx + 5.9 * p);
      const lBaseY = Math.round(footY - 2);
      ctx.fillStyle = laptopInk;
      ctx.fillRect(lx, lBaseY - 1 * u, 6 * u, 1 * u);
      ctx.fillRect(lx + 5 * u, lBaseY - 2 * u, 2 * u, 1 * u);
      ctx.fillRect(lx + 6 * u, lBaseY - 3 * u, 2 * u, 1 * u);
      ctx.fillRect(lx + 7 * u, lBaseY - 4 * u, 2 * u, 1 * u);
      ctx.fillRect(lx + 8 * u, lBaseY - 5 * u, 2 * u, 1 * u);
      ctx.fillRect(lx + 9 * u, lBaseY - 6 * u, 1 * u, 1 * u);
      ctx.restore();
    };

    if (isWakePoof) {
      const wt = clamp(wakeElapsed, 0, WAKE_POOF_MS / 1000);
      const footY = cy + 5.5 * p;
      drawMatchedLaptop(cx - p * 1.6, footY, clamp(1 - wt / 0.22, 0, 1));

      let hopY = 0;
      if (wt < 0.30) hopY = -Math.sin((wt / 0.30) * Math.PI) * p * 3.4;
      let shakeX = 0;
      if (wt >= 0.72 && wt < 1.06) {
        shakeX = Math.sin((wt - 0.72) * 58) * p * 0.65 * (1 - (wt - 0.72) / 0.34);
      }
      const poof = wt < 0.08
        ? easeOutCubic(wt / 0.08)
        : wt < 0.75
        ? 1.0
        : 1 - easeInOutCubic((wt - 0.75) / 0.38);

      ctx.translate(cx + shakeX, cy + hopY);
      ctx.scale(1 + poof * 0.16, 1 + poof * 0.08);

      if (poof > 0.05) {
        const tw = 1.6 + poof * 1.4;
        const wag = Math.sin(wt * 28) * 0.25 * poof;
        r(-7.0 - poof * 0.6, 0.8, 2.2, 1.8, '#cf94f0');
        r(-8.4 - poof * 0.9 + wag, -1.6, tw, 2.8, '#dc9ced');
        r(-8.8 - poof * 1.1 - wag, -4.4, tw + 0.5, 3.0, '#eca9ea');
        r(-8.4 - poof * 0.8 + wag, -6.2, tw - 0.2, 2.0, '#f8ccf6');
        r(-9.8 - poof * 1.2, -3.4, 1.0, 0.8, '#e8a6ec');
        r(-6.2 - poof * 0.3, -4.6, 1.0, 0.8, '#f5c2f4');
        r(-9.6 - poof * 1.1, -1.0, 1.0, 0.8, '#d496f0');
      }
      if (poof > 0.12) {
        const sp = poof * 1.1;
        r(-5.8 - sp * 0.6, -3.6, 1.1, 1.0, '#8890ef');
        r(-6.1 - sp * 0.8, -1.6, 1.3, 1.0, '#b38ef3');
        r(-5.9 - sp * 0.6, 0.6, 1.2, 1.0, '#dc9ced');
        r(4.8 + sp * 0.4, -3.6, 1.1, 1.0, '#7472d0');
        r(4.9 + sp * 0.6, -1.6, 1.3, 1.0, '#9670d2');
        r(4.8 + sp * 0.4, 0.6, 1.2, 1.0, '#bd7ec9');
        r(-2.2, -5.2 - sp * 0.7, 1.0, 1.0, '#7c8ee8');
        r(1.1, -5.2 - sp * 0.7, 1.0, 1.0, '#7c8ee8');
      }

      r(-0.6, -6.0 - poof * 1.2, 1.2, 2.4 + poof * 1.0, '#7a8ce8');
      r(-0.2, -7.8 - poof * 1.5, 1.1, 1.2, '#9ba4f3');

      const eLift = -poof * 0.7;
      r(-5.4, -5.9 + eLift, 3.2, 1.6, '#7a8ce8');
      r(-5.0, -7.0 + eLift, 2.3, 1.3, '#7587e5');
      r(-4.6, -7.9 + eLift, 1.3, 1.0, '#6e80e0');
      r(-4.5, -6.0 + eLift, 1.5, 1.4, '#fae3ef');
      r(-4.3, -6.7 + eLift, 0.9, 0.8, '#ffffff');
      r(2.2, -5.9 + eLift, 3.2, 1.6, '#7a8ce8');
      r(4.4, -5.9 + eLift, 1.0, 1.6, '#6571c8');
      r(2.7, -7.0 + eLift, 2.3, 1.3, '#7587e5');
      r(4.1, -7.0 + eLift, 0.9, 1.3, '#6571c8');
      r(3.3, -7.9 + eLift, 1.3, 1.0, '#6e80e0');
      r(3.0, -6.0 + eLift, 1.4, 1.4, '#fae3ef');
      r(3.3, -6.7 + eLift, 0.8, 0.8, '#ffffff');

      for (let i = 0; i < 7; i++) {
        const gy = -4.5 + i * (7.5 / 7);
        r(-5, gy, 9, 1.14, MAIN_BANDS[i]);
        r(4, gy, 1, 1.14, SHADE_BANDS[i]);
      }

      r(-7.0 - poof * 0.4, -1.6, 1.9, 2.1, '#da9ced');
      r(5.0 + poof * 0.4, -1.6, 1.9, 2.1, '#c483c9');
      const tipLift = wt < 0.30 ? -0.4 : 0;
      r(-4.7, 3.0 + tipLift, 1.3, 2.5, '#eeaee9');
      r(-2.1, 3.0 + tipLift, 1.3, 2.5, '#eeaee9');
      r(1.1, 3.0 + tipLift, 1.3, 2.5, '#eeaee9');
      r(3.7, 3.0 + tipLift, 1.3, 2.5, '#cc88c8');

      if (wt >= 0.78 && wt < 0.98) {
        r(-3.6, -1.8, 1.7, 0.65, '#6c246e');
        r(1.5, -1.8, 1.7, 0.65, '#8a5508');
      } else {
        r(-3.9, -2.7, 2.2, 2.2, '#ffffff');
        r(-3.5, -2.3, 1.4, 1.4, '#d930c4');
        r(-3.2, -2.0, 0.7, 0.7, '#591254');
        r(1.3, -2.7, 2.2, 2.2, '#ffffff');
        r(1.7, -2.3, 1.4, 1.4, '#f5bc16');
        r(2.0, -2.0, 0.7, 0.7, '#7a4a00');
      }
      if (wt < 0.65) r(-0.45, -0.5, 0.9, 0.85, '#6b427a');
      else r(-0.4, -0.5, 0.8, 0.45, '#6b427a');
      drawHairpin(r, 4.4, -3.9, t);

      if (wt < 0.62) {
        const pop = wt < 0.14 ? easeOutCubic(wt / 0.14) : 1;
        const exY = -8.4 - pop * 1.5;
        drawPixelExclamation(r, 0.0, exY, '#e07a5f');
        if (wt < 0.42) {
          r(-2.6, exY - 2.6, 0.7, 1.4, '#eab949');
          r(2.0, exY - 2.6, 0.7, 1.4, '#eab949');
        }
      }
      ctx.restore();
      return;
    }

    if (isWakeStretch) {
      const wt = clamp(wakeElapsed, 0, WAKE_STRETCH_MS / 1000);
      let stretch = 0;
      if (wt < 0.42) stretch = easeOutCubic(wt / 0.42);
      else if (wt < 1.12) stretch = 1.0;
      else stretch = 1 - easeInOutCubic((wt - 1.12) / 0.43);

      const peakShiver = (wt >= 0.45 && wt < 1.05) ? Math.sin(wt * 36) * 0.16 : 0;
      ctx.translate(cx - stretch * p * 0.6, cy + stretch * p * 1.2);

      const tailLift = stretch * 4.2;
      r(-5.8 - stretch * 1.2, 1.0 - stretch * 1.2, 1.9, 1.5, '#cf94f0');
      r(-6.8 - stretch * 1.4, -0.4 - tailLift * 0.45, 1.6, 2.0, '#dc9ced');
      r(-6.6 - stretch * 1.1, -2.4 - tailLift * 0.85, 1.5, 2.2, '#eca9ea');
      r(-5.6 - stretch * 0.6, -3.5 - tailLift, 1.8, 1.3, '#f8ccf6');

      ctx.save();
      ctx.translate(0, peakShiver * p);
      ctx.scale(1 + stretch * 0.24, 1 - stretch * 0.16);
      ctx.rotate(stretch * 0.11);

      r(-0.7, -5.6, 1.2, 1.3, '#7a8ce8');
      r(-0.2, -6.6, 1.2, 1.1, '#8c99f0');

      const eBack = stretch * 0.45;
      r(-5.2 - eBack, -5.8, 3.2, 1.6, '#7a8ce8');
      r(-4.8 - eBack, -6.8, 2.3, 1.2, '#7587e5');
      r(-4.4 - eBack, -7.6, 1.3, 0.9, '#6e80e0');
      r(-4.3 - eBack, -5.9, 1.5, 1.4, '#fae3ef');
      r(2.0 - eBack * 0.5, -5.8, 3.2, 1.6, '#7a8ce8');
      r(4.2 - eBack * 0.5, -5.8, 1.0, 1.6, '#6571c8');
      r(2.5 - eBack * 0.5, -6.8, 2.3, 1.2, '#7587e5');
      r(2.8 - eBack * 0.5, -5.9, 1.4, 1.4, '#fae3ef');

      for (let i = 0; i < 7; i++) {
        const gy = -4.5 + i * (7.5 / 7);
        r(-5, gy, 9, 1.14, MAIN_BANDS[i]);
        r(4, gy, 1, 1.14, SHADE_BANDS[i]);
      }

      const pawReach = stretch * 3.8;
      r(4.4, 1.6, 2.0 + pawReach, 1.6, '#eeaee9');
      r(5.4 + pawReach, 1.9, 1.4, 1.3, '#fae0f8');
      r(3.6, 2.4, 1.8 + pawReach * 0.8, 1.4, '#d998ee');
      r(-4.8, 2.6, 1.4, 2.7 + stretch * 0.6, '#eeaee9');
      r(-2.4, 2.6, 1.4, 2.7 + stretch * 0.6, '#eeaee9');
      r(-4.7, 4.7 + stretch * 0.5, 1.2, 0.6, '#fae0f8');
      r(-2.3, 4.7 + stretch * 0.5, 1.2, 0.6, '#fae0f8');

      if (stretch > 0.35) {
        r(-3.8, -2.2, 0.8, 0.65, '#8a147c');
        r(-3.1, -1.6, 0.8, 0.65, '#d930c4');
        r(-3.8, -1.0, 0.8, 0.65, '#8a147c');
        r(2.5, -2.2, 0.8, 0.65, '#9e6200');
        r(1.8, -1.6, 0.8, 0.65, '#f5bc16');
        r(2.5, -1.0, 0.8, 0.65, '#9e6200');
        if (wt >= 0.45 && wt < 0.98) {
          r(-0.5, -0.7, 1.1, 1.1, '#d46b9a');
          r(-0.3, -0.5, 0.7, 0.65, '#ff9ec7');
        } else {
          r(-0.4, -0.5, 0.8, 0.45, '#6b427a');
        }
      } else {
        r(-3.6, -2.1, 1.8, 1.3, '#d930c4');
        r(-3.6, -2.1, 1.8, 0.5, '#591254');
        r(1.4, -2.1, 1.8, 1.3, '#f5bc16');
        r(1.4, -2.1, 1.8, 0.5, '#7a4a00');
        r(-0.4, -0.5, 0.8, 0.45, '#6b427a');
      }
      r(-4.5, -0.4, 1.1, 0.65, 'rgba(255, 128, 178, 0.60)');
      r(3.1, -0.4, 1.1, 0.65, 'rgba(255, 128, 178, 0.60)');
      drawHairpin(r, 4.3, -3.8, t);
      ctx.restore();

      if (stretch > 0.45) {
        const spA = clamp((stretch - 0.45) / 0.55, 0, 1);
        drawPixelSparkle(ctx, -2.2 * p, -7.8 * p - stretch * 1.4 * p, p * 0.62, '#f5bc16', spA * 0.9);
        drawPixelSparkle(ctx, 2.8 * p, -8.4 * p - stretch * 1.0 * p, p * 0.52, '#d930c4', spA * 0.85);
        drawPixelSparkle(ctx, 7.6 * p, -2.8 * p, p * 0.48, '#9de3ff', spA * 0.85);
      }
      ctx.restore();
      return;
    }

    if (isLaptop) {
      const footY = cy + 5.5 * p;
      const bodyCx = cx - p * 1.6;
      drawMatchedLaptop(bodyCx, footY, 1);

      ctx.translate(bodyCx, cy + p * 1.45);
      ctx.rotate(rot);
      ctx.scale(facing * squashX, squashY);

      const breathe = Math.sin(t * 2.4) * 0.22;
      const slowTail = Math.sin(t * 1.8) * 0.42;
      r(-7.2, 1.9, 2.2, 1.6, '#cf94f0');
      r(-8.3, 1.0 + slowTail, 1.6, 1.6, '#e8a6ec');
      r(-7.8, 0.2 + slowTail, 1.4, 1.1, '#f8ccf6');

      ctx.save();
      ctx.translate(0, breathe * p);
      ctx.rotate(0.06);

      r(-0.7, -5.0, 1.2, 1.3, '#7a8ce8');
      r(-0.2, -6.0, 1.2, 1.1, '#8c99f0');
      r(-5.3, -5.0, 3.2, 1.5, '#7a8ce8');
      r(-4.8, -6.0, 2.2, 1.2, '#7587e5');
      r(-4.3, -5.1, 1.4, 1.3, '#fae3ef');
      r(2.0, -5.0, 3.2, 1.5, '#7a8ce8');
      r(4.2, -5.0, 1.0, 1.5, '#6571c8');
      r(2.5, -6.0, 2.2, 1.2, '#7587e5');
      r(2.8, -5.1, 1.4, 1.3, '#fae3ef');

      for (let i = 0; i < 7; i++) {
        const gy = -3.6 + i * 0.96;
        r(-5.3, gy, 9.6, 1.04, MAIN_BANDS[i]);
        r(4.3, gy, 1.0, 1.04, SHADE_BANDS[i]);
      }
      r(3.6, 2.5, 2.1, 1.5, '#f2b8ef');
      r(4.4, 2.9, 1.2, 1.0, '#fae0f8');
      r(-4.4, 2.6, 2.0, 1.4, '#eeaee9');

      r(-3.6, -1.0, 2.0, 0.65, '#6c246e');
      r(-3.2, -0.6, 1.2, 0.35, '#d930c4');
      r(1.5, -1.5, 1.9, 1.25, '#f5bc16');
      r(1.5, -1.6, 1.9, 0.55, '#6e4710');
      r(2.1, -0.85, 0.7, 0.55, '#fff3a8');

      r(-4.5, 0.2, 1.0, 0.6, 'rgba(255, 128, 178, 0.52)');
      r(3.3, 0.2, 1.0, 0.6, 'rgba(255, 128, 178, 0.52)');
      r(-0.3, 0.2, 0.8, 0.45, '#6b427a');
      drawHairpin(r, 4.3, -2.9, t);
      ctx.restore();

      const zBob = (t * 0.85) % 1;
      ctx.fillStyle = `rgba(154, 140, 242, ${(Math.sin(zBob * Math.PI) * 0.9).toFixed(2)})`;
      ctx.font = `700 ${Math.max(8, Math.round(p * 2.5))}px ui-monospace, monospace`;
      ctx.fillText('z', Math.round(-4.2 * p), Math.round((-6.6 - zBob * 2.2) * p));

      ctx.restore();
      return;
    }

    if (isSleep) {
      // Square-pixel curled-up sleeping cat poses (A / B / C randomly picked per nap),
      // 100% preserving exact original 3-tier ears, ahoge, and Gemini 4-point star hairpin!
      const railY = cy + 5.5 * p;
      const breath = Math.sin(t * 2.1);
      const earTwitch = earTwitchOverride !== null
        ? earTwitchOverride
        : ((t % 5.4) > 5.15 ? 0.45 : 0);
      const sv = sleepVariant === 'B' || sleepVariant === 'C' ? sleepVariant : 'A';

      const drawSleepEarsAndAhoge = (ox, oy, earSpread) => {
        const ahogeSway = Math.sin(t * 2.2) * 0.2;
        r(ox - 0.7 + ahogeSway * 0.5, oy - 5.7, 1.2, 1.4, '#7a8ce8');
        r(ox - 0.3 + ahogeSway, oy - 6.8, 1.2, 1.3, '#8896ee');
        r(ox + 0.5 + ahogeSway * 1.2, oy - 7.3, 1.1, 0.9, '#9ba4f3');

        r(ox - 5.2 - earSpread, oy - 5.9 + earTwitch, 3.2, 1.6, '#7a8ce8');
        r(ox - 4.8 - earSpread, oy - 6.9 + earTwitch, 2.3, 1.2, '#7587e5');
        r(ox - 4.4 - earSpread, oy - 7.7 + earTwitch, 1.3, 0.9, '#6e80e0');
        r(ox - 4.3 - earSpread, oy - 6.0 + earTwitch, 1.5, 1.4, '#fae3ef');
        r(ox - 4.1 - earSpread, oy - 6.6 + earTwitch, 0.9, 0.8, '#ffffff');

        r(ox + 2.0 + earSpread, oy - 5.9, 3.2, 1.6, '#7a8ce8');
        r(ox + 4.2 + earSpread, oy - 5.9, 1.0, 1.6, '#6571c8');
        r(ox + 2.5 + earSpread, oy - 6.9, 2.3, 1.2, '#7587e5');
        r(ox + 3.9 + earSpread, oy - 6.9, 0.9, 1.2, '#6571c8');
        r(ox + 3.1 + earSpread, oy - 7.7, 1.3, 0.9, '#6e80e0');
        r(ox + 2.8 + earSpread, oy - 6.0, 1.4, 1.4, '#fae3ef');
        r(ox + 3.1 + earSpread, oy - 6.6, 0.8, 0.8, '#ffffff');
      };

      ctx.save();
      ctx.translate(cx, railY);
      ctx.rotate(rot);

      if (sv === 'A') {
        // Variant A: Faithful boxy square cat lying flat on the rail + front-wrapped stepped pixel tail
        ctx.scale(facing * squashX * (1 + breath * 0.025), squashY * (1 - breath * 0.038));
        const oy = -1.7;
        drawSleepEarsAndAhoge(0, oy, 0);
        for (let i = 0; i < 7; i++) {
          const gy = (oy - 4.5) + i * (6.2 / 7);
          r(-5.5, gy, 10.0, 0.98, MAIN_BANDS[i]);
          r(4.5, gy, 1.0, 0.98, SHADE_BANDS[i]);
        }
        r(-6.8, -1.5, 1.4, 1.5, '#da9ced');
        r(5.4, -1.5, 1.4, 1.5, '#c483c9');
        r(-3.6, oy - 1.5, 1.8, 0.6, '#48356b');
        r(1.4, oy - 1.5, 1.8, 0.6, '#48356b');
        r(-4.5, oy - 0.5, 1.0, 0.6, 'rgba(255, 128, 178, 0.54)');
        r(3.1, oy - 0.5, 1.0, 0.6, 'rgba(255, 128, 178, 0.54)');
        r(-0.5, oy - 0.5, 0.8, 0.45, '#6b427a');
        drawHairpin(r, 4.6, oy - 3.8, t);
        const tipBob = Math.sin(t * 2.1 + 0.6) * 0.22;
        r(-7.4, -2.5, 1.8, 2.2, '#be84ea');
        r(-6.2, -1.5, 2.8, 1.5, '#cf94f0');
        r(-3.5, -1.5, 3.6, 1.5, '#df9eed');
        r(0.0, -1.5, 3.2, 1.5, '#f0b2ee');
        r(3.0, -1.7 + tipBob, 2.0, 1.5, '#f9d2f7');
        r(4.6, -2.1 + tipBob, 1.1, 1.0, '#ffffff');
        r(-5.8, -1.8, 8.8, 0.35, 'rgba(92, 60, 132, 0.38)');
      } else if (sv === 'B') {
        // Variant B: Curled boxy ball (arched square back on left + boxy head resting on paw + wrapped tail)
        ctx.scale(facing * squashX * (1 + breath * 0.028), squashY * (1 - breath * 0.04));
        const ox = 1.6;
        const oy = -1.6;
        for (let i = 0; i < 7; i++) {
          const gy = -5.6 + i * (5.6 / 7);
          const inset = i === 0 ? 1.0 : 0;
          r(-7.8 + inset, gy, 8.4 - inset, 0.92, MAIN_BANDS[i]);
        }
        r(-3.5, -5.0, 0.45, 3.4, 'rgba(102, 72, 148, 0.28)');
        drawSleepEarsAndAhoge(ox, oy, 0);
        for (let i = 0; i < 7; i++) {
          const gy = (oy - 4.5) + i * (6.1 / 7);
          r(ox - 5.0, gy, 9.0, 0.96, MAIN_BANDS[i]);
          r(ox + 4.0, gy, 1.0, 0.96, SHADE_BANDS[i]);
        }
        r(ox - 2.4, -1.4, 2.2, 1.1, '#fae0f8');
        r(ox - 3.6, oy - 1.5, 1.8, 0.6, '#48356b');
        r(ox + 1.4, oy - 1.5, 1.8, 0.6, '#48356b');
        r(ox - 4.4, oy - 0.5, 1.0, 0.6, 'rgba(255, 128, 178, 0.54)');
        r(ox + 3.1, oy - 0.5, 1.0, 0.6, 'rgba(255, 128, 178, 0.54)');
        r(ox - 0.5, oy - 0.5, 0.8, 0.45, '#6b427a');
        drawHairpin(r, ox + 4.3, oy - 3.8, t);
        const wag = Math.sin(t * 2.1 + 0.8) * 0.26;
        r(-8.6, -2.7, 1.8, 2.4, '#b87ee8');
        r(-7.2, -1.4, 3.6, 1.4, '#cf94f0');
        r(-3.8, -1.4, 4.2, 1.4, '#df9eed');
        r(0.2, -1.4, 3.6, 1.4, '#f0b2ee');
        r(3.6, -1.7 + wag * 0.6, 2.2, 1.4, '#f9d2f7');
        r(5.3, -2.2 + wag, 1.2, 1.1, '#ffffff');
        r(-6.8, -1.75, 10.4, 0.35, 'rgba(92, 60, 132, 0.38)');
      } else {
        // Variant C: Compact wide square cat toast/loaf + plush front-wrapped square tail
        ctx.scale(facing * squashX * (1 + breath * 0.04), squashY * (1 - breath * 0.052));
        const oy = -1.2;
        drawSleepEarsAndAhoge(0, oy, 0.35);
        for (let i = 0; i < 7; i++) {
          const gy = (oy - 4.5) + i * (5.7 / 7);
          const pad = i === 0 ? 0.6 : 0;
          r(-6.2 + pad, gy, 11.4 - pad * 2, 0.90, MAIN_BANDS[i]);
          r(5.2 - pad, gy, 1.0, 0.90, SHADE_BANDS[i]);
        }
        r(-3.6, oy - 1.6, 1.8, 0.6, '#48356b');
        r(1.4, oy - 1.6, 1.8, 0.6, '#48356b');
        r(-4.6, oy - 0.6, 1.0, 0.6, 'rgba(255, 128, 178, 0.56)');
        r(3.2, oy - 0.6, 1.0, 0.6, 'rgba(255, 128, 178, 0.56)');
        r(-0.5, oy - 0.6, 0.8, 0.45, '#6b427a');
        drawHairpin(r, 4.9, oy - 3.8, t);
        const bob = Math.sin(t * 2.1) * 0.2;
        r(-7.4, -2.5, 1.8, 2.2, '#be84ea');
        r(-6.0, -1.6, 3.6, 1.6, '#cf94f0');
        r(-2.6, -1.6, 4.2, 1.6, '#df9eed');
        r(1.4, -1.6, 3.6, 1.6, '#f0b2ee');
        r(4.6, -2.0 + bob, 2.0, 1.6, '#f9d2f7');
        r(6.0, -2.6 + bob, 1.2, 1.2, '#ffffff');
        r(-5.8, -1.9, 10.6, 0.35, 'rgba(92, 60, 132, 0.38)');
      }

      ctx.restore();

      const zBob = Math.sin(t * 2.4) * p * 0.48;
      ctx.fillStyle = '#9a8cf2';
      ctx.font = `700 ${Math.max(8, Math.round(p * 2.5))}px ui-monospace, monospace`;
      ctx.fillText('z', Math.round(cx - 4.6 * p), Math.round(railY - 9.0 * p + zBob));
      ctx.fillStyle = '#d98ee8';
      ctx.font = `700 ${Math.max(10, Math.round(p * 3.1))}px ui-monospace, monospace`;
      ctx.fillText('Z', Math.round(cx - 6.8 * p), Math.round(railY - 11.4 * p - zBob));

      ctx.restore();
      return;
    }

    let dy = 0;
    let sx = squashX, sy = squashY;
    let extraRot = 0;

    if (isHappy) dy = -Math.abs(Math.sin(t * 7.8 + 0.3)) * p * 1.65;
    else if (isSleep) dy = p * 0.65 + Math.sin(t * 2.2) * p * 0.16;
    else if (isDrag) { sx *= 0.93; sy *= 1.08; }
    else if (isHop) {
      const hop = Math.abs(Math.sin(hopPhase));
      dy = -hop * p * 3.4;
      sx *= 1 - hop * 0.10 + (hop < 0.15 ? 0.15 : 0);
      sy *= 1 + hop * 0.12 - (hop < 0.15 ? 0.12 : 0);
      extraRot = (Math.cos(hopPhase) > 0 ? -0.06 : 0.06) * hop;
    }

    ctx.translate(cx, cy + dy);
    ctx.rotate(rot + extraRot);
    ctx.scale(facing * sx, sy);

    if (tailShow > 0.05) {
      if (isDrag) {
        const sway = Math.sin(t * 3.6) * 0.55;
        r(-6.2, 1.5, 1.5, 1.6, '#cf94f0');
        r(-6.8 + sway * 0.4, 2.8, 1.4, 1.6, '#df9eed');
        r(-6.6 + sway, 4.1, 1.3, 1.4, '#f4c0f0');
      } else {
        const tailWag = isSleep ? 0 : Math.sin(t * (isHappy ? 12 : 4.2)) * 1.05;
        const tx = (1 - tailShow) * 2.8;
        r(-6.8 + tx, 1.2, 1.8, 1.4, '#cf94f0');
        if (tailShow > 0.35) r(-8.0 + tx, 0.2 + tailWag * 0.4, 1.5, 1.5, '#df9eed');
        if (tailShow > 0.65) r(-8.6 + tx, -1.2 + tailWag * 0.85, 1.5, 1.5, '#f0b2ee');
        if (tailShow > 0.85) r(-8.0 + tx, -2.1 + tailWag, 1.3, 1.1, '#f9d2f7');
      }
    }

    const ahogeSway = Math.sin(t * 3.6) * 0.35;
    r(-0.7 + ahogeSway * 0.5, -5.7, 1.2, 1.4, '#7a8ce8');
    r(-0.3 + ahogeSway, -6.8, 1.2, 1.3, '#8896ee');
    r(0.5 + ahogeSway * 1.2, -7.3, 1.1, 0.9, '#9ba4f3');

    const earTwitch = earTwitchOverride !== null
      ? earTwitchOverride
      : ((!isSleep && !isDrag && (t % 5.2) > 4.98) ? 0.5 : 0);
    r(-5.2, -5.9 + earTwitch, 3.2, 1.6, '#7a8ce8');
    r(-4.8, -6.9 + earTwitch, 2.3, 1.2, '#7587e5');
    r(-4.4, -7.7 + earTwitch, 1.3, 0.9, '#6e80e0');
    r(-4.3, -6.0 + earTwitch, 1.5, 1.4, '#fae3ef');
    r(-4.1, -6.6 + earTwitch, 0.9, 0.8, '#ffffff');

    r(2.0, -5.9, 3.2, 1.6, '#7a8ce8');
    r(4.2, -5.9, 1.0, 1.6, '#6571c8');
    r(2.5, -6.9, 2.3, 1.2, '#7587e5');
    r(3.9, -6.9, 0.9, 1.2, '#6571c8');
    r(3.1, -7.7, 1.3, 0.9, '#6e80e0');
    r(2.8, -6.0, 1.4, 1.4, '#fae3ef');
    r(3.1, -6.6, 0.8, 0.8, '#ffffff');

    for (let i = 0; i < 7; i++) {
      const gy = -4.5 + i * (7.5 / 7);
      r(-5, gy, 9, 1.14, MAIN_BANDS[i]);
      r(4, gy, 1, 1.14, SHADE_BANDS[i]);
    }

    const armMode = armsOverride || (isHappy ? 'up' : isDrag ? 'drag' : isWave ? 'wave' : 'idle');
    if (armMode === 'up') {
      r(-6.8, -4.1, 1.9, 2.5, '#c892f1');
      r(-6.8, -1.9, 1.9, 1.2, '#e8a6ec');
      r(5.0, -4.1, 1.9, 2.5, '#b678cc');
      r(5.0, -1.9, 1.9, 1.2, '#d58fd0');
    } else if (armMode === 'drag') {
      const sway = Math.sin(t * 4.2) * 0.28;
      r(-6.4, 0.3 + sway * 0.4, 1.5, 2.7, '#da9ced');
      r(-6.3, 2.6 + sway * 0.4, 1.3, 0.9, '#f7d2f6');
      r(5.0, 0.3 - sway * 0.4, 1.5, 2.7, '#c483c9');
      r(5.1, 2.6 - sway * 0.4, 1.3, 0.9, '#e9b7e8');
    } else if (armMode === 'wave') {
      const w = Math.sin(t * 12) * 0.85;
      r(-6.6, -0.3, 1.7, 2.2, '#da9ced');
      r(5.0, -3.9 + w, 2.0, 2.5, '#c78ad1');
      r(5.2, -4.1 + w, 1.5, 0.7, '#fae0f8');
    } else if (armMode === 'grip') {
      r(-5.8, 0.2, 1.3, 2.0, '#da9ced');
      r(4.5, 0.2, 1.3, 2.0, '#c483c9');
    } else {
      r(-6.6, -0.3, 1.7, 2.2, '#da9ced');
      r(5.0, -0.3, 1.7, 2.2, '#c483c9');
    }

    if (isDrag) {
      const sway = Math.sin(t * 4.8) * 0.25;
      r(-4.4, 3.0 + sway, 1.3, 2.2, '#eeaee9');
      r(-1.9, 3.0 - sway, 1.3, 2.7, '#eeaee9');
      r(1.0, 3.0 + sway, 1.3, 2.7, '#eeaee9');
      r(3.6, 3.0 - sway, 1.3, 2.2, '#cc88c8');
    } else if (isHop) {
      const tuck = Math.abs(Math.sin(hopPhase)) > 0.35 ? -0.6 : 0;
      r(-4.4, 3.0 + tuck, 1.4, 2.5, '#eeaee9');
      r(-1.9, 3.0 + tuck, 1.4, 2.5, '#eeaee9');
      r(1.0, 3.0 + tuck, 1.4, 2.5, '#eeaee9');
      r(3.5, 3.0 + tuck, 1.4, 2.5, '#cc88c8');
    } else {
      const pawH = isSleep ? 1.5 : 2.5;
      r(-4.4, 3.0, 1.4, pawH, '#eeaee9');
      r(-1.9, 3.0, 1.4, pawH, '#eeaee9');
      r(1.0, 3.0, 1.4, pawH, '#eeaee9');
      r(3.5, 3.0, 1.4, pawH, '#cc88c8');
      if (!isSleep) {
        r(-4.3, 4.9, 1.2, 0.6, '#fae0f8');
        r(-1.8, 4.9, 1.2, 0.6, '#fae0f8');
        r(1.1, 4.9, 1.2, 0.6, '#fae0f8');
      }
    }

    const blink = forceBlink || ((mood === 'idle' || isDrag) && (t % 3.9) > 3.76);
    if (isHappy || happyEyesOverride) {
      r(-3.5, -2.1, 1.6, 0.65, '#8a147c');
      r(-4.1, -1.5, 0.7, 0.65, '#d930c4');
      r(-2.0, -1.5, 0.7, 0.65, '#d930c4');
      r(1.5, -2.1, 1.6, 0.65, '#9e6200');
      r(0.9, -1.5, 0.7, 0.65, '#f5bc16');
      r(3.0, -1.5, 0.7, 0.65, '#f5bc16');
    } else if (isSleep || blink) {
      r(-3.6 + eyeLookX, -1.4, 1.8, 0.6, '#48356b');
      r(1.4 + eyeLookX, -1.4, 1.8, 0.6, '#48356b');
    } else if (isDrag) {
      r(-3.5, -2.3, 1.6, 1.7, '#d930c4');
      r(-3.5, -2.3, 1.6, 0.55, '#591254');
      r(-3.2, -1.5, 0.65, 0.65, '#ff9af5');
      r(1.5, -2.3, 1.6, 1.7, '#f5bc16');
      r(1.5, -2.3, 1.6, 0.55, '#7a4a00');
      r(1.8, -1.5, 0.65, 0.65, '#fff3a8');
    } else {
      const lx = eyeLookX || (isHop ? 0.45 : 0);
      r(-3.6 + lx, -2.3, 1.8, 1.6, '#d930c4');
      r(-3.6 + lx, -2.3, 1.8, 0.5, '#591254');
      r(-3.3 + lx, -1.6, 0.7, 0.7, '#ff9af5');
      r(1.4 + lx, -2.3, 1.8, 1.6, '#f5bc16');
      r(1.4 + lx, -2.3, 1.8, 0.5, '#7a4a00');
      r(1.7 + lx, -1.6, 0.7, 0.7, '#fff3a8');
    }

    r(-4.5, -0.5, 1.0, 0.6, 'rgba(255, 128, 178, 0.52)');
    r(3.1, -0.5, 1.0, 0.6, 'rgba(255, 128, 178, 0.52)');
    r(-0.5, -0.5, 0.8, 0.45, '#6b427a');
    drawHairpin(r, 4.3, -3.8, t);

    if (isHappy) {
      const sp = 0.5 + 0.5 * Math.sin(t * 9);
      drawPixelSparkle(ctx, -7.2 * p, -6.2 * p, p * 0.65, '#f5bc16', sp);
      drawPixelSparkle(ctx, 7.6 * p, -6.6 * p, p * 0.65, '#d930c4', 1 - sp * 0.45);
    } else if (isSleep) {
      const bob = Math.sin(t * 2.5) * p * 0.55;
      ctx.fillStyle = '#9a8cf2';
      ctx.font = `700 ${Math.max(8, Math.round(p * 2.6))}px ui-monospace, monospace`;
      ctx.fillText('z', Math.round(-2.6 * p), Math.round((-7.0 * p) + bob));
      ctx.fillStyle = '#d98ee8';
      ctx.font = `700 ${Math.max(10, Math.round(p * 3.2))}px ui-monospace, monospace`;
      ctx.fillText('Z', Math.round(-4.8 * p), Math.round((-9.4 * p) - bob));
    }

    ctx.restore();
  }

  // ── Shared Free-Drag + Gravity Drop + Return-Home Physics ─────────────────
  function createFreeDragPhysics(opts) {
    const { win, doc, el, runStyle, dustColor, onLiftStart, onLanded, onReturned, onTick } = opts;

    const st = {
      phase: 'perched',
      dx: 0, dy: 0, vx: 0, vy: 0, rot: 0, facing: 1,
      squashX: 1, squashY: 1, runPhase: 0, dazedUntil: 0,
      startClientX: 0, startClientY: 0, homeClientX: 0, homeClientY: 0,
      dropFloorDy: 0, vw: 1200, vh: 800, rafId: 0, lastTs: 0, disposed: false,
    };

    function applyTransform() {
      if (!el || !el.style) return;
      if (st.phase === 'perched' && Math.abs(st.dx) < 0.2 && Math.abs(st.dy) < 0.2) {
        el.style.transform = '';
        el.removeAttribute('data-ag-wc-freedrag');
        el.removeAttribute('data-dragging');
        el.removeAttribute('data-returning');
        return;
      }
      if (runStyle === 'dash') {
        let extraDy = 0, sx = st.squashX, sy = st.squashY, tilt = st.rot;
        if (st.phase === 'returning') {
          extraDy = 2.5 - Math.abs(Math.sin(st.runPhase * 1.4)) * 2.2;
          sx *= 1.16; sy *= 0.85; tilt = st.facing * 0.08;
        }
        el.style.transform = `translate3d(${st.dx.toFixed(1)}px, ${(st.dy + extraDy).toFixed(1)}px, 0) rotate(${tilt.toFixed(3)}rad) scale(${(st.facing * sx).toFixed(3)}, ${sy.toFixed(3)})`;
      } else {
        el.style.transform = `translate3d(${st.dx.toFixed(1)}px, ${st.dy.toFixed(1)}px, 0)`;
      }
    }

    function stopLoop() {
      if (st.rafId && win && typeof win.cancelAnimationFrame === 'function') {
        try { win.cancelAnimationFrame(st.rafId); } catch {}
      }
      st.rafId = 0;
    }

    function finishHome() {
      stopLoop();
      st.phase = 'perched';
      st.dx = 0; st.dy = 0; st.vx = 0; st.vy = 0; st.rot = 0; st.facing = 1;
      st.squashX = 1; st.squashY = 1;
      applyTransform();
      if (onTick) onTick(st);
      if (onReturned) onReturned(st);
    }

    function tick(now) {
      if (st.disposed) { stopLoop(); return; }
      const dt = st.lastTs ? Math.min((now - st.lastTs) / 1000, 0.05) : 0.016;
      st.lastTs = now;
      st.squashX += (1 - st.squashX) * Math.min(1, dt * 12);
      st.squashY += (1 - st.squashY) * Math.min(1, dt * 12);

      if (st.phase === 'dragging') {
        st.rot += (clamp(-st.vx * 0.00042, -0.24, 0.24) - st.rot) * Math.min(1, dt * 14);
        st.vx *= 0.80;
        applyTransform();
        if (onTick) onTick(st);
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }

      if (st.phase === 'falling') {
        st.rot += (0 - st.rot) * Math.min(1, dt * 8);
        st.vy += GRAVITY * dt;
        st.dx += st.vx * dt;
        st.dy += st.vy * dt;
        st.vx *= 0.96;
        st.dx = clamp(st.dx, 24 - st.homeClientX, st.vw - 24 - st.homeClientX);

        if (st.dy >= st.dropFloorDy) {
          st.dy = st.dropFloorDy;
          st.vy = 0; st.vx = 0;
          st.squashX = 1.22; st.squashY = 0.78;
          spawnDomDust(doc, win, st.homeClientX + st.dx, st.homeClientY + st.dy + 16, dustColor, 7);
          if (onLanded) onLanded(st);
          if (Math.hypot(st.dx, st.dy) < 10) { finishHome(); return; }
          st.phase = 'dazed';
          st.dazedUntil = now + 200;
        }
        applyTransform();
        if (onTick) onTick(st);
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }

      if (st.phase === 'dazed') {
        st.rot *= 0.85;
        if (now >= st.dazedUntil) {
          st.phase = 'returning';
          if (el.getAttribute('data-returning') !== '1') el.setAttribute('data-returning', '1');
        }
        applyTransform();
        if (onTick) onTick(st);
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }

      if (st.phase === 'returning') {
        const dist = Math.hypot(st.dx, st.dy);
        const isDash = runStyle === 'dash';
        const isSwim = runStyle === 'swim';
        const speed = isDash ? 250 : isSwim ? 240 : 175;
        st.runPhase += dt * (isDash ? 22 : isSwim ? 18 : 11);
        st.facing = -st.dx >= -1 ? 1 : -1;
        st.rot = 0;
        if (Math.random() < dt * (isDash ? 18 : isSwim ? 16 : 9)) {
          spawnDomDust(doc, win, st.homeClientX + st.dx - st.facing * 8, st.homeClientY + st.dy + 16, dustColor, 1);
        }
        if (dist <= speed * dt + 2.5) { finishHome(); return; }
        st.dx += (-st.dx / dist) * speed * dt;
        st.dy += (-st.dy / dist) * speed * dt;
        applyTransform();
        if (onTick) onTick(st);
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }
      stopLoop();
    }

    function beginDrag(clientX, clientY) {
      if (st.disposed) return;
      st.vw = win.innerWidth || 1200;
      st.vh = win.innerHeight || 800;
      const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
      if (rect && rect.width > 0) {
        st.homeClientX = rect.left + rect.width * 0.5 - st.dx;
        st.homeClientY = rect.top + rect.height * 0.5 - st.dy;
      }
      st.startClientX = clientX - st.dx;
      st.startClientY = clientY - st.dy;
      st.phase = 'dragging';
      st.vx = 0; st.vy = 0; st.lastTs = 0;
      if (runStyle === 'dash') el.setAttribute('data-ag-wc-freedrag', '1');
      el.setAttribute('data-dragging', '1');
      el.removeAttribute('data-returning');
      if (onLiftStart) onLiftStart(st);
      if (!st.rafId && win && typeof win.requestAnimationFrame === 'function') {
        st.rafId = win.requestAnimationFrame(tick);
      }
    }

    function moveDrag(clientX, clientY) {
      if (st.phase !== 'dragging') return;
      const nextDx = clamp(clientX - st.startClientX, 24 - st.homeClientX, st.vw - 24 - st.homeClientX);
      const nextDy = clamp(clientY - st.startClientY, 24 - st.homeClientY, st.vh - 20 - st.homeClientY);
      st.vx = (nextDx - st.dx) * 45;
      st.dx = nextDx; st.dy = nextDy;
      applyTransform();
    }

    function releaseDrag() {
      if (st.phase !== 'dragging') return;
      el.removeAttribute('data-dragging');
      if (Math.hypot(st.dx, st.dy) < 8) { finishHome(); return; }
      st.vw = win.innerWidth || 1200;
      st.vh = win.innerHeight || 800;
      st.dropFloorDy = st.dy <= 14 ? 0 : Math.max(0, st.vh - 26 - st.homeClientY);
      st.phase = 'falling';
      st.vx = clamp(st.vx * 0.12, -130, 130);
      st.vy = -25;
      st.lastTs = 0;
      el.setAttribute('data-returning', '1');
      if (!st.rafId && win && typeof win.requestAnimationFrame === 'function') {
        st.rafId = win.requestAnimationFrame(tick);
      }
    }

    return {
      state: st,
      beginDrag,
      moveDrag,
      releaseDrag,
      resetImmediate: finishHome,
      cancel() { st.disposed = true; finishHome(); },
    };
  }

  // ── Non-destructive Free-Drag Hook for Native Claude Studio Clawd (.ag-cs-crab) ──
  // Does NOT overwrite Clawd's native sprites or click handlers; adds viewport drag,
  // gravity drop, and low aerodynamic dash back home when `enableDrag` is on.
  function attachClawdFreeDrag(opts) {
    const { win, doc, crabEl, hitEl, isDragEnabled, onContextMenu } = opts;
    if (!crabEl || !hitEl) return null;
    ensureStyles(doc);

    let press = null;
    const physics = createFreeDragPhysics({
      win, doc, el: crabEl, runStyle: 'dash', dustColor: '#d97757',
    });

    const enterLift = (clientX, clientY) => {
      if (!press || press.lifted || !isDragEnabled()) return;
      if (press.timer) { clearTimeout(press.timer); press.timer = 0; }
      press.lifted = true;
      physics.beginDrag(clientX, clientY);
    };

    const onDown = (ev) => {
      if (ev.button !== 0 || !isDragEnabled()) return;
      press = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, lifted: false, timer: 0 };
      press.timer = setTimeout(() => {
        if (press && press.id === ev.pointerId && !press.lifted) {
          enterLift(press.x, press.y);
        }
      }, HOLD_DRAG_MS);
    };

    const onMove = (ev) => {
      if (!press || ev.pointerId !== press.id) return;
      if (!isDragEnabled() || (typeof ev.buttons === 'number' && (ev.buttons & 1) === 0)) {
        finish(ev, false);
        return;
      }
      if (!press.lifted && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) >= 4) {
        enterLift(ev.clientX, ev.clientY);
      }
      if (press.lifted) physics.moveDrag(ev.clientX, ev.clientY);
    };

    const finish = (ev, allowDrop) => {
      if (!press || ev.pointerId !== press.id) return;
      const lifted = press.lifted;
      if (press.timer) { clearTimeout(press.timer); press.timer = 0; }
      press = null;
      if (lifted) {
        if (allowDrop && isDragEnabled() && Math.hypot(physics.state.dx, physics.state.dy) >= 8) {
          physics.releaseDrag();
        } else {
          physics.resetImmediate();
        }
      }
    };

    const onUp = (ev) => finish(ev, true);
    const onCancel = (ev) => finish(ev, false);
    const onCtx = (ev) => {
      if (onContextMenu) {
        ev.preventDefault();
        ev.stopPropagation();
        onContextMenu(ev.clientX, ev.clientY);
      }
    };

    hitEl.addEventListener('pointerdown', onDown);
    hitEl.addEventListener('pointermove', onMove);
    hitEl.addEventListener('pointerup', onUp);
    hitEl.addEventListener('pointercancel', onCancel);
    hitEl.addEventListener('lostpointercapture', onCancel);
    hitEl.addEventListener('contextmenu', onCtx);

    return {
      crabEl,
      hitEl,
      physics,
      clearPress() {
        if (press && press.timer) clearTimeout(press.timer);
        press = null;
        physics.resetImmediate();
      },
      destroy() {
        if (press && press.timer) clearTimeout(press.timer);
        press = null;
        try { hitEl.removeEventListener('pointerdown', onDown); } catch {}
        try { hitEl.removeEventListener('pointermove', onMove); } catch {}
        try { hitEl.removeEventListener('pointerup', onUp); } catch {}
        try { hitEl.removeEventListener('pointercancel', onCancel); } catch {}
        try { hitEl.removeEventListener('lostpointercapture', onCancel); } catch {}
        try { hitEl.removeEventListener('contextmenu', onCtx); } catch {}
        physics.cancel();
      },
    };
  }

  function createGeminiCatInstance(opts) {
    const win = (opts && opts.window) || (typeof window !== 'undefined' ? window : null);
    const doc = (opts && opts.document) || (typeof document !== 'undefined' ? document : null);
    const isDragEnabled = typeof opts?.isDragEnabled === 'function' ? opts.isDragEnabled : () => true;
    const onContextMenu = typeof opts?.onContextMenu === 'function' ? opts.onContextMenu : null;
    if (!win || !doc || !doc.documentElement) return null;

    ensureStyles(doc);

    const root = doc.createElement('span');
    root.className = CAT_CLASS;
    root.setAttribute('aria-hidden', 'true');
    root.setAttribute('data-ag-no-i18n', '');
    root.setAttribute('data-drag-enabled', isDragEnabled() ? '1' : '0');

    const canvas = doc.createElement('canvas');
    canvas.className = `${CAT_CLASS}-canvas`;
    root.appendChild(canvas);

    const hit = doc.createElement('span');
    hit.className = `${CAT_CLASS}-hit`;
    root.appendChild(hit);

    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    const W = 122;
    const H = 88;
    const DPR = Math.min((win.devicePixelRatio || 1), 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);

    let disposed = false;
    let rafId = 0;
    let quietSince = Date.now();
    let nextExtraAt = Date.now() + 14000 + Math.random() * 14000;
    let extra = null;
    let reaction = null;
    let wakeAnim = null;
    let currentMood = 'idle';
    const SLEEP_VARIANTS = ['A', 'B', 'C'];
    let sleepVariant = SLEEP_VARIANTS[Math.floor(Math.random() * SLEEP_VARIANTS.length)];
    let wasSleeping = false;
    let clicks = [];
    let press = null;
    let activeInfoState = { isRunning: false, wasRunning: false };
    let cachedLaptopInk = '#70696b';
    let lastInkSyncMs = 0;
    let lastDrawTs = 0;

    function triggerWake(fromMood, nowMs) {
      if (fromMood === 'sleeping') {
        wakeAnim = { mood: 'wake-stretch', startAt: nowMs, until: nowMs + WAKE_STRETCH_MS };
        extra = null;
        return true;
      }
      if (fromMood === 'laptop') {
        wakeAnim = { mood: 'wake-poof', startAt: nowMs, until: nowMs + WAKE_POOF_MS };
        extra = null;
        nextExtraAt = nowMs + EXTRA_MIN_MS + Math.random() * EXTRA_SPAN_MS;
        return true;
      }
      return false;
    }

    const physics = createFreeDragPhysics({
      win, doc, el: root, runStyle: 'hop', dustColor: '#de9eed',
      onLiftStart() { reaction = null; extra = null; wakeAnim = null; },
      onReturned() { quietSince = Date.now(); },
    });

    function clearPressTimer() {
      if (press && press.timer) { clearTimeout(press.timer); press.timer = 0; }
    }

    function enterLift(clientX, clientY) {
      if (!press || press.lifted || !isDragEnabled()) return;
      clearPressTimer();
      press.lifted = true;
      clicks = [];
      physics.beginDrag(clientX, clientY);
    }

    const onPointerDown = (ev) => {
      if (ev.button !== 0 || disposed) return;
      const now = Date.now();
      press = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, lifted: false, timer: 0, wokeFrom: currentMood };
      quietSince = now;
      try { if (typeof hit.setPointerCapture === 'function') hit.setPointerCapture(ev.pointerId); } catch {}
      if (isDragEnabled()) {
        press.timer = setTimeout(() => {
          if (press && press.id === ev.pointerId && !press.lifted) enterLift(press.x, press.y);
        }, HOLD_DRAG_MS);
      }
    };

    const onPointerMove = (ev) => {
      if (!press || ev.pointerId !== press.id || disposed) return;
      if (typeof ev.buttons === 'number' && (ev.buttons & 1) === 0) { endPress(ev, false); return; }
      if (!press.lifted && isDragEnabled() && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) >= MOVE_DRAG_PX) {
        enterLift(ev.clientX, ev.clientY);
      }
      if (press.lifted) {
        if (!isDragEnabled()) { endPress(ev, false); return; }
        physics.moveDrag(ev.clientX, ev.clientY);
      }
    };

    const endPress = (ev, allowClick) => {
      if (!press || ev.pointerId !== press.id) return;
      const lifted = press.lifted;
      const wokeFrom = press.wokeFrom;
      clearPressTimer();
      press = null;
      try { if (typeof hit.releasePointerCapture === 'function') hit.releasePointerCapture(ev.pointerId); } catch {}

      if (lifted) {
        if (allowClick && isDragEnabled()) physics.releaseDrag();
        else physics.resetImmediate();
        return;
      }
      if (!allowClick) return;

      const now = Date.now();
      quietSince = now;
      if (triggerWake(wokeFrom, now)) { clicks = []; return; }

      clicks = clicks.filter((ts) => now - ts < 650);
      clicks.push(now);
      if (clicks.length >= 3) {
        clicks = [];
        wakeAnim = null;
        reaction = { mood: 'happy', until: now + 2400 };
      } else {
        wakeAnim = null;
        reaction = { mood: 'wave', until: now + 1350 };
      }
    };

    hit.addEventListener('pointerdown', onPointerDown);
    hit.addEventListener('pointermove', onPointerMove);
    hit.addEventListener('pointerup', (ev) => endPress(ev, true));
    hit.addEventListener('pointercancel', (ev) => endPress(ev, false));
    hit.addEventListener('lostpointercapture', (ev) => endPress(ev, false));
    hit.addEventListener('click', (ev) => ev.stopPropagation());
    hit.addEventListener('contextmenu', (ev) => {
      if (onContextMenu) {
        ev.preventDefault();
        ev.stopPropagation();
        onContextMenu(ev.clientX, ev.clientY);
      }
    });

    function resolveMood(nowMs) {
      const ph = physics.state.phase;
      if (ph === 'dragging' || ph === 'falling') return 'drag';
      if (ph === 'returning') return 'hop';
      if (wakeAnim && nowMs < wakeAnim.until) return wakeAnim.mood;
      wakeAnim = null;
      if (reaction && nowMs < reaction.until) return reaction.mood;
      reaction = null;

      if (activeInfoState.isRunning && !extra && nowMs >= nextExtraAt - 10000) {
        extra = { mood: 'laptop', until: nowMs + 8500 };
      }
      if (extra && nowMs < extra.until) return extra.mood;
      if (extra) {
        const prevExtra = extra.mood;
        extra = null;
        nextExtraAt = nowMs + EXTRA_MIN_MS + Math.random() * EXTRA_SPAN_MS;
        if (prevExtra === 'laptop') {
          triggerWake('laptop', nowMs);
          return 'wake-poof';
        }
      }
      if (!activeInfoState.isRunning && nowMs - quietSince >= SLEEP_AFTER_MS) {
        if (!wasSleeping) {
          wasSleeping = true;
          const choices = SLEEP_VARIANTS.filter((v) => v !== sleepVariant);
          sleepVariant = choices[Math.floor(Math.random() * choices.length)] || 'A';
        }
        return 'sleeping';
      }
      wasSleeping = false;
      if (!activeInfoState.isRunning && nowMs >= nextExtraAt) {
        extra = { mood: 'laptop', until: nowMs + 9500 };
        return 'laptop';
      }
      return 'idle';
    }

    function render(ts) {
      if (disposed) { rafId = 0; return; }
      if (!doc.hidden && ctx && root.isConnected) {
        const nowMs = Date.now();
        const mood = resolveMood(nowMs);
        const isCalm =
          physics.state.phase === 'perched' &&
          (mood === 'idle' || mood === 'sleeping' || mood === 'laptop') &&
          mood === currentMood;
        if (!isCalm || !lastDrawTs || ts - lastDrawTs >= 41) {
          lastDrawTs = ts;
          const t = ts / 1000;
          currentMood = mood;
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.scale(DPR, DPR);

          const p = 3.2;
          const cx = W * 0.47;
          const cy = H - p * 5.5 - 1;
          if ((mood === 'laptop' || mood === 'wake-poof') && nowMs - lastInkSyncMs > 2000) {
            lastInkSyncMs = nowMs;
            try {
              if (typeof win.getComputedStyle === 'function') {
                const v = win.getComputedStyle(root).getPropertyValue('--muted-foreground').trim();
                if (v) cachedLaptopInk = v;
              }
            } catch {}
          }
          drawGeminiCat(ctx, cx, cy, p, t, {
            mood,
            facing: physics.state.facing,
            rot: physics.state.rot,
            squashX: physics.state.squashX,
            squashY: physics.state.squashY,
            hopPhase: physics.state.runPhase,
            laptopInk: cachedLaptopInk,
            wakeElapsed: wakeAnim ? (nowMs - wakeAnim.startAt) / 1000 : 0,
            sleepVariant,
          });
          ctx.restore();
        }
      }
      if (typeof win.requestAnimationFrame === 'function') {
        rafId = win.requestAnimationFrame(render);
      }
    }

    if (ctx && typeof win.requestAnimationFrame === 'function') {
      rafId = win.requestAnimationFrame(render);
    }

    return {
      root,
      hit,
      physics,
      getMood() { return currentMood; },
      getSleepVariant() { return sleepVariant; },
      syncOptions({ dragEnabled, solo, coexistCs = false, hasClawd = false }) {
        const nextDrag = dragEnabled ? '1' : '0';
        if (root.getAttribute('data-drag-enabled') !== nextDrag) {
          root.setAttribute('data-drag-enabled', nextDrag);
        }
        if (coexistCs) {
          if (root.getAttribute('data-coexist-cs') !== '1') root.setAttribute('data-coexist-cs', '1');
          const hc = hasClawd ? '1' : '0';
          if (root.getAttribute('data-has-clawd') !== hc) root.setAttribute('data-has-clawd', hc);
          if (root.hasAttribute ? root.hasAttribute('data-solo') : root.getAttribute('data-solo') !== null) {
            root.removeAttribute('data-solo');
          }
        } else {
          if (root.hasAttribute ? root.hasAttribute('data-coexist-cs') : root.getAttribute('data-coexist-cs') !== null) {
            root.removeAttribute('data-coexist-cs');
          }
          if (root.hasAttribute ? root.hasAttribute('data-has-clawd') : root.getAttribute('data-has-clawd') !== null) {
            root.removeAttribute('data-has-clawd');
          }
          if (solo) {
            if (root.getAttribute('data-solo') !== '1') root.setAttribute('data-solo', '1');
          } else if (root.hasAttribute ? root.hasAttribute('data-solo') : root.getAttribute('data-solo') !== null) {
            root.removeAttribute('data-solo');
          }
        }
        if (!dragEnabled) physics.resetImmediate();
      },
      triggerWake(fromMood) {
        const now = Date.now();
        quietSince = now;
        const ok = triggerWake(fromMood, now);
        if (ok) currentMood = wakeAnim.mood;
        return ok;
      },
      updateActiveInfo(info) {
        const now = Date.now();
        const running = Boolean(info && info.isRunning);
        if (!activeInfoState.wasRunning && running && (currentMood === 'sleeping' || currentMood === 'laptop')) {
          triggerWake(currentMood, now);
          currentMood = wakeAnim ? wakeAnim.mood : 'idle';
        }
        if (activeInfoState.wasRunning && !running) {
          wakeAnim = null;
          extra = null;
          reaction = { mood: 'happy', until: now + 3600 };
          quietSince = now;
        }
        if (running) quietSince = now;
        activeInfoState.wasRunning = running;
        activeInfoState.isRunning = running;
      },
      clearPress() {
        if (!press) return;
        const pid = press.id;
        clearPressTimer();
        press = null;
        try { if (typeof hit.releasePointerCapture === 'function') hit.releasePointerCapture(pid); } catch {}
        physics.resetImmediate();
      },
      destroy() {
        if (disposed) return;
        disposed = true;
        clearPressTimer();
        press = null;
        if (rafId && typeof win.cancelAnimationFrame === 'function') {
          try { win.cancelAnimationFrame(rafId); } catch {}
        }
        rafId = 0;
        physics.cancel();
        try { root.remove(); } catch {}
      },
    };
  }

  return {
    CAT_CLASS,
    CAT_STYLE_ID,
    HOLD_DRAG_MS,
    MOVE_DRAG_PX,
    WAKE_STRETCH_MS,
    WAKE_POOF_MS,
    drawGeminiStar,
    drawPixelSparkle,
    drawRailPaws,
    drawGeminiCat,
    spawnDomDust,
    destroyDustLayer,
    createFreeDragPhysics,
    attachClawdFreeDrag,
    createGeminiCatInstance,
  };
});
