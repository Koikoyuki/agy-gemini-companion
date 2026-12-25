(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agWcDeepSeekWhale = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  // DeepSeek Pixel Little Whale Companion — Option A (Front-Facing Symmetric Square Whale)
  // - Exact 32x24px square body (10 x 7.5 cells @ p = 3.2), matching Clawd & Gemini Cat!
  // - Flat official DeepSeek Blue (#4D6BFE) with zero vertical gradient + 1-cell shade edge (#3A54D6).
  // - Swims gently along the composer's top edge as a horizontal water surface, with tail-slap splash,
  //   blowhole water spout, sleeping bubbles, free-drag & swim-back physics, and smart coexistence layout.

  const WHALE_CLASS = 'ag-wc-deepseek-whale';
  const WHALE_STYLE_ID = 'ag-wc-whale-css';
  const HOLD_DRAG_MS = 190;
  const MOVE_DRAG_PX = 5;
  const SLEEP_AFTER_MS = 60000;

  const DS_BLUE = '#4D6BFE';
  const DS_SHADE = '#3A54D6';
  const DS_BELLY = '#EAF2FF';
  const DS_BELLY_HI = '#F5F9FF';
  const DS_EYE = '#141413';
  const DS_SMILE = '#1E327A';

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function ensureStyles(doc) {
    if (!doc || !doc.head) return;
    let style = doc.getElementById && doc.getElementById(WHALE_STYLE_ID);
    const css =
      // Standalone default: replaces Clawd on the right side of the composer rail
      `.${WHALE_CLASS}{position:absolute;right:-12px;bottom:calc(100% + var(--ag-cs-crab-lift, 0px));z-index:12!important;width:136px;height:88px;pointer-events:none;user-select:none;transition:opacity 120ms ease,bottom 160ms ease,right 180ms ease;will-change:transform;}` +
      // Coexisting with Claude Studio / external Cat: move DeepSeek Whale cleanly to the LEFT of Cat (or Crab)!
      `.${WHALE_CLASS}[data-coexist-cs="1"][data-has-clawd="1"][data-has-cat="1"]{right:158px;}` +
      `.${WHALE_CLASS}[data-coexist-cs="1"][data-has-clawd="0"][data-has-cat="1"]{right:88px;}` +
      `.${WHALE_CLASS}[data-coexist-cs="1"][data-has-clawd="1"][data-has-cat="0"]{right:76px;}` +
      `.${WHALE_CLASS}[data-coexist-cs="1"][data-has-clawd="0"][data-has-cat="0"]{right:-12px;}` +
      `[data-ag-cs-crab-lifted="1"] .${WHALE_CLASS}{z-index:14!important;}` +
      `[data-testid="agent-input-box"][data-ag-cs-crab-tucked="1"] .${WHALE_CLASS}{opacity:0!important;pointer-events:none!important;}` +
      `html[data-ag-wc-intro-whale-hidden="1"] .${WHALE_CLASS}{visibility:hidden!important;}` +
      `.${WHALE_CLASS}-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated;pointer-events:none;}` +
      `.${WHALE_CLASS}-hit{position:absolute;left:28px;top:38px;width:80px;height:50px;pointer-events:auto;touch-action:none;cursor:grab;}` +
      `.${WHALE_CLASS}[data-drag-enabled="0"] .${WHALE_CLASS}-hit{cursor:pointer;}` +
      `.${WHALE_CLASS}[data-submerged="1"] .${WHALE_CLASS}-hit{pointer-events:none!important;}` +
      `.${WHALE_CLASS}[data-dragging="1"],[data-ag-cs-crab-lifted="1"] .${WHALE_CLASS}[data-dragging="1"]{z-index:2147483000!important;transition:none!important;will-change:transform;}` +
      `.${WHALE_CLASS}[data-dragging="1"] .${WHALE_CLASS}-hit{cursor:grabbing;}` +
      `.${WHALE_CLASS}[data-returning="1"],[data-ag-cs-crab-lifted="1"] .${WHALE_CLASS}[data-returning="1"]{z-index:2147483000!important;transition:none!important;will-change:transform;}`;
    if (!style) {
      style = doc.createElement('style');
      style.id = WHALE_STYLE_ID;
      style.textContent = css;
      doc.head.appendChild(style);
    } else if (style.textContent !== css) {
      style.textContent = css;
    }
  }

  const SPLASH_CODE = ['~', '0', '1', '{', '}', '*'];

  function easeOutCubic(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function easeOutBack(x) {
    x = clamp(x, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); }

  function drawPixelSparkle(ctx, x, y, s, color, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x - s * 0.5), Math.round(y - s * 1.5), Math.max(1, Math.round(s)), Math.max(1, Math.round(s * 3)));
    ctx.fillRect(Math.round(x - s * 1.5), Math.round(y - s * 0.5), Math.max(1, Math.round(s * 3)), Math.max(1, Math.round(s)));
    ctx.restore();
  }

  function drawWaterCodeBurst(ctx, cx, railY, p, progress, scale = 1, seed = 11) {
    if (progress <= 0 || progress >= 1) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 2000, railY + 2);
    ctx.clip();

    const alpha = progress < 0.14 ? progress / 0.14 : Math.pow(1 - (progress - 0.14) / 0.86, 1.15);
    // Clean white pixel surface line ripple
    const rimW = (6.2 + easeOutCubic(progress) * 9.5) * p * scale;
    ctx.globalAlpha = alpha * 0.86;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(cx - rimW), Math.round(railY - 2), Math.round(rimW * 2), 2);
    ctx.fillStyle = '#9de3ff';
    ctx.globalAlpha = alpha * 0.60;
    ctx.fillRect(Math.round(cx - rimW * 1.15), Math.round(railY - 1), Math.round(rimW * 2.3), 1);

    // Minimalist white pixel squares + code glyphs spraying cleanly from water line
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const count = scale >= 0.9 ? 14 : 9;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 0.25 + hash(seed + i * 19.3) * 0.95;
      const vx = side * (16 + spread * 34) * scale;
      const vy = -(26 + hash(seed + i * 37.1) * 34) * scale;
      const g = 105 * scale;
      const px = cx + vx * progress;
      const py = railY - 2 + vy * progress + 0.5 * g * progress * progress;
      if (py > railY + 2) continue;
      ctx.globalAlpha = alpha * (0.65 + hash(seed + i * 53.7) * 0.35);
      ctx.fillStyle = i % 3 === 2 ? '#b8e0ff' : '#ffffff';
      if (i % 2 === 0) {
        ctx.fillText(SPLASH_CODE[(i + seed) % SPLASH_CODE.length], Math.round(px), Math.round(py));
      } else {
        const sz = i % 4 === 1 ? 4 : 3;
        ctx.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), sz, sz);
      }
    }
    ctx.restore();
  }

  function drawWaterSurface(ctx, cx, railY, p, t, intensity = 1) {
    ctx.save();
    const r = (gx, gy, gw, gh, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(cx + gx * p), Math.round(railY + gy * p), Math.max(1, Math.round(gw * p)), Math.max(1, Math.round(gh * p)));
    };
    const wave = Math.sin(t * 4.2) * 0.65;
    const wave2 = Math.cos(t * 5.4) * 0.55;
    const span = 6.8 + intensity * 1.3;
    r(-span, -0.7, span * 2, 0.7, 'rgba(77, 107, 254, 0.50)');
    r(-span * 0.72 + wave * 0.4, -1.0, span * 1.44, 0.45, 'rgba(165, 205, 255, 0.85)');
    r(-3.8 + wave, -1.05, 2.0, 0.45, '#ffffff');
    r(1.6 - wave2, -1.05, 2.2, 0.45, '#ffffff');
    if (intensity > 1.1) {
      const sp = Math.abs(Math.sin(t * 14));
      r(-6.6 - sp * 1.4, -2.0 - sp * 1.5, 0.9, 0.9, '#c7ecff');
      r(6.0 + sp * 1.4, -1.8 - sp * 1.7, 0.9, 0.9, '#ffffff');
    }
    ctx.restore();
  }

  function drawWaterSpout(ctx, bx, by, p, t, strength = 1) {
    if (strength <= 0.05) return;
    ctx.save();
    const r = (gx, gy, gw, gh, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(bx + gx * p), Math.round(by + gy * p), Math.max(1, Math.round(gw * p)), Math.max(1, Math.round(gh * p)));
    };
    const h = (2.4 + Math.sin(t * 10) * 0.45) * strength;
    const d = (t * 3.2) % 1;
    r(-0.5, -h, 1.0, h, '#8fd6ff');
    r(-1.9 * strength, -h - 0.5, 1.2, 0.8, '#d8f3ff');
    r(0.7 * strength, -h - 0.5, 1.2, 0.8, '#d8f3ff');
    r(-2.8 * strength, -h + 0.4 + d * 1.4, 0.9, 0.9, '#ffffff');
    r(1.9 * strength, -h + 0.4 + ((d + 0.35) % 1) * 1.4, 0.9, 0.9, '#ffffff');
    ctx.restore();
  }

  function drawSleepBubbleWithZ(ctx, bx, by, radiusPx, alpha, letter, isBig) {
    if (alpha <= 0.03) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const s = Math.max(8, Math.round(radiusPx * 2));
    const x = Math.round(bx - s / 2);
    const y = Math.round(by - s / 2);
    const rim = Math.max(1.5, Math.round(s * 0.11));

    // Translucent ocean-blue glass fill
    ctx.fillStyle = 'rgba(143, 214, 255, 0.24)';
    ctx.fillRect(x + rim, y + rim, s - rim * 2, s - rim * 2);

    // Crisp pixel rim with corner cutouts
    ctx.fillStyle = '#87c5ff';
    ctx.fillRect(x + rim, y, s - rim * 2, rim);
    ctx.fillRect(x + rim, y + s - rim, s - rim * 2, rim);
    ctx.fillRect(x, y + rim, rim, s - rim * 2);
    ctx.fillRect(x + s - rim, y + rim, rim, s - rim * 2);

    // Wrapped z / Z centered inside bubble
    const fs = Math.max(7, Math.round(s * (isBig ? 0.54 : 0.50)));
    ctx.fillStyle = isBig ? '#6d94ff' : DS_BLUE;
    ctx.font = `800 ${fs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, Math.round(bx), Math.round(by + 0.5));

    // Top-left white pixel specular highlight
    const hl = Math.max(1.5, Math.round(s * 0.16));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + rim + 1, y + rim + 1, hl, hl);
    ctx.restore();
  }

  function drawSleepBubblePop(ctx, bx, by, popP, p) {
    const a = (1 - popP) * 0.92;
    if (a <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = a;
    const d = (0.9 + popP * 2.2) * p;
    const sz = Math.max(2, Math.round(p * 0.58));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(bx - d), Math.round(by - d), sz, sz);
    ctx.fillRect(Math.round(bx + d), Math.round(by - d), sz, sz);
    ctx.fillRect(Math.round(bx - d), Math.round(by + d), sz, sz);
    ctx.fillRect(Math.round(bx + d), Math.round(by + d), sz, sz);
    ctx.fillStyle = '#87c5ff';
    const sub = Math.max(1.5, sz * 0.8);
    ctx.fillRect(Math.round(bx), Math.round(by - d * 1.15), sub, sub);
    ctx.fillRect(Math.round(bx), Math.round(by + d * 1.15), sub, sub);
    ctx.restore();
  }

  // Option A: Front-facing symmetric flat-#4D6BFE square whale (exact 10 x 7.5 = 32x24px body!)
  function drawDeepSeekWhale(ctx, cx, cy, p, t, opts) {
    const {
      pose = 'swim',       // 'swim' | 'slap' | 'wipe' | 'jump' | 'happy' | 'sleeping' | 'working' | 'drag' | 'return'
      facing = 1,          // 1 = tail on left, -1 = tail on right
      rot = 0,
      squashX = 1,
      squashY = 1,
      tailPhase = 0,
      armPhase = 0,
      holdingCloth = false,
      eyeOffsetX = 0,
      blink = false,
      spoutStrength = 0,
      railY = null,
      showWaterLine = false,
      swimBob = true,
    } = opts || {};

    const isSlap = pose === 'slap';
    const isWipe = pose === 'wipe';
    const isJump = pose === 'jump';
    const isHappy = pose === 'happy';
    const isSleep = pose === 'sleeping';
    const isWork = pose === 'working';
    const isDrag = pose === 'drag';
    const isReturn = pose === 'return';

    let dy = 0;
    let sx = squashX;
    let sy = squashY;
    let extraRot = 0;

    if (isHappy && swimBob) {
      dy = -Math.abs(Math.sin(t * 7.2)) * p * 1.9;
      extraRot = Math.sin(t * 7.2) * 0.06;
    } else if (isSleep) {
      // Option A customized: sink ~55% deeper into water with gentle breathing float
      dy = p * (2.55 + Math.sin(t * 1.9) * 0.28);
    } else if (isDrag) {
      sx *= 0.94;
      sy *= 1.07;
      extraRot = Math.sin(t * 14) * 0.07;
    } else if (isReturn) {
      dy = Math.sin(t * 11) * p * 0.36;
      sx *= 1.06;
      sy *= 0.96;
      extraRot = 0.035;
    } else if (isWork) {
      dy = Math.sin(t * 6.5) * p * 0.48;
      extraRot = Math.sin(t * 6.5) * 0.035;
    } else if (swimBob && pose === 'swim') {
      dy = Math.sin(t * 3.4) * p * 0.38;
      extraRot = Math.cos(t * 3.4) * 0.03;
    }

    ctx.save();
    if (railY !== null && !isDrag && !isJump) {
      ctx.beginPath();
      ctx.rect(-2000, -2000, 4000, railY + 2001);
      ctx.clip();
    }

    ctx.translate(cx, cy + dy);
    ctx.rotate(rot + extraRot);
    ctx.scale(facing * sx, sy);

    const r = (gx, gy, gw, gh, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(gx * p), Math.round(gy * p), Math.max(1, Math.round(gw * p)), Math.max(1, Math.round(gh * p)));
    };

    // 1) Side-back forked pixel whale tail (fluke) on the left (-x)
    let tailWag = isSleep ? 0 : Math.sin(t * (isDrag ? 18 : isWork || isReturn ? 12 : 5.5)) * 0.75;
    let tailRot = 0;
    if (isSlap) {
      tailRot = -0.58 + tailPhase * 1.18;
      tailWag = -1.2 + tailPhase * 2.4;
    } else if (isJump) {
      tailRot = 0.22;
      tailWag = 0.65;
    }

    ctx.save();
    ctx.translate(Math.round(-5.0 * p), Math.round(0.4 * p));
    ctx.rotate(tailRot);
    r(-1.9, -0.9 + tailWag * 0.2, 2.1, 2.0, DS_BLUE);
    r(-3.6, -2.8 + tailWag * 0.5, 2.0, 1.6, DS_BLUE);
    r(-3.6, -0.1 + tailWag * 0.5, 2.0, 1.5, DS_SHADE);
    if (isSlap && tailPhase > 0.40) {
      const sa = clamp((tailPhase - 0.40) / 0.40, 0, 1);
      ctx.globalAlpha = sa * 0.88;
      r(-5.0, -2.9, 1.0, 3.8, '#ffffff');
      r(-5.8, -1.6, 0.9, 2.6, '#9de3ff');
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 2) Exact 32x24px Flat DeepSeek Blue Square Body (10 x 7.5 cells @ p=3.2, ZERO gradient!)
    r(-5, -4.5, 9, 7.5, DS_BLUE);
    r(4, -4.5, 1, 7.5, DS_SHADE);

    // 3) Symmetric Pale Ice-White Belly resting cleanly on horizontal water line
    r(-4, 1.4, 8, 1.6, DS_BELLY);
    r(-3.2, 2.0, 6.4, 0.7, DS_BELLY_HI);

    const isStartled = pose === 'startled';
    // 4) Symmetric Side Pectoral Fins (Clawd-style arms)
    if (isHappy || isJump || isStartled) {
      r(-6.8, -3.2, 1.8, 2.4, DS_BLUE);
      r(5.0, -3.2, 1.8, 2.4, DS_SHADE);
    } else if (isDrag) {
      const sway = Math.sin(t * 16) * 0.5;
      r(-6.6, 0.3 + sway, 1.7, 2.4, DS_BLUE);
      r(5.0, 0.3 - sway, 1.7, 2.4, DS_SHADE);
    } else if (isWipe) {
      const ox = Math.sin(armPhase) * 1.4;
      const oy = Math.cos(armPhase) * 0.85;
      r(-6.8, -0.5, 1.8, 2.1, DS_BLUE);
      r(5.0, -1.2 + oy * 0.5, 2.2, 2.1, DS_SHADE);
      if (holdingCloth) {
        r(6.6 + ox * 0.6, -3.0 + oy, 4.4, 4.8, '#eef6ff');
        r(6.6 + ox * 0.6, -3.0 + oy, 4.4, 0.8, DS_BLUE);
        r(6.6 + ox * 0.6, 1.0 + oy, 4.4, 0.8, DS_BLUE);
        r(7.4 + ox * 0.6, -1.3 + oy, 2.6, 0.7, '#c2dcff');
      }
    } else {
      const fin = isSleep ? 0 : Math.sin(t * (isWork || isReturn ? 10 : 5.0)) * 0.45;
      r(-6.8, (isSleep ? -0.2 : -0.4) + fin, 1.8, isSleep ? 2.0 : 2.1, DS_BLUE);
      r(5.0, (isSleep ? -0.2 : -0.4) - fin, 1.8, isSleep ? 2.0 : 2.1, DS_SHADE);
    }

    // 5) Front-Facing Symmetric Pixel Eyes + Cute Smile & Blush
    const autoBlink = blink || ((pose === 'swim' || isWork) && (t % 4.3) > 4.16);
    const lx = eyeOffsetX;
    if (isHappy || isWipe) {
      r(-3.5, -2.1, 1.6, 0.65, DS_EYE);
      r(-4.1, -1.5, 0.7, 0.65, DS_EYE);
      r(-2.0, -1.5, 0.7, 0.65, DS_EYE);
      r(1.5, -2.1, 1.6, 0.65, DS_EYE);
      r(0.9, -1.5, 0.7, 0.65, DS_EYE);
      r(3.0, -1.5, 0.7, 0.65, DS_EYE);
    } else if (isSleep || autoBlink) {
      r(-3.6 + lx, -1.5, 1.8, 0.55, DS_EYE);
      r(1.4 + lx, -1.5, 1.8, 0.55, DS_EYE);
    } else if (isDrag || isStartled) {
      r(-3.8, -2.5, 2.1, 2.1, '#ffffff');
      r(-3.4, -2.1, 1.3, 1.3, DS_EYE);
      r(-3.25, -1.95, 0.5, 0.5, '#ffffff');
      r(1.3, -2.5, 2.1, 2.1, '#ffffff');
      r(1.7, -2.1, 1.3, 1.3, DS_EYE);
      r(1.85, -1.95, 0.5, 0.5, '#ffffff');
    } else {
      r(-3.5 + lx, -2.2, 1.6, 1.6, DS_EYE);
      r(-3.3 + lx, -2.0, 0.55, 0.55, '#ffffff');
      r(1.5 + lx, -2.2, 1.6, 1.6, DS_EYE);
      r(1.7 + lx, -2.0, 0.55, 0.55, '#ffffff');
    }
    r(-0.7, -0.4, 1.4, 0.45, DS_SMILE);
    r(-4.4, -0.4, 1.0, 0.55, 'rgba(255, 155, 195, 0.50)');
    r(3.2, -0.4, 1.0, 0.55, 'rgba(255, 155, 195, 0.50)');

    // 6) Blowhole Pixel Water Spout at Top Center
    const activeSpout = spoutStrength > 0
      ? spoutStrength
      : isHappy
      ? 1.15
      : isWork
      ? 0.62
      : (pose === 'swim' && (t % 7.5) > 6.4 ? Math.sin(((t % 7.5) - 6.4) / 1.1 * Math.PI) * 0.78 : 0);
    if (activeSpout > 0.06) {
      drawWaterSpout(ctx, 0, -4.5 * p, p, t, activeSpout);
    }

    // 7) Working Bubbles (Sleeping bubbles with wrapped z/Z are drawn unclipped right after restore!)
    if (isWork) {
      const b1 = (t * 1.4) % 1;
      const b2 = (t * 1.4 + 0.5) % 1;
      r(-0.3 + Math.sin(t * 5) * 0.4, -5.6 - b1 * 3.2, 0.85, 0.85, `rgba(143, 214, 255, ${(1 - b1).toFixed(2)})`);
      r(0.8 - Math.sin(t * 4) * 0.4, -5.4 - b2 * 3.6, 0.75, 0.75, `rgba(255, 255, 255, ${(1 - b2).toFixed(2)})`);
    }

    ctx.restore();

    // Right-side pixel bubbles wrapping rising 'z' / 'Z' that pop & vanish!
    if (isSleep) {
      const bubbleOriginX = cx + 4.4 * p;
      const bubbleOriginY = cy + dy - 4.4 * p;
      const bubbles = [
        { phaseOff: 0.00, letter: 'z', big: false, driftX: 0.5, rise: 7.4 },
        { phaseOff: 0.50, letter: 'Z', big: true,  driftX: 1.5, rise: 8.6 },
      ];
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        const prog = ((t * 0.34) + b.phaseOff) % 1;
        const sway = Math.sin(prog * Math.PI * 2.4 + i * 1.7) * p * 0.75;
        const bx = bubbleOriginX + b.driftX * p * prog + sway;
        const by = bubbleOriginY - prog * b.rise * p;
        if (prog < 0.84) {
          const grow = Math.min(1, prog / 0.22);
          const rad = p * ((b.big ? 1.75 : 1.42) * (0.58 + 0.42 * grow) + (prog / 0.84) * 0.35);
          const alpha = prog < 0.12 ? prog / 0.12 : 0.96;
          drawSleepBubbleWithZ(ctx, bx, by, rad, alpha, b.letter, b.big);
        } else {
          drawSleepBubblePop(ctx, bx, by, (prog - 0.84) / 0.16, p);
        }
      }
    }

    if (showWaterLine && railY !== null && !isDrag && !isJump) {
      drawWaterSurface(ctx, cx, railY, p, t, isHappy || isSlap ? 1.5 : isWork ? 1.2 : 1.0);
    }
  }

  function drawSwimReturnWake(ctx, cx, railY, p, t, facing) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 2000, railY + 2);
    ctx.clip();
    const dir = facing >= 0 ? 1 : -1;
    for (let i = 0; i < 4; i++) {
      const prog = ((t * 2.6) + i * 0.25) % 1;
      const wx = cx - dir * (6.2 + prog * 5.6) * p;
      const wy = railY - 1.5 - Math.sin(prog * Math.PI) * (3.5 + (i % 2) * 2.5);
      const sz = prog < 0.55 ? 3 : 2;
      ctx.globalAlpha = (1 - prog) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#9de3ff';
      ctx.fillRect(Math.round(wx - sz * 0.5), Math.round(wy - sz * 0.5), sz, sz);
    }
    ctx.restore();
  }

  // Dedicated Whale Water-Plunge Drag Physics:
  // drag -> gravity fall into water -> continuous-velocity plunge & splash -> underwater bubbles -> emerge -> swim back at exact water height
  const WHALE_GRAVITY = 1750;
  const WHALE_SINK_TARGET_Y = 3.2 * 11.8; // full submerge depth below railY (~37.8px)
  const WHALE_UNDERWATER_HOLD = 0.24;     // brief bubble beat once fully underwater
  const WHALE_EMERGE_DUR = 0.48;

  function createWhaleWaterDragPhysics(opts) {
    const { win, el, width = 136, restCy = 77.4, railY = 87, onLiftStart, onReturned } = opts;

    const st = {
      phase: 'perched', // 'perched' | 'dragging' | 'falling' | 'sinking' | 'emerging' | 'returning'
      dx: 0, dy: 0, vx: 0, vy: 0, rot: 0, facing: 1,
      squashX: 1, squashY: 1, runPhase: 0,
      phaseElapsed: 0, sinkY: 0, sinkVy: 0, submergedAt: -1, impactRot: 0, splashSeed: 19,
      startClientX: 0, startClientY: 0,
      homeWhaleX: 800, homeWhaleY: 640, homeRailY: 650,
      dropFloorDy: 0, vw: 1200, vh: 800,
      rafId: 0, lastTs: 0, disposed: false,
    };

    function applyTransform() {
      if (!el || !el.style) return;
      if (st.phase === 'perched' && Math.abs(st.dx) < 0.2 && Math.abs(st.dy) < 0.2) {
        el.style.transform = '';
        el.removeAttribute('data-dragging');
        el.removeAttribute('data-returning');
        return;
      }
      el.style.transform = `translate3d(${st.dx.toFixed(1)}px, ${st.dy.toFixed(1)}px, 0)`;
    }

    function stopLoop() {
      if (st.rafId && win && typeof win.cancelAnimationFrame === 'function') {
        try { win.cancelAnimationFrame(st.rafId); } catch {}
      }
      st.rafId = 0;
    }

    function finishHome() {
      const arrivedFacing = st.facing;
      stopLoop();
      st.phase = 'perched';
      st.dx = 0; st.dy = 0; st.vx = 0; st.vy = 0; st.rot = 0;
      st.squashX = 1; st.squashY = 1; st.phaseElapsed = 0;
      st.sinkY = 0; st.sinkVy = 0; st.submergedAt = -1; st.impactRot = 0;
      applyTransform();
      if (onReturned) onReturned(st, arrivedFacing);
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
        st.vy *= 0.80;
        applyTransform();
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }

      if (st.phase === 'falling') {
        const diveRot = clamp(st.vy * 0.00022, -0.06, 0.16) * (st.facing >= 0 ? 1 : -1);
        st.rot += (diveRot - st.rot) * Math.min(1, dt * 10);
        st.vy += WHALE_GRAVITY * dt;
        st.dx += st.vx * dt;
        st.dy += st.vy * dt;
        st.vx *= 0.96;
        st.dx = clamp(st.dx, 26 - st.homeWhaleX, st.vw - 26 - st.homeWhaleX);

        if (st.vy >= 0 && st.dy >= st.dropFloorDy) {
          // Carry overshoot, falling speed, and dive angle seamlessly through the water surface (zero stall!)
          const overshoot = st.dy - st.dropFloorDy;
          st.dy = st.dropFloorDy;
          st.sinkY = Math.min(overshoot, WHALE_SINK_TARGET_Y * 0.45);
          st.sinkVy = clamp(st.vy * 0.72, 240, 460);
          st.impactRot = st.rot;
          st.submergedAt = -1;
          st.vy = 0; st.vx = 0;
          st.phase = 'sinking';
          st.phaseElapsed = 0;
          st.splashSeed = 17 + ((Math.round(Math.abs(st.dx) + now) % 79));
        }
        applyTransform();
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }

      if (st.phase === 'sinking') {
        st.phaseElapsed += dt;
        if (st.sinkY < WHALE_SINK_TARGET_Y) {
          st.sinkY = Math.min(WHALE_SINK_TARGET_Y, st.sinkY + st.sinkVy * dt);
          // Smooth hydrodynamic drag slows the plunge naturally without ever stalling at entry
          st.sinkVy = Math.max(135, st.sinkVy * Math.exp(-3.2 * dt));
          if (st.sinkY >= WHALE_SINK_TARGET_Y) {
            st.submergedAt = st.phaseElapsed;
          }
        } else if (st.submergedAt < 0) {
          st.submergedAt = st.phaseElapsed;
        }
        if (st.submergedAt >= 0 && (st.phaseElapsed - st.submergedAt) >= WHALE_UNDERWATER_HOLD) {
          // If dropped below the composer rail, glide invisibly underwater back up to the composer water line (dy = 0)
          st.dy = 0;
          st.facing = -st.dx >= 0 ? 1 : -1;
          st.rot = 0;
          st.sinkY = 0;
          st.sinkVy = 0;
          st.submergedAt = -1;
          st.phase = 'emerging';
          st.phaseElapsed = 0;
          st.splashSeed += 29;
        }
        applyTransform();
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }

      if (st.phase === 'emerging') {
        st.phaseElapsed += dt;
        st.dy = 0;
        if (st.phaseElapsed >= WHALE_EMERGE_DUR) {
          if (Math.abs(st.dx) <= 3.5) {
            finishHome();
            return;
          }
          st.phase = 'returning';
          st.phaseElapsed = 0;
          st.facing = -st.dx >= 0 ? 1 : -1;
          st.rot = 0;
        }
        applyTransform();
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }

      if (st.phase === 'returning') {
        st.phaseElapsed += dt;
        st.dy = 0;
        const absDist = Math.abs(st.dx);
        const startRamp = clamp(st.phaseElapsed / 0.12, 0.35, 1);
        const baseSpeed = absDist < 30 ? 125 + (absDist / 30) * 100 : 225;
        const speed = baseSpeed * startRamp;
        st.runPhase += dt * 16;
        st.facing = -st.dx >= 0 ? 1 : -1;
        st.rot = 0;
        const step = speed * dt;
        if (absDist <= step + 1.5) {
          finishHome();
          return;
        }
        st.dx += Math.sign(-st.dx) * step;
        applyTransform();
        st.rafId = win.requestAnimationFrame(tick);
        return;
      }

      stopLoop();
    }

    function beginDrag(clientX, clientY, initialOffsetX = 0, initialFacing = 1) {
      if (st.disposed) return;
      st.vw = win.innerWidth || 1200;
      st.vh = win.innerHeight || 800;
      const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
      if (rect && rect.width > 0) {
        st.homeWhaleX = rect.left + width * 0.5 - st.dx;
        st.homeWhaleY = rect.top + restCy - st.dy;
        st.homeRailY = rect.top + railY - st.dy;
      } else {
        st.homeWhaleX = st.vw * 0.7;
        st.homeWhaleY = st.vh * 0.8;
        st.homeRailY = st.vh * 0.8 + (railY - restCy);
      }
      if (st.phase === 'perched') {
        st.dx = initialOffsetX;
        st.dy = 0;
        st.facing = initialFacing >= 0 ? 1 : -1;
      }
      st.startClientX = clientX - st.dx;
      st.startClientY = clientY - st.dy;
      st.phase = 'dragging';
      st.phaseElapsed = 0;
      st.vx = 0; st.vy = 0; st.lastTs = 0;
      el.setAttribute('data-dragging', '1');
      el.removeAttribute('data-returning');
      applyTransform();
      if (onLiftStart) onLiftStart(st);
      if (!st.rafId && win && typeof win.requestAnimationFrame === 'function') {
        st.rafId = win.requestAnimationFrame(tick);
      }
    }

    function moveDrag(clientX, clientY) {
      if (st.phase !== 'dragging') return;
      const nextDx = clamp(clientX - st.startClientX, 26 - st.homeWhaleX, st.vw - 26 - st.homeWhaleX);
      const nextDy = clamp(clientY - st.startClientY, 24 - st.homeWhaleY, st.vh - 16 - st.homeWhaleY);
      st.vx = (nextDx - st.dx) * 45;
      st.vy = (nextDy - st.dy) * 45;
      if (Math.abs(nextDx - st.dx) > 2.0) st.facing = nextDx > st.dx ? 1 : -1;
      st.dx = nextDx;
      st.dy = nextDy;
      applyTransform();
    }

    function releaseDrag() {
      if (st.phase !== 'dragging') return;
      el.removeAttribute('data-dragging');
      if (Math.hypot(st.dx, st.dy) < 8) { finishHome(); return; }
      st.vw = win.innerWidth || 1200;
      st.vh = win.innerHeight || 800;
      st.dropFloorDy = st.dy <= 14 ? 0 : Math.max(st.dy, st.vh - 6 - st.homeRailY);
      st.phase = 'falling';
      st.phaseElapsed = 0;
      st.vx = clamp(st.vx * 0.12, -130, 130);
      // Drop smoothly right away (only add a crisp short plop arc if released right on the water line)
      if (Math.abs(st.dy - st.dropFloorDy) <= 10) {
        st.vy = st.dy > st.dropFloorDy ? -Math.min(260, Math.sqrt(2 * WHALE_GRAVITY * (st.dy - st.dropFloorDy + 8))) : -140;
      } else {
        st.vy = clamp(st.vy * 0.16, -70, 220);
        if (st.vy >= -10 && st.vy < 45) st.vy = 45;
      }
      el.setAttribute('data-returning', '1');
      if (!st.rafId && win && typeof win.requestAnimationFrame === 'function') {
        st.lastTs = 0;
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

  function createDeepSeekWhaleInstance(opts) {
    const win = (opts && opts.window) || (typeof window !== 'undefined' ? window : null);
    const doc = (opts && opts.document) || (typeof document !== 'undefined' ? document : null);
    const catMod = (opts && opts.catMod) || globalThis.__agWcGeminiCat;
    const isDragEnabled = typeof opts?.isDragEnabled === 'function' ? opts.isDragEnabled : () => true;
    const onContextMenu = typeof opts?.onContextMenu === 'function' ? opts.onContextMenu : null;
    if (!win || !doc || !doc.documentElement) return null;

    ensureStyles(doc);

    const root = doc.createElement('span');
    root.className = WHALE_CLASS;
    root.setAttribute('aria-hidden', 'true');
    root.setAttribute('data-ag-no-i18n', '');
    root.setAttribute('data-drag-enabled', isDragEnabled() ? '1' : '0');

    const canvas = doc.createElement('canvas');
    canvas.className = `${WHALE_CLASS}-canvas`;
    root.appendChild(canvas);

    const hit = doc.createElement('span');
    hit.className = `${WHALE_CLASS}-hit`;
    root.appendChild(hit);

    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    const W = 136;
    const H = 88;
    const DPR = Math.min((win.devicePixelRatio || 1), 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);

    let disposed = false;
    let rafId = 0;
    let quietSince = Date.now();
    let reaction = null;
    let currentMood = 'swim';
    let clicks = [];
    let press = null;
    let activeInfoState = { isRunning: false, wasRunning: false };
    let lastDrawTs = 0;
    let lastSwimTs = 0;
    let swimX = 0;
    let swimDir = -1;
    let swimPauseUntil = 0;
    let submerged = false;
    let knockAnim = null;
    let emergeAnim = null;

    function syncSubmergedAttr() {
      const want = submerged ? '1' : '0';
      if (root.getAttribute('data-submerged') !== want) {
        if (submerged) root.setAttribute('data-submerged', '1');
        else root.removeAttribute('data-submerged');
      }
    }

    function clearCanvasImmediate() {
      if (!ctx) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    const p = 3.2;
    const railY = H - 1;
    const restCy = railY - p * 3.0;

    const physics = createWhaleWaterDragPhysics({
      win, el: root, width: W, restCy, railY,
      onLiftStart() {
        reaction = null;
        swimX = 0;
      },
      onReturned(_st, arrivedFacing) {
        swimX = 0;
        if (arrivedFacing === 1 || arrivedFacing === -1) swimDir = arrivedFacing;
        swimPauseUntil = Date.now() + 450;
        quietSince = Date.now();
      },
    });

    function clearPressTimer() {
      if (press && press.timer) { clearTimeout(press.timer); press.timer = 0; }
    }

    function enterLift(clientX, clientY) {
      if (!press || press.lifted || !isDragEnabled()) return;
      clearPressTimer();
      press.lifted = true;
      clicks = [];
      physics.beginDrag(clientX, clientY, swimX, swimDir);
    }

    const onPointerDown = (ev) => {
      if (ev.button !== 0 || disposed) return;
      if (physics.state.phase === 'sinking') return;
      const now = Date.now();
      press = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, lifted: false, timer: 0 };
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
      clicks = clicks.filter((ts) => now - ts < 650);
      clicks.push(now);
      if (clicks.length >= 3) {
        clicks = [];
        reaction = { mood: 'happy', startAt: now, until: now + 2400 };
      } else {
        reaction = { mood: 'slap', startAt: now, until: now + 950 };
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
      if (knockAnim) return 'knock-tumble';
      if (submerged) return 'submerged';
      if (emergeAnim) return 'emerge';
      const ph = physics.state.phase;
      if (ph === 'dragging' || ph === 'falling') return 'drag';
      if (ph === 'sinking') return 'drag-sinking';
      if (ph === 'emerging') return 'drag-emerging';
      if (ph === 'returning') return 'return';
      if (reaction && nowMs < reaction.until) return reaction.mood;
      reaction = null;
      if (activeInfoState.isRunning) return 'working';
      if (nowMs - quietSince >= SLEEP_AFTER_MS) return 'sleeping';
      return 'swim';
    }

    function render(ts) {
      if (disposed) { rafId = 0; return; }
      if (!doc.hidden && ctx && root.isConnected) {
        const nowMs = Date.now();
        const mood = resolveMood(nowMs);
        const isPerched = physics.state.phase === 'perched';
        const isCalm = isPerched && (mood === 'swim' || mood === 'sleeping' || mood === 'working' || mood === 'submerged') && mood === currentMood;
        if (!isCalm || !lastDrawTs || ts - lastDrawTs >= 38) {
          const rawDt = lastSwimTs ? Math.max(0, (ts - lastSwimTs) / 1000) : 0.016;
          const dtSec = Math.min(0.05, rawDt);
          lastSwimTs = ts;
          lastDrawTs = ts;
          const t = ts / 1000;
          currentMood = mood;

          // 1) Knock-tumble sequence synced with Clawd Crab's 2 knocks (exact Cat-style startled hop & plunge!)
          if (knockAnim) {
            knockAnim.elapsed += dtSec;
            const kt = knockAnim.elapsed - knockAnim.preDashSec;
            const k1 = knockAnim.knock1Sec;
            const k2 = knockAnim.knock2Sec;
            const tumbleEnd = k2 + 0.48;

            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.scale(DPR, DPR);

            if (kt >= tumbleEnd) {
              knockAnim = null;
              submerged = true;
              currentMood = 'submerged';
              syncSubmergedAttr();
              ctx.restore();
            } else {
              const cx = W * 0.5 + swimX;
              const restCy = railY - p * 3.0;
              const fallDepth = p * 15.5;
              let xOff = 0, yOff = 0, rot = 0, sx = 1, sy = 1;
              let pose = 'swim';
              let eyeOffsetX = 0.75;
              let showExclaim = false, exclaimAlpha = 0, exclaimY = restCy - p * 7.8;
              let waterSplashP = 0;

              if (kt < k1) {
                yOff = Math.sin(Math.max(0, kt) * 4.5) * p * 0.14;
                eyeOffsetX = kt >= 0 ? 0.9 : 0.6;
              } else if (kt < k2) {
                const age1 = kt - k1;
                const hopP = clamp(age1 / 0.22, 0, 1);
                const hopArc = Math.sin(hopP * Math.PI);
                yOff = -hopArc * p * 3.1;
                rot = -0.10 - hopArc * 0.08;
                sx = 1 - hopArc * 0.08;
                sy = 1 + hopArc * 0.10;
                pose = 'startled';
                showExclaim = age1 < 0.30;
                exclaimAlpha = clamp(1 - Math.max(0, age1 - 0.16) / 0.14, 0, 1);
                exclaimY = restCy + yOff - p * 7.8 - hopArc * p * 1.4;
              } else {
                const ft = clamp((kt - k2) / 0.46, 0, 1);
                const recoil = ft < 0.20 ? Math.sin((ft / 0.20) * Math.PI) : 0;
                const dropP = clamp((ft - 0.08) / 0.92, 0, 1);
                yOff = -recoil * p * 1.6 + dropP * dropP * fallDepth;
                xOff = -dropP * p * 1.5;
                rot = -0.12 - easeOutCubic(ft) * 0.58;
                sx = 1 - recoil * 0.07;
                sy = 1 + recoil * 0.09;
                pose = 'startled';
                showExclaim = ft < 0.38;
                exclaimAlpha = clamp(1 - ft / 0.38, 0, 1);
                exclaimY = restCy - p * 8.0 - ft * p * 2.0;
                if (ft > 0.22) {
                  waterSplashP = clamp((ft - 0.22) / 0.78, 0, 1);
                }
              }

              drawDeepSeekWhale(ctx, cx + xOff, restCy + yOff, p, t, {
                pose,
                facing: 1,
                rot,
                squashX: sx,
                squashY: sy,
                eyeOffsetX,
                railY,
                showWaterLine: kt < k2 + 0.14,
                swimBob: false,
              });

              if (waterSplashP > 0 && waterSplashP < 1) {
                drawWaterCodeBurst(ctx, cx + xOff, railY, p, waterSplashP, 0.78, 37);
              }

              if (showExclaim && exclaimAlpha > 0.04) {
                ctx.save();
                ctx.globalAlpha = exclaimAlpha;
                ctx.fillStyle = '#f5bc16';
                ctx.fillRect(Math.round(cx - p * 0.55), Math.round(exclaimY - p * 3.1), Math.round(p * 1.15), Math.round(p * 2.1));
                ctx.fillRect(Math.round(cx - p * 0.55), Math.round(exclaimY - p * 0.45), Math.round(p * 1.15), Math.round(p * 1.0));
                if (kt >= k2) {
                  const sp = clamp((kt - k2) / 0.36, 0, 1);
                  drawPixelSparkle(ctx, cx - p * 5.2 - sp * p * 2.8, restCy - p * 5.0 - sp * p * 2.0, 2.0, '#9de3ff', exclaimAlpha);
                  drawPixelSparkle(ctx, cx + p * 5.0 + sp * p * 2.4, restCy - p * 5.6 - sp * p * 1.6, 2.0, '#ffffff', exclaimAlpha);
                }
                ctx.restore();
              }
              ctx.restore();
            }
          }
          // 2) Underwater submerged state (waiting quietly for external intro / Cat teardown to finish)
          else if (submerged) {
            syncSubmergedAttr();
            clearCanvasImmediate();
          }
          // 3) Emerging up out of the horizontal composer water line with minimalist white code splashes!
          else if (emergeAnim) {
            emergeAnim.elapsed += dtSec;
            const et = emergeAnim.elapsed;
            const dur = emergeAnim.duration;

            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.scale(DPR, DPR);

            const cx = W * 0.5 + swimX;
            const restCy = railY - p * 3.0;

            if (et >= dur) {
              emergeAnim = null;
              currentMood = 'swim';
              drawDeepSeekWhale(ctx, cx, restCy, p, t, {
                pose: 'swim',
                facing: swimDir,
                railY,
                showWaterLine: true,
                swimBob: true,
              });
              ctx.restore();
            } else {
              // Phase A (0..0.24s): surface ripple & rising pixel bubbles right before head breaks out
              if (et < 0.30) {
                const bp = clamp(et / 0.30, 0, 1);
                drawWaterSurface(ctx, cx, railY, p, t, 1.0 + Math.sin(bp * Math.PI) * 1.15);
                ctx.save();
                for (let i = 0; i < 6; i++) {
                  const bx = cx + (hash(i * 17.3) - 0.5) * p * 9.5;
                  const by = railY - 2 - bp * (10 + hash(i * 29.1) * 16);
                  ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.88;
                  ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#9de3ff';
                  ctx.fillRect(Math.round(bx), Math.round(by), 3, 3);
                }
                ctx.restore();
              }

              // Phase B (0.16..1.18s): Whale drills up out of railY -> buoyant happy mini-hop -> soft squash landing
              if (et >= 0.14) {
                const riseT = et - 0.14;
                let yOff = 0, sx = 1, sy = 1, rot = 0;
                let pose = 'happy';
                let spoutStrength = 0;

                if (riseT < 0.48) {
                  const rp = clamp(riseT / 0.48, 0, 1);
                  const pop = easeOutBack(rp);
                  // Rises smoothly from fully underwater (+11.2*p) up to a cheerful hop peak (-3.6*p)
                  yOff = (1 - pop) * p * 11.2 - Math.sin(rp * Math.PI) * p * 3.6;
                  sx = 0.88 + rp * 0.14;
                  sy = 1.14 - rp * 0.14;
                  rot = (1 - rp) * -0.10;
                  spoutStrength = rp > 0.35 ? clamp((rp - 0.35) / 0.45, 0, 1) * 1.25 : 0;
                } else if (riseT < 0.72) {
                  const lp = (riseT - 0.48) / 0.24;
                  const sq = Math.sin(lp * Math.PI);
                  yOff = sq * p * 0.65;
                  sx = 1 + sq * 0.16;
                  sy = 1 - sq * 0.14;
                  spoutStrength = (1 - lp) * 1.05;
                } else {
                  const sp = (riseT - 0.72) / (dur - 0.14 - 0.72);
                  yOff = Math.sin(sp * Math.PI * 2) * p * 0.25 * (1 - sp);
                  pose = sp < 0.55 ? 'happy' : 'swim';
                }

                drawDeepSeekWhale(ctx, cx, restCy + yOff, p, t, {
                  pose,
                  facing: swimDir,
                  rot,
                  squashX: sx,
                  squashY: sy,
                  spoutStrength,
                  railY,
                  showWaterLine: riseT >= 0.16,
                  swimBob: false,
                });

                // Crisp minimalist white pixel + code splash as whale bursts through surface!
                if (riseT >= 0.08 && riseT < 0.74) {
                  const sp = clamp((riseT - 0.08) / 0.66, 0, 1);
                  drawWaterCodeBurst(ctx, cx, railY, p, sp, 1.05, 73);
                }
              }
              ctx.restore();
            }
          }
          // 4) Drag release -> continuous-velocity plunge, splash & sink underwater
          else if (physics.state.phase === 'sinking') {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.scale(DPR, DPR);

            const cx = W * 0.5;
            const se = physics.state.phaseElapsed;
            const sinkY = physics.state.sinkY;
            const submergedAt = physics.state.submergedAt;
            const seed = physics.state.splashSeed || 19;

            if (sinkY < WHALE_SINK_TARGET_Y) {
              const sp = clamp(sinkY / WHALE_SINK_TARGET_Y, 0, 1);
              // Blend smoothly out of falling stretch (0.94, 1.07) -> soft entry squash -> sleek submerge
              const impactPulse = Math.sin(sp * Math.PI);
              const sx = 0.94 + sp * 0.06 + impactPulse * 0.12;
              const sy = 1.07 - sp * 0.07 - impactPulse * 0.11;
              const targetDiveRot = (physics.state.facing >= 0 ? 1 : -1) * 0.22;
              const diveRot = physics.state.impactRot + (targetDiveRot - physics.state.impactRot) * sp;
              drawDeepSeekWhale(ctx, cx, restCy + sinkY, p, t, {
                pose: 'startled',
                facing: physics.state.facing,
                rot: diveRot,
                squashX: sx,
                squashY: sy,
                railY,
                showWaterLine: true,
                swimBob: false,
              });
            } else {
              // Underwater beat: gentle shrinking surface ripple + rising pixel bubbles
              const bp = clamp((se - Math.max(0, submergedAt)) / WHALE_UNDERWATER_HOLD, 0, 1);
              drawWaterSurface(ctx, cx, railY, p, t, 1.35 - bp * 0.55);
              ctx.save();
              for (let i = 0; i < 5; i++) {
                const bx = cx + (hash(seed + i * 17.3) - 0.5) * p * 8.2;
                const by = railY - 2 - bp * (9 + hash(seed + i * 29.1) * 15);
                ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.88;
                ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#9de3ff';
                ctx.fillRect(Math.round(bx), Math.round(by), 3, 3);
              }
              ctx.restore();
            }

            // Crisp small pixel water splash erupts immediately on water impact!
            if (se < 0.46) {
              drawWaterCodeBurst(ctx, cx, railY, p, clamp(se / 0.46, 0, 1), 0.90, seed);
            }
            ctx.restore();
          }
          // 5) Drag release -> pop / drill back up out of the composer water line
          else if (physics.state.phase === 'emerging') {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.scale(DPR, DPR);

            const cx = W * 0.5;
            const ee = physics.state.phaseElapsed;
            const seed = physics.state.splashSeed || 47;

            if (ee < 0.14) {
              const bp = clamp(ee / 0.14, 0, 1);
              drawWaterSurface(ctx, cx, railY, p, t, 1.0 + Math.sin(bp * Math.PI) * 0.9);
              ctx.save();
              for (let i = 0; i < 4; i++) {
                const bx = cx + (hash(seed + i * 13.7) - 0.5) * p * 7.5;
                const by = railY - 2 - bp * (7 + hash(seed + i * 23.1) * 10);
                ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.85;
                ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#9de3ff';
                ctx.fillRect(Math.round(bx), Math.round(by), 3, 3);
              }
              ctx.restore();
            }

            if (ee >= 0.06) {
              const riseP = clamp((ee - 0.06) / (WHALE_EMERGE_DUR - 0.06), 0, 1);
              let yOff = 0, sx = 1, sy = 1, rot = 0, spoutStrength = 0;
              if (riseP < 0.68) {
                const rp = riseP / 0.68;
                const pop = easeOutBack(rp);
                yOff = (1 - pop) * p * 10.6 - Math.sin(rp * Math.PI) * p * 2.4;
                sx = 0.90 + rp * 0.12;
                sy = 1.12 - rp * 0.12;
                rot = (1 - rp) * -0.08 * (physics.state.facing >= 0 ? 1 : -1);
                spoutStrength = rp > 0.32 ? clamp((rp - 0.32) / 0.55, 0, 1) * 0.95 : 0;
              } else {
                const lp = (riseP - 0.68) / 0.32;
                const sq = Math.sin(lp * Math.PI);
                yOff = sq * p * 0.45;
                sx = 1 + sq * 0.11;
                sy = 1 - sq * 0.09;
                spoutStrength = (1 - lp) * 0.85;
              }

              drawDeepSeekWhale(ctx, cx, restCy + yOff, p, t, {
                pose: 'happy',
                facing: physics.state.facing,
                rot,
                squashX: sx,
                squashY: sy,
                spoutStrength,
                railY,
                showWaterLine: riseP >= 0.14,
                swimBob: false,
              });

              if (riseP >= 0.05 && riseP < 0.95) {
                drawWaterCodeBurst(ctx, cx, railY, p, clamp((riseP - 0.05) / 0.90, 0, 1), 0.76, seed);
              }
            }
            ctx.restore();
          }
          // 6) Normal perched / dragged / falling / swimming-back rendering
          else {
            const isReturning = physics.state.phase === 'returning';
            const onWaterSurface = isPerched || isReturning;

            if (isPerched && (mood === 'swim' || mood === 'working')) {
              if (nowMs >= swimPauseUntil) {
                const speed = mood === 'working' ? 22 : 12;
                swimX += swimDir * speed * dtSec;
                if (swimX <= -12) {
                  swimX = -12;
                  swimDir = 1;
                  swimPauseUntil = nowMs + 650;
                } else if (swimX >= 12) {
                  swimX = 12;
                  swimDir = -1;
                  swimPauseUntil = nowMs + 650;
                }
              }
            }

            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.scale(DPR, DPR);

            const cx = W * 0.5 + (isPerched ? swimX : 0);
            // Always keep the exact perched water-line height (restCy) so dragging & swimming back never float high!
            const cy = restCy;
            let tailPhase = 0;
            let spoutStrength = 0;
            if (mood === 'slap' && reaction) {
              const sp = clamp((nowMs - reaction.startAt) / 950, 0, 1);
              tailPhase = sp < 0.35 ? sp / 0.35 * 0.15 : sp < 0.65 ? 0.15 + ((sp - 0.35) / 0.30) * 0.85 : 1 - (sp - 0.65) / 0.35;
              spoutStrength = sp > 0.45 ? Math.sin(((sp - 0.45) / 0.55) * Math.PI) * 1.1 : 0;
            }

            drawDeepSeekWhale(ctx, cx, cy, p, t, {
              pose: mood,
              facing: isPerched ? swimDir : physics.state.facing,
              rot: physics.state.rot,
              squashX: physics.state.squashX,
              squashY: physics.state.squashY,
              tailPhase,
              spoutStrength,
              railY: onWaterSurface ? railY : null,
              showWaterLine: onWaterSurface,
              swimBob: isPerched,
            });

            if (isReturning) {
              drawSwimReturnWake(ctx, cx, railY, p, t, physics.state.facing);
            }
            ctx.restore();
          }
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
      getSwimX() { return swimX; },
      isSubmerged() { return submerged; },
      triggerKnockTumble({ preDashSec = 0.62, knock1Sec = 0.56, knock2Sec = 0.90 } = {}) {
        physics.resetImmediate();
        reaction = null;
        emergeAnim = null;
        submerged = false;
        syncSubmergedAttr();
        knockAnim = {
          elapsed: 0,
          preDashSec: Math.max(0, Number(preDashSec) || 0),
          knock1Sec: Math.max(0.05, Number(knock1Sec) || 0.56),
          knock2Sec: Math.max(0.15, Number(knock2Sec) || 0.90),
        };
        currentMood = 'knock-tumble';
        quietSince = Date.now();
        return true;
      },
      setSubmerged(flag) {
        const next = Boolean(flag);
        knockAnim = null;
        emergeAnim = null;
        if (next) {
          physics.resetImmediate();
          reaction = null;
          submerged = true;
          currentMood = 'submerged';
          syncSubmergedAttr();
          clearCanvasImmediate();
        } else {
          submerged = false;
          syncSubmergedAttr();
          if (currentMood === 'submerged') currentMood = 'swim';
        }
        return submerged;
      },
      triggerWaterEmerge() {
        physics.resetImmediate();
        reaction = null;
        knockAnim = null;
        submerged = false;
        syncSubmergedAttr();
        emergeAnim = { elapsed: 0, duration: 1.18 };
        currentMood = 'emerge';
        quietSince = Date.now();
        // Clear immediately so unhiding DOM whale never flashes a full-height static frame before emerging!
        clearCanvasImmediate();
        return true;
      },
      triggerSplash() {
        const now = Date.now();
        quietSince = now;
        reaction = { mood: 'happy', startAt: now, until: now + 2200 };
        currentMood = 'happy';
        return true;
      },
      triggerTailSlap() {
        const now = Date.now();
        quietSince = now;
        reaction = { mood: 'slap', startAt: now, until: now + 950 };
        currentMood = 'slap';
        return true;
      },
      syncOptions({ dragEnabled, coexistCs = false, hasClawd = false, hasCat = true }) {
        const nextDrag = dragEnabled ? '1' : '0';
        if (root.getAttribute('data-drag-enabled') !== nextDrag) {
          root.setAttribute('data-drag-enabled', nextDrag);
        }
        const csAttr = coexistCs ? '1' : '0';
        const clawdAttr = hasClawd ? '1' : '0';
        const catAttr = hasCat ? '1' : '0';
        if (root.getAttribute('data-coexist-cs') !== csAttr) root.setAttribute('data-coexist-cs', csAttr);
        if (root.getAttribute('data-has-clawd') !== clawdAttr) root.setAttribute('data-has-clawd', clawdAttr);
        if (root.getAttribute('data-has-cat') !== catAttr) root.setAttribute('data-has-cat', catAttr);
        if (!dragEnabled) physics.resetImmediate();
      },
      updateActiveInfo(info) {
        const now = Date.now();
        const running = Boolean(info && info.isRunning);
        if (activeInfoState.wasRunning && !running) {
          reaction = { mood: 'happy', startAt: now, until: now + 3200 };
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
    WHALE_CLASS,
    WHALE_STYLE_ID,
    HOLD_DRAG_MS,
    MOVE_DRAG_PX,
    DS_BLUE,
    DS_SHADE,
    drawWaterSurface,
    drawWaterSpout,
    drawWaterCodeBurst,
    drawDeepSeekWhale,
    createDeepSeekWhaleInstance,
  };
});
