import { createRequire as __crReq } from 'node:module';
import { fileURLToPath as __ftu } from 'node:url';
import __nodePath from 'node:path';
globalThis.require = __crReq(import.meta.url);
globalThis.__filename = __ftu(import.meta.url);
globalThis.__dirname = __nodePath.dirname(globalThis.__filename);

// ../artifacts/discord-bot/src/index.ts
import { Client, GatewayIntentBits, Collection, Partials } from "discord.js";

// ../artifacts/discord-bot/src/commands/slash/echo.ts
import {
  SlashCommandBuilder,
  ChannelType,
  PermissionFlagsBits
} from "discord.js";

// ../artifacts/discord-bot/src/utils/embed.ts
import { EmbedBuilder } from "discord.js";
var Colors = {
  primary: 15158332,
  // crimson red — Bleed's signature
  success: 3066993,
  // green
  warning: 15965202,
  // amber
  error: 15158332,
  // red
  neutral: 2829617,
  // dark neutral
  muted: 7435901
  // muted gray
};
function bleedEmbed(options) {
  const embed = new EmbedBuilder().setColor(options.color ?? Colors.primary);
  if (options.title) embed.setTitle(options.title);
  if (options.description) embed.setDescription(options.description);
  if (options.footer) embed.setFooter({ text: options.footer });
  if (options.fields?.length) embed.addFields(options.fields);
  return embed;
}
function successEmbed(description) {
  return bleedEmbed({ description: `\u2705 ${description}`, color: Colors.success });
}
function errorEmbed(description) {
  return bleedEmbed({ description: `\u2717 ${description}`, color: Colors.error });
}

// ../artifacts/discord-bot/src/commands/slash/echo.ts
var echo = {
  data: new SlashCommandBuilder().setName("echo").setDescription("Anonymously send a message to a channel.").addStringOption(
    (opt) => opt.setName("message").setDescription("The message to send anonymously").setRequired(true).setMaxLength(2e3)
  ).addChannelOption(
    (opt) => opt.setName("channel").setDescription("Channel to send the message to (defaults to current channel)").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(false)
  ),
  async execute(interaction) {
    const message = interaction.options.getString("message", true);
    const targetChannel = interaction.options.getChannel("channel") ?? interaction.channel;
    if (!targetChannel) {
      await interaction.reply({
        embeds: [errorEmbed("Could not resolve a target channel.")],
        flags: 64
        // ephemeral
      });
      return;
    }
    const memberPermissions = targetChannel.permissionsFor(interaction.member);
    if (!memberPermissions?.has(PermissionFlagsBits.SendMessages)) {
      await interaction.reply({
        embeds: [errorEmbed(`You don't have permission to send messages in ${targetChannel}.`)],
        flags: 64
      });
      return;
    }
    const botMember = interaction.guild?.members.me;
    const botPermissions = targetChannel.permissionsFor(botMember);
    if (!botPermissions?.has(PermissionFlagsBits.SendMessages)) {
      await interaction.reply({
        embeds: [errorEmbed(`I don't have permission to send messages in ${targetChannel}.`)],
        flags: 64
      });
      return;
    }
    await targetChannel.send({ content: message });
    await interaction.reply({
      embeds: [
        {
          description: `\u2705 Message sent to ${targetChannel}.`,
          color: 3066993
        }
      ],
      flags: 64
    });
  }
};
var echo_default = echo;

// ../artifacts/discord-bot/src/commands/prefix/prefix.ts
import { PermissionFlagsBits as PermissionFlagsBits2 } from "discord.js";

