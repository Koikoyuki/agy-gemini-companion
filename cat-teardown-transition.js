(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agGcCatTeardown = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  // Full 5-Act "Gemini Cat Teardown" Transition (Claude Studio -> Native AGY Default Style):
  // Palette extracted from Gemini anime character design:
  //   Theme Purple (#9d8df2 / #a68df3 / #d398f4), Deep Midnight Purple (#19162b / #26213d / #30245c),
  //   Sparse Metallic Gold (#e8bd55 / #fce396), Light Sky Blue (#8ecdf8 / #c4ecff).
  //
  // 1. Extra-large 3D top-down code mug drops onto top-left of composer with gold/blue clink rings;
  //    Gemini Cat spots it, runs over with smug eyes, taps once, then shoves it over into a 3D sideways cylinder.
  // 2. Liquid Gemini-palette code ocean pours out of the tilted oval rim like spilled water to flood the screen
  //    (hiding 7 large thin white 「极其」 and 8 subtle deep-purple 「对不起」).
  //    At CODE_FULL (+1 committed frame), onStyleSwitchReady() silently switches page style to native AGY underneath.
  // 3. Hero-scale close-up Gemini Cat (matching Act 1 knocking Clawd scale) sweeps along two crossed
  //    triple-claw slashes (/// top-right->bottom-left, then \\\ top-left->bottom-right), tearing jagged slits
  //    that peek the real live native AGY DOM underneath.
  // 4. The Code Space rips apart like real paper directly along the crossed X claw gashes into 4 jagged flaps
  //    with paper-pulp rims, stretching fibers, 3D cast shadows, and fluttering code shreds.
  // 5. In-place Gemini 4-point starlight blink-in right on Cat's perch beside Clawd (zero travel path),
  //    synchronized with a lively celebratory vertical hop & radial star burst, then hands off to live DOM Cat.

  const OVERLAY_CLASS = 'ag-gc-teardown-overlay';
  const ACTIVE_CAT_ATTR = 'data-ag-gc-intro-cat-hidden';
  const ACTIVE_CRAB_ATTR = 'data-ag-gc-intro-crab-hidden';
  const DEFAULT_MAX_FRAME_DT = 0.05;
  const GLYPHS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ<>/{}[]+*';

  const PAL = Object.freeze({
    deepBg: '#19162b',
    deepMid: '#26213d',
    royalPurple: '#5d439c',
    themePurple: '#9d8df2',
    lilacTip: '#d398f4',
    gold: '#e8bd55',
    goldBright: '#fce396',
    skyBlue: '#8ecdf8',
    iceBlue: '#c4ecff',
    pulpEdge: '#eee6ff',
    fiber: 'rgba(235, 224, 255, 0.90)',
  });

  const TIMING = Object.freeze({
    CUP_DROP_START: 0.04,
    CUP_DROP_END: 0.58,
    CAT_RUN_START: 0.44,
    CAT_RUN_END: 1.18,
    CUP_TAP: 1.28,
    CUP_TIP: 1.56,
    SPILL_START: 1.82,
    CODE_FULL: 3.40,
    SLASH1_START: 3.54,
    SLASH1_END: 4.24,
    SLASH2_START: 4.28,
    SLASH2_END: 5.00,
    TEAR_START: 5.05,
    TEAR_END: 6.32,
    BLINK_START: 6.22,
    TOTAL: 7.75,
  });

  // 7 large thin white 「极其」 woven across the Gemini code ocean
  const WHITE_JIQI_SLOTS = Object.freeze([
    { x: 0.14, y: 0.18, scale: 1.00 },
    { x: 0.43, y: 0.13, scale: 0.94 },
    { x: 0.77, y: 0.20, scale: 1.06 },
    { x: 0.21, y: 0.51, scale: 1.00 },
    { x: 0.64, y: 0.47, scale: 0.97 },
    { x: 0.15, y: 0.80, scale: 1.03 },
    { x: 0.80, y: 0.77, scale: 1.06 },
  ]);

  // 12 subtle deep-purple 「对不起」 (no halo, slightly lighter deep violet, faintly discoverable in the code sea)
  const DEEP_PURPLE_SORRY_SLOTS = Object.freeze([
    { x: 0.07, y: 0.28, scale: 0.96 },
    { x: 0.25, y: 0.16, scale: 1.00 },
    { x: 0.48, y: 0.24, scale: 0.96 },
    { x: 0.70, y: 0.14, scale: 0.98 },
    { x: 0.85, y: 0.32, scale: 0.96 },
    { x: 0.12, y: 0.44, scale: 1.00 },
    { x: 0.35, y: 0.39, scale: 1.02 },
    { x: 0.62, y: 0.37, scale: 0.98 },
    { x: 0.09, y: 0.67, scale: 0.98 },
    { x: 0.33, y: 0.72, scale: 1.04 },
    { x: 0.56, y: 0.64, scale: 1.04 },
    { x: 0.80, y: 0.60, scale: 0.98 },
  ]);

  const BLINK_STARS = Object.freeze([
    { ang: -2.65, spd: 96,  g: 45, size: 3.2, color: '#e8bd55', delay: 0.00, life: 0.98 },
    { ang: -0.45, spd: 100, g: 45, size: 3.3, color: '#9d8df2', delay: 0.01, life: 1.00 },
    { ang: -1.95, spd: 110, g: 52, size: 2.9, color: '#8ecdf8', delay: 0.02, life: 0.94 },
    { ang: -1.18, spd: 114, g: 52, size: 3.0, color: '#fce396', delay: 0.02, life: 0.96 },
    { ang: -1.57, spd: 126, g: 56, size: 2.9, color: '#ffffff', delay: 0.03, life: 0.90 },
    { ang:  2.95, spd: 86,  g: 36, size: 2.6, color: '#d398f4', delay: 0.04, life: 0.92 },
    { ang:  0.18, spd: 88,  g: 36, size: 2.7, color: '#8ecdf8', delay: 0.04, life: 0.92 },
    { ang: -2.30, spd: 72,  g: 40, size: 2.4, color: '#c4ecff', delay: 0.06, life: 0.86 },
    { ang: -0.82, spd: 74,  g: 40, size: 2.4, color: '#e8bd55', delay: 0.06, life: 0.86 },
    { ang:  2.42, spd: 66,  g: 28, size: 2.2, color: '#9d8df2', delay: 0.08, life: 0.84 },
    { ang:  0.72, spd: 66,  g: 28, size: 2.2, color: '#d398f4', delay: 0.08, life: 0.84 },
    { ang: -1.35, spd: 60,  g: 30, size: 2.1, color: '#ffffff', delay: 0.11, life: 0.80 },
  ]);

  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); }
  function hash2(a, b) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123; return x - Math.floor(x); }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function easeOutCubic(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function easeOutBack(x) { x = clamp(x, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function isValidRect(r) { return Boolean(r && Number.isFinite(r.width) && Number.isFinite(r.height) && r.width > 8 && r.height > 8); }

  function drawGeminiStarFallback(ctx, x, y, s, color, alpha) {
    if (alpha <= 0.02 || s <= 0.5) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    const arm = Math.max(1.5, Math.round(s));
    const len = Math.max(3, Math.round(s * 3.4));
    ctx.fillRect(Math.round(x - arm * 0.5), Math.round(y - len * 0.5), arm, len);
    ctx.fillRect(Math.round(x - len * 0.5), Math.round(y - arm * 0.5), len, arm);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = alpha * 0.86;
    const core = Math.max(1, Math.round(arm * 0.88));
    ctx.fillRect(Math.round(x - core * 0.5), Math.round(y - core * 0.5), core, core);
    ctx.restore();
  }

  function measureTargets(doc, W, H) {
    let compRect = null;
    try {
      const el = doc.querySelector('[data-ag-cs-crab-anchor]') || doc.querySelector('[data-testid="agent-input-box"]');
      if (el && typeof el.getBoundingClientRect === 'function') {
        const r = el.getBoundingClientRect();
        if (isValidRect(r) && r.width >= 160 && r.bottom > 40 && r.top < H) compRect = r;
      }
    } catch {}

    const cupR = clamp(Math.round(Math.min(W, H) * 0.052), 30, 42);
    let cupX = compRect ? clamp(compRect.left + cupR + 28, cupR + 24, W - cupR - 140) : Math.round(W * 0.34);
    let cupY = compRect ? clamp(compRect.top - cupR - 12, cupR + 36, H - cupR - 80) : Math.max(cupR + 40, H - 150);

    let crabX = compRect ? compRect.right - 36 : Math.round(W * 0.72);
    let crabY = compRect ? compRect.top - 16 : H - 120;
    let crabScale = clamp(W / 380, 2.6, 3.6);
    try {
      const crabEl = doc.querySelector('.ag-cs-crab .ag-cs-crab-sprite') || doc.querySelector('.ag-cs-crab');
      if (crabEl && typeof crabEl.getBoundingClientRect === 'function') {
        const cr = crabEl.getBoundingClientRect();
        if (isValidRect(cr) && cr.right > 0 && cr.left < W && cr.bottom > 0 && cr.top < H) {
          crabX = cr.left + cr.width * 0.5;
          crabY = cr.top + cr.height * 0.58;
          crabScale = clamp(cr.width / 14.5, 2.4, 4.0);
        }
      }
    } catch {}

    const catScale = 3.2;
    let catX = crabX - 78;
    let catY = (compRect ? compRect.top : crabY + 14) - catScale * 5.5;
    try {
      const catEl = doc.querySelector('.ag-gc-gemini-cat');
      if (catEl && typeof catEl.getBoundingClientRect === 'function') {
        const kr = catEl.getBoundingClientRect();
        if (isValidRect(kr) && kr.right > 0 && kr.left < W && kr.bottom > 0 && kr.top < H) {
          catX = kr.left + kr.width * 0.47;
          catY = kr.bottom - catScale * 5.5 - 1;
        }
      }
    } catch {}

    // Ensure cup stays comfortably left of Cat's perch
    if (cupX > catX - cupR - 86) {
      cupX = Math.max(cupR + 24, catX - cupR - 96);
    }

    return { cupX, cupY, cupR, crabX, crabY, crabScale, catX, catY, catScale };
  }

  function canRunTeardown(win, doc) {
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
        typeof ctx.ellipse !== 'function' ||
        typeof ctx.stroke !== 'function'
      ) return false;
    } catch { return false; }
    return true;
  }

  // Draw Gemini Cat with optional extended 3-claw slashing pose / smug half-lidded eyes!
  function drawTeardownCat(ctx, catMod, cx, cy, p, t, opts = {}) {
    const {
      facing = 1, rot = 0, sx = 1, sy = 1, alpha = 1,
      pose = 'idle', smug = false, pawReach = 0,
    } = opts;
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    if (catMod && typeof catMod.drawGeminiCat === 'function') {
      const mood = pose === 'hop' ? 'hop' : pose === 'happy' || pose === 'jump' ? 'happy' : pose === 'wave' ? 'wave' : 'idle';
      const armsOverride = pose === 'jump' || pose === 'happy' ? 'up' : pose === 'wave' ? 'wave' : 'idle';
      catMod.drawGeminiCat(ctx, cx, cy, p, t, {
        mood,
        facing,
        rot,
        squashX: sx,
        squashY: sy,
        hopPhase: t * 18,
        armsOverride,
        happyEyesOverride: pose === 'happy' || pose === 'jump',
      });
    }

    // Overlay expressive extras (smug eyelids, pushing paw, or extended gleaming 3-claw slash paw!)
    if (pose === 'push' || pose === 'slash' || smug) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(facing * sx, sy);
      const r = (gx, gy, gw, gh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(gx * p), Math.round(gy * p), Math.round(gw * p), Math.round(gh * p));
      };
      if (smug && pose !== 'happy' && pose !== 'jump') {
        r(-3.8, -2.4, 2.1, 0.72, '#3b1c4a');
        r(1.3, -2.4, 2.1, 0.72, '#3b1c4a');
      }
      if (pose === 'push') {
        r(4.8, -1.2, 3.6, 2.0, '#fae0f8');
      } else if (pose === 'slash') {
        const ext = 2.6 + pawReach * 2.0;
        r(4.8, -1.9, ext, 2.5, '#eeaee9');
        r(4.8 + ext - 0.6, -1.7, 1.4, 0.65, '#ffffff');
        r(4.8 + ext - 0.2, -0.7, 1.7, 0.65, PAL.goldBright);
        r(4.8 + ext - 0.6,  0.3, 1.4, 0.65, '#ffffff');
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function playCatTeardownTransition(opts) {
    const win = (opts && (opts.window || opts.win)) || (typeof window !== 'undefined' ? window : null);
    const doc = (opts && (opts.document || opts.doc)) || (typeof document !== 'undefined' ? document : null);
    const showCat = opts?.showCat !== false;
    const onStyleSwitchReady = typeof opts?.onStyleSwitchReady === 'function' ? opts.onStyleSwitchReady : () => {};
    const onFinish = typeof opts?.onFinish === 'function' ? opts.onFinish : () => {};
    const catMod = (opts && opts.catMod) || globalThis.__agGcGeminiCat;
    const maxFrameDt = typeof opts?.maxFrameDt === 'number' && opts.maxFrameDt >= 0 ? opts.maxFrameDt : DEFAULT_MAX_FRAME_DT;
    const drawStar = (catMod && typeof catMod.drawGeminiStar === 'function') ? catMod.drawGeminiStar : drawGeminiStarFallback;

    if (!canRunTeardown(win, doc)) {
      try { onStyleSwitchReady(); } catch {}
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
      `html[${ACTIVE_CAT_ATTR}="1"] .ag-gc-gemini-cat{visibility:hidden!important;}` +
      `.ag-gc-td-skip-zone{position:fixed;top:38px;right:14px;width:124px;height:44px;display:flex;align-items:flex-start;justify-content:flex-end;pointer-events:auto;z-index:2;}` +
      `.ag-gc-td-skip-btn{opacity:0;transform:translateY(-3px);transition:opacity 180ms ease,transform 180ms ease,background-color 150ms ease;pointer-events:auto;cursor:pointer;border:1px solid rgba(185,162,248,0.35);background:rgba(25,22,43,0.88);color:#eee6ff;border-radius:999px;padding:5px 12px;font:600 12px/1.2 system-ui,-apple-system,"Microsoft YaHei",sans-serif;box-shadow:0 4px 14px rgba(10,6,22,0.28);backdrop-filter:blur(8px);}` +
      `.ag-gc-td-skip-zone:hover .ag-gc-td-skip-btn,.ag-gc-td-skip-btn:focus-visible{opacity:1;transform:translateY(0);}` +
      `.ag-gc-td-skip-btn:hover{background:#2d2254;border-color:#e8bd55;color:#fce396;}`;
    host.appendChild(scopedStyle);

    const veilCanvas = doc.createElement('canvas');
    const fxCanvas = doc.createElement('canvas');
    const canvasCss = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
    veilCanvas.style.cssText = canvasCss;
    fxCanvas.style.cssText = canvasCss;
    host.appendChild(veilCanvas);
    host.appendChild(fxCanvas);

    const skipZone = doc.createElement('div');
    skipZone.className = 'ag-gc-td-skip-zone';
    const skipBtn = doc.createElement('button');
    skipBtn.className = 'ag-gc-td-skip-btn';
    skipBtn.type = 'button';
    skipBtn.textContent = '跳过动画';
    skipBtn.setAttribute('aria-label', '跳过猫猫拆家动画');
    skipZone.appendChild(skipBtn);
    host.appendChild(skipZone);
    doc.body.appendChild(host);

    const veilCtx = veilCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!veilCtx || !fxCtx) {
      try { host.remove(); } catch {}
      try { onStyleSwitchReady(); } catch {}
      try { onFinish(); } catch {}
      return { cancel() {}, active: false };
    }

    const codeSpaceBuf = doc.createElement('canvas');
    const codeSpaceCtx = codeSpaceBuf.getContext('2d');
    const slashedCodeBuf = doc.createElement('canvas');
    const slashedCodeCtx = slashedCodeBuf.getContext('2d');

    const RAY_SEGS = 28;
    let W = 1024, H = 720, DPR = 1;
    let targets = null;
    let rayProfiles = { tr: [], bl: [], tl: [], br: [] };
    let spillDrops = [];
    let tearShreds = [];
    let codeBakeStage = 0;

    function getSlashGeom() {
      return {
        cx: W * 0.5,
        cy: H * 0.5,
        s1: { x1: W, y1: 0, x2: 0, y2: H },
        s2: { x1: 0, y1: 0, x2: W, y2: H },
      };
    }

    function drawOuterScratchMarksOnly(c, x1, y1, x2, y2, seedBase) {
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const offsetD = clamp(Math.round(Math.min(W, H) * 0.068), 24, 52);
      for (const o of [{ d: -offsetD, trim: 0.10, k: 0 }, { d: offsetD, trim: 0.10, k: 2 }]) {
        const sx = x1 + dx * o.trim + nx * o.d, sy = y1 + dy * o.trim + ny * o.d;
        const ex = x1 + dx * (1 - o.trim) + nx * o.d, ey = y1 + dy * (1 - o.trim) + ny * o.d;
        const segs = 20;
        c.save();
        c.strokeStyle = 'rgba(238, 230, 255, 0.68)';
        c.lineWidth = 2.2;
        c.beginPath();
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const jitter = (hash(seedBase + o.k * 53 + i * 11.7) - 0.5) * 4.5 * Math.sin(u * Math.PI);
          const px = sx + (ex - sx) * u + nx * jitter;
          const py = sy + (ey - sy) * u + ny * jitter;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
        c.restore();
      }
    }

    function bakeCodeStage(stage) {
      const pw = Math.round(W * DPR), ph = Math.round(H * DPR);
      if (stage === 0 && codeBakeStage < 1) {
        codeBakeStage = 1;
        codeSpaceBuf.width = pw; codeSpaceBuf.height = ph;
        if (codeSpaceCtx) {
          const c = codeSpaceCtx;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.scale(DPR, DPR);

        // Rich theme-purple & deep-purple backdrop (Gemini anime reference palette)
        const bg = c.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0.00, '#30245c');
        bg.addColorStop(0.38, '#231d44');
        bg.addColorStop(0.72, '#1a1632');
        bg.addColorStop(1.00, '#2b2254');
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);

        const g1 = c.createRadialGradient(W * 0.30, H * 0.66, 16, W * 0.32, H * 0.62, W * 0.52);
        g1.addColorStop(0, 'rgba(157, 141, 242, 0.44)');
        g1.addColorStop(0.55, 'rgba(121, 88, 190, 0.20)');
        g1.addColorStop(1, 'rgba(25, 22, 43, 0)');
        c.fillStyle = g1; c.fillRect(0, 0, W, H);

        const g2 = c.createRadialGradient(W * 0.72, H * 0.32, 12, W * 0.72, H * 0.32, W * 0.44);
        g2.addColorStop(0, 'rgba(142, 205, 248, 0.24)');
        g2.addColorStop(0.45, 'rgba(196, 148, 245, 0.22)');
        g2.addColorStop(1, 'rgba(25, 22, 43, 0)');
        c.fillStyle = g2; c.fillRect(0, 0, W, H);

        // Layer 1: Dense background code matrix (measure actual glyph advance so right edge never clips)
        const ch = W > 1100 ? 14.0 : 11.5;
        const fs1 = W > 1100 ? 11 : 9.5;
        c.textBaseline = 'top';
        c.font = `600 ${fs1}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        let charW = fs1 * 0.52;
        if (typeof c.measureText === 'function') {
          try {
            const mw = c.measureText('0a1b2c3d4e').width / 10;
            if (Number.isFinite(mw) && mw >= 3) charW = Math.min(charW, mw * 0.92);
          } catch {}
        }
        const cols1 = Math.ceil((W + 24) / charW) + 6;
        for (let row = 0, y = 2; y < H + ch; row++, y += ch) {
          let line = '';
          for (let col = 0; col < cols1; col++) {
            const h = hash2(col * 1.47 + 0.5, row * 2.51 + 0.9);
            line += h > 0.14 ? GLYPHS[Math.floor(h * GLYPHS.length)] : ' ';
          }
          c.fillStyle = row % 4 === 0 ? 'rgba(121, 88, 190, 0.42)' : 'rgba(157, 141, 242, 0.34)';
          c.fillText(line, 2, y);
        }

        // Layer 2: Highlighted code clusters (theme purple + deep purple + sparse gold + light sky blue)
        const clusterCount = clamp(Math.floor((W * H) / 1400), 150, 320);
        const fs2 = W > 1100 ? 13 : 11.5;
        c.font = `700 ${fs2}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        for (let i = 0; i < clusterCount; i++) {
          const x = hash(i * 19.3 + 2) * (W - 26);
          const y = hash(i * 43.7 + 7) * (H - 16);
          const len = 3 + Math.floor(hash(i * 67.1) * 8);
          let seg = '';
          for (let k = 0; k < len; k++) seg += GLYPHS[Math.floor(hash2(i * 1.7 + k, k * 5.3) * GLYPHS.length)];
          const roll = hash(i * 89.3);
          if (roll > 0.93) c.fillStyle = 'rgba(142, 205, 248, 0.88)';
          else if (roll > 0.83) c.fillStyle = 'rgba(232, 189, 85, 0.88)';
          else if (roll > 0.65) c.fillStyle = 'rgba(121, 88, 190, 0.78)';
          else if (roll > 0.30) c.fillStyle = 'rgba(166, 141, 243, 0.86)';
          else c.fillStyle = 'rgba(211, 152, 244, 0.82)';
          c.fillText(seg, x, y);
        }

        // Hidden Easter Egg A: 12 subtle deep-purple 「对不起」 (no halo, slightly lighter deep violet)
        const sorryBase = clamp(Math.round(Math.min(W, H) * 0.036), 16, 22);
        for (let i = 0; i < DEEP_PURPLE_SORRY_SLOTS.length; i++) {
          const slot = DEEP_PURPLE_SORRY_SLOTS[i];
          const sx = Math.round(slot.x * W), sy = Math.round(slot.y * H);
          c.save();
          c.font = `600 ${Math.round(sorryBase * slot.scale)}px "Microsoft YaHei", "PingFang SC", system-ui, sans-serif`;
          c.fillStyle = 'rgba(112, 78, 186, 0.78)';
          c.fillText('对不起', sx, sy);
          c.restore();
        }

        // Hidden Easter Egg B: 7 large thin-weight white 「极其」 woven cleanly into the code sea!
        const jiqiBase = clamp(Math.round(Math.min(W, H) * 0.044), 19, 28);
        for (let i = 0; i < WHITE_JIQI_SLOTS.length; i++) {
          const slot = WHITE_JIQI_SLOTS[i];
          const sx = Math.round(slot.x * W), sy = Math.round(slot.y * H);
          c.save();
          c.font = `300 ${Math.round(jiqiBase * slot.scale)}px "Microsoft YaHei", "PingFang SC", system-ui, sans-serif`;
          c.fillStyle = 'rgba(255, 255, 255, 0.92)';
          c.fillText('极其', sx, sy);
          c.restore();
        }

        // Subtle embedded 4-point Gemini stars & paper grain
        for (let i = 0; i < 20; i++) {
          const sx = 24 + hash(i * 127.3) * (W - 48);
          const sy = 20 + hash(i * 211.7) * (H - 40);
          const col = i % 3 === 0 ? PAL.goldBright : i % 3 === 1 ? PAL.iceBlue : PAL.lilacTip;
          drawStar(c, sx, sy, 1.7 + hash(i * 31.1) * 1.1, col, 0.56);
        }
        c.fillStyle = 'rgba(235, 226, 255, 0.04)';
        for (let i = 0; i < 420; i++) c.fillRect(hash(i * 13.9) * W, hash(i * 29.1) * H, 2, 1);
        c.restore();
        }
        return;
      }

      if (stage === 1 && codeBakeStage < 2) {
        if (codeBakeStage < 1) bakeCodeStage(0);
        codeBakeStage = 2;
        slashedCodeBuf.width = pw; slashedCodeBuf.height = ph;
        if (slashedCodeCtx) {
          const sc = slashedCodeCtx;
          sc.save();
          sc.setTransform(1, 0, 0, 1, 0, 0);
          sc.scale(DPR, DPR);
          sc.drawImage(codeSpaceBuf, 0, 0, W, H);
          const { s1, s2 } = getSlashGeom();
          drawOuterScratchMarksOnly(sc, s1.x1, s1.y1, s1.x2, s1.y2, 11);
          drawOuterScratchMarksOnly(sc, s2.x1, s2.y1, s2.x2, s2.y2, 91);
          sc.restore();
        }
      }
    }

    function prebakeNextCodeStage() {
      if (codeBakeStage === 0) bakeCodeStage(0);
      else if (codeBakeStage === 1) bakeCodeStage(1);
    }

    function ensureCodeBaked() {
      if (codeBakeStage < 1) bakeCodeStage(0);
      if (codeBakeStage < 2) bakeCodeStage(1);
    }

    function initGeometry() {
      W = Math.max(300, win.innerWidth || doc.documentElement.clientWidth || 1024);
      H = Math.max(220, win.innerHeight || doc.documentElement.clientHeight || 720);
      DPR = Math.min(win.devicePixelRatio || 1, 2);
      veilCanvas.width = Math.round(W * DPR);
      veilCanvas.height = Math.round(H * DPR);
      fxCanvas.width = Math.round(W * DPR);
      fxCanvas.height = Math.round(H * DPR);

      const makeRay = (seed) => {
        const arr = [];
        const amp = clamp(Math.min(W, H) * 0.012, 4, 11);
        for (let i = 0; i <= RAY_SEGS; i++) {
          const u = i / RAY_SEGS;
          const env = i === 0 ? 0 : Math.min(1, u * 4);
          arr.push((Math.sin(u * Math.PI * 5 + seed) * (amp * 0.65) + (hash(seed + i * 17.3) - 0.5) * amp * 1.3) * env);
        }
        return arr;
      };
      rayProfiles = { tr: makeRay(11), bl: makeRay(37), tl: makeRay(73), br: makeRay(109) };

      spillDrops = [];
      for (let i = 0; i < 48; i++) {
        spillDrops.push({
          ang: -Math.PI * 0.85 + hash(i * 17.1) * (Math.PI * 1.15),
          spd: Math.max(W, H) * (0.22 + hash(i * 31.7) * 0.42),
          delay: hash(i * 47.3) * 0.48,
          glyph: GLYPHS[Math.floor(hash(i * 61.9) * GLYPHS.length)],
          kind: i % 9 === 0 ? 'gold' : i % 6 === 0 ? 'blue' : i % 2 === 0 ? 'theme' : 'lilac',
          size: 11 + Math.floor(hash(i * 73.1) * 5),
        });
      }

      tearShreds = [];
      for (let i = 0; i < 38; i++) {
        const ang = (i / 38) * Math.PI * 2 + (hash(i * 29.1) - 0.5) * 0.35;
        tearShreds.push({
          r0: 18 + hash(i * 19.3) * Math.min(W, H) * 0.40,
          ang,
          delay: hash(i * 41.7) * 0.36,
          spd: Math.max(W, H) * (0.12 + hash(i * 59.3) * 0.22),
          w: 7 + Math.floor(hash(i * 83.7) * 12),
          h: 5 + Math.floor(hash(i * 97.1) * 7),
          rotSpd: (hash(i * 109.3) - 0.5) * 10,
          color: i % 7 === 0 ? PAL.gold : i % 5 === 0 ? PAL.skyBlue : i % 2 === 0 ? PAL.themePurple : PAL.deepMid,
          glyph: GLYPHS[Math.floor(hash(i * 113.7) * GLYPHS.length)],
        });
      }

      codeBakeStage = 0;
      targets = measureTargets(doc, W, H);
    }

    function drawTopDownTippingCup(c, cx, cy, R, tipAngle, enterP, t, alpha) {
      if (alpha <= 0.02 || enterP <= 0.01) return { mouthX: cx, mouthY: cy };
      const cupLen = R * 1.8;
      const phi = clamp(tipAngle, 0, Math.PI * 0.5);
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const dirAng = -Math.PI * 0.86;

      let scale = 1, dropOffY = 0, enterAlpha = 1;
      if (enterP < 1) {
        if (enterP < 0.65) {
          const dp = easeOutCubic(enterP / 0.65);
          scale = 1.58 - dp * 0.66;
          dropOffY = -(1 - dp) * 34;
          enterAlpha = clamp(dp * 1.6, 0, 1);
        } else {
          const bp = (enterP - 0.65) / 0.35;
          scale = 0.92 + easeOutBack(bp) * 0.08;
        }
      }

      if (enterP >= 0.58 && enterP < 1.0) {
        const rp = (enterP - 0.58) / 0.42;
        c.save();
        c.strokeStyle = `rgba(232, 189, 85, ${((1 - rp) * 0.80).toFixed(3)})`;
        c.lineWidth = Math.max(1, 3.0 * (1 - rp));
        c.beginPath(); c.arc(cx, cy, R + 3 + easeOutCubic(rp) * 32, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = `rgba(142, 205, 248, ${((1 - rp) * 0.58).toFixed(3)})`;
        c.lineWidth = 1.6;
        c.beginPath(); c.arc(cx, cy, R + 9 + easeOutCubic(rp) * 44, 0, Math.PI * 2); c.stroke();
        drawStar(c, cx + R + 10 + rp * 12, cy - R * 0.6 - rp * 10, 2.8, PAL.goldBright, 1 - rp);
        drawStar(c, cx - R - 8 - rp * 10, cy + R * 0.5 + rp * 8, 2.4, PAL.iceBlue, 1 - rp);
        c.restore();
      }

      c.save();
      c.globalAlpha = alpha * enterAlpha;
      c.translate(cx, cy + dropOffY);
      c.scale(scale, scale);
      c.rotate(dirAng);

      const mouthX = sinP * cupLen * 0.85;
      const baseX = -sinP * cupLen * 0.28;
      const rx = Math.max(4.8, R * cosP);

      const shScale = enterP < 0.65 ? 1.25 - (enterP / 0.65) * 0.25 : 1;
      c.save();
      c.fillStyle = `rgba(5, 3, 14, ${(0.48 * (enterP < 0.65 ? enterP / 0.65 : 1)).toFixed(3)})`;
      c.beginPath();
      c.ellipse((mouthX + baseX) * 0.5 + 5, 6, (Math.abs(mouthX - baseX) * 0.52 + rx + 4) * shScale, (R + 4.5) * shScale, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      c.save();
      c.strokeStyle = PAL.gold;
      c.lineWidth = 5.4;
      c.beginPath();
      const hx = (mouthX + baseX) * 0.48;
      c.ellipse(hx, -R - 4.5, R * 0.38, R * 0.24, 0, Math.PI, Math.PI * 2);
      c.stroke();
      c.strokeStyle = PAL.goldBright;
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(hx, -R - 5.4, R * 0.33, R * 0.20, 0, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
      c.restore();

      if (sinP > 0.03) {
        const bodyGrad = c.createLinearGradient(0, -R, 0, R);
        bodyGrad.addColorStop(0.00, '#523d8c');
        bodyGrad.addColorStop(0.26, '#302556');
        bodyGrad.addColorStop(0.54, '#1c1633');
        bodyGrad.addColorStop(0.82, '#412f75');
        bodyGrad.addColorStop(1.00, '#141026');

        c.fillStyle = bodyGrad;
        c.beginPath();
        c.ellipse(baseX, 0, rx, R, 0, Math.PI * 0.5, Math.PI * 1.5);
        c.lineTo(mouthX, -R);
        c.ellipse(mouthX, 0, rx, R, 0, -Math.PI * 0.5, Math.PI * 0.5);
        c.closePath();
        c.fill();

        c.strokeStyle = PAL.gold;
        c.lineWidth = 2.4;
        c.beginPath();
        c.ellipse(baseX + (mouthX - baseX) * 0.16, 0, rx * 0.96, R * 0.96, 0, Math.PI * 0.5, Math.PI * 1.5);
        c.stroke();
        if (sinP > 0.30) {
          drawStar(c, (baseX + mouthX) * 0.45, 0, 3.8 * sinP, PAL.goldBright, sinP * 0.94);
        }
      }

      c.fillStyle = PAL.deepMid;
      c.beginPath();
      c.ellipse(mouthX, 0, rx + 3.8, R + 3.8, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = PAL.gold;
      c.lineWidth = 3.2;
      c.stroke();

      c.save();
      c.beginPath();
      c.ellipse(mouthX, 0, Math.max(2.6, rx - 2.0), R - 2.2, 0, 0, Math.PI * 2);
      c.clip();
      const liqGrad = c.createRadialGradient(mouthX - 4, -4, 3, mouthX, 0, R);
      liqGrad.addColorStop(0.00, '#b298fa');
      liqGrad.addColorStop(0.40, '#6244b0');
      liqGrad.addColorStop(0.80, '#251b4a');
      liqGrad.addColorStop(1.00, '#140f29');
      c.fillStyle = liqGrad;
      c.fillRect(mouthX - R - 4, -R - 4, (R + 4) * 2, (R + 4) * 2);

      c.strokeStyle = 'rgba(142, 205, 248, 0.60)';
      c.lineWidth = 1.6;
      const ripR1 = ((t * 17) % (R - 4)) + 4;
      const ripR2 = ((t * 17 + R * 0.5) % (R - 4)) + 4;
      c.beginPath(); c.ellipse(mouthX, 0, ripR1 * Math.max(0.25, cosP), ripR1, 0, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = alpha * enterAlpha * 0.45;
      c.beginPath(); c.ellipse(mouthX, 0, ripR2 * Math.max(0.25, cosP), ripR2, 0, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = alpha * enterAlpha;

      // Classic glowing code glyphs inside the cup liquid!
      c.fillStyle = PAL.iceBlue;
      c.font = '700 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      c.fillText('01', mouthX - 10 * cosP, -4);
      c.fillStyle = PAL.goldBright;
      c.fillText('✦', mouthX + 4 * cosP, 9);
      c.fillStyle = '#ffffff';
      c.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      c.fillText('{}', mouthX - 5 * cosP, 12);
      c.restore();

      c.strokeStyle = 'rgba(255, 248, 210, 0.90)';
      c.lineWidth = 2.2;
      c.beginPath();
      c.ellipse(mouthX, 0, rx + 2.6, R + 2.6, 0, -2.25, -0.95);
      c.stroke();

      c.restore();
      return {
        mouthX: cx + Math.cos(dirAng) * mouthX,
        mouthY: cy + Math.sin(dirAng) * mouthX,
      };
    }

    function buildRayPoints(cx, cy, tx, ty, profile) {
      const dx = tx - cx, dy = ty - cy;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const pts = [];
      for (let i = 0; i <= RAY_SEGS; i++) {
        const u = i / RAY_SEGS;
        const off = profile[i] || 0;
        pts.push({ x: cx + dx * u + nx * off, y: cy + dy * u + ny * off });
      }
      return pts;
    }

    // Draw a realistic 3D tension outward-curled paper lip along a torn edge polyline.
    // `normals` is an array of unit vectors pointing AWAY from the torn void (back onto the intact paper face).
    function drawTensionCurlRibbon(c, pts, normals, widths, alpha) {
      const n = pts.length;
      if (n < 2 || alpha <= 0.02) return;

      const offsetPts = (scaleFactor, extraJitter = 0) => {
        const out = new Array(n);
        for (let i = 0; i < n; i++) {
          const w = widths[i] * scaleFactor + extraJitter;
          out[i] = { x: pts[i].x + normals[i].x * w, y: pts[i].y + normals[i].y * w };
        }
        return out;
      };

      const traceBand = (innerPts, outerPts) => {
        c.beginPath();
        c.moveTo(innerPts[0].x, innerPts[0].y);
        for (let i = 1; i < n; i++) c.lineTo(innerPts[i].x, innerPts[i].y);
        for (let i = n - 1; i >= 0; i--) c.lineTo(outerPts[i].x, outerPts[i].y);
        c.closePath();
      };

      const outerLip = offsetPts(1.0);
      const shadowLip = offsetPts(1.42, 1.5);
      const creaseEnd = offsetPts(0.28);
      const hiStart = offsetPts(0.30);
      const hiEnd = offsetPts(0.74);
      const coreStart = offsetPts(0.43);
      const coreEnd = offsetPts(0.60);

      c.save();

      // 1. Soft cast shadow thrown by the curled paper lip onto the dark-purple front sheet
      c.globalAlpha = alpha * 0.54;
      c.fillStyle = '#070316';
      traceBand(pts, shadowLip);
      c.fill();

      // 2. Pale lavender-ivory paper underside (rolled outward back over the sheet)
      c.globalAlpha = alpha * 0.96;
      c.fillStyle = '#cfc1f2';
      traceBand(pts, outerLip);
      c.fill();

      // 3. Deep inner fold-crease shadow hugging the torn edge
      c.globalAlpha = alpha * 0.68;
      c.fillStyle = '#47337c';
      traceBand(pts, creaseEnd);
      c.fill();

      // 4. Cylindrical specular highlight ridge along the curved roll
      c.globalAlpha = alpha * 0.86;
      c.fillStyle = '#f8f2ff';
      traceBand(hiStart, hiEnd);
      c.fill();

      c.globalAlpha = alpha * 0.72;
      c.fillStyle = '#ffffff';
      traceBand(coreStart, coreEnd);
      c.fill();

      // 5. Subtle diagonal paper-tension stress wrinkles across the curled roll
      c.globalAlpha = alpha * 0.30;
      c.strokeStyle = '#6f59aa';
      c.lineWidth = 0.95;
      c.beginPath();
      for (let i = 2; i < n - 2; i += 2) {
        if (widths[i] < 4.5) continue;
        c.moveTo(pts[i].x + normals[i].x * (widths[i] * 0.14), pts[i].y + normals[i].y * (widths[i] * 0.14));
        const j = Math.min(n - 1, i + 1);
        c.lineTo(pts[j].x + normals[j].x * (widths[j] * 0.90), pts[j].y + normals[j].y * (widths[j] * 0.90));
      }
      c.stroke();

      // 6. Crisp outer rolled rim (ragged pale paper lip + subtle underside edge shadow)
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.globalAlpha = alpha * 0.42;
      c.strokeStyle = '#1b1138';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(outerLip[0].x + normals[0].x * 0.8, outerLip[0].y + normals[0].y * 0.8);
      for (let i = 1; i < n; i++) c.lineTo(outerLip[i].x + normals[i].x * 0.8, outerLip[i].y + normals[i].y * 0.8);
      c.stroke();

      c.globalAlpha = alpha * 0.95;
      c.strokeStyle = PAL.pulpEdge;
      c.lineWidth = 1.65;
      c.beginPath();
      c.moveTo(outerLip[0].x, outerLip[0].y);
      for (let i = 1; i < n; i++) c.lineTo(outerLip[i].x, outerLip[i].y);
      c.stroke();

      c.restore();
    }

    // Carve a 3-claw jagged rip set directly out of veilCtx (via destination-out!) so REAL native AGY DOM peeks through!
    function carveTripleClawRips(vCtx, fCtx, x1, y1, x2, y2, progress, seedBase) {
      if (progress <= 0.01) return null;
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const offsetD = clamp(Math.round(Math.min(W, H) * 0.068), 24, 52);

      const offsets = [
        { d: -offsetD, trim: 0.10, delay: 0.00 },
        { d:        0, trim: 0.04, delay: 0.04 },
        { d:  offsetD, trim: 0.10, delay: 0.08 },
      ];
      let leadPt = null;

      for (let k = 0; k < 3; k++) {
        const o = offsets[k];
        const lp = clamp((progress - o.delay) / 0.68, 0, 1);
        if (lp <= 0.01) continue;
        const uEnd = o.trim + (1 - o.trim * 2) * easeOutCubic(lp);
        const sx = x1 + dx * o.trim + nx * o.d;
        const sy = y1 + dy * o.trim + ny * o.d;
        const ex = x1 + dx * uEnd + nx * o.d;
        const ey = y1 + dy * uEnd + ny * o.d;
        if (k === 1) leadPt = { x: ex, y: ey, lp };

        const sdx = ex - sx, sdy = ey - sy;
        const segs = 20;
        const maxGap = (k === 1 ? 11.5 : 7.5) * easeOutCubic(lp);
        const maxCurl = (k === 1 ? 13.0 : 7.8) * easeOutCubic(lp);
        const upper = [], lower = [];
        const upperNorms = [], lowerNorms = [];
        const upperWidths = [], lowerWidths = [];
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const env = Math.sin(u * Math.PI);
          const rA = (hash(seedBase + k * 53 + i * 11.7) - 0.5) * 5.2 * env;
          const rB = (hash(seedBase + 200 + k * 53 + i * 17.3) - 0.5) * 5.2 * env;
          const bx = sx + sdx * u, by = sy + sdy * u;
          upper.push({ x: bx + nx * (maxGap * env + rA), y: by + ny * (maxGap * env + rA) });
          lower.push({ x: bx - nx * (maxGap * env + rB), y: by - ny * (maxGap * env + rB) });
          upperNorms.push({ x: nx, y: ny });
          lowerNorms.push({ x: -nx, y: -ny });
          const rippleA = 0.78 + 0.28 * Math.sin(u * Math.PI * 5 + seedBase + k * 2.1) + (hash(seedBase + k * 71 + i * 13.1) - 0.5) * 0.24;
          const rippleB = 0.78 + 0.28 * Math.sin(u * Math.PI * 5 + seedBase + k * 3.7 + 1.3) + (hash(seedBase + 300 + k * 71 + i * 19.7) - 0.5) * 0.24;
          upperWidths.push(Math.max(0, maxCurl * Math.pow(env, 0.82) * rippleA));
          lowerWidths.push(Math.max(0, maxCurl * Math.pow(env, 0.82) * rippleB));
        }

        // Punch transparent hole in veilCanvas -> real native AGY UI shows through!
        vCtx.save();
        vCtx.globalCompositeOperation = 'destination-out';
        vCtx.fillStyle = '#000000';
        vCtx.beginPath();
        vCtx.moveTo(upper[0].x, upper[0].y);
        for (let i = 1; i <= segs; i++) vCtx.lineTo(upper[i].x, upper[i].y);
        for (let i = segs; i >= 0; i--) vCtx.lineTo(lower[i].x, lower[i].y);
        vCtx.closePath();
        vCtx.fill();
        vCtx.restore();

        // Draw outward-curled paper tension lips rolled back along both sides of each claw rip!
        const curlAlpha = clamp(lp * 1.4, 0, 1);
        drawTensionCurlRibbon(fCtx, upper, upperNorms, upperWidths, curlAlpha * (k === 1 ? 0.96 : 0.84));
        drawTensionCurlRibbon(fCtx, lower, lowerNorms, lowerWidths, curlAlpha * (k === 1 ? 0.96 : 0.84));

        // Draw crisp torn-paper pulp rim + stretching fibers + claw glint onto fxCanvas!
        fCtx.save();
        fCtx.strokeStyle = PAL.pulpEdge;
        fCtx.lineWidth = 1.6;
        fCtx.beginPath();
        fCtx.moveTo(upper[0].x, upper[0].y);
        for (let i = 1; i <= segs; i++) fCtx.lineTo(upper[i].x, upper[i].y);
        fCtx.moveTo(lower[0].x, lower[0].y);
        for (let i = 1; i <= segs; i++) fCtx.lineTo(lower[i].x, lower[i].y);
        fCtx.stroke();

        fCtx.strokeStyle = PAL.fiber;
        fCtx.lineWidth = 1.1;
        fCtx.globalAlpha = 0.72;
        fCtx.beginPath();
        for (let i = 3; i < segs - 2; i += 3) {
          if (hash(seedBase + k * 31 + i * 7) > 0.35) {
            fCtx.moveTo(upper[i].x, upper[i].y);
            fCtx.lineTo(lower[i + 1].x, lower[i + 1].y);
          }
        }
        fCtx.stroke();

        const glint = clamp(1 - (progress - o.delay) * 1.35, 0, 0.92);
        if (glint > 0.02) {
          fCtx.globalAlpha = glint;
          fCtx.strokeStyle = k === 1 ? PAL.goldBright : PAL.iceBlue;
          fCtx.lineWidth = k === 1 ? 3.5 : 2.2;
          fCtx.beginPath(); fCtx.moveTo(sx, sy); fCtx.lineTo(ex, ey); fCtx.stroke();
        }
        fCtx.restore();
      }
      return leadPt;
    }

    function drawXSlashPaperTear(vCtx, fCtx, openP) {
      const { cx, cy } = getSlashGeom();
      const p = easeInOutCubic(openP);

      const rayTL = buildRayPoints(cx, cy, 0, 0, rayProfiles.tl);
      const rayTR = buildRayPoints(cx, cy, W, 0, rayProfiles.tr);
      const rayBR = buildRayPoints(cx, cy, W, H, rayProfiles.br);
      const rayBL = buildRayPoints(cx, cy, 0, H, rayProfiles.bl);

      const flaps = [
        { seed: 13, dirX: 0, dirY: -1, dist: H * 0.72, rot: -0.10, pivotX: W * 0.5, pivotY: 0, rimA: rayTL, rimB: rayTR, outerPts: [{ x: W, y: -40 }, { x: 0, y: -40 }] },
        { seed: 29, dirX: 0, dirY: 1,  dist: H * 0.72, rot:  0.10, pivotX: W * 0.5, pivotY: H, rimA: rayBR, rimB: rayBL, outerPts: [{ x: 0, y: H + 40 }, { x: W, y: H + 40 }] },
        { seed: 47, dirX: -1, dirY: 0, dist: W * 0.66, rot:  0.12, pivotX: 0, pivotY: H * 0.5, rimA: rayBL, rimB: rayTL, outerPts: [{ x: -40, y: 0 }, { x: -40, y: H }] },
        { seed: 67, dirX: 1, dirY: 0,  dist: W * 0.66, rot: -0.12, pivotX: W, pivotY: H * 0.5, rimA: rayTR, rimB: rayBR, outerPts: [{ x: W + 40, y: H }, { x: W + 40, y: 0 }] },
      ];

      if (p > 0.01 && p < 0.34) {
        const fa = clamp(1 - p / 0.34, 0, 1);
        fCtx.save();
        fCtx.strokeStyle = PAL.fiber;
        fCtx.globalAlpha = fa * 0.82;
        fCtx.lineWidth = 1.3;
        fCtx.beginPath();
        for (const ray of [rayTL, rayTR, rayBR, rayBL]) {
          for (let i = 2; i < RAY_SEGS - 2; i += 3) {
            const pt = ray[i], spread = p * 66;
            fCtx.moveTo(pt.x - spread * 0.5, pt.y - spread * 0.35);
            fCtx.lineTo(pt.x + spread * 0.5, pt.y + spread * 0.35);
          }
        }
        fCtx.stroke();
        fCtx.restore();
      }

      const tensionGrow = 0.38 + 0.62 * easeOutCubic(clamp(openP * 1.45, 0, 1));
      const baseMaxCurl = clamp(Math.min(W, H) * 0.044, 18, 34) * tensionGrow;

      for (const fl of flaps) {
        const tx = fl.dirX * fl.dist * p, ty = fl.dirY * fl.dist * p;
        vCtx.save();
        vCtx.translate(fl.pivotX + tx, fl.pivotY + ty);
        vCtx.rotate(fl.rot * p);
        vCtx.translate(-fl.pivotX, -fl.pivotY);

        const traceFlapPath = (offX = 0, offY = 0) => {
          vCtx.beginPath();
          const aLast = fl.rimA[RAY_SEGS];
          vCtx.moveTo(aLast.x + offX, aLast.y + offY);
          for (let i = RAY_SEGS - 1; i >= 0; i--) vCtx.lineTo(fl.rimA[i].x + offX, fl.rimA[i].y + offY);
          for (let i = 1; i <= RAY_SEGS; i++) vCtx.lineTo(fl.rimB[i].x + offX, fl.rimB[i].y + offY);
          for (const op of fl.outerPts) vCtx.lineTo(op.x + offX, op.y + offY);
          vCtx.closePath();
        };

        vCtx.save();
        traceFlapPath(-fl.dirX * 16, -fl.dirY * 16);
        vCtx.fillStyle = 'rgba(10, 6, 22, 0.36)';
        vCtx.fill();
        vCtx.restore();

        // Build unified V-edge polyline & inward-facing normals (rolling paper back onto flap under tearing tension)
        const vPts = [];
        for (let i = RAY_SEGS; i >= 0; i--) vPts.push(fl.rimA[i]);
        for (let i = 1; i <= RAY_SEGS; i++) vPts.push(fl.rimB[i]);
        const vCount = vPts.length;
        const apexIdx = RAY_SEGS;
        const vNorms = new Array(vCount);
        const vWidths = new Array(vCount);

        const segInwardNorm = (a, b) => {
          const sdx = b.x - a.x, sdy = b.y - a.y;
          const slen = Math.hypot(sdx, sdy) || 1;
          let nnx = -sdy / slen, nny = sdx / slen;
          if (nnx * fl.dirX + nny * fl.dirY < 0) { nnx = -nnx; nny = -nny; }
          return { x: nnx, y: nny };
        };

        for (let i = 0; i < vCount; i++) {
          let nn;
          if (i === 0) {
            nn = segInwardNorm(vPts[0], vPts[1]);
          } else if (i === vCount - 1) {
            nn = segInwardNorm(vPts[vCount - 2], vPts[vCount - 1]);
          } else if (i === apexIdx) {
            const nL = segInwardNorm(vPts[apexIdx - 1], vPts[apexIdx]);
            const nR = segInwardNorm(vPts[apexIdx], vPts[apexIdx + 1]);
            const bx = nL.x + nR.x, by = nL.y + nR.y;
            const bl = Math.hypot(bx, by) || 1;
            nn = { x: bx / bl, y: by / bl };
          } else {
            nn = segInwardNorm(vPts[i - 1], vPts[i + 1]);
          }
          vNorms[i] = nn;

          // Distance from apex normalized to [0..1]: highest tearing curl near the V-apex & mid-edge!
          const distFromApex = Math.abs(i - apexIdx) / RAY_SEGS;
          const apexBoost = i === apexIdx ? 1.24 : 1.0;
          const profileEnv = (1 - distFromApex * 0.72) * (0.84 + 0.24 * Math.sin(distFromApex * Math.PI * 3.5 + fl.seed));
          const waveRipple = 1 + 0.18 * Math.sin(distFromApex * Math.PI * 7 + fl.seed * 0.7 + openP * 6) + (hash(fl.seed + i * 19.3) - 0.5) * 0.20;
          vWidths[i] = Math.max(3, baseMaxCurl * profileEnv * waveRipple * apexBoost);
        }

        vCtx.save();
        traceFlapPath();
        vCtx.clip();
        vCtx.drawImage(slashedCodeBuf, 0, 0, W, H);
        const sheen = vCtx.createRadialGradient(cx, cy, 6, cx, cy, 140);
        sheen.addColorStop(0.00, 'rgba(246, 238, 255, 0.34)');
        sheen.addColorStop(0.38, 'rgba(157, 141, 242, 0.14)');
        sheen.addColorStop(0.75, 'rgba(15, 10, 28, 0.22)');
        sheen.addColorStop(1.00, 'rgba(0, 0, 0, 0)');
        vCtx.fillStyle = sheen; vCtx.fillRect(0, 0, W, H);

        // Tension outward-curled paper lip folded smoothly onto the dark-purple flap face!
        drawTensionCurlRibbon(vCtx, vPts, vNorms, vWidths, clamp(1 - p * 0.22, 0.5, 0.98));
        vCtx.restore();

        vCtx.save();
        vCtx.strokeStyle = PAL.pulpEdge;
        vCtx.lineWidth = 2.6;
        vCtx.lineJoin = 'round';
        vCtx.beginPath();
        vCtx.moveTo(fl.rimA[RAY_SEGS].x, fl.rimA[RAY_SEGS].y);
        for (let i = RAY_SEGS - 1; i >= 0; i--) vCtx.lineTo(fl.rimA[i].x, fl.rimA[i].y);
        for (let i = 1; i <= RAY_SEGS; i++) vCtx.lineTo(fl.rimB[i].x, fl.rimB[i].y);
        vCtx.stroke();

        vCtx.strokeStyle = PAL.gold;
        vCtx.globalAlpha = 0.55 * (1 - p * 0.55);
        vCtx.lineWidth = 1.25;
        vCtx.stroke();
        vCtx.restore();

        vCtx.restore();
      }

      for (const sh of tearShreds) {
        const age = openP - sh.delay;
        if (age <= 0 || age > 0.72) continue;
        const r = sh.r0 + sh.spd * age;
        const sx = cx + Math.cos(sh.ang) * r;
        const sy = cy + Math.sin(sh.ang) * r + 0.5 * 240 * age * age;
        const a = clamp(1 - age / 0.72, 0, 1);
        fCtx.save();
        fCtx.translate(sx, sy);
        fCtx.rotate(sh.rotSpd * age);
        fCtx.globalAlpha = a;
        fCtx.fillStyle = sh.color;
        fCtx.fillRect(-sh.w * 0.5, -sh.h * 0.5, sh.w, sh.h);
        fCtx.fillStyle = PAL.pulpEdge;
        fCtx.font = '700 9px ui-monospace, monospace';
        fCtx.fillText(sh.glyph, -3, 3);
        fCtx.restore();
      }
    }

    let switched = false;
    let codeFullFrames = 0;
    let remeasuredAfterSwitch = 0;
    let finished = false;
    let rafId = 0, lastTs = null, animT = 0;
    let prevBodyTransform = '', bodyShaking = false;

    function clearBodyShake() {
      if (!bodyShaking) return;
      bodyShaking = false;
      try { doc.body.style.transform = prevBodyTransform; } catch {}
    }

    function applyBodyShake(t) {
      let sx = 0, sy = 0;
      for (const hitT of [0.36, TIMING.CUP_TIP + 0.06, TIMING.SLASH1_START + 0.10, TIMING.SLASH2_START + 0.08]) {
        const dt = t - hitT;
        if (dt >= 0 && dt < 0.22) {
          const d = 1 - dt / 0.22;
          const amp = hitT < 1 ? 1.8 : hitT < 2 ? 3.2 : 5.2;
          sx += Math.sin(dt * 105) * amp * d;
          sy += Math.cos(dt * 85) * (amp * 0.55) * d;
        }
      }
      if (sx !== 0 || sy !== 0) {
        if (!bodyShaking) { prevBodyTransform = doc.body.style.transform || ''; bodyShaking = true; }
        doc.body.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      } else {
        clearBodyShake();
      }
    }

    function triggerStyleSwitchOnce() {
      if (switched) return;
      switched = true;
      try { onStyleSwitchReady(); } catch {}
      try { targets = measureTargets(doc, W, H); } catch {}
    }

    const onResize = () => { if (!finished) initGeometry(); };
    const onKeyDown = (e) => { if (e && e.key === 'Escape') cleanup(); };
    const onVisChange = () => { if (doc.hidden) cleanup(); };
    const onSkipClick = (e) => { if (e?.stopPropagation) e.stopPropagation(); cleanup(); };
    try { skipBtn.addEventListener('click', onSkipClick); } catch {}

    const watchdog = setTimeout(() => cleanup(), Math.round((TIMING.TOTAL + 4.5) * 1000));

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
      triggerStyleSwitchOnce();
      try { doc.documentElement.removeAttribute(ACTIVE_CAT_ATTR); } catch {}
      try { doc.documentElement.removeAttribute(ACTIVE_CRAB_ATTR); } catch {}
      try { host.remove(); } catch {}
      try { onFinish(); } catch {}
    }

    try { win.addEventListener('resize', onResize); } catch {}
    try { doc.addEventListener('keydown', onKeyDown, true); } catch {}
    try { doc.addEventListener('visibilitychange', onVisChange); } catch {}

    try { doc.documentElement.setAttribute(ACTIVE_CAT_ATTR, '1'); } catch {}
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
      const t = animT;

      // Incrementally bake offscreen code canvases across Act 1 frames (zero single-frame spike during cup drop!)
      if (codeBakeStage < 2 && t >= 0.08) prebakeNextCodeStage();
      applyBodyShake(t);

      veilCtx.save();
      veilCtx.setTransform(1, 0, 0, 1, 0, 0);
      veilCtx.clearRect(0, 0, veilCanvas.width, veilCanvas.height);
      veilCtx.scale(DPR, DPR);

      fxCtx.save();
      fxCtx.setTransform(1, 0, 0, 1, 0, 0);
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      fxCtx.scale(DPR, DPR);

      let fullOpaqueCodeFrame = false;

      // ── ACTS 1 & 2: Cup Drop -> Cat Runs & Shoves -> Liquid Code Flood ─────
      if (t < TIMING.CODE_FULL) {
        const cupEnterP = clamp((t - TIMING.CUP_DROP_START) / (TIMING.CUP_DROP_END - TIMING.CUP_DROP_START), 0, 1);
        let tipAngle = 0;
        if (t >= TIMING.CUP_TAP && t < TIMING.CUP_TIP) {
          tipAngle = Math.sin(((t - TIMING.CUP_TAP) / (TIMING.CUP_TIP - TIMING.CUP_TAP)) * Math.PI) * 0.24;
        } else if (t >= TIMING.CUP_TIP) {
          tipAngle = easeOutCubic(clamp((t - TIMING.CUP_TIP) / 0.34, 0, 1)) * (Math.PI * 0.5);
        }
        const cupAlpha = clamp(1 - (t - 2.75) / 0.45, 0, 1);
        const cupPos = drawTopDownTippingCup(fxCtx, targets.cupX, targets.cupY, targets.cupR, tipAngle, cupEnterP, t, cupAlpha);

        // Cat runs over to right side of cup, taps, then shoves it!
        const catAlpha = t < 2.65 ? 1 : clamp(1 - (t - 2.65) / 0.45, 0, 1);
        const standX = targets.cupX + targets.cupR + 28;
        if (t < TIMING.CAT_RUN_START) {
          const perk = t > 0.28 ? Math.sin(clamp((t - 0.28) / 0.16, 0, 1) * Math.PI) * 4 : 0;
          drawTeardownCat(fxCtx, catMod, targets.catX, targets.catY - perk, targets.catScale, t, {
            facing: -1, pose: 'idle', smug: t > 0.30,
          });
        } else if (t < TIMING.CAT_RUN_END) {
          const rp = easeInOutCubic((t - TIMING.CAT_RUN_START) / (TIMING.CAT_RUN_END - TIMING.CAT_RUN_START));
          const cx = targets.catX + (standX - targets.catX) * rp;
          const hopY = Math.abs(Math.sin(rp * Math.PI * 5)) * 10;
          drawTeardownCat(fxCtx, catMod, cx, targets.catY - hopY, targets.catScale, t, {
            facing: -1, pose: 'hop', smug: true,
          });
        } else if (t < 1.88) {
          const pushing = (t >= 1.24 && t < 1.42) || (t >= 1.54 && t < 1.78);
          drawTeardownCat(fxCtx, catMod, standX + (pushing ? -8 : 0), targets.catY, targets.catScale, t, {
            facing: -1, pose: pushing ? 'push' : 'idle', smug: true,
          });
          if (t >= 1.58 && t < 1.86) {
            fxCtx.fillStyle = PAL.goldBright;
            fxCtx.font = '800 14px system-ui, "Microsoft YaHei", sans-serif';
            fxCtx.fillText('啪!', targets.cupX + 8, targets.cupY - targets.cupR - 6 - (t - 1.58) * 18);
          }
        } else {
          const bp = easeOutCubic(clamp((t - 1.88) / 0.55, 0, 1));
          drawTeardownCat(fxCtx, catMod, standX + bp * 42, targets.catY - Math.sin(bp * Math.PI) * 14, targets.catScale, t, {
            facing: -1, pose: 'happy', alpha: catAlpha,
          });
        }

        // Liquid Gemini Code Ocean spilling out from the tilted oval cup mouth!
        if (t >= TIMING.SPILL_START) {
          ensureCodeBaked();
          const fp = clamp((t - TIMING.SPILL_START) / (TIMING.CODE_FULL - TIMING.SPILL_START), 0, 1);
          const mouthX = cupPos ? cupPos.mouthX : targets.cupX - targets.cupR;
          const mouthY = cupPos ? cupPos.mouthY : targets.cupY - 10;
          const maxR = Math.hypot(Math.max(mouthX, W - mouthX), Math.max(mouthY, H - mouthY)) * 1.16;
          const baseR = easeInOutCubic(fp) * maxR;

          const pts = [];
          const segs = 96;
          for (let i = 0; i <= segs; i++) {
            const ang = (i / segs) * Math.PI * 2;
            const spillBias = 1 + 0.18 * Math.cos(ang + Math.PI * 0.85) * (1 - fp);
            const wave =
              Math.sin(ang * 6 + t * 5.2) * 0.055 +
              Math.cos(ang * 11 - t * 7.4) * 0.032 +
              Math.sin(ang * 17 + t * 9.0) * 0.016;
            const r = baseR * spillBias * (1 + wave * (1 - fp * 0.6));
            pts.push({ x: mouthX + Math.cos(ang) * r, y: mouthY + Math.sin(ang) * r });
          }

          veilCtx.save();
          veilCtx.beginPath();
          veilCtx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i <= segs; i++) veilCtx.lineTo(pts[i].x, pts[i].y);
          veilCtx.closePath();
          veilCtx.clip();
          veilCtx.drawImage(codeSpaceBuf, 0, 0, W, H);
          veilCtx.restore();

          if (fp < 0.96) {
            fxCtx.save();
            fxCtx.beginPath();
            fxCtx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i <= segs; i++) fxCtx.lineTo(pts[i].x, pts[i].y);
            fxCtx.closePath();
            fxCtx.strokeStyle = 'rgba(157, 141, 242, 0.72)'; fxCtx.lineWidth = 10; fxCtx.stroke();
            fxCtx.strokeStyle = 'rgba(142, 205, 248, 0.88)'; fxCtx.lineWidth = 3.2; fxCtx.stroke();
            fxCtx.restore();

            fxCtx.save();
            fxCtx.textBaseline = 'middle';
            for (const d of spillDrops) {
              const age = (t - TIMING.SPILL_START) - d.delay;
              if (age <= 0 || age > 0.92) continue;
              const dist = d.spd * age;
              const dx = mouthX + Math.cos(d.ang) * dist;
              const dy = mouthY + Math.sin(d.ang) * dist + 0.5 * 145 * age * age;
              if (dx < -24 || dx > W + 24 || dy < -24 || dy > H + 24) continue;
              fxCtx.globalAlpha = clamp(1 - age / 0.92, 0, 1);
              fxCtx.fillStyle = d.kind === 'gold' ? PAL.goldBright : d.kind === 'blue' ? PAL.iceBlue : d.kind === 'lilac' ? PAL.lilacTip : PAL.themePurple;
              fxCtx.font = `700 ${d.size}px ui-monospace, monospace`;
              fxCtx.fillText(d.glyph, dx, dy);
            }
            fxCtx.restore();
          }
        }
      }

      // ── ACT 3: Full Code Space -> Hero-Scale Cat 3+3 Crossed Claw Rips ─────
      else if (t < TIMING.TEAR_START) {
        ensureCodeBaked();
        veilCtx.drawImage(codeSpaceBuf, 0, 0, W, H);

        // Hold solid opaque code veil until style switch has committed (at least 1 solid frame)!
        if (!switched) {
          fullOpaqueCodeFrame = true;
        } else {
          const { s1, s2 } = getSlashGeom();
          let lead1 = null;
          if (t >= TIMING.SLASH1_START) {
            lead1 = carveTripleClawRips(
              veilCtx, fxCtx, s1.x1, s1.y1, s1.x2, s1.y2,
              clamp((t - TIMING.SLASH1_START) / (TIMING.SLASH1_END - TIMING.SLASH1_START), 0, 1), 11
            );
          }
          let lead2 = null;
          if (t >= TIMING.SLASH2_START) {
            lead2 = carveTripleClawRips(
              veilCtx, fxCtx, s2.x1, s2.y1, s2.x2, s2.y2,
              clamp((t - TIMING.SLASH2_START) / (TIMING.SLASH2_END - TIMING.SLASH2_START), 0, 1), 91
            );
          }

          // Hero-scale close-up Cat (exact scale of Act 1 knocking Clawd!) moving right along each slash!
          const bigScale = clamp(targets.crabScale * 1.48, 4.0, 5.6);
          if (t >= TIMING.SLASH1_START - 0.04 && t < TIMING.SLASH1_END + 0.02) {
            const sp = clamp((t - (TIMING.SLASH1_START - 0.04)) / 0.72, 0, 1);
            const fade = sp < 0.12 ? sp / 0.12 : sp > 0.84 ? (1 - sp) / 0.16 : 1;
            const px = lead1 ? lead1.x + bigScale * 8.6 : W - 64;
            const py = lead1 ? lead1.y - bigScale * 0.8 : 54;
            drawTeardownCat(fxCtx, catMod, px, py, bigScale, t, {
              facing: -1, pose: 'slash', pawReach: Math.sin(sp * Math.PI),
              rot: -0.16 + Math.sin(sp * Math.PI) * 0.10, smug: true, alpha: fade,
            });
          } else if (t >= TIMING.SLASH2_START - 0.04 && t < TIMING.SLASH2_END + 0.02) {
            const sp = clamp((t - (TIMING.SLASH2_START - 0.04)) / 0.74, 0, 1);
            const fade = sp < 0.12 ? sp / 0.12 : sp > 0.84 ? (1 - sp) / 0.16 : 1;
            const px = lead2 ? lead2.x - bigScale * 8.6 : 64;
            const py = lead2 ? lead2.y - bigScale * 0.8 : 54;
            drawTeardownCat(fxCtx, catMod, px, py, bigScale, t, {
              facing: 1, pose: 'slash', pawReach: Math.sin(sp * Math.PI),
              rot: 0.16 - Math.sin(sp * Math.PI) * 0.10, smug: true, alpha: fade,
            });
          }
        }
      }

      // ── ACTS 4 & 5: X-Slash Paper Tear + In-Place Starlight Blink-Hop ──────
      else {
        ensureCodeBaked();
        if (t < TIMING.TEAR_END) {
          drawXSlashPaperTear(veilCtx, fxCtx, clamp((t - TIMING.TEAR_START) / (TIMING.TEAR_END - TIMING.TEAR_START), 0, 1));
        }

        // Act 5: In-place Gemini starlight blink-in + lively vertical celebratory hop (zero horizontal path!)
        if (showCat && t >= TIMING.BLINK_START) {
          const bt = t - TIMING.BLINK_START;
          const cx = targets.catX, cy = targets.catY;

          if (bt < 0.48) {
            const flashP = bt / 0.48;
            const intensity = Math.sin(flashP * Math.PI);
            const g = fxCtx.createRadialGradient(cx, cy - 6, 2, cx, cy - 6, 68 * (0.6 + 0.5 * flashP));
            g.addColorStop(0, `rgba(255, 255, 255, ${(intensity * 0.94).toFixed(3)})`);
            g.addColorStop(0.32, `rgba(252, 227, 150, ${(intensity * 0.68).toFixed(3)})`);
            g.addColorStop(0.68, `rgba(157, 141, 242, ${(intensity * 0.44).toFixed(3)})`);
            g.addColorStop(1, 'rgba(142, 205, 248, 0)');
            fxCtx.fillStyle = g;
            fxCtx.beginPath(); fxCtx.arc(cx, cy - 6, 72, 0, Math.PI * 2); fxCtx.fill();

            const rayW = 58 * Math.sin(clamp(flashP * 1.15, 0, 1) * Math.PI);
            const rayH = 52 * Math.sin(clamp(flashP * 1.15, 0, 1) * Math.PI);
            fxCtx.save();
            fxCtx.globalAlpha = intensity * 0.96;
            fxCtx.fillStyle = '#ffffff';
            fxCtx.fillRect(cx - rayW, cy - 8, rayW * 2, 4);
            fxCtx.fillRect(cx - 2, cy - 6 - rayH, 4, rayH * 2);
            fxCtx.fillStyle = PAL.goldBright;
            fxCtx.globalAlpha = intensity * 0.72;
            fxCtx.fillRect(cx - rayW * 0.72, cy - 7, rayW * 1.44, 2.2);
            fxCtx.restore();
          }

          if (bt >= 0.10) {
            const hopT = bt - 0.10;
            const alpha = clamp(hopT / 0.10, 0, 1);
            let jumpY = 0, sx = 1, sy = 1, pose = 'jump';
            if (hopT < 0.42) {
              const hp = hopT / 0.42;
              const arc = Math.sin(hp * Math.PI);
              jumpY = -arc * 32;
              sx = 0.88 + (1 - arc) * 0.16;
              sy = 1.14 - (1 - arc) * 0.16;
              pose = 'jump';
            } else if (hopT < 0.64) {
              const lp = (hopT - 0.42) / 0.22;
              const sq = Math.sin(lp * Math.PI);
              jumpY = sq * 3.0;
              sx = 1 + sq * 0.18;
              sy = 1 - sq * 0.16;
              pose = 'happy';
            } else {
              pose = 'wave';
            }
            drawTeardownCat(fxCtx, catMod, cx, cy + jumpY, targets.catScale, t, {
              sx, sy, alpha, pose, smug: hopT >= 0.68,
            });
          }

          if (bt >= 0.08) {
            const stT = bt - 0.08;
            for (let i = 0; i < BLINK_STARS.length; i++) {
              const st = BLINK_STARS[i];
              const age = stT - st.delay;
              if (age < 0 || age > st.life) continue;
              const prog = age / st.life;
              const drag = 1 - Math.exp(-age * 3.0);
              const sxPos = cx + Math.cos(st.ang) * st.spd * drag * 0.88;
              const syPos = cy - 12 + Math.sin(st.ang) * st.spd * drag * 0.82 + 0.5 * st.g * age * age;
              const fadeIn = clamp(prog / 0.10, 0, 1);
              const fadeOut = prog > 0.36 ? Math.pow(1 - (prog - 0.36) / 0.64, 1.35) : 1;
              const twinkle = 0.75 + 0.25 * Math.sin(age * 28 + i * 2.1);
              drawStar(fxCtx, sxPos, syPos, st.size * (0.78 + 0.32 * Math.sin(prog * Math.PI)), st.color, fadeIn * fadeOut * twinkle);
            }
          }
        }
      }

      veilCtx.restore();
      fxCtx.restore();

      // Switch underlying page style to native AGY ONLY AFTER 1 solid opaque code-ocean frame has painted & committed!
      if (!switched) {
        if (codeFullFrames >= 1) {
          triggerStyleSwitchOnce();
        } else if (fullOpaqueCodeFrame) {
          codeFullFrames += 1;
        }
      }

      if (switched && remeasuredAfterSwitch < 5 && t < TIMING.TEAR_START + 0.3) {
        remeasuredAfterSwitch += 1;
        targets = measureTargets(doc, W, H);
      }

      if (t >= TIMING.TOTAL) { cleanup(); return; }
      rafId = win.requestAnimationFrame(frame);
    }

    rafId = win.requestAnimationFrame(frame);
    return { cancel: cleanup, get active() { return !finished; } };
  }

  return {
    OVERLAY_CLASS,
    ACTIVE_CAT_ATTR,
    ACTIVE_CRAB_ATTR,
    DEFAULT_MAX_FRAME_DT,
    PAL,
    TIMING,
    WHITE_JIQI_SLOTS,
    DEEP_PURPLE_SORRY_SLOTS,
    canRunTeardown,
    measureTargets,
    playCatTeardownTransition,
  };
});
