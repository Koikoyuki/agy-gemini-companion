import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

const cdp = require(path.join(ROOT, 'src', 'cdp.js'));
const catMod = require(path.join(ROOT, 'src', 'gemini-cat.js'));
const introMod = require(path.join(ROOT, 'src', 'intro-transition.js'));
const teardownMod = require(path.join(ROOT, 'src', 'cat-teardown-transition.js'));
const uiMod = require(path.join(ROOT, 'src', 'ui-runtime.js'));

// ── Minimal DOM & Canvas2D Harness for Deterministic Unit Testing ─────────────
function createMockCtx() {
  return {
    save() {},
    restore() {},
    scale() {},
    translate() {},
    rotate() {},
    setTransform() {},
    clearRect() {},
    fillRect() {},
    fillText() {},
    drawImage() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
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
    _listeners: listeners,
    children,
    style: { cssText: '', transform: '', position: '', left: '', top: '', opacity: '' },
    offsetWidth: 122,
    offsetHeight: 240,
    width: 122,
    height: 88,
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
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.children.indexOf(this);
      if (idx >= 0) this.parentNode.children.splice(idx, 1);
      this.parentNode = null;
    },
    contains(target) {
      let cur = target;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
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
      const e = {
        target: this,
        preventDefault() {},
        stopPropagation() { stopped = true; },
        ...ev,
      };
      let cur = this;
      while (cur && !stopped) {
        for (const fn of [...(cur._listeners?.get(e.type) || [])]) fn(e);
        cur = cur.parentNode;
      }
    },
    getBoundingClientRect() {
      if (this.className.includes('ag-cs-crab')) {
        return { left: 1120, top: 610, right: 1168, bottom: 658, width: 48, height: 48 };
      }
      if (this.className.includes('ag-gc-gemini-cat')) {
        return { left: 1030, top: 570, right: 1152, bottom: 658, width: 122, height: 88 };
      }
      if (attrs.get('data-testid') === 'agent-input-box') {
        return { left: 260, top: 660, right: 1180, bottom: 770, width: 920, height: 110 };
      }
      return { left: 100, top: 100, right: 200, bottom: 160, width: 100, height: 60 };
    },
    getContext(kind) {
      if (this.tagName === 'CANVAS' && kind === '2d') return createMockCtx();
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
    querySelector(sel) {
      return this.querySelectorAll(sel)[0] || null;
    },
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
      // Minimal parser for our settings popover markup (rows, switches, buttons)
      const rowRe = /data-row-key="([^"]+)"/g;
      let m;
      while ((m = rowRe.exec(el._innerHTML))) {
        const key = m[1];
        const row = createMockElement('div', doc);
        row.className = 'ag-gc-settings-pop-row';
        row.setAttribute('data-row-key', key);
        const sw = createMockElement('button', doc);
        sw.className = 'ag-gc-settings-pop-sw';
        sw.setAttribute('data-key', key);
        const checkedMatch = el._innerHTML.match(new RegExp(`data-key="${key}"[^>]*aria-checked="(true|false)"`));
        sw.setAttribute('aria-checked', checkedMatch ? checkedMatch[1] : 'false');
        row.appendChild(sw);
        el.appendChild(row);
      }
      const closeBtn = createMockElement('button', doc);
      closeBtn.className = 'ag-gc-settings-pop-close';
      el.appendChild(closeBtn);
      const replayBtn = createMockElement('button', doc);
      replayBtn.setAttribute('data-action', 'replay');
      el.appendChild(replayBtn);
      for (const wakeMood of ['sleeping', 'laptop']) {
        const wb = createMockElement('button', doc);
        wb.setAttribute('data-wake', wakeMood);
        if (el._innerHTML.includes(`data-wake="${wakeMood}" disabled`)) wb.disabled = true;
        el.appendChild(wb);
      }
    },
  });

  return el;
}

