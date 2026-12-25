import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

const cdp = require(path.join(ROOT, 'src', 'cdp.js'));
const catMod = require(path.join(ROOT, 'src', 'gemini-cat.js'));
const whaleMod = require(path.join(ROOT, 'src', 'deepseek-whale.js'));
const introMod = require(path.join(ROOT, 'src', 'whale-intro-transition.js'));
const crabIntroMod = require(path.join(ROOT, 'src', 'crab-intro-transition.js'));
const teardownMod = require(path.join(ROOT, 'src', 'cat-teardown-transition.js'));
const uiMod = require(path.join(ROOT, 'src', 'ui-runtime.js'));
const { handleMcpJsonRpcMessage } = require(path.join(ROOT, 'plugin', 'mcp-host.js'));

function createMockCtx(stats) {
  return {
    save() {},
    restore() {},
    scale() {},
    translate() {},
    rotate() {},
    setTransform() {},
    clearRect() {},
    fillRect() { if (stats) stats.fillRects += 1; },
    strokeRect() {},
    fillText(text) {
      if (stats && typeof text === 'string') {
        stats.texts.push(text);
      }
    },
    measureText(text) { return { width: String(text || '').length * 6.0 }; },
    drawImage() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    bezierCurveTo() {},
    quadraticCurveTo() {},
    arc() {},
    ellipse() {},
    rect() {},
    clip() {},
    fill() {},
    stroke() {},
    createRadialGradient() { return { addColorStop() {} }; },
    createLinearGradient() { return { addColorStop() {} }; },
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '12px monospace',
    textAlign: 'left',
    textBaseline: 'top',
  };
}

function matchesSingle(el, sel) {
  if (!sel) return false;
  let rest = sel.trim();
  if (rest.includes(' ')) {
    const parts = rest.split(/\s+/);
    const leaf = parts[parts.length - 1];
    if (!matchesSingle(el, leaf)) return false;
    let cur = el.parentNode;
    for (let i = parts.length - 2; i >= 0; i--) {
      while (cur && !matchesSingle(cur, parts[i])) cur = cur.parentNode;
      if (!cur) return false;
      cur = cur.parentNode;
    }
    return true;
  }
  const attrMatches = [];
  rest = rest.replace(/\[([^\]=]+)(?:="([^"]*)")?\]/g, (_, k, v) => {
    attrMatches.push([k.trim(), v]);
    return '';
  });
  let tag = '';
  let id = '';
  const classes = [];
  rest = rest.replace(/#([a-zA-Z0-9_-]+)/g, (_, m) => { id = m; return ''; });
  rest = rest.replace(/\.([a-zA-Z0-9_-]+)/g, (_, m) => { classes.push(m); return ''; });
  tag = rest.trim().toUpperCase();
  if (tag && el.tagName !== tag) return false;
  if (id && el.id !== id) return false;
  for (const c of classes) {
    if (!String(el.className || '').split(/\s+/).includes(c)) return false;
  }
  for (const [k, v] of attrMatches) {
    const actual = el.getAttribute(k);
    if (v === undefined) {
      if (actual === null) return false;
    } else if (actual !== v) {
      return false;
    }
  }
  return true;
}

