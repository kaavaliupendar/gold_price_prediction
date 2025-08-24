// Script to start both the server and client using concurrently
import { spawn } from 'child_process';
import { platform } from 'os';

const isWindows = platform() === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

console.log('Starting the application (server + client)...');
console.log('The server will run on port 3001 and the client on port 5173');

// Use the dev script which now uses concurrently to start both server and client
const app = spawn(npmCmd, ['run', 'dev'], { stdio: 'inherit' });

// Handle process exit
app.on('close', (code) => {
  console.log(`Application process exited with code ${code}`);
  process.exit(code);
});

// Handle process errors
app.on('error', (err) => {
  console.error('Failed to start application:', err);
  process.exit(1);
});

// Handle SIGINT (Ctrl+C)
process.on('SIGINT', () => {
  console.log('\nGracefully shutting down...');
  app.kill();
  process.exit(0);
});

console.log('\nPress Ctrl+C to stop all processes\n');