function matchesSingle(el, sel) {
  if (!sel) return false;
  // Support simple selectors used in runtime: .class, #id, [attr], [attr="val"], tag.class[attr="val"]
  const tokens = sel.match(/(\.[a-zA-Z0-9_-]+|#[a-zA-Z0-9_-]+|\[[^\]]+\]|^[a-zA-Z0-9_-]+)/g);
  if (!tokens || tokens.join('') !== sel) return false;
  for (const tok of tokens) {
    if (tok.startsWith('.')) {
      const cls = tok.slice(1);
      if (!String(el.className || '').split(/\s+/).includes(cls)) return false;
    } else if (tok.startsWith('#')) {
      if (el.id !== tok.slice(1)) return false;
    } else if (tok.startsWith('[')) {
      const m = tok.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
      if (!m) return false;
      const val = el.getAttribute(m[1]);
      if (m[2] !== undefined) {
        if (val !== m[2]) return false;
      } else if (val === null) {
        return false;
      }
    } else if (el.tagName !== tok.toUpperCase()) {
      return false;
    }
  }
  return true;
}

function createMockEnv({ withClawd = true, withCsStyle = false } = {}) {
  const rafQueue = [];
  let nextRaf = 1;
  const docListeners = new Map();
  const winListeners = new Map();
  const store = new Map();

  const doc = {
    hidden: false,
    documentElement: null,
    head: null,
    body: null,
    createElement(tag) { return createMockElement(tag, doc); },
    getElementById(id) {
      return doc.documentElement.querySelector(`#${id}`);
    },
    querySelector(sel) { return doc.documentElement.querySelector(sel); },
    querySelectorAll(sel) { return doc.documentElement.querySelectorAll(sel); },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const arr = docListeners.get(type);
      if (!arr) return;
      const i = arr.indexOf(fn);
      if (i >= 0) arr.splice(i, 1);
    },
    dispatchEvent(ev) {
      for (const fn of [...(docListeners.get(ev.type) || [])]) fn({ preventDefault() {}, stopPropagation() {}, ...ev });
    },
  };

  doc.documentElement = createMockElement('html', doc);
  doc.head = createMockElement('head', doc);
  doc.body = createMockElement('body', doc);
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);

  if (withCsStyle) doc.documentElement.setAttribute('data-ag-cs-style', '1');

  const inputBox = doc.createElement('div');
  inputBox.setAttribute('data-testid', 'agent-input-box');
  inputBox.setAttribute('data-ag-cs-crab-anchor', '1');
  doc.body.appendChild(inputBox);

  let crabEl = null;
  let crabHit = null;
  if (withClawd) {
    crabEl = doc.createElement('span');
    crabEl.className = 'ag-cs-crab';
    crabHit = doc.createElement('span');
    crabHit.className = 'ag-cs-crab-hit';
    crabEl.appendChild(crabHit);
    inputBox.appendChild(crabEl);
  }

  const win = {
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    document: doc,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
    },
    getComputedStyle() {
      return { position: 'relative', backgroundColor: 'rgb(255, 255, 255)', getPropertyValue: () => '#70696b' };
    },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const arr = winListeners.get(type);
      if (!arr) return;
      const i = arr.indexOf(fn);
      if (i >= 0) arr.splice(i, 1);
    },
    dispatchEvent(ev) {
      for (const fn of [...(winListeners.get(ev.type) || [])]) fn(ev);
    },
    requestAnimationFrame(cb) {
      const id = nextRaf++;
      rafQueue.push({ id, cb });
      return id;
    },
    cancelAnimationFrame(id) {
      const i = rafQueue.findIndex((item) => item.id === id);
      if (i >= 0) rafQueue.splice(i, 1);
    },
  };

  let curTs = 1000;
  function stepRaf(tsMs) {
    curTs = tsMs;
    const batch = rafQueue.splice(0, rafQueue.length);
    for (const item of batch) item.cb(tsMs);
  }

  function advanceRaf(durationMs, frameMs = 40) {
    let remaining = durationMs;
    while (remaining > 0 && rafQueue.length > 0) {
      const step = Math.min(frameMs, remaining);
      curTs += step;
      remaining -= step;
      stepRaf(curTs);
    }
  }

  return { win, doc, inputBox, crabEl, crabHit, stepRaf, advanceRaf, rafQueue };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

test('plugin.json, mcp_config.json, logo and SKILL.md conform to Antigravity plugin spec', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin.json'), 'utf8'));
  const allowedKeys = new Set([
    'name', 'displayName', 'version', 'description', 'logo',
    'author', 'homepage', 'repository', 'suggestedPrompts', 'disabled',
  ]);
  for (const key of Object.keys(manifest)) {
    assert.ok(allowedKeys.has(key), `Unexpected key in plugin.json: ${key}`);
  }
  assert.equal(manifest.name, 'agy-gemini-companion');
  assert.ok(fs.existsSync(path.join(ROOT, manifest.logo)), 'logo asset should exist');
  assert.ok(fs.existsSync(path.join(ROOT, 'mcp_config.json')), 'mcp_config.json should exist');
  assert.ok(fs.existsSync(path.join(ROOT, 'skills', 'gemini-companion', 'SKILL.md')), 'SKILL.md should exist');

  const mcpCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'mcp_config.json'), 'utf8'));
  assert.ok(mcpCfg.mcpServers['agy-gemini-companion-host'], 'namespaced MCP server key should exist');
});