function createMockElement(tagName, doc) {
  const attrs = new Map();
  const listeners = new Map();
  const children = [];
  const el = {
    tagName: String(tagName || 'div').toUpperCase(),
    className: '',
    id: '',
    textContent: '',
    _innerHTML: '',
    disabled: false,
    parentNode: null,
    get parentElement() { return this.parentNode; },
    get isConnected() {
      let cur = this;
      while (cur) {
        if (cur === doc.documentElement || cur === doc.body || cur === doc.head) return true;
        cur = cur.parentNode;
      }
      return false;
    },
    _listeners: listeners,
    children,
    style: { cssText: '', transform: '', position: '', left: '', top: '', opacity: '', colorScheme: '' },
    offsetWidth: 122,
    offsetHeight: 260,
    width: 122,
    height: 88,
    classList: {
      add(...cls) {
        const cur = new Set(String(el.className || '').split(/\s+/).filter(Boolean));
        for (const c of cls) cur.add(c);
        el.className = [...cur].join(' ');
      },
      remove(...cls) {
        const cur = new Set(String(el.className || '').split(/\s+/).filter(Boolean));
        for (const c of cls) cur.delete(c);
        el.className = [...cur].join(' ');
      },
      contains(c) {
        return String(el.className || '').split(/\s+/).includes(c);
      },
    },
    setAttribute(k, v) {
      const sv = String(v);
      attrs.set(k, sv);
      if (k === 'id') this.id = sv;
      if (k === 'class') this.className = sv;
    },
    getAttribute(k) {
      if (k === 'id' && this.id) return this.id;
      if (k === 'class' && this.className) return this.className;
      return attrs.has(k) ? attrs.get(k) : null;
    },
    hasAttribute(k) { return attrs.has(k); },
    removeAttribute(k) { attrs.delete(k); },
    appendChild(child) {
      if (child.parentNode && child.parentNode !== this) {
        const idx = child.parentNode.children.indexOf(child);
        if (idx >= 0) child.parentNode.children.splice(idx, 1);
      }
      child.parentNode = this;
      children.push(child);
      return child;
    },
    insertBefore(child, refNode) {
      if (child.parentNode && child.parentNode !== this) {
        const idx = child.parentNode.children.indexOf(child);
        if (idx >= 0) child.parentNode.children.splice(idx, 1);
      }
      child.parentNode = this;
      const refIdx = refNode ? children.indexOf(refNode) : -1;
      if (refIdx >= 0) children.splice(refIdx, 0, child);
      else children.push(child);
      return child;
    },
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.children.indexOf(this);
      if (idx >= 0) this.parentNode.children.splice(idx, 1);
      this.parentNode = null;
    },
    contains(target) {
      let cur = target;
      while (cur) { if (cur === this) return true; cur = cur.parentNode; }
      return false;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const arr = listeners.get(type);
      if (!arr) return;
      const idx = arr.indexOf(fn);
      if (idx >= 0) arr.splice(idx, 1);
    },
    dispatchEvent(ev) {
      let stopped = false;
      const e = { target: this, preventDefault() {}, stopPropagation() { stopped = true; }, ...ev };
      let cur = this;
      while (cur && !stopped) {
        for (const fn of [...(cur._listeners?.get(e.type) || [])]) fn(e);
        cur = cur.parentNode;
      }
    },
    getBoundingClientRect() {
      if (this.className.includes('ag-wc-deepseek-whale')) {
        return { left: 1050, top: 570, right: 1186, bottom: 658, width: 136, height: 88 };
      }
      if (this.className.includes('ag-wc-gemini-cat')) {
        return { left: 970, top: 570, right: 1092, bottom: 658, width: 122, height: 88 };
      }
      if (attrs.get('data-testid') === 'agent-input-box') {
        return { left: 260, top: 660, right: 1180, bottom: 770, width: 920, height: 110 };
      }
      return { left: 100, top: 100, right: 200, bottom: 160, width: 100, height: 60 };
    },
    getContext(kind) {
      if (this.tagName === 'CANVAS' && kind === '2d') return createMockCtx(doc._canvasStats);
      return null;
    },
    matches(sel) {
      for (const part of sel.split(',').map((s) => s.trim())) {
        if (matchesSingle(this, part)) return true;
      }
      return false;
    },
    closest(sel) {
      let cur = this;
      while (cur) {
        if (typeof cur.matches === 'function' && cur.matches(sel)) return cur;
        cur = cur.parentNode;
      }
      return null;
    },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    querySelectorAll(sel) {
      const out = [];
      const walk = (node) => {
        for (const ch of node.children || []) {
          if (typeof ch.matches === 'function' && ch.matches(sel)) out.push(ch);
          walk(ch);
        }
      };
      walk(this);
      return out;
    },
  };

  Object.defineProperty(el, 'innerHTML', {
    get() { return el._innerHTML; },
    set(html) {
      el._innerHTML = String(html);
      el.children.length = 0;
      const rowRe = /data-row-key="([^"]+)"/g;
      let m;
      while ((m = rowRe.exec(el._innerHTML))) {
        const key = m[1];
        const row = createMockElement('div', doc);
        row.className = 'ag-wc-settings-pop-row';
        row.setAttribute('data-row-key', key);
        const sw = createMockElement('button', doc);
        sw.className = 'ag-wc-settings-pop-sw';
        sw.setAttribute('data-key', key);
        sw.setAttribute('aria-checked', 'true');
        row.appendChild(sw);
        el.appendChild(row);
      }
      const actRe = /data-action="([^"]+)"/g;
      while ((m = actRe.exec(el._innerHTML))) {
        const btn = createMockElement('button', doc);
        btn.className = 'ag-wc-settings-pop-btn';
        btn.setAttribute('data-action', m[1]);
        el.appendChild(btn);
      }
    },
  });

  return el;
}

