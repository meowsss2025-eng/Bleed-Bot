/**
 * Run this once to register slash commands with Discord:
 *   pnpm --filter @workspace/discord-bot run deploy
 */
import { REST, Routes } from "discord.js";
import echo from "./commands/slash/echo.js";

const token = process.env.DISCORD_TOKEN;
if (!token) throw new Error("DISCORD_TOKEN is not set");

// Extract application ID from token (first segment before the first dot)
// Format: <app_id>.<epoch>.<hmac>
const applicationId = Buffer.from(token.split(".")[0]!, "base64").toString("utf-8");

const commands = [echo.data.toJSON()];

const rest = new REST({ version: "10" }).setToken(token);

console.log(`[bleed] Registering ${commands.length} slash command(s)...`);

try {
  await rest.put(Routes.applicationCommands(applicationId), { body: commands });
  console.log("[bleed] Slash commands registered globally ✓");
} catch (err) {
  console.error("[bleed] Failed to register slash commands:", err);
  process.exit(1);
}
