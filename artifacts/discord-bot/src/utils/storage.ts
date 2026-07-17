import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { GuildConfig, UserConfig } from "../types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
// DATA_DIR env var lets a bundled/standalone build override the path at runtime.
// Default walks up from src/utils/ → package root → data/
const DATA_DIR = process.env.DATA_DIR
  ? join(process.env.DATA_DIR)
  : join(__dirname, "../../data");
const GUILD_FILE = join(DATA_DIR, "guild-configs.json");
const USER_FILE = join(DATA_DIR, "user-configs.json");

export const DEFAULT_PREFIX = ".";

function ensureDataDir(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

// ── Generic load/save ─────────────────────────────────────────────────────────

function loadFile<T>(path: string): Record<string, T> {
  ensureDataDir();
  if (!existsSync(path)) return {};
  try {
    return JSON.parse(readFileSync(path, "utf-8")) as Record<string, T>;
  } catch {
    return {};
  }
}

function saveFile<T>(path: string, data: Record<string, T>): void {
  ensureDataDir();
  writeFileSync(path, JSON.stringify(data, null, 2), "utf-8");
}

// ── Guild config ──────────────────────────────────────────────────────────────

export function getPrefix(guildId: string): string {
  return loadFile<GuildConfig>(GUILD_FILE)[guildId]?.prefix ?? DEFAULT_PREFIX;
}

export function setPrefix(guildId: string, prefix: string): void {
  const configs = loadFile<GuildConfig>(GUILD_FILE);
  configs[guildId] = { ...configs[guildId], prefix };
  saveFile(GUILD_FILE, configs);
}

export function resetPrefix(guildId: string): void {
  const configs = loadFile<GuildConfig>(GUILD_FILE);
  if (configs[guildId]) {
    configs[guildId]!.prefix = DEFAULT_PREFIX;
    saveFile(GUILD_FILE, configs);
  }
}

// ── User config ───────────────────────────────────────────────────────────────

export function getUserTimezone(userId: string): string | null {
  return loadFile<UserConfig>(USER_FILE)[userId]?.timezone ?? null;
}

export function setUserTimezone(userId: string, timezone: string): void {
  const configs = loadFile<UserConfig>(USER_FILE);
  configs[userId] = { ...configs[userId], timezone };
  saveFile(USER_FILE, configs);
}

// ── Spotify OAuth states (pending auth sessions) ─────────────────────────────

const STATES_FILE = join(DATA_DIR, "spotify-states.json");
const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface SpotifyState {
  userId: string;
  expiresAt: number;
}

export function saveSpotifyState(state: string, userId: string): void {
  ensureDataDir();
  const states = loadFile<SpotifyState>(STATES_FILE);
  states[state] = { userId, expiresAt: Date.now() + STATE_TTL_MS };
  saveFile(STATES_FILE, states);
}

// ── Custom commands (per guild, stored in guild-configs.json) ─────────────────

export function getCustomCommands(guildId: string): string[] {
  return loadFile<GuildConfig>(GUILD_FILE)[guildId]?.customCommands ?? [];
}

export function addCustomCommand(guildId: string, keyword: string): void {
  const configs = loadFile<GuildConfig>(GUILD_FILE);
  const entry = configs[guildId] ?? { prefix: DEFAULT_PREFIX, customCommands: [] };
  if (!entry.customCommands) entry.customCommands = [];
  if (!entry.customCommands.includes(keyword)) entry.customCommands.push(keyword);
  configs[guildId] = entry;
  saveFile(GUILD_FILE, configs);
}

export function removeCustomCommand(guildId: string, keyword: string): void {
  const configs = loadFile<GuildConfig>(GUILD_FILE);
  if (!configs[guildId]) return;
  configs[guildId]!.customCommands = (configs[guildId]!.customCommands ?? []).filter(
    (k) => k !== keyword
  );
  saveFile(GUILD_FILE, configs);
}
