(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.__agGcUiMain = api.initGeminiCompanion;
    root.__agGcUiModule = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  // Standalone UI Runtime Controller for Gemini Companion (agy-gemini-companion).
  // Manages:
  //   1. Independent toggles: showCat, enableDrag, enableIntro
  //   2. Gemini Pixel Cat lifecycle & AI running state sync
  //   3. Non-destructive free-drag hook for native Claude Studio Clawd (.ag-cs-crab)
  //   4. 6-Act startup mask-erasure transition + replay
  //   5. Theme-aware Quick Settings popover (right-click Cat/Clawd or Alt+Shift+G)

  const VERSION = '1.1.0';
  const STORAGE_KEY = 'agGeminiCompanion.settings.v1';
  const UI_STYLE_ID = 'ag-gc-ui-css';
  const POPOVER_CLASS = 'ag-gc-settings-pop';
  const STYLE_DOCK_CLASS = 'ag-gc-style-dock';
  const INTRO_GATE_ATTR = 'data-ag-gc-intro-gate';
  const INTRO_REVEAL_EVENT = 'ag-gc-intro-reveal';
  const INTRO_GATE_EVENT = 'ag-gc-intro-gate';
  const STYLE_MODE_ATTR = 'data-ag-gc-style-mode';
  const STYLE_MODE_EVENT = 'ag-gc-style-mode';
  const DEFAULT_SETTINGS = Object.freeze({
    showCat: true,
    enableDrag: true,
    enableIntro: true,
    enableStyleSwitch: true,
  });

  const MINI_CRAB_SVG =
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" shape-rendering="crispEdges">' +
    '<rect x="3" y="4" width="10" height="6" fill="#d97757"/><rect x="12" y="4" width="1" height="6" fill="#b85c3d"/>' +
    '<rect x="1" y="6" width="2" height="2" fill="#d97757"/><rect x="13" y="6" width="2" height="2" fill="#b85c3d"/>' +
    '<rect x="4" y="10" width="1.5" height="2.5" fill="#d97757"/><rect x="6.5" y="10" width="1.5" height="2.5" fill="#d97757"/>' +
    '<rect x="8.8" y="10" width="1.5" height="2.5" fill="#d97757"/><rect x="11" y="10" width="1.5" height="2.5" fill="#b85c3d"/>' +
    '<rect x="5" y="6" width="1.5" height="1.5" fill="#141413"/><rect x="9.5" y="6" width="1.5" height="1.5" fill="#141413"/>' +
    '</svg>';

  const MINI_CAT_SVG =
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" shape-rendering="crispEdges">' +
    '<rect x="3" y="2" width="3" height="2.5" fill="#7a8ce8"/><rect x="10" y="2" width="3" height="2.5" fill="#7a8ce8"/>' +
    '<rect x="4" y="3" width="1.2" height="1.2" fill="#fae3ef"/><rect x="10.8" y="3" width="1.2" height="1.2" fill="#fae3ef"/>' +
    '<rect x="3" y="4.5" width="10" height="3" fill="#9d8df2"/><rect x="3" y="7.5" width="10" height="3.5" fill="#d398f4"/>' +
    '<rect x="4" y="11" width="1.5" height="2" fill="#eeaee9"/><rect x="10.5" y="11" width="1.5" height="2" fill="#cc88c8"/>' +
    '<rect x="5" y="6.5" width="1.8" height="1.6" fill="#d930c4"/><rect x="9.2" y="6.5" width="1.8" height="1.6" fill="#f5bc16"/>' +
    '</svg>';

  function sanitizeSettings(raw, base = DEFAULT_SETTINGS) {
    const out = {
      showCat: base.showCat !== false,
      enableDrag: base.enableDrag !== false,
      enableIntro: base.enableIntro !== false,
      enableStyleSwitch: base.enableStyleSwitch !== false,
    };
    if (raw && typeof raw === 'object') {
      if (typeof raw.showCat === 'boolean') out.showCat = raw.showCat;
      if (typeof raw.enableDrag === 'boolean') out.enableDrag = raw.enableDrag;
      if (typeof raw.enableIntro === 'boolean') out.enableIntro = raw.enableIntro;
      if (typeof raw.enableStyleSwitch === 'boolean') out.enableStyleSwitch = raw.enableStyleSwitch;
    }
    return out;
  }

  function ensureUiStyles(doc) {
    if (!doc || !doc.head) return;
    if (doc.getElementById && doc.getElementById(UI_STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = UI_STYLE_ID;
    style.textContent =
      `html[data-ag-gc-intro-crab-hidden="1"] .ag-cs-crab{visibility:hidden!important;}` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-cs-crab,` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-cs-home-panel,` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-cs-home-ripple,` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-gc-gemini-cat{visibility:hidden!important;}` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-ripple-host,` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-home-panel,` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-home-ripple{display:none!important;}` +
      `.${POPOVER_CLASS}{position:fixed;z-index:2147483500;width:296px;padding:12px 14px 11px;border-radius:14px;` +
      `font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-size:12.5px;line-height:1.4;` +
      `background:var(--ag-gc-pop-bg,rgba(252,250,255,0.96));color:var(--ag-gc-pop-fg,#231f2e);` +
      `border:1px solid var(--ag-gc-pop-bd,rgba(148,132,208,0.28));` +
      `box-shadow:0 14px 36px rgba(24,18,46,0.20),0 2px 8px rgba(24,18,46,0.08);` +
      `backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);user-select:none;box-sizing:border-box;}` +
      `.${POPOVER_CLASS}[data-dark="1"]{--ag-gc-pop-bg:rgba(28,27,36,0.96);--ag-gc-pop-fg:#f2effa;--ag-gc-pop-bd:rgba(166,141,243,0.32);--ag-gc-pop-muted:#a9a1be;--ag-gc-pop-row:rgba(255,255,255,0.045);--ag-gc-pop-btn:rgba(166,141,243,0.16);--ag-gc-pop-btn-hv:rgba(166,141,243,0.28);}` +
      `.${POPOVER_CLASS}-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;gap:8px;}` +
      `.${POPOVER_CLASS}-title{display:flex;align-items:center;gap:6px;font-weight:700;font-size:13px;letter-spacing:0.1px;}` +
      `.${POPOVER_CLASS}-ver{font-size:10px;font-weight:600;padding:1px 6px;border-radius:999px;background:rgba(166,141,243,0.18);color:#8f6be2;}` +
      `.${POPOVER_CLASS}[data-dark="1"] .${POPOVER_CLASS}-ver{color:#d3b7ff;}` +
      `.${POPOVER_CLASS}-close{appearance:none;border:0;background:transparent;color:var(--ag-gc-pop-muted,#6f6782);font-size:16px;line-height:1;cursor:pointer;padding:2px 5px;border-radius:6px;}` +
      `.${POPOVER_CLASS}-close:hover{background:rgba(166,141,243,0.16);color:inherit;}` +
      `.${POPOVER_CLASS}-rows{display:flex;flex-direction:column;gap:6px;}` +
      `.${POPOVER_CLASS}-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 9px;border-radius:9px;background:var(--ag-gc-pop-row,rgba(148,132,208,0.08));cursor:pointer;}` +
      `.${POPOVER_CLASS}-row:hover{background:rgba(166,141,243,0.14);}` +
      `.${POPOVER_CLASS}-lbl{display:flex;flex-direction:column;gap:1px;min-width:0;}` +
      `.${POPOVER_CLASS}-name{font-weight:600;font-size:12.5px;}` +
      `.${POPOVER_CLASS}-desc{font-size:10.5px;color:var(--ag-gc-pop-muted,#6f6782);}` +
      `.${POPOVER_CLASS}-sw{position:relative;flex:0 0 auto;width:34px;height:19px;border-radius:999px;border:0;padding:0;cursor:pointer;background:rgba(130,124,150,0.34);transition:background 140ms ease;}` +
      `.${POPOVER_CLASS}-sw::after{content:"";position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.25);transition:transform 140ms ease;}` +
      `.${POPOVER_CLASS}-sw[aria-checked="true"]{background:linear-gradient(135deg,#8d8ef0,#d87be3);}` +
      `.${POPOVER_CLASS}-sw[aria-checked="true"]::after{transform:translateX(15px);}` +
      `.${POPOVER_CLASS}-acts{display:flex;gap:6px;margin-top:9px;flex-wrap:wrap;}` +
      `.${POPOVER_CLASS}-btn{flex:1 1 auto;appearance:none;border:1px solid var(--ag-gc-pop-bd,rgba(148,132,208,0.28));border-radius:8px;padding:5px 8px;font-size:11.5px;font-weight:600;cursor:pointer;background:var(--ag-gc-pop-btn,rgba(166,141,243,0.11));color:inherit;transition:background 120ms ease;}` +
      `.${POPOVER_CLASS}-btn:hover{background:var(--ag-gc-pop-btn-hv,rgba(166,141,243,0.22));}` +
      `.${POPOVER_CLASS}-btn:disabled{opacity:0.45;cursor:not-allowed;}` +
      `.${POPOVER_CLASS}-foot{margin-top:8px;font-size:10.5px;color:var(--ag-gc-pop-muted,#6f6782);text-align:center;}` +
      `.${STYLE_DOCK_CLASS}{position:fixed;right:0;bottom:0;z-index:2147483400;width:48px;height:42px;display:flex;align-items:flex-end;justify-content:flex-end;padding:0 10px 10px 0;box-sizing:border-box;pointer-events:auto;user-select:none;}` +
      `.${STYLE_DOCK_CLASS}-hint{width:9px;height:22px;border-radius:999px;background:rgba(217,119,87,0.34);border:1px solid rgba(255,255,255,0.22);transition:opacity 180ms ease,transform 180ms ease,background 220ms ease;pointer-events:none;}` +
      `.${STYLE_DOCK_CLASS}[data-mode="native"] .${STYLE_DOCK_CLASS}-hint{background:rgba(157,141,242,0.40);}` +
      `.${STYLE_DOCK_CLASS}-shell{position:fixed;right:10px;bottom:10px;opacity:0;transform:translateX(10px) scale(0.92);pointer-events:none;transition:opacity 180ms ease,transform 200ms cubic-bezier(0.22,1,0.36,1);display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:999px;background:rgba(24,20,38,0.84);border:1px solid rgba(185,162,248,0.28);box-shadow:0 6px 20px rgba(0,0,0,0.30);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}` +
      `.${STYLE_DOCK_CLASS}[data-light="1"] .${STYLE_DOCK_CLASS}-shell{background:rgba(252,250,255,0.92);border-color:rgba(148,132,208,0.32);box-shadow:0 6px 20px rgba(24,18,46,0.16);}` +
      `.${STYLE_DOCK_CLASS}:hover .${STYLE_DOCK_CLASS}-hint,.${STYLE_DOCK_CLASS}:focus-within .${STYLE_DOCK_CLASS}-hint{opacity:0;transform:scale(0.6);}` +
      `.${STYLE_DOCK_CLASS}:hover .${STYLE_DOCK_CLASS}-shell,.${STYLE_DOCK_CLASS}:focus-within .${STYLE_DOCK_CLASS}-shell{opacity:1;transform:translateX(0) scale(1);pointer-events:auto;}` +
      `.${STYLE_DOCK_CLASS}-track{position:relative;width:66px;height:28px;border-radius:999px;border:0;padding:0;cursor:pointer;touch-action:none;transition:background 240ms ease,box-shadow 240ms ease,opacity 160ms ease;background:linear-gradient(135deg,#d97757,#ec9568);box-shadow:inset 0 1px 2px rgba(0,0,0,0.22),0 0 10px rgba(217,119,87,0.38);}` +
      `.${STYLE_DOCK_CLASS}-track[data-side="left"]{background:linear-gradient(135deg,#7958be,#a68df3 60%,#cf92f2);box-shadow:inset 0 1px 2px rgba(0,0,0,0.22),0 0 12px rgba(166,141,243,0.46);}` +
      `.${STYLE_DOCK_CLASS}-track:disabled{opacity:0.55;cursor:wait;}` +
      `.${STYLE_DOCK_CLASS}-thumb{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:999px;background:#ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;transition:transform 240ms cubic-bezier(0.34,1.4,0.64,1);transform:translateX(38px);pointer-events:none;}` +
      `.${STYLE_DOCK_CLASS}-track[data-side="left"] .${STYLE_DOCK_CLASS}-thumb{transform:translateX(0px);}`;
    doc.head.appendChild(style);
  }

  function setAttrIfChanged(el, name, val) {
    if (!el || typeof el.getAttribute !== 'function') return;
    const sv = String(val);
    if (el.getAttribute(name) !== sv) el.setAttribute(name, sv);
  }

  function removeAttrIfPresent(el, name) {
    if (!el) return;
    const has = typeof el.hasAttribute === 'function' ? el.hasAttribute(name) : el.getAttribute?.(name) !== null;
    if (has) el.removeAttribute(name);
  }

  const darkThemeCache = typeof WeakMap === 'function' ? new WeakMap() : null;

  function detectDarkTheme(win, doc, forceFresh = false) {
    try {
      const root = doc.documentElement;
      const styleActive = root?.getAttribute?.('data-ag-cs-style') === '1';
      if (styleActive) {
        const pal = String(root?.getAttribute?.('data-ag-cs-palette') || '').toLowerCase();
        if (pal.endsWith('-dark')) return true;
        if (pal === 'claude' || pal === 'obsidian') return false;
      }
      const agyTheme = String(doc.body?.getAttribute?.('data-agy-theme') || root?.getAttribute?.('data-ag-cs-host-theme') || '').toLowerCase();
      if (agyTheme === 'dark') return true;
      if (agyTheme === 'light') return false;
      const cls = `${root?.className || ''} ${doc.body?.className || ''}`.toLowerCase();
      if (/\bdark\b/.test(cls)) return true;
      if (/\blight\b/.test(cls)) return false;

      const now = Date.now();
      const cached = !forceFresh && darkThemeCache ? darkThemeCache.get(doc) : null;
      if (cached && now - cached.ts < 1500) return cached.dark;

      let result = false;
      let resolved = false;
      if (typeof win.getComputedStyle === 'function' && doc.body) {
        const bg = win.getComputedStyle(doc.body).backgroundColor || '';
        const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (m) {
          const lum = 0.2126 * (+m[1]) + 0.7152 * (+m[2]) + 0.0722 * (+m[3]);
          result = lum < 128;
          resolved = true;
        }
      }
      if (!resolved && typeof win.matchMedia === 'function') {
        result = Boolean(win.matchMedia('(prefers-color-scheme: dark)').matches);
      }
      if (darkThemeCache) darkThemeCache.set(doc, { dark: result, ts: now });
      return result;
    } catch {}
    return false;
  }

  function findPetAnchor(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return null;
    const csAnchor = doc.querySelector('[data-ag-cs-crab-anchor]');
    if (csAnchor) return { el: csAnchor, isFallback: false };
    const crab = doc.querySelector('.ag-cs-crab');
    if (crab && crab.parentElement) return { el: crab.parentElement, isFallback: false };
    const inputBox = doc.querySelector('[data-testid="agent-input-box"]');
    if (inputBox) return { el: inputBox, isFallback: true };
    const composer = doc.querySelector('form textarea, [contenteditable="true"][role="textbox"]');
    if (composer && composer.parentElement) {
      return { el: composer.closest('form') || composer.parentElement, isFallback: true };
    }
    return null;
  }

  function detectAgentRunning(win, doc) {
    try {
      const csState = win.__agClaudeStudio?.getState?.();
      if (csState && typeof csState.isRunning === 'boolean') return csState.isRunning;
    } catch {}
    try {
      if (doc && typeof doc.querySelector === 'function') {
        const crab = doc.querySelector('.ag-cs-crab');
        const crabMood = crab?.getAttribute?.('data-mood') || '';
        if (crabMood === 'typing' || crabMood === 'thinking' || crabMood === 'working') return true;
        if (doc.querySelector('button[aria-label*="Stop" i], button[data-testid*="stop" i]')) return true;
      }
    } catch {}
    return false;
  }

  function initGeminiCompanion(initialPayload, envOverrides) {
    const win = envOverrides?.window || (typeof window !== 'undefined' ? window : null);
    const doc = envOverrides?.document || (typeof document !== 'undefined' ? document : null);
    const catMod = envOverrides?.catMod || globalThis.__agGcGeminiCat;
    const introMod = envOverrides?.introMod || globalThis.__agGcIntroTransition;
    const teardownMod = envOverrides?.teardownMod || globalThis.__agGcCatTeardown;
    if (!win || !doc || !doc.documentElement) return null;

    // Tear down any previous version cleanly before mounting the new controller
    try {
      if (win.__agGeminiCompanion && typeof win.__agGeminiCompanion.destroy === 'function') {
        win.__agGeminiCompanion.destroy();
      }
    } catch {}

    ensureUiStyles(doc);

    const payload = initialPayload && typeof initialPayload === 'object' ? initialPayload : {};
    const bindingName = typeof payload.binding === 'string' && payload.binding ? payload.binding : '__agGeminiCompanionSetting';
    const codeHash = typeof payload.codeHash === 'string' ? payload.codeHash : '';

    let settings = sanitizeSettings(payload);
    // If no explicit file values were passed, fall back to localStorage
    if (
      payload.showCat === undefined &&
      payload.enableDrag === undefined &&
      payload.enableIntro === undefined &&
      payload.enableStyleSwitch === undefined
    ) {
      try {
        const saved = win.localStorage?.getItem?.(STORAGE_KEY);
        if (saved) settings = sanitizeSettings(JSON.parse(saved), settings);
      } catch {}
    } else {
      try { win.localStorage?.setItem?.(STORAGE_KEY, JSON.stringify(settings)); } catch {}
    }

    let disposed = false;
    let catInst = null;
    let catMountEl = null;
    let clawdHook = null;
    let activeIntro = null;
    let activeTeardown = null;
    let styleMode = doc.documentElement.getAttribute(STYLE_MODE_ATTR) === 'native' ? 'native' : 'studio';
    let hadCsStyleHost = doc.documentElement.getAttribute('data-ag-cs-style') === '1';
    let styleDockEl = null;
    let nativeStyleObserver = null;
    let earlyGateObserver = null;
    let earlySawCsStyle = false;
    let popoverEl = null;
    let syncTimer = 0;
    let pollTimer = 0;
    let domObserver = null;
    let deferredIntroTimer = 0;
    let deferredIntroHandler = null;

    function dispatchIntroEvent(type, detail) {
      if (!win || typeof win.dispatchEvent !== 'function') return;
      try {
        const ev = typeof win.CustomEvent === 'function'
          ? new win.CustomEvent(type, { detail })
          : { type, detail };
        win.dispatchEvent(ev);
      } catch {}
    }

    function clearEarlyGateObserver() {
      if (!earlyGateObserver) return;
      try { earlyGateObserver.disconnect(); } catch {}
      earlyGateObserver = null;
    }

    function releaseIntroGate(reason = 'done') {
      clearEarlyGateObserver();
      win.__agGcIntroWhiteCovered = true;
      try { doc.documentElement.removeAttribute(INTRO_GATE_ATTR); } catch {}
      if (earlySawCsStyle && styleMode !== 'native') {
        earlySawCsStyle = false;
        try { doc.documentElement.setAttribute('data-ag-cs-style', '1'); } catch {}
      }
      dispatchIntroEvent(INTRO_REVEAL_EVENT, { whiteCovered: true, reason });
    }

    function clearDeferredIntro() {
      if (deferredIntroTimer) {
        clearTimeout(deferredIntroTimer);
        deferredIntroTimer = 0;
      }
      if (deferredIntroHandler) {
        try { doc.removeEventListener('DOMContentLoaded', deferredIntroHandler); } catch {}
        try { doc.removeEventListener('readystatechange', deferredIntroHandler); } catch {}
        deferredIntroHandler = null;
      }
    }

    function isOwnUiNode(node) {
      let cur = node;
      while (cur && cur !== doc.body && cur !== doc.documentElement) {
        const cls = typeof cur.className === 'string' ? cur.className : '';
        if (cls && (cls.includes('ag-gc-') || cls.includes('ag-cs-crab'))) return true;
        cur = cur.parentNode;
      }
      return false;
    }

    function ensureDomObserver() {
      if (domObserver || disposed || typeof win.MutationObserver !== 'function' || !doc.body) return;
      try {
        domObserver = new win.MutationObserver((records) => {
          if (disposed || doc.hidden) return;
          if ((activeIntro && activeIntro.active) || (activeTeardown && activeTeardown.active)) return;
          if (Array.isArray(records) && records.length > 0 && records.every((r) => isOwnUiNode(r.target))) return;
          scheduleSync();
        });
        domObserver.observe(doc.body, { childList: true, subtree: true });
      } catch {}
    }

    function persistSettings(patch) {
      try { win.localStorage?.setItem?.(STORAGE_KEY, JSON.stringify(settings)); } catch {}
      try {
        if (typeof win[bindingName] === 'function') {
          win[bindingName](JSON.stringify(patch));
        }
      } catch {}
    }

    function closeSettings() {
      if (!popoverEl) return;
      try { popoverEl.remove(); } catch {}
      popoverEl = null;
    }

    function updatePopoverUI() {
      if (!popoverEl) return;
      for (const key of ['showCat', 'enableDrag', 'enableIntro', 'enableStyleSwitch']) {
        const sw = popoverEl.querySelector(`[data-key="${key}"]`);
        if (sw) sw.setAttribute('aria-checked', settings[key] ? 'true' : 'false');
      }
      const wakeBtns = popoverEl.querySelectorAll('[data-wake]');
      wakeBtns.forEach((btn) => { btn.disabled = !settings.showCat; });
      const switchBtn = popoverEl.querySelector('[data-action="toggle-style"]');
      if (switchBtn) {
        switchBtn.disabled = !settings.enableStyleSwitch || !hasClaudeStudioHost();
        switchBtn.textContent = styleMode === 'native' ? '✨ 装回美化' : '🐾 拆家切回';
      }
    }

    function openSettings(clientX, clientY) {
      if (disposed || !doc.body) return;
      closeSettings();
      ensureUiStyles(doc);

      const pop = doc.createElement('div');
      pop.className = POPOVER_CLASS;
      pop.setAttribute('data-ag-no-i18n', '');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Gemini Companion Settings');
      if (detectDarkTheme(win, doc, true)) pop.setAttribute('data-dark', '1');

      const rows = [
        { key: 'showCat', name: '显示 Gemini 猫猫', desc: '控制猫猫是否出现（含入场探头动画）' },
        { key: 'enableDrag', name: '允许自由拖动宠物', desc: '猫猫（蹦蹦跳跳）与小螃蟹（趴低疾冲）' },
        { key: 'enableIntro', name: '开启界面切换入场动画', desc: '启动时播放六幕像素代码过渡动画' },
        { key: 'enableStyleSwitch', name: '开启样式切换与猫猫拆家', desc: '右下角隐藏滑块切换美化与原生默认界面' },
      ];

      const canStyleSwitch = settings.enableStyleSwitch && hasClaudeStudioHost();

      pop.innerHTML =
        `<div class="${POPOVER_CLASS}-hd">` +
          `<div class="${POPOVER_CLASS}-title"><span>✨ Gemini Companion</span><span class="${POPOVER_CLASS}-ver">v${VERSION}</span></div>` +
          `<button type="button" class="${POPOVER_CLASS}-close" aria-label="Close">×</button>` +
        `</div>` +
        `<div class="${POPOVER_CLASS}-rows">` +
          rows.map((r) => (
            `<div class="${POPOVER_CLASS}-row" data-row-key="${r.key}">` +
              `<div class="${POPOVER_CLASS}-lbl"><span class="${POPOVER_CLASS}-name">${r.name}</span><span class="${POPOVER_CLASS}-desc">${r.desc}</span></div>` +
              `<button type="button" role="switch" class="${POPOVER_CLASS}-sw" data-key="${r.key}" aria-checked="${settings[r.key] ? 'true' : 'false'}" aria-label="${r.name}"></button>` +
            `</div>`
          )).join('') +
        `</div>` +
        `<div class="${POPOVER_CLASS}-acts">` +
          `<button type="button" class="${POPOVER_CLASS}-btn" data-action="replay">▶ 重播入场</button>` +
          `<button type="button" class="${POPOVER_CLASS}-btn" data-action="toggle-style"${canStyleSwitch ? '' : ' disabled'}>${styleMode === 'native' ? '✨ 装回美化' : '🐾 拆家切回'}</button>` +
          `<button type="button" class="${POPOVER_CLASS}-btn" data-wake="sleeping"${settings.showCat ? '' : ' disabled'}>🐾 伸懒腰</button>` +
          `<button type="button" class="${POPOVER_CLASS}-btn" data-wake="laptop"${settings.showCat ? '' : ' disabled'}>⚡ 炸毛</button>` +
        `</div>` +
        `<div class="${POPOVER_CLASS}-foot">右键猫猫/小螃蟹 · 或按 Alt+Shift+G</div>`;

      pop.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const target = ev.target;
        if (!target || typeof target.closest !== 'function') return;
        if (target.closest(`.${POPOVER_CLASS}-close`)) {
          closeSettings();
          return;
        }
        const row = target.closest('[data-row-key]');
        if (row) {
          const key = row.getAttribute('data-row-key');
          if (key in settings) setSetting(key, !settings[key]);
          return;
        }
        const replayBtn = target.closest('[data-action="replay"]');
        if (replayBtn) {
          closeSettings();
          replayIntro();
          return;
        }
        const switchBtn = target.closest('[data-action="toggle-style"]');
        if (switchBtn && !switchBtn.disabled) {
          closeSettings();
          toggleStyleMode({ animate: true });
          return;
        }
        const wakeBtn = target.closest('[data-wake]');
        if (wakeBtn && !wakeBtn.disabled) {
          const mood = wakeBtn.getAttribute('data-wake');
          closeSettings();
          triggerCatWake(mood);
        }
      });

      doc.body.appendChild(pop);
      popoverEl = pop;

      const vw = win.innerWidth || 1280;
      const vh = win.innerHeight || 800;
      const pw = 296;
      const ph = pop.offsetHeight || 256;
      const desiredX = typeof clientX === 'number' ? clientX - pw * 0.5 : vw - pw - 24;
      const desiredY = typeof clientY === 'number' ? clientY - ph - 14 : vh - ph - 96;
      const left = Math.max(12, Math.min(vw - pw - 12, Math.round(desiredX)));
      const top = Math.max(12, Math.min(vh - ph - 12, Math.round(desiredY)));
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
    }

    function syncCat() {
      if (disposed || !catMod || typeof catMod.createGeminiCatInstance !== 'function') return;
      if (!settings.showCat) {
        if (catInst) {
          try { catInst.destroy(); } catch {}
          catInst = null;
          catMountEl = null;
        }
        return;
      }

      const anchorInfo = findPetAnchor(doc);
      if (!anchorInfo || !anchorInfo.el) return;
      const anchor = anchorInfo.el;

      if (anchorInfo.isFallback && typeof win.getComputedStyle === 'function') {
        try {
          if (win.getComputedStyle(anchor).position === 'static') {
            anchor.style.position = 'relative';
            anchor.setAttribute('data-ag-gc-positioned', '1');
          }
        } catch {}
      }

      const hasClawd = Boolean(doc.querySelector('.ag-cs-crab'));

      if (catInst && catMountEl === anchor && catInst.root?.parentNode === anchor) {
        catInst.syncOptions({ dragEnabled: settings.enableDrag, solo: !hasClawd });
        return;
      }

      if (catInst) {
        try { catInst.destroy(); } catch {}
        catInst = null;
        catMountEl = null;
      }

      catInst = catMod.createGeminiCatInstance({
        window: win,
        document: doc,
        isDragEnabled: () => settings.enableDrag,
        onContextMenu: (x, y) => openSettings(x, y),
      });
      if (catInst && catInst.root) {
        anchor.appendChild(catInst.root);
        catMountEl = anchor;
        catInst.syncOptions({ dragEnabled: settings.enableDrag, solo: !hasClawd });
      }
    }

    function syncClawdHook() {
      if (disposed || !catMod || typeof catMod.attachClawdFreeDrag !== 'function') return;
      const crabEl = doc.querySelector('.ag-cs-crab');
      const hitEl = crabEl ? crabEl.querySelector('.ag-cs-crab-hit') || crabEl : null;

      if (!crabEl || !hitEl) {
        if (clawdHook) {
          try { clawdHook.destroy(); } catch {}
          clawdHook = null;
        }
        return;
      }

      if (clawdHook && clawdHook.crabEl === crabEl && clawdHook.hitEl === hitEl) {
        if (!settings.enableDrag) clawdHook.clearPress();
        return;
      }

      if (clawdHook) {
        try { clawdHook.destroy(); } catch {}
        clawdHook = null;
      }

      clawdHook = catMod.attachClawdFreeDrag({
        win,
        doc,
        crabEl,
        hitEl,
        isDragEnabled: () => settings.enableDrag,
        onContextMenu: (x, y) => openSettings(x, y),
      });
    }

    function hasClaudeStudioHost() {
      return Boolean(
        win.__agClaudeStudio ||
        doc.getElementById?.('ag-claude-studio-css') ||
        doc.documentElement?.getAttribute?.('data-ag-cs-style') === '1' ||
        doc.querySelector?.('.ag-cs-crab') ||
        styleMode === 'native'
      );
    }

    function clearNativeStyleObserver() {
      if (!nativeStyleObserver) return;
      try { nativeStyleObserver.disconnect(); } catch {}
      nativeStyleObserver = null;
    }

    function ensureNativeStyleObserver() {
      if (nativeStyleObserver || disposed || typeof win.MutationObserver !== 'function') return;
      const rootEl = doc.documentElement;
      if (!rootEl) return;
      try {
        // Self-contained guard so even an unmodified Claude Studio cannot re-apply
        // `data-ag-cs-style` on its poll cycle while the user is in native style mode!
        nativeStyleObserver = new win.MutationObserver(() => {
          if (!disposed && styleMode === 'native' && rootEl.getAttribute('data-ag-cs-style') === '1') {
            rootEl.removeAttribute('data-ag-cs-style');
          }
        });
        nativeStyleObserver.observe(rootEl, { attributes: true, attributeFilter: ['data-ag-cs-style'] });
      } catch {}
    }

    function applyStyleModeState(nextMode, reason = 'switch') {
      const normalized = nextMode === 'native' ? 'native' : 'studio';
      const rootEl = doc.documentElement;
      if (rootEl.getAttribute('data-ag-cs-style') === '1') hadCsStyleHost = true;
      styleMode = normalized;
      if (normalized === 'native') {
        try { rootEl.setAttribute(STYLE_MODE_ATTR, 'native'); } catch {}
        try { rootEl.removeAttribute('data-ag-cs-style'); } catch {}
        ensureNativeStyleObserver();
      } else {
        clearNativeStyleObserver();
        try { rootEl.removeAttribute(STYLE_MODE_ATTR); } catch {}
        if (hadCsStyleHost || win.__agClaudeStudio || doc.getElementById?.('ag-claude-studio-css')) {
          try { rootEl.setAttribute('data-ag-cs-style', '1'); } catch {}
        }
      }
      dispatchIntroEvent(STYLE_MODE_EVENT, { mode: normalized, reason });
      // Only call refreshConfig() when restoring studio style (or when Claude Studio explicitly supports native mode)
      // so an unpatched Claude Studio update cannot immediately re-stamp `data-ag-cs-style="1"` during native mode!
      if (normalized === 'studio' || win.__agClaudeStudio?.supportsCompanionStyleMode === true) {
        try { win.__agClaudeStudio?.refreshConfig?.(); } catch {}
      }
      updateStyleDockUI(true);
      updatePopoverUI();
    }

    function updateStyleDockUI(forceThemeFresh = false) {
      if (!styleDockEl) return;
      const busy = Boolean((activeIntro && activeIntro.active) || (activeTeardown && activeTeardown.active));
      setAttrIfChanged(styleDockEl, 'data-mode', styleMode);
      if (detectDarkTheme(win, doc, forceThemeFresh)) removeAttrIfPresent(styleDockEl, 'data-light');
      else setAttrIfChanged(styleDockEl, 'data-light', '1');
      const track = styleDockEl.querySelector(`.${STYLE_DOCK_CLASS}-track`);
      const thumb = styleDockEl.querySelector(`.${STYLE_DOCK_CLASS}-thumb`);
      if (track) {
        setAttrIfChanged(track, 'data-side', styleMode === 'native' ? 'left' : 'right');
        setAttrIfChanged(track, 'aria-checked', styleMode === 'studio' ? 'true' : 'false');
        if (track.disabled !== busy) track.disabled = busy;
      }
      if (thumb) {
        const wantSvg = styleMode === 'native' ? MINI_CAT_SVG : MINI_CRAB_SVG;
        if (thumb.innerHTML !== wantSvg) thumb.innerHTML = wantSvg;
      }
    }

    function unmountStyleDock() {
      if (!styleDockEl) return;
      try { styleDockEl.remove(); } catch {}
      styleDockEl = null;
    }

    function syncStyleDock() {
      if (disposed || !doc.body) return;
      if (!settings.enableStyleSwitch || !hasClaudeStudioHost()) {
        unmountStyleDock();
        if (!settings.enableStyleSwitch && styleMode === 'native') {
          applyStyleModeState('studio', 'switch-disabled');
        }
        return;
      }
      if (!styleDockEl || !styleDockEl.parentNode) {
        try { doc.querySelectorAll('.' + STYLE_DOCK_CLASS).forEach((n) => n.remove()); } catch {}
        ensureUiStyles(doc);
        const dock = doc.createElement('div');
        dock.className = STYLE_DOCK_CLASS;
        dock.setAttribute('data-ag-no-i18n', '');
        dock.setAttribute('data-mode', styleMode);

        const hint = doc.createElement('div');
        hint.className = `${STYLE_DOCK_CLASS}-hint`;
        hint.setAttribute('aria-hidden', 'true');

        const shell = doc.createElement('div');
        shell.className = `${STYLE_DOCK_CLASS}-shell`;

        const track = doc.createElement('button');
        track.type = 'button';
        track.className = `${STYLE_DOCK_CLASS}-track`;
        track.setAttribute('role', 'switch');
        track.setAttribute('aria-label', '切换美化样式与原生默认样式');
        track.setAttribute('title', '右滑：美化样式（小螃蟹） / 左滑：AGY 原生样式（猫猫）');

        const thumb = doc.createElement('span');
        thumb.className = `${STYLE_DOCK_CLASS}-thumb`;
        thumb.innerHTML = styleMode === 'native' ? MINI_CAT_SVG : MINI_CRAB_SVG;
        track.appendChild(thumb);
        shell.appendChild(track);
        dock.appendChild(hint);
        dock.appendChild(shell);

        // Support both simple click and left/right drag-slide!
        let dragStartX = 0;
        let dragMoved = false;
        track.addEventListener('pointerdown', (ev) => {
          if (track.disabled) return;
          dragStartX = typeof ev.clientX === 'number' ? ev.clientX : 0;
          dragMoved = false;
        });
        track.addEventListener('pointermove', (ev) => {
          if (track.disabled || !dragStartX || typeof ev.clientX !== 'number') return;
          const dx = ev.clientX - dragStartX;
          if (Math.abs(dx) >= 14) {
            dragMoved = true;
            dragStartX = 0;
            const targetMode = dx < 0 ? 'native' : 'studio';
            if (targetMode !== styleMode) setStyleMode(targetMode, { animate: true });
          }
        });
        track.addEventListener('pointerup', () => { dragStartX = 0; });
        track.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (track.disabled) return;
          if (dragMoved) {
            dragMoved = false;
            return;
          }
          toggleStyleMode({ animate: true });
        });

        doc.body.appendChild(dock);
        styleDockEl = dock;
      }
      updateStyleDockUI();
    }

    function syncAll() {
      if (disposed) return;
      syncCat();
      syncClawdHook();
      syncStyleDock();
      if (catInst) {
        catInst.updateActiveInfo({ isRunning: detectAgentRunning(win, doc) });
      }
      updatePopoverUI();
    }

    function scheduleSync() {
      if (disposed || syncTimer) return;
      syncTimer = setTimeout(() => {
        syncTimer = 0;
        syncAll();
      }, 240);
    }

    function setSetting(key, value) {
      if (!(key in DEFAULT_SETTINGS) || typeof value !== 'boolean') return false;
      if (settings[key] === value) return true;
      settings = { ...settings, [key]: value };
      persistSettings({ [key]: value });
      syncAll();
      return true;
    }

    function refreshConfig(next) {
      if (disposed || !next || typeof next !== 'object') return settings;
      settings = sanitizeSettings(next, settings);
      try { win.localStorage?.setItem?.(STORAGE_KEY, JSON.stringify(settings)); } catch {}
      syncAll();
      return { ...settings };
    }

    function triggerCatWake(fromMood) {
      if (!settings.showCat) return false;
      syncCat();
      if (!catInst || typeof catInst.triggerWake !== 'function') return false;
      return Boolean(catInst.triggerWake(fromMood === 'laptop' ? 'laptop' : 'sleeping'));
    }

    function runIntro({ force = false, fromSwitch = false } = {}) {
      if (disposed || !introMod || typeof introMod.playIntroTransition !== 'function') {
        releaseIntroGate('no-intro-module');
        return false;
      }
      if (!force && (!settings.enableIntro || win.__agGcIntroPlayed)) {
        if (!activeIntro || !activeIntro.active) releaseIntroGate(settings.enableIntro ? 'already-played' : 'disabled');
        return false;
      }
      if (typeof introMod.canRunTransition === 'function' && !introMod.canRunTransition(win, doc)) {
        releaseIntroGate('cannot-run');
        return false;
      }
      if (!force && doc.hidden) {
        releaseIntroGate('hidden');
        return false;
      }

      if (activeIntro && activeIntro.active) {
        try { activeIntro.cancel(); } catch {}
        activeIntro = null;
      }
      if (activeTeardown && activeTeardown.active) {
        try { activeTeardown.cancel(); } catch {}
        activeTeardown = null;
      }

      win.__agGcIntroPlayed = true;
      win.__agGcIntroWhiteCovered = false;
      const rootEl = doc.documentElement;

      // Coexist gracefully with Claude Studio regardless of plugin injection order:
      // hold `data-ag-cs-style` & emit the waiting gate during Acts 1-2 so the beautifier UI
      // ONLY appears AFTER the white transition mask has completely covered the screen!
      clearEarlyGateObserver();
      let sawCsStyle = earlySawCsStyle || rootEl.getAttribute('data-ag-cs-style') === '1' || styleMode === 'native' || Boolean(win.__agClaudeStudio);
      earlySawCsStyle = false;
      let csPauseObserver = null;
      let csRestored = false;

      function restoreCsStyle(reason = 'white-covered') {
        if (csRestored) return;
        csRestored = true;
        if (csPauseObserver) {
          try { csPauseObserver.disconnect(); } catch {}
          csPauseObserver = null;
        }
        win.__agGcIntroWhiteCovered = true;
        styleMode = 'studio';
        clearNativeStyleObserver();
        try { rootEl.removeAttribute(INTRO_GATE_ATTR); } catch {}
        try { rootEl.removeAttribute(STYLE_MODE_ATTR); } catch {}
        if (sawCsStyle) {
          try { rootEl.setAttribute('data-ag-cs-style', '1'); } catch {}
        }
        dispatchIntroEvent(STYLE_MODE_EVENT, { mode: 'studio', reason });
        if (sawCsStyle || win.__agClaudeStudio) {
          try { win.__agClaudeStudio?.refreshConfig?.(); } catch {}
        }
        dispatchIntroEvent(INTRO_REVEAL_EVENT, { whiteCovered: true, reason });
        updateStyleDockUI();
      }

      try { rootEl.setAttribute(INTRO_GATE_ATTR, 'waiting'); } catch {}
      if (sawCsStyle) {
        try { rootEl.removeAttribute('data-ag-cs-style'); } catch {}
      }
      dispatchIntroEvent(INTRO_GATE_EVENT, { waiting: true, replay: Boolean(force) });

      if (typeof win.MutationObserver === 'function') {
        try {
          csPauseObserver = new win.MutationObserver(() => {
            if (!csRestored && rootEl.getAttribute('data-ag-cs-style') === '1') {
              sawCsStyle = true;
              rootEl.removeAttribute('data-ag-cs-style');
            }
          });
          csPauseObserver.observe(rootEl, { attributes: true, attributeFilter: ['data-ag-cs-style'] });
        } catch {}
      }

      rootEl.setAttribute('data-ag-gc-intro-active', '1');
      activeIntro = introMod.playIntroTransition({
        window: win,
        document: doc,
        catMod,
        showCat: settings.showCat,
        fromSwitch: Boolean(fromSwitch),
        onRevealReady() {
          restoreCsStyle('white-covered');
          syncAll();
        },
        onFinish() {
          restoreCsStyle('finish');
          activeIntro = null;
          try { rootEl.removeAttribute('data-ag-gc-intro-active'); } catch {}
          try { rootEl.removeAttribute(INTRO_GATE_ATTR); } catch {}
          syncAll();
        },
      });
      if (!activeIntro) {
        restoreCsStyle('failed');
        try { rootEl.removeAttribute('data-ag-gc-intro-active'); } catch {}
        return false;
      }
      updateStyleDockUI();
      return true;
    }

    function runCatTeardown() {
      if (disposed) return false;
      if (activeIntro && activeIntro.active) {
        try { activeIntro.cancel(); } catch {}
        activeIntro = null;
      }
      if (activeTeardown && activeTeardown.active) {
        try { activeTeardown.cancel(); } catch {}
        activeTeardown = null;
      }
      if (!teardownMod || typeof teardownMod.playCatTeardownTransition !== 'function') {
        applyStyleModeState('native', 'fallback');
        return true;
      }
      if (typeof teardownMod.canRunTeardown === 'function' && !teardownMod.canRunTeardown(win, doc)) {
        applyStyleModeState('native', 'fallback');
        return true;
      }
      activeTeardown = teardownMod.playCatTeardownTransition({
        window: win,
        document: doc,
        catMod,
        showCat: settings.showCat,
        onStyleSwitchReady() {
          applyStyleModeState('native', 'code-covered');
          syncAll();
        },
        onFinish() {
          applyStyleModeState('native', 'finish');
          activeTeardown = null;
          syncAll();
        },
      });
      updateStyleDockUI();
      return Boolean(activeTeardown);
    }

    function setStyleMode(nextMode, { animate = true } = {}) {
      if (disposed) return false;
      const target = nextMode === 'native' ? 'native' : 'studio';
      if (target === styleMode && !(activeIntro && activeIntro.active) && !(activeTeardown && activeTeardown.active)) {
        return true;
      }
      if (!animate) {
        applyStyleModeState(target, 'immediate');
        syncAll();
        return true;
      }
      if (target === 'native') {
        return runCatTeardown();
      }
      // Native -> Claude Studio: play Clawd's full 6-act intro with Crab dash-out & Cat tumble-back!
      const started = runIntro({ force: true, fromSwitch: true });
      if (!started) applyStyleModeState('studio', 'fallback');
      return true;
    }

    function toggleStyleMode(opts) {
      return setStyleMode(styleMode === 'native' ? 'studio' : 'native', opts);
    }

    function replayIntro() {
      return runIntro({ force: true, fromSwitch: true });
    }

    const onGlobalPointerDown = (ev) => {
      if (!popoverEl) return;
      if (ev.target && popoverEl.contains(ev.target)) return;
      closeSettings();
    };

    const onGlobalKeyDown = (ev) => {
      if (!ev) return;
      if (ev.key === 'Escape' && popoverEl) {
        closeSettings();
        return;
      }
      if (ev.altKey && ev.shiftKey && String(ev.key || '').toLowerCase() === 'g') {
        ev.preventDefault();
        if (popoverEl) closeSettings();
        else openSettings();
      }
    };

    try { doc.addEventListener('pointerdown', onGlobalPointerDown, true); } catch {}
    try { doc.addEventListener('keydown', onGlobalKeyDown, true); } catch {}

    ensureDomObserver();

    pollTimer = setInterval(() => {
      if (disposed || doc.hidden) return;
      ensureDomObserver();
      syncAll();
    }, 1000);

    // Initial mount & optional startup intro (supports early document-start injection before body exists)
    syncAll();
    if (settings.enableIntro && !win.__agGcIntroPlayed) {
      win.__agGcIntroWhiteCovered = false;
      try { doc.documentElement.setAttribute(INTRO_GATE_ATTR, 'waiting'); } catch {}
      if (doc.documentElement.getAttribute('data-ag-cs-style') === '1') {
        earlySawCsStyle = true;
        try { doc.documentElement.removeAttribute('data-ag-cs-style'); } catch {}
      }
      if (!doc.body && typeof win.MutationObserver === 'function') {
        try {
          earlyGateObserver = new win.MutationObserver(() => {
            if (!disposed && !win.__agGcIntroWhiteCovered && doc.documentElement.getAttribute('data-ag-cs-style') === '1') {
              earlySawCsStyle = true;
              doc.documentElement.removeAttribute('data-ag-cs-style');
            }
          });
          earlyGateObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-ag-cs-style'] });
        } catch {}
      }
      dispatchIntroEvent(INTRO_GATE_EVENT, { waiting: true, replay: false });

      if (doc.body) {
        runIntro({ force: false });
      } else {
        const tryDeferredIntro = () => {
          if (disposed || win.__agGcIntroPlayed) {
            clearDeferredIntro();
            return;
          }
          if (!doc.body) return;
          clearDeferredIntro();
          ensureDomObserver();
          syncAll();
          runIntro({ force: false });
        };
        deferredIntroHandler = tryDeferredIntro;
        try { doc.addEventListener('DOMContentLoaded', tryDeferredIntro); } catch {}
        try { doc.addEventListener('readystatechange', tryDeferredIntro); } catch {}
        deferredIntroTimer = setTimeout(() => {
          clearDeferredIntro();
          if (disposed || win.__agGcIntroPlayed) return;
          if (doc.body) runIntro({ force: false });
          else releaseIntroGate('body-timeout');
        }, 2500);
      }
    } else {
      releaseIntroGate(win.__agGcIntroPlayed ? 'already-played' : 'disabled');
    }

    const api = {
      version: VERSION,
      codeHash,
      refreshConfig,
      setSetting,
      setStyleMode,
      toggleStyleMode,
      replayIntro,
      triggerCatWake,
      openSettings,
      closeSettings,
      getState() {
        return {
          version: VERSION,
          codeHash,
          settings: { ...settings },
          styleMode,
          catMounted: Boolean(catInst && catInst.root && catInst.root.parentNode),
          catMood: catInst ? catInst.getMood() : null,
          clawdHooked: Boolean(clawdHook),
          styleDockMounted: Boolean(styleDockEl && styleDockEl.parentNode),
          introActive: Boolean(activeIntro && activeIntro.active),
          teardownActive: Boolean(activeTeardown && activeTeardown.active),
          introPlayed: Boolean(win.__agGcIntroPlayed),
          whiteCovered: Boolean(win.__agGcIntroWhiteCovered),
        };
      },
      destroy() {
        if (disposed) return;
        disposed = true;
        clearDeferredIntro();
        if (syncTimer) { clearTimeout(syncTimer); syncTimer = 0; }
        if (pollTimer) { clearInterval(pollTimer); pollTimer = 0; }
        if (domObserver) { try { domObserver.disconnect(); } catch {} domObserver = null; }
        if (activeIntro && activeIntro.active) { try { activeIntro.cancel(); } catch {} }
        activeIntro = null;
        if (activeTeardown && activeTeardown.active) { try { activeTeardown.cancel(); } catch {} }
        activeTeardown = null;
        clearEarlyGateObserver();
        clearNativeStyleObserver();
        unmountStyleDock();
        closeSettings();
        if (catInst) { try { catInst.destroy(); } catch {} catInst = null; }
        catMountEl = null;
        if (clawdHook) { try { clawdHook.destroy(); } catch {} clawdHook = null; }
        try { catMod?.destroyDustLayer?.(doc); } catch {}
        try { doc.removeEventListener('pointerdown', onGlobalPointerDown, true); } catch {}
        try { doc.removeEventListener('keydown', onGlobalKeyDown, true); } catch {}
        try { doc.documentElement.removeAttribute('data-ag-gc-intro-active'); } catch {}
        try { doc.documentElement.removeAttribute('data-ag-gc-intro-crab-hidden'); } catch {}
        try { doc.documentElement.removeAttribute('data-ag-gc-intro-cat-hidden'); } catch {}
        if (doc.documentElement.getAttribute(STYLE_MODE_ATTR) === 'native') {
          try { doc.documentElement.removeAttribute(STYLE_MODE_ATTR); } catch {}
          dispatchIntroEvent(STYLE_MODE_EVENT, { mode: 'studio', reason: 'destroy' });
          try { win.__agClaudeStudio?.refreshConfig?.(); } catch {}
        }
        releaseIntroGate('destroy');
      },
    };

    win.__agGeminiCompanion = api;
    return api;
  }

  return {
    VERSION,
    STORAGE_KEY,
    UI_STYLE_ID,
    POPOVER_CLASS,
    STYLE_DOCK_CLASS,
    INTRO_GATE_ATTR,
    INTRO_REVEAL_EVENT,
    INTRO_GATE_EVENT,
    STYLE_MODE_ATTR,
    STYLE_MODE_EVENT,
    DEFAULT_SETTINGS,
    sanitizeSettings,
    initGeminiCompanion,
  };
});