// ../artifacts/discord-bot/src/utils/storage.ts
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
var __dirname = dirname(fileURLToPath(import.meta.url));
var DATA_DIR = process.env.DATA_DIR ? join(process.env.DATA_DIR) : join(__dirname, "../../data");
var GUILD_FILE = join(DATA_DIR, "guild-configs.json");
var USER_FILE = join(DATA_DIR, "user-configs.json");
var DEFAULT_PREFIX = ".";
function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}
function loadFile(path2) {
  ensureDataDir();
  if (!existsSync(path2)) return {};
  try {
    return JSON.parse(readFileSync(path2, "utf-8"));
  } catch {
    return {};
  }
}
function saveFile(path2, data) {
  ensureDataDir();
  writeFileSync(path2, JSON.stringify(data, null, 2), "utf-8");
}
function getPrefix(guildId) {
  return loadFile(GUILD_FILE)[guildId]?.prefix ?? DEFAULT_PREFIX;
}
function setPrefix(guildId, prefix) {
  const configs = loadFile(GUILD_FILE);
  configs[guildId] = { ...configs[guildId], prefix };
  saveFile(GUILD_FILE, configs);
}
function resetPrefix(guildId) {
  const configs = loadFile(GUILD_FILE);
  if (configs[guildId]) {
    configs[guildId].prefix = DEFAULT_PREFIX;
    saveFile(GUILD_FILE, configs);
  }
}
function getUserTimezone(userId) {
  return loadFile(USER_FILE)[userId]?.timezone ?? null;
}
function setUserTimezone(userId, timezone) {
  const configs = loadFile(USER_FILE);
  configs[userId] = { ...configs[userId], timezone };
  saveFile(USER_FILE, configs);
}
var STATES_FILE = join(DATA_DIR, "spotify-states.json");
var STATE_TTL_MS = 10 * 60 * 1e3;
function saveSpotifyState(state, userId) {
  ensureDataDir();
  const states = loadFile(STATES_FILE);
  states[state] = { userId, expiresAt: Date.now() + STATE_TTL_MS };
  saveFile(STATES_FILE, states);
}
function getCustomCommands(guildId) {
  return loadFile(GUILD_FILE)[guildId]?.customCommands ?? [];
}
function addCustomCommand(guildId, keyword) {
  const configs = loadFile(GUILD_FILE);
  const entry = configs[guildId] ?? { prefix: DEFAULT_PREFIX, customCommands: [] };
  if (!entry.customCommands) entry.customCommands = [];
  if (!entry.customCommands.includes(keyword)) entry.customCommands.push(keyword);
  configs[guildId] = entry;
  saveFile(GUILD_FILE, configs);
}
function removeCustomCommand(guildId, keyword) {
  const configs = loadFile(GUILD_FILE);
  if (!configs[guildId]) return;
  configs[guildId].customCommands = (configs[guildId].customCommands ?? []).filter(
    (k) => k !== keyword
  );
  saveFile(GUILD_FILE, configs);
}

// ../artifacts/discord-bot/src/commands/prefix/prefix.ts
var prefixCommand = {
  name: "prefix",
  description: "View or change the bot's command prefix for this server.",
  usage: "prefix [set <new_prefix> | reset | view]",
  async execute(message, args, _client) {
    if (!message.guild) {
      await message.reply({ embeds: [errorEmbed("This command can only be used in a server.")] });
      return;
    }
    const guildId = message.guild.id;
    const subcommand = args[0]?.toLowerCase();
    if (!subcommand || subcommand === "view") {
      const current = getPrefix(guildId);
      await message.reply({
        embeds: [
          bleedEmbed({
            description: `The current prefix for **${message.guild.name}** is \`${current}\``
          })
        ]
      });
      return;
    }
    if (subcommand === "set") {
      if (!message.member?.permissions.has(PermissionFlagsBits2.ManageGuild)) {
        await message.reply({
          embeds: [errorEmbed("You need the **Manage Server** permission to change the prefix.")]
        });
        return;
      }
      const newPrefix = args[1];
      if (!newPrefix) {
        await message.reply({
          embeds: [errorEmbed("Please provide a new prefix. Usage: `prefix set <new_prefix>`")]
        });
        return;
      }
      if (newPrefix.length > 5) {
        await message.reply({
          embeds: [errorEmbed("Prefix cannot be longer than **5 characters**.")]
        });
        return;
      }
      setPrefix(guildId, newPrefix);
      await message.reply({
        embeds: [successEmbed(`Prefix updated to \`${newPrefix}\``)]
      });
      return;
    }
    if (subcommand === "reset") {
      if (!message.member?.permissions.has(PermissionFlagsBits2.ManageGuild)) {
        await message.reply({
          embeds: [errorEmbed("You need the **Manage Server** permission to reset the prefix.")]
        });
        return;
      }
      resetPrefix(guildId);
      await message.reply({
        embeds: [successEmbed(`Prefix reset to the default: \`${DEFAULT_PREFIX}\``)]
      });
      return;
    }
    await message.reply({
      embeds: [
        errorEmbed(
          `Unknown subcommand \`${subcommand}\`. Use \`set\`, \`reset\`, or \`view\`.`
        )
      ]
    });
  }
};
var prefix_default = prefixCommand;

