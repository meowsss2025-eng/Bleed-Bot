#!/bin/bash
# Auto-restart the Discord bot if it crashes
(while true; do
  pnpm --filter @workspace/discord-bot run start
  echo "[bleed] Bot exited, restarting in 5s..."
  sleep 5
done) &

# API server in foreground (keeps the VM alive + satisfies health check)
exec node --enable-source-maps artifacts/api-server/dist/index.mjs
