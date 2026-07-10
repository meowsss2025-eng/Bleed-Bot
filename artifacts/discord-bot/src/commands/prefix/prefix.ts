import { PermissionFlagsBits } from "discord.js";
import type { Message } from "discord.js";
import type { PrefixCommand, ExtendedClient } from "../../types.js";
import { successEmbed, errorEmbed, bleedEmbed } from "../../utils/embed.js";
import { getPrefix, setPrefix, resetPrefix, DEFAULT_PREFIX } from "../../utils/storage.js";

const prefixCommand: PrefixCommand = {
  name: "prefix",
  description: "View or change the bot's command prefix for this server.",
  usage: "prefix [set <new_prefix> | reset | view]",

  async execute(message: Message, args: string[], _client: ExtendedClient): Promise<void> {
    if (!message.guild) {
      await message.reply({ embeds: [errorEmbed("This command can only be used in a server.")] });
      return;
    }

    const guildId = message.guild.id;
    const subcommand = args[0]?.toLowerCase();

    // ── view / no subcommand ──────────────────────────────────────────────
    if (!subcommand || subcommand === "view") {
      const current = getPrefix(guildId);
      await message.reply({
        embeds: [
          bleedEmbed({
            description: `The current prefix for **${message.guild.name}** is \`${current}\``,
          }),
        ],
      });
      return;
    }

    // ── set ───────────────────────────────────────────────────────────────
    if (subcommand === "set") {
      if (!message.member?.permissions.has(PermissionFlagsBits.ManageGuild)) {
        await message.reply({
          embeds: [errorEmbed("You need the **Manage Server** permission to change the prefix.")],
        });
        return;
      }

      const newPrefix = args[1];
      if (!newPrefix) {
        await message.reply({
          embeds: [errorEmbed("Please provide a new prefix. Usage: `prefix set <new_prefix>`")],
        });
        return;
      }

      if (newPrefix.length > 5) {
        await message.reply({
          embeds: [errorEmbed("Prefix cannot be longer than **5 characters**.")],
        });
        return;
      }

      setPrefix(guildId, newPrefix);
      await message.reply({
        embeds: [successEmbed(`Prefix updated to \`${newPrefix}\``)],
      });
      return;
    }

    // ── reset ─────────────────────────────────────────────────────────────
    if (subcommand === "reset") {
      if (!message.member?.permissions.has(PermissionFlagsBits.ManageGuild)) {
        await message.reply({
          embeds: [errorEmbed("You need the **Manage Server** permission to reset the prefix.")],
        });
        return;
      }

      resetPrefix(guildId);
      await message.reply({
        embeds: [successEmbed(`Prefix reset to the default: \`${DEFAULT_PREFIX}\``)],
      });
      return;
    }

    // ── unknown subcommand ────────────────────────────────────────────────
    await message.reply({
      embeds: [
        errorEmbed(
          `Unknown subcommand \`${subcommand}\`. Use \`set\`, \`reset\`, or \`view\`.`
        ),
      ],
    });
  },
};

export default prefixCommand;