function createEnv({ initialTheme = 'dark', withClaudeStudio = false, withClawd = false, withExternalCat = false, withCrabIntro = false } = {}) {
  const rafQueue = new Map();
  let nextRafId = 1;
  let nowMs = 0;
  let themeState = initialTheme === 'light' ? 2 : 3;
  const themePushLog = [];

  const doc = {
    hidden: false,
    _canvasStats: { fillRects: 0, texts: [] },
    createElement(tag) { return createMockElement(tag, doc); },
    getElementById(id) { return doc.documentElement.querySelector(`#${id}`); },
    querySelector(sel) { return doc.documentElement.querySelector(sel); },
    querySelectorAll(sel) { return doc.documentElement.querySelectorAll(sel); },
    addEventListener() {},
    removeEventListener() {},
  };
  doc.documentElement = createMockElement('html', doc);
  doc.head = createMockElement('head', doc);
  doc.body = createMockElement('body', doc);
  doc.body.className = initialTheme === 'light'
    ? 'theme-standalone light light-theme theme-light'
    : 'theme-standalone dark dark-theme theme-dark';
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);

  const appRoot = createMockElement('div', doc);
  appRoot.id = 'root';
  const themeModeProvider = {
    getState: () => themeState,
    pushUpdate(nextMode) {
      themePushLog.push(nextMode);
      themeState = nextMode;
      doc.body.className = nextMode === 2
        ? 'theme-standalone light light-theme theme-light'
        : 'theme-standalone dark dark-theme theme-dark';
    },
  };
  appRoot.__reactContainer$mock = {
    current: {
      memoizedProps: { value: { themeModeProvider } },
      child: null,
      sibling: null,
    },
  };
  doc.body.appendChild(appRoot);

  const inputBox = createMockElement('div', doc);
  inputBox.setAttribute('data-testid', 'agent-input-box');
  doc.body.appendChild(inputBox);

  if (withClaudeStudio) {
    doc.documentElement.setAttribute('data-ag-cs-style', '1');
    const csStyle = createMockElement('style', doc);
    csStyle.id = 'ag-claude-studio-css';
    doc.head.appendChild(csStyle);
  }
  if (withClawd) {
    const crab = createMockElement('span', doc);
    crab.className = 'ag-cs-crab';
    inputBox.appendChild(crab);
  }
  if (withExternalCat) {
    const extCat = createMockElement('span', doc);
    extCat.className = 'ag-gc-gemini-cat';
    inputBox.appendChild(extCat);
  }

  let crabIntroCalls = 0;
  const mockCrabIntroMod = withCrabIntro ? {
    playIntroTransition(opts) {
      crabIntroCalls += 1;
      let active = true;
      setTimeout(() => {
        try { opts?.onRevealReady?.(); } catch {}
        active = false;
        try { opts?.onFinish?.(); } catch {}
      }, 0);
      return { cancel() { active = false; }, get active() { return active; } };
    },
  } : null;

  const storage = new Map();
  const winListeners = new Map();
  const win = {
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    document: doc,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => { storage.set(k, String(v)); },
    },
    getComputedStyle: () => ({ position: 'static', backgroundColor: themeState === 2 ? 'rgb(255, 255, 255)' : 'rgb(7, 7, 8)', getPropertyValue: () => '#70696b' }),
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame(cb) {
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) { rafQueue.delete(id); },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const arr = winListeners.get(type);
      if (!arr) return;
      const idx = arr.indexOf(fn);
      if (idx >= 0) arr.splice(idx, 1);
    },
    dispatchEvent(ev) {
      if (!ev || !ev.type) return;
      for (const fn of [...(winListeners.get(ev.type) || [])]) fn(ev);
    },
    __agClaudeStudio: withClaudeStudio ? { getState: () => ({ isRunning: false }) } : undefined,
    __agGeminiCompanion: withExternalCat || withCrabIntro
      ? { getState: () => ({ catMounted: withExternalCat, settings: { enableIntro: withCrabIntro } }) }
      : undefined,
  };

  function stepFrames(count, dtMs = 40) {
    for (let i = 0; i < count; i++) {
      nowMs += dtMs;
      const entries = [...rafQueue.entries()];
      rafQueue.clear();
      for (const [, cb] of entries) cb(nowMs);
    }
  }

  return {
    win, doc, inputBox, themePushLog,
    getThemeState: () => themeState,
    stepFrames,
    mockCrabIntroMod,
    getCrabIntroCalls: () => crabIntroCalls,
  };
}

test('plugin.json and mcp_config.json are valid and strictly namespaced', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin.json'), 'utf8'));
  assert.equal(manifest.name, 'agy-whale-cat-companion');
  assert.equal(manifest.logo, 'assets/logo.svg');
  assert.ok(fs.existsSync(path.join(ROOT, manifest.logo)));

  const mcpCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'mcp_config.json'), 'utf8'));
  assert.ok(mcpCfg.mcpServers['agy-whale-cat-companion-host']);

  const initResp = handleMcpJsonRpcMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  assert.equal(initResp.result.serverInfo.name, 'agy-whale-cat-companion-host');
  const toolsResp = handleMcpJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.deepEqual(toolsResp.result.tools, []);
});

