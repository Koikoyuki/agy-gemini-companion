// Zero-dependency CDP & config helper for Gemini Companion (agy-gemini-companion).
// Requires Node >= 22 (uses built-in fetch and WebSocket).
const fs = require('fs');
const os = require('os');
const path = require('path');

const PLUGIN_NAME = 'agy-gemini-companion';
const PLUGIN_VERSION = '1.1.0';
const SETTING_BINDING = '__agGeminiCompanionSetting';
const IS_MAC = process.platform === 'darwin';
const IS_WIN = process.platform === 'win32';

const ROOT_DIR = path.resolve(__dirname, '..');
const APP_DATA = IS_MAC
  ? path.join(os.homedir(), 'Library', 'Application Support')
  : IS_WIN
  ? process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming')
  : process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');

function expandedPath(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  return raw.includes('${') ? '' : raw;
}

const PLUGIN_DATA_DIR = expandedPath(process.env.AGY_GEMINI_COMPANION_PLUGIN_DATA)
  ? path.resolve(expandedPath(process.env.AGY_GEMINI_COMPANION_PLUGIN_DATA))
  : null;
const STATE_DIR = expandedPath(process.env.AGY_GEMINI_COMPANION_STATE_DIR)
  ? path.resolve(expandedPath(process.env.AGY_GEMINI_COMPANION_STATE_DIR))
  : PLUGIN_DATA_DIR || ROOT_DIR;
const CONFIG_FILE = expandedPath(process.env.AGY_GEMINI_COMPANION_CONFIG)
  ? path.resolve(expandedPath(process.env.AGY_GEMINI_COMPANION_CONFIG))
  : path.join(STATE_DIR, 'config.json');
const PID_FILE = path.join(STATE_DIR, '.watch.pid');

const DEFAULT_CONFIG = Object.freeze({
  showCat: true,
  enableDrag: true,
  enableIntro: true,
  enableStyleSwitch: true,
});

const CONFIG_KEYS = Object.freeze(['showCat', 'enableDrag', 'enableIntro', 'enableStyleSwitch']);

const RUNTIME_PARTS = Object.freeze([
  'gemini-cat.js',
  'intro-transition.js',
  'cat-teardown-transition.js',
  'ui-runtime.js',
]);

function parseJsonText(raw) {
  return JSON.parse(String(raw).replace(/^\uFEFF/, ''));
}

function sanitizeConfig(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const out = { ...DEFAULT_CONFIG };
  for (const key of CONFIG_KEYS) {
    if (typeof src[key] === 'boolean') out[key] = src[key];
  }
  return out;
}

function validateConfigSetting(key, value) {
  return CONFIG_KEYS.includes(key) && typeof value === 'boolean';
}

