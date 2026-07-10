import type { Client } from "discord.js";
import { ActivityType } from "discord.js";

export async function onReady(client: Client<true>): Promise<void> {
  console.log(`[bleed] Logged in as ${client.user?.tag}`);
  console.log(`[bleed] Serving ${client.guilds.cache.size} guilds`);

  client.user?.setPresence({
    activities: [
      {
        name: "bleed",
        type: ActivityType.Watching,
      },
    ],
    status: "dnd",
  });
}
