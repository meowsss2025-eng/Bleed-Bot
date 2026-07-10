import { PermissionFlagsBits } from "discord.js";
import type { Message } from "discord.js";
import type { PrefixCommand, ExtendedClient } from "../../types.js";
import { bleedEmbed, successEmbed, errorEmbed } from "../../utils/embed.js";
import { getCustomCommands, addCustomCommand, removeCustomCommand } from "../../utils/storage.js";
import { getPrefix } from "../../utils/storage.js";

// Allow spaces so multi-word phrases like "what am i listening to" work
const KEYWORD_REGEX = /^[a-z0-9 _-]{1,64}$/;

const customcmdCommand: PrefixCommand = {
  name: "customcmd",
  aliases: ["cc", "cmd"],
  description: "Manage custom commands that display your Spotify now-playing.",
  usage: "customcmd <add <keyword> | remove <keyword> | list>",

  async execute(message: Message, args: string[], _client: ExtendedClient): Promise<void> {
    if (!message.guild) {
      await message.reply({ embeds: [errorEmbed("This command can only be used in a server.")] });
      return;
    }

    const sub = args[0]?.toLowerCase();
    const guildId = message.guild.id;
    const prefix = getPrefix(guildId);

    // ── list ──────────────────────────────────────────────────────────────
    if (!sub || sub === "list") {
      const cmds = getCustomCommands(guildId);
      if (cmds.length === 0) {
        await message.reply({
          embeds: [
            bleedEmbed({
              description: `No custom commands yet. Add one with \`${prefix}customcmd add <keyword>\``,
            }),
          ],
        });
        return;
      }

      await message.reply({
        embeds: [
          bleedEmbed({
            title: "Custom Commands",
            description: cmds.map((k) => `\`${prefix}${k}\` → Spotify now-playing`).join("\n"),
            footer: `${cmds.length} command${cmds.length === 1 ? "" : "s"}`,
          }),
        ],
      });
      return;
    }

    // ── add ───────────────────────────────────────────────────────────────
    if (sub === "add") {
      if (!message.member?.permissions.has(PermissionFlagsBits.ManageGuild)) {
        await message.reply({
          embeds: [errorEmbed("You need the **Manage Server** permission to add custom commands.")],
        });
        return;
      }

      const keyword = args[1]?.toLowerCase();
      if (!keyword) {
        await message.reply({
          embeds: [errorEmbed(`Provide a keyword. Usage: \`${prefix}customcmd add <keyword>\``)],
        });
        return;
      }

      if (!KEYWORD_REGEX.test(keyword)) {
        await message.reply({
          embeds: [
            errorEmbed(
              "Keywords must be 1-32 characters and contain only letters, numbers, `_`, or `-`."
            ),
          ],
        });
        return;
      }

      const existing = getCustomCommands(guildId);
      if (existing.includes(keyword)) {
        await message.reply({
          embeds: [errorEmbed(`\`${prefix}${keyword}\` already exists.`)],
        });
        return;
      }

      if (existing.length >= 25) {
        await message.reply({
          embeds: [errorEmbed("You can have at most **25** custom commands per server.")],
        });
        return;
      }

      addCustomCommand(guildId, keyword);
      await message.reply({
        embeds: [
          successEmbed(
            `Custom command \`${prefix}${keyword}\` created — it will show your Spotify now-playing.`
          ),
        ],
      });
      return;
    }

    // ── remove ────────────────────────────────────────────────────────────
    if (sub === "remove" || sub === "delete" || sub === "del") {
      if (!message.member?.permissions.has(PermissionFlagsBits.ManageGuild)) {
        await message.reply({
          embeds: [
            errorEmbed("You need the **Manage Server** permission to remove custom commands."),
          ],
        });
        return;
      }

      const keyword = args[1]?.toLowerCase();
      if (!keyword) {
        await message.reply({
          embeds: [
            errorEmbed(`Provide a keyword. Usage: \`${prefix}customcmd remove <keyword>\``),
          ],
        });
        return;
      }

      const existing = getCustomCommands(guildId);
      if (!existing.includes(keyword)) {
        await message.reply({
          embeds: [errorEmbed(`\`${prefix}${keyword}\` doesn't exist.`)],
        });
        return;
      }

      removeCustomCommand(guildId, keyword);
      await message.reply({
        embeds: [successEmbed(`Custom command \`${prefix}${keyword}\` removed.`)],
      });
      return;
    }

    // ── unknown ───────────────────────────────────────────────────────────
    await message.reply({
      embeds: [
        errorEmbed(
          `Unknown subcommand \`${sub}\`. Use \`add\`, \`remove\`, or \`list\`.`
        ),
      ],
    });
  },
};

export default customcmdCommand;
