(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.__agWcUiMain = api.initWhaleCatCompanion;
    root.__agWcUiModule = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  // Unified Standalone UI Runtime Controller for Whale & Cat Companion (agy-whale-cat-companion).
  // Zero dependency on Claude Studio — works 100% standalone AND upgrades automatically when Claude Studio is installed!
  // Manages:
  //   1. Independent toggles: showWhale, showCat, enableDrag, enableIntro, enableThemeSwitch
  //   2. Square DeepSeek Pixel Whale (Option A) + Purple Gemini Pixel Cat
  //   3. Automatic Claude Studio integration (when Claude Studio is present):
  //      - Non-destructive free-drag & return-dash hook for Clawd (.ag-cs-crab)
  //      - Bundled 6-act Clawd Crab white-code knock-intro transition (with synchronized Whale knock-tumble & water-emerge)
  //      - Clean Claude Studio style-layer toggle (data-ag-cs-style guard) for native Dark & Light modes
  //   4. Unified bottom-right hover segmented switcher (single bar, consistent Left -> Right logic):
  //      - Without Claude Studio (2 stops): [ Cat (AGY Native Dark) | Whale (AGY Native Light) ]
  //      - With Claude Studio    (3 stops): [ Cat (AGY Native Dark) | Crab (Claude Studio) | Whale (AGY Native Light) ]
  //   5. Signature animations per mode:
  //      - Cat   -> AGY Native Dark  (5-act Cat teardown purple-code transition + Whale submerge/water-emerge)
  //      - Crab  -> Claude Studio    (6-act Clawd knock white-code transition + Whale knock-tumble/water-emerge)
  //      - Whale -> AGY Native Light (5-act Whale ocean-code transition + wave wash)
  //   6. Legacy coexistence guard: if agy-gemini-companion is still enabled, suppresses duplicate Cat/Crab-hook/dock.

  const VERSION = '1.2.0';
  const STORAGE_KEY = 'agWhaleCatCompanion.settings.v1';
  const UI_STYLE_ID = 'ag-wc-ui-css';
  const POPOVER_CLASS = 'ag-wc-settings-pop';
  const THEME_DOCK_CLASS = 'ag-wc-theme-dock';
  const INTRO_GATE_ATTR = 'data-ag-wc-intro-gate';
  const INTRO_REVEAL_EVENT = 'ag-wc-intro-reveal';
  const INTRO_GATE_EVENT = 'ag-wc-intro-gate';
  const STYLE_MODE_ATTR = 'data-ag-wc-style-mode';
  const STYLE_MODE_EVENT = 'ag-wc-style-mode';
  const THEME_PREF = Object.freeze({ AUTO: 1, LIGHT: 2, DARK: 3 });

  const DEFAULT_SETTINGS = Object.freeze({
    showCat: true,
    showWhale: true,
    enableDrag: true,
    enableIntro: true,
    enableThemeSwitch: true,
  });

  // Mini Pixel Cat Icon (Left: AGY Native Dark)
  const MINI_CAT_SVG =
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" shape-rendering="crispEdges">' +
    '<rect x="3" y="2" width="3" height="2.5" fill="#7a8ce8"/><rect x="10" y="2" width="3" height="2.5" fill="#7a8ce8"/>' +
    '<rect x="4" y="3" width="1.2" height="1.2" fill="#fae3ef"/><rect x="10.8" y="3" width="1.2" height="1.2" fill="#fae3ef"/>' +
    '<rect x="3" y="4.5" width="10" height="3" fill="#9d8df2"/><rect x="3" y="7.5" width="10" height="3.5" fill="#d398f4"/>' +
    '<rect x="4" y="11" width="1.5" height="2" fill="#eeaee9"/><rect x="10.5" y="11" width="1.5" height="2" fill="#cc88c8"/>' +
    '<rect x="5" y="6.5" width="1.8" height="1.6" fill="#d930c4"/><rect x="9.2" y="6.5" width="1.8" height="1.6" fill="#f5bc16"/>' +
    '</svg>';

  // Mini Pixel Clawd Crab Icon (Middle when Claude Studio exists: Claude Studio Theme)
  const MINI_CRAB_SVG =
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" shape-rendering="crispEdges">' +
    '<rect x="3" y="4" width="10" height="6" fill="#d97757"/><rect x="12" y="4" width="1" height="6" fill="#b85c3d"/>' +
    '<rect x="1" y="6" width="2" height="2" fill="#d97757"/><rect x="13" y="6" width="2" height="2" fill="#b85c3d"/>' +
    '<rect x="4" y="10" width="1.5" height="2.5" fill="#d97757"/><rect x="6.5" y="10" width="1.5" height="2.5" fill="#d97757"/>' +
    '<rect x="8.8" y="10" width="1.5" height="2.5" fill="#d97757"/><rect x="11" y="10" width="1.5" height="2.5" fill="#b85c3d"/>' +
    '<rect x="5" y="6" width="1.5" height="1.5" fill="#141413"/><rect x="9.5" y="6" width="1.5" height="1.5" fill="#141413"/>' +
    '</svg>';

  // Option A Mini Square Flat-#4D6BFE Whale Icon (Right: AGY Native Light)
  const MINI_WHALE_SVG =
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" shape-rendering="crispEdges">' +
    '<rect x="1" y="5" width="2" height="1.8" fill="#4D6BFE"/>' +
    '<rect x="1" y="8" width="2" height="1.6" fill="#3A54D6"/>' +
    '<rect x="2.5" y="6.2" width="1.8" height="2.4" fill="#4D6BFE"/>' +
    '<rect x="4" y="3.5" width="9" height="7" fill="#4D6BFE"/>' +
    '<rect x="12" y="3.5" width="1" height="7" fill="#3A54D6"/>' +
    '<rect x="13" y="6" width="1.8" height="2.2" fill="#3A54D6"/>' +
    '<rect x="5" y="9" width="7" height="1.5" fill="#EAF2FF"/>' +
    '<rect x="5.4" y="5.6" width="1.5" height="1.5" fill="#141413"/>' +
    '<rect x="9.6" y="5.6" width="1.5" height="1.5" fill="#141413"/>' +
    '<rect x="3" y="11.4" width="10.5" height="1.2" fill="#87b8ff"/>' +
    '</svg>';

  function sanitizeSettings(raw, base = DEFAULT_SETTINGS) {
    const out = {
      showCat: base.showCat !== false,
      showWhale: base.showWhale !== false,
      enableDrag: base.enableDrag !== false,
      enableIntro: base.enableIntro !== false,
      enableThemeSwitch: base.enableThemeSwitch !== false,
    };
    if (raw && typeof raw === 'object') {
      if (typeof raw.showCat === 'boolean') out.showCat = raw.showCat;
      if (typeof raw.showWhale === 'boolean') out.showWhale = raw.showWhale;
      if (typeof raw.enableDrag === 'boolean') out.enableDrag = raw.enableDrag;
      if (typeof raw.enableIntro === 'boolean') out.enableIntro = raw.enableIntro;
      if (typeof raw.enableThemeSwitch === 'boolean') out.enableThemeSwitch = raw.enableThemeSwitch;
    }
    return out;
  }

  function ensureUiStyles(doc) {
    if (!doc || !doc.head) return;
    let style = doc.getElementById && doc.getElementById(UI_STYLE_ID);
    const css =
      // Layer all 3 pets (Whale, Cat, Clawd) cleanly IN FRONT OF Antigravity's seasonal overlays
      // (holiday-snow-overlay / holiday-frost-overlay) while staying cleanly below z-20+ menus & modals!
      // Crucial: `.surface-composer-card` carries Tailwind `relative z-[1]`, which creates a stacking
      // context at z=1 and traps all 3 pets behind sibling `[data-testid="holiday-snow-overlay"]` (z=2/5).
      // Resetting `.surface-composer-card` to `z-index: auto` lifts the pets into the shared composer
      // stacking order, while keeping frost (z=0) above card background / below positioned input+footer,
      // and snow (z=5) above composer border / strictly below our pets (z=12, lifted z=14)!
      `.surface-composer>.surface-composer-card,.agy-floating-composer-pill>.surface-composer-card{z-index:auto!important;}` +
      `.surface-composer-card>[data-testid="holiday-frost-overlay"]{z-index:0!important;}` +
      `.surface-composer-card>.agy-composer-footer{position:relative;}` +
      `[data-testid="holiday-snow-overlay"]{z-index:5!important;}` +
      `.ag-cs-crab,.ag-gc-gemini-cat{z-index:12!important;}` +
      `[data-ag-cs-crab-lifted="1"] .ag-cs-crab,[data-ag-cs-crab-lifted="1"] .ag-gc-gemini-cat{z-index:14!important;}` +
      `html[data-ag-wc-intro-cat-hidden="1"] .ag-gc-gemini-cat{visibility:hidden!important;}` +
      `html[data-ag-wc-intro-crab-hidden="1"] .ag-cs-crab{visibility:hidden!important;}` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-cs-crab,` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-cs-home-panel-seat,` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-cs-home-panel,` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-cs-home-ripple,` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-wc-gemini-cat,` +
      `html[${INTRO_GATE_ATTR}="waiting"] .ag-gc-gemini-cat{visibility:hidden!important;}` +
      // Hide Claude Studio overlay/caret/spinner elements whose partner rules depend on html[data-ag-cs-style],
      // preventing double cursors (.ag-cs-smooth-caret), duplicate spinners (.ag-cs-working-dots),
      // unstyled compact hints (.ag-cs-compact-hint), and home panels in AGY native Light/Dark modes!
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-ripple-host,` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-home-panel-seat,` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-home-panel,` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-home-ripple,` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-smooth-caret,` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-working-dots,` +
      `html[${STYLE_MODE_ATTR}="native"] .ag-cs-compact-hint{display:none!important;visibility:hidden!important;}` +
      `.${POPOVER_CLASS}{position:fixed;z-index:2147483500;width:316px;padding:12px 14px 11px;border-radius:14px;` +
      `font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-size:12.5px;line-height:1.4;` +
      `background:var(--ag-wc-pop-bg,rgba(252,250,255,0.96));color:var(--ag-wc-pop-fg,#1f2333);` +
      `border:1px solid var(--ag-wc-pop-bd,rgba(107,132,235,0.28));` +
      `box-shadow:0 14px 36px rgba(18,22,48,0.20),0 2px 8px rgba(18,22,48,0.08);` +
      `backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);user-select:none;box-sizing:border-box;}` +
      `.${POPOVER_CLASS}[data-dark="1"]{--ag-wc-pop-bg:rgba(24,25,36,0.96);--ag-wc-pop-fg:#f2f4ff;--ag-wc-pop-bd:rgba(130,152,248,0.32);--ag-wc-pop-muted:#a3abc6;--ag-wc-pop-row:rgba(255,255,255,0.05);--ag-wc-pop-btn:rgba(116,136,245,0.16);--ag-wc-pop-btn-hv:rgba(116,136,245,0.28);}` +
      `.${POPOVER_CLASS}-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;gap:8px;}` +
      `.${POPOVER_CLASS}-title{display:flex;align-items:center;gap:6px;font-weight:700;font-size:13px;letter-spacing:0.1px;}` +
      `.${POPOVER_CLASS}-ver{font-size:10px;font-weight:600;padding:1px 6px;border-radius:999px;background:rgba(77,107,254,0.16);color:#4D6BFE;}` +
      `.${POPOVER_CLASS}[data-dark="1"] .${POPOVER_CLASS}-ver{color:#b9c8ff;}` +
      `.${POPOVER_CLASS}-close{appearance:none;border:0;background:transparent;color:var(--ag-wc-pop-muted,#666d85);font-size:16px;line-height:1;cursor:pointer;padding:2px 5px;border-radius:6px;}` +
      `.${POPOVER_CLASS}-close:hover{background:rgba(116,136,245,0.16);color:inherit;}` +
      `.${POPOVER_CLASS}-rows{display:flex;flex-direction:column;gap:6px;}` +
      `.${POPOVER_CLASS}-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 9px;border-radius:9px;background:var(--ag-wc-pop-row,rgba(92,120,245,0.07));cursor:pointer;}` +
      `.${POPOVER_CLASS}-row:hover{background:rgba(116,136,245,0.14);}` +
      `.${POPOVER_CLASS}-lbl{display:flex;flex-direction:column;gap:1px;min-width:0;}` +
      `.${POPOVER_CLASS}-name{font-weight:600;font-size:12.5px;}` +
      `.${POPOVER_CLASS}-desc{font-size:10.5px;color:var(--ag-wc-pop-muted,#666d85);}` +
      `.${POPOVER_CLASS}-sw{position:relative;flex:0 0 auto;width:34px;height:19px;border-radius:999px;border:0;padding:0;cursor:pointer;background:rgba(130,136,160,0.34);transition:background 140ms ease;}` +
      `.${POPOVER_CLASS}-sw::after{content:"";position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.25);transition:transform 140ms ease;}` +
      `.${POPOVER_CLASS}-sw[aria-checked="true"]{background:linear-gradient(135deg,#4D6BFE,#b388f5);}` +
      `.${POPOVER_CLASS}-sw[aria-checked="true"]::after{transform:translateX(15px);}` +
      `.${POPOVER_CLASS}-modes{display:flex;gap:5px;margin-top:9px;}` +
      `.${POPOVER_CLASS}-mbtn{flex:1 1 0;appearance:none;border:1px solid var(--ag-wc-pop-bd,rgba(107,132,235,0.28));border-radius:8px;padding:5px 6px;font-size:11px;font-weight:600;cursor:pointer;background:var(--ag-wc-pop-btn,rgba(107,132,235,0.10));color:inherit;transition:background 120ms ease,border-color 120ms ease;}` +
      `.${POPOVER_CLASS}-mbtn:hover{background:var(--ag-wc-pop-btn-hv,rgba(107,132,235,0.22));}` +
      `.${POPOVER_CLASS}-mbtn[aria-pressed="true"]{background:rgba(77,107,254,0.24);border-color:#4D6BFE;}` +
      `.${POPOVER_CLASS}-mbtn[data-mode="dark"][aria-pressed="true"]{background:rgba(157,141,242,0.26);border-color:#9d8df2;}` +
      `.${POPOVER_CLASS}-mbtn[data-mode="studio"][aria-pressed="true"]{background:rgba(217,119,87,0.26);border-color:#d97757;}` +
      `.${POPOVER_CLASS}-mbtn:disabled{opacity:0.45;cursor:not-allowed;}` +
      `.${POPOVER_CLASS}-acts{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;}` +
      `.${POPOVER_CLASS}-btn{flex:1 1 auto;appearance:none;border:1px solid var(--ag-wc-pop-bd,rgba(107,132,235,0.28));border-radius:8px;padding:5px 8px;font-size:11.5px;font-weight:600;cursor:pointer;background:var(--ag-wc-pop-btn,rgba(107,132,235,0.11));color:inherit;transition:background 120ms ease;}` +
      `.${POPOVER_CLASS}-btn:hover{background:var(--ag-wc-pop-btn-hv,rgba(107,132,235,0.22));}` +
      `.${POPOVER_CLASS}-btn:disabled{opacity:0.45;cursor:not-allowed;}` +
      `.${POPOVER_CLASS}-foot{margin-top:8px;font-size:10.5px;color:var(--ag-wc-pop-muted,#666d85);text-align:center;}` +
      `.${THEME_DOCK_CLASS}{position:fixed;right:0;bottom:0;z-index:2147483410;width:48px;height:42px;display:flex;align-items:flex-end;justify-content:flex-end;padding:0 10px 10px 0;box-sizing:border-box;pointer-events:auto;user-select:none;}` +
      `.${THEME_DOCK_CLASS}-hint{width:9px;height:22px;border-radius:999px;background:rgba(77,107,254,0.44);border:1px solid rgba(255,255,255,0.24);transition:opacity 180ms ease,transform 180ms ease,background 220ms ease;pointer-events:none;}` +
      `.${THEME_DOCK_CLASS}[data-mode="dark"] .${THEME_DOCK_CLASS}-hint{background:rgba(157,141,242,0.48);}` +
      `.${THEME_DOCK_CLASS}[data-mode="studio"] .${THEME_DOCK_CLASS}-hint{background:rgba(217,119,87,0.48);}` +
      `.${THEME_DOCK_CLASS}[data-mode="light"] .${THEME_DOCK_CLASS}-hint{background:rgba(77,107,254,0.48);}` +
      `.${THEME_DOCK_CLASS}-shell{position:fixed;right:10px;bottom:10px;opacity:0;transform:translateX(10px) scale(0.92);pointer-events:none;transition:opacity 180ms ease,transform 200ms cubic-bezier(0.22,1,0.36,1);display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:999px;background:rgba(20,22,38,0.86);border:1px solid rgba(130,152,248,0.30);box-shadow:0 6px 20px rgba(0,0,0,0.30);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}` +
      `.${THEME_DOCK_CLASS}[data-light="1"] .${THEME_DOCK_CLASS}-shell{background:rgba(250,252,255,0.94);border-color:rgba(77,107,254,0.32);box-shadow:0 6px 20px rgba(20,30,72,0.16);}` +
      `.${THEME_DOCK_CLASS}:hover .${THEME_DOCK_CLASS}-hint,.${THEME_DOCK_CLASS}:focus-within .${THEME_DOCK_CLASS}-hint{opacity:0;transform:scale(0.6);}` +
      `.${THEME_DOCK_CLASS}:hover .${THEME_DOCK_CLASS}-shell,.${THEME_DOCK_CLASS}:focus-within .${THEME_DOCK_CLASS}-shell{opacity:1;transform:translateX(0) scale(1);pointer-events:auto;}` +
      `.${THEME_DOCK_CLASS}-track{position:relative;display:flex;align-items:center;justify-content:space-between;width:68px;height:28px;padding:3px;box-sizing:border-box;border-radius:999px;touch-action:none;transition:width 220ms cubic-bezier(0.22,1,0.36,1),background 240ms ease,box-shadow 240ms ease,opacity 160ms ease;background:#4D6BFE;box-shadow:inset 0 1px 2px rgba(0,0,0,0.22),0 0 10px rgba(77,107,254,0.42);}` +
      `.${THEME_DOCK_CLASS}-track[data-stops="3"]{width:102px;}` +
      `.${THEME_DOCK_CLASS}-track[data-mode="dark"]{background:linear-gradient(135deg,#7958be,#a68df3 60%,#cf92f2);box-shadow:inset 0 1px 2px rgba(0,0,0,0.22),0 0 12px rgba(166,141,243,0.46);}` +
      `.${THEME_DOCK_CLASS}-track[data-mode="studio"]{background:linear-gradient(135deg,#d97757,#ec9568);box-shadow:inset 0 1px 2px rgba(0,0,0,0.22),0 0 12px rgba(217,119,87,0.44);}` +
      `.${THEME_DOCK_CLASS}-track[data-mode="light"]{background:#4D6BFE;box-shadow:inset 0 1px 2px rgba(0,0,0,0.22),0 0 10px rgba(77,107,254,0.42);}` +
      `.${THEME_DOCK_CLASS}-track[data-busy="1"]{opacity:0.58;pointer-events:none;}` +
      `.${THEME_DOCK_CLASS}-thumb{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:999px;background:#ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.28);transition:transform 240ms cubic-bezier(0.34,1.4,0.64,1);transform:translateX(0px);pointer-events:none;z-index:1;}` +
      `.${THEME_DOCK_CLASS}-track[data-stops="2"][data-mode="dark"] .${THEME_DOCK_CLASS}-thumb{transform:translateX(0px);}` +
      `.${THEME_DOCK_CLASS}-track[data-stops="2"][data-mode="light"] .${THEME_DOCK_CLASS}-thumb{transform:translateX(40px);}` +
      `.${THEME_DOCK_CLASS}-track[data-stops="3"][data-mode="dark"] .${THEME_DOCK_CLASS}-thumb{transform:translateX(0px);}` +
      `.${THEME_DOCK_CLASS}-track[data-stops="3"][data-mode="studio"] .${THEME_DOCK_CLASS}-thumb{transform:translateX(37px);}` +
      `.${THEME_DOCK_CLASS}-track[data-stops="3"][data-mode="light"] .${THEME_DOCK_CLASS}-thumb{transform:translateX(74px);}` +
      `.${THEME_DOCK_CLASS}-slot{position:relative;z-index:2;width:22px;height:22px;border:0;padding:0;margin:0;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:0.74;transition:opacity 160ms ease,transform 160ms ease;}` +
      `.${THEME_DOCK_CLASS}-slot::before{content:"";position:absolute;inset:-4px;}` +
      `.${THEME_DOCK_CLASS}-slot:hover{opacity:1;transform:scale(1.07);}` +
      `.${THEME_DOCK_CLASS}-slot[aria-pressed="true"]{opacity:1;transform:scale(1.04);}` +
      `.${THEME_DOCK_CLASS}-slot[data-hidden="1"]{display:none;}` +
      `.${THEME_DOCK_CLASS}-slot:disabled{cursor:wait;}`;
    if (!style) {
      style = doc.createElement('style');
      style.id = UI_STYLE_ID;
      style.textContent = css;
      doc.head.appendChild(style);
    } else if (style.textContent !== css) {
      style.textContent = css;
    }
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

  function findThemeModeProvider(doc) {
    try {
      const rootEl = (doc.getElementById && doc.getElementById('root')) || doc.body?.firstElementChild;
      if (!rootEl) return null;
      const fk = Object.keys(rootEl).find((k) => k.startsWith('__reactContainer') || k.startsWith('__reactFiber'));
      if (!fk) return null;
      const start = rootEl[fk]?.current || rootEl[fk];
      if (!start) return null;
      const stack = [{ node: start, depth: 0 }];
      const seen = new Set();
      while (stack.length) {
        const { node, depth } = stack.pop();
        if (!node || depth > 140 || seen.has(node)) continue;
        seen.add(node);
        const val = node.memoizedProps && node.memoizedProps.value;
        if (val && typeof val === 'object' && val.themeModeProvider && typeof val.themeModeProvider.pushUpdate === 'function') {
          return val.themeModeProvider;
        }
        if (node.sibling) stack.push({ node: node.sibling, depth: depth + 1 });
        if (node.child) stack.push({ node: node.child, depth: depth + 1 });
      }
    } catch {}
    return null;
  }

  function detectNativeThemeFromDom(win, doc, hostThemeHint = '') {
    try {
      const b = doc.body?.classList;
      const h = doc.documentElement?.classList;
      if (b?.contains?.('theme-light') || b?.contains?.('light-theme') || b?.contains?.('light')) return 'light';
      if (b?.contains?.('theme-dark') || b?.contains?.('dark-theme') || b?.contains?.('dark')) return 'dark';
      if (h?.contains?.('theme-light') || h?.contains?.('light-theme') || h?.contains?.('light')) return 'light';
      if (h?.contains?.('theme-dark') || h?.contains?.('dark-theme') || h?.contains?.('dark')) return 'dark';

      const bCls = String(doc.body?.className || '').toLowerCase();
      if (/\b(theme-light|light-theme|light)\b/.test(bCls)) return 'light';
      if (/\b(theme-dark|dark-theme|dark)\b/.test(bCls)) return 'dark';

      const cs = String(doc.documentElement?.style?.colorScheme || '').trim().toLowerCase();
      if (cs === 'light' || cs === 'dark') return cs;

      const agyAttr = String(doc.body?.getAttribute?.('data-agy-theme') || doc.documentElement?.getAttribute?.('data-ag-cs-host-theme') || '').toLowerCase();
      if (agyAttr === 'light' || agyAttr === 'dark') return agyAttr;

      if (hostThemeHint === 'light' || hostThemeHint === 'dark') return hostThemeHint;

      if (typeof win.getComputedStyle === 'function' && doc.body) {
        const bg = win.getComputedStyle(doc.body).backgroundColor || '';
        const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (m) {
          const lum = 0.2126 * (+m[1]) + 0.7152 * (+m[2]) + 0.0722 * (+m[3]);
          return lum < 128 ? 'dark' : 'light';
        }
      }
      if (typeof win.matchMedia === 'function') {
        return win.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
    } catch {}
    return hostThemeHint === 'light' ? 'light' : 'dark';
  }

  function detectVisualDarkTheme(win, doc, viewMode, nativeTheme) {
    try {
      if (viewMode === 'studio') {
        const pal = String(doc.documentElement?.getAttribute?.('data-ag-cs-palette') || '').toLowerCase();
        if (pal.endsWith('-dark')) return true;
        if (pal === 'claude' || pal === 'obsidian') return false;
      }
      if (viewMode === 'dark') return true;
      if (viewMode === 'light') return false;
      return nativeTheme === 'dark';
    } catch {}
    return nativeTheme === 'dark';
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

  // Detect Claude Studio host + optional legacy agy-gemini-companion coexistence.
  // NOTE: Claude Studio alone NEVER suppresses our own Purple Cat or our unified 3-stop dock!
  // Only legacy agy-gemini-companion (.ag-gc-gemini-cat / .ag-gc-style-dock) suppresses duplicates
  // while both plugins happen to be enabled simultaneously.
  function detectExternalCompanions(win, doc, envOverrides, hostHints) {
    const hasExternalCrab = Boolean(doc.querySelector?.('.ag-cs-crab'));
    const hasExternalCat = Boolean(
      doc.querySelector?.('.ag-gc-gemini-cat') ||
      win.__agGeminiCompanion?.getState?.()?.catMounted
    );
    const hasExternalDock = Boolean(
      doc.querySelector?.('.ag-gc-style-dock') ||
      win.__agGeminiCompanion?.getState?.()?.styleDockMounted
    );
    const hasLegacyGcHost = Boolean(
      win.__agGeminiCompanion ||
      hasExternalCat ||
      hasExternalDock
    );
    const coexistCs = Boolean(
      hostHints?.claudeStudioInstalled === true ||
      hasExternalCrab ||
      win.__agClaudeStudio ||
      doc.getElementById?.('ag-claude-studio-css') ||
      doc.documentElement?.getAttribute?.('data-ag-cs-style') === '1'
    );
    const crabIntroMod =
      envOverrides?.crabIntroMod ||
      (globalThis.__agWcCrabIntroTransition && typeof globalThis.__agWcCrabIntroTransition.playIntroTransition === 'function'
        ? globalThis.__agWcCrabIntroTransition
        : null) ||
      (globalThis.__agGcIntroTransition && typeof globalThis.__agGcIntroTransition.playIntroTransition === 'function'
        ? globalThis.__agGcIntroTransition
        : null);
    const hasExternalCrabIntro = Boolean(
      hasExternalCrab && hasLegacyGcHost && (
        win.__agGeminiCompanion ||
        doc.documentElement?.getAttribute?.('data-ag-gc-intro-active') === '1' ||
        doc.documentElement?.getAttribute?.('data-ag-gc-intro-gate') === 'waiting'
      )
    );
    // Suppress own Cat ONLY when legacy agy-gemini-companion already mounts .ag-gc-gemini-cat!
    const catSuppressed = Boolean(hasExternalCat);
    return {
      coexistCs,
      hasExternalCrab,
      hasExternalCat,
      hasExternalDock,
      hasLegacyGcHost,
      hasExternalCrabIntro,
      crabIntroMod,
      catSuppressed,
    };
  }

  function initWhaleCatCompanion(initialPayload, envOverrides) {
    const win = envOverrides?.window || (typeof window !== 'undefined' ? window : null);
    const doc = envOverrides?.document || (typeof document !== 'undefined' ? document : null);
    const catMod = envOverrides?.catMod || globalThis.__agWcGeminiCat;
    const whaleMod = envOverrides?.whaleMod || globalThis.__agWcDeepSeekWhale;
    const introMod = envOverrides?.introMod || globalThis.__agWcIntroTransition;
    const crabIntroMod = envOverrides?.crabIntroMod || globalThis.__agWcCrabIntroTransition;
    const teardownMod = envOverrides?.teardownMod || globalThis.__agWcCatTeardown;
    if (!win || !doc || !doc.documentElement) return null;

    try {
      if (win.__agWhaleCatCompanion && typeof win.__agWhaleCatCompanion.destroy === 'function') {
        win.__agWhaleCatCompanion.destroy();
      }
    } catch {}

    ensureUiStyles(doc);

    const payload = initialPayload && typeof initialPayload === 'object' ? initialPayload : {};
    const bindingName = typeof payload.binding === 'string' && payload.binding ? payload.binding : '__agWhaleCatSetting';
    const codeHash = typeof payload.codeHash === 'string' ? payload.codeHash : '';
    const hostHints = {
      claudeStudioInstalled: payload.claudeStudioInstalled === true,
      hostThemeHint: payload.hostThemeHint === 'light' || payload.hostThemeHint === 'dark' ? payload.hostThemeHint : '',
    };
    const getExt = () => detectExternalCompanions(win, doc, envOverrides, hostHints);

    let settings = sanitizeSettings(payload);
    if (
      payload.showCat === undefined &&
      payload.showWhale === undefined &&
      payload.enableDrag === undefined &&
      payload.enableIntro === undefined &&
      payload.enableThemeSwitch === undefined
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
    let whaleInst = null;
    let whaleMountEl = null;
    let clawdHook = null;
    let activeIntro = null;
    let activeIntroKind = null; // 'whale' | 'crab' | null
    let activeTeardown = null;
    let styleLayerMode =
      doc.documentElement.getAttribute(STYLE_MODE_ATTR) === 'native' ||
      doc.documentElement.getAttribute('data-ag-gc-style-mode') === 'native'
        ? 'native'
        : 'studio';
    let hadCsStyleHost = doc.documentElement.getAttribute('data-ag-cs-style') === '1';
    let nativeStyleObserver = null;
    let earlyGateObserver = null;
    let earlySawCsStyle = false;
    let themeDockEl = null;
    let popoverEl = null;
    let syncTimer = 0;
    let pollTimer = 0;
    let domObserver = null;
    let extAnimObserver = null;
    let deferredIntroTimer = 0;
    let deferredIntroHandler = null;
    let cachedThemeProvider = null;
    const extAnim = {
      crabIntroActive: false,
      gcTeardownActive: false,
      gcTeardownCovered: false,
      gcTeardownTimer: 0,
    };

    function dispatchCompanionEvent(type, detail) {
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
      win.__agWcIntroWhiteCovered = true;
      try { doc.documentElement.removeAttribute(INTRO_GATE_ATTR); } catch {}
      if (earlySawCsStyle && styleLayerMode !== 'native') {
        earlySawCsStyle = false;
        try { doc.documentElement.setAttribute('data-ag-cs-style', '1'); } catch {}
      }
      dispatchCompanionEvent(INTRO_REVEAL_EVENT, { whiteCovered: true, reason });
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
        // Self-contained guard so unmodified Claude Studio cannot re-apply `data-ag-cs-style="1"`
        // on its poll cycle while the user is in AGY native Dark or Light mode!
        nativeStyleObserver = new win.MutationObserver(() => {
          if (!disposed && styleLayerMode === 'native' && rootEl.getAttribute('data-ag-cs-style') === '1') {
            rootEl.removeAttribute('data-ag-cs-style');
          }
        });
        nativeStyleObserver.observe(rootEl, { attributes: true, attributeFilter: ['data-ag-cs-style'] });
      } catch {}
    }

    function applyStyleLayer(nextLayer, reason = 'switch') {
      const normalized = nextLayer === 'native' ? 'native' : 'studio';
      const rootEl = doc.documentElement;
      if (rootEl.getAttribute('data-ag-cs-style') === '1') hadCsStyleHost = true;
      styleLayerMode = normalized;
      if (normalized === 'native') {
        try { rootEl.setAttribute(STYLE_MODE_ATTR, 'native'); } catch {}
        try { rootEl.removeAttribute('data-ag-cs-style'); } catch {}
        ensureNativeStyleObserver();
      } else {
        clearNativeStyleObserver();
        try { rootEl.removeAttribute(STYLE_MODE_ATTR); } catch {}
        const ext = getExt();
        if (hadCsStyleHost || ext.coexistCs) {
          try { rootEl.setAttribute('data-ag-cs-style', '1'); } catch {}
        }
      }
      dispatchCompanionEvent(STYLE_MODE_EVENT, { mode: normalized, reason });
      if (normalized === 'studio' || win.__agClaudeStudio?.supportsCompanionStyleMode === true) {
        try { win.__agClaudeStudio?.refreshConfig?.(); } catch {}
      }
      updateThemeDockUI();
      updatePopoverUI();
    }

    function clearGcTeardownTimer() {
      if (extAnim.gcTeardownTimer) {
        clearTimeout(extAnim.gcTeardownTimer);
        extAnim.gcTeardownTimer = 0;
      }
    }

    // Legacy compatibility: if agy-gemini-companion happens to run its own overlays, keep Whale synced!
    function syncExternalAnimations() {
      if (disposed || !doc.documentElement) return;
      const rootEl = doc.documentElement;

      const gcIntroGate = rootEl.getAttribute?.('data-ag-gc-intro-gate') || '';
      const hasGcIntroNow = Boolean(doc.querySelector?.('.ag-gc-intro-overlay') || gcIntroGate);
      if (hasGcIntroNow && !extAnim.crabIntroActive) {
        extAnim.crabIntroActive = true;
        if (gcIntroGate === 'white-covered') {
          try { whaleInst?.setSubmerged?.(true); } catch {}
        } else {
          const hasPreDash = rootEl.getAttribute?.('data-ag-gc-intro-crab-hidden') === '1';
          try {
            whaleInst?.triggerKnockTumble?.({
              preDashSec: hasPreDash ? 0.62 : 0,
              knock1Sec: 0.56,
              knock2Sec: 0.90,
            });
          } catch {}
        }
      } else if (!hasGcIntroNow && extAnim.crabIntroActive) {
        extAnim.crabIntroActive = false;
        try { whaleInst?.triggerWaterEmerge?.(); } catch {}
      }

      const hasGcTeardownNow = Boolean(doc.querySelector?.('.ag-gc-teardown-overlay'));
      if (hasGcTeardownNow && !extAnim.gcTeardownActive) {
        extAnim.gcTeardownActive = true;
        extAnim.gcTeardownCovered = false;
        clearGcTeardownTimer();
        extAnim.gcTeardownTimer = setTimeout(() => {
          extAnim.gcTeardownTimer = 0;
          if (!disposed && extAnim.gcTeardownActive && !extAnim.gcTeardownCovered) {
            extAnim.gcTeardownCovered = true;
            try { whaleInst?.setSubmerged?.(true); } catch {}
          }
        }, 3460);
      } else if (!hasGcTeardownNow && extAnim.gcTeardownActive) {
        const wasCovered = extAnim.gcTeardownCovered;
        clearGcTeardownTimer();
        extAnim.gcTeardownActive = false;
        extAnim.gcTeardownCovered = false;
        if (wasCovered) {
          try { whaleInst?.triggerWaterEmerge?.(); } catch {}
        } else {
          try { whaleInst?.setSubmerged?.(false); } catch {}
        }
      }
    }

    const onGcStyleMode = (ev) => {
      if (disposed) return;
      const reason = ev?.detail?.reason;
      if (reason === 'code-covered') {
        if (extAnim.gcTeardownActive || doc.querySelector?.('.ag-gc-teardown-overlay')) {
          extAnim.gcTeardownActive = true;
          extAnim.gcTeardownCovered = true;
          clearGcTeardownTimer();
          try { whaleInst?.setSubmerged?.(true); } catch {}
        }
      } else if (reason === 'finish') {
        syncExternalAnimations();
      }
    };

    const onGcIntroReveal = () => {
      if (disposed) return;
      if (extAnim.crabIntroActive && whaleInst && !whaleInst.isSubmerged?.()) {
        try { whaleInst.setSubmerged?.(true); } catch {}
      }
    };

    function getThemeProvider() {
      if (cachedThemeProvider && typeof cachedThemeProvider.pushUpdate === 'function') {
        return cachedThemeProvider;
      }
      cachedThemeProvider = findThemeModeProvider(doc);
      return cachedThemeProvider;
    }

    function getNativeTheme() {
      if (typeof envOverrides?.getNativeTheme === 'function') {
        return envOverrides.getNativeTheme() === 'light' ? 'light' : 'dark';
      }
      const prov = getThemeProvider();
      if (prov && typeof prov.getState === 'function') {
        try {
          const st = prov.getState();
          if (st === THEME_PREF.LIGHT) return 'light';
          if (st === THEME_PREF.DARK) return 'dark';
        } catch {}
      }
      return detectNativeThemeFromDom(win, doc, hostHints.hostThemeHint);
    }

    let currentTheme = getNativeTheme();

    function getViewMode(extOverride) {
      const ext = extOverride || getExt();
      if (ext.coexistCs && styleLayerMode === 'studio') return 'studio';
      return getNativeTheme();
    }

    function applyNativeTheme(targetTheme) {
      const normalized = targetTheme === 'light' ? 'light' : 'dark';
      currentTheme = normalized;
      let applied = false;
      if (typeof envOverrides?.setNativeTheme === 'function') {
        try { envOverrides.setNativeTheme(normalized); applied = true; } catch {}
      }
      if (!applied) {
        const prov = getThemeProvider();
        if (prov && typeof prov.pushUpdate === 'function') {
          try {
            prov.pushUpdate(normalized === 'light' ? THEME_PREF.LIGHT : THEME_PREF.DARK);
            applied = true;
          } catch {}
        }
      }
      if (!applied) {
        try {
          const b = doc.body;
          if (b && b.classList) {
            if (normalized === 'light') {
              b.classList.remove('dark', 'dark-theme', 'theme-dark');
              b.classList.add('light', 'light-theme', 'theme-light');
            } else {
              b.classList.remove('light', 'light-theme', 'theme-light');
              b.classList.add('dark', 'dark-theme', 'theme-dark');
            }
          } else if (b) {
            b.className = normalized === 'light'
              ? 'theme-standalone light light-theme theme-light'
              : 'theme-standalone dark dark-theme theme-dark';
          }
          if (doc.documentElement?.style) {
            doc.documentElement.style.colorScheme = normalized;
          }
        } catch {}
      }
      updateThemeDockUI();
      updatePopoverUI();
      return true;
    }

    function clearDeferredIntro() {
      if (deferredIntroTimer) { clearTimeout(deferredIntroTimer); deferredIntroTimer = 0; }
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
        if (cls && (cls.includes('ag-wc-') || cls.includes('ag-cs-crab'))) return true;
        cur = cur.parentNode;
      }
      return false;
    }

    function ensureDomObserver() {
      if (disposed || typeof win.MutationObserver !== 'function') return;
      if (!domObserver && doc.body) {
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
      if (!extAnimObserver && doc.body && doc.documentElement) {
        try {
          extAnimObserver = new win.MutationObserver(() => {
            if (disposed) return;
            syncExternalAnimations();
          });
          extAnimObserver.observe(doc.body, { childList: true });
          extAnimObserver.observe(doc.documentElement, {
            attributes: true,
            attributeFilter: ['data-ag-gc-intro-gate', 'data-ag-gc-intro-crab-hidden', 'data-ag-gc-style-mode'],
          });
        } catch {}
      }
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
      const ext = getExt();
      const viewMode = getViewMode(ext);
      const busy = Boolean((activeIntro && activeIntro.active) || (activeTeardown && activeTeardown.active));
      for (const key of ['showWhale', 'showCat', 'enableDrag', 'enableIntro', 'enableThemeSwitch']) {
        const sw = popoverEl.querySelector(`[data-key="${key}"]`);
        if (sw) sw.setAttribute('aria-checked', settings[key] ? 'true' : 'false');
      }
      const modeBtns = popoverEl.querySelectorAll('[data-mode]');
      modeBtns.forEach((btn) => {
        const m = btn.getAttribute('data-mode');
        btn.setAttribute('aria-pressed', m === viewMode ? 'true' : 'false');
        btn.disabled = busy || (m === 'studio' && !ext.coexistCs);
      });
      const wakeBtns = popoverEl.querySelectorAll('[data-wake]');
      wakeBtns.forEach((btn) => { btn.disabled = !settings.showCat || ext.catSuppressed; });
      const whaleBtn = popoverEl.querySelector('[data-action="whale-slap"]');
      if (whaleBtn) whaleBtn.disabled = !settings.showWhale;
      const replayBtn = popoverEl.querySelector('[data-action="replay"]');
      if (replayBtn) replayBtn.disabled = busy;
    }

    function openSettings(clientX, clientY) {
      if (disposed || !doc.body) return;
      closeSettings();
      ensureUiStyles(doc);
      currentTheme = getNativeTheme();
      const ext = getExt();
      const viewMode = getViewMode(ext);

      const pop = doc.createElement('div');
      pop.className = POPOVER_CLASS;
      pop.setAttribute('data-ag-no-i18n', '');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Whale & Cat Companion Settings');
      if (detectVisualDarkTheme(win, doc, viewMode, currentTheme)) pop.setAttribute('data-dark', '1');

      const rows = [
        { key: 'showWhale', name: '显示 DeepSeek 方块小鲸鱼', desc: '在输入框水平面游泳、拍尾喷水' },
        { key: 'showCat', name: '显示 Gemini 紫色猫猫', desc: ext.catSuppressed ? '已检测到旧版猫猫插件，共存自动隐藏' : '像素异瞳猫猫（含入场探头与拆家动画）' },
        { key: 'enableDrag', name: '允许自由拖动宠物', desc: ext.hasExternalCrab ? '小鲸鱼（水花游回）、猫猫（蹦跳）、小螃蟹（趴低疾冲）' : '小鲸鱼（水花游回）与猫猫（蹦蹦跳跳）' },
        { key: 'enableIntro', name: '开启启动入场动画', desc: ext.coexistCs ? '含小螃蟹六幕敲屏入场、鲸鱼海洋代码与猫猫拆家动画' : '小鲸鱼跃水潜影 → 破水蓝白海洋代码倒放滴落' },
        { key: 'enableThemeSwitch', name: '开启右下角模式切换条', desc: ext.hasExternalDock ? '检测到旧版滑块，共存自动隐藏（关闭旧猫猫插件即可启用）' : (ext.coexistCs ? '三段切换：🐱原生黑 ｜ 🦀Claude Studio ｜ 🐳原生白' : '二段切换：🐱原生黑 ↔ 🐳原生白') },
      ];

      const modeChoices = ext.coexistCs
        ? [
            { mode: 'dark', label: '🐱 原生黑' },
            { mode: 'studio', label: '🦀 CS美化' },
            { mode: 'light', label: '🐳 原生白' },
          ]
        : [
            { mode: 'dark', label: '🐱 原生黑' },
            { mode: 'light', label: '🐳 原生白' },
          ];

      pop.innerHTML =
        `<div class="${POPOVER_CLASS}-hd">` +
          `<div class="${POPOVER_CLASS}-title"><span>🐳 Whale &amp; Cat</span><span class="${POPOVER_CLASS}-ver">v${VERSION}</span></div>` +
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
        `<div class="${POPOVER_CLASS}-modes">` +
          modeChoices.map((m) => (
            `<button type="button" class="${POPOVER_CLASS}-mbtn" data-mode="${m.mode}" aria-pressed="${m.mode === viewMode ? 'true' : 'false'}">${m.label}</button>`
          )).join('') +
        `</div>` +
        `<div class="${POPOVER_CLASS}-acts">` +
          `<button type="button" class="${POPOVER_CLASS}-btn" data-action="replay">▶ 重播入场</button>` +
          `<button type="button" class="${POPOVER_CLASS}-btn" data-action="whale-slap"${settings.showWhale ? '' : ' disabled'}>💦 拍尾巴</button>` +
          `<button type="button" class="${POPOVER_CLASS}-btn" data-wake="sleeping"${settings.showCat && !ext.catSuppressed ? '' : ' disabled'}>🐾 伸懒腰</button>` +
          `<button type="button" class="${POPOVER_CLASS}-btn" data-wake="laptop"${settings.showCat && !ext.catSuppressed ? '' : ' disabled'}>⚡ 炸毛</button>` +
        `</div>` +
        `<div class="${POPOVER_CLASS}-foot">右键小鲸鱼/猫猫${ext.hasExternalCrab ? '/小螃蟹' : ''} · 或按 Alt+Shift+W</div>`;

      pop.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const target = ev.target;
        if (!target || typeof target.closest !== 'function') return;
        if (target.closest(`.${POPOVER_CLASS}-close`)) { closeSettings(); return; }
        const row = target.closest('[data-row-key]');
        if (row) {
          const key = row.getAttribute('data-row-key');
          if (key in settings) setSetting(key, !settings[key]);
          return;
        }
        const modeBtn = target.closest('[data-mode]');
        if (modeBtn && !modeBtn.disabled) {
          const nextMode = modeBtn.getAttribute('data-mode');
          closeSettings();
          setViewMode(nextMode, { animate: true });
          return;
        }
        const replayBtn = target.closest('[data-action="replay"]');
        if (replayBtn && !replayBtn.disabled) {
          closeSettings();
          replayIntro();
          return;
        }
        const slapBtn = target.closest('[data-action="whale-slap"]');
        if (slapBtn && !slapBtn.disabled) {
          closeSettings();
          triggerWhaleSlap();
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
      const pw = 316;
      const ph = pop.offsetHeight || 320;
      const desiredX = typeof clientX === 'number' ? clientX - pw * 0.5 : vw - pw - 24;
      const desiredY = typeof clientY === 'number' ? clientY - ph - 14 : vh - ph - 96;
      const left = Math.max(12, Math.min(vw - pw - 12, Math.round(desiredX)));
      const top = Math.max(12, Math.min(vh - ph - 12, Math.round(desiredY)));
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
    }

    function ensureAnchorPositioned(anchorInfo) {
      if (!anchorInfo || !anchorInfo.el || !anchorInfo.isFallback) return;
      const anchor = anchorInfo.el;
      if (typeof win.getComputedStyle === 'function') {
        try {
          if (win.getComputedStyle(anchor).position === 'static') {
            anchor.style.position = 'relative';
            anchor.setAttribute('data-ag-wc-positioned', '1');
          }
        } catch {}
      }
    }

    function syncClawdHook(ext) {
      if (disposed || !catMod || typeof catMod.attachClawdFreeDrag !== 'function') return;
      // Avoid double-hooking if legacy agy-gemini-companion already hooked Clawd
      if (ext.hasLegacyGcHost && win.__agGeminiCompanion?.getState?.()?.clawdHooked) {
        if (clawdHook) { try { clawdHook.destroy(); } catch {} clawdHook = null; }
        return;
      }
      const crabEl = doc.querySelector('.ag-cs-crab');
      const hitEl = crabEl ? crabEl.querySelector('.ag-cs-crab-hit') || crabEl : null;

      if (!crabEl || !hitEl) {
        if (clawdHook) { try { clawdHook.destroy(); } catch {} clawdHook = null; }
        return;
      }

      if (clawdHook && clawdHook.crabEl === crabEl && clawdHook.hitEl === hitEl) {
        if (!settings.enableDrag) clawdHook.clearPress();
        return;
      }

      if (clawdHook) { try { clawdHook.destroy(); } catch {} clawdHook = null; }
      clawdHook = catMod.attachClawdFreeDrag({
        win,
        doc,
        crabEl,
        hitEl,
        isDragEnabled: () => settings.enableDrag,
        onContextMenu: (x, y) => openSettings(x, y),
      });
    }

    function syncPets() {
      const ext = getExt();
      const anchorInfo = findPetAnchor(doc);
      const anchor = anchorInfo?.el || null;
      if (anchorInfo) ensureAnchorPositioned(anchorInfo);

      // 1) Gemini Cat: mounts standalone AND alongside Claude Studio Clawd; suppressed only if legacy agy-gemini-companion mounts its own Cat!
      const shouldMountOwnCat = Boolean(settings.showCat && !ext.catSuppressed);
      if (catMod && typeof catMod.createGeminiCatInstance === 'function') {
        if (!shouldMountOwnCat) {
          if (catInst) { try { catInst.destroy(); } catch {} catInst = null; catMountEl = null; }
        } else if (anchor) {
          if (catInst && catMountEl === anchor && catInst.root?.parentNode === anchor) {
            catInst.syncOptions({
              dragEnabled: settings.enableDrag,
              solo: !settings.showWhale && !ext.hasExternalCrab,
              coexistCs: ext.coexistCs,
              hasClawd: ext.hasExternalCrab,
            });
          } else {
            if (catInst) { try { catInst.destroy(); } catch {} catInst = null; catMountEl = null; }
            catInst = catMod.createGeminiCatInstance({
              window: win, document: doc,
              isDragEnabled: () => settings.enableDrag,
              onContextMenu: (x, y) => openSettings(x, y),
            });
            if (catInst && catInst.root) {
              anchor.appendChild(catInst.root);
              catMountEl = anchor;
              catInst.syncOptions({
                dragEnabled: settings.enableDrag,
                solo: !settings.showWhale && !ext.hasExternalCrab,
                coexistCs: ext.coexistCs,
                hasClawd: ext.hasExternalCrab,
              });
            }
          }
        }
      }

      // 2) DeepSeek Whale: standalone on right; with Claude Studio / Cat -> cleanly left of Cat & Crab!
      if (whaleMod && typeof whaleMod.createDeepSeekWhaleInstance === 'function') {
        if (!settings.showWhale) {
          if (whaleInst) { try { whaleInst.destroy(); } catch {} whaleInst = null; whaleMountEl = null; }
        } else if (anchor) {
          const coexistForWhale = Boolean(ext.coexistCs || ext.hasExternalCat);
          const hasAnyCat = Boolean(shouldMountOwnCat || ext.hasExternalCat);
          if (whaleInst && whaleMountEl === anchor && whaleInst.root?.parentNode === anchor) {
            whaleInst.syncOptions({
              dragEnabled: settings.enableDrag,
              coexistCs: coexistForWhale,
              hasClawd: ext.hasExternalCrab,
              hasCat: hasAnyCat,
            });
          } else {
            if (whaleInst) { try { whaleInst.destroy(); } catch {} whaleInst = null; whaleMountEl = null; }
            whaleInst = whaleMod.createDeepSeekWhaleInstance({
              window: win, document: doc, catMod,
              isDragEnabled: () => settings.enableDrag,
              onContextMenu: (x, y) => openSettings(x, y),
            });
            if (whaleInst && whaleInst.root) {
              anchor.appendChild(whaleInst.root);
              whaleMountEl = anchor;
              whaleInst.syncOptions({
                dragEnabled: settings.enableDrag,
                coexistCs: coexistForWhale,
                hasClawd: ext.hasExternalCrab,
                hasCat: hasAnyCat,
              });
              if (
                extAnim.gcTeardownCovered ||
                (extAnim.crabIntroActive && doc.documentElement?.getAttribute?.('data-ag-gc-intro-gate') === 'white-covered') ||
                (activeIntro && activeIntro.active && activeIntroKind === 'crab' && doc.documentElement?.getAttribute?.(INTRO_GATE_ATTR) === 'white-covered')
              ) {
                try { whaleInst.setSubmerged?.(true); } catch {}
              }
            }
          }
        }
      }

      // 3) Free-drag hook for Claude Studio's Clawd Crab (.ag-cs-crab)
      syncClawdHook(ext);
    }

    function getDockModes(ext) {
      return ext.coexistCs ? ['dark', 'studio', 'light'] : ['dark', 'light'];
    }

    function updateThemeDockUI() {
      if (!themeDockEl) return;
      const ext = getExt();
      currentTheme = getNativeTheme();
      const viewMode = getViewMode(ext);
      const stops = ext.coexistCs ? '3' : '2';
      const busy = Boolean((activeIntro && activeIntro.active) || (activeTeardown && activeTeardown.active));
      const isDarkVisual = detectVisualDarkTheme(win, doc, viewMode, currentTheme);

      setAttrIfChanged(themeDockEl, 'data-mode', viewMode);
      setAttrIfChanged(themeDockEl, 'data-theme', currentTheme);
      setAttrIfChanged(themeDockEl, 'data-stops', stops);
      if (!isDarkVisual) setAttrIfChanged(themeDockEl, 'data-light', '1');
      else removeAttrIfPresent(themeDockEl, 'data-light');

      const track = themeDockEl.querySelector(`.${THEME_DOCK_CLASS}-track`);
      if (track) {
        setAttrIfChanged(track, 'data-stops', stops);
        setAttrIfChanged(track, 'data-mode', viewMode);
        setAttrIfChanged(track, 'data-busy', busy ? '1' : '0');
        setAttrIfChanged(
          track,
          'title',
          ext.coexistCs
            ? '左：🐱 AGY原生黑 ｜ 中：🦀 Claude Studio ｜ 右：🐳 AGY原生白（支持点击或滑动）'
            : '左：🐱 AGY原生黑 ｜ 右：🐳 AGY原生白（支持点击或滑动）'
        );
      }

      const slots = themeDockEl.querySelectorAll(`.${THEME_DOCK_CLASS}-slot`);
      slots.forEach((slot) => {
        const m = slot.getAttribute('data-mode');
        const hidden = m === 'studio' && !ext.coexistCs;
        setAttrIfChanged(slot, 'data-hidden', hidden ? '1' : '0');
        setAttrIfChanged(slot, 'aria-pressed', m === viewMode ? 'true' : 'false');
        if (slot.disabled !== busy) slot.disabled = busy;
      });
    }

    function unmountThemeDock() {
      if (!themeDockEl) return;
      try { themeDockEl.remove(); } catch {}
      themeDockEl = null;
    }

    function syncThemeDock() {
      if (disposed || !doc.body) return;
      const ext = getExt();
      // Guarantee ONLY ONE switcher bar ever appears even if legacy agy-gemini-companion is still enabled.
      if (!settings.enableThemeSwitch || ext.hasExternalDock) {
        unmountThemeDock();
        return;
      }
      if (!themeDockEl || !themeDockEl.parentNode) {
        try { doc.querySelectorAll('.' + THEME_DOCK_CLASS).forEach((n) => n.remove()); } catch {}
        ensureUiStyles(doc);
        const dock = doc.createElement('div');
        dock.className = THEME_DOCK_CLASS;
        dock.setAttribute('data-ag-no-i18n', '');
        dock.setAttribute('data-mode', getViewMode(ext));

        const hint = doc.createElement('div');
        hint.className = `${THEME_DOCK_CLASS}-hint`;
        hint.setAttribute('aria-hidden', 'true');

        const shell = doc.createElement('div');
        shell.className = `${THEME_DOCK_CLASS}-shell`;

        const track = doc.createElement('div');
        track.className = `${THEME_DOCK_CLASS}-track`;
        track.setAttribute('role', 'group');
        track.setAttribute('aria-label', '切换界面模式：原生深色、Claude Studio 美化与原生浅色');

        const thumb = doc.createElement('span');
        thumb.className = `${THEME_DOCK_CLASS}-thumb`;
        thumb.setAttribute('aria-hidden', 'true');
        track.appendChild(thumb);

        const slotDefs = [
          { mode: 'dark', label: 'AGY 原生深色（猫猫）', svg: MINI_CAT_SVG },
          { mode: 'studio', label: 'Claude Studio 美化包（小螃蟹）', svg: MINI_CRAB_SVG },
          { mode: 'light', label: 'AGY 原生浅色（小鲸鱼）', svg: MINI_WHALE_SVG },
        ];
        for (const def of slotDefs) {
          const btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = `${THEME_DOCK_CLASS}-slot`;
          btn.setAttribute('data-mode', def.mode);
          btn.setAttribute('aria-label', def.label);
          btn.setAttribute('title', def.label);
          btn.innerHTML = def.svg;
          track.appendChild(btn);
        }

        shell.appendChild(track);
        dock.appendChild(hint);
        dock.appendChild(shell);

        // Support BOTH direct stop click AND horizontal drag-slide across 2 or 3 stops!
        let dragStartX = 0;
        let dragMoved = false;
        track.addEventListener('pointerdown', (ev) => {
          if (track.getAttribute('data-busy') === '1') return;
          dragStartX = typeof ev.clientX === 'number' ? ev.clientX : 0;
          dragMoved = false;
        });
        track.addEventListener('pointermove', (ev) => {
          if (track.getAttribute('data-busy') === '1' || !dragStartX || typeof ev.clientX !== 'number') return;
          const dx = ev.clientX - dragStartX;
          if (Math.abs(dx) >= 14) {
            dragMoved = true;
            const curExt = getExt();
            const modes = getDockModes(curExt);
            const rect = typeof track.getBoundingClientRect === 'function' ? track.getBoundingClientRect() : null;
            let targetMode = null;
            if (rect && rect.width > 10) {
              const ratio = Math.max(0, Math.min(0.9999, (ev.clientX - rect.left) / rect.width));
              targetMode = modes[Math.floor(ratio * modes.length)];
            } else {
              const curIdx = Math.max(0, modes.indexOf(getViewMode(curExt)));
              const nextIdx = dx < 0 ? Math.max(0, curIdx - 1) : Math.min(modes.length - 1, curIdx + 1);
              targetMode = modes[nextIdx];
            }
            dragStartX = 0;
            if (targetMode && targetMode !== getViewMode(curExt)) {
              setViewMode(targetMode, { animate: true });
            }
          }
        });
        track.addEventListener('pointerup', () => { dragStartX = 0; });
        track.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (track.getAttribute('data-busy') === '1') return;
          if (dragMoved) { dragMoved = false; return; }
          const curExt = getExt();
          const curMode = getViewMode(curExt);
          const slot = ev.target && typeof ev.target.closest === 'function'
            ? ev.target.closest(`.${THEME_DOCK_CLASS}-slot`)
            : null;
          const clickedMode = slot ? slot.getAttribute('data-mode') : null;
          if (!curExt.coexistCs) {
            // 2-stop mode: clicking either slot switches cleanly (clicking active slot toggles for quick 1-click ergonomics!)
            if (clickedMode && clickedMode !== curMode) setViewMode(clickedMode, { animate: true });
            else setViewMode(curMode === 'dark' ? 'light' : 'dark', { animate: true });
            return;
          }
          if (clickedMode && clickedMode !== curMode) {
            setViewMode(clickedMode, { animate: true });
          }
        });

        doc.body.appendChild(dock);
        themeDockEl = dock;
      }
      updateThemeDockUI();
    }

    function syncAll() {
      if (disposed) return;
      ensureUiStyles(doc);
      currentTheme = getNativeTheme();
      syncPets();
      syncThemeDock();
      const running = detectAgentRunning(win, doc);
      if (catInst) catInst.updateActiveInfo({ isRunning: running });
      if (whaleInst) whaleInst.updateActiveInfo({ isRunning: running });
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
      if (typeof next.claudeStudioInstalled === 'boolean') hostHints.claudeStudioInstalled = next.claudeStudioInstalled;
      if (next.hostThemeHint === 'light' || next.hostThemeHint === 'dark' || next.hostThemeHint === '') {
        hostHints.hostThemeHint = next.hostThemeHint;
      }
      settings = sanitizeSettings(next, settings);
      try { win.localStorage?.setItem?.(STORAGE_KEY, JSON.stringify(settings)); } catch {}
      syncAll();
      return { ...settings };
    }

    function triggerCatWake(fromMood) {
      const ext = getExt();
      if (!settings.showCat || ext.catSuppressed) return false;
      syncPets();
      if (!catInst || typeof catInst.triggerWake !== 'function') return false;
      return Boolean(catInst.triggerWake(fromMood === 'laptop' ? 'laptop' : 'sleeping'));
    }

    function triggerWhaleSlap() {
      if (!settings.showWhale) return false;
      syncPets();
      if (!whaleInst || typeof whaleInst.triggerTailSlap !== 'function') return false;
      return Boolean(whaleInst.triggerTailSlap());
    }

    function cancelActiveTransitions() {
      if (activeIntro && activeIntro.active) {
        try { activeIntro.cancel(); } catch {}
        activeIntro = null;
        activeIntroKind = null;
      }
      if (activeTeardown && activeTeardown.active) {
        try { activeTeardown.cancel(); } catch {}
        activeTeardown = null;
      }
    }

    // Clawd Crab 6-act knock/white-code transition -> switches to / reveals Claude Studio beautifier!
    function runCrabIntro({ force = false, fromSwitch = false } = {}) {
      if (disposed) return false;
      const ext = getExt();
      const activeCrabMod = crabIntroMod || ext.crabIntroMod;
      if (!activeCrabMod || typeof activeCrabMod.playIntroTransition !== 'function') {
        releaseIntroGate('no-crab-intro-module');
        applyStyleLayer('studio', 'fallback');
        return false;
      }
      if (!force && (!settings.enableIntro || win.__agWcIntroPlayed)) {
        if (!activeIntro || !activeIntro.active) releaseIntroGate(settings.enableIntro ? 'already-played' : 'disabled');
        return false;
      }
      if (typeof activeCrabMod.canRunTransition === 'function' && !activeCrabMod.canRunTransition(win, doc)) {
        releaseIntroGate('cannot-run');
        applyStyleLayer('studio', 'fallback');
        return false;
      }
      if (!force && doc.hidden) {
        releaseIntroGate('hidden');
        return false;
      }

      cancelActiveTransitions();

      win.__agWcIntroPlayed = true;
      win.__agWcIntroWhiteCovered = false;
      const rootEl = doc.documentElement;
      clearEarlyGateObserver();

      let sawCsStyle = earlySawCsStyle || rootEl.getAttribute('data-ag-cs-style') === '1' || styleLayerMode === 'native' || ext.coexistCs;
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
        win.__agWcIntroWhiteCovered = true;
        styleLayerMode = 'studio';
        clearNativeStyleObserver();
        try { rootEl.removeAttribute(INTRO_GATE_ATTR); } catch {}
        try { rootEl.removeAttribute(STYLE_MODE_ATTR); } catch {}
        if (sawCsStyle) {
          try { rootEl.setAttribute('data-ag-cs-style', '1'); } catch {}
        }
        if (whaleInst && !whaleInst.isSubmerged?.()) {
          try { whaleInst.setSubmerged?.(true); } catch {}
        }
        dispatchCompanionEvent(STYLE_MODE_EVENT, { mode: 'studio', reason });
        if (sawCsStyle || win.__agClaudeStudio) {
          try { win.__agClaudeStudio?.refreshConfig?.(); } catch {}
        }
        dispatchCompanionEvent(INTRO_REVEAL_EVENT, { whiteCovered: true, reason });
        updateThemeDockUI();
        updatePopoverUI();
      }

      try { rootEl.setAttribute(INTRO_GATE_ATTR, 'waiting'); } catch {}
      if (sawCsStyle) {
        try { rootEl.removeAttribute('data-ag-cs-style'); } catch {}
      }
      dispatchCompanionEvent(INTRO_GATE_EVENT, { waiting: true, replay: Boolean(force) });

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

      // Synchronize Whale knock-tumble reaction with Clawd's knocks!
      let whaleTumbled = false;
      if (whaleInst) {
        whaleTumbled = true;
        try {
          whaleInst.triggerKnockTumble?.({
            preDashSec: fromSwitch ? 0.62 : 0,
            knock1Sec: 0.56,
            knock2Sec: 0.90,
          });
        } catch {}
      }

      rootEl.setAttribute('data-ag-wc-intro-active', '1');
      activeIntroKind = 'crab';
      activeIntro = activeCrabMod.playIntroTransition({
        window: win,
        document: doc,
        catMod,
        showCat: Boolean(settings.showCat || ext.hasExternalCat),
        fromSwitch: Boolean(fromSwitch),
        onRevealReady() {
          restoreCsStyle('white-covered');
          syncAll();
        },
        onFinish() {
          restoreCsStyle('finish');
          activeIntro = null;
          activeIntroKind = null;
          try { rootEl.removeAttribute('data-ag-wc-intro-active'); } catch {}
          try { rootEl.removeAttribute(INTRO_GATE_ATTR); } catch {}
          if (whaleTumbled || whaleInst?.isSubmerged?.()) {
            try { whaleInst?.triggerWaterEmerge?.(); } catch {}
          }
          syncAll();
        },
      });
      if (!activeIntro) {
        activeIntroKind = null;
        restoreCsStyle('failed');
        try { rootEl.removeAttribute('data-ag-wc-intro-active'); } catch {}
        if (whaleTumbled) { try { whaleInst?.setSubmerged?.(false); } catch {} }
        return false;
      }
      updateThemeDockUI();
      updatePopoverUI();
      return true;
    }

    // Whale 5-act blue+white ocean-code transition -> switches to AGY Native Light (2) and hides Claude Studio layer!
    function runWhaleIntro({ force = false, fromSwitch = false, switchToLight = false } = {}) {
      if (disposed) return false;
      const ext = getExt();

      if (!introMod || typeof introMod.playWhaleIntroTransition !== 'function') {
        if (switchToLight) {
          if (ext.coexistCs) applyStyleLayer('native', 'fallback');
          applyNativeTheme('light');
        }
        return false;
      }
      if (!force && (!settings.enableIntro || win.__agWcIntroPlayed)) {
        return false;
      }
      if (typeof introMod.canRunTransition === 'function' && !introMod.canRunTransition(win, doc)) {
        if (switchToLight) {
          if (ext.coexistCs) applyStyleLayer('native', 'fallback');
          applyNativeTheme('light');
        }
        return false;
      }
      if (!force && doc.hidden) return false;

      cancelActiveTransitions();

      win.__agWcIntroPlayed = true;
      const rootEl = doc.documentElement;
      rootEl.setAttribute('data-ag-wc-intro-active', '1');
      let themeApplied = false;
      activeIntroKind = 'whale';

      function commitLightTheme() {
        if (!switchToLight || themeApplied) return;
        themeApplied = true;
        if (getExt().coexistCs || styleLayerMode === 'studio') {
          applyStyleLayer('native', 'whale-light');
        }
        applyNativeTheme('light');
      }

      activeIntro = introMod.playWhaleIntroTransition({
        window: win,
        document: doc,
        catMod,
        whaleMod,
        showCat: Boolean(settings.showCat || ext.hasExternalCat),
        showWhale: settings.showWhale,
        fromSwitch: Boolean(fromSwitch),
        onRevealReady() {
          commitLightTheme();
          syncAll();
        },
        onFinish() {
          commitLightTheme();
          activeIntro = null;
          activeIntroKind = null;
          try { rootEl.removeAttribute('data-ag-wc-intro-active'); } catch {}
          syncAll();
        },
      });
      if (!activeIntro) {
        activeIntroKind = null;
        commitLightTheme();
        try { rootEl.removeAttribute('data-ag-wc-intro-active'); } catch {}
        return false;
      }
      updateThemeDockUI();
      updatePopoverUI();
      return true;
    }

    // Cat 5-act purple-code teardown transition -> switches to AGY Native Dark (3) and hides Claude Studio layer!
    function runCatTeardown({ switchToDark = true } = {}) {
      if (disposed) return false;
      cancelActiveTransitions();

      const ext = getExt();
      function commitDarkTheme(reason = 'code-covered') {
        if (!switchToDark) return;
        if (getExt().coexistCs || styleLayerMode === 'studio') {
          applyStyleLayer('native', reason);
        }
        applyNativeTheme('dark');
      }

      if (!teardownMod || typeof teardownMod.playCatTeardownTransition !== 'function') {
        commitDarkTheme('fallback');
        return true;
      }
      if (typeof teardownMod.canRunTeardown === 'function' && !teardownMod.canRunTeardown(win, doc)) {
        commitDarkTheme('fallback');
        return true;
      }

      let themeApplied = false;
      activeTeardown = teardownMod.playCatTeardownTransition({
        window: win,
        document: doc,
        catMod,
        showCat: Boolean(settings.showCat || ext.hasExternalCat),
        onThemeSwitchReady() {
          if (!themeApplied) {
            themeApplied = true;
            commitDarkTheme('code-covered');
          }
          syncAll();
        },
        onFinish(info) {
          if (!themeApplied) {
            themeApplied = true;
            commitDarkTheme('finish');
          }
          activeTeardown = null;
          syncAll();
          if (info && info.whaleWasHidden) {
            try { whaleInst?.triggerWaterEmerge?.(); } catch {}
          }
        },
      });
      updateThemeDockUI();
      updatePopoverUI();
      return Boolean(activeTeardown);
    }

    // Unified 2/3-mode switcher:
    //   'dark'   -> Cat 5-act teardown -> AGY Native Dark (and hide CS if present)
    //   'studio' -> Clawd 6-act intro  -> Claude Studio beautifier (only when CS is present)
    //   'light'  -> Whale 5-act ocean  -> AGY Native Light (and hide CS if present)
    function setViewMode(nextMode, { animate = true } = {}) {
      if (disposed) return false;
      const ext = getExt();
      let target = nextMode === 'light' ? 'light' : nextMode === 'studio' ? 'studio' : 'dark';
      if (target === 'studio' && !ext.coexistCs) {
        return false;
      }
      const curMode = getViewMode(ext);
      if (target === curMode && !(activeIntro && activeIntro.active) && !(activeTeardown && activeTeardown.active)) {
        return true;
      }
      if (!animate) {
        if (target === 'studio') {
          applyStyleLayer('studio', 'immediate');
        } else {
          if (ext.coexistCs) applyStyleLayer('native', 'immediate');
          applyNativeTheme(target);
        }
        syncAll();
        return true;
      }
      if (target === 'studio') {
        const started = runCrabIntro({ force: true, fromSwitch: true });
        if (!started) applyStyleLayer('studio', 'fallback');
        return true;
      }
      if (target === 'light') {
        const started = runWhaleIntro({ force: true, fromSwitch: true, switchToLight: true });
        if (!started) {
          if (ext.coexistCs) applyStyleLayer('native', 'fallback');
          applyNativeTheme('light');
        }
        return true;
      }
      return runCatTeardown({ switchToDark: true });
    }

    function setNativeTheme(nextTheme, opts) {
      return setViewMode(nextTheme === 'light' ? 'light' : 'dark', opts);
    }

    function toggleNativeTheme(opts) {
      const nowTheme = getNativeTheme();
      return setViewMode(nowTheme === 'dark' ? 'light' : 'dark', opts);
    }

    function replayIntro(kind = 'auto') {
      const ext = getExt();
      const mode = getViewMode(ext);
      const wantCrab = kind === 'crab' || (kind === 'auto' && ext.coexistCs && mode === 'studio');
      if (wantCrab && ext.coexistCs) {
        return runCrabIntro({ force: true, fromSwitch: true });
      }
      const wantCat = kind === 'cat' || (kind === 'auto' && mode === 'dark');
      if (wantCat) {
        return runCatTeardown({ switchToDark: false });
      }
      return runWhaleIntro({ force: true, fromSwitch: true, switchToLight: false });
    }

    const onGlobalPointerDown = (ev) => {
      if (!popoverEl) return;
      if (ev.target && popoverEl.contains(ev.target)) return;
      closeSettings();
    };

    const onGlobalKeyDown = (ev) => {
      if (!ev) return;
      if (ev.key === 'Escape' && popoverEl) { closeSettings(); return; }
      const k = String(ev.key || '').toLowerCase();
      if (ev.altKey && ev.shiftKey && (k === 'w' || (k === 'g' && !win.__agGeminiCompanion))) {
        ev.preventDefault();
        if (popoverEl) closeSettings();
        else openSettings();
      }
    };

    try { doc.addEventListener('pointerdown', onGlobalPointerDown, true); } catch {}
    try { doc.addEventListener('keydown', onGlobalKeyDown, true); } catch {}
    try { win.addEventListener('ag-gc-style-mode', onGcStyleMode); } catch {}
    try { win.addEventListener('ag-gc-intro-reveal', onGcIntroReveal); } catch {}

    ensureDomObserver();

    if (styleLayerMode === 'native') {
      ensureNativeStyleObserver();
    }

    pollTimer = setInterval(() => {
      if (disposed || doc.hidden) return;
      ensureDomObserver();
      syncExternalAnimations();
      syncAll();
    }, 1000);

    syncAll();
    syncExternalAnimations();

    // Startup intro:
    // - If legacy agy-gemini-companion is running Crab intro, yield to it cleanly.
    // - If Claude Studio is installed/present: always play Clawd Crab 6-act intro and enter Claude Studio!
    // - If Claude Studio is NOT present: play animation matching current default native theme
    //   (Light -> Whale 5-act ocean-code intro, Dark -> Cat 5-act teardown/reveal animation)!
    if (settings.enableIntro && !win.__agWcIntroPlayed) {
      const initialExt = getExt();
      const startStandaloneStartupIntro = () => {
        if (disposed || win.__agWcIntroPlayed) return;
        const themeNow = getNativeTheme();
        if (themeNow === 'dark') {
          win.__agWcIntroPlayed = true;
          runCatTeardown({ switchToDark: false });
        } else {
          runWhaleIntro({ force: false, fromSwitch: false, switchToLight: false });
        }
      };

      if (initialExt.hasExternalCrabIntro) {
        win.__agWcIntroPlayed = true;
        releaseIntroGate('delegated-legacy');
      } else if (initialExt.coexistCs) {
        // Fresh startup with Claude Studio -> always play Crab intro & enter Claude Studio
        styleLayerMode = 'studio';
        clearNativeStyleObserver();
        try { doc.documentElement.removeAttribute(STYLE_MODE_ATTR); } catch {}
        win.__agWcIntroWhiteCovered = false;
        try { doc.documentElement.setAttribute(INTRO_GATE_ATTR, 'waiting'); } catch {}
        if (doc.documentElement.getAttribute('data-ag-cs-style') === '1') {
          earlySawCsStyle = true;
          try { doc.documentElement.removeAttribute('data-ag-cs-style'); } catch {}
        }
        if (!doc.body && typeof win.MutationObserver === 'function') {
          try {
            earlyGateObserver = new win.MutationObserver(() => {
              if (!disposed && !win.__agWcIntroWhiteCovered && doc.documentElement.getAttribute('data-ag-cs-style') === '1') {
                earlySawCsStyle = true;
                doc.documentElement.removeAttribute('data-ag-cs-style');
              }
            });
            earlyGateObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-ag-cs-style'] });
          } catch {}
        }
        dispatchCompanionEvent(INTRO_GATE_EVENT, { waiting: true, replay: false });
        if (doc.body) {
          runCrabIntro({ force: false, fromSwitch: false });
        } else {
          const tryDeferredCrab = () => {
            if (disposed || win.__agWcIntroPlayed) { clearDeferredIntro(); return; }
            if (!doc.body) return;
            clearDeferredIntro();
            ensureDomObserver();
            syncAll();
            runCrabIntro({ force: false, fromSwitch: false });
          };
          deferredIntroHandler = tryDeferredCrab;
          try { doc.addEventListener('DOMContentLoaded', tryDeferredCrab); } catch {}
          try { doc.addEventListener('readystatechange', tryDeferredCrab); } catch {}
          deferredIntroTimer = setTimeout(() => {
            clearDeferredIntro();
            if (disposed || win.__agWcIntroPlayed) return;
            if (doc.body) runCrabIntro({ force: false, fromSwitch: false });
            else releaseIntroGate('body-timeout');
          }, 2500);
        }
      } else {
        releaseIntroGate('standalone-startup');
        if (doc.body) {
          startStandaloneStartupIntro();
        } else {
          const tryDeferredStandalone = () => {
            if (disposed || win.__agWcIntroPlayed) { clearDeferredIntro(); return; }
            if (!doc.body) return;
            clearDeferredIntro();
            ensureDomObserver();
            syncAll();
            startStandaloneStartupIntro();
          };
          deferredIntroHandler = tryDeferredStandalone;
          try { doc.addEventListener('DOMContentLoaded', tryDeferredStandalone); } catch {}
          try { doc.addEventListener('readystatechange', tryDeferredStandalone); } catch {}
          deferredIntroTimer = setTimeout(() => {
            clearDeferredIntro();
            if (!disposed && !win.__agWcIntroPlayed && doc.body) {
              startStandaloneStartupIntro();
            }
          }, 2500);
        }
      }
    } else {
      releaseIntroGate(win.__agWcIntroPlayed ? 'already-played' : 'disabled');
    }

    const api = {
      version: VERSION,
      codeHash,
      refreshConfig,
      setSetting,
      setViewMode,
      getViewMode: () => getViewMode(),
      setNativeTheme,
      toggleNativeTheme,
      replayIntro,
      triggerCatWake,
      triggerWhaleSlap,
      openSettings,
      closeSettings,
      getState() {
        const ext = getExt();
        return {
          version: VERSION,
          codeHash,
          settings: { ...settings },
          viewMode: getViewMode(ext),
          dockStops: ext.coexistCs ? 3 : 2,
          styleLayerMode,
          nativeTheme: getNativeTheme(),
          coexistClaudeStudio: ext.coexistCs,
          hasExternalCrab: ext.hasExternalCrab,
          hasExternalCat: ext.hasExternalCat,
          hasExternalDock: ext.hasExternalDock,
          hasExternalCrabIntro: ext.hasExternalCrabIntro,
          catSuppressed: ext.catSuppressed,
          themeDockSuppressed: ext.hasExternalDock,
          clawdHooked: Boolean(clawdHook),
          catMounted: Boolean(catInst && catInst.root && catInst.root.parentNode),
          catMood: catInst ? catInst.getMood() : null,
          whaleMounted: Boolean(whaleInst && whaleInst.root && whaleInst.root.parentNode),
          whaleMood: whaleInst ? whaleInst.getMood() : null,
          themeDockMounted: Boolean(themeDockEl && themeDockEl.parentNode),
          introActive: Boolean(activeIntro && activeIntro.active),
          activeIntroKind,
          teardownActive: Boolean(activeTeardown && activeTeardown.active),
          introPlayed: Boolean(win.__agWcIntroPlayed),
          whiteCovered: Boolean(win.__agWcIntroWhiteCovered),
        };
      },
      destroy() {
        if (disposed) return;
        disposed = true;
        clearDeferredIntro();
        if (syncTimer) { clearTimeout(syncTimer); syncTimer = 0; }
        if (pollTimer) { clearInterval(pollTimer); pollTimer = 0; }
        clearGcTeardownTimer();
        if (domObserver) { try { domObserver.disconnect(); } catch {} domObserver = null; }
        if (extAnimObserver) { try { extAnimObserver.disconnect(); } catch {} extAnimObserver = null; }
        try { win.removeEventListener('ag-gc-style-mode', onGcStyleMode); } catch {}
        try { win.removeEventListener('ag-gc-intro-reveal', onGcIntroReveal); } catch {}
        cancelActiveTransitions();
        clearEarlyGateObserver();
        clearNativeStyleObserver();
        unmountThemeDock();
        closeSettings();
        if (catInst) { try { catInst.destroy(); } catch {} catInst = null; }
        catMountEl = null;
        if (whaleInst) { try { whaleInst.destroy(); } catch {} whaleInst = null; }
        whaleMountEl = null;
        if (clawdHook) { try { clawdHook.destroy(); } catch {} clawdHook = null; }
        try { catMod?.destroyDustLayer?.(doc); } catch {}
        try { doc.removeEventListener('pointerdown', onGlobalPointerDown, true); } catch {}
        try { doc.removeEventListener('keydown', onGlobalKeyDown, true); } catch {}
        try { doc.documentElement.removeAttribute('data-ag-wc-intro-active'); } catch {}
        try { doc.documentElement.removeAttribute('data-ag-wc-intro-whale-hidden'); } catch {}
        try { doc.documentElement.removeAttribute('data-ag-wc-intro-cat-hidden'); } catch {}
        try { doc.documentElement.removeAttribute('data-ag-wc-intro-crab-hidden'); } catch {}
        if (doc.documentElement.getAttribute(STYLE_MODE_ATTR) === 'native') {
          try { doc.documentElement.removeAttribute(STYLE_MODE_ATTR); } catch {}
          const ext = getExt();
          if (hadCsStyleHost || ext.coexistCs) {
            try { doc.documentElement.setAttribute('data-ag-cs-style', '1'); } catch {}
          }
          dispatchCompanionEvent(STYLE_MODE_EVENT, { mode: 'studio', reason: 'destroy' });
          try { win.__agClaudeStudio?.refreshConfig?.(); } catch {}
        }
        releaseIntroGate('destroy');
      },
    };

    win.__agWhaleCatCompanion = api;
    return api;
  }

  return {
    VERSION,
    STORAGE_KEY,
    UI_STYLE_ID,
    POPOVER_CLASS,
    THEME_DOCK_CLASS,
    INTRO_GATE_ATTR,
    INTRO_REVEAL_EVENT,
    INTRO_GATE_EVENT,
    STYLE_MODE_ATTR,
    STYLE_MODE_EVENT,
    THEME_PREF,
    DEFAULT_SETTINGS,
    sanitizeSettings,
    detectNativeThemeFromDom,
    detectExternalCompanions,
    initWhaleCatCompanion,
  };
});
