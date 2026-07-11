import { PermissionFlagsBits } from "discord.js";
import type { Message } from "discord.js";
import type { PrefixCommand, ExtendedClient } from "../../types.js";
import { bleedEmbed, successEmbed, errorEmbed } from "../../utils/embed.js";
import { getUserTimezone, setUserTimezone } from "../../utils/storage.js";

const timezoneCommand: PrefixCommand = {
  name: "timezone",
  aliases: ["tz", "time"],
  description: "Set or check a user's timezone.",
  usage: "timezone [set <timezone> | set <@user> <timezone> | @user | list]",

  async execute(message: Message, args: string[], _client: ExtendedClient): Promise<void> {
    const sub = args[0]?.toLowerCase();

    // ── set ───────────────────────────────────────────────────────────────
    if (sub === "set") {
      // Figure out whether this is `set <timezone>` (self) or
      // `set <@user|id> <timezone>` (set someone else's).
      const mentionedUser = message.mentions.users.first();
      const looksLikeUserArg = mentionedUser ?? (args[1] && /^\d{17,20}$/.test(args[1]));

      let targetUser = message.author;
      let tz: string | undefined;

      if (looksLikeUserArg) {
        tz = args[2];
        targetUser =
          mentionedUser ?? (await message.client.users.fetch(args[1]!).catch(() => null)) ?? message.author;

        if (targetUser.id !== message.author.id) {
          if (!message.member?.permissions.has(PermissionFlagsBits.ManageGuild)) {
            await message.reply({
              embeds: [
                errorEmbed("You need the **Manage Server** permission to set another user's timezone."),
              ],
            });
            return;
          }
        }
      } else {
        tz = args[1];
      }

      if (!tz) {
        await message.reply({
          embeds: [
            bleedEmbed({
              description:
                "Please provide a timezone. Examples:\n`timezone set America/New_York`\n`timezone set @user Europe/London`\n`timezone set Asia/Tokyo`\n\nSee the full list at [Wikipedia](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).",
            }),
          ],
        });
        return;
      }

      // Validate the timezone string
      if (!isValidTimezone(tz)) {
        await message.reply({
          embeds: [
            errorEmbed(
              `\`${tz}\` is not a valid timezone. Use IANA format like \`America/New_York\`.\n[Full list](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)`
            ),
          ],
        });
        return;
      }

      setUserTimezone(targetUser.id, tz);
      const now = formatInTimezone(new Date(), tz);
      const isSelf = targetUser.id === message.author.id;
      await message.reply({
        embeds: [
          successEmbed(
            isSelf
              ? `Timezone set to \`${tz}\`\nCurrent time: **${now}**`
              : `**${targetUser.username}**'s timezone set to \`${tz}\`\nCurrent time: **${now}**`
          ),
        ],
      });
      return;
    }

    // ── list / help ───────────────────────────────────────────────────────
    if (sub === "list" || sub === "help") {
      await message.reply({
        embeds: [
          bleedEmbed({
            title: "Common Timezones",
            description: [
              "**Americas**",
              "`America/New_York` — Eastern",
              "`America/Chicago` — Central",
              "`America/Denver` — Mountain",
              "`America/Los_Angeles` — Pacific",
              "`America/Sao_Paulo` — Brazil",
              "",
              "**Europe**",
              "`Europe/London` — GMT/BST",
              "`Europe/Paris` — CET",
              "`Europe/Berlin` — CET",
              "`Europe/Moscow` — MSK",
              "",
              "**Asia / Pacific**",
              "`Asia/Dubai` — GST",
              "`Asia/Kolkata` — IST",
              "`Asia/Tokyo` — JST",
              "`Asia/Shanghai` — CST",
              "`Australia/Sydney` — AEST",
              "",
              "[Full IANA list](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)",
            ].join("\n"),
          }),
        ],
      });
      return;
    }

    // ── lookup a mentioned user or self ───────────────────────────────────
    const mentionedUser =
      message.mentions.users.first() ??
      (args[0] && !args[0].startsWith("<")
        ? await message.client.users.fetch(args[0]).catch(() => null)
        : null);

    const targetUser = mentionedUser ?? message.author;
    const tz = getUserTimezone(targetUser.id);

    if (!tz) {
      const isSelf = targetUser.id === message.author.id;
      await message.reply({
        embeds: [
          errorEmbed(
            isSelf
              ? `You haven't set a timezone yet. Use \`timezone set <timezone>\` to set one.`
              : `**${targetUser.username}** hasn't set a timezone yet.`
          ),
        ],
      });
      return;
    }

    const now = formatInTimezone(new Date(), tz);
    const isSelf = targetUser.id === message.author.id;

    await message.reply({
      embeds: [
        bleedEmbed({
          description: isSelf
            ? `Your current time is **${now}** (\`${tz}\`)`
            : `**${targetUser.username}**'s current time is **${now}** (\`${tz}\`)`,
        }),
      ],
    });
  },
};

function isValidTimezone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function formatInTimezone(date: Date, tz: string): string {
  return date.toLocaleString("en-US", {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default timezoneCommand;
