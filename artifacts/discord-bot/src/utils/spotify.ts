/**
 * Shared Spotify now-playing display logic.
 * Used by both the `.spotify` prefix command and custom keyword triggers.
 */
import { ActivityType } from "discord.js";
import type { Message, GuildMember } from "discord.js";
import { bleedEmbed, errorEmbed } from "./embed.js";

export async function showSpotify(message: Message, member: GuildMember): Promise<void> {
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
    progressBar = `\`${formatMs(elapsed)}\` ${bar} \`${formatMs(total)}\``;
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
}

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}