// ../artifacts/discord-bot/src/commands/prefix/spotify.ts
import crypto from "node:crypto";

// ../artifacts/discord-bot/src/utils/spotify.ts
import { ActivityType } from "discord.js";

// ../artifacts/discord-bot/src/utils/spotifyApi.ts
import { readFileSync as readFileSync2, writeFileSync as writeFileSync2, existsSync as existsSync2 } from "node:fs";
import path from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
import { dirname as dirname2 } from "node:path";
var __dir = dirname2(fileURLToPath2(import.meta.url));
var DATA_DIR2 = path.join(__dir, "../../data");
var TOKENS_FILE = path.join(DATA_DIR2, "spotify-tokens.json");
function readTokens() {
  if (!existsSync2(TOKENS_FILE)) return {};
  try {
    return JSON.parse(readFileSync2(TOKENS_FILE, "utf-8"));
  } catch {
    return {};
  }
}
function saveTokens(tokens) {
  writeFileSync2(TOKENS_FILE, JSON.stringify(tokens, null, 2), "utf-8");
}
function hasSpotifyConnected(userId) {
  return !!readTokens()[userId];
}
function disconnectSpotify(userId) {
  const tokens = readTokens();
  delete tokens[userId];
  saveTokens(tokens);
}
async function getAccessToken(userId) {
  const tokens = readTokens();
  const entry = tokens[userId];
  if (!entry) return null;
  if (Date.now() > entry.expiresAt - 6e4) {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: entry.refreshToken
      })
    });
    if (!res.ok) {
      delete tokens[userId];
      saveTokens(tokens);
      return null;
    }
    const data = await res.json();
    tokens[userId] = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? entry.refreshToken,
      expiresAt: Date.now() + data.expires_in * 1e3
    };
    saveTokens(tokens);
    return data.access_token;
  }
  return entry.accessToken;
}
async function getCurrentlyPlaying(userId) {
  const token2 = await getAccessToken(userId);
  if (!token2) return null;
  const res = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
    headers: { Authorization: `Bearer ${token2}` }
  });
  if (res.status === 204) return null;
  if (res.status === 403) throw new Error("PREMIUM_REQUIRED");
  if (!res.ok) throw new Error(`Spotify API error: ${res.status}`);
  const data = await res.json();
  if (!data.item) return null;
  const images = data.item.album.images;
  const albumArt = images.sort((a, b) => b.width - a.width)[0]?.url ?? null;
  return {
    name: data.item.name,
    artists: data.item.artists.map((a) => a.name).join(", "),
    album: data.item.album.name,
    albumArtUrl: albumArt,
    durationMs: data.item.duration_ms,
    progressMs: data.progress_ms,
    isPlaying: data.is_playing,
    spotifyUrl: data.item.external_urls.spotify
  };
}

