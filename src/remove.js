// Stop watcher and cleanly remove Whale & Cat Companion from all Antigravity windows.
const fs = require('fs');
const cdp = require('./cdp');

function stopWatcher() {
  try {
    const raw = fs.readFileSync(cdp.PID_FILE, 'utf8').trim();
    const pid = parseInt(raw, 10);
    if (Number.isInteger(pid) && pid > 0) {
      try { process.kill(pid, 'SIGTERM'); } catch {}
    }
    try { fs.unlinkSync(cdp.PID_FILE); } catch {}
    return true;
  } catch {
    return false;
  }
}

async function removeFromAllWindows() {
  const ports = cdp.readActivePorts();
  let removedWindows = 0;
  for (const port of ports) {
    let pages = [];
    try { pages = await cdp.listPages(port); } catch { continue; }
    for (const page of pages) {
      try {
        const session = await cdp.CdpSession.connect(page.webSocketDebuggerUrl);
        try {
          await session.evaluate(cdp.REMOVE_EXPRESSION);
          removedWindows += 1;
        } finally {
          session.close();
        }
      } catch {}
    }
  }
  return removedWindows;
}

if (require.main === module) {
  (async () => {
    stopWatcher();
    const n = await removeFromAllWindows();
    console.log(`[agy-whale-cat-companion] Removed from ${n} window(s).`);
  })();
}

module.exports = { stopWatcher, removeFromAllWindows };
