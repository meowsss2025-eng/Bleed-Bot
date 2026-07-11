import { Client, GatewayIntentBits, Collection, Partials } from "discord.js";
import type { ExtendedClient } from "./types.js";

// ── Commands ──────────────────────────────────────────────────────────────────
import echo from "./commands/slash/echo.js";
import prefixCommand from "./commands/prefix/prefix.js";
import spotifyCommand from "./commands/prefix/spotify.js";
import timezoneCommand from "./commands/prefix/timezone.js";
import customcmdCommand from "./commands/prefix/customcmd.js";
import pingCommand from "./commands/prefix/ping.js";
import helpCommand from "./commands/prefix/help.js";

// ── Events ────────────────────────────────────────────────────────────────────
import { onReady } from "./events/ready.js";
import { onInteractionCreate } from "./events/interactionCreate.js";
import { onMessageCreate } from "./events/messageCreate.js";

const token = process.env.DISCORD_TOKEN;
if (!token) throw new Error("DISCORD_TOKEN environment variable is not set.");

// ── Client setup ──────────────────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences,
  ],
  partials: [Partials.GuildMember],
}) as ExtendedClient;

client.slashCommands = new Collection();
client.prefixCommands = new Collection();

// ── Register slash commands ───────────────────────────────────────────────────
client.slashCommands.set(echo.data.name, echo);

// ── Register prefix commands ──────────────────────────────────────────────────
client.prefixCommands.set(prefixCommand.name, prefixCommand);
client.prefixCommands.set(spotifyCommand.name, spotifyCommand);
client.prefixCommands.set(timezoneCommand.name, timezoneCommand);
client.prefixCommands.set(customcmdCommand.name, customcmdCommand);
client.prefixCommands.set(pingCommand.name, pingCommand);
client.prefixCommands.set(helpCommand.name, helpCommand);

// ── Event listeners ───────────────────────────────────────────────────────────
client.once("clientReady", (readyClient) => onReady(readyClient));
client.on("interactionCreate", (interaction) => onInteractionCreate(interaction, client));
client.on("messageCreate", (message) => onMessageCreate(message, client));

// ── Login ─────────────────────────────────────────────────────────────────────
client.login(token).catch((err) => {
  console.error("[bleed] Failed to log in:", err);
  process.exit(1);
});
