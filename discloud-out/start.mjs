// Sets DATA_DIR so storage.ts resolves data/ relative to the app root,
// regardless of where the bundle file lives.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const __dir = resolve(fileURLToPath(import.meta.url), '..');
process.env.DATA_DIR = resolve(__dir, 'data');
await import('./bot.mjs');
