import { app } from './app';
import { env } from './config/env';
import { prisma } from './config/database';

const server = app.listen(env.PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${env.PORT}`);
  console.log(`📚 API Docs available at http://localhost:${env.PORT}/api-docs`);
  try {
    await prisma.$connect();
    console.log('✅ PostgreSQL database connected successfully');
  } catch (err) {
    console.error('❌ PostgreSQL connection failed:', err);
  }
});

async function shutdown(signal: string) {
  console.log(`\nReceived ${signal}. Closing server gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    console.log('Database connection closed.');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
