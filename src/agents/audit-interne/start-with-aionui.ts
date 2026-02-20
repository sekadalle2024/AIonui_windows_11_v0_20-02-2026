#!/usr/bin/env node

/**
 * Start Audit Interne LangGraph backend server
 * This server must be running for the microservice architecture to work
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverPath = path.join(__dirname, 'audit-server.ts');

console.log('🚀 Starting Audit Interne LangGraph backend...');
console.log('📍 Server: http://localhost:3456');

const server = spawn('npx', ['ts-node', serverPath], {
  stdio: 'inherit',
  shell: true,
});

server.on('error', (error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

server.on('exit', (code) => {
  if (code !== 0) {
    console.error(`❌ Server exited with code ${code}`);
  }
  process.exit(code || 0);
});

// Handle termination
process.on('SIGINT', () => {
  console.log('\n🛑 Stopping Audit Interne backend...');
  server.kill('SIGINT');
});

process.on('SIGTERM', () => {
  server.kill('SIGTERM');
});