test('config sanitization and atomic persistence round-trip', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-wc-test-'));
  const cfgPath = path.join(tmpDir, 'config.json');
  try {
    const saved = cdp.saveConfig({ showWhale: false, enableThemeSwitch: true, badKey: 123 }, cfgPath);
    assert.deepEqual(saved, {
      showCat: true,
      showWhale: false,
      enableDrag: true,
      enableIntro: true,
      enableThemeSwitch: true,
    });
    const loaded = cdp.readConfig(cfgPath);
    assert.deepEqual(loaded, saved);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('DeepSeek Whale renders across all poses & swims horizontally along water line', () => {
  const { win, doc, inputBox, stepFrames } = createEnv();
  const inst = whaleMod.createDeepSeekWhaleInstance({ window: win, document: doc, catMod });
  assert.ok(inst);
  inputBox.appendChild(inst.root);

  const startX = inst.getSwimX();
  stepFrames(8, 50);
  assert.notEqual(inst.getSwimX(), startX, 'Whale should swim horizontally along the composer water line');

  assert.equal(inst.triggerTailSlap(), true);
  assert.equal(inst.getMood(), 'slap');
  stepFrames(3, 50);

  assert.equal(inst.triggerSplash(), true);
  assert.equal(inst.getMood(), 'happy');
  stepFrames(3, 50);

  const ctx = createMockCtx({ fillRects: 0, texts: [] });
  for (const pose of ['swim', 'slap', 'wipe', 'jump', 'happy', 'startled', 'sleeping', 'working', 'drag', 'return']) {
    whaleMod.drawDeepSeekWhale(ctx, 68, 60, 3.2, 1.5, {
      pose,
      tailPhase: 0.7,
      holdingCloth: pose === 'wipe',
      railY: 87,
      showWaterLine: true,
    });
  }
  // Verify Whale sleep draws bubble-wrapped z / Z and all 3 square-pixel Cat sleep variants (A / B / C) render cleanly
  const sleepStats = { fillRects: 0, texts: [] };
  const sleepCtx = createMockCtx(sleepStats);
  whaleMod.drawDeepSeekWhale(sleepCtx, 68, 77, 3.2, 0.8, { pose: 'sleeping', railY: 87, showWaterLine: true });
  assert.ok(sleepStats.texts.includes('z') || sleepStats.texts.includes('Z'), 'Sleeping Whale must render bubble-wrapped z/Z');
  for (const sleepVariant of ['A', 'B', 'C']) {
    catMod.drawGeminiCat(sleepCtx, 57, 69, 3.2, 1.2, { mood: 'sleeping', sleepVariant });
  }

  // Knock-tumble sequence (Cat-style startled hop & plunge behind composer rail) -> auto-submerges -> water emerge!
  assert.equal(inst.triggerKnockTumble({ preDashSec: 0.62, knock1Sec: 0.56, knock2Sec: 0.90 }), true);
  assert.equal(inst.getMood(), 'knock-tumble');
  // Mid knock-1 (~1.3s): still in knock-tumble, not submerged yet
  stepFrames(32, 40);
  assert.equal(inst.getMood(), 'knock-tumble');
  assert.equal(inst.isSubmerged(), false);
  // Past knock-2 + tumble end (>2.1s): automatically submerged underwater!
  stepFrames(30, 40);
  assert.equal(inst.getMood(), 'submerged');
  assert.equal(inst.isSubmerged(), true);
  assert.equal(inst.root.getAttribute('data-submerged'), '1');

  // Trigger emerging up out of water surface -> settles smoothly back into swim!
  assert.equal(inst.triggerWaterEmerge(), true);
  assert.equal(inst.getMood(), 'emerge');
  assert.equal(inst.isSubmerged(), false);
  assert.equal(inst.root.getAttribute('data-submerged'), null);
  stepFrames(10, 40);
  assert.equal(inst.getMood(), 'emerge');
  stepFrames(28, 40);
  assert.equal(inst.getMood(), 'swim');

  inst.destroy();
});

test('Standalone (2-stop) vs Claude Studio (3-stop) & legacy gemini-companion coexistence guard', () => {
  // 1) Standalone (no Claude Studio): mounts Cat + Whale + 2-stop dock (Left=Cat dark, Right=Whale light)
  const standalone = createEnv({ withClaudeStudio: false, withClawd: false, withExternalCat: false });
  const api1 = uiMod.initWhaleCatCompanion({ enableIntro: false }, {
    window: standalone.win, document: standalone.doc, catMod, whaleMod, introMod, crabIntroMod, teardownMod,
  });
  try {
    assert.equal(api1.getState().catMounted, true);
    assert.equal(api1.getState().whaleMounted, true);
    assert.equal(api1.getState().catSuppressed, false);
    assert.equal(api1.getState().dockStops, 2);
    assert.equal(api1.getState().viewMode, 'dark');
    const whale1 = standalone.doc.querySelector('.ag-wc-deepseek-whale');
    assert.equal(whale1.getAttribute('data-coexist-cs'), '0');
    const track1 = standalone.doc.querySelector('.ag-wc-theme-dock-track');
    assert.ok(track1, 'Theme dock must mount standalone');
    assert.equal(track1.getAttribute('data-stops'), '2');
    const slots1 = track1.querySelectorAll('.ag-wc-theme-dock-slot');
    assert.deepEqual(slots1.map((s) => s.getAttribute('data-mode')), ['dark', 'studio', 'light']);
    assert.equal(slots1[0].getAttribute('data-hidden'), '0');
    assert.equal(slots1[1].getAttribute('data-hidden'), '1', 'Middle Crab slot must be hidden without Claude Studio');
    assert.equal(slots1[2].getAttribute('data-hidden'), '0');
  } finally {
    api1.destroy();
  }

  // 2) With Claude Studio (NO legacy gemini-companion): mounts own Cat beside Clawd + Whale on left + Clawd free-drag + 3-stop dock!
  const withCs = createEnv({ withClaudeStudio: true, withClawd: true, withExternalCat: false });
  const api2 = uiMod.initWhaleCatCompanion({ enableIntro: false }, {
    window: withCs.win, document: withCs.doc, catMod, whaleMod, introMod, crabIntroMod, teardownMod,
  });
  try {
    assert.equal(api2.getState().catSuppressed, false, 'Own purple cat MUST mount alongside Claude Studio when legacy gemini-companion is absent');
    assert.equal(api2.getState().catMounted, true);
    assert.equal(api2.getState().whaleMounted, true);
    assert.equal(api2.getState().clawdHooked, true, 'Must automatically hook Clawd free-drag when Claude Studio Crab exists');
    assert.equal(api2.getState().dockStops, 3);
    assert.equal(api2.getState().viewMode, 'studio');
    const whale2 = withCs.doc.querySelector('.ag-wc-deepseek-whale');
    assert.equal(whale2.getAttribute('data-coexist-cs'), '1');
    assert.equal(whale2.getAttribute('data-has-clawd'), '1');
    assert.equal(whale2.getAttribute('data-has-cat'), '1');
    const track2 = withCs.doc.querySelector('.ag-wc-theme-dock-track');
    assert.ok(track2);
    assert.equal(track2.getAttribute('data-stops'), '3');
    const slots2 = track2.querySelectorAll('.ag-wc-theme-dock-slot');
    assert.deepEqual(slots2.map((s) => s.getAttribute('data-mode')), ['dark', 'studio', 'light']);
    assert.deepEqual(slots2.map((s) => s.getAttribute('data-hidden')), ['0', '0', '0'], 'All 3 stops (Cat | Crab | Whale) must be visible with Claude Studio');
    assert.equal(withCs.doc.documentElement.getAttribute('data-ag-cs-style'), '1');
  } finally {
    api2.destroy();
  }
  assert.equal(withCs.doc.documentElement.getAttribute('data-ag-cs-style'), '1');

  // 3) Legacy gemini-companion coexistence guard: if .ag-gc-gemini-cat / .ag-gc-style-dock still exist, avoid duplicates and restore once removed!
  const withLegacy = createEnv({ withClaudeStudio: true, withClawd: true, withExternalCat: true });
  const extDock = withLegacy.doc.createElement('div');
  extDock.className = 'ag-gc-style-dock';
  withLegacy.doc.body.appendChild(extDock);
  const api3 = uiMod.initWhaleCatCompanion({ enableIntro: false }, {
    window: withLegacy.win, document: withLegacy.doc, catMod, whaleMod, introMod, crabIntroMod, teardownMod,
  });
  try {
    assert.equal(api3.getState().catSuppressed, true, 'Own Cat hides only while legacy .ag-gc-gemini-cat exists');
    assert.equal(api3.getState().catMounted, false);
    assert.equal(api3.getState().hasExternalDock, true);
    assert.equal(api3.getState().themeDockMounted, false, 'Only one switcher bar may appear at a time');
    assert.equal(withLegacy.doc.querySelector('.ag-wc-theme-dock'), null);

    // Removing legacy dock restores our unified 3-stop dock cleanly
    extDock.remove();
    api3.refreshConfig({ enableThemeSwitch: true });
    assert.equal(api3.getState().hasExternalDock, false);
    assert.equal(api3.getState().themeDockMounted, true);
    assert.equal(withLegacy.doc.querySelector('.ag-wc-theme-dock-track').getAttribute('data-stops'), '3');
  } finally {
    api3.destroy();
  }
});

test('3-mode Claude Studio switching: Cat (native Dark) <-> Crab (Claude Studio) <-> Whale (native Light)', () => {
  const { win, doc, themePushLog, getThemeState, stepFrames } = createEnv({
    initialTheme: 'dark',
    withClaudeStudio: true,
    withClawd: true,
    withExternalCat: false,
  });
  const api = uiMod.initWhaleCatCompanion({ enableIntro: false }, {
    window: win, document: doc, catMod, whaleMod, introMod, crabIntroMod, teardownMod,
  });
  try {
    assert.equal(api.getState().viewMode, 'studio');
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), '1');

    // 1) Claude Studio -> Cat (AGY Native Dark): plays Cat teardown, hides CS layer, sets Dark (3), hides Whale then water-emerges!
    const darkSlot = doc.querySelector('.ag-wc-theme-dock-slot[data-mode="dark"]');
    darkSlot.dispatchEvent({ type: 'click' });
    assert.equal(api.getState().teardownActive, true);
    stepFrames(95, 40); // past CODE_FULL (~3.76s)
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), null, 'Claude Studio style layer must be disabled in native Dark mode');
    assert.equal(doc.documentElement.getAttribute('data-ag-wc-style-mode'), 'native');
    assert.deepEqual(themePushLog, [3]);
    assert.equal(api.getState().viewMode, 'dark');
    stepFrames(93, 45); // past TOTAL (7.75s)
    assert.equal(api.getState().teardownActive, false);
    assert.equal(api.getState().whaleMood, 'emerge', 'Whale must emerge from water after Cat teardown finishes');
    stepFrames(35, 45);
    assert.equal(api.getState().whaleMood, 'swim');

    // 2) Cat (Dark) -> Whale (AGY Native Light): plays Whale 5-act ocean-code, keeps CS hidden, sets Light (2)!
    const lightSlot = doc.querySelector('.ag-wc-theme-dock-slot[data-mode="light"]');
    lightSlot.dispatchEvent({ type: 'click' });
    assert.equal(api.getState().introActive, true);
    assert.equal(api.getState().activeIntroKind, 'whale');
    stepFrames(375, 45); // complete full Whale ocean-code transition
    assert.equal(api.getState().introActive, false);
    assert.equal(getThemeState(), 2);
    assert.equal(api.getState().viewMode, 'light');
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), null, 'Claude Studio style layer must stay disabled in native Light mode');
    assert.equal(doc.documentElement.getAttribute('data-ag-wc-style-mode'), 'native');

    // 3) Whale (Light) -> Crab (Claude Studio): plays bundled Clawd 6-act intro + Whale knock-tumble -> restores CS -> Whale water-emerges!
    const studioSlot = doc.querySelector('.ag-wc-theme-dock-slot[data-mode="studio"]');
    studioSlot.dispatchEvent({ type: 'click' });
    assert.equal(api.getState().introActive, true);
    assert.equal(api.getState().activeIntroKind, 'crab');
    assert.equal(api.getState().whaleMood, 'knock-tumble', 'Whale must perform knock-tumble when switching to Claude Studio');
    stepFrames(90, 40); // past PRE_DASH (0.62s) + WHITE_FULL (2.46s)
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), '1', 'Claude Studio style layer must restore at WHITE_FULL');
    assert.equal(doc.documentElement.getAttribute('data-ag-wc-style-mode'), null);
    assert.equal(api.getState().viewMode, 'studio');
    stepFrames(164, 45); // right past Clawd 6-act + Cat entrance (~10.73s) -> ~10.94s
    assert.equal(api.getState().introActive, false);
    assert.equal(api.getState().whaleMood, 'emerge', 'Whale must emerge from water after Clawd 6-act intro finishes');
    stepFrames(35, 45);
    assert.equal(api.getState().whaleMood, 'swim');
  } finally {
    api.destroy();
  }
});

