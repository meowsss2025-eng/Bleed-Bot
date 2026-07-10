import type { Message, GuildMember } from "discord.js";
import type { PrefixCommand, ExtendedClient } from "../../types.js";
import { errorEmbed } from "../../utils/embed.js";
import { showSpotify } from "../../utils/spotify.js";

const spotifyCommand: PrefixCommand = {
  name: "spotify",
  aliases: ["sp", "nowplaying", "np"],
  description: "Show what someone is currently listening to on Spotify.",
  usage: "spotify [@user]",

  async execute(message: Message, args: string[], _client: ExtendedClient): Promise<void> {
    if (!message.guild) {
      await message.reply({ embeds: [errorEmbed("This command can only be used in a server.")] });
      return;
    }

    // Resolve target member — mention, ID, or self
    let member: GuildMember | null = null;

    const mention = message.mentions.members?.first();
    if (mention) {
      member = mention;
    } else if (args[0]) {
      const id = args[0].replace(/[<@!>]/g, "");
      member = await message.guild.members.fetch(id).catch(() => null);
    } else {
      member =
        message.guild.members.cache.get(message.author.id) ??
        (await message.guild.members.fetch(message.author.id).catch(() => null));
    }

    if (!member) {
      await message.reply({ embeds: [errorEmbed("Could not find that member.")] });
      return;
    }

    await showSpotify(message, member);
  },
};

export default spotifyCommand;
