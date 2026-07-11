import crypto from "node:crypto";
import type { Message, GuildMember } from "discord.js";
import type { PrefixCommand, ExtendedClient } from "../../types.js";
import { bleedEmbed, errorEmbed, successEmbed } from "../../utils/embed.js";
import { showSpotify } from "../../utils/spotify.js";
import { hasSpotifyConnected, disconnectSpotify } from "../../utils/spotifyApi.js";
import { saveSpotifyState } from "../../utils/storage.js";

const SCOPES = [
  "user-read-currently-playing",
  "user-read-playback-state",
].join(" ");

function getBaseUrl(): string {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  throw new Error(
    "Set the PUBLIC_URL environment variable to the public URL of your API server (e.g. https://your-domain.com)."
  );
}

function buildAuthUrl(state: string): string {
  const clientId = process.env.SPOTIFY_CLIENT_ID!;
  const redirectUri = `${getBaseUrl()}/api/spotify/callback`;
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: SCOPES,
    redirect_uri: redirectUri,
    state,
  });
  return `https://accounts.spotify.com/authorize?${params}`;
}

const spotifyCommand: PrefixCommand = {
  name: "spotify",
  aliases: ["sp", "nowplaying", "np"],
  description: "Show Spotify now-playing, or connect/disconnect your account.",
  usage: "spotify [connect | disconnect | @user]",

  async execute(message: Message, args: string[], _client: ExtendedClient): Promise<void> {
    if (!message.guild) {
      await message.reply({ embeds: [errorEmbed("This command can only be used in a server.")] });
      return;
    }

    const sub = args[0]?.toLowerCase();

    // ── connect ────────────────────────────────────────────────────────────
    if (sub === "connect") {
      const state = crypto.randomBytes(16).toString("hex");
      saveSpotifyState(state, message.author.id);
      const url = buildAuthUrl(state);

      try {
        const dm = await message.author.createDM();
        await dm.send({
          embeds: [
            bleedEmbed({
              title: "Connect your Spotify account",
              description: `Click the link below to authorize. The link expires in **10 minutes**.\n\n[Authorize Spotify](${url})`,
              footer: "Your account will be linked to your Discord user ID only.",
            }),
          ],
        });
        await message.reply({
          embeds: [successEmbed("Check your DMs for the Spotify authorization link.")],
        });
      } catch {
        // DMs closed — send in channel instead
        await message.reply({
          embeds: [
            bleedEmbed({
              title: "Connect your Spotify account",
              description: `[Click here to authorize Spotify](${url})\n\nThis link expires in **10 minutes**.`,
            }),
          ],
        });
      }
      return;
    }

    // ── disconnect ─────────────────────────────────────────────────────────
    if (sub === "disconnect") {
      if (!hasSpotifyConnected(message.author.id)) {
        await message.reply({
          embeds: [errorEmbed("You don't have a Spotify account connected.")],
        });
        return;
      }
      disconnectSpotify(message.author.id);
      await message.reply({
        embeds: [successEmbed("Your Spotify account has been disconnected.")],
      });
      return;
    }

    // ── now-playing ────────────────────────────────────────────────────────
    let member: GuildMember | null = null;

    const mention = message.mentions.members?.first();
    if (mention) {
      member = mention;
    } else if (args[0] && !["connect", "disconnect"].includes(args[0].toLowerCase())) {
      const id = args[0].replace(/[<@!>]/g, "");
      member = await message.guild.members.fetch(id).catch(() => null);
    } else {
      member = message.member;
    }

    if (!member) {
      await message.reply({ embeds: [errorEmbed("Could not find that member.")] });
      return;
    }

    await showSpotify(message, member);
  },
};

export default spotifyCommand;