test('Whale 5-act ocean-code transition hides live whale, waits for opaque ocean cover, and switches to Light Mode (2)', () => {
  const { win, doc, themePushLog, getThemeState, stepFrames } = createEnv({ initialTheme: 'dark' });
  const api = uiMod.initWhaleCatCompanion({ enableIntro: false }, {
    window: win, document: doc, catMod, whaleMod, introMod, teardownMod,
  });
  assert.equal(api.getState().nativeTheme, 'dark');

  // Verify timing invariants:
  // - Underwater blocky shadow strictly starts AFTER chibi pets are washed under railY
  // - 1 full lap (2.30s at identical speed) + smooth forward half-lap surfacing (1.20s) precedes breach
  // - Breach & re-entry splash precede full ocean cover
  assert.ok(introMod.TIMING.SHADOW_START > introMod.TIMING.WAVE_WASH_END, 'Underwater shadow must appear strictly after wave wash finishes');
  assert.equal(introMod.TIMING.BRIDGE_START, 4.02, '1 full lap at 2.30s/lap should reach surfacing bridge at 4.02s');
  assert.equal(introMod.TIMING.BREACH_START, 5.22, 'Half-lap surfacing bridge should breach at 5.22s');
  assert.ok(introMod.TIMING.BREACH_REENTRY > introMod.TIMING.BREACH_START, 'Blue-ocean re-entry splash must follow happy breach arc');

  // Add realistic open-canvas wrapper inside #root to verify shadow mounts behind #root & tags water panes
  const appRoot = doc.getElementById('root');
  const shell = doc.createElement('div');
  shell.className = 'agy-shell';
  const conv = doc.createElement('div');
  conv.setAttribute('data-testid', 'conversation-view');
  shell.appendChild(conv);
  appRoot.appendChild(shell);

  // Switch to Light Mode -> triggers DeepSeek Whale ocean-code transition
  api.setNativeTheme('light', { animate: true });
  assert.equal(api.getState().introActive, true);
  assert.equal(api.getState().teardownActive, false);
  // Live DOM whale must be hidden immediately so it does not stay at its perch during animation
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_WHALE_ATTR), '1');
  const shadowHost = doc.querySelector('.' + introMod.SHADOW_HOST_CLASS);
  assert.ok(shadowHost, 'Underwater shadow host must mount separately');
  assert.ok(doc.body.children.indexOf(shadowHost) < doc.body.children.indexOf(appRoot), 'Underwater shadow host must sit before #root so UI & text render above it');

  // Mid-shadow phase (~3.0s): underwater layer active, live whale hidden, native theme must NOT switch yet!
  stepFrames(75, 40);
  assert.equal(themePushLog.length, 0, 'Must not switch theme before ocean code covers screen');
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_WHALE_ATTR), '1', 'Live whale must remain hidden while swimming underwater');
  assert.equal(doc.documentElement.getAttribute(introMod.UNDERWATER_ATTR), '1', 'Underwater mode must activate during Act 2 shadow swim');
  assert.equal(shell.getAttribute(introMod.WATER_PANE_ATTR), '1', 'Open canvas shell must become transparent during shadow swim');

  // Step through 1.5-lap surfacing bridge, breach + white code re-entry splash, solid ocean cover,
  // reverse 3-layer code drip, landing white code splash & cat entrance (>11.9s total)
  stepFrames(240, 45);
  assert.deepEqual(themePushLog, [2], 'Whale ocean-code animation must switch AGY native theme to LIGHT (2)');
  assert.equal(getThemeState(), 2);
  assert.equal(api.getState().nativeTheme, 'light');
  assert.equal(api.getState().introActive, false);
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_WHALE_ATTR), null, 'Live whale must unhide cleanly after landing');
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CRAB_ATTR), null, 'Crab hidden attr must clean up after animation');
  assert.equal(doc.documentElement.getAttribute(introMod.UNDERWATER_ATTR), null, 'Underwater mode must clean up cleanly');
  assert.equal(shell.getAttribute(introMod.WATER_PANE_ATTR), null, 'Water pane attribute must clean up cleanly');
  assert.equal(doc.querySelector('.' + introMod.SHADOW_HOST_CLASS), null, 'Shadow host must remove cleanly on finish');
  api.destroy();
});

