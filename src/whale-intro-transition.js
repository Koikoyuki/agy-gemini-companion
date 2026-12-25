(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agWcIntroTransition = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  // Full 5-Act DeepSeek Whale Ocean-Code Transition (Confirmed Final Cut):
  //   Switches AGY natively to Light Mode (when triggered by theme switch) or plays as startup intro!
  // 1. Chibi square DeepSeek Whale leaps upward from its composer horizontal water line & plunges in,
  //    erupting stepped pixel breaking wave walls (Plan 1: pixel wave + embedded code glyphs) that
  //    playfully startle & wash Gemini Cat and Clawd Crab down beneath the water surface!
  //    (Live DOM pets remain hidden until Act 5 handoff.)
  // 2. Strictly AFTER Act 1 clears the rail, a slow, ominous, silhouette-only blocky-pixel whale
  //    glides underneath the UI & text for 2 full laps, then smoothly continues forward another
  //    half-lap (NO abrupt direction change!) rising larger & darker toward top-right while white
  //    pixel bubbles & code ripples boil at the surface (Bridge Plan A).
  // 3. Contrast reveal! From top-right -> bottom-left, a minimalist white square-pixel + rich white
  //    code-glyph breach splash erupts as our happy (^ ^) chibi square whale leaps joyfully across,
  //    flooding the screen with blue-and-white ocean code, then plunging back into the blue ocean
  //    with a matching white square-pixel + abundant white code-glyph re-entry splash!
  //    At OCEAN_FULL (+1 solid opaque frame), onRevealReady() silently switches AGY to native Light Mode.
  // 4. Reverse 3-layer GPU-blitted ocean code drain (Clawd's code rain in reverse!) with randomized
  //    presence & randomized length of trailing water droplets, progressively revealing the Light UI.
  // 5. Chibi square whale arcs back onto its composer water surface with a minimalist white pixel +
  //    abundant white code-glyph splash, followed by Cat (and Crab if present) popping cleanly back up!

  const OVERLAY_CLASS = 'ag-wc-intro-overlay';
  const SHADOW_HOST_CLASS = 'ag-wc-intro-shadow-host';
  const UNDERWATER_ATTR = 'data-ag-wc-whale-underwater';
  const WATER_PANE_ATTR = 'data-ag-wc-water-pane';
  const ACTIVE_WHALE_ATTR = 'data-ag-wc-intro-whale-hidden';
  const ACTIVE_CAT_ATTR = 'data-ag-wc-intro-cat-hidden';
  const ACTIVE_CRAB_ATTR = 'data-ag-wc-intro-crab-hidden';
  const DEFAULT_MAX_FRAME_DT = 0.05;
  const GLYPHS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ~°o*{}';
  const CODE_SPLASH = ['~', '0', '1', '{', '}', '^', '*', '/'];

  const TIMING = Object.freeze({
    DIVE_START: 0.04,
    DIVE_PEAK: 0.48,
    DIVE_SPLASH: 0.80,
    DIVE_SUBMERGE_END: 1.08,
    WAVE_WASH_END: 1.66,      // Whale, Cat & Crab all washed cleanly under railY before shadow begins!
    SHADOW_START: 1.72,       // Strictly AFTER chibi pets disappear
    BRIDGE_START: 4.02,       // 1 slow full lap (2.30s at same speed), then smooth continuous forward half-lap surfacing!
    BREACH_START: 5.22,       // 1.20s smooth forward half-lap surfacing & boiling -> Breach!
    BREACH_REENTRY: 6.22,     // Happy chibi whale plunges back into blue code ocean with rich white code splash!
    OCEAN_FULL: 6.74,         // Screen 100% solid blue+white ocean code -> silent native Light switch!
    DRIP_START: 6.92,         // Reverse 3-layer code rain draining downward with random droplets
    DRIP_END: 9.25,
    LAND_START: 9.05,         // Chibi whale arcs back onto composer water line with rich white code splash
    LAND_SPLASH: 9.45,
    LAND_END: 10.15,
    CAT_ENTER_START: 9.60,
    CAT_ENTER_END: 11.80,
    TOTAL_NO_CAT: 10.25,
    TOTAL_WITH_CAT: 11.90,
  });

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
  function easeInQuad(x) { x = clamp(x, 0, 1); return x * x; }
  function easeInOutCubic(x) { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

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

  function detectDarkSurface(win, doc) {
    try {
      const bCls = String(doc.body?.className || '').toLowerCase();
      if (/\b(theme-light|light-theme|light)\b/.test(bCls)) return false;
      if (/\b(theme-dark|dark-theme|dark)\b/.test(bCls)) return true;
      const cs = String(doc.documentElement?.style?.colorScheme || '').toLowerCase();
      if (cs === 'light') return false;
      if (cs === 'dark') return true;
    } catch {}
    return true;
  }

  function measureDomTargets(doc, W, H) {
    let composerRect = null;
    try {
      const candidates = [
        doc.querySelector('[data-testid="agent-input-box"]'),
        doc.querySelector('[data-ag-cs-crab-anchor]'),
      ].filter(Boolean);
      for (const el of candidates) {
        const r = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
        if (isValidRect(r) && r.width >= 160 && r.bottom > 40 && r.top < H) {
          composerRect = unionRect(composerRect, r);
        }
      }
    } catch {}

    const whaleScale = 3.2;
    let whaleRailY = composerRect ? composerRect.top - 1 : Math.max(120, H - 118);
    let perchX = composerRect ? composerRect.right - 56 : Math.round(W * 0.74);
    let perchY = whaleRailY - whaleScale * 3.0;
    try {
      const whaleEl = doc.querySelector('.ag-wc-deepseek-whale');
      if (whaleEl && typeof whaleEl.getBoundingClientRect === 'function') {
        const wr = whaleEl.getBoundingClientRect();
        if (isValidRect(wr) && wr.right > 0 && wr.left < W && wr.bottom > 0 && wr.top < H) {
          perchX = wr.left + wr.width * 0.5;
          whaleRailY = wr.bottom - 1;
          perchY = whaleRailY - whaleScale * 3.0;
        }
      }
    } catch {}

    const catScale = 3.2;
    let hasDomCat = false;
    let catX = perchX - 84;
    let catRailY = whaleRailY;
    try {
      const catEl = doc.querySelector('.ag-wc-gemini-cat') || doc.querySelector('.ag-gc-gemini-cat');
      if (catEl && typeof catEl.getBoundingClientRect === 'function') {
        const kr = catEl.getBoundingClientRect();
        if (isValidRect(kr) && kr.right > 0 && kr.left < W && kr.bottom > 0 && kr.top < H) {
          hasDomCat = true;
          catX = kr.left + kr.width * 0.47;
          catRailY = kr.bottom - 1;
        }
      }
    } catch {}

    let hasDomCrab = false;
    let crabX = perchX + 76;
    let crabRailY = whaleRailY;
    let crabScale = 3.1;
    try {
      const crabEl = doc.querySelector('.ag-cs-crab .ag-cs-crab-sprite') || doc.querySelector('.ag-cs-crab');
      if (crabEl && typeof crabEl.getBoundingClientRect === 'function') {
        const cr = crabEl.getBoundingClientRect();
        if (isValidRect(cr) && cr.right > 0 && cr.left < W && cr.bottom > 0 && cr.top < H) {
          hasDomCrab = true;
          crabX = cr.left + cr.width * 0.5;
          crabRailY = cr.bottom - 1;
          crabScale = clamp(cr.width / 14.5, 2.4, 3.8);
        }
      }
    } catch {}

    return {
      perchX, perchY, whaleRailY, whaleScale,
      hasDomCat, catX, catRailY, catScale,
      hasDomCrab, crabX, crabRailY, crabScale,
    };
  }

  // Pixel Clawd sprite helper for Act 1 wave-wash comedy when Clawd coexists!
  function drawPixelCrabWash(ctx, cx, cy, p, { rot = 0, armsUp = false, clipRailY = null }) {
    ctx.save();
    if (clipRailY !== null) {
      ctx.beginPath();
      ctx.rect(-2000, -2000, 4000, clipRailY + 2001);
      ctx.clip();
    }
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const r = (gx, gy, gw, gh, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(gx * p), Math.round(gy * p), Math.max(1, Math.round(gw * p)), Math.max(1, Math.round(gh * p)));
    };
    r(-5, -3.5, 9, 6.5, '#d97757');
    r(4, -3.5, 1, 6.5, '#b85c3d');
    if (armsUp) {
      r(-7.0, -4.8, 2.0, 2.8, '#d97757');
      r(5.0, -4.8, 2.0, 2.8, '#b85c3d');
    } else {
      r(-7.0, -0.4, 2.0, 2.2, '#d97757');
      r(5.0, -0.4, 2.0, 2.2, '#b85c3d');
    }
    r(-4.4, 3.0, 1.4, 1.9, '#d97757');
    r(-1.9, 3.0, 1.4, 1.9, '#d97757');
    r(1.0, 3.0, 1.4, 1.9, '#d97757');
    r(3.5, 3.0, 1.4, 1.9, '#b85c3d');
    r(-3.4, -1.7, 1.4, 1.3, '#141413');
    r(1.6, -1.7, 1.4, 1.3, '#141413');
    ctx.restore();
  }

  // Plan 1 (Confirmed!): Pixel Breaking Wave Wall (stepped blocky curling crests + embedded code glyphs!)
  function drawPixelWaveWallSplash(ctx, originX, railY, p, prog, t, { leftDist = 140, rightDist = 180 } = {}) {
    if (prog <= 0 || prog >= 1) return;
    const fade = prog < 0.10 ? prog / 0.10 : Math.pow(1 - (prog - 0.10) / 0.90, 1.15);
    if (fade <= 0.02) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(-2000, -2000, 4000, railY + 2002);
    ctx.clip();

    const sp = easeOutCubic(prog);
    const lift = Math.sin(clamp(prog * 1.12, 0, 1) * Math.PI);
    const px = Math.max(3, Math.round(p * 1.45));

    for (const dir of [-1, 1]) {
      const maxD = dir === 1 ? rightDist : leftDist;
      const dist = maxD * sp;
      const crestX = originX + dir * (16 + dist);
      const waveH = (26 + lift * 38) * (maxD >= 150 ? 1.05 : 0.88);
      const waveW = 54 + sp * 46;
      const cols = Math.ceil(waveW / px);

      for (let c = 0; c < cols; c++) {
        const u = c / Math.max(1, cols - 1);
        const colX = Math.round((crestX - dir * (1 - u) * waveW) / px) * px;
        const profile = u < 0.80
          ? Math.pow(u / 0.80, 1.35)
          : 1.0 - Math.pow((u - 0.80) / 0.20, 2) * 0.28;
        const colH = Math.max(px, Math.round((waveH * profile) / px) * px);
        const topY = railY - colH;

        ctx.globalAlpha = fade * 0.92;
        ctx.fillStyle = '#3A54D6';
        ctx.fillRect(colX, railY - Math.round(colH * 0.45), px + 0.5, Math.round(colH * 0.45) + 1);
        ctx.fillStyle = '#4D6BFE';
        ctx.fillRect(colX, topY + px, px + 0.5, Math.max(px, Math.round(colH * 0.60)));
        if (u > 0.42) {
          ctx.fillStyle = '#9ED4FF';
          ctx.fillRect(colX, topY, px + 0.5, px * 2);
        }
        if (u > 0.62) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(colX, topY - px, px + 0.5, px * 1.6);
        }
        // Curling pixel foam claw hooking forward past the wave nose!
        if (u > 0.88) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(colX + dir * px, topY + px * 0.5, px * 1.4, px * 1.4);
          ctx.fillRect(colX + dir * px * 2, topY + px * 2, px, px);
        }
      }

      // Embedded glowing code glyphs surfing inside & flying off the pixel breaking wave!
      ctx.font = `700 ${Math.max(10, Math.round(p * 3.3))}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      for (let k = 0; k < 10; k++) {
        const gx = crestX - dir * (k * 10 - 14);
        const gy = railY - waveH * (0.24 + (k % 3) * 0.29) - (k > 5 ? prog * 22 : 0);
        ctx.globalAlpha = fade * (k > 5 ? 0.96 : 0.80);
        ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#cfe8ff';
        ctx.fillText(CODE_SPLASH[(k + Math.floor(t * 10)) % CODE_SPLASH.length], Math.round(gx), Math.round(gy));
      }
    }

    ctx.restore();
  }

  // Minimalist White Square-Pixel + Abundant White Code-Glyph Burst (for Act 3 Breach & Ocean Re-entry!)
  function drawMinimalWhiteCodeBurst(ctx, cx, cy, prog, scale = 1.0, extraCode = true) {
    if (prog <= 0 || prog >= 1) return;
    const fade = prog < 0.14 ? prog / 0.14 : Math.pow(1 - (prog - 0.14) / 0.86, 1.15);
    if (fade <= 0.02) return;

    ctx.save();
    const sp = easeOutCubic(prog);
    const cell = Math.max(3, Math.round(5 * scale));

    // 1) Crisp minimalist square-stepped ring of white pixel blocks
    const ringR = (18 + sp * 74) * scale;
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const bx = Math.round((cx + Math.cos(ang) * ringR) / cell) * cell;
      const by = Math.round((cy + Math.sin(ang) * ringR * 0.78) / cell) * cell;
      const sz = i % 2 === 0 ? cell * 1.4 : cell;
      ctx.globalAlpha = fade * (i % 2 === 0 ? 0.96 : 0.78);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(bx - sz * 0.5), Math.round(by - sz * 0.5), Math.round(sz), Math.round(sz));
    }

    // 2) Abundant crisp white monospace code characters + clean white squares spraying outward!
    const count = extraCode ? 26 : 16;
    ctx.font = `700 ${Math.max(10, Math.round(12 * scale))}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + hash(i * 19.3) * 0.22;
      const tier = (i % 3) * 0.34;
      const dist = (16 + sp * (72 + tier * 92)) * scale;
      const dx = cx + Math.cos(ang) * dist;
      const dy = cy + Math.sin(ang) * dist + prog * prog * 34 * scale;
      ctx.globalAlpha = fade * (0.76 + (i % 3) * 0.08);
      ctx.fillStyle = i % 4 === 0 ? '#dceeff' : '#ffffff';
      if (i % 3 !== 2) {
        ctx.fillText(CODE_SPLASH[i % CODE_SPLASH.length], Math.round(dx), Math.round(dy));
      } else {
        const sz = Math.max(3, Math.round(cell * (1 - prog * 0.35)));
        ctx.fillRect(Math.round(dx - sz * 0.5), Math.round(dy - sz * 0.5), sz, sz);
      }
    }
    ctx.restore();
  }

  // Minimalist White Square-Pixel + Abundant White Code-Glyph Side-View Splash (for Ocean Re-entry & Final Perch Landing!)
  function drawMinimalWhiteSideSplash(ctx, x, railY, p, prog, scale = 1.0) {
    if (prog <= 0 || prog >= 1) return;
    const fade = prog < 0.12 ? prog / 0.12 : Math.pow(1 - (prog - 0.12) / 0.88, 1.15);
    if (fade <= 0.02) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(-2000, -2000, 4000, railY + 2002);
    ctx.clip();

    const s = p * scale;
    const sp = easeOutCubic(prog);
    const lift = Math.sin(clamp(prog * 1.15, 0, 1) * Math.PI);
    const px = Math.max(3, Math.round(1.8 * s));

    // Stepped white blocky horizontal splash collar
    const baseW = (14 + sp * 34) * s;
    const baseH = Math.max(px, Math.round((3.6 * lift + 1.4) * s));
    ctx.globalAlpha = fade * 0.94;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(x - baseW * 0.5), Math.round(railY - baseH), Math.round(baseW), baseH + 1);

    // Minimalist twin white stepped pixel wings fanning up-left & up-right
    for (const dir of [-1, 1]) {
      const reach = (10 + sp * 24) * s * dir;
      const h1 = (9 + lift * 12) * s;
      for (let k = 0; k < 5; k++) {
        const u = k / 4;
        const bx = Math.round((x + reach * (0.22 + u * 0.85)) / px) * px;
        const by = Math.round((railY - h1 * Math.sin((0.25 + u * 0.65) * Math.PI)) / px) * px;
        ctx.globalAlpha = fade * (0.96 - u * 0.20);
        ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#e4f2ff';
        ctx.fillRect(bx, by, px, px);
      }
    }

    // Abundant crisp white monospace code glyphs + white squares arcing up and falling back!
    const items = [
      { vx: -34, vy: -30, ch: '~' }, { vx: -27, vy: -44, ch: '0' }, { vx: -20, vy: -52, ch: '{' },
      { vx: -13, vy: -46, ch: '1' }, { vx:  -7, vy: -54, ch: null }, { vx:  -2, vy: -42, ch: '^' },
      { vx:   4, vy: -50, ch: '*' }, { vx:  10, vy: -55, ch: '0' }, { vx:  17, vy: -47, ch: '}' },
      { vx:  24, vy: -43, ch: '1' }, { vx:  31, vy: -33, ch: '~' }, { vx:  37, vy: -24, ch: '/' },
      { vx: -38, vy: -22, ch: '1' }, { vx:  14, vy: -36, ch: null }, { vx: -16, vy: -35, ch: null },
    ];
    ctx.font = `700 ${Math.max(10, Math.round(3.6 * s))}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const dx = x + it.vx * s * prog * 0.92;
      const dy = railY + (it.vy * prog + 38 * prog * prog) * s;
      if (dy > railY + 2) continue;
      ctx.globalAlpha = fade * 0.96;
      ctx.fillStyle = i % 4 === 0 ? '#dceeff' : '#ffffff';
      if (it.ch) {
        ctx.fillText(it.ch, Math.round(dx), Math.round(dy));
      } else {
        const sz = Math.max(3, Math.round(1.8 * s * (1 - prog * 0.3)));
        ctx.fillRect(Math.round(dx - sz * 0.5), Math.round(dy - sz * 0.5), sz, sz);
      }
    }
    ctx.restore();
  }

  // Slow Blocky Pixel Underwater Silhouette (soft, translucent deep-water shadow swimming UNDER UI & text!)
  function drawPixelUnderwaterSilhouette(ctx, x, y, ang, scale, depthAlpha, tailSwing, trailPts, isDarkBg) {
    ctx.save();

    for (let i = 0; i < trailPts.length; i++) {
      const tp = trailPts[i];
      const age = (i + 1) / trailPts.length;
      ctx.save();
      ctx.globalAlpha = age * depthAlpha * (isDarkBg ? 0.13 : 0.10);
      ctx.fillStyle = isDarkBg ? '#4b78eb' : '#4D6BFE';
      const w = Math.round((10 + (1 - age) * 26) * scale);
      const h = Math.max(3, Math.round(4.5 * scale));
      ctx.fillRect(Math.round(tp.x - w * 0.5), Math.round(tp.y - h * 0.5), w, h);
      ctx.restore();
    }

    if (isDarkBg) {
      ctx.save();
      const haloR = 114 * scale;
      const halo = ctx.createRadialGradient(x, y, 12 * scale, x, y, haloR);
      halo.addColorStop(0.00, `rgba(54, 92, 208, ${(depthAlpha * 0.22).toFixed(3)})`);
      halo.addColorStop(0.55, `rgba(24, 52, 140, ${(depthAlpha * 0.11).toFixed(3)})`);
      halo.addColorStop(1.00, 'rgba(6, 14, 48, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(scale, scale);

    const px = 4;
    const sw = Math.round(tailSwing * 2.6);
    const drawBlocks = (exp) => {
      const b = (gx, gy, gw, gh) => {
        ctx.fillRect(
          Math.round(gx * px - exp),
          Math.round(gy * px - exp),
          Math.round(gw * px + exp * 2),
          Math.round(gh * px + exp * 2)
        );
      };
      // Blocky square whale head & wide rectangular torso
      b(-4, -4, 9, 8);
      b(5, -3, 2, 6);
      // Sweeping blocky pixel pectoral fins
      b(-1, -7, 3, 3);
      b(-3, -9, 3, 2);
      b(-1, 4, 3, 3);
      b(-3, 7, 3, 2);
      // Stepped undulating pixel tail peduncle + forked pixel fluke
      const s1 = Math.round(sw * 0.35);
      const s2 = Math.round(sw * 0.70);
      b(-7, -3 + s1, 3, 6);
      b(-10, -2 + s2, 3, 4);
      b(-12, -1 + s2, 2, 2);
      b(-15, -6 + sw, 4, 4);
      b(-16, -7 + sw, 2, 2);
      b(-15, 2 + sw, 4, 4);
      b(-16, 5 + sw, 2, 2);
    };

    const layers = isDarkBg
      ? [
          { exp: 6.0, a: depthAlpha * 0.14, c: '#1c357a' },
          { exp: 2.5, a: depthAlpha * 0.26, c: '#0d1b46' },
          { exp: 0.0, a: depthAlpha * 0.44, c: '#060d26' },
        ]
      : [
          { exp: 6.0, a: depthAlpha * 0.10, c: '#3b64b8' },
          { exp: 2.5, a: depthAlpha * 0.22, c: '#234287' },
          { exp: 0.0, a: depthAlpha * 0.36, c: '#162d66' },
        ];

    for (const l of layers) {
      ctx.save();
      ctx.globalAlpha = l.a;
      ctx.fillStyle = l.c;
      drawBlocks(l.exp);
      ctx.restore();
    }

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

  function playWhaleIntroTransition(opts) {
    const win = (opts && (opts.window || opts.win)) || (typeof window !== 'undefined' ? window : null);
    const doc = (opts && (opts.document || opts.doc)) || (typeof document !== 'undefined' ? document : null);
    const showCat = opts?.showCat !== false;
    const showWhale = opts?.showWhale !== false;
    const onRevealReady = typeof opts?.onRevealReady === 'function' ? opts.onRevealReady : () => {};
    const onFinish = typeof opts?.onFinish === 'function' ? opts.onFinish : () => {};
    const catMod = (opts && opts.catMod) || globalThis.__agWcGeminiCat;
    const whaleMod = (opts && opts.whaleMod) || globalThis.__agWcDeepSeekWhale;
    const maxFrameDt = typeof opts?.maxFrameDt === 'number' && opts.maxFrameDt >= 0 ? opts.maxFrameDt : DEFAULT_MAX_FRAME_DT;

    if (!canRunTransition(win, doc) || !whaleMod || typeof whaleMod.drawDeepSeekWhale !== 'function') {
      try { onRevealReady(); } catch {}
      try { onFinish(); } catch {}
      return { cancel() {}, active: false };
    }

    try { doc.querySelectorAll('.' + OVERLAY_CLASS + ', .' + SHADOW_HOST_CLASS).forEach((n) => n.remove()); } catch {}
    try { doc.querySelectorAll('[' + WATER_PANE_ATTR + ']').forEach((n) => n.removeAttribute(WATER_PANE_ATTR)); } catch {}
    try { doc.documentElement.removeAttribute(UNDERWATER_ATTR); } catch {}

    let startedDark = detectDarkSurface(win, doc);

    const host = doc.createElement('div');
    host.className = OVERLAY_CLASS;
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('data-ag-no-i18n', '');
    host.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483640;pointer-events:none;overflow:hidden;';

    const scopedStyle = doc.createElement('style');
    scopedStyle.textContent =
      `html[${ACTIVE_WHALE_ATTR}="1"] .ag-wc-deepseek-whale{visibility:hidden!important;}` +
      `html[${ACTIVE_CAT_ATTR}="1"] .ag-wc-gemini-cat,html[${ACTIVE_CAT_ATTR}="1"] .ag-gc-gemini-cat{visibility:hidden!important;}` +
      `html[${ACTIVE_CRAB_ATTR}="1"] .ag-cs-crab{visibility:hidden!important;}` +
      `html[${UNDERWATER_ATTR}="1"] #root{position:relative!important;z-index:1!important;background-color:transparent!important;background-image:none!important;}` +
      `html[${UNDERWATER_ATTR}="1"] #root [${WATER_PANE_ATTR}="1"]{background-color:transparent!important;background-image:none!important;}` +
      `.ag-wc-intro-skip-zone{position:fixed;top:38px;right:14px;width:124px;height:44px;display:flex;align-items:flex-start;justify-content:flex-end;pointer-events:auto;z-index:4;}` +
      `.ag-wc-intro-skip-btn{opacity:0;transform:translateY(-3px);transition:opacity 180ms ease,transform 180ms ease,background-color 150ms ease;pointer-events:auto;cursor:pointer;border:1px solid rgba(77,107,254,0.32);background:rgba(255,255,255,0.90);color:#1f2a44;border-radius:999px;padding:5px 12px;font:600 12px/1.2 system-ui,-apple-system,"Microsoft YaHei",sans-serif;box-shadow:0 4px 14px rgba(15,23,42,0.14);backdrop-filter:blur(8px);}` +
      `.ag-wc-intro-skip-zone:hover .ag-wc-intro-skip-btn,.ag-wc-intro-skip-btn:focus-visible{opacity:1;transform:translateY(0);}` +
      `.ag-wc-intro-skip-btn:hover{background:#ffffff;border-color:#4D6BFE;color:#4D6BFE;}`;
    host.appendChild(scopedStyle);

    // Mount underwater shadow in its own fixed z-index:0 backdrop BEHIND #root (z-index:1),
    // so all UI windows, sidebars, composer cards, message bubbles, and text stay strictly ABOVE the swimming whale!
    const shadowHost = doc.createElement('div');
    shadowHost.className = SHADOW_HOST_CLASS;
    shadowHost.setAttribute('aria-hidden', 'true');
    shadowHost.setAttribute('data-ag-no-i18n', '');
    shadowHost.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:0;pointer-events:none;overflow:hidden;';

    const shadowCanvas = doc.createElement('canvas');
    const veilCanvas = doc.createElement('canvas');
    const fxCanvas = doc.createElement('canvas');
    const canvasCss = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
    shadowCanvas.style.cssText = canvasCss;
    veilCanvas.style.cssText = canvasCss;
    fxCanvas.style.cssText = canvasCss;
    shadowHost.appendChild(shadowCanvas);
    veilCanvas.style.cssText = canvasCss;
    host.appendChild(veilCanvas);
    host.appendChild(fxCanvas);

    const skipZone = doc.createElement('div');
    skipZone.className = 'ag-wc-intro-skip-zone';
    const skipBtn = doc.createElement('button');
    skipBtn.className = 'ag-wc-intro-skip-btn';
    skipBtn.type = 'button';
    skipBtn.textContent = '跳过动画';
    skipBtn.setAttribute('aria-label', '跳过小鲸鱼海洋过场动画');
    skipZone.appendChild(skipBtn);
    host.appendChild(skipZone);

    const appRoot = (doc.getElementById && doc.getElementById('root')) || null;
    if (appRoot && appRoot.parentNode === doc.body && typeof doc.body.insertBefore === 'function') {
      doc.body.insertBefore(shadowHost, appRoot);
    } else {
      doc.body.appendChild(shadowHost);
    }
    doc.body.appendChild(host);

    const shadowCtx = shadowCanvas.getContext('2d');
    const veilCtx = veilCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!shadowCtx || !veilCtx || !fxCtx) {
      try { shadowHost.remove(); } catch {}
      try { host.remove(); } catch {}
      try { onRevealReady(); } catch {}
      try { onFinish(); } catch {}
      return { cancel() {}, active: false };
    }

    let underwaterActive = false;
    const taggedWaterPanes = [];

    function parseOpaqueColor(raw) {
      const s = String(raw || '').trim();
      if (!s || s === 'transparent' || s === 'rgba(0, 0, 0, 0)') return null;
      const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
      if (!m) return { css: s, lum: null };
      if (m[4] !== undefined && parseFloat(m[4]) <= 0.02) return null;
      return { css: s, lum: 0.2126 * (+m[1]) + 0.7152 * (+m[2]) + 0.0722 * (+m[3]) };
    }

    function activateUnderwaterLayer() {
      if (underwaterActive) return;
      underwaterActive = true;
      try {
        const rootEl = (doc.getElementById && doc.getElementById('root')) || null;
        const paneAnchor =
          doc.querySelector?.('[data-testid="conversation-view"]') ||
          doc.querySelector?.('.agy-home') ||
          doc.querySelector?.('[data-testid="overview-panel-host"]') ||
          doc.querySelector?.('.agy-shell');
        let pickedBg = null;
        if (rootEl && paneAnchor && typeof win.getComputedStyle === 'function') {
          let cur = paneAnchor;
          while (cur && cur !== rootEl && cur !== doc.body) {
            const cls = String(cur.className || '');
            // Only make open canvas wrappers transparent — keep sidebars, docks, composer cards & bubbles opaque!
            if (
              !cls.includes('surface-composer') &&
              !cls.includes('ag-cs-pinned-dock') &&
              !cls.includes('bg-sidebar')
            ) {
              const parsed = parseOpaqueColor(win.getComputedStyle(cur).backgroundColor);
              if (parsed) {
                if (!pickedBg) pickedBg = parsed;
                cur.setAttribute(WATER_PANE_ATTR, '1');
                taggedWaterPanes.push(cur);
              }
            }
            cur = cur.parentElement || cur.parentNode;
          }
          // Ensure .agy-shell & .agy-inset-shell are included even if paneAnchor was absent
          const shell = doc.querySelector?.('.agy-shell');
          if (shell && !shell.hasAttribute?.(WATER_PANE_ATTR)) {
            const parsed = parseOpaqueColor(win.getComputedStyle(shell).backgroundColor);
            if (parsed) {
              if (!pickedBg) pickedBg = parsed;
              shell.setAttribute(WATER_PANE_ATTR, '1');
              taggedWaterPanes.push(shell);
            }
          }
        }
        if (!pickedBg && typeof win.getComputedStyle === 'function' && doc.body) {
          pickedBg = parseOpaqueColor(win.getComputedStyle(doc.body).backgroundColor);
        }
        if (pickedBg) {
          shadowHost.style.backgroundColor = pickedBg.css;
          if (typeof pickedBg.lum === 'number') startedDark = pickedBg.lum < 128;
        }
        if (taggedWaterPanes.length > 0) {
          doc.documentElement.setAttribute(UNDERWATER_ATTR, '1');
        }
      } catch {}
    }

    function deactivateUnderwaterLayer() {
      if (!underwaterActive) return;
      underwaterActive = false;
      try { doc.documentElement.removeAttribute(UNDERWATER_ATTR); } catch {}
      while (taggedWaterPanes.length) {
        const el = taggedWaterPanes.pop();
        try { el.removeAttribute(WATER_PANE_ATTR); } catch {}
      }
      try { shadowHost.style.backgroundColor = ''; } catch {}
    }

    let W = Math.max(300, win.innerWidth || doc.documentElement.clientWidth || 1024);
    let H = Math.max(220, win.innerHeight || doc.documentElement.clientHeight || 720);
    let DPR = Math.min(win.devicePixelRatio || 1, 2);

    const oceanSolidCanvas = doc.createElement('canvas');
    const oceanSolidCtx = oceanSolidCanvas.getContext('2d');
    const codeLayer1 = doc.createElement('canvas');
    const codeLayer2 = doc.createElement('canvas');
    const codeLayer3 = doc.createElement('canvas');
    const codeCtx1 = codeLayer1.getContext('2d');
    const codeCtx2 = codeLayer2.getContext('2d');
    const codeCtx3 = codeLayer3.getContext('2d');

    let drainCols = [];
    let dripStreams = [];
    let targets = measureDomTargets(doc, W, H);
    const totalDuration = showCat && catMod ? TIMING.TOTAL_WITH_CAT : TIMING.TOTAL_NO_CAT;

    let bakedMask = 0;

    function buildPrebakedStage(stage) {
      const bit = 1 << stage;
      if (bakedMask & bit) return;
      bakedMask |= bit;
      const pw = Math.round(W * DPR), ph = Math.round(H * DPR);

      if (stage === 0) {
        oceanSolidCanvas.width = pw; oceanSolidCanvas.height = ph;
        if (oceanSolidCtx) {
          const g = oceanSolidCtx;
          g.save();
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.scale(DPR, DPR);

          const grad = g.createLinearGradient(0, 0, 0, H);
          grad.addColorStop(0.00, '#5576FF');
          grad.addColorStop(0.45, '#4D6BFE');
          grad.addColorStop(1.00, '#3654DC');
          g.fillStyle = grad;
          g.fillRect(0, 0, W, H);

          const ch = W > 1100 ? 14.0 : 12.0;
          const fs = W > 1100 ? 11 : 9.5;
          g.textBaseline = 'top';
          g.font = `700 ${fs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
          let charW = fs * 0.54;
          if (typeof g.measureText === 'function') {
            try {
              const mw = g.measureText('0a1b2c3d4e').width / 10;
              if (Number.isFinite(mw) && mw >= 3) charW = Math.min(charW, mw * 0.94);
            } catch {}
          }
          const cols = Math.ceil((W + 24) / charW) + 6;
          for (let row = 0, gy = 2; gy < H + ch; row += 1, gy += ch) {
            let whiteLine = '';
            let iceLine = '';
            let softLine = '';
            for (let c = 0; c < cols; c += 1) {
              const h = hash2(c * 1.43 + 0.5, row * 2.69 + 0.7);
              const chGlyph = GLYPHS[Math.floor(h * GLYPHS.length) % GLYPHS.length];
              if (h > 0.87) { whiteLine += chGlyph; iceLine += ' '; softLine += ' '; }
              else if (h > 0.64) { whiteLine += ' '; iceLine += chGlyph; softLine += ' '; }
              else if (h > 0.22) { whiteLine += ' '; iceLine += ' '; softLine += chGlyph; }
              else { whiteLine += ' '; iceLine += ' '; softLine += ' '; }
            }
            g.fillStyle = 'rgba(155, 192, 255, 0.42)';
            g.fillText(softLine, 2, gy);
            g.fillStyle = 'rgba(220, 238, 255, 0.74)';
            g.fillText(iceLine, 2, gy);
            g.fillStyle = 'rgba(255, 255, 255, 0.96)';
            g.fillText(whiteLine, 2, gy);
          }

          const foamCount = clamp(Math.floor((W * H) / 11000), 65, 145);
          for (let i = 0; i < foamCount; i++) {
            const fx = hash(i * 19.3 + 2) * W;
            const fy = hash(i * 41.7 + 7) * H;
            const sz = hash(i * 59.1) > 0.65 ? 4 : 3;
            g.fillStyle = `rgba(255, 255, 255, ${(0.55 + hash(i * 73.3) * 0.40).toFixed(2)})`;
            g.fillRect(Math.round(fx), Math.round(fy), sz, sz);
          }
          g.restore();
        }
        return;
      }

      const specs = [
        { canvas: codeLayer1, ctx: codeCtx1, fs: W > 1200 ? 12 : 10.5, weight: '700', rowH: W > 1200 ? 12 : 10, ox: 0, oy: 0, seed: 13, bgAlpha: 0, whiteRatio: 0.30 },
        { canvas: codeLayer2, ctx: codeCtx2, fs: W > 1200 ? 14 : 12, weight: '800', rowH: W > 1200 ? 11.5 : 9.8, ox: -3, oy: -2, seed: 41, bgAlpha: 0.28, whiteRatio: 0.24 },
        { canvas: codeLayer3, ctx: codeCtx3, fs: W > 1200 ? 16 : 13.5, weight: '900', rowH: W > 1200 ? 11 : 9.5, ox: 2, oy: 1, seed: 79, bgAlpha: 0.76, whiteRatio: 0.18 },
      ];
      const sp = specs[stage - 1];
      if (!sp) return;
      sp.canvas.width = pw; sp.canvas.height = ph;
      if (!sp.ctx) return;
      const g = sp.ctx;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.scale(DPR, DPR);
      g.clearRect(0, 0, W, H);
      if (sp.bgAlpha > 0) {
        g.fillStyle = `rgba(77, 107, 254, ${sp.bgAlpha})`;
        g.fillRect(0, 0, W, H);
      }
      g.textBaseline = 'top';
      g.font = `${sp.weight} ${sp.fs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      let spCharW = sp.fs * 0.54;
      if (typeof g.measureText === 'function') {
        try {
          const mw = g.measureText('0a1b2c3d4e').width / 10;
          if (Number.isFinite(mw) && mw >= 3) spCharW = Math.min(spCharW, mw * 0.94);
        } catch {}
      }
      const cols = Math.ceil((W + 24) / spCharW) + 6;
      for (let row = 0, y = sp.oy; y < H + sp.rowH; row += 1, y += sp.rowH) {
        let blueLine = '';
        let whiteLine = '';
        for (let c = 0; c < cols; c += 1) {
          const h = hash2(c * 1.91 + sp.seed, row * 3.17 + sp.seed);
          const ch = GLYPHS[Math.floor(h * GLYPHS.length) % GLYPHS.length];
          if (h > 1 - sp.whiteRatio) { whiteLine += ch; blueLine += ' '; }
          else { blueLine += ch; whiteLine += ' '; }
        }
        g.fillStyle = '#4D6BFE';
        g.fillText(blueLine, sp.ox, y);
        g.fillStyle = '#ffffff';
        g.fillText(whiteLine, sp.ox, y);
      }
      g.restore();
    }

    function prebakeNextStage() {
      if (bakedMask === 0b1111) return;
      for (let s = 0; s < 4; s++) {
        if (!(bakedMask & (1 << s))) { buildPrebakedStage(s); return; }
      }
    }

    function ensureAllLayersBaked() {
      if (bakedMask === 0b1111) return;
      for (let s = 0; s < 4; s++) buildPrebakedStage(s);
    }

    function initGeometry() {
      W = Math.max(300, win.innerWidth || doc.documentElement.clientWidth || 1024);
      H = Math.max(220, win.innerHeight || doc.documentElement.clientHeight || 720);
      DPR = Math.min(win.devicePixelRatio || 1, 2);
      shadowCanvas.width = Math.round(W * DPR);
      shadowCanvas.height = Math.round(H * DPR);
      veilCanvas.width = Math.round(W * DPR);
      veilCanvas.height = Math.round(H * DPR);
      fxCanvas.width = Math.round(W * DPR);
      fxCanvas.height = Math.round(H * DPR);

      const colW = W > 1200 ? 14 : 11;
      const numCols = Math.ceil(W / colW) + 1;
      drainCols = [];
      for (let i = 0; i < numCols; i++) {
        const r1 = hash(i * 13.7 + 2.1);
        const r2 = hash(i * 29.3 + 5.7);
        const r3 = hash(i * 53.1 + 9.3);
        const r4 = hash(i * 71.9 + 4.2);
        const r5 = hash(i * 97.3 + 1.9);
        const baseDelay = r1 * 0.26 + Math.abs(i / Math.max(1, numCols - 1) - 0.5) * 0.14;
        const hasDrop = r4 > 0.42;
        const dropLag = hasDrop ? (10 + r5 * 46) : 0;
        const dropTailLen = hasDrop ? (6 + Math.floor(r3 * 34)) : 0;
        drainCols.push({
          x: i * colW, w: colW,
          d3: baseDelay,
          d2: baseDelay + 0.14 + r3 * 0.10,
          d1: baseDelay + 0.30 + r1 * 0.12,
          speed: H * (0.64 + r2 * 0.38),
          hasDrop, dropLag, dropTailLen,
          dropWhite: r2 > 0.62,
        });
      }

      dripStreams = [];
      const streamCount = clamp(Math.floor(W / 18), 48, 86);
      for (let i = 0; i < streamCount; i++) {
        const r1 = hash(i * 17.3 + 3), r2 = hash(i * 41.9 + 11), r3 = hash(i * 67.1 + 23), r4 = hash(i * 89.7 + 37);
        if (r4 < 0.22) continue;
        dripStreams.push({
          x: Math.floor(r1 * W),
          startDelay: r2 * 0.52,
          speed: H * (0.52 + r3 * 0.66),
          len: 3 + Math.floor(r4 * 9),
          seed: i * 131 + 7,
        });
      }

      bakedMask = 0;
      targets = measureDomTargets(doc, W, H);
    }

    // Continuous 1.5-lap forward counter-clockwise orbit (1 full lap + 0.5 surfacing lap at identical angular speed!)
    // - u in [0..0.657]: 1 full slow lap (2*PI over 2.30s)
    // - u in [0.657..1.00]: smooth continuous forward half-lap (+PI over 1.20s, NEVER abruptly reversing direction!)
    //   arriving right at the top-right breach launch point (~W*0.78, H*0.26)!
    function evalUnderwaterOrbit(u) {
      const startTheta = Math.PI * 0.78;
      const totalSweep = Math.PI * 3.0; // 1.5 full continuous counter-clockwise laps -> ends at -2.22*PI == -0.22*PI (top-right!)
      const theta = startTheta - u * totalSweep;
      const rx = W * 0.36;
      const ry = H * 0.33;
      const cx = W * 0.50;
      const cy = H * 0.49;
      return {
        x: cx + Math.cos(theta) * rx,
        y: cy + Math.sin(theta) * ry + Math.sin(u * Math.PI * 3) * 8,
      };
    }

    function drawShadowLayer(t) {
      shadowCtx.save();
      shadowCtx.setTransform(1, 0, 0, 1, 0, 0);
      shadowCtx.clearRect(0, 0, shadowCanvas.width, shadowCanvas.height);

      // Strictly ONLY draw silhouette AFTER Act 1 whale + Cat/Crab wash complete!
      if (t >= TIMING.SHADOW_START && t < TIMING.BREACH_START + 0.16) {
        activateUnderwaterLayer();
        shadowCtx.scale(DPR, DPR);
        const totalShadowDur = TIMING.BREACH_START - TIMING.SHADOW_START;
        const u = clamp((t - TIMING.SHADOW_START) / totalShadowDur, 0, 1);
        const fadeIn = clamp((t - TIMING.SHADOW_START) / 0.35, 0, 1);
        const fadeOut = t > TIMING.BREACH_START ? clamp(1 - (t - TIMING.BREACH_START) / 0.16, 0, 1) : 1;

        const cur = evalUnderwaterOrbit(u);
        const prev = evalUnderwaterOrbit(Math.max(0, u - 0.01));
        const ang = Math.atan2(cur.y - prev.y, cur.x - prev.x);

        // Surfacing progression during the final smooth forward half-lap (Bridge Plan A!)
        const bp = t >= TIMING.BRIDGE_START
          ? clamp((t - TIMING.BRIDGE_START) / (TIMING.BREACH_START - TIMING.BRIDGE_START), 0, 1)
          : 0;

        const baseScale = clamp(Math.min(W, H) / 480, 1.0, 2.0);
        const depthScale = baseScale * (0.84 + u * 0.44 + easeInOutCubic(bp) * 0.52);
        const depthAlpha = (0.42 + u * 0.26 + bp * 0.22) * fadeIn * fadeOut;

        const trail = [];
        for (let k = 10; k >= 1; k--) {
          trail.push(evalUnderwaterOrbit(Math.max(0, u - k * 0.014)));
        }
        const tailFreq = 5.0 + bp * 4.5;
        drawPixelUnderwaterSilhouette(shadowCtx, cur.x, cur.y, ang, depthScale, depthAlpha, Math.sin(t * tailFreq), trail, startedDark);
      } else if (underwaterActive) {
        deactivateUnderwaterLayer();
      }

      shadowCtx.restore();
    }

    function drawVeilLayer(t, allowDrain) {
      veilCtx.save();
      veilCtx.setTransform(1, 0, 0, 1, 0, 0);
      veilCtx.clearRect(0, 0, veilCanvas.width, veilCanvas.height);
      if (t < TIMING.BREACH_START || t >= TIMING.DRIP_END + 0.18) {
        veilCtx.restore();
        return false;
      }
      ensureAllLayersBaked();
      veilCtx.scale(DPR, DPR);

      if (t < TIMING.OCEAN_FULL) {
        const sp = clamp((t - TIMING.BREACH_START) / (TIMING.OCEAN_FULL - TIMING.BREACH_START), 0, 1);
        const burstX = W * (0.78 - sp * 0.32);
        const burstY = H * (0.26 + sp * 0.24);
        const maxR = Math.hypot(W, H) * 1.18;
        const rad = easeOutCubic(clamp(sp * 1.14, 0, 1)) * maxR;

        veilCtx.save();
        veilCtx.beginPath();
        const segs = 84;
        for (let i = 0; i <= segs; i++) {
          const ang = (i / segs) * Math.PI * 2;
          const wob =
            1 +
            Math.sin(ang * 7 + t * 7.5) * 0.065 * (1 - sp * 0.5) +
            Math.cos(ang * 13 - t * 6.0) * 0.032 * (1 - sp * 0.5);
          const px = burstX + Math.cos(ang) * rad * wob;
          const py = burstY + Math.sin(ang) * rad * wob;
          if (i === 0) veilCtx.moveTo(px, py); else veilCtx.lineTo(px, py);
        }
        veilCtx.closePath();
        veilCtx.clip();
        veilCtx.drawImage(oceanSolidCanvas, 0, 0, W, H);
        veilCtx.restore();

        if (sp > 0.80) {
          veilCtx.globalAlpha = easeInOutCubic((sp - 0.80) / 0.20);
          veilCtx.drawImage(oceanSolidCanvas, 0, 0, W, H);
          veilCtx.globalAlpha = 1;
        }
        veilCtx.restore();
        return false;
      }

      if (!allowDrain || t < TIMING.DRIP_START) {
        veilCtx.drawImage(oceanSolidCanvas, 0, 0, W, H);
        veilCtx.restore();
        return true;
      }

      // Act 4: Reverse 3-layer GPU-blitted ocean code drain + randomized presence & length of droplets!
      const elapsed = t - TIMING.DRIP_START;
      const drainDur = Math.max(0.2, TIMING.DRIP_END - TIMING.DRIP_START);
      const gp = clamp(elapsed / drainDur, 0, 1);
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

      const endFade = t > TIMING.DRIP_END - 0.14 ? clamp(1 - (t - (TIMING.DRIP_END - 0.14)) / 0.24, 0, 1) : 1;
      veilCtx.globalAlpha = endFade;

      for (let c = 0; c < drainCols.length; c++) {
        const col = drainCols[c];
        const y3 = Math.max(0, (elapsed - col.d3) * col.speed);
        const y2 = Math.max(0, (elapsed - col.d2) * col.speed);
        const y1 = Math.max(0, (elapsed - col.d1) * col.speed);

        const solidTop = Math.min(H + 10, y3 + 48);
        if (solidTop < H) blitCol(oceanSolidCanvas, col.x, col.w + 1, solidTop, H);
        if (y3 < solidTop && y3 < H) blitCol(codeLayer3, col.x, col.w, y3, Math.min(H, solidTop));
        if (y2 < y3 && y2 < H) blitCol(codeLayer2, col.x, col.w, y2, Math.min(H, y3 + 12));
        if (y1 < y2 && y1 < H) blitCol(codeLayer1, col.x, col.w, y1, Math.min(H, y2 + 12));

        if (col.hasDrop && y1 > 8 && y1 < H + 40) {
          const dropHeadY = y1 - col.dropLag * (1 - gp * 0.45);
          if (dropHeadY > 4 && dropHeadY < H - 4) {
            const dx = col.x + Math.floor(col.w * 0.5) - 2;
            const tailH = Math.max(2, Math.round(col.dropTailLen * (1 - gp * 0.35)));
            veilCtx.fillStyle = col.dropWhite ? 'rgba(215, 236, 255, 0.72)' : 'rgba(77, 107, 254, 0.52)';
            veilCtx.fillRect(dx + 1, Math.max(0, Math.round(dropHeadY - tailH)), 2, tailH);
            veilCtx.fillStyle = '#4D6BFE';
            veilCtx.fillRect(dx, Math.round(dropHeadY), 4, 6);
            veilCtx.fillStyle = '#ffffff';
            veilCtx.fillRect(dx + 1, Math.round(dropHeadY + 3), 2, 2);
          }
        }
      }

      const flicker = Math.floor(t * 14);
      const dropFs = W > 1200 ? 13 : 11.5;
      const stepY = dropFs * 0.98;
      const streamColors = ['#ffffff', 'rgba(216,238,255,0.88)', 'rgba(77,107,254,0.82)', 'rgba(77,107,254,0.42)'];
      veilCtx.textBaseline = 'top';
      veilCtx.font = `700 ${dropFs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      for (let i = 0; i < dripStreams.length; i++) {
        const st = dripStreams[i];
        const dt = elapsed - st.startDelay;
        if (dt <= 0) continue;
        const headY = dt * st.speed;
        if (headY - st.len * stepY > H + 16) continue;
        const headRow = Math.floor(headY / stepY);
        for (let k = 0; k < st.len; k++) {
          const row = headRow - k, y = row * stepY;
          if (y < -14 || y > H + 10) continue;
          veilCtx.fillStyle = streamColors[k === 0 ? 0 : k < 2 ? 1 : k < 5 ? 2 : 3];
          veilCtx.fillText(GLYPHS[Math.floor(hash(st.seed + row * 19 + (k < 2 ? flicker : 0)) * GLYPHS.length)], st.x, y);
        }
      }

      veilCtx.globalAlpha = 1;
      veilCtx.restore();
      return false;
    }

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
        if (pt > 0.10 && pt < 0.48) eyeLookX = targets.perchX < cx ? -0.55 : 0.55;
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

    function drawFxLayer(t) {
      fxCtx.save();
      fxCtx.setTransform(1, 0, 0, 1, 0, 0);
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      fxCtx.scale(DPR, DPR);

      const {
        perchX, perchY, whaleRailY, whaleScale,
        hasDomCat, catX, catRailY, catScale,
        hasDomCrab, crabX, crabRailY, crabScale,
      } = targets;

      // ── ACT 1: Whale leap & plunge -> Plan 1 Pixel Breaking Wave Wall washes Cat & Crab under railY! ──
      if (t >= TIMING.DIVE_START && t < TIMING.WAVE_WASH_END) {
        const washHitCat = TIMING.DIVE_SPLASH + 0.10;
        const washHitCrab = TIMING.DIVE_SPLASH + 0.18;

        // Cat washed under railY by sweeping pixel wave
        if ((showCat || hasDomCat) && catMod) {
          const catRestY = catRailY - catScale * 5.5;
          const pushDir = catX < perchX ? -1 : 1;
          if (t < washHitCat) {
            const hop = t > TIMING.DIVE_PEAK ? Math.sin(clamp((t - TIMING.DIVE_PEAK) / 0.25, 0, 1) * Math.PI) * 7 : 0;
            fxCtx.save();
            fxCtx.beginPath(); fxCtx.rect(0, 0, W, catRailY + 1); fxCtx.clip();
            catMod.drawGeminiCat(fxCtx, catX, catRestY - hop, catScale, t, {
              mood: 'idle',
              eyeLookX: perchX > catX ? 0.65 : -0.65,
              armsOverride: t > TIMING.DIVE_PEAK ? 'up' : 'idle',
              earTwitchOverride: t > TIMING.DIVE_PEAK ? 0.8 : 0,
            });
            fxCtx.restore();
            if (t > TIMING.DIVE_PEAK) {
              fxCtx.fillStyle = '#f5bc16';
              fxCtx.font = '800 13px ui-monospace, monospace';
              fxCtx.fillText('!', Math.round(catX - 3), Math.round(catRestY - catScale * 8.6));
            }
          } else {
            const wp = clamp((t - washHitCat) / 0.52, 0, 1);
            const sinkY = catRestY - Math.sin(clamp(wp * 2.1, 0, 1) * Math.PI) * 11 + easeInQuad(wp) * catScale * 17;
            fxCtx.save();
            fxCtx.beginPath(); fxCtx.rect(0, 0, W, catRailY + 1); fxCtx.clip();
            catMod.drawGeminiCat(fxCtx, catX + pushDir * wp * 22, sinkY, catScale, t, {
              mood: 'idle',
              rot: pushDir * wp * 0.92,
              armsOverride: 'up',
              earTwitchOverride: 0.9,
            });
            fxCtx.restore();
          }
        }

        // Crab washed under railY by sweeping pixel wave (when Clawd coexists!)
        if (hasDomCrab) {
          const crabRestY = crabRailY - crabScale * 4.9;
          const pushDir = crabX < perchX ? -1 : 1;
          if (t < washHitCrab) {
            const hop = t > TIMING.DIVE_PEAK + 0.06 ? Math.sin(clamp((t - (TIMING.DIVE_PEAK + 0.06)) / 0.25, 0, 1) * Math.PI) * 6 : 0;
            drawPixelCrabWash(fxCtx, crabX, crabRestY - hop, crabScale, {
              armsUp: t > TIMING.DIVE_PEAK + 0.06,
              clipRailY: crabRailY,
            });
            if (t > TIMING.DIVE_PEAK + 0.06) {
              fxCtx.fillStyle = '#d97757';
              fxCtx.font = '800 13px ui-monospace, monospace';
              fxCtx.fillText('!', Math.round(crabX - 3), Math.round(crabRestY - crabScale * 6.5));
            }
          } else {
            const wp = clamp((t - washHitCrab) / 0.52, 0, 1);
            const sinkY = crabRestY - Math.sin(clamp(wp * 2.1, 0, 1) * Math.PI) * 10 + easeInQuad(wp) * crabScale * 16;
            drawPixelCrabWash(fxCtx, crabX + pushDir * wp * 24, sinkY, crabScale, {
              rot: pushDir * wp * 1.0,
              armsUp: true,
              clipRailY: crabRailY,
            });
          }
        }

        // Chibi square whale leaps upward & plunges into composer horizontal water line
        const diveDir = (hasDomCat && catX > perchX) || (hasDomCrab && crabX > perchX) ? 1 : -1;
        const diveX = perchX + diveDir * 16 * clamp((t - TIMING.DIVE_START) / (TIMING.DIVE_SUBMERGE_END - TIMING.DIVE_START), 0, 1);
        if (t < TIMING.DIVE_PEAK) {
          const jp = (t - TIMING.DIVE_START) / (TIMING.DIVE_PEAK - TIMING.DIVE_START);
          const arcY = Math.sin(jp * Math.PI * 0.5) * 90;
          whaleMod.drawDeepSeekWhale(fxCtx, diveX, perchY - arcY, whaleScale, t, {
            pose: 'jump', facing: diveDir, rot: diveDir * jp * 0.34,
            squashX: 0.90, squashY: 1.12, spoutStrength: 0.72 * (1 - jp * 0.5), swimBob: false,
          });
        } else if (t < TIMING.DIVE_SUBMERGE_END) {
          const dp = (t - TIMING.DIVE_PEAK) / (TIMING.DIVE_SUBMERGE_END - TIMING.DIVE_PEAK);
          const y = (perchY - 90) + easeInQuad(dp) * 142;
          whaleMod.drawDeepSeekWhale(fxCtx, diveX, y, whaleScale, t, {
            pose: 'jump', facing: diveDir, rot: diveDir * (0.34 - dp * 1.48),
            squashX: 0.88, squashY: 1.15,
            railY: t >= TIMING.DIVE_SPLASH - 0.04 ? whaleRailY : null,
            showWaterLine: false, swimBob: false,
          });
        }

        // Plan 1: Stepped Pixel Breaking Wave Wall sweeping out to hit Cat & Crab!
        if (t >= TIMING.DIVE_SPLASH) {
          const sp = clamp((t - TIMING.DIVE_SPLASH) / (TIMING.WAVE_WASH_END - TIMING.DIVE_SPLASH), 0, 1);
          const leftSpan = Math.max(120, Math.abs(perchX - catX) + 70);
          const rightSpan = Math.max(120, hasDomCrab ? Math.abs(crabX - perchX) + 70 : 150);
          drawPixelWaveWallSplash(fxCtx, perchX + diveDir * 16, whaleRailY, whaleScale, sp, t, {
            leftDist: leftSpan,
            rightDist: rightSpan,
          });
        }
      }

      // ── BRIDGE PLAN A: Boiling pixel bubbles & code surface tension at top-right during final half-lap! ──
      if (t >= TIMING.BRIDGE_START + 0.25 && t < TIMING.BREACH_START + 0.10) {
        const boil = clamp((t - (TIMING.BRIDGE_START + 0.25)) / (TIMING.BREACH_START - (TIMING.BRIDGE_START + 0.25)), 0, 1);
        const target = evalUnderwaterOrbit(1);
        const bx = target.x, by = target.y;
        const r = 18 + boil * 74;
        fxCtx.save();
        fxCtx.globalAlpha = boil * 0.78;
        fxCtx.strokeStyle = '#9ED4FF';
        fxCtx.lineWidth = 2;
        fxCtx.strokeRect(Math.round(bx - r), Math.round(by - r * 0.72), Math.round(r * 2), Math.round(r * 1.44));
        fxCtx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        fxCtx.textAlign = 'center';
        for (let i = 0; i < 22; i++) {
          const a = hash(i * 19.3) * Math.PI * 2;
          const d = hash(i * 37.1) * r * 0.95;
          const px = bx + Math.cos(a) * d;
          const py = by + Math.sin(a) * d * 0.75 - ((t * 48 + i * 11) % 22);
          fxCtx.fillStyle = i % 2 === 0 ? '#ffffff' : '#87b8ff';
          fxCtx.globalAlpha = boil * (0.55 + hash(i * 51) * 0.45);
          if (i % 3 === 0) fxCtx.fillText(CODE_SPLASH[i % CODE_SPLASH.length], Math.round(px), Math.round(py));
          else fxCtx.fillRect(Math.round(px), Math.round(py), 4, 4);
        }
        fxCtx.restore();
      }

      // ── ACT 3: Minimalist white code-square breach -> Happy TR->BL leap -> White code-square ocean re-entry! ──
      if (t >= TIMING.BREACH_START && t < TIMING.OCEAN_FULL + 0.14) {
        const launch = evalUnderwaterOrbit(1);
        const startX = launch.x, startY = launch.y;
        const reentryX = W * 0.22, reentryY = H * 0.74;

        // 1) Minimalist white square + abundant white code-glyph breach splash!
        const breachSplashP = clamp((t - TIMING.BREACH_START) / 0.72, 0, 1);
        drawMinimalWhiteCodeBurst(fxCtx, startX, startY, breachSplashP, 1.15, true);

        // 2) Happy (^ ^) chibi square whale leaping joyfully Top-Right -> Bottom-Left!
        if (t < TIMING.BREACH_REENTRY + 0.16) {
          const lp = clamp((t - TIMING.BREACH_START) / (TIMING.BREACH_REENTRY - TIMING.BREACH_START), 0, 1);
          const arcP = easeInOutCubic(lp);
          const wx = startX + (reentryX - startX) * arcP;
          const wy = startY + (reentryY - startY) * arcP - Math.sin(arcP * Math.PI) * Math.min(H * 0.26, 175)
            + (t > TIMING.BREACH_REENTRY ? (t - TIMING.BREACH_REENTRY) * 210 : 0);
          const heroScale = clamp(whaleScale * 1.46, 3.8, 5.4);
          whaleMod.drawDeepSeekWhale(fxCtx, wx, wy, heroScale, t, {
            pose: 'happy',
            facing: -1,
            rot: -0.26 + arcP * 0.56,
            squashX: 1.04,
            squashY: 1.02,
            spoutStrength: 1.35 * (1 - arcP * 0.30),
            railY: t >= TIMING.BREACH_REENTRY - 0.04 ? reentryY + 8 : null,
            showWaterLine: false,
            swimBob: false,
          });
        }

        // 3) Re-entering the blue code ocean at bottom-left -> Minimalist white square + rich white code splash!
        if (t >= TIMING.BREACH_REENTRY - 0.02) {
          const rp = clamp((t - (TIMING.BREACH_REENTRY - 0.02)) / 0.56, 0, 1);
          drawMinimalWhiteCodeBurst(fxCtx, reentryX, reentryY, rp, 1.12, true);
          drawMinimalWhiteSideSplash(fxCtx, reentryX, reentryY + 8, whaleScale * 1.15, rp, 1.05);
        }
      }

      // ── ACT 5: Whale splashes back onto composer perch with minimalist WHITE code-square splashes! ──
      if (showWhale && t >= TIMING.LAND_START && t < TIMING.LAND_END) {
        if (t < TIMING.LAND_SPLASH) {
          const lp = clamp((t - TIMING.LAND_START) / (TIMING.LAND_SPLASH - TIMING.LAND_START), 0, 1);
          const startX = perchX - 46;
          const cx = startX + (perchX - startX) * easeOutCubic(lp);
          const cy = (perchY - 68) + easeInQuad(lp) * 68;
          whaleMod.drawDeepSeekWhale(fxCtx, cx, cy, whaleScale, t, {
            pose: 'happy', facing: 1, rot: -0.18 + lp * 0.24,
            squashX: 0.94, squashY: 1.08, spoutStrength: 0.9, swimBob: false,
          });
        } else {
          const sp = clamp((t - TIMING.LAND_SPLASH) / (TIMING.LAND_END - TIMING.LAND_SPLASH), 0, 1);
          const bounce = Math.sin(clamp(sp * 1.4, 0, 1) * Math.PI) * (1 - sp);
          whaleMod.drawDeepSeekWhale(fxCtx, perchX, perchY + bounce * 3.5, whaleScale, t, {
            pose: sp < 0.65 ? 'happy' : 'swim',
            facing: -1,
            squashX: 1 + bounce * 0.18, squashY: 1 - bounce * 0.16,
            spoutStrength: sp < 0.55 ? (1 - sp / 0.55) * 1.0 : 0,
            railY: whaleRailY, showWaterLine: true, swimBob: false,
          });
          drawMinimalWhiteSideSplash(fxCtx, perchX, whaleRailY, whaleScale, sp, 1.15);
        }
      }

      // Act 5b: Crab pops back up cheerfully if Clawd coexisted, and Cat does her shy peek emergence!
      if (hasDomCrab && t >= TIMING.LAND_SPLASH && t < TIMING.LAND_END) {
        const popP = easeOutCubic(clamp((t - TIMING.LAND_SPLASH) / 0.50, 0, 1));
        const crabRestY = crabRailY - crabScale * 4.9;
        drawPixelCrabWash(fxCtx, crabX, crabRestY + (1 - popP) * crabScale * 14, crabScale, {
          armsUp: popP < 0.8,
          clipRailY: crabRailY,
        });
      }
      drawCatFusedEntrance(fxCtx, t);

      fxCtx.restore();
    }

    let revealed = false, oceanCoverFrames = 0, whaleUnhidden = false, crabUnhidden = false, remeasuredAfterReveal = 0, finished = false;
    let rafId = 0, lastTs = null, animT = 0;

    function triggerRevealOnce() {
      if (revealed) return;
      revealed = true;
      try { doc.documentElement.setAttribute(ACTIVE_WHALE_ATTR, '1'); } catch {}
      try { doc.documentElement.setAttribute(ACTIVE_CAT_ATTR, '1'); } catch {}
      try { doc.documentElement.setAttribute(ACTIVE_CRAB_ATTR, '1'); } catch {}
      try { onRevealReady(); } catch {}
      try { targets = measureDomTargets(doc, W, H); } catch {}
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
      try { win.removeEventListener('resize', onResize); } catch {}
      try { doc.removeEventListener('keydown', onKeyDown, true); } catch {}
      try { doc.removeEventListener('visibilitychange', onVisChange); } catch {}
      try { skipBtn.removeEventListener('click', onSkipClick); } catch {}
      triggerRevealOnce();
      deactivateUnderwaterLayer();
      try { doc.documentElement.removeAttribute(ACTIVE_WHALE_ATTR); } catch {}
      try { doc.documentElement.removeAttribute(ACTIVE_CAT_ATTR); } catch {}
      try { doc.documentElement.removeAttribute(ACTIVE_CRAB_ATTR); } catch {}
      try { shadowHost.remove(); } catch {}
      try { host.remove(); } catch {}
      try { onFinish(); } catch {}
    }

    try { win.addEventListener('resize', onResize); } catch {}
    try { doc.addEventListener('keydown', onKeyDown, true); } catch {}
    try { doc.addEventListener('visibilitychange', onVisChange); } catch {}

    try { doc.documentElement.setAttribute(ACTIVE_WHALE_ATTR, '1'); } catch {}
    try { doc.documentElement.setAttribute(ACTIVE_CAT_ATTR, '1'); } catch {}
    try { doc.documentElement.setAttribute(ACTIVE_CRAB_ATTR, '1'); } catch {}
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

      if (t < TIMING.BREACH_START) prebakeNextStage();

      drawShadowLayer(t);
      const oceanOpaqueNow = drawVeilLayer(t, revealed);
      drawFxLayer(t);

      if (!revealed) {
        if (oceanCoverFrames >= 1) {
          triggerRevealOnce();
        } else if (oceanOpaqueNow) {
          oceanCoverFrames += 1;
        }
      }

      if (revealed && remeasuredAfterReveal < 5 && t < TIMING.DRIP_START + 0.25) {
        remeasuredAfterReveal += 1;
        targets = measureDomTargets(doc, W, H);
      }

      if (t >= TIMING.LAND_END && !whaleUnhidden) {
        whaleUnhidden = true;
        try { doc.documentElement.removeAttribute(ACTIVE_WHALE_ATTR); } catch {}
        targets = measureDomTargets(doc, W, H);
      }
      if (t >= TIMING.LAND_END && !crabUnhidden) {
        crabUnhidden = true;
        try { doc.documentElement.removeAttribute(ACTIVE_CRAB_ATTR); } catch {}
      }

      if (t >= totalDuration) { cleanup(); return; }
      rafId = win.requestAnimationFrame(frame);
    }

    rafId = win.requestAnimationFrame(frame);
    return { cancel: cleanup, get active() { return !finished; } };
  }

  return {
    OVERLAY_CLASS,
    SHADOW_HOST_CLASS,
    UNDERWATER_ATTR,
    WATER_PANE_ATTR,
    ACTIVE_WHALE_ATTR,
    ACTIVE_CAT_ATTR,
    ACTIVE_CRAB_ATTR,
    DEFAULT_MAX_FRAME_DT,
    TIMING,
    drawPixelWaveWallSplash,
    drawMinimalWhiteCodeBurst,
    drawMinimalWhiteSideSplash,
    drawPixelUnderwaterSilhouette,
    canRunTransition,
    measureDomTargets,
    playWhaleIntroTransition,
  };
});
