(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agGcIntroTransition = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  // Full 6-Act Mask-Erasure Startup Transition for Gemini Companion (agy-gemini-companion):
  // 1. Pixel Clawd peeks from right edge & knocks twice on the original Antigravity UI.
  // 2. GPU-blitted top-to-bottom 3-layer dense white code fills into a pure white frost mask.
  //    At WHITE_FULL, onRevealReady() silently enables the themed UI behind the white mask.
  // 3. Clawd slowly wipes ONLY the real composer box out of the white mask.
  // 4. Clawd hops onto its real perch, pauses ~0.92s, then hops twice in place.
  // 5. Water-paced 2-ring blue code ripple expands from Clawd's perch:
  //    Wave 1 (light sky-blue) glides over frost -> Wave 2 (deep cobalt) erases remaining mask.
  // 6. (When showCat === true) Fused Gemini Cat entrance from BELOW her progress rail:
  //    Version A's shy peek & glance at Clawd -> Version C's nimble mini-hop ->
  //    Version B's wide-spreading 12-star Gemini pixel burst -> soft landing & wave!

  const OVERLAY_CLASS = 'ag-gc-intro-overlay';
  const ACTIVE_CRAB_ATTR = 'data-ag-gc-intro-crab-hidden';
  const ACTIVE_CAT_ATTR = 'data-ag-gc-intro-cat-hidden';
  const GATE_ATTR = 'data-ag-gc-intro-gate';
  const REVEAL_EVENT = 'ag-gc-intro-reveal';
  const DEFAULT_MAX_FRAME_DT = 0.05;
  const GLYPHS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const TIMING = Object.freeze({
    PEEK_START: 0.08,
    KNOCK1: 0.56,
    KNOCK2: 0.90,
    RAIN_START: 1.08,
    WHITE_FULL: 2.46,
    WIPE_START: 2.70,
    WIPE_END: 4.26,
    HOP_TO_PERCH: 4.26,
    PAUSE_START: 4.54,
    HOP1_START: 5.46,
    HOP1_LAND: 5.66,
    HOP2_START: 5.70,
    HOP2_LAND: 5.94,
    WAVE_END: 8.08,
    CAT_ENTER_START: 7.78,
    CAT_ENTER_END: 10.04,
    TOTAL_NO_CAT: 8.28,
    TOTAL_WITH_CAT: 10.11,
  });

  // 12-star wide-spreading Gemini pixel burst (approved fused custom version!)
  const STAR_BURST = [
    { delay: 0.00, vx: -22.5, vy: -14.5, g: 13.0, size: 0.90, color: '#f5bc16', life: 0.96, ox: -2.5, oy: -2.0 },
    { delay: 0.02, vx:  23.5, vy: -15.5, g: 13.5, size: 0.95, color: '#d930c4', life: 0.98, ox:  2.5, oy: -2.5 },
    { delay: 0.03, vx: -15.0, vy: -20.5, g: 15.0, size: 0.80, color: '#9de3ff', life: 0.92, ox: -1.5, oy: -4.0 },
    { delay: 0.04, vx:  15.5, vy: -21.0, g: 15.0, size: 0.82, color: '#f5bc16', life: 0.94, ox:  1.5, oy: -4.5 },
    { delay: 0.05, vx:  -4.5, vy: -22.0, g: 14.5, size: 0.72, color: '#ffffff', life: 0.85, ox: -0.5, oy: -5.5 },
    { delay: 0.06, vx:   6.5, vy: -19.5, g: 14.0, size: 0.78, color: '#e89cf0', life: 0.90, ox:  1.0, oy: -5.0 },
    { delay: 0.08, vx: -27.5, vy:  -8.5, g: 10.5, size: 0.70, color: '#e89cf0', life: 0.95, ox: -4.0, oy: -0.5 },
    { delay: 0.08, vx:  27.0, vy:  -9.0, g: 10.5, size: 0.72, color: '#9de3ff', life: 0.95, ox:  4.0, oy: -0.5 },
    { delay: 0.11, vx: -18.5, vy: -11.5, g: 11.5, size: 0.62, color: '#d930c4', life: 0.88, ox: -3.0, oy: -2.0 },
    { delay: 0.12, vx:  19.0, vy: -12.0, g: 11.5, size: 0.64, color: '#f5bc16', life: 0.88, ox:  3.0, oy: -2.0 },
    { delay: 0.16, vx: -11.5, vy: -16.0, g: 12.0, size: 0.56, color: '#fff3a8', life: 0.82, ox: -1.0, oy: -3.5 },
    { delay: 0.18, vx:  12.0, vy: -15.5, g: 12.0, size: 0.58, color: '#ff9af5', life: 0.82, ox:  1.0, oy: -3.5 },
  ];

  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); }
  function hash2(a, b) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123; return x - Math.floor(x); }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function easeOutCubic(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function easeOutBack(x) { x = clamp(x, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function easeWaterRipple(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 1.85); }
  function organicRadius(baseR, angle, seedOffset) {
    if (baseR <= 0) return 0;
    const wobble =
      Math.sin(angle * 5 + seedOffset) * 0.048 +
      Math.cos(angle * 9 - seedOffset * 1.2) * 0.026 +
      Math.sin(angle * 13 + seedOffset * 0.6) * 0.014;
    return baseR * (1 + wobble);
  }

  function isValidRect(r) {
    return Boolean(r && Number.isFinite(r.width) && Number.isFinite(r.height) && r.width > 8 && r.height > 8);
  }
  function unionRect(a, b) {
    if (!a) return b;
    if (!b) return a;
    const left = Math.min(a.left, b.left), top = Math.min(a.top, b.top);
    const right = Math.max(a.right, b.right), bottom = Math.max(a.bottom, b.bottom);
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function measureDomTargets(doc, W, H) {
    let composerRect = null;
    try {
      const candidates = [
        doc.querySelector('[data-ag-cs-crab-anchor]'),
        doc.querySelector('[data-testid="agent-input-box"]'),
      ].filter(Boolean);
      for (const el of candidates) {
        const r = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
        if (isValidRect(r) && r.width >= 160 && r.bottom > 40 && r.top < H) {
          composerRect = unionRect(composerRect, r);
        }
      }
      const hudTop = doc.querySelector('.ag-cs-hud-top-bar');
      if (hudTop && typeof hudTop.getBoundingClientRect === 'function') {
        const hr = hudTop.getBoundingClientRect();
        if (isValidRect(hr) && hr.width >= 120) composerRect = unionRect(composerRect, hr);
      }
    } catch {}

    let wipeBox;
    if (composerRect) {
      const x = Math.max(8, composerRect.left - 16);
      const y = Math.max(8, composerRect.top - 6);
      const right = Math.min(W - 8, composerRect.right + 16);
      const bottom = Math.min(H - 6, composerRect.bottom + 24);
      wipeBox = { x, y, w: Math.max(160, right - x), h: Math.max(76, bottom - y) };
    } else {
      const fw = Math.min(Math.round(W * 0.54), 680);
      const fh = Math.min(Math.round(H * 0.16), 116);
      wipeBox = { x: Math.round((W - fw) * 0.54), y: Math.max(20, H - fh - 16), w: fw, h: fh };
    }

    let perchX = wipeBox.x + wipeBox.w - 42;
    let perchY = wipeBox.y + 18;
    let crabScale = clamp(W / 380, 2.6, 3.6);
    try {
      const crabEl = doc.querySelector('.ag-cs-crab .ag-cs-crab-sprite') || doc.querySelector('.ag-cs-crab');
      if (crabEl && typeof crabEl.getBoundingClientRect === 'function') {
        const cr = crabEl.getBoundingClientRect();
        if (isValidRect(cr) && cr.right > 0 && cr.left < W && cr.bottom > 0 && cr.top < H) {
          perchX = cr.left + cr.width * 0.5;
          perchY = cr.top + cr.height * 0.58;
          crabScale = clamp(cr.width / 14.5, 2.2, 4.2);
        }
      }
    } catch {}

    // Measure live Gemini Cat coordinates for pixel-accurate Act 6 handoff!
    let catX = perchX - 72;
    let catRailY = perchY + crabScale * 5.2;
    const catScale = 3.2;
    try {
      const catEl = doc.querySelector('.ag-gc-gemini-cat');
      if (catEl && typeof catEl.getBoundingClientRect === 'function') {
        const kr = catEl.getBoundingClientRect();
        if (isValidRect(kr) && kr.right > 0 && kr.left < W && kr.bottom > 0 && kr.top < H) {
          catX = kr.left + kr.width * 0.47;
          catRailY = kr.bottom - 1;
        }
      }
    } catch {}

    return { wipeBox, perchX, perchY, crabScale, catX, catRailY, catScale };
  }

  function drawPixelClawd(ctx, cx, cy, scale, opts) {
    const {
      pose = 'idle', facing = 1, rot = 0, armPhase = 0, walkPhase = 0,
      holdingCloth = false, squashX = 1, squashY = 1, eyeOffsetX = 0, blink = false,
    } = opts || {};

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(facing * squashX, squashY);

    const p = scale;
    const BODY = '#d97757', SHADE = '#b85c3d', EYE = '#141413';
    const CLOTH = '#eef6ff', CLOTH_EDGE = '#7fa6ff';
    const rect = (gx, gy, gw, gh, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(gx * p), Math.round(gy * p), Math.round(gw * p), Math.round(gh * p));
    };

    rect(-5, -3.5, 9, 6.5, BODY);
    rect(4, -3.5, 1, 6.5, SHADE);

    const stepA = Math.sin(walkPhase) > 0 ? -0.45 : 0;
    const stepB = Math.sin(walkPhase) <= 0 ? -0.45 : 0;
    if (pose === 'happy' || pose === 'jump') {
      rect(-4.4, 3, 1.4, 1.6, BODY); rect(-1.9, 3, 1.4, 2.0, BODY);
      rect(1.0, 3, 1.4, 2.0, BODY); rect(3.5, 3, 1.4, 1.6, SHADE);
    } else {
      rect(-4.4, 3 + stepA, 1.4, 1.9, BODY); rect(-1.9, 3 + stepB, 1.4, 1.9, BODY);
      rect(1.0, 3 + stepA, 1.4, 1.9, BODY); rect(3.5, 3 + stepB, 1.4, 1.9, SHADE);
    }

    if (pose === 'knock') {
      rect(-7, -0.5, 2, 2.1, BODY);
      const ax = 5 + armPhase * 2.5, ay = -1.8 - armPhase * 1.4;
      rect(ax, ay, 2.4, 2.1, BODY); rect(ax + 1.4, ay, 1, 2.1, SHADE);
    } else if (pose === 'happy' || pose === 'jump') {
      rect(-7.1, -5.0, 2.1, 3.0, BODY); rect(5, -5.0, 2.1, 3.0, BODY); rect(6.1, -5.0, 1, 3.0, SHADE);
    } else if (pose === 'wipe') {
      const ox = Math.sin(armPhase) * 1.5, oy = Math.cos(armPhase) * 0.9;
      rect(-7, -0.6, 2, 2.1, BODY);
      rect(5, -1.2 + oy * 0.5, 2.4, 2.1, BODY);
      if (holdingCloth) {
        rect(6.8 + ox * 0.6, -3.2 + oy, 4.4, 5.0, CLOTH);
        rect(6.8 + ox * 0.6, -3.2 + oy, 4.4, 0.8, CLOTH_EDGE);
        rect(6.8 + ox * 0.6, 1.0 + oy, 4.4, 0.8, CLOTH_EDGE);
        rect(7.6 + ox * 0.6, -1.5 + oy, 2.6, 0.7, '#d4e4ff');
      }
    } else {
      const wave = Math.sin(armPhase) * 0.3;
      rect(-7, -0.4 + wave, 2, 2.2, BODY); rect(5, -0.4 - wave, 2, 2.2, SHADE);
    }

    if (pose === 'happy' || pose === 'wipe') {
      rect(-3.4, -1.7, 1.4, 0.7, EYE); rect(-4.1, -1.0, 0.7, 0.7, EYE); rect(-2.0, -1.0, 0.7, 0.7, EYE);
      rect(1.6, -1.7, 1.4, 0.7, EYE); rect(0.9, -1.0, 0.7, 0.7, EYE); rect(3.0, -1.0, 0.7, 0.7, EYE);
    } else if (blink) {
      rect(-3.5 + eyeOffsetX, -1.1, 1.5, 0.55, EYE); rect(1.5 + eyeOffsetX, -1.1, 1.5, 0.55, EYE);
    } else {
      rect(-3.4 + eyeOffsetX, -1.7, 1.4, 1.3, EYE); rect(1.6 + eyeOffsetX, -1.7, 1.4, 1.3, EYE);
    }
    ctx.restore();
  }

  function drawKnockImpact(ctx, x, y, age, strength) {
    if (age < 0 || age > 0.44) return;
    const p = age / 0.44;
    const r = (10 + easeOutCubic(p) * 58) * strength;
    const alpha = (1 - p) * 0.92;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(1, 3 * (1 - p));
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(217, 119, 87, ${(alpha * 0.85).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, 2 * (1 - p));
    ctx.beginPath(); ctx.arc(x, y, r * 0.64, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const r1 = 10 + easeOutCubic(p) * 18 * strength;
      const r2 = r1 + 9 * (1 - p * 0.6);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1);
      ctx.lineTo(x + Math.cos(ang) * r2, y + Math.sin(ang) * r2); ctx.stroke();
    }
    if (p < 0.72) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - p / 0.72).toFixed(2)})`;
      ctx.font = '700 13px system-ui, "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(strength > 1 ? '咚!!' : '咚!', x - 26, y - 20 - p * 14);
    }
    ctx.restore();
  }

  function drawPixelSparkle(ctx, x, y, s, color, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x - s * 0.5), Math.round(y - s * 1.5), s, s * 3);
    ctx.fillRect(Math.round(x - s * 1.5), Math.round(y - s * 0.5), s * 3, s);
    ctx.restore();
  }

  function canRunTransition(win, doc) {
    if (!win || !doc || !doc.documentElement || !doc.body) return false;
    if (typeof win.requestAnimationFrame !== 'function') return false;
    try {
      if (typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    } catch {}
    if (doc.hidden) return false;
    const vw = win.innerWidth || doc.documentElement.clientWidth || 0;
    const vh = win.innerHeight || doc.documentElement.clientHeight || 0;
    if (vw < 240 || vh < 180) return false;
    try {
      const probe = doc.createElement('canvas');
      if (!probe || typeof probe.getContext !== 'function') return false;
      const ctx = probe.getContext('2d');
      if (
        !ctx ||
        typeof ctx.fillRect !== 'function' ||
        typeof ctx.fillText !== 'function' ||
        typeof ctx.drawImage !== 'function' ||
        typeof ctx.beginPath !== 'function' ||
        typeof ctx.arc !== 'function' ||
        typeof ctx.stroke !== 'function'
      ) return false;
    } catch { return false; }
    return true;
  }

  function playIntroTransition(opts) {
    const win = (opts && (opts.window || opts.win)) || (typeof window !== 'undefined' ? window : null);
    const doc = (opts && (opts.document || opts.doc)) || (typeof document !== 'undefined' ? document : null);
    const showCat = opts?.showCat !== false;
    const fromSwitch = Boolean(opts && opts.fromSwitch);
    const PRE_DASH_DUR = fromSwitch ? 0.62 : 0;
    const onRevealReady = typeof opts?.onRevealReady === 'function' ? opts.onRevealReady : () => {};
    const onFinish = typeof opts?.onFinish === 'function' ? opts.onFinish : () => {};
    const catMod = (opts && opts.catMod) || globalThis.__agGcGeminiCat;
    const maxFrameDt = typeof opts?.maxFrameDt === 'number' && opts.maxFrameDt >= 0 ? opts.maxFrameDt : DEFAULT_MAX_FRAME_DT;

    function dispatchRevealEvent(reason) {
      if (!win || typeof win.dispatchEvent !== 'function') return;
      try {
        const ev = typeof win.CustomEvent === 'function'
          ? new win.CustomEvent(REVEAL_EVENT, { detail: { whiteCovered: true, reason } })
          : { type: REVEAL_EVENT, detail: { whiteCovered: true, reason } };
        win.dispatchEvent(ev);
      } catch {}
    }

    if (!canRunTransition(win, doc)) {
      if (win) win.__agGcIntroWhiteCovered = true;
      try { doc?.documentElement?.removeAttribute?.(GATE_ATTR); } catch {}
      try { onRevealReady(); } catch {}
      dispatchRevealEvent('fallback');
      try { onFinish(); } catch {}
      return { cancel() {}, active: false };
    }

    try { doc.querySelectorAll('.' + OVERLAY_CLASS).forEach((n) => n.remove()); } catch {}

    const host = doc.createElement('div');
    host.className = OVERLAY_CLASS;
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('data-ag-no-i18n', '');
    host.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483640;pointer-events:none;overflow:hidden;';

    const scopedStyle = doc.createElement('style');
    scopedStyle.textContent =
      `html[${ACTIVE_CRAB_ATTR}="1"] .ag-cs-crab{visibility:hidden!important;}` +
      `html[${ACTIVE_CAT_ATTR}="1"] .ag-gc-gemini-cat{visibility:hidden!important;}` +
      `html[${GATE_ATTR}="waiting"] .ag-cs-crab,` +
      `html[${GATE_ATTR}="waiting"] .ag-cs-home-panel,` +
      `html[${GATE_ATTR}="waiting"] .ag-cs-home-ripple,` +
      `html[${GATE_ATTR}="waiting"] .ag-gc-gemini-cat{visibility:hidden!important;}` +
      `.ag-gc-intro-skip-zone{position:fixed;top:38px;right:14px;width:124px;height:44px;display:flex;align-items:flex-start;justify-content:flex-end;pointer-events:auto;z-index:2;}` +
      `.ag-gc-intro-skip-btn{opacity:0;transform:translateY(-3px);transition:opacity 180ms ease,transform 180ms ease,background-color 150ms ease;pointer-events:auto;cursor:pointer;border:1px solid rgba(15,23,42,0.16);background:rgba(255,255,255,0.88);color:#2b2523;border-radius:999px;padding:5px 12px;font:600 12px/1.2 system-ui,-apple-system,"Microsoft YaHei",sans-serif;box-shadow:0 4px 14px rgba(15,23,42,0.12);backdrop-filter:blur(8px);}` +
      `.ag-gc-intro-skip-zone:hover .ag-gc-intro-skip-btn,.ag-gc-intro-skip-btn:focus-visible{opacity:1;transform:translateY(0);}` +
      `.ag-gc-intro-skip-btn:hover{background:#ffffff;border-color:#d97757;color:#d97757;}`;
    host.appendChild(scopedStyle);

    const veilCanvas = doc.createElement('canvas');
    const fxCanvas = doc.createElement('canvas');
    const canvasCss = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
    veilCanvas.style.cssText = canvasCss;
    fxCanvas.style.cssText = canvasCss;
    host.appendChild(veilCanvas);
    host.appendChild(fxCanvas);

    const skipZone = doc.createElement('div');
    skipZone.className = 'ag-gc-intro-skip-zone';
    const skipBtn = doc.createElement('button');
    skipBtn.className = 'ag-gc-intro-skip-btn';
    skipBtn.type = 'button';
    skipBtn.textContent = '跳过动画';
    skipBtn.setAttribute('aria-label', '跳过启动过渡动画');
    skipZone.appendChild(skipBtn);
    host.appendChild(skipZone);
    doc.body.appendChild(host);

    const veilCtx = veilCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!veilCtx || !fxCtx) {
      try { host.remove(); } catch {}
      if (win) win.__agGcIntroWhiteCovered = true;
      try { doc.documentElement.removeAttribute(GATE_ATTR); } catch {}
      try { onRevealReady(); } catch {}
      dispatchRevealEvent('no-ctx');
      try { onFinish(); } catch {}
      return { cancel() {}, active: false };
    }

    let W = Math.max(300, win.innerWidth || doc.documentElement.clientWidth || 1024);
    let H = Math.max(220, win.innerHeight || doc.documentElement.clientHeight || 720);
    let DPR = Math.min(win.devicePixelRatio || 1, 2);

    const frostCanvas = doc.createElement('canvas');
    const frostCtx = frostCanvas.getContext('2d');
    const codeLayer1 = doc.createElement('canvas');
    const codeLayer2 = doc.createElement('canvas');
    const codeLayer3 = doc.createElement('canvas');
    const codeCtx1 = codeLayer1.getContext('2d');
    const codeCtx2 = codeLayer2.getContext('2d');
    const codeCtx3 = codeLayer3.getContext('2d');

    let fallCols = [];
    let rainDrops = [];
    let targets = measureDomTargets(doc, W, H);
    let wipePathCache = [];
    let wipeSparkles = [];
    const totalDuration = PRE_DASH_DUR + (showCat && catMod ? TIMING.TOTAL_WITH_CAT : TIMING.TOTAL_NO_CAT);

    function evalComposerWipe(u) {
      u = clamp(u, 0, 1);
      const wb = targets.wipeBox;
      const leftX = wb.x + Math.min(16, wb.w * 0.03);
      const rightX = wb.x + wb.w - Math.min(16, wb.w * 0.03);
      const topY = wb.y + wb.h * 0.34;
      const botY = wb.y + wb.h * 0.68;
      let x, y, dir;
      if (u < 0.5) {
        const p = easeInOutCubic(u / 0.5);
        x = rightX - p * (rightX - leftX);
        y = topY + Math.sin(p * Math.PI) * -2.5;
        dir = -1;
      } else {
        const p = easeInOutCubic((u - 0.5) / 0.5);
        x = leftX + p * (rightX - leftX);
        y = botY + Math.sin(p * Math.PI) * 2.5;
        dir = 1;
      }
      return { x, y: y + Math.sin(u * Math.PI * 14) * 3, dir };
    }

    function rebuildWipePath() {
      wipePathCache = [];
      for (let i = 0; i <= 96; i++) wipePathCache.push(evalComposerWipe(i / 96));
      wipeSparkles = [];
      for (let i = 0; i < 24; i++) {
        const u = 0.05 + (i / 24) * 0.90;
        const pt = evalComposerWipe(u);
        const ang = hash(i * 31.7) * Math.PI * 2;
        const dist = 12 + hash(i * 53.3) * 28;
        wipeSparkles.push({
          spawnU: u,
          x: pt.x + Math.cos(ang) * dist,
          y: pt.y + Math.sin(ang) * dist,
          vx: Math.cos(ang) * (16 + hash(i * 17.1) * 18),
          vy: Math.sin(ang) * (12 + hash(i * 23.9) * 16) - 9,
          size: 2.2 + Math.floor(hash(i * 11.3) * 2.2),
          coral: hash(i * 61.9) > 0.55,
        });
      }
    }

    let bakedMask = 0;

    function buildPrebakedStage(stage) {
      const bit = 1 << stage;
      if (bakedMask & bit) return;
      bakedMask |= bit;
      const pw = Math.round(W * DPR), ph = Math.round(H * DPR);
      if (stage === 0) {
        frostCanvas.width = pw; frostCanvas.height = ph;
        if (frostCtx) {
          frostCtx.save();
          frostCtx.setTransform(1, 0, 0, 1, 0, 0);
          frostCtx.scale(DPR, DPR);
          frostCtx.fillStyle = '#ffffff';
          frostCtx.fillRect(0, 0, W, H);
          const ch = W > 1100 ? 14.5 : 12.0;
          const fs = W > 1100 ? 10 : 8.5;
          frostCtx.fillStyle = 'rgba(130, 134, 142, 0.14)';
          frostCtx.font = `${fs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
          let charW = fs * 0.52;
          if (typeof frostCtx.measureText === 'function') {
            try {
              const mw = frostCtx.measureText('0a1b2c3d4e').width / 10;
              if (Number.isFinite(mw) && mw >= 3) charW = Math.min(charW, mw * 0.92);
            } catch {}
          }
          const cols = Math.ceil((W + 24) / charW) + 6;
          for (let row = 0, gy = ch; gy < H + ch; row += 1, gy += ch) {
            let line = '';
            for (let c = 0; c < cols; c += 1) {
              const h = hash2(c * 1.37 + 0.3, row * 2.71 + 0.7);
              line += h > 0.18 ? GLYPHS[Math.floor(h * 62) % 62] : ' ';
            }
            frostCtx.fillText(line, 2, gy);
          }
          frostCtx.restore();
        }
        return;
      }

      const specs = [
        { canvas: codeLayer1, ctx: codeCtx1, fs: W > 1200 ? 12 : 10.5, weight: '700', rowH: W > 1200 ? 12 : 10, ox: 0, oy: 0, seed: 11, bgAlpha: 0 },
        { canvas: codeLayer2, ctx: codeCtx2, fs: W > 1200 ? 14 : 12, weight: '800', rowH: W > 1200 ? 11.5 : 9.8, ox: -3, oy: -2, seed: 37, bgAlpha: 0.22 },
        { canvas: codeLayer3, ctx: codeCtx3, fs: W > 1200 ? 16 : 13.5, weight: '900', rowH: W > 1200 ? 11 : 9.5, ox: 2, oy: 1, seed: 73, bgAlpha: 0.72 },
      ];
      const sp = specs[stage - 1];
      if (!sp) return;
      sp.canvas.width = pw; sp.canvas.height = ph;
      if (!sp.ctx) return;
      sp.ctx.save();
      sp.ctx.setTransform(1, 0, 0, 1, 0, 0);
      sp.ctx.scale(DPR, DPR);
      sp.ctx.clearRect(0, 0, W, H);
      if (sp.bgAlpha > 0) {
        sp.ctx.fillStyle = `rgba(255, 255, 255, ${sp.bgAlpha})`;
        sp.ctx.fillRect(0, 0, W, H);
      }
      sp.ctx.fillStyle = '#ffffff';
      sp.ctx.textBaseline = 'top';
      sp.ctx.font = `${sp.weight} ${sp.fs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      let spCharW = sp.fs * 0.52;
      if (typeof sp.ctx.measureText === 'function') {
        try {
          const mw = sp.ctx.measureText('0a1b2c3d4e').width / 10;
          if (Number.isFinite(mw) && mw >= 3) spCharW = Math.min(spCharW, mw * 0.92);
        } catch {}
      }
      const cols = Math.ceil((W + 24) / spCharW) + 6;
      for (let row = 0, y = sp.oy; y < H + sp.rowH; row += 1, y += sp.rowH) {
        let line = '';
        for (let c = 0; c < cols; c += 1) {
          const h = hash2(c * 1.91 + sp.seed, row * 3.17 + sp.seed);
          line += GLYPHS[Math.floor(h * 62) % 62];
        }
        sp.ctx.fillText(line, sp.ox, y);
      }
      sp.ctx.restore();
    }

    function ensureAllLayersBaked() {
      if (bakedMask === 0b1111) return;
      for (let s = 0; s < 4; s++) buildPrebakedStage(s);
    }

    function prebakeNextStage() {
      if (bakedMask === 0b1111) return;
      for (let s = 0; s < 4; s++) {
        if (!(bakedMask & (1 << s))) {
          buildPrebakedStage(s);
          return;
        }
      }
    }

    function initGeometry() {
      W = Math.max(300, win.innerWidth || doc.documentElement.clientWidth || 1024);
      H = Math.max(220, win.innerHeight || doc.documentElement.clientHeight || 720);
      DPR = Math.min(win.devicePixelRatio || 1, 2);
      veilCanvas.width = Math.round(W * DPR);
      veilCanvas.height = Math.round(H * DPR);
      fxCanvas.width = Math.round(W * DPR);
      fxCanvas.height = Math.round(H * DPR);

      const colW = W > 1200 ? 14 : 11;
      const numCols = Math.ceil(W / colW) + 1;
      fallCols = [];
      for (let i = 0; i < numCols; i++) {
        const r1 = hash(i * 13.7 + 2.1), r2 = hash(i * 29.3 + 5.7), r3 = hash(i * 53.1 + 9.3);
        const baseDelay = (1 - i / Math.max(1, numCols - 1)) * 0.14 + r1 * 0.16;
        fallCols.push({
          x: i * colW, w: colW,
          d1: baseDelay, d2: baseDelay + 0.15 + r3 * 0.10, d3: baseDelay + 0.32 + r1 * 0.10,
          speed: H * (1.28 + r2 * 0.65),
        });
      }

      rainDrops = [];
      const streamCount = clamp(Math.floor(W / 14), 65, 110);
      for (let i = 0; i < streamCount; i++) {
        const r1 = hash(i * 17.3 + 3), r2 = hash(i * 41.9 + 11), r3 = hash(i * 67.1 + 23), r4 = hash(i * 89.7 + 37);
        const x = Math.floor(r1 * W);
        rainDrops.push({
          x, startDelay: (i % 3) * 0.19 + (1 - x / W) * 0.12 + r2 * 0.18,
          speed: H * (1.65 + r3 * 1.4), len: 7 + Math.floor(r4 * 7), seed: i * 131 + 7,
        });
      }

      // Reset prebake mask; layers bake 1 per frame during Act 1 to avoid startup stutter
      bakedMask = 0;
      targets = measureDomTargets(doc, W, H);
      rebuildWipePath();
    }

    function getWaveRadii(waveP) {
      const p = clamp(waveP, 0, 1);
      const ringGap = clamp(Math.round(W * 0.08), 52, 118);
      const maxR2 = Math.hypot(W, H) * 1.14;
      const r1 = p > 0 ? easeWaterRipple(p) * (maxR2 + ringGap) : 0;
      return { r1, r2: Math.max(0, r1 - ringGap) };
    }

    function drawVeil(t, allowErase) {
      veilCtx.save();
      veilCtx.setTransform(1, 0, 0, 1, 0, 0);
      veilCtx.clearRect(0, 0, veilCanvas.width, veilCanvas.height);
      if (t < TIMING.RAIN_START || t >= TIMING.WAVE_END + 0.16) { veilCtx.restore(); return false; }
      ensureAllLayersBaked();
      veilCtx.scale(DPR, DPR);

      if (t < TIMING.WHITE_FULL) {
        const elapsed = t - TIMING.RAIN_START;
        const gp = clamp(elapsed / (TIMING.WHITE_FULL - TIMING.RAIN_START), 0, 1);
        const maxSrcW = Math.round(W * DPR), maxSrcH = Math.round(H * DPR);
        const blitCol = (layer, x, w, topY, botY) => {
          const y0 = Math.max(0, Math.floor(topY)), y1 = Math.min(H, Math.ceil(botY));
          const h = y1 - y0; if (h <= 0) return;
          const sw = Math.min(w, W - x); if (sw <= 0) return;
          const sx = Math.min(maxSrcW - 1, Math.round(x * DPR));
          const sy = Math.min(maxSrcH - 1, Math.round(y0 * DPR));
          const dw = Math.min(maxSrcW - sx, Math.round(sw * DPR));
          const dh = Math.min(maxSrcH - sy, Math.round(h * DPR));
          if (dw > 0 && dh > 0) veilCtx.drawImage(layer, sx, sy, dw, dh, x, y0, sw, h);
        };

        veilCtx.fillStyle = '#ffffff';
        for (let c = 0; c < fallCols.length; c++) {
          const col = fallCols[c];
          const y1 = (elapsed - col.d1) * col.speed;
          if (y1 <= 0) continue;
          const y2 = (elapsed - col.d2) * col.speed;
          const y3 = (elapsed - col.d3) * col.speed;
          const solidBottom = Math.min(H, y3 - 54);
          if (solidBottom > 0) veilCtx.fillRect(col.x, 0, col.w + 1, solidBottom + 1);
          const l1Top = Math.max(0, solidBottom);
          if (y1 > l1Top) blitCol(codeLayer1, col.x, col.w, l1Top, y1);
          if (y2 > l1Top) blitCol(codeLayer2, col.x, col.w, l1Top, y2);
          if (y3 > l1Top) blitCol(codeLayer3, col.x, col.w, l1Top, y3);
        }

        const flicker = Math.floor(t * 15);
        const dropFs = W > 1200 ? 13 : 11.5;
        const stepY = dropFs * 0.98;
        const trailColors = ['#ffffff', 'rgba(255,255,255,0.85)', 'rgba(248,251,255,0.62)', 'rgba(244,248,255,0.36)'];
        veilCtx.textBaseline = 'top';
        veilCtx.font = `700 ${dropFs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        for (let i = 0; i < rainDrops.length; i++) {
          const st = rainDrops[i];
          const dt = elapsed - st.startDelay;
          if (dt <= 0) continue;
          const headY = dt * st.speed;
          if (headY - st.len * stepY > H + 16) continue;
          const headRow = Math.floor(headY / stepY);
          for (let k = 0; k < st.len; k++) {
            const row = headRow - k, y = row * stepY;
            if (y < -14 || y > H + 10) continue;
            veilCtx.fillStyle = trailColors[k === 0 ? 0 : k < 3 ? 1 : k < 6 ? 2 : 3];
            veilCtx.fillText(GLYPHS[Math.floor(hash(st.seed + row * 19 + (k < 2 ? flicker : 0)) * 62)], st.x, y);
          }
        }
        if (gp > 0.78) {
          veilCtx.globalAlpha = easeInOutCubic((gp - 0.78) / 0.22);
          veilCtx.drawImage(frostCanvas, 0, 0, W, H);
          veilCtx.globalAlpha = 1;
        }
        veilCtx.restore();
        return false;
      }

      // Acts 3-5: Pure white frost mask -> tight composer wipe -> Wave 2 mask erase!
      const waveP = allowErase ? clamp((t - TIMING.HOP2_LAND) / (TIMING.WAVE_END - TIMING.HOP2_LAND), 0, 1) : 0;
      const { r2: waveR2 } = allowErase ? getWaveRadii(waveP) : { r2: 0 };
      const maskFade = allowErase && t > TIMING.WAVE_END - 0.16
        ? 1 - easeInOutCubic((t - (TIMING.WAVE_END - 0.16)) / 0.28)
        : 1;
      const wipeU = allowErase ? clamp((t - TIMING.WIPE_START) / (TIMING.WIPE_END - TIMING.WIPE_START), 0, 1) : 0;
      let whiteFullyCovered = false;
      if (maskFade > 0.005) {
        if (maskFade >= 0.999) {
          veilCtx.fillStyle = '#ffffff';
          veilCtx.fillRect(0, 0, W, H);
        }
        veilCtx.globalAlpha = maskFade;
        veilCtx.drawImage(frostCanvas, 0, 0, W, H);
        veilCtx.globalAlpha = 1;
        whiteFullyCovered = maskFade >= 0.999 && wipeU <= 0 && waveR2 <= 0;
        veilCtx.globalCompositeOperation = 'destination-out';

        if (wipeU > 0 && wipePathCache.length) {
          const maxIdx = Math.floor(wipeU * (wipePathCache.length - 1));
          const wb = targets.wipeBox;
          const brushR = clamp(Math.round(wb.h * 0.32), 26, 48);
          veilCtx.save();
          veilCtx.beginPath();
          veilCtx.rect(Math.max(0, wb.x - 18), Math.max(0, wb.y - 12), wb.w + 36, wb.h + 32);
          veilCtx.clip();
          veilCtx.lineCap = 'round';
          veilCtx.lineJoin = 'round';
          veilCtx.strokeStyle = 'rgba(0,0,0,0.45)';
          veilCtx.lineWidth = brushR * 2.2;
          veilCtx.beginPath();
          for (let i = 0; i <= maxIdx; i++) {
            const pt = wipePathCache[i];
            if (i === 0) veilCtx.moveTo(pt.x, pt.y); else veilCtx.lineTo(pt.x, pt.y);
          }
          veilCtx.stroke();
          veilCtx.strokeStyle = 'rgba(0,0,0,1)';
          veilCtx.lineWidth = brushR * 1.85;
          veilCtx.beginPath();
          for (let i = 0; i <= maxIdx; i++) {
            const pt = wipePathCache[i];
            if (i === 0) veilCtx.moveTo(pt.x, pt.y); else veilCtx.lineTo(pt.x, pt.y);
          }
          veilCtx.stroke();
          veilCtx.restore();
        }

        if (waveR2 > 0) {
          const ox = targets.perchX, oy = targets.perchY + 8, segs = 72;
          veilCtx.fillStyle = 'rgba(0,0,0,0.50)';
          veilCtx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const ang = (i / segs) * Math.PI * 2;
            const r = organicRadius(waveR2 + 16, ang, 2.3);
            const x = ox + Math.cos(ang) * r, y = oy + Math.sin(ang) * r;
            if (i === 0) veilCtx.moveTo(x, y); else veilCtx.lineTo(x, y);
          }
          veilCtx.closePath(); veilCtx.fill();

          veilCtx.fillStyle = 'rgba(0,0,0,1)';
          veilCtx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const ang = (i / segs) * Math.PI * 2;
            const r = organicRadius(Math.max(0, waveR2 - 12), ang, 2.3);
            const x = ox + Math.cos(ang) * r, y = oy + Math.sin(ang) * r;
            if (i === 0) veilCtx.moveTo(x, y); else veilCtx.lineTo(x, y);
          }
          veilCtx.closePath(); veilCtx.fill();
        }
        veilCtx.globalCompositeOperation = 'source-over';
      }
      veilCtx.restore();
      return whiteFullyCovered;
    }

    function drawTwoRingBlueWave(ctx, ox, oy, waveR1, waveR2, intensity, t) {
      if (intensity <= 0.01 || waveR1 <= 2) return;
      ctx.save();
      ctx.textBaseline = 'middle';
      const xlarge = W > 1500;
      const large = W > 1100;
      const cw = xlarge ? 10.2 : large ? 8.6 : 6.6;
      const ch = xlarge ? 16.0 : large ? 14.2 : 11.4;
      const band1 = large ? 26 : 20, band2 = large ? 34 : 26;
      const outerLimit = waveR1 * 1.10 + band1;
      const innerLimit = Math.max(0, (waveR2 > 0 ? waveR2 : waveR1) * 0.84 - band2);
      const outerSq = outerLimit * outerLimit;
      const innerSq = innerLimit * innerLimit;
      const minX = Math.max(2, Math.floor((ox - outerLimit) / cw) * cw);
      const maxX = Math.min(W - 4, ox + outerLimit);
      const minY = Math.max(6, Math.floor((oy - outerLimit) / ch) * ch);
      const maxY = Math.min(H - 4, oy + outerLimit);
      const tick = Math.floor(t * 6);
      const tick1 = tick * 0.15;
      const tick2 = tick * 0.2;
      ctx.font = large
        ? '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
        : '700 8.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

      let lastColor = '';
      const setColor = (hex) => {
        if (lastColor !== hex) {
          lastColor = hex;
          ctx.fillStyle = hex;
        }
      };

      for (let y = minY; y <= maxY; y += ch) {
        const dy = y - oy, dy2 = dy * dy;
        if (dy2 > outerSq) continue;
        const yHash = y * 0.83;
        for (let x = minX; x <= maxX; x += cw) {
          const dx = x - ox;
          const distSq = dx * dx + dy2;
          if (distSq > outerSq || distSq < innerSq) continue;
          const dist = Math.sqrt(distSq);
          const ang = Math.atan2(dy, dx);
          const patch = 0.60 + 0.40 * Math.sin(x * 0.045 + y * 0.04) * Math.cos(x * 0.025 - y * 0.052);
          let c1 = 0;
          const d1 = Math.abs(dist - organicRadius(waveR1, ang, 1.2));
          if (d1 < band1) c1 = Math.pow(1 - d1 / band1, 1.55);
          let c2 = 0;
          if (waveR2 > 2) {
            const d2 = Math.abs(dist - organicRadius(waveR2, ang, 2.3));
            if (d2 < band2) c2 = Math.pow(1 - d2 / band2, 1.38);
          }
          if (c2 > 0.06 && c2 >= c1 * 0.85) {
            const alpha = clamp(c2 * intensity * (0.76 + 0.44 * patch), 0, 0.96);
            if (alpha > 0.07) {
              if (c2 > 0.46) {
                setColor('#2256c6');
                ctx.globalAlpha = alpha;
              } else {
                setColor('#4476da');
                ctx.globalAlpha = alpha * 0.88;
              }
              ctx.fillText(GLYPHS[Math.floor(hash2(x * 0.41 + tick2, yHash) * 62)], x, y);
            }
          } else if (c1 > 0.07) {
            const alpha = clamp(c1 * intensity * 0.56 * (0.65 + 0.45 * patch), 0, 0.62);
            if (alpha > 0.06) {
              setColor('#78a2ec');
              ctx.globalAlpha = alpha;
              ctx.fillText(GLYPHS[Math.floor(hash2(x * 0.41 + tick1, yHash) * 62)], x, y);
            }
          }
        }
      }
      ctx.restore();
    }

    // ── Act 6: Approved Fused Gemini Cat Entrance (A peek + C nimble hop + Wide 12-Star B Burst!) ──
    function drawCatFusedEntrance(ctx, t) {
      if (!showCat || !catMod || t < TIMING.CAT_ENTER_START) return;
      const et = t - TIMING.CAT_ENTER_START;
      const cx = targets.catX;
      const railY = targets.catRailY;
      const p = targets.catScale;
      const restCy = railY - p * 5.5;
      const hiddenOffset = p * 13.5;

      let yOff = hiddenOffset, sx = 1, sy = 1, eyeLookX = 0, blink = false, happyEyes = false;
      let arms = 'idle', tailShow = 0, earTwitch = 0, showGripPaws = false, pawLift = 0;

      if (et < 0.50) {
        const q = easeOutCubic(et / 0.50);
        yOff = hiddenOffset * (1 - q * 0.56);
        arms = 'grip';
        showGripPaws = et > 0.14;
        pawLift = (1 - easeOutCubic(clamp((et - 0.14) / 0.24, 0, 1))) * 1.5;
      } else if (et < 1.05) {
        const pt = et - 0.50;
        yOff = hiddenOffset * 0.44 + Math.sin(pt * 5) * p * 0.18;
        arms = 'grip';
        showGripPaws = true;
        if (pt > 0.10 && pt < 0.48) eyeLookX = 0.55;
        if (pt > 0.20 && pt < 0.34) earTwitch = 0.55;
        if (pt > 0.32 && pt < 0.42) blink = true;
        if (pt > 0.46) yOff += ((pt - 0.46) / 0.09) * p * 0.7;
      } else if (et < 1.48) {
        const q = (et - 1.05) / 0.43;
        const rise = easeOutCubic(Math.min(1, q * 1.45));
        yOff = hiddenOffset * 0.44 * (1 - rise) - Math.sin(q * Math.PI) * p * 3.5;
        sx = 1 - Math.sin(q * Math.PI) * 0.11;
        sy = 1 + Math.sin(q * Math.PI) * 0.14;
        arms = q < 0.72 ? 'up' : 'idle';
        happyEyes = q > 0.12 && q < 0.85;
        tailShow = clamp((q - 0.25) / 0.55, 0, 1);
      } else if (et < 1.82) {
        const q = (et - 1.48) / 0.34;
        const sq = Math.sin(q * Math.PI) * (1 - q);
        yOff = sq * p * 0.65;
        sx = 1 + sq * 0.22;
        sy = 1 - sq * 0.19;
        tailShow = 1;
        happyEyes = q < 0.45;
        arms = q > 0.35 ? 'wave' : 'idle';
      } else {
        yOff = 0;
        tailShow = 1;
        arms = et < 2.20 ? 'wave' : 'idle';
      }

      // Clip cat body cleanly above railY so she emerges genuinely from below the progress rail!
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, railY + 1);
      ctx.clip();
      catMod.drawGeminiCat(ctx, cx, restCy + yOff, p, t, {
        mood: 'idle',
        squashX: sx, squashY: sy,
        eyeLookX, forceBlink: blink, happyEyesOverride: happyEyes,
        armsOverride: arms, tailShow, earTwitchOverride: earTwitch,
      });
      if (showGripPaws) catMod.drawRailPaws(ctx, cx, railY, p, pawLift);
      ctx.restore();

      // Unclipped wide 12-star Gemini pixel burst soaring far & wide before fading!
      if (et >= 1.04) {
        const burstT = et - 1.04;
        const originY = railY - p * 3.0;
        for (let i = 0; i < STAR_BURST.length; i++) {
          const st = STAR_BURST[i];
          const age = burstT - st.delay;
          if (age < 0 || age > st.life) continue;
          const prog = age / st.life;
          const drag = 1 - Math.exp(-age * 2.4);
          const sxPos = cx + (st.ox + st.vx * drag * 0.95) * p;
          const syPos = originY + (st.oy + st.vy * drag * 0.85 + 0.5 * st.g * age * age) * p;
          const fadeIn = clamp(prog / 0.12, 0, 1);
          const fadeOut = prog > 0.38 ? Math.pow(1 - (prog - 0.38) / 0.62, 1.35) : 1;
          const twinkle = 0.78 + 0.22 * Math.sin(age * 24 + i * 1.9);
          const curSize = st.size * p * (0.75 + 0.35 * Math.sin(clamp(prog * 1.4, 0, 1) * Math.PI));
          catMod.drawGeminiStar(ctx, sxPos, syPos, curSize, st.color, fadeIn * fadeOut * twinkle);
        }
      }
    }

    // ── Pre-switch Act 0: Clawd dashes rapidly right off-screen before peeking back in to knock ──
    function drawPreSwitchDash(ctx, rawT) {
      if (!fromSwitch || rawT < 0 || rawT >= PRE_DASH_DUR) return;
      const { crabScale, perchX, perchY, catX, catRailY, catScale } = targets;

      // Keep Gemini Cat perched calmly watching Clawd sprint off to the right
      if (showCat && catMod) {
        const restCy = catRailY - catScale * 5.5;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, catRailY + 1);
        ctx.clip();
        catMod.drawGeminiCat(ctx, catX, restCy + Math.sin(rawT * 5) * catScale * 0.1, catScale, rawT, {
          mood: 'idle',
          eyeLookX: clamp(rawT / 0.16, 0, 1) * 0.7,
          earTwitchOverride: rawT > 0.14 && rawT < 0.30 ? 0.55 : 0,
        });
        ctx.restore();
      }

      const crouchDur = 0.12;
      let cx = perchX;
      let cy = perchY;
      let rot = 0;
      let sx = 1;
      let sy = 1;
      let walkPhase = 0;

      if (rawT < crouchDur) {
        const q = easeOutCubic(rawT / crouchDur);
        sx = 1 + q * 0.14;
        sy = 1 - q * 0.15;
        cy = perchY + q * 1.6;
        rot = q * 0.14;
      } else {
        const q = clamp((rawT - crouchDur) / (PRE_DASH_DUR - crouchDur - 0.04), 0, 1);
        const dashP = q * q * (1.75 - 0.75 * q);
        const targetOffX = Math.max(W + 72, perchX + 180);
        cx = perchX + (targetOffX - perchX) * dashP;
        cy = perchY - Math.abs(Math.sin(q * Math.PI * 5.5)) * 4.5;
        rot = 0.14 + Math.min(1, q * 3) * 0.11;
        sx = 1.06;
        sy = 0.94;
        walkPhase = (rawT - crouchDur) * 48;

        // Trailing pixel dust puffs behind Clawd's scurrying feet
        for (let i = 0; i < 5; i++) {
          const spawnQ = 0.02 + i * 0.13;
          const age = q - spawnQ;
          if (age <= 0 || age > 0.34) continue;
          const dp = age / 0.34;
          const spawnDashP = spawnQ * spawnQ * (1.75 - 0.75 * spawnQ);
          const dx = perchX + (targetOffX - perchX) * spawnDashP - crabScale * 5.2 - dp * 24;
          const dy = perchY + crabScale * 4.2 - dp * (8 + (i % 2) * 5);
          const sz = Math.max(2, Math.round(crabScale * (1.35 - dp * 0.75)));
          ctx.save();
          ctx.globalAlpha = (1 - dp) * 0.78;
          ctx.fillStyle = i % 2 === 0 ? '#f4b59c' : '#d97757';
          ctx.fillRect(Math.round(dx), Math.round(dy), sz, sz);
          ctx.restore();
        }
      }

      drawPixelClawd(ctx, cx, cy, crabScale, {
        pose: 'idle',
        facing: 1,
        rot,
        armPhase: rawT * 20,
        walkPhase,
        squashX: sx,
        squashY: sy,
        eyeOffsetX: 0.7,
      });
    }

    // ── Switch-mode Cat Exit: Startled by Clawd's knocks & tumbles backward behind the composer rail ──
    function drawCatKnockTumble(ctx, t) {
      if (!fromSwitch || !showCat || !catMod || t < 0 || t >= TIMING.KNOCK2 + 0.50) return;
      const cx = targets.catX;
      const railY = targets.catRailY;
      const p = targets.catScale;
      const restCy = railY - p * 5.5;
      const fallDepth = p * 16.0;

      let xOff = 0;
      let yOff = 0;
      let rot = 0;
      let sx = 1;
      let sy = 1;
      let eyeLookX = 0.7;
      let arms = 'idle';
      let earTwitch = 0;
      let showExclaim = false;
      let exclaimAlpha = 0;
      let exclaimY = restCy - p * 8.6;
      let showSlipPaws = false;
      let slipLift = 0;

      if (t < TIMING.KNOCK1) {
        yOff = Math.sin(t * 4.5) * p * 0.12;
        earTwitch = t > TIMING.PEEK_START + 0.12 && t < TIMING.PEEK_START + 0.28 ? 0.5 : 0;
      } else if (t < TIMING.KNOCK2) {
        const kt = t - TIMING.KNOCK1;
        const hopP = clamp(kt / 0.22, 0, 1);
        const hopArc = Math.sin(hopP * Math.PI);
        yOff = -hopArc * p * 3.1;
        rot = -0.10 - hopArc * 0.08;
        sx = 1 - hopArc * 0.08;
        sy = 1 + hopArc * 0.10;
        arms = 'up';
        earTwitch = 0.85;
        showExclaim = kt < 0.30;
        exclaimAlpha = clamp(1 - Math.max(0, kt - 0.16) / 0.14, 0, 1);
        exclaimY = restCy + yOff - p * 8.4 - hopArc * p * 1.4;
      } else {
        const ft = clamp((t - TIMING.KNOCK2) / 0.46, 0, 1);
        const recoil = ft < 0.20 ? Math.sin((ft / 0.20) * Math.PI) : 0;
        const dropP = clamp((ft - 0.08) / 0.92, 0, 1);
        yOff = -recoil * p * 1.6 + dropP * dropP * fallDepth;
        xOff = -dropP * p * 1.5;
        rot = -0.12 - easeOutCubic(ft) * 0.58;
        sx = 1 - recoil * 0.07;
        sy = 1 + recoil * 0.09;
        arms = 'up';
        earTwitch = 0.9;
        showExclaim = ft < 0.36;
        exclaimAlpha = clamp(1 - ft / 0.36, 0, 1);
        exclaimY = restCy - p * 8.8 - ft * p * 2.2;
        if (ft > 0.16 && ft < 0.64) {
          showSlipPaws = true;
          const sp = clamp((ft - 0.16) / 0.48, 0, 1);
          slipLift = sp * sp * 2.5;
        }
      }

      // Clip cleanly at railY + 1 so Cat genuinely tumbles behind the composer input box!
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, railY + 1);
      ctx.clip();
      catMod.drawGeminiCat(ctx, cx + xOff, restCy + yOff, p, t, {
        mood: 'idle',
        rot,
        squashX: sx,
        squashY: sy,
        eyeLookX,
        armsOverride: arms,
        earTwitchOverride: earTwitch,
      });
      if (showSlipPaws) catMod.drawRailPaws(ctx, cx, railY, p, slipLift);
      ctx.restore();

      // Unclipped startled pixel "!" & tiny panic sparks
      if (showExclaim && exclaimAlpha > 0.04) {
        ctx.save();
        ctx.globalAlpha = exclaimAlpha;
        ctx.fillStyle = '#f5bc16';
        ctx.fillRect(Math.round(cx - p * 0.55), Math.round(exclaimY - p * 3.2), Math.round(p * 1.15), Math.round(p * 2.2));
        ctx.fillRect(Math.round(cx - p * 0.55), Math.round(exclaimY - p * 0.5), Math.round(p * 1.15), Math.round(p * 1.05));
        if (t >= TIMING.KNOCK2) {
          const sp = clamp((t - TIMING.KNOCK2) / 0.36, 0, 1);
          drawPixelSparkle(ctx, cx - p * 5.2 - sp * p * 3.0, restCy - p * 5.4 - sp * p * 2.2, 2.1, '#9de3ff', exclaimAlpha);
          drawPixelSparkle(ctx, cx + p * 5.0 + sp * p * 2.6, restCy - p * 6.0 - sp * p * 1.8, 2.1, '#f3a4f5', exclaimAlpha);
        }
        ctx.restore();
      }
    }

    function drawFx(t, rawT) {
      fxCtx.save();
      fxCtx.setTransform(1, 0, 0, 1, 0, 0);
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      fxCtx.scale(DPR, DPR);

      if (fromSwitch && rawT < PRE_DASH_DUR) {
        drawPreSwitchDash(fxCtx, rawT);
        fxCtx.restore();
        return;
      }

      const { crabScale, perchX, perchY } = targets;
      const peekScale = clamp(crabScale * 1.45, 3.6, 5.4);

      drawCatKnockTumble(fxCtx, t);

      if (t >= TIMING.PEEK_START && t < TIMING.RAIN_START + 0.36) {
        const enterP = easeOutBack((t - TIMING.PEEK_START) / 0.38);
        const exitP = t > TIMING.RAIN_START + 0.06 ? easeInOutCubic((t - (TIMING.RAIN_START + 0.06)) / 0.28) : 0;
        const baseX = W + 44 - enterP * 96 + exitP * 102;
        const baseY = H * 0.44 + Math.sin(t * 8) * 2.5 + exitP * 18;
        let pose = 'idle', armPhase = t * 5, rot = -0.12 * (1 - enterP);
        const k1Age = t - TIMING.KNOCK1, k2Age = t - TIMING.KNOCK2;
        if (k1Age >= -0.08 && k1Age < 0.22) { pose = 'knock'; armPhase = Math.sin(clamp((k1Age + 0.08) / 0.22, 0, 1) * Math.PI); rot = -armPhase * 0.14; }
        else if (k2Age >= -0.08 && k2Age < 0.24) { pose = 'knock'; armPhase = Math.sin(clamp((k2Age + 0.08) / 0.24, 0, 1) * Math.PI); rot = -armPhase * 0.18; }
        else if (exitP > 0) rot = exitP * 0.22;
        drawPixelClawd(fxCtx, baseX, baseY, peekScale, { pose, facing: -1, rot, armPhase, walkPhase: t * 14 });
        drawKnockImpact(fxCtx, baseX - peekScale * 7.2, baseY - peekScale * 1.8, k1Age, 0.95);
        drawKnockImpact(fxCtx, baseX - peekScale * 7.2, baseY - peekScale * 1.8, k2Age, 1.22);
      }

      if (t >= TIMING.HOP2_LAND && t < TIMING.WAVE_END + 0.22) {
        const p2 = clamp((t - TIMING.HOP2_LAND) / (TIMING.WAVE_END - TIMING.HOP2_LAND), 0, 1);
        const { r1, r2 } = getWaveRadii(p2);
        const fadeOut = t > TIMING.WAVE_END - 0.34 ? clamp(1 - (t - (TIMING.WAVE_END - 0.34)) / 0.54, 0, 1) : 1;
        drawTwoRingBlueWave(fxCtx, perchX, perchY + 8, r1, r2, fadeOut, t);
      }

      if (t >= TIMING.WIPE_START - 0.08 && t < TIMING.HOP_TO_PERCH) {
        const wipeU = clamp((t - TIMING.WIPE_START) / (TIMING.WIPE_END - TIMING.WIPE_START), 0, 1);
        const hopIn = clamp((t - (TIMING.WIPE_START - 0.08)) / 0.18, 0, 1);
        const pt = evalComposerWipe(wipeU);
        const wScale = crabScale * 1.16;
        for (let i = 0; i < wipeSparkles.length; i++) {
          const sp = wipeSparkles[i], age = wipeU - sp.spawnU;
          if (age > 0 && age < 0.25) {
            const p = age / 0.25;
            drawPixelSparkle(fxCtx, sp.x + sp.vx * p, sp.y + sp.vy * p, sp.size, sp.coral ? '#d97757' : '#3b6ecf', (1 - p) * 0.85);
          }
        }
        drawPixelClawd(fxCtx, pt.x - pt.dir * (wScale * 7.6), pt.y + (1 - easeOutBack(hopIn)) * -22, wScale, {
          pose: 'wipe', facing: pt.dir, rot: pt.dir * 0.09 + Math.sin(t * 16) * 0.04, armPhase: t * 17, walkPhase: t * 13, holdingCloth: true,
        });
      }

      // Draw Canvas Clawd until Wave finishes, then seamlessly hand off to live DOM Clawd!
      if (t >= TIMING.HOP_TO_PERCH && t < TIMING.WAVE_END) {
        let cx = perchX, cy = perchY, pose = 'idle', sx = 1, sy = 1, curScale = crabScale, eyeOffsetX = 0, blink = false;
        if (t < TIMING.PAUSE_START) {
          const p = easeOutCubic((t - TIMING.HOP_TO_PERCH) / (TIMING.PAUSE_START - TIMING.HOP_TO_PERCH));
          const startPt = evalComposerWipe(1);
          const startX = startPt.x - startPt.dir * (crabScale * 8);
          cx = startX + (perchX - startX) * p;
          cy = startPt.y + (perchY - startPt.y) * p - Math.sin(p * Math.PI) * 28;
          curScale = crabScale * (1.16 - 0.16 * p);
          pose = 'jump';
        } else if (t < TIMING.HOP1_START) {
          const pauseAge = t - TIMING.PAUSE_START;
          cy = perchY + Math.sin(pauseAge * 4.5) * 0.6;
          if (pauseAge > 0.22 && pauseAge < 0.62) eyeOffsetX = -0.6;
          if (pauseAge > 0.42 && pauseAge < 0.54) blink = true;
          if (pauseAge > 0.78) {
            const prep = (pauseAge - 0.78) / (TIMING.HOP1_START - TIMING.PAUSE_START - 0.78);
            sx = 1 + prep * 0.10; sy = 1 - prep * 0.10; cy = perchY + prep * 1.3;
          }
        } else if (t < TIMING.HOP1_LAND + 0.04) {
          const p = clamp((t - TIMING.HOP1_START) / (TIMING.HOP1_LAND - TIMING.HOP1_START), 0, 1);
          const arc = Math.sin(p * Math.PI);
          cy = perchY - arc * 18; pose = arc > 0.2 ? 'jump' : 'idle';
          if (t >= TIMING.HOP1_LAND) { sx = 1.12; sy = 0.88; }
        } else if (t < TIMING.HOP2_LAND) {
          const p = clamp((t - TIMING.HOP2_START) / (TIMING.HOP2_LAND - TIMING.HOP2_START), 0, 1);
          const arc = Math.sin(p * Math.PI);
          cy = perchY - arc * 26; pose = 'happy'; sx = 1 - arc * 0.07; sy = 1 + arc * 0.10;
        } else {
          const landAge = t - TIMING.HOP2_LAND;
          if (landAge < 0.22) {
            const s = Math.sin((landAge / 0.22) * Math.PI) * (1 - landAge / 0.22);
            sx = 1 + s * 0.24; sy = 1 - s * 0.22; cy = perchY + s * 2.5; pose = 'happy';
          } else if (landAge < 0.72) pose = 'happy';
          if (landAge < 0.54) {
            const spP = landAge / 0.54, a = Math.sin(spP * Math.PI);
            drawPixelSparkle(fxCtx, perchX - 20 - spP * 12, perchY - 16 - spP * 9, 2.4, '#3b6ecf', a);
            drawPixelSparkle(fxCtx, perchX + 20 + spP * 12, perchY - 18 - spP * 10, 2.6, '#d97757', a);
          }
        }
        drawPixelClawd(fxCtx, cx, cy, curScale, { pose, facing: 1, rot: 0, armPhase: t * 4, walkPhase: 0, squashX: sx, squashY: sy, eyeOffsetX, blink });
      }

      // Act 6: Fused Gemini Cat Entrance emerging from behind her progress rail!
      drawCatFusedEntrance(fxCtx, t);

      fxCtx.restore();
    }

    let revealed = false, whiteCoverFrames = 0, crabUnhidden = false, remeasuredAfterReveal = 0, finished = false;
    let rafId = 0, lastTs = null, animT = 0, prevBodyTransform = '', bodyShaking = false;

    function clearBodyShake() {
      if (!bodyShaking) return;
      bodyShaking = false;
      try { doc.body.style.transform = prevBodyTransform; } catch {}
    }

    function applyBodyShake(t) {
      let sx = 0, sy = 0;
      const k1 = t - TIMING.KNOCK1, k2 = t - TIMING.KNOCK2;
      if (k1 >= 0 && k1 < 0.22) { const d = 1 - k1 / 0.22; sx += Math.sin(k1 * 95) * 3.0 * d; sy += Math.cos(k1 * 78) * 1.8 * d; }
      if (k2 >= 0 && k2 < 0.22) { const d = 1 - k2 / 0.22; sx += Math.sin(k2 * 95) * 4.5 * d; sy += Math.cos(k2 * 78) * 2.6 * d; }
      if (sx !== 0 || sy !== 0) {
        if (!bodyShaking) { prevBodyTransform = doc.body.style.transform || ''; bodyShaking = true; }
        doc.body.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      } else clearBodyShake();
    }

    function triggerRevealOnce(reason = 'white-covered') {
      if (revealed) return;
      revealed = true;
      if (win) win.__agGcIntroWhiteCovered = true;
      try { doc.documentElement.setAttribute(GATE_ATTR, 'white-covered'); } catch {}
      try { doc.documentElement.setAttribute(ACTIVE_CRAB_ATTR, '1'); } catch {}
      try { doc.documentElement.setAttribute(ACTIVE_CAT_ATTR, '1'); } catch {}
      try { onRevealReady(); } catch {}
      dispatchRevealEvent(reason);
      try { targets = measureDomTargets(doc, W, H); rebuildWipePath(); } catch {}
    }

    const onResize = () => { if (!finished) initGeometry(); };
    const onKeyDown = (e) => { if (e && e.key === 'Escape') cleanup(); };
    const onVisChange = () => { if (doc.hidden) cleanup(); };
    const onSkipClick = (e) => { if (e?.stopPropagation) e.stopPropagation(); cleanup(); };
    try { skipBtn.addEventListener('click', onSkipClick); } catch {}

    const watchdog = setTimeout(() => cleanup(), Math.round((totalDuration + 4.5) * 1000));

    function cleanup() {
      if (finished) return;
      finished = true;
      clearTimeout(watchdog);
      if (rafId && typeof win.cancelAnimationFrame === 'function') { try { win.cancelAnimationFrame(rafId); } catch {} }
      rafId = 0;
      clearBodyShake();
      try { win.removeEventListener('resize', onResize); } catch {}
      try { doc.removeEventListener('keydown', onKeyDown, true); } catch {}
      try { doc.removeEventListener('visibilitychange', onVisChange); } catch {}
      try { skipBtn.removeEventListener('click', onSkipClick); } catch {}
      triggerRevealOnce('cleanup');
      try { doc.documentElement.removeAttribute(GATE_ATTR); } catch {}
      try { doc.documentElement.removeAttribute(ACTIVE_CRAB_ATTR); } catch {}
      try { doc.documentElement.removeAttribute(ACTIVE_CAT_ATTR); } catch {}
      try { host.remove(); } catch {}
      try { onFinish(); } catch {}
    }

    try { win.addEventListener('resize', onResize); } catch {}
    try { doc.addEventListener('keydown', onKeyDown, true); } catch {}
    try { doc.addEventListener('visibilitychange', onVisChange); } catch {}

    // Hold beautifier UI behind white-cover gate & hide live pets until white covers screen
    if (win) win.__agGcIntroWhiteCovered = false;
    try { doc.documentElement.setAttribute(GATE_ATTR, 'waiting'); } catch {}
    try { doc.documentElement.setAttribute(ACTIVE_CAT_ATTR, '1'); } catch {}
    if (fromSwitch) {
      try { doc.documentElement.setAttribute(ACTIVE_CRAB_ATTR, '1'); } catch {}
    }
    initGeometry();

    function frame(ts) {
      if (finished) return;
      if (lastTs === null) {
        lastTs = ts;
        animT = 0;
      } else {
        const rawDt = Math.max(0, (ts - lastTs) / 1000);
        lastTs = ts;
        animT += maxFrameDt > 0 ? Math.min(rawDt, maxFrameDt) : rawDt;
      }
      const rawT = animT;
      const t = rawT - PRE_DASH_DUR;

      if (rawT < PRE_DASH_DUR + TIMING.RAIN_START) {
        prebakeNextStage();
      }
      if (t >= 0 && t < TIMING.RAIN_START) {
        applyBodyShake(t);
      } else {
        clearBodyShake();
      }

      // Draw veil & fx FIRST so the screen is guaranteed covered by solid white BEFORE revealing beautifier UI!
      const whiteOpaqueNow = drawVeil(t, revealed);
      drawFx(t, rawT);

      // Reveal ONLY after at least 1 solid opaque white cover frame has been drawn & presented to the screen!
      if (!revealed) {
        if (whiteCoverFrames >= 1) {
          triggerRevealOnce('white-covered');
        } else if (whiteOpaqueNow) {
          whiteCoverFrames += 1;
        }
      }

      if (revealed && remeasuredAfterReveal < 6 && t < TIMING.WIPE_START + 0.16) {
        remeasuredAfterReveal += 1;
        targets = measureDomTargets(doc, W, H);
        rebuildWipePath();
      }

      // Hand off Clawd right as the blue wave clears, keeping Gemini Cat hidden until Act 6 finishes!
      if (t >= TIMING.WAVE_END && !crabUnhidden) {
        crabUnhidden = true;
        try { doc.documentElement.removeAttribute(ACTIVE_CRAB_ATTR); } catch {}
        targets = measureDomTargets(doc, W, H);
      }

      if (rawT >= totalDuration) { cleanup(); return; }
      rafId = win.requestAnimationFrame(frame);
    }

    rafId = win.requestAnimationFrame(frame);
    return { cancel: cleanup, get active() { return !finished; } };
  }

  return {
    OVERLAY_CLASS,
    ACTIVE_CRAB_ATTR,
    ACTIVE_CAT_ATTR,
    GATE_ATTR,
    REVEAL_EVENT,
    DEFAULT_MAX_FRAME_DT,
    TIMING,
    canRunTransition,
    measureDomTargets,
    playIntroTransition,
  };
});