test('Cat 5-act teardown animation switches AGY natively to Dark Mode (3) after solid code cover', () => {
  const { win, doc, themePushLog, getThemeState, stepFrames } = createEnv({ initialTheme: 'light' });
  const api = uiMod.initWhaleCatCompanion({ enableIntro: false }, {
    window: win, document: doc, catMod, whaleMod, introMod, teardownMod,
  });
  try {
    assert.equal(api.getState().nativeTheme, 'light');

    // Switch to Dark Mode -> triggers Gemini Cat 5-act teardown transition
    api.setNativeTheme('dark', { animate: true });
    assert.equal(api.getState().teardownActive, true);
    assert.equal(api.getState().introActive, false);

    // Before CODE_FULL (3.40s), native theme must NOT switch AND Whale must still stay visible!
    stepFrames(50, 40); // ~1.96s
    assert.equal(themePushLog.length, 0, 'Must not switch theme before purple code ocean covers screen');
    assert.equal(doc.documentElement.getAttribute(teardownMod.ACTIVE_WHALE_ATTR), null, 'Whale must stay visible before purple covers screen');

    // Right after CODE_FULL (~3.76s), native theme switches to DARK (3) AND Whale disappears under purple cover!
    stepFrames(45, 40); // ~3.76s
    assert.deepEqual(themePushLog, [3], 'Cat teardown animation must switch AGY native theme to DARK (3) at CODE_FULL');
    assert.equal(doc.documentElement.getAttribute(teardownMod.ACTIVE_WHALE_ATTR), '1', 'Whale must hide once purple code ocean covers screen');

    // Step right past TOTAL (7.75s -> ~7.95s): Cat finishes, Whale unhides & immediately starts emerging from water!
    stepFrames(93, 45);
    assert.equal(getThemeState(), 3);
    assert.equal(api.getState().nativeTheme, 'dark');
    assert.equal(api.getState().teardownActive, false);
    assert.equal(doc.documentElement.getAttribute(teardownMod.ACTIVE_WHALE_ATTR), null, 'Whale must unhide cleanly when Cat teardown finishes');
    assert.equal(api.getState().whaleMood, 'emerge', 'Whale must emerge from water after Cat teardown finishes');
    // Let water-emerge (1.18s) finish -> smoothly back to swimming!
    stepFrames(35, 45);
    assert.equal(api.getState().whaleMood, 'swim');
  } finally {
    api.destroy();
  }
});

