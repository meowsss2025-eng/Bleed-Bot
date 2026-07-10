/**
 * Shared Spotify now-playing display logic.
 * Prefers the Spotify Web API (if user is connected), falls back to Discord presence.
 */
import { ActivityType } from "discord.js";
import type { Message, GuildMember } from "discord.js";
import { bleedEmbed, errorEmbed, Colors } from "./embed.js";
import { getCurrentlyPlaying, hasSpotifyConnected } from "./spotifyApi.js";

export async function showSpotify(message: Message, member: GuildMember): Promise<void> {
  const isSelf = member.id === message.author.id;

  // ── Spotify Web API path (connected account) ────────────────────────────
  console.log(`[spotify] connected=${hasSpotifyConnected(member.id)} presence=${!!member.presence} activities=${JSON.stringify(member.presence?.activities?.map(a => ({ name: a.name, type: a.type })))}`);
  if (hasSpotifyConnected(member.id)) {
    try {
      const track = await getCurrentlyPlaying(member.id);

      if (track === null) {
        // Confirmed 204 — nothing is playing right now
        await message.reply({
          embeds: [
            errorEmbed(
              isSelf
                ? "You're not playing anything on Spotify right now."
                : `**${member.displayName}** isn't playing anything on Spotify right now.`
            ),
          ],
        });
        return;
      }

      const { progressMs, durationMs } = track;
      const pct = Math.min(progressMs / durationMs, 1);
      const filled = Math.round(pct * 15);
      const bar = "█".repeat(filled) + "░".repeat(15 - filled);
      const progress = `\`${formatMs(progressMs)}\` ${bar} \`${formatMs(durationMs)}\``;

      const statusIcon = track.isPlaying ? "▶" : "⏸";

      const embed = bleedEmbed({
        title: `${statusIcon} ${track.name}`,
        fields: [
          { name: "Artist", value: track.artists, inline: true },
          { name: "Album", value: track.album, inline: true },
          { name: "Progress", value: progress, inline: false },
        ],
        footer: `${member.displayName}'s Spotify`,
      });

      if (track.albumArtUrl) embed.setThumbnail(track.albumArtUrl);
      embed.setURL(track.spotifyUrl);

      await message.reply({ embeds: [embed] });
      return;
    } catch {
      // Fall through to presence fallback
    }
  }

  // ── Discord presence fallback (not connected or API failed) ─────────────
  const spotifyActivity = member.presence?.activities.find(
    (a) => a.type === ActivityType.Listening && a.name === "Spotify"
  );

  if (!spotifyActivity) {
    await message.reply({
      embeds: [
        errorEmbed(
          isSelf
            ? "You're not listening to Spotify right now. Connect your account with `.spotify connect` for richer results."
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
    title: `▶ ${track}`,
    fields: [
      { name: "Artist", value: artist, inline: true },
      ...(album ? [{ name: "Album", value: album, inline: true }] : []),
      ...(progressBar ? [{ name: "Progress", value: progressBar, inline: false }] : []),
    ],
    footer: `${member.displayName}'s Spotify • via Discord presence`,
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