function atomicWriteFileSync(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  try {
    fs.writeFileSync(tmpPath, content, 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch {
    try { fs.unlinkSync(tmpPath); } catch {}
    fs.writeFileSync(filePath, content, 'utf8');
  }
}

function readConfig(configPath = CONFIG_FILE) {
  try {
    if (fs.existsSync(configPath)) {
      return sanitizeConfig(parseJsonText(fs.readFileSync(configPath, 'utf8')));
    }
  } catch {}
  return { ...DEFAULT_CONFIG };
}

function saveConfig(patch, configPath = CONFIG_FILE) {
  const next = sanitizeConfig({ ...readConfig(configPath), ...(patch && typeof patch === 'object' ? patch : {}) });
  atomicWriteFileSync(configPath, JSON.stringify(next, null, 2) + '\n');
  return next;
}

function resolveHostPluginConfigPath({ env = process.env, homeDir = os.homedir() } = {}) {
  const override = expandedPath(env.AGY_GEMINI_COMPANION_HOST_CONFIG);
  return override ? path.resolve(override) : path.join(homeDir, '.gemini', 'config', 'config.json');
}

function createWatcherEnabledReader(configPath = resolveHostPluginConfigPath()) {
  let enabled = true;
  return () => {
    if (!configPath) return true;
    try {
      const cfg = parseJsonText(fs.readFileSync(configPath, 'utf8'));
      if (cfg && typeof cfg === 'object' && !Array.isArray(cfg)) {
        enabled = cfg.plugins?.[PLUGIN_NAME]?.enabled !== false;
      }
    } catch (err) {
      if (err && err.code === 'ENOENT') enabled = true;
    }
    return enabled;
  };
}

function resolvePortCandidates() {
  const list = [path.join(APP_DATA, 'Antigravity', 'DevToolsActivePort')];
  if (IS_WIN && process.env.LOCALAPPDATA) {
    list.push(path.join(process.env.LOCALAPPDATA, 'Antigravity', 'DevToolsActivePort'));
  }
  return list;
}

function readActivePorts() {
  if (process.env.AG_CDP_PORT) {
    const p = parseInt(process.env.AG_CDP_PORT, 10);
    return Number.isInteger(p) && p > 0 ? [p] : [];
  }
  const ports = [];
  const seen = new Set();
  for (const file of resolvePortCandidates()) {
    try {
      const text = fs.readFileSync(file, 'utf8');
      const port = parseInt(text.split(/\r?\n/)[0].trim(), 10);
      if (Number.isInteger(port) && port > 0 && !seen.has(port)) {
        seen.add(port);
        ports.push(port);
      }
    } catch {}
  }
  return ports;
}

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

function isLoopbackHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    return LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function isAntigravityPageTarget(t) {
  if (!t || typeof t !== 'object' || !t.webSocketDebuggerUrl) return false;
  const type = String(t.type || '').trim().toLowerCase();
  const url = String(t.url || '').trim();
  const title = String(t.title || '').trim();
  if (!url) return false;
  if (/^(?:devtools|chrome|chrome-extension|data|about|blob|view-source|vscode-webview|plugin|agy-favicon|agy-browser):/i.test(url)) return false;
  if (/sharedProcess\.html/i.test(url)) return false;
  if (/\bwcvbrowser\b/i.test(url) || /\bwcvbrowser\b/i.test(title)) return false;
  let pathname = url;
  try { pathname = new URL(url).pathname || ''; } catch {}
  if (/\/sidecars?\//i.test(pathname)) return false;
  if (type !== 'page') {
    return isLoopbackHttpUrl(url) && (
      /[?&]extension(?:View|Variant)=/i.test(url) ||
      /\/c\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?:[/?#]|$)/i.test(url)
    );
  }
  if (/^https?:/i.test(url)) return isLoopbackHttpUrl(url);
  return /^(?:file|vscode-file):\/\//i.test(url);
}

async function listPages(port) {
  const res = await fetch(`http://127.0.0.1:${port}/json/list`, {
    signal: AbortSignal.timeout(2000),
  });
  const targets = await res.json();
  return Array.isArray(targets) ? targets.filter(isAntigravityPageTarget) : [];
}

class CdpSession {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.closed = false;
    this.onClose = null;
    this.listeners = new Map();
    ws.addEventListener('message', (evt) => {
      let msg;
      try { msg = JSON.parse(evt.data); } catch { return; }
      if (msg.method) {
        for (const cb of this.listeners.get(msg.method) || []) cb(msg.params);
        return;
      }
      const p = msg.id && this.pending.get(msg.id);
      if (!p) return;
      this.pending.delete(msg.id);
      clearTimeout(p.timer);
      if (msg.error) p.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    });
    const handleClosed = () => {
      if (this.closed) return;
      this.closed = true;
      for (const p of this.pending.values()) {
        clearTimeout(p.timer);
        p.reject(new Error('CDP connection closed'));
      }
      this.pending.clear();
      if (this.onClose) this.onClose();
    };
    ws.addEventListener('close', handleClosed);
    ws.addEventListener('error', handleClosed);
  }

  static connect(wsUrl, timeoutMs = 3000) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      const timer = setTimeout(() => {
        try { ws.close(); } catch {}
        reject(new Error('CDP connect timeout'));
      }, timeoutMs);
      ws.addEventListener('open', () => { clearTimeout(timer); resolve(new CdpSession(ws)); }, { once: true });
      ws.addEventListener('error', () => { clearTimeout(timer); reject(new Error('CDP connect failed')); }, { once: true });
    });
  }

  send(method, params = {}, timeoutMs = 5000) {
    if (this.closed) return Promise.reject(new Error('CDP connection closed'));
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP ${method} timeout`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, cb) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(cb);
  }

  async evaluate(expression, awaitPromise = false) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result?.value;
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    try { this.ws.close(); } catch {}
  }
}

function readRuntimeBundle() {
  return RUNTIME_PARTS.map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
}

function computeHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function buildInjectExpression(customConfig) {
  const config = sanitizeConfig(customConfig || readConfig());
  const bundle = readRuntimeBundle();
  const codeHash = computeHash(bundle);
  const payload = { ...config, binding: SETTING_BINDING, codeHash };

  return `(() => {
    const l = globalThis.location;
    const p = (l?.protocol || '').toLowerCase();
    if (/^(about|blob|data|chrome(-extension)?|devtools|vscode-webview|plugin|agy-favicon):$/.test(p)) {
      return { version: ${JSON.stringify(PLUGIN_VERSION)}, status: 'skipped-non-host', state: null };
    }
    let status = 'ok';
    try {
      ${bundle}
      if (typeof globalThis.__agGcUiMain === 'function') {
        globalThis.__agGcUiMain(${JSON.stringify(payload)});
      }
    } catch (e) {
      status = 'error: ' + (e && e.message ? e.message : String(e));
      try { console.error('[agy-gemini-companion] init error:', e); } catch {}
    }
    const st = window.__agGeminiCompanion?.getState?.() || null;
    return { version: ${JSON.stringify(PLUGIN_VERSION)}, status, state: st };
  })()`;
}

function buildConfigExpression(customConfig, expectedHash = '') {
  const config = sanitizeConfig(customConfig || readConfig());
  const payload = { ...config, codeHash: expectedHash };
  return `(() => {
    const a = window.__agGeminiCompanion;
    const c = ${JSON.stringify(payload)};
    if (a && typeof a.refreshConfig === 'function' && (!c.codeHash || a.codeHash === c.codeHash)) {
      a.refreshConfig(c);
      return { version: ${JSON.stringify(PLUGIN_VERSION)}, status: 'refreshed', state: a.getState?.() || null };
    }
    return null;
  })()`;
}

const REMOVE_EXPRESSION = `(() => {
  try { window.__agGeminiCompanion?.destroy?.(); } catch {}
  delete window.__agGeminiCompanion;
  delete window.__agGcIntroPlayed;
  window.__agGcIntroWhiteCovered = true;
  delete globalThis.__agGcUiMain;
  delete globalThis.__agGcGeminiCat;
  delete globalThis.__agGcIntroTransition;
  delete globalThis.__agGcCatTeardown;
  const root = document.documentElement;
  if (root) {
    root.removeAttribute('data-ag-gc-intro-active');
    root.removeAttribute('data-ag-gc-intro-crab-hidden');
    root.removeAttribute('data-ag-gc-intro-cat-hidden');
    root.removeAttribute('data-ag-gc-intro-gate');
    root.removeAttribute('data-ag-gc-style-mode');
  }
  try {
    if (typeof window.dispatchEvent === 'function') {
      const ev = typeof CustomEvent === 'function'
        ? new CustomEvent('ag-gc-intro-reveal', { detail: { whiteCovered: true, reason: 'removed' } })
        : { type: 'ag-gc-intro-reveal', detail: { whiteCovered: true, reason: 'removed' } };
      window.dispatchEvent(ev);
      const smEv = typeof CustomEvent === 'function'
        ? new CustomEvent('ag-gc-style-mode', { detail: { mode: 'studio', reason: 'removed' } })
        : { type: 'ag-gc-style-mode', detail: { mode: 'studio', reason: 'removed' } };
      window.dispatchEvent(smEv);
    }
  } catch {}
  try { window.__agClaudeStudio?.refreshConfig?.(); } catch {}
  let removed = 0;
  document.querySelectorAll(
    '.ag-gc-gemini-cat, .ag-gc-intro-overlay, .ag-gc-teardown-overlay, .ag-gc-style-dock, .ag-gc-settings-pop, .ag-gc-pet-dust, style#ag-gc-gemini-cat-css, style#ag-gc-ui-css'
  ).forEach((el) => { el.remove(); removed += 1; });
  document.querySelectorAll('[data-ag-gc-positioned="1"]').forEach((el) => {
    el.removeAttribute('data-ag-gc-positioned');
    if (el.style.position === 'relative') el.style.position = '';
  });
  document.querySelectorAll('.ag-cs-crab[data-ag-gc-freedrag]').forEach((el) => {
    el.removeAttribute('data-ag-gc-freedrag');
    el.style.transform = '';
  });
  return { removed };
})()`;

module.exports = {
  PLUGIN_NAME,
  PLUGIN_VERSION,
  SETTING_BINDING,
  ROOT_DIR,
  STATE_DIR,
  CONFIG_FILE,
  PID_FILE,
  DEFAULT_CONFIG,
  CONFIG_KEYS,
  RUNTIME_PARTS,
  parseJsonText,
  sanitizeConfig,
  validateConfigSetting,
  atomicWriteFileSync,
  readConfig,
  saveConfig,
  resolveHostPluginConfigPath,
  createWatcherEnabledReader,
  readActivePorts,
  isAntigravityPageTarget,
  listPages,
  CdpSession,
  readRuntimeBundle,
  computeHash,
  buildInjectExpression,
  buildConfigExpression,
  REMOVE_EXPRESSION,
};
