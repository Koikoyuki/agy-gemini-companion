// Zero-tool MCP Stdio lifecycle host for Gemini Companion (agy-gemini-companion).
// - Exposes 0 tools (`tools/list -> []`) so it consumes 0 context tokens.
// - Automatically starts & supervises `src/inject.js --watch` when Antigravity enables the plugin.
// - Cleanly tears down all DOM overlays & companions when the plugin is disabled or Antigravity exits.
const path = require('path');
const { spawn } = require('child_process');
const cdp = require('../src/cdp');
const { removeFromAllWindows } = require('../src/remove');

const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SUPPORTED_MCP_VERSIONS = new Set(['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']);
const DEFAULT_MCP_VERSION = '2025-03-26';

function handleMcpJsonRpcMessage(msg, version = cdp.PLUGIN_VERSION) {
  if (!msg || typeof msg !== 'object') return null;
  if (!Object.prototype.hasOwnProperty.call(msg, 'id') || msg.id === undefined) return null;

  const id = msg.id;
  const method = String(msg.method || '');

  if (method === 'initialize') {
    const reqVer = String(msg.params?.protocolVersion || '').trim();
    const protocolVersion = SUPPORTED_MCP_VERSIONS.has(reqVer) ? reqVer : DEFAULT_MCP_VERSION;
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: 'agy-gemini-companion-host', version },
      },
    };
  }
  if (method === 'ping') return { jsonrpc: '2.0', id, result: {} };
  if (method === 'tools/list') return { jsonrpc: '2.0', id, result: { tools: [] } };
  if (method === 'resources/list') return { jsonrpc: '2.0', id, result: { resources: [] } };
  if (method === 'resources/templates/list') return { jsonrpc: '2.0', id, result: { resourceTemplates: [] } };
  if (method === 'prompts/list') return { jsonrpc: '2.0', id, result: { prompts: [] } };
  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

function startHost() {
  let watcherChild = null;
  let shuttingDown = false;

  function spawnWatcher() {
    if (shuttingDown) return;
    watcherChild = spawn(process.execPath, [path.join(PLUGIN_ROOT, 'src', 'inject.js'), '--watch'], {
      cwd: PLUGIN_ROOT,
      env: process.env,
      stdio: 'ignore',
      windowsHide: true,
    });
    watcherChild.on('exit', () => {
      watcherChild = null;
      if (!shuttingDown) setTimeout(spawnWatcher, 2500);
    });
  }

  async function shutdown(cleanupDom) {
    if (shuttingDown) return;
    shuttingDown = true;
    if (watcherChild) {
      try { watcherChild.kill('SIGTERM'); } catch {}
      watcherChild = null;
    }
    if (cleanupDom) {
      try { await removeFromAllWindows(); } catch {}
    }
    process.exit(0);
  }

  // Framing supports both newline-delimited JSON and Content-Length headers
  let buf = Buffer.alloc(0);
  function sendResponse(obj) {
    if (!obj) return;
    try {
      process.stdout.write(JSON.stringify(obj) + '\n');
    } catch {}
  }

  process.stdin.on('data', (chunk) => {
    buf = Buffer.concat([buf, Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)]);
    while (buf.length > 0) {
      const str = buf.toString('utf8');
      const headerEnd = str.indexOf('\r\n\r\n');
      if (str.startsWith('Content-Length:') && headerEnd !== -1) {
        const m = str.slice(0, headerEnd).match(/Content-Length:\s*(\d+)/i);
        const len = m ? parseInt(m[1], 10) : 0;
        const bodyStart = Buffer.byteLength(str.slice(0, headerEnd + 4), 'utf8');
        if (buf.length < bodyStart + len) break;
        const body = buf.slice(bodyStart, bodyStart + len).toString('utf8');
        buf = buf.slice(bodyStart + len);
        try { sendResponse(handleMcpJsonRpcMessage(JSON.parse(body))); } catch {}
      } else {
        const nl = buf.indexOf(10);
        if (nl === -1) break;
        const line = buf.slice(0, nl).toString('utf8').trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        try { sendResponse(handleMcpJsonRpcMessage(JSON.parse(line))); } catch {}
      }
    }
  });

  process.stdin.on('end', () => shutdown(true));
  process.stdin.on('close', () => shutdown(true));
  process.on('SIGINT', () => shutdown(false));
  process.on('SIGTERM', () => shutdown(false));

  spawnWatcher();
}

if (require.main === module) {
  startHost();
}

module.exports = { handleMcpJsonRpcMessage };
