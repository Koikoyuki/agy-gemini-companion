// Inject Whale & Cat Companion (agy-whale-cat-companion) into Antigravity windows over CDP.
//   node src/inject.js          one-shot inject
//   node src/inject.js --watch  daemon mode with auto-attach & config/code hot-reload
const fs = require('fs');
const path = require('path');
const cdp = require('./cdp');

const WATCH = process.argv.includes('--watch');
const FAST_POLL_MS = 350;
const POLL_MS = 1500;

function log(...args) {
  try { console.log('[agy-whale-cat-companion]', ...args); } catch {}
}

async function attachSettingBinding(session, onConfigSaved) {
  try {
    await session.send('Runtime.enable');
    await session.send('Runtime.addBinding', { name: cdp.SETTING_BINDING });
    session.on('Runtime.bindingCalled', (params) => {
      if (!params || params.name !== cdp.SETTING_BINDING) return;
      try {
        const msg = JSON.parse(String(params.payload || '{}'));
        if (!msg || typeof msg !== 'object') return;
        const patch = {};
        for (const k of cdp.CONFIG_KEYS) {
          if (cdp.validateConfigSetting(k, msg[k])) patch[k] = msg[k];
        }
        if (Object.keys(patch).length) {
          const saved = cdp.saveConfig(patch);
          if (onConfigSaved) onConfigSaved(saved);
        }
      } catch {}
    });
  } catch {}
}

async function injectOnce() {
  const enabled = cdp.createWatcherEnabledReader();
  if (!enabled()) return { injected: 0 };
  const ports = cdp.readActivePorts();
  if (!ports.length) throw new Error('No Antigravity CDP port found (DevToolsActivePort missing).');

  const expr = cdp.buildInjectExpression();
  let injected = 0;
  for (const port of ports) {
    let pages = [];
    try { pages = await cdp.listPages(port); } catch { continue; }
    for (const page of pages) {
      const session = await cdp.CdpSession.connect(page.webSocketDebuggerUrl);
      try {
        const res = await session.evaluate(expr);
        if (res && res.status !== 'skipped-non-host') injected += 1;
      } finally {
        session.close();
      }
    }
  }
  log(`Injected into ${injected} window(s).`);
  return { injected };
}

async function runWatcher() {
  const enabled = cdp.createWatcherEnabledReader();
  const attached = new Map();
  let currentConfig = cdp.readConfig();
  let currentHash = cdp.computeHash(cdp.readRuntimeBundle());
  let injectExpr = cdp.buildInjectExpression(currentConfig);
  let configExpr = cdp.buildConfigExpression(currentConfig, currentHash);
  let shuttingDown = false;
  let busy = false;
  let pollTimer = null;

  cdp.atomicWriteFileSync(cdp.PID_FILE, String(process.pid));
  const releasePid = () => {
    try {
      if (fs.readFileSync(cdp.PID_FILE, 'utf8').trim() === String(process.pid)) {
        fs.unlinkSync(cdp.PID_FILE);
      }
    } catch {}
  };
  process.on('exit', releasePid);

  async function broadcastConfig(nextCfg) {
    currentConfig = nextCfg;
    injectExpr = cdp.buildInjectExpression(currentConfig);
    configExpr = cdp.buildConfigExpression(currentConfig, currentHash);
    for (const entry of attached.values()) {
      try {
        if (!entry.session.closed) await entry.session.evaluate(configExpr);
      } catch {}
    }
  }

  async function attachPage(page) {
    const key = page.id || page.webSocketDebuggerUrl;
    if (attached.has(key)) return;
    const session = await cdp.CdpSession.connect(page.webSocketDebuggerUrl);
    const entry = { key, page, session };
    attached.set(key, entry);
    session.onClose = () => attached.delete(key);

    await attachSettingBinding(session, (saved) => {
      broadcastConfig(saved).catch(() => {});
    });
    try {
      await session.send('Page.enable');
      await session.send('Page.addScriptToEvaluateOnNewDocument', { source: injectExpr });
      await session.evaluate(injectExpr);
    } catch {
      session.close();
      attached.delete(key);
    }
  }

  async function tick() {
    if (shuttingDown || busy) return;
    busy = true;
    try {
      if (!enabled()) {
        for (const entry of attached.values()) {
          try { await entry.session.evaluate(cdp.REMOVE_EXPRESSION); } catch {}
          entry.session.close();
        }
        attached.clear();
        return;
      }
      const ports = cdp.readActivePorts();
      for (const port of ports) {
        let pages = [];
        try { pages = await cdp.listPages(port); } catch { continue; }
        for (const page of pages) {
          if (shuttingDown) break;
          await attachPage(page).catch(() => {});
        }
      }
    } finally {
      busy = false;
      if (!shuttingDown) pollTimer = setTimeout(tick, attached.size === 0 ? FAST_POLL_MS : POLL_MS);
    }
  }

  let reloadTimer = null;
  const triggerReload = () => {
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(async () => {
      try {
        const nextCfg = cdp.readConfig();
        const nextHash = cdp.computeHash(cdp.readRuntimeBundle());
        const codeChanged = nextHash !== currentHash;
        currentConfig = nextCfg;
        currentHash = nextHash;
        injectExpr = cdp.buildInjectExpression(currentConfig);
        configExpr = cdp.buildConfigExpression(currentConfig, currentHash);
        for (const entry of attached.values()) {
          if (entry.session.closed) continue;
          try {
            await entry.session.evaluate(codeChanged ? injectExpr : configExpr);
          } catch {}
        }
      } catch {}
    }, 180);
  };

  let srcWatcher = null;
  let cfgWatcher = null;
  let hostCfgWatcher = null;
  try { srcWatcher = fs.watch(__dirname, (_, f) => { if (f && /\.js$/i.test(f)) triggerReload(); }); } catch {}
  try {
    const cfgDir = path.dirname(cdp.CONFIG_FILE);
    fs.mkdirSync(cfgDir, { recursive: true });
    cfgWatcher = fs.watch(cfgDir, (_, f) => { if (f === path.basename(cdp.CONFIG_FILE)) triggerReload(); });
  } catch {}
  try {
    const hostCfgPath = cdp.resolveHostPluginConfigPath();
    if (hostCfgPath) {
      hostCfgWatcher = fs.watch(path.dirname(hostCfgPath), (_, f) => {
        if (f === path.basename(hostCfgPath)) triggerReload();
      });
    }
  } catch {}

  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    clearTimeout(pollTimer);
    clearTimeout(reloadTimer);
    try { srcWatcher?.close(); } catch {}
    try { cfgWatcher?.close(); } catch {}
    try { hostCfgWatcher?.close(); } catch {}
    for (const entry of attached.values()) entry.session.close();
    attached.clear();
    releasePid();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  tick();
}

if (require.main === module) {
  if (WATCH) {
    runWatcher().catch((err) => {
      console.error('[agy-whale-cat-companion] watcher error:', err.message);
      process.exit(1);
    });
  } else {
    injectOnce().catch((err) => {
      console.error('[agy-whale-cat-companion] inject error:', err.message);
      process.exit(1);
    });
  }
}

module.exports = { injectOnce, runWatcher };
