import { spawn } from 'node:child_process';

const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Run this launcher with `npm run dev` so npm_execpath is available.');
const commands = [
  { name: 'api', args: ['run', 'dev:api'] },
  { name: 'web', args: ['run', 'dev:phase0', '--workspace', 'faaas-web'] }
];
const children = commands.map(({ name, args }) => {
  const child = spawn(process.execPath, [npmCli, ...args], { stdio: 'inherit', shell: false });
  child.on('exit', (code, signal) => {
    if (code !== 0 && code !== null) console.error(`${name} exited with code ${code}`);
    if (signal) console.error(`${name} exited after ${signal}`);
  });
  return child;
});

function stop(signal) {
  for (const child of children) if (child.exitCode === null) child.kill(signal);
}
process.on('SIGINT', () => stop('SIGINT'));
process.on('SIGTERM', () => stop('SIGTERM'));
await Promise.all(children.map(child => new Promise(resolve => child.once('exit', resolve))));