test('cdp config helpers sanitize, save atomically, and bundle valid JS expressions', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-gc-test-'));
  const cfgPath = path.join(tmpDir, 'config.json');
  try {
    assert.deepEqual(cdp.readConfig(cfgPath), { showCat: true, enableDrag: true, enableIntro: true, enableStyleSwitch: true });
    assert.equal(cdp.validateConfigSetting('showCat', false), true);
    assert.equal(cdp.validateConfigSetting('enableStyleSwitch', false), true);
    assert.equal(cdp.validateConfigSetting('unknownKey', true), false);
    assert.equal(cdp.validateConfigSetting('showCat', 'yes'), false);

    const saved = cdp.saveConfig({ showCat: false, enableIntro: false, enableStyleSwitch: false, bogus: 123 }, cfgPath);
    assert.deepEqual(saved, { showCat: false, enableDrag: true, enableIntro: false, enableStyleSwitch: false });
    assert.deepEqual(cdp.readConfig(cfgPath), { showCat: false, enableDrag: true, enableIntro: false, enableStyleSwitch: false });

    const injectExpr = cdp.buildInjectExpression(saved);
    const configExpr = cdp.buildConfigExpression(saved, 'abc123');
    assert.doesNotThrow(() => new Function(injectExpr));
    assert.doesNotThrow(() => new Function(configExpr));
    assert.doesNotThrow(() => new Function(cdp.REMOVE_EXPRESSION));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('gemini-cat wake-ups match swapped mapping (sleeping -> wake-stretch, laptop -> wake-poof)', () => {
  const { win, doc, inputBox } = createMockEnv({ withClawd: true });
  const inst = catMod.createGeminiCatInstance({ window: win, document: doc, isDragEnabled: () => true });
  inputBox.appendChild(inst.root);

  assert.equal(inst.triggerWake('sleeping'), true);
  assert.equal(inst.getMood(), 'wake-stretch');

  assert.equal(inst.triggerWake('laptop'), true);
  assert.equal(inst.getMood(), 'wake-poof');

  assert.equal(inst.triggerWake('idle'), false);
  inst.destroy();
  assert.equal(doc.querySelector('.ag-gc-gemini-cat'), null);
});

test('intro-transition respects canvas guard, stutter clamp, white-cover reveal gate, and skip button', () => {
  const { win, doc, stepRaf, advanceRaf } = createMockEnv({ withClawd: true });
  assert.equal(introMod.canRunTransition(win, doc), true);

  // Partial mock canvas (missing drawImage) must fail-safe cleanly
  const badDoc = {
    createElement: () => ({ getContext: () => ({ fillRect() {} }) }),
  };
  assert.equal(introMod.canRunTransition(win, badDoc), false);

  let revealed = 0;
  let finished = 0;
  let revealEvents = 0;
  win.addEventListener(introMod.REVEAL_EVENT, () => { revealEvents += 1; });
  const handle = introMod.playIntroTransition({
    window: win,
    document: doc,
    catMod,
    showCat: true,
    onRevealReady: () => { revealed += 1; },
    onFinish: () => { finished += 1; },
  });
  assert.ok(handle && handle.active);
  assert.equal(doc.documentElement.getAttribute(introMod.GATE_ATTR), 'waiting');
  assert.equal(win.__agGcIntroWhiteCovered, false);
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CAT_ATTR), '1');

  // Frame 0 (t=0), then simulate a 3-second startup stutter: clamped dt MUST NOT skip Acts 1-2 or reveal early!
  stepRaf(1000);
  assert.equal(revealed, 0);
  stepRaf(4000);
  assert.equal(revealed, 0, 'Startup stutter must NOT reveal beautifier before white covers screen');
  assert.equal(doc.documentElement.getAttribute(introMod.GATE_ATTR), 'waiting');

  // Advance cleanly to just before WHITE_FULL (t ~ 2.40s): still NOT revealed!
  advanceRaf(2350, 50);
  assert.equal(revealed, 0);
  assert.equal(win.__agGcIntroWhiteCovered, false);

  // Frame reaching WHITE_FULL paints 100% opaque white cover first (whiteCoverFrames=1); reveal waits 1 frame to commit!
  advanceRaf(100, 50);
  assert.equal(revealed, 0, 'First white frame paints cover; reveal fires on next frame after white is presented');

  // Next frame: white cover is now on screen -> reveal fires!
  advanceRaf(50, 50);
  assert.equal(revealed, 1);
  assert.equal(revealEvents, 1);
  assert.equal(win.__agGcIntroWhiteCovered, true);
  assert.equal(doc.documentElement.getAttribute(introMod.GATE_ATTR), 'white-covered');
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CRAB_ATTR), '1');
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CAT_ATTR), '1');

  // After WAVE_END (t > 8.08s), Clawd is handed off while Cat is still entering in Act 6!
  advanceRaf(5700, 50);
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CRAB_ATTR), null);
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CAT_ATTR), '1');

  // After TOTAL_WITH_CAT, everything cleans up cleanly
  advanceRaf(2500, 50);
  assert.equal(finished, 1);
  assert.equal(handle.active, false);
  assert.equal(doc.documentElement.getAttribute(introMod.GATE_ATTR), null);
  assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CAT_ATTR), null);
  assert.equal(doc.querySelector('.ag-gc-intro-overlay'), null);

  // Also test Skip button cancels immediately when showCat: false and releases gate
  let skippedFinish = 0;
  const handle2 = introMod.playIntroTransition({
    window: win,
    document: doc,
    catMod,
    showCat: false,
    onFinish: () => { skippedFinish += 1; },
  });
  const skipBtn = doc.querySelector('.ag-gc-intro-skip-btn');
  assert.ok(skipBtn, 'Skip button should be mounted');
  skipBtn.dispatchEvent({ type: 'click' });
  assert.equal(skippedFinish, 1);
  assert.equal(handle2.active, false);
  assert.equal(win.__agGcIntroWhiteCovered, true);
  assert.equal(doc.documentElement.getAttribute(introMod.GATE_ATTR), null);
});

