import type { Client, Collection, SlashCommandBuilder, SlashCommandOptionsOnlyBuilder } from "discord.js";
import type { ChatInputCommandInteraction, Message } from "discord.js";

export interface SlashCommand {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export interface PrefixCommand {
  name: string;
  aliases?: string[];
  description: string;
  usage: string;
  execute: (message: Message, args: string[], client: ExtendedClient) => Promise<void>;
}

export interface ExtendedClient extends Client {
  slashCommands: Collection<string, SlashCommand>;
  prefixCommands: Collection<string, PrefixCommand>;
}

export interface GuildConfig {
  prefix: string;
  customCommands?: string[];
}

export interface UserConfig {
  timezone?: string;
}
