import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { GuildConfig } from "../types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "../../data");
const CONFIG_FILE = join(DATA_DIR, "guild-configs.json");

export const DEFAULT_PREFIX = ".";

function ensureDataDir(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadConfigs(): Record<string, GuildConfig> {
  ensureDataDir();
  if (!existsSync(CONFIG_FILE)) return {};
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, "utf-8")) as Record<string, GuildConfig>;
  } catch {
    return {};
  }
}

function saveConfigs(configs: Record<string, GuildConfig>): void {
  ensureDataDir();
  writeFileSync(CONFIG_FILE, JSON.stringify(configs, null, 2), "utf-8");
}

export function getPrefix(guildId: string): string {
  const configs = loadConfigs();
  return configs[guildId]?.prefix ?? DEFAULT_PREFIX;
}

export function setPrefix(guildId: string, prefix: string): void {
  const configs = loadConfigs();
  configs[guildId] = { ...configs[guildId], prefix };
  saveConfigs(configs);
}

export function resetPrefix(guildId: string): void {
  const configs = loadConfigs();
  if (configs[guildId]) {
    configs[guildId].prefix = DEFAULT_PREFIX;
    saveConfigs(configs);
  }
}