test('ui-runtime independently controls showCat, enableDrag, enableIntro, popover & Claude Studio coexistence', () => {
  const { win, doc, crabHit, stepRaf, advanceRaf } = createMockEnv({ withClawd: true, withCsStyle: true });
  const persisted = [];
  win.__agGeminiCompanionSetting = (raw) => persisted.push(JSON.parse(raw));

  // Start with showCat: false, enableDrag: false, enableIntro: true
  const api = uiMod.initGeminiCompanion(
    { showCat: false, enableDrag: false, enableIntro: true, binding: '__agGeminiCompanionSetting', codeHash: 'v1' },
    { window: win, document: doc, catMod, introMod },
  );

  try {
    // Intro started & paused data-ag-cs-style during Acts 1-2 with waiting gate
    assert.equal(api.getState().introActive, true);
    assert.equal(api.getState().catMounted, false);
    assert.equal(api.getState().clawdHooked, true);
    assert.equal(api.getState().whiteCovered, false);
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), null);
    assert.equal(doc.documentElement.getAttribute(uiMod.INTRO_GATE_ATTR), 'waiting');

    // Reach WHITE_FULL + 1 commit frame -> Claude Studio style restores silently underneath!
    stepRaf(100);
    advanceRaf(2600, 50);
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), '1');
    assert.equal(api.getState().whiteCovered, true);
    assert.equal(doc.documentElement.getAttribute(uiMod.INTRO_GATE_ATTR), null);

    // Complete intro (no cat)
    advanceRaf(6000, 50);
    assert.equal(api.getState().introActive, false);
    assert.equal(api.getState().catMounted, false);

    // Toggle showCat -> true via Quick Settings popover (opened by right-clicking Clawd!)
    crabHit.dispatchEvent({ type: 'contextmenu', clientX: 900, clientY: 600 });
    const pop = doc.querySelector('.ag-gc-settings-pop');
    assert.ok(pop, 'Right-clicking Clawd should open Quick Settings popover');
    const showCatRow = pop.querySelector('[data-row-key="showCat"]');
    showCatRow.dispatchEvent({ type: 'click' });
    assert.equal(api.getState().settings.showCat, true);
    assert.equal(api.getState().catMounted, true);
    assert.deepEqual(persisted[0], { showCat: true });

    // Verify enableDrag: false keeps cat data-drag-enabled="0", then enable it live
    const catRoot = doc.querySelector('.ag-gc-gemini-cat');
    assert.equal(catRoot.getAttribute('data-drag-enabled'), '0');
    api.setSetting('enableDrag', true);
    assert.equal(catRoot.getAttribute('data-drag-enabled'), '1');
    assert.deepEqual(persisted[1], { enableDrag: true });

    // Verify replayIntro works even when enableIntro is false and re-engages waiting gate
    api.setSetting('enableIntro', false);
    assert.equal(api.replayIntro(), true);
    assert.equal(api.getState().introActive, true);
    assert.equal(doc.documentElement.getAttribute(uiMod.INTRO_GATE_ATTR), 'waiting');
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), null);
  } finally {
    api.destroy();
  }
  assert.equal(doc.querySelector('.ag-gc-gemini-cat'), null);
  assert.equal(doc.querySelector('.ag-gc-settings-pop'), null);
  assert.equal(doc.querySelector('.ag-gc-intro-overlay'), null);
  assert.equal(doc.documentElement.getAttribute(uiMod.INTRO_GATE_ATTR), null);
  assert.equal(win.__agGcIntroWhiteCovered, true);
});