// ../artifacts/discord-bot/src/utils/spotify.ts
var DISCORD_SPOTIFY_HELP = "To show your track, open **Discord Settings \u2192 Connections \u2192 Spotify** and link your account, then make sure **Activity Privacy \u2192 Share currently playing music** is enabled.";
async function showSpotify(message, member) {
  const isSelf = member.id === message.author.id;
  if (hasSpotifyConnected(member.id)) {
    try {
      const track2 = await getCurrentlyPlaying(member.id);
      if (track2 === null) {
        await message.reply({
          embeds: [errorEmbed(
            isSelf ? "You're not playing anything on Spotify right now." : `**${member.displayName}** isn't playing anything on Spotify right now.`
          )]
        });
        return;
      }
      const pct = Math.min(track2.progressMs / track2.durationMs, 1);
      const filled = Math.round(pct * 15);
      const bar = "\u2588".repeat(filled) + "\u2591".repeat(15 - filled);
      const progress = `\`${formatMs(track2.progressMs)}\` ${bar} \`${formatMs(track2.durationMs)}\``;
      const statusIcon = track2.isPlaying ? "\u25B6" : "\u23F8";
      const embed2 = bleedEmbed({
        title: `${statusIcon} ${track2.name}`,
        fields: [
          { name: "Artist", value: track2.artists, inline: true },
          { name: "Album", value: track2.album, inline: true },
          { name: "Progress", value: progress, inline: false }
        ],
        footer: `${member.displayName}'s Spotify`
      });
      if (track2.albumArtUrl) embed2.setThumbnail(track2.albumArtUrl);
      embed2.setURL(track2.spotifyUrl);
      await message.reply({ embeds: [embed2] });
      return;
    } catch (err) {
      if (err instanceof Error && err.message === "PREMIUM_REQUIRED") {
      }
    }
  }
  const spotifyActivity = member.presence?.activities.find(
    (a) => a.type === ActivityType.Listening && a.name === "Spotify"
  );
  if (!spotifyActivity) {
    await message.reply({
      embeds: [
        bleedEmbed({
          description: isSelf ? `You're not listening to Spotify right now.

${DISCORD_SPOTIFY_HELP}` : `**${member.displayName}** isn't listening to Spotify right now.`
        })
      ]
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
    const elapsed = Math.max(0, Date.now() - start);
    const total = end - start;
    const pct = Math.min(elapsed / total, 1);
    const filled = Math.round(pct * 15);
    progressBar = `\`${formatMs(elapsed)}\` ${"\u2588".repeat(filled)}${"\u2591".repeat(15 - filled)} \`${formatMs(total)}\``;
  }
  const embed = bleedEmbed({
    title: `\u25B6 ${track}`,
    fields: [
      { name: "Artist", value: artist, inline: true },
      ...album ? [{ name: "Album", value: album, inline: true }] : [],
      ...progressBar ? [{ name: "Progress", value: progressBar, inline: false }] : []
    ],
    footer: `${member.displayName}'s Spotify`
  });
  if (albumArt) embed.setThumbnail(albumArt);
  await message.reply({ embeds: [embed] });
}
function formatMs(ms) {
  const s = Math.floor(ms / 1e3);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ../artifacts/discord-bot/src/commands/prefix/spotify.ts
var SCOPES = [
  "user-read-currently-playing",
  "user-read-playback-state"
].join(" ");
function getBaseUrl() {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  throw new Error(
    "Set the PUBLIC_URL environment variable to the public URL of your API server (e.g. https://your-domain.com)."
  );
}
function buildAuthUrl(state) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const redirectUri = `${getBaseUrl()}/api/spotify/callback`;
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: SCOPES,
    redirect_uri: redirectUri,
    state
  });
  return `https://accounts.spotify.com/authorize?${params}`;
}
var spotifyCommand = {
  name: "spotify",
  aliases: ["sp", "nowplaying", "np"],
  description: "Show Spotify now-playing, or connect/disconnect your account.",
  usage: "spotify [connect | disconnect | @user]",
  async execute(message, args, _client) {
    if (!message.guild) {
      await message.reply({ embeds: [errorEmbed("This command can only be used in a server.")] });
      return;
    }
    const sub = args[0]?.toLowerCase();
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
              description: `Click the link below to authorize. The link expires in **10 minutes**.

[Authorize Spotify](${url})`,
              footer: "Your account will be linked to your Discord user ID only."
            })
          ]
        });
        await message.reply({
          embeds: [successEmbed("Check your DMs for the Spotify authorization link.")]
        });
      } catch {
        await message.reply({
          embeds: [
            bleedEmbed({
              title: "Connect your Spotify account",
              description: `[Click here to authorize Spotify](${url})

This link expires in **10 minutes**.`
            })
          ]
        });
      }
      return;
    }
    if (sub === "disconnect") {
      if (!hasSpotifyConnected(message.author.id)) {
        await message.reply({
          embeds: [errorEmbed("You don't have a Spotify account connected.")]
        });
        return;
      }
      disconnectSpotify(message.author.id);
      await message.reply({
        embeds: [successEmbed("Your Spotify account has been disconnected.")]
      });
      return;
    }
    let member = null;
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
  }
};
var spotify_default = spotifyCommand;

