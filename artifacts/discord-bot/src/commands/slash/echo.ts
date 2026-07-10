import {
  SlashCommandBuilder,
  ChannelType,
  TextChannel,
  PermissionFlagsBits,
} from "discord.js";
import type { ChatInputCommandInteraction } from "discord.js";
import type { SlashCommand } from "../../types.js";
import { errorEmbed } from "../../utils/embed.js";

const echo: SlashCommand = {
  data: new SlashCommandBuilder()
    .setName("echo")
    .setDescription("Anonymously send a message to a channel.")
    .addStringOption((opt) =>
      opt
        .setName("message")
        .setDescription("The message to send anonymously")
        .setRequired(true)
        .setMaxLength(2000)
    )
    .addChannelOption((opt) =>
      opt
        .setName("channel")
        .setDescription("Channel to send the message to (defaults to current channel)")
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const message = interaction.options.getString("message", true);
    const targetChannel =
      (interaction.options.getChannel("channel") as TextChannel | null) ??
      (interaction.channel as TextChannel);

    if (!targetChannel) {
      await interaction.reply({
        embeds: [errorEmbed("Could not resolve a target channel.")],
        flags: 64, // ephemeral
      });
      return;
    }

    // Check invoking user has permission to send in target channel
    const memberPermissions = targetChannel.permissionsFor(interaction.member as import("discord.js").GuildMember);
    if (!memberPermissions?.has(PermissionFlagsBits.SendMessages)) {
      await interaction.reply({
        embeds: [errorEmbed(`You don't have permission to send messages in ${targetChannel}.`)],
        flags: 64,
      });
      return;
    }

    // Check bot has permission to send in target channel
    const botMember = interaction.guild?.members.me;
    const botPermissions = targetChannel.permissionsFor(botMember!);
    if (!botPermissions?.has(PermissionFlagsBits.SendMessages)) {
      await interaction.reply({
        embeds: [errorEmbed(`I don't have permission to send messages in ${targetChannel}.`)],
        flags: 64,
      });
      return;
    }

    // Send the anonymous message — no attribution
    await targetChannel.send({ content: message });

    // Confirm silently to the invoker only
    await interaction.reply({
      embeds: [
        {
          description: `✅ Message sent to ${targetChannel}.`,
          color: 0x2ecc71,
        },
      ],
      flags: 64,
    });
  },
};

export default echo;
