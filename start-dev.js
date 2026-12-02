import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const services = [
  ['backend', ['run', 'dev']],
  ['frontend', ['run', 'dev']],
];

const children = services.map(([name, args]) => {
  const child = spawn(npm, args, {
    cwd: path.join(root, name),
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: process.env,
  });
  child.once('error', (error) => {
    console.error(`[PathSeeker] Could not start ${name}: ${error.message}`);
    shutdown(1);
  });
  child.once('exit', (code) => {
    if (shuttingDown) return;
    if (name === 'backend') {
      console.error(`[PathSeeker] API exited with code ${code ?? 1}; the frontend will remain available.`);
      return;
    }
    shutdown(code ?? 1);
  });
  return child;
});

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill('SIGTERM');
  }
  process.exitCode = code;
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
console.log('[PathSeeker] Starting frontend and API. Stop both with Ctrl+C.');