test('cat-teardown-transition runs 5 acts with 7 white 极其, 12 deep-purple 对不起, and switches style after code-ocean cover', () => {
  const { win, doc, stepRaf, advanceRaf } = createMockEnv({ withClawd: true, withCsStyle: true });
  const origSetAttr = doc.documentElement.setAttribute;
  assert.equal(teardownMod.canRunTeardown(win, doc), true);
  assert.equal(teardownMod.WHITE_JIQI_SLOTS.length, 7);
  assert.equal(teardownMod.DEEP_PURPLE_SORRY_SLOTS.length, 12);

  let switched = 0;
  let finished = 0;
  const handle = teardownMod.playCatTeardownTransition({
    window: win,
    document: doc,
    catMod,
    showCat: true,
    onStyleSwitchReady: () => { switched += 1; },
    onFinish: () => { finished += 1; },
  });
  assert.ok(handle && handle.active);
  assert.equal(doc.documentElement.getAttribute(teardownMod.ACTIVE_CAT_ATTR), '1');

  // Frame 0 + 3s stutter MUST NOT prematurely switch style before code ocean covers screen!
  stepRaf(1000);
  stepRaf(4000);
  assert.equal(switched, 0);

  // Advance just past CODE_FULL (3.40s) + 1 commit frame -> style switch fires!
  advanceRaf(3550, 50);
  assert.equal(switched, 1);

  // Advance through 3+3 claw rips, X-slash paper tear, and in-place starlight blink-hop to completion
  advanceRaf(4600, 50);
  assert.equal(finished, 1);
  assert.equal(handle.active, false);
  assert.equal(doc.querySelector('.ag-gc-teardown-overlay'), null);
  assert.equal(doc.documentElement.getAttribute(teardownMod.ACTIVE_CAT_ATTR), null);
});

