import { EmbedBuilder } from "discord.js";

// Bleed-inspired color palette
export const Colors = {
  primary: 0xe74c3c,   // crimson red — Bleed's signature
  success: 0x2ecc71,   // green
  warning: 0xf39c12,   // amber
  error: 0xe74c3c,     // red
  neutral: 0x2b2d31,   // dark neutral
  muted: 0x71767d,     // muted gray
} as const;

/** Build a standard Bleed-style embed */
export function bleedEmbed(options: {
  description?: string;
  color?: number;
  title?: string;
  footer?: string;
  fields?: { name: string; value: string; inline?: boolean }[];
}): EmbedBuilder {
  const embed = new EmbedBuilder().setColor(options.color ?? Colors.primary);

  if (options.title) embed.setTitle(options.title);
  if (options.description) embed.setDescription(options.description);
  if (options.footer) embed.setFooter({ text: options.footer });
  if (options.fields?.length) embed.addFields(options.fields);

  return embed;
}

/** Quick success embed */
export function successEmbed(description: string): EmbedBuilder {
  return bleedEmbed({ description: `✅ ${description}`, color: Colors.success });
}

/** Quick error embed */
export function errorEmbed(description: string): EmbedBuilder {
  return bleedEmbed({ description: `✗ ${description}`, color: Colors.error });
}

/** Quick info embed */
export function infoEmbed(description: string): EmbedBuilder {
  return bleedEmbed({ description, color: Colors.primary });
}
