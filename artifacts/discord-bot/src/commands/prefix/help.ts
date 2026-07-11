import type { Message } from "discord.js";
import type { PrefixCommand, ExtendedClient } from "../../types.js";
import { bleedEmbed } from "../../utils/embed.js";
import { getPrefix } from "../../utils/storage.js";

const helpCommand: PrefixCommand = {
  name: "help",
  description: "Shows all available commands.",
  usage: "help",

  async execute(message: Message, _args: string[], _client: ExtendedClient): Promise<void> {
    const p = message.guild ? getPrefix(message.guild.id) : ".";

    const embed = bleedEmbed({
      title: "Commands",
      fields: [
        {
          name: "General",
          value: [
            `\`${p}ping\` — Check the bot's latency`,
            `\`${p}help\` — Show this message`,
          ].join("\n"),
          inline: false,
        },
        {
          name: "Spotify",
          value: [
            `\`${p}spotify\` — Show what you're playing`,
            `\`${p}spotify @user\` — Show what someone else is playing`,
            `\`${p}spotify connect\` — Link your Spotify account`,
            `\`${p}spotify disconnect\` — Unlink your Spotify account`,
          ].join("\n"),
          inline: false,
        },
        {
          name: "Timezone",
          value: [
            `\`${p}timezone set <tz>\` — Save your timezone (e.g. \`America/New_York\`)`,
            `\`${p}timezone set @user <tz>\` — Set someone else's timezone (requires Manage Server)`,
            `\`${p}timezone\` — Show your current time`,
            `\`${p}timezone @user\` — Show someone else's time`,
            `\`${p}timezone list\` — List all saved timezones in the server`,
          ].join("\n"),
          inline: false,
        },
        {
          name: "Custom Commands",
          value: [
            `\`${p}customcmd add <word>\` — Make a word trigger your Spotify status`,
            `\`${p}customcmd remove <word>\` — Remove a trigger word`,
            `\`${p}customcmd list\` — List all trigger words`,
          ].join("\n"),
          inline: false,
        },
        {
          name: "Prefix",
          value: [
            `\`${p}prefix view\` — Show the current prefix`,
            `\`${p}prefix set <x>\` — Change the prefix`,
            `\`${p}prefix reset\` — Reset to default (\`.\`)`,
          ].join("\n"),
          inline: false,
        },
      ],
    });

    await message.reply({ embeds: [embed] });
  },
};

export default helpCommand;
