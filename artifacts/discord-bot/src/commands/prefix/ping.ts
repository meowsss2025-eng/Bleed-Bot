import type { Message } from "discord.js";
import type { PrefixCommand, ExtendedClient } from "../../types.js";
import { bleedEmbed } from "../../utils/embed.js";

const pingCommand: PrefixCommand = {
  name: "ping",
  description: "Check the bot's latency.",
  usage: "ping",

  async execute(message: Message, _args: string[], client: ExtendedClient): Promise<void> {
    const sent = await message.reply({
      embeds: [bleedEmbed({ description: "Pinging..." })],
    });

    const roundtrip = sent.createdTimestamp - message.createdTimestamp;
    const ws = client.ws.ping;

    await sent.edit({
      embeds: [
        bleedEmbed({
          description: `🏓 Pong!\n\n**Roundtrip:** \`${roundtrip}ms\`\n**WebSocket:** \`${ws}ms\``,
        }),
      ],
    });
  },
};

export default pingCommand;