// ../artifacts/discord-bot/src/commands/prefix/timezone.ts
import { PermissionFlagsBits as PermissionFlagsBits3 } from "discord.js";
var timezoneCommand = {
  name: "timezone",
  aliases: ["tz", "time"],
  description: "Set or check a user's timezone.",
  usage: "timezone [set <timezone> | set <@user> <timezone> | @user | list]",
  async execute(message, args, _client) {
    const sub = args[0]?.toLowerCase();
    if (sub === "set") {
      const mentionedUser2 = message.mentions.users.first();
      const looksLikeUserArg = mentionedUser2 ?? (args[1] && /^\d{17,20}$/.test(args[1]));
      let targetUser2 = message.author;
      let tz2;
      if (looksLikeUserArg) {
        tz2 = args[2];
        targetUser2 = mentionedUser2 ?? await message.client.users.fetch(args[1]).catch(() => null) ?? message.author;
        if (targetUser2.id !== message.author.id) {
          if (!message.member?.permissions.has(PermissionFlagsBits3.ManageGuild)) {
            await message.reply({
              embeds: [
                errorEmbed("You need the **Manage Server** permission to set another user's timezone.")
              ]
            });
            return;
          }
        }
      } else {
        tz2 = args[1];
      }
      if (!tz2) {
        await message.reply({
          embeds: [
            bleedEmbed({
              description: "Please provide a timezone. Examples:\n`timezone set America/New_York`\n`timezone set @user Europe/London`\n`timezone set Asia/Tokyo`\n\nSee the full list at [Wikipedia](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)."
            })
          ]
        });
        return;
      }
      if (!isValidTimezone(tz2)) {
        await message.reply({
          embeds: [
            errorEmbed(
              `\`${tz2}\` is not a valid timezone. Use IANA format like \`America/New_York\`.
[Full list](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)`
            )
          ]
        });
        return;
      }
      setUserTimezone(targetUser2.id, tz2);
      const now2 = formatInTimezone(/* @__PURE__ */ new Date(), tz2);
      const isSelf2 = targetUser2.id === message.author.id;
      await message.reply({
        embeds: [
          successEmbed(
            isSelf2 ? `Timezone set to \`${tz2}\`
Current time: **${now2}**` : `**${targetUser2.username}**'s timezone set to \`${tz2}\`
Current time: **${now2}**`
          )
        ]
      });
      return;
    }
    if (sub === "list" || sub === "help") {
      await message.reply({
        embeds: [
          bleedEmbed({
            title: "Common Timezones",
            description: [
              "**Americas**",
              "`America/New_York` \u2014 Eastern",
              "`America/Chicago` \u2014 Central",
              "`America/Denver` \u2014 Mountain",
              "`America/Los_Angeles` \u2014 Pacific",
              "`America/Sao_Paulo` \u2014 Brazil",
              "",
              "**Europe**",
              "`Europe/London` \u2014 GMT/BST",
              "`Europe/Paris` \u2014 CET",
              "`Europe/Berlin` \u2014 CET",
              "`Europe/Moscow` \u2014 MSK",
              "",
              "**Asia / Pacific**",
              "`Asia/Dubai` \u2014 GST",
              "`Asia/Kolkata` \u2014 IST",
              "`Asia/Tokyo` \u2014 JST",
              "`Asia/Shanghai` \u2014 CST",
              "`Australia/Sydney` \u2014 AEST",
              "",
              "[Full IANA list](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)"
            ].join("\n")
          })
        ]
      });
      return;
    }
    const mentionedUser = message.mentions.users.first() ?? (args[0] && !args[0].startsWith("<") ? await message.client.users.fetch(args[0]).catch(() => null) : null);
    const targetUser = mentionedUser ?? message.author;
    const tz = getUserTimezone(targetUser.id);
    if (!tz) {
      const isSelf2 = targetUser.id === message.author.id;
      await message.reply({
        embeds: [
          errorEmbed(
            isSelf2 ? `You haven't set a timezone yet. Use \`timezone set <timezone>\` to set one.` : `**${targetUser.username}** hasn't set a timezone yet.`
          )
        ]
      });
      return;
    }
    const now = formatInTimezone(/* @__PURE__ */ new Date(), tz);
    const isSelf = targetUser.id === message.author.id;
    await message.reply({
      embeds: [
        bleedEmbed({
          description: isSelf ? `Your current time is **${now}** (\`${tz}\`)` : `**${targetUser.username}**'s current time is **${now}** (\`${tz}\`)`
        })
      ]
    });
  }
};
function isValidTimezone(tz) {
  try {
    Intl.DateTimeFormat(void 0, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}
function formatInTimezone(date, tz) {
  return date.toLocaleString("en-US", {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
}
var timezone_default = timezoneCommand;

// ../artifacts/discord-bot/src/commands/prefix/customcmd.ts
import { PermissionFlagsBits as PermissionFlagsBits4 } from "discord.js";
var KEYWORD_REGEX = /^[a-z0-9 _-]{1,64}$/;
var customcmdCommand = {
  name: "customcmd",
  aliases: ["cc", "cmd"],
  description: "Manage custom commands that display your Spotify now-playing.",
  usage: "customcmd <add <keyword> | remove <keyword> | list>",
  async execute(message, args, _client) {
    if (!message.guild) {
      await message.reply({ embeds: [errorEmbed("This command can only be used in a server.")] });
      return;
    }
    const sub = args[0]?.toLowerCase();
    const guildId = message.guild.id;
    const prefix = getPrefix(guildId);
    if (!sub || sub === "list") {
      const cmds = getCustomCommands(guildId);
      if (cmds.length === 0) {
        await message.reply({
          embeds: [
            bleedEmbed({
              description: `No custom commands yet. Add one with \`${prefix}customcmd add <keyword>\``
            })
          ]
        });
        return;
      }
      await message.reply({
        embeds: [
          bleedEmbed({
            title: "Custom Commands",
            description: cmds.map((k) => `\`${prefix}${k}\` \u2192 Spotify now-playing`).join("\n"),
            footer: `${cmds.length} command${cmds.length === 1 ? "" : "s"}`
          })
        ]
      });
      return;
    }
    if (sub === "add") {
      if (!message.member?.permissions.has(PermissionFlagsBits4.ManageGuild)) {
        await message.reply({
          embeds: [errorEmbed("You need the **Manage Server** permission to add custom commands.")]
        });
        return;
      }
      const keyword = args[1]?.toLowerCase();
      if (!keyword) {
        await message.reply({
          embeds: [errorEmbed(`Provide a keyword. Usage: \`${prefix}customcmd add <keyword>\``)]
        });
        return;
      }
      if (!KEYWORD_REGEX.test(keyword)) {
        await message.reply({
          embeds: [
            errorEmbed(
              "Keywords must be 1-32 characters and contain only letters, numbers, `_`, or `-`."
            )
          ]
        });
        return;
      }
      const existing = getCustomCommands(guildId);
      if (existing.includes(keyword)) {
        await message.reply({
          embeds: [errorEmbed(`\`${prefix}${keyword}\` already exists.`)]
        });
        return;
      }
      if (existing.length >= 25) {
        await message.reply({
          embeds: [errorEmbed("You can have at most **25** custom commands per server.")]
        });
        return;
      }
      addCustomCommand(guildId, keyword);
      await message.reply({
        embeds: [
          successEmbed(
            `Custom command \`${prefix}${keyword}\` created \u2014 it will show your Spotify now-playing.`
          )
        ]
      });
      return;
    }
    if (sub === "remove" || sub === "delete" || sub === "del") {
      if (!message.member?.permissions.has(PermissionFlagsBits4.ManageGuild)) {
        await message.reply({
          embeds: [
            errorEmbed("You need the **Manage Server** permission to remove custom commands.")
          ]
        });
        return;
      }
      const keyword = args[1]?.toLowerCase();
      if (!keyword) {
        await message.reply({
          embeds: [
            errorEmbed(`Provide a keyword. Usage: \`${prefix}customcmd remove <keyword>\``)
          ]
        });
        return;
      }
      const existing = getCustomCommands(guildId);
      if (!existing.includes(keyword)) {
        await message.reply({
          embeds: [errorEmbed(`\`${prefix}${keyword}\` doesn't exist.`)]
        });
        return;
      }
      removeCustomCommand(guildId, keyword);
      await message.reply({
        embeds: [successEmbed(`Custom command \`${prefix}${keyword}\` removed.`)]
      });
      return;
    }
    await message.reply({
      embeds: [
        errorEmbed(
          `Unknown subcommand \`${sub}\`. Use \`add\`, \`remove\`, or \`list\`.`
        )
      ]
    });
  }
};
var customcmd_default = customcmdCommand;

// ../artifacts/discord-bot/src/commands/prefix/ping.ts
var pingCommand = {
  name: "ping",
  description: "Check the bot's latency.",
  usage: "ping",
  async execute(message, _args, client2) {
    const sent = await message.reply({
      embeds: [bleedEmbed({ description: "Pinging..." })]
    });
    const roundtrip = sent.createdTimestamp - message.createdTimestamp;
    const ws = client2.ws.ping;
    await sent.edit({
      embeds: [
        bleedEmbed({
          description: `\u{1F3D3} Pong!

**Roundtrip:** \`${roundtrip}ms\`
**WebSocket:** \`${ws}ms\``
        })
      ]
    });
  }
};
var ping_default = pingCommand;

// ../artifacts/discord-bot/src/commands/prefix/help.ts
var helpCommand = {
  name: "help",
  description: "Shows all available commands.",
  usage: "help",
  async execute(message, _args, _client) {
    const p = message.guild ? getPrefix(message.guild.id) : ".";
    const embed = bleedEmbed({
      title: "Commands",
      fields: [
        {
          name: "General",
          value: [
            `\`${p}ping\` \u2014 Check the bot's latency`,
            `\`${p}help\` \u2014 Show this message`
          ].join("\n"),
          inline: false
        },
        {
          name: "Spotify",
          value: [
            `\`${p}spotify\` \u2014 Show what you're playing`,
            `\`${p}spotify @user\` \u2014 Show what someone else is playing`,
            `\`${p}spotify connect\` \u2014 Link your Spotify account`,
            `\`${p}spotify disconnect\` \u2014 Unlink your Spotify account`
          ].join("\n"),
          inline: false
        },
        {
          name: "Timezone",
          value: [
            `\`${p}timezone set <tz>\` \u2014 Save your timezone (e.g. \`America/New_York\`)`,
            `\`${p}timezone set @user <tz>\` \u2014 Set someone else's timezone (requires Manage Server)`,
            `\`${p}timezone\` \u2014 Show your current time`,
            `\`${p}timezone @user\` \u2014 Show someone else's time`,
            `\`${p}timezone list\` \u2014 List all saved timezones in the server`
          ].join("\n"),
          inline: false
        },
        {
          name: "Custom Commands",
          value: [
            `\`${p}customcmd add <word>\` \u2014 Make a word trigger your Spotify status`,
            `\`${p}customcmd remove <word>\` \u2014 Remove a trigger word`,
            `\`${p}customcmd list\` \u2014 List all trigger words`
          ].join("\n"),
          inline: false
        },
        {
          name: "Prefix",
          value: [
            `\`${p}prefix view\` \u2014 Show the current prefix`,
            `\`${p}prefix set <x>\` \u2014 Change the prefix`,
            `\`${p}prefix reset\` \u2014 Reset to default (\`.\`)`
          ].join("\n"),
          inline: false
        }
      ]
    });
    await message.reply({ embeds: [embed] });
  }
};
var help_default = helpCommand;

// ../artifacts/discord-bot/src/events/ready.ts
import { ActivityType as ActivityType2 } from "discord.js";
async function onReady(client2) {
  console.log(`[bleed] Logged in as ${client2.user?.tag}`);
  console.log(`[bleed] Serving ${client2.guilds.cache.size} guilds`);
  client2.user?.setPresence({
    activities: [
      {
        name: "Hearts2Hearts - Secret Recipe",
        type: ActivityType2.Listening
      }
    ],
    status: "dnd"
  });
}

// ../artifacts/discord-bot/src/events/interactionCreate.ts
async function onInteractionCreate(interaction, client2) {
  if (!interaction.isChatInputCommand()) return;
  const command = client2.slashCommands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`[bleed] Error executing /${interaction.commandName}:`, err);
    const reply = {
      embeds: [errorEmbed("Something went wrong while executing that command.")],
      flags: 64
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply).catch(() => void 0);
    } else {
      await interaction.reply(reply).catch(() => void 0);
    }
  }
}

// ../artifacts/discord-bot/src/events/messageCreate.ts
async function onMessageCreate(message, client2) {
  if (message.author.bot) return;
  if (!message.guild) return;
  const content = message.content.trim();
  const guildId = message.guild.id;
  const customCommands = getCustomCommands(guildId);
  if (customCommands.includes(content.toLowerCase())) {
    try {
      const member = message.member;
      await showSpotify(message, member);
    } catch (err) {
      console.error(`[bleed] Error handling custom command:`, err);
      await message.reply({ embeds: [errorEmbed("Something went wrong.")] }).catch(() => void 0);
    }
    return;
  }
  const prefix = getPrefix(guildId);
  if (!content.startsWith(prefix)) return;
  const args = content.slice(prefix.length).trim().split(/\s+/);
  const commandName = args.shift()?.toLowerCase();
  if (!commandName) return;
  const command = client2.prefixCommands.get(commandName) ?? client2.prefixCommands.find((cmd) => cmd.aliases?.includes(commandName) ?? false);
  if (!command) return;
  try {
    await command.execute(message, args, client2);
  } catch (err) {
    console.error(`[bleed] Error executing prefix command ${commandName}:`, err);
    await message.reply({ embeds: [errorEmbed("Something went wrong while executing that command.")] }).catch(() => void 0);
  }
}

// ../artifacts/discord-bot/src/index.ts
var token = process.env.DISCORD_TOKEN;
if (!token) throw new Error("DISCORD_TOKEN environment variable is not set.");
var client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences
  ],
  partials: [Partials.GuildMember]
});
client.slashCommands = new Collection();
client.prefixCommands = new Collection();
client.slashCommands.set(echo_default.data.name, echo_default);
client.prefixCommands.set(prefix_default.name, prefix_default);
client.prefixCommands.set(spotify_default.name, spotify_default);
client.prefixCommands.set(timezone_default.name, timezone_default);
client.prefixCommands.set(customcmd_default.name, customcmd_default);
client.prefixCommands.set(ping_default.name, ping_default);
client.prefixCommands.set(help_default.name, help_default);
client.once("clientReady", (readyClient) => onReady(readyClient));
client.on("interactionCreate", (interaction) => onInteractionCreate(interaction, client));
client.on("messageCreate", (message) => onMessageCreate(message, client));
client.login(token).catch((err) => {
  console.error("[bleed] Failed to log in:", err);
  process.exit(1);
});
