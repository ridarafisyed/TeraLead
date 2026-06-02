import { createServer } from 'node:http';
import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { prisma } from './db/prisma.js';

const server = createServer(app);

server.listen(env.PORT, () => {
  logger.info(`Backend running on port ${env.PORT}`);
});

let isShuttingDown = false;

async function shutdown(signal: string) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  logger.info({ signal }, 'Shutting down backend');

  server.close(async (error) => {
    if (error) {
      logger.error({ err: error }, 'Failed to close HTTP server cleanly');
      process.exitCode = 1;
    }

    await prisma.$disconnect();
    process.exit();
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

process.on('unhandledRejection', (reason) => {
  logger.error({ err: reason }, 'Unhandled promise rejection');
});
