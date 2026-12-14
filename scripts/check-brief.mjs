// Keep complete local output for diagnosis and print only the useful summary.
import { spawnSync } from 'node:child_process';
import { closeSync, mkdirSync, openSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'work/checks';
mkdirSync(dir, { recursive: true });
const checks = ['typecheck', 'test', 'build', 'test:pages', 'test:mobile'];
for (const name of checks) {
  const log = join(dir, name.replace(':', '-') + '.log');
  const fd = openSync(log, 'w', 0o600);
  const started = Date.now();
  const result = spawnSync(process.execPath, [process.env.npm_execpath, name], { stdio: ['ignore', fd, fd] });
  closeSync(fd);
  const lines = readFileSync(log, 'utf8')
    .replace(/\x1b\[[0-9;]*m/g, '')
    .split(/\r?\n/);
  if (result.status !== 0) {
    console.error(name + ' failed. Full log in ' + log);
    if (result.error) console.error(result.error.message);
    const errors = lines.filter((line) => /error TS|Error:|^✖|^not ok|^\s*\d+\) \[|^\s*✘/.test(line));
    for (const line of errors.length ? errors.slice(0, 12) : lines.slice(-12))
      console.error(line.slice(0, 300));
    process.exit(result.status || 1);
  }
  const count = lines.findLast((line) => /^(?:ℹ pass |# pass |\s*\d+ passed)/.test(line));
  console.log('PASS ' + name + ' · ' + (count?.trim() || Math.round((Date.now() - started) / 1000) + 's'));
}
