/**
 * Shared Spotify now-playing display logic.
 * Prefers the Spotify Web API (if user is connected + has Premium dev app),
 * falls back to Discord presence, then shows a clear help message.
 */
import { ActivityType } from "discord.js";
import type { Message, GuildMember } from "discord.js";
import { bleedEmbed, errorEmbed } from "./embed.js";
import { getCurrentlyPlaying, hasSpotifyConnected } from "./spotifyApi.js";

const DISCORD_SPOTIFY_HELP =
  "To show your track, open **Discord Settings → Connections → Spotify** and link your account, then make sure **Activity Privacy → Share currently playing music** is enabled.";

export async function showSpotify(message: Message, member: GuildMember): Promise<void> {
  const isSelf = member.id === message.author.id;

  // ── Spotify Web API path ──────────────────────────────────────────────────
  if (hasSpotifyConnected(member.id)) {
    try {
      const track = await getCurrentlyPlaying(member.id);

      if (track === null) {
        // Confirmed 204 — Spotify says nothing is playing
        await message.reply({
          embeds: [errorEmbed(isSelf
            ? "You're not playing anything on Spotify right now."
            : `**${member.displayName}** isn't playing anything on Spotify right now.`,
          )],
        });
        return;
      }

      // Success — show the track
      const pct = Math.min(track.progressMs / track.durationMs, 1);
      const filled = Math.round(pct * 15);
      const bar = "█".repeat(filled) + "░".repeat(15 - filled);
      const progress = `\`${formatMs(track.progressMs)}\` ${bar} \`${formatMs(track.durationMs)}\``;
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

    } catch (err: unknown) {
      if (err instanceof Error && err.message === "PREMIUM_REQUIRED") {
        // API needs Premium — fall through to presence silently
      }
      // Any other error — also fall through to presence
    }
  }

  // ── Discord presence fallback ─────────────────────────────────────────────
  const spotifyActivity = member.presence?.activities.find(
    (a) => a.type === ActivityType.Listening && a.name === "Spotify"
  );

  if (!spotifyActivity) {
    await message.reply({
      embeds: [
        bleedEmbed({
          description: isSelf
            ? `You're not listening to Spotify right now.\n\n${DISCORD_SPOTIFY_HELP}`
            : `**${member.displayName}** isn't listening to Spotify right now.`,
        }),
      ],
    });
    return;
  }

  // ── Render from presence ──────────────────────────────────────────────────
  const track = spotifyActivity.details ?? "Unknown track";
  const artist = spotifyActivity.state?.replace(/;/g, ",") ?? "Unknown artist";
  const album = spotifyActivity.assets?.largeText ?? null;
  const albumArt = spotifyActivity.assets?.largeImageURL() ?? null;

  let progressBar = "";
  if (spotifyActivity.timestamps?.start && spotifyActivity.timestamps?.end) {
    const start = spotifyActivity.timestamps.start.getTime();
    const end = spotifyActivity.timestamps.end.getTime();
    const elapsed = Math.max(0, Date.now() - start);
    const total = end - start;
    const pct = Math.min(elapsed / total, 1);
    const filled = Math.round(pct * 15);
    progressBar = `\`${formatMs(elapsed)}\` ${"█".repeat(filled)}${"░".repeat(15 - filled)} \`${formatMs(total)}\``;
  }

  const embed = bleedEmbed({
    title: `▶ ${track}`,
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
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