test('bottom-right hidden slider toggles Studio -> Native (Cat teardown) and Native -> Studio (Clawd intro) preserving both mascots', () => {
  const { win, doc, stepRaf, advanceRaf } = createMockEnv({ withClawd: true, withCsStyle: true });
  const origSetAttr = doc.documentElement.setAttribute;
  const api = uiMod.initGeminiCompanion(
    { showCat: true, enableDrag: true, enableIntro: false },
    { window: win, document: doc, catMod, introMod, teardownMod },
  );

  try {
    assert.equal(api.getState().styleMode, 'studio');
    assert.equal(api.getState().styleDockMounted, true);
    assert.equal(api.getState().catMounted, true);
    assert.equal(api.getState().clawdHooked, true);

    const track = doc.querySelector('.ag-gc-style-dock-track');
    assert.ok(track, 'Bottom-right hidden style toggle track should mount when Claude Studio is present');
    assert.equal(track.getAttribute('data-side'), 'right');

    // Click slider (Studio -> Native): plays Cat teardown animation!
    track.dispatchEvent({ type: 'click' });
    assert.equal(api.getState().teardownActive, true);
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), '1', 'Style stays studio until code ocean fills screen');

    // Advance past CODE_FULL -> switches ONLY style to native while keeping both mascots mounted!
    stepRaf(100);
    advanceRaf(3600, 50);
    assert.equal(api.getState().styleMode, 'native');
    assert.equal(doc.documentElement.getAttribute(uiMod.STYLE_MODE_ATTR), 'native');
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), null);
    assert.equal(track.getAttribute('data-side'), 'left');

    // Unmodified Claude Studio poll cycle attempting to re-apply data-ag-cs-style must be
    // blocked synchronously so forced style recalc cannot cause home logo bounce on Windows!
    doc.documentElement.setAttribute('data-ag-cs-style', '1');
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), null);
    doc.documentElement.setAttribute('data-ag-cs-palette', 'claude');
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-palette'), 'claude');

    // Finish teardown animation
    advanceRaf(4600, 50);
    assert.equal(api.getState().teardownActive, false);
    assert.equal(api.getState().catMounted, true);
    assert.equal(api.getState().clawdHooked, true);

    // Click slider again (Native -> Studio): plays Clawd switch intro (pre-dash + knock tumble + 6-act intro)!
    track.dispatchEvent({ type: 'click' });
    assert.equal(api.getState().introActive, true);
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), null);
    assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CRAB_ATTR), '1', 'Switch intro hides live Clawd immediately for Canvas dash-out');

    // HUD top/bottom bars must NOT be hidden by intro waiting CSS rules!
    const allCss = doc.querySelectorAll('style').map((s) => s.textContent || '').join('\n');
    assert.equal(allCss.includes('.ag-cs-hud-top-bar'), false, 'HUD top bar must stay visible during transitions');
    assert.equal(allCss.includes('.ag-cs-hud-bottom-bar'), false, 'HUD bottom bar must stay visible during transitions');

    // Advance 2600ms: still before WHITE_FULL due to 0.62s pre-dash exit!
    stepRaf(200);
    advanceRaf(2600, 50);
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), null);

    // Advance past PRE_DASH_DUR (0.62s) + WHITE_FULL (2.46s) + 1 commit frame -> restores studio style behind white cover!
    advanceRaf(700, 50);
    assert.equal(api.getState().styleMode, 'studio');
    assert.equal(doc.documentElement.getAttribute(uiMod.STYLE_MODE_ATTR), null);
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), '1');
    assert.equal(track.getAttribute('data-side'), 'right');

    // Finish switch intro cleanly
    advanceRaf(8000, 50);
    assert.equal(api.getState().introActive, false);
    assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CRAB_ATTR), null);
    assert.equal(doc.documentElement.getAttribute(introMod.ACTIVE_CAT_ATTR), null);

    // Disabling enableStyleSwitch hides bottom-right dock and cleanly restores studio style if native!
    api.setStyleMode('native', { animate: false });
    assert.equal(api.getState().styleMode, 'native');
    api.setSetting('enableStyleSwitch', false);
    assert.equal(api.getState().styleDockMounted, false);
    assert.equal(doc.querySelector('.ag-gc-style-dock'), null);
  assert.equal(doc.documentElement.setAttribute, origSetAttr);
    assert.equal(api.getState().styleMode, 'studio');
    assert.equal(doc.documentElement.getAttribute('data-ag-cs-style'), '1');

    // Re-enabling enableStyleSwitch immediately re-mounts bottom-right dock
    api.setSetting('enableStyleSwitch', true);
    assert.equal(api.getState().styleDockMounted, true);
    assert.ok(doc.querySelector('.ag-gc-style-dock'));
  } finally {
    api.destroy();
  }
  assert.equal(doc.querySelector('.ag-gc-style-dock'), null);
  assert.equal(doc.documentElement.setAttribute, origSetAttr);
});

test('ui-runtime works standalone (solo mode) when Claude Studio is not installed', () => {
  const { win, doc } = createMockEnv({ withClawd: false, withCsStyle: false });
  const api = uiMod.initGeminiCompanion(
    { showCat: true, enableDrag: true, enableIntro: false },
    { window: win, document: doc, catMod, introMod },
  );

  assert.equal(api.getState().introActive, false);
  assert.equal(api.getState().catMounted, true);
  assert.equal(api.getState().clawdHooked, false);
  const catRoot = doc.querySelector('.ag-gc-gemini-cat');
  assert.equal(catRoot.getAttribute('data-solo'), '1');

  // Alt+Shift+G toggles settings popover
  doc.dispatchEvent({ type: 'keydown', altKey: true, shiftKey: true, key: 'G' });
  assert.ok(doc.querySelector('.ag-gc-settings-pop'));
  doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
  assert.equal(doc.querySelector('.ag-gc-settings-pop'), null);

  api.destroy();
});

