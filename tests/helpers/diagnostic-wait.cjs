// Fixed, database-free child used only to exercise the diagnostic supervisor deadline.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const config = JSON.parse(
  Buffer.from(process.argv.find((a) => a.startsWith('--config=')).slice(9), 'base64url').toString(
    'utf8',
  ),
);
assert.equal(process.argv.find((a) => a.startsWith('--run-id=')).slice(9), config.runId);
assert(/^[0-9a-f-]{36}$/.test(config.runId));
const root = path.resolve(__dirname, '../../.cache/e5-1');
assert(path.resolve(config.output).startsWith(root + path.sep));
fs.writeFileSync(
  path.join(config.output, 'waiting.json'),
  JSON.stringify({ runId: config.runId, pid: process.pid }),
);
// External supervisor must stop this process, not report a fabricated natural exit.
setInterval(() => {}, 1000);
