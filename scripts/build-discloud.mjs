/**
 * Builds a Discloud-ready bundle of the Discord bot.
 * Output: discloud-out/  (zip this folder and upload to Discloud)
 */
import { build } from "esbuild";
import { rm, mkdir, writeFile, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const outDir = resolve(root, "discloud-out");

console.log("🧹 Cleaning discloud-out/...");
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await mkdir(resolve(outDir, "data"), { recursive: true });

// ── Bundle the bot ────────────────────────────────────────────────────────────
console.log("📦 Bundling bot...");
await build({
  entryPoints: [resolve(root, "artifacts/discord-bot/src/index.ts")],
  platform: "node",
  bundle: true,
  format: "esm",
  outfile: resolve(outDir, "bot.mjs"),
  // Keep discord.js external so Discloud installs it via npm
  external: [
    "discord.js",
    "bufferutil",
    "utf-8-validate",
    "*.node",
  ],
  logLevel: "info",
  // Provide __dirname / __filename for ESM output
  banner: {
    js: `
import { createRequire as __crReq } from 'node:module';
import { fileURLToPath as __ftu } from 'node:url';
import __nodePath from 'node:path';
globalThis.require = __crReq(import.meta.url);
globalThis.__filename = __ftu(import.meta.url);
globalThis.__dirname = __nodePath.dirname(globalThis.__filename);
`.trim(),
  },
});

// ── start.mjs — sets DATA_DIR then boots the bundle ──────────────────────────
await writeFile(
  resolve(outDir, "start.mjs"),
  `// Sets DATA_DIR so storage.ts resolves data/ relative to the app root,
// regardless of where the bundle file lives.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const __dir = resolve(fileURLToPath(import.meta.url), '..');
process.env.DATA_DIR = resolve(__dir, 'data');
await import('./bot.mjs');
`,
);

// ── discloud.config ───────────────────────────────────────────────────────────
await writeFile(
  resolve(outDir, "discloud.config"),
  `ID=toramui
MAIN=start.mjs
NAME=Toramui
DESCRIPTION=Toramui Discord Bot
VERSION=1.0.0
RAM=100
AUTORESTART=true
TYPE=bot
`,
);

// ── package.json (only runtime deps Discloud needs to install) ────────────────
await writeFile(
  resolve(outDir, "package.json"),
  JSON.stringify(
    {
      name: "toramui",
      version: "1.0.0",
      type: "module",
      main: "start.mjs",
      scripts: { start: "node start.mjs" },
      dependencies: {
        "discord.js": "^14.18.0",
      },
    },
    null,
    2,
  ),
);

// ── Empty data stubs so the folder exists in the zip ─────────────────────────
for (const name of ["guild-configs", "user-configs", "spotify-states", "spotify-tokens"]) {
  await writeFile(resolve(outDir, "data", `${name}.json`), "{}");
}

console.log("\n✅ Done! discloud-out/ is ready.");
console.log("   Zip it and upload to https://discloud.app\n");
console.log("   Required env vars to set in the Discloud dashboard:");
console.log("     DISCORD_TOKEN");
console.log("     SPOTIFY_CLIENT_ID");
console.log("     SPOTIFY_CLIENT_SECRET");
console.log("     SESSION_SECRET  (only if running with api-server)");
console.log("     PUBLIC_URL      (only if running with api-server)");