test('plugin/mcp-host.js answers MCP initialize & tools/list with 0 tools and exits cleanly on EOF', async () => {
  const child = spawn(process.execPath, [path.join(ROOT, 'plugin', 'mcp-host.js')], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', AG_CDP_PORT: '1' },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const responses = [];
  let buf = '';
  child.stdout.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    const lines = buf.split('\n');
    buf = lines.pop() || '';
    for (const line of lines) {
      if (line.trim()) responses.push(JSON.parse(line));
    }
  });

  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('MCP host timed out')), 4000);
    const check = setInterval(() => {
      if (responses.length >= 2) {
        clearInterval(check);
        clearTimeout(timer);
        resolve();
      }
    }, 25);
  });

  assert.equal(responses[0].id, 1);
  assert.equal(responses[0].result.serverInfo.name, 'agy-gemini-companion-host');
  assert.equal(responses[1].id, 2);
  assert.deepEqual(responses[1].result.tools, []);

  const exitCode = await new Promise((resolve) => {
    child.once('exit', (code) => resolve(code));
    child.stdin.end();
  });
  assert.equal(exitCode, 0);
});

test('dense code backdrops in teardown & intro fill full viewport width on narrow Windows monospace fonts', () => {
  const W = 1920;
  const { win, doc, stepRaf, advanceRaf } = createMockEnv({ withClawd: true, withCsStyle: true });
  win.innerWidth = W;
  win.innerHeight = 1080;

  // Track every dense full-row fillText width assuming Consolas advance (~0.55 * fontSize)
  const measuredDenseWidths = [];
  const origCreateElement = doc.createElement.bind(doc);
  doc.createElement = (tag) => {
    const el = origCreateElement(tag);
    if (String(tag).toLowerCase() === 'canvas') {
      const origGetContext = el.getContext.bind(el);
      el.getContext = (kind) => {
        const ctx = origGetContext(kind);
        if (!ctx) return ctx;
        const parseFs = (f) => {
          const m = String(f || '').match(/(\d+(?:\.\d+)?)px/);
          return m ? Number(m[1]) : 11;
        };
        ctx.measureText = (text) => ({ width: String(text || '').length * parseFs(ctx.font) * 0.55 });
        const origFillText = ctx.fillText.bind(ctx);
        ctx.fillText = (text, x, y) => {
          const s = String(text || '');
          if (s.length >= 40) {
            measuredDenseWidths.push({
              x,
              width: s.length * parseFs(ctx.font) * 0.55,
              right: x + s.length * parseFs(ctx.font) * 0.55,
              font: ctx.font,
            });
          }
          return origFillText(text, x, y);
        };
        return ctx;
      };
    }
    return el;
  };

  // 1. Verify teardown Layer 1 dense code matrix fills full 1920px width
  const td = teardownMod.playCatTeardownTransition({ window: win, document: doc, catMod, showCat: true });
  stepRaf(100);
  advanceRaf(200, 50);
  const tdRows = measuredDenseWidths.splice(0);
  assert.ok(tdRows.length > 40, 'Teardown should bake dense background code rows');
  assert.ok(
    tdRows.every((r) => r.right >= W),
    `Expected every teardown dense row to reach >= ${W}px, got min ${Math.min(...tdRows.map((r) => r.right))}`,
  );
  td.cancel();

  // 2. Verify intro frostCanvas + 3 white code rain layers all fill full 1920px width
  const intro = introMod.playIntroTransition({ window: win, document: doc, catMod, showCat: true });
  stepRaf(100);
  advanceRaf(1500, 50);
  const introRows = measuredDenseWidths.splice(0);
  assert.ok(introRows.length > 120, 'Intro should bake frost + 3 dense white code layers');
  assert.ok(
    introRows.every((r) => r.right >= W),
    `Expected every intro dense row to reach >= ${W}px, got min ${Math.min(...introRows.map((r) => r.right))}`,
  );
  intro.cancel();
});
