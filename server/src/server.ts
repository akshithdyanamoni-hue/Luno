import 'dotenv/config';

import app from './app';
import { config } from './config/env';

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log('--------------------------------');
  console.log('       LUNO BACKEND');
  console.log('--------------------------------');
  console.log(`Server: http://localhost:${config.port}`);
  console.log(`Health: http://localhost:${config.port}/api/health`);
  console.log('--------------------------------');
});

server.on('error', (error) => {
  console.error('Failed to start the Luno backend:', error);
  process.exitCode = 1;
});