test('External gemini-companion Cat teardown hides Whale at code-covered and emerges Whale on finish', () => {
  const { win, doc, stepFrames } = createEnv({ initialTheme: 'light', withClaudeStudio: true, withClawd: true, withExternalCat: true });
  const api = uiMod.initWhaleCatCompanion({ enableIntro: false }, {
    window: win, document: doc, catMod, whaleMod, introMod, teardownMod,
  });
  assert.equal(api.getState().whaleMounted, true);
  assert.equal(api.getState().whaleMood, 'swim');

  // Simulate gemini-companion starting its Cat teardown overlay
  const gcOverlay = doc.createElement('div');
  gcOverlay.className = 'ag-gc-teardown-overlay';
  doc.body.appendChild(gcOverlay);
  // Before purple covers screen, Whale remains swimming
  assert.equal(api.getState().whaleMood, 'swim');

  // Purple code ocean covers screen -> gemini-companion dispatches ag-gc-style-mode { reason: 'code-covered' }
  win.dispatchEvent({ type: 'ag-gc-style-mode', detail: { mode: 'native', reason: 'code-covered' } });
  assert.equal(api.getState().whaleMood, 'submerged', 'Whale must disappear once external Cat teardown covers screen with purple');

  // External Cat teardown finishes -> overlay removed & finish event dispatched
  gcOverlay.remove();
  win.dispatchEvent({ type: 'ag-gc-style-mode', detail: { mode: 'native', reason: 'finish' } });
  assert.equal(api.getState().whaleMood, 'emerge', 'Whale must emerge from water after external Cat teardown finishes');
  stepFrames(35, 45);
  assert.equal(api.getState().whaleMood, 'swim');
  api.destroy();
});

