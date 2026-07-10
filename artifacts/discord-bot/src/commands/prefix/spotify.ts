import { ActivityType } from "discord.js";
import type { Message, GuildMember } from "discord.js";
import type { PrefixCommand, ExtendedClient } from "../../types.js";
import { bleedEmbed, errorEmbed } from "../../utils/embed.js";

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
      member = message.guild.members.cache.get(message.author.id) ?? null;
    }

    if (!member) {
      await message.reply({ embeds: [errorEmbed("Could not find that member.") ]});
      return;
    }

    // Find Spotify activity in presence
    const spotifyActivity = member.presence?.activities.find(
      (a) => a.type === ActivityType.Listening && a.name === "Spotify"
    );

    if (!spotifyActivity) {
      const isSelf = member.id === message.author.id;
      await message.reply({
        embeds: [
          errorEmbed(
            isSelf
              ? "You're not listening to Spotify right now."
              : `**${member.displayName}** isn't listening to Spotify right now.`
          ),
        ],
      });
      return;
    }

    const track = spotifyActivity.details ?? "Unknown track";
    const artist = spotifyActivity.state?.replace(/;/g, ",") ?? "Unknown artist";
    const album = spotifyActivity.assets?.largeText ?? null;
    const albumArt = spotifyActivity.assets?.largeImageURL() ?? null;

    // Calculate progress bar
    let progressBar = "";
    if (spotifyActivity.timestamps?.start && spotifyActivity.timestamps?.end) {
      const start = spotifyActivity.timestamps.start.getTime();
      const end = spotifyActivity.timestamps.end.getTime();
      const now = Date.now();
      const elapsed = Math.max(0, now - start);
      const total = end - start;
      const pct = Math.min(elapsed / total, 1);
      const filled = Math.round(pct * 15);
      const bar = "█".repeat(filled) + "░".repeat(15 - filled);
      const elapsedFmt = formatMs(elapsed);
      const totalFmt = formatMs(total);
      progressBar = `\`${elapsedFmt}\` ${bar} \`${totalFmt}\``;
    }

    const embed = bleedEmbed({
      title: track,
      fields: [
        { name: "Artist", value: artist, inline: true },
        ...(album ? [{ name: "Album", value: album, inline: true }] : []),
        ...(progressBar ? [{ name: "Progress", value: progressBar, inline: false }] : []),
      ],
      footer: `${member.displayName}'s Spotify`,
    });

    if (albumArt) embed.setThumbnail(albumArt);

    await message.reply({ embeds: [embed] });
  },
};

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

export default spotifyCommand;
