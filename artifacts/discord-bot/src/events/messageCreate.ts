import type { Message, GuildMember } from "discord.js";
import type { ExtendedClient } from "../types.js";
import { getPrefix, getCustomCommands } from "../utils/storage.js";
import { errorEmbed } from "../utils/embed.js";
import { showSpotify } from "../utils/spotify.js";

export async function onMessageCreate(
  message: Message,
  client: ExtendedClient
): Promise<void> {
  // Ignore bots and DMs
  if (message.author.bot) return;
  if (!message.guild) return;

  const prefix = getPrefix(message.guild.id);

  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/\s+/);
  const commandName = args.shift()?.toLowerCase();
  if (!commandName) return;

  // ── Built-in prefix commands ──────────────────────────────────────────────
  const command =
    client.prefixCommands.get(commandName) ??
    client.prefixCommands.find((cmd) => cmd.aliases?.includes(commandName) ?? false);

  if (command) {
    try {
      await command.execute(message, args, client);
    } catch (err) {
      console.error(`[bleed] Error executing prefix command ${commandName}:`, err);
      await message
        .reply({ embeds: [errorEmbed("Something went wrong while executing that command.")] })
        .catch(() => undefined);
    }
    return;
  }

  // ── Custom commands → Spotify now-playing ────────────────────────────────
  const customCommands = getCustomCommands(message.guild.id);
  if (!customCommands.includes(commandName)) return;

  try {
    const member =
      message.guild.members.cache.get(message.author.id) ??
      await message.guild.members.fetch(message.author.id).catch(() => null);

    if (!member) {
      await message.reply({ embeds: [errorEmbed("Could not resolve your server member.")] });
      return;
    }

    await showSpotify(message, member as GuildMember);
  } catch (err) {
    console.error(`[bleed] Error executing custom command ${commandName}:`, err);
    await message
      .reply({ embeds: [errorEmbed("Something went wrong.")] })
      .catch(() => undefined);
  }
}
