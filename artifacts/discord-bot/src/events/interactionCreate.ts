import type { Interaction } from "discord.js";
import type { ExtendedClient } from "../types.js";
import { errorEmbed } from "../utils/embed.js";

export async function onInteractionCreate(
  interaction: Interaction,
  client: ExtendedClient
): Promise<void> {
  if (!interaction.isChatInputCommand()) return;

  const command = client.slashCommands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`[bleed] Error executing /${interaction.commandName}:`, err);
    const reply = {
      embeds: [errorEmbed("Something went wrong while executing that command.")],
      flags: 64 as const,
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply).catch(() => undefined);
    } else {
      await interaction.reply(reply).catch(() => undefined);
    }
  }
}