test('runtime bundle builds cleanly with non-empty hash and REMOVE_EXPRESSION cleans everything', () => {
  const bundle = cdp.readRuntimeBundle();
  assert.ok(bundle.length > 20000);
  const expr = cdp.buildInjectExpression();
  assert.ok(expr.includes('__agWcUiMain'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('__agWhaleCatCompanion'));

  // Verify all 3 pets layer cleanly in front of Antigravity seasonal overlays (snow/frost)
  // AND Claude Studio caret/spinner/hint leaks are suppressed in native mode!
  const { win, doc } = createEnv({ withClaudeStudio: true, withClawd: true });
  const api = uiMod.initWhaleCatCompanion({ enableIntro: false }, {
    window: win, document: doc, catMod, whaleMod, introMod, crabIntroMod, teardownMod,
  });
  try {
    const uiCss = doc.getElementById(uiMod.UI_STYLE_ID).textContent;
    const catCss = doc.getElementById(catMod.CAT_STYLE_ID).textContent;
    const whaleCss = doc.getElementById(whaleMod.WHALE_STYLE_ID).textContent;
    assert.match(uiCss, /\.surface-composer>\.surface-composer-card,\.agy-floating-composer-pill>\.surface-composer-card\{z-index:auto!important;\}/);
    assert.match(uiCss, /\.surface-composer-card>\[data-testid="holiday-frost-overlay"\]\{z-index:0!important;\}/);
    assert.match(uiCss, /\[data-testid="holiday-snow-overlay"\]\{z-index:5!important;\}/);
    assert.match(uiCss, /\.ag-cs-crab,\.ag-gc-gemini-cat\{z-index:12!important;\}/);
    assert.match(uiCss, /html\[data-ag-wc-style-mode="native"\] \.ag-cs-smooth-caret/);
    assert.match(uiCss, /html\[data-ag-wc-style-mode="native"\] \.ag-cs-working-dots/);
    assert.match(uiCss, /html\[data-ag-wc-style-mode="native"\] \.ag-cs-compact-hint/);
    assert.match(catCss, /z-index:12!important;/);
    assert.match(whaleCss, /z-index:12!important;/);
  } finally {
    api.destroy();
  }
});

test('Startup animation rules: Claude Studio -> Crab intro (even before CS DOM mounts); Standalone Light -> Whale; Standalone Dark -> Cat', () => {
  // 1) Claude Studio installed, even BEFORE Claude Studio has injected its DOM/window globals (startup race condition!)
  const csRace = createEnv({ initialTheme: 'light', withClaudeStudio: false, withClawd: false });
  const apiCs = uiMod.initWhaleCatCompanion({ enableIntro: true, claudeStudioInstalled: true }, {
    window: csRace.win, document: csRace.doc, catMod, whaleMod, introMod, crabIntroMod, teardownMod,
  });
  try {
    assert.equal(apiCs.getState().coexistClaudeStudio, true);
    assert.equal(apiCs.getState().introActive, true);
    assert.equal(apiCs.getState().activeIntroKind, 'crab', 'Must play Crab intro on startup when Claude Studio is installed, even before CS injects');
    assert.equal(apiCs.getState().teardownActive, false);
  } finally {
    apiCs.destroy();
  }

  // 2) Standalone (no Claude Studio) + Light theme -> plays Whale intro
  const standaloneLight = createEnv({ initialTheme: 'light', withClaudeStudio: false, withClawd: false });
  const apiLight = uiMod.initWhaleCatCompanion({ enableIntro: true, claudeStudioInstalled: false }, {
    window: standaloneLight.win, document: standaloneLight.doc, catMod, whaleMod, introMod, crabIntroMod, teardownMod,
  });
  try {
    assert.equal(apiLight.getState().introActive, true);
    assert.equal(apiLight.getState().activeIntroKind, 'whale', 'Standalone Light startup must play Whale intro');
    assert.equal(apiLight.getState().teardownActive, false);
  } finally {
    apiLight.destroy();
  }

  // 3) Standalone (no Claude Studio) + Dark theme -> plays Cat animation
  const standaloneDark = createEnv({ initialTheme: 'dark', withClaudeStudio: false, withClawd: false });
  const apiDark = uiMod.initWhaleCatCompanion({ enableIntro: true, claudeStudioInstalled: false }, {
    window: standaloneDark.win, document: standaloneDark.doc, catMod, whaleMod, introMod, crabIntroMod, teardownMod,
  });
  try {
    assert.equal(apiDark.getState().teardownActive, true, 'Standalone Dark startup must play Cat animation');
    assert.equal(apiDark.getState().introActive, false);
  } finally {
    apiDark.destroy();
  }
});

test('Whale drag-release falls into water, splashes & sinks underwater, emerges, and swims back at exact water-line height', () => {
  const { win, doc, inputBox, stepFrames } = createEnv();
  const inst = whaleMod.createDeepSeekWhaleInstance({ window: win, document: doc, catMod });
  inputBox.appendChild(inst.root);
  inst.root.getBoundingClientRect = () => ({
    left: 600 + inst.physics.state.dx,
    top: 560 + inst.physics.state.dy,
    width: 136,
    height: 88,
    right: 736 + inst.physics.state.dx,
    bottom: 648 + inst.physics.state.dy,
  });

  // 1) Drag whale up-left above the composer water rail and release
  inst.physics.beginDrag(668, 637, inst.getSwimX(), -1);
  assert.equal(inst.physics.state.phase, 'dragging');
  inst.physics.moveDrag(468, 457); // dx ≈ -200, dy = -180
  assert.ok(inst.physics.state.dx < -150);
  assert.ok(inst.physics.state.dy < -150);
  inst.physics.releaseDrag();
  assert.equal(inst.physics.state.phase, 'falling');

  // Step through gravity fall -> continuous-velocity splash & sink -> emerge -> swim back -> perched
  const seenPhases = new Set(['falling']);
  let firstSinkVy = null;
  let emergingDy = null;
  let returningMaxAbsDy = 0;
  for (let i = 0; i < 160; i++) {
    stepFrames(1, 25);
    const ph = inst.physics.state.phase;
    seenPhases.add(ph);
    if (ph === 'sinking' && firstSinkVy === null) firstSinkVy = inst.physics.state.sinkVy;
    if (ph === 'emerging') emergingDy = inst.physics.state.dy;
    if (ph === 'returning') returningMaxAbsDy = Math.max(returningMaxAbsDy, Math.abs(inst.physics.state.dy));
    if (ph === 'perched') break;
  }

  assert.ok(seenPhases.has('sinking'), 'Whale must splash and sink underwater on water impact');
  assert.ok(firstSinkVy >= 200, 'Whale must carry falling velocity seamlessly into water without stalling');
  assert.ok(seenPhases.has('emerging'), 'Whale must emerge back out of the water after sinking');
  assert.ok(seenPhases.has('returning'), 'Whale must swim horizontally back to home after emerging');
  assert.equal(inst.physics.state.phase, 'perched', 'Whale must finish back in perched state');
  assert.equal(emergingDy, 0, 'Whale must emerge at exact composer water line (dy === 0)');
  assert.equal(returningMaxAbsDy, 0, 'Whale must swim back at exact composer water line (dy === 0)');
  assert.equal(inst.root.style.transform, '', 'Transform must reset cleanly upon arrival');

  // 2) Drag whale BELOW the composer rail -> splashes into bottom edge, sinks, then emerges at composer water line (dy === 0) & swims home!
  inst.physics.beginDrag(668, 637, 0, 1);
  inst.physics.moveDrag(520, 710); // dx = -148, dy = +73 (> 14)
  assert.ok(inst.physics.state.dy > 14);
  inst.physics.releaseDrag();
  assert.equal(inst.physics.state.phase, 'falling');

  const belowPhases = new Set();
  let belowEmergeDy = null;
  for (let i = 0; i < 160; i++) {
    stepFrames(1, 25);
    const ph = inst.physics.state.phase;
    belowPhases.add(ph);
    if (ph === 'emerging') belowEmergeDy = inst.physics.state.dy;
    if (ph === 'perched') break;
  }
  assert.ok(belowPhases.has('sinking'));
  assert.ok(belowPhases.has('emerging'));
  assert.ok(belowPhases.has('returning'));
  assert.equal(belowEmergeDy, 0, 'Even when dropped below composer, whale emerges cleanly at composer water line (dy === 0)');
  assert.equal(inst.physics.state.phase, 'perched');

  inst.destroy();
});
