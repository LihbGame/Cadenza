import { spawn } from 'child_process';

const vite = spawn('npx', ['vite', '--port', '5173'], {
  stdio: 'inherit',
  shell: true,
});

const waitAndLaunch = spawn(
  'npx',
  ['wait-on', 'http://localhost:5173'],
  { stdio: 'inherit', shell: true }
);

waitAndLaunch.on('exit', (code) => {
  if (code !== 0) return;
  const electron = spawn('npx', ['electron', '.'], {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, VITE_DEV_SERVER_URL: 'http://localhost:5173' },
  });
  electron.on('exit', () => {
    vite.kill();
    process.exit(0);
  });
});
