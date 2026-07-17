# Toramui — Self-Hosting Guide

Toramui is two services that run together:
- **Discord bot** — handles all commands
- **API server** — handles Spotify OAuth and the status page

Both are started by `start.sh` at the repo root.

---

## Option A — Docker (any VPS, Oracle Cloud Free Tier, etc.)

### 1. Get the code
```bash
git clone <your-repo-url> toramui
cd toramui
```

Or extract the `bot.zip` you downloaded from Replit.

### 2. Create your `.env` file
```bash
cp .env.example .env
nano .env   # fill in your values
```

Required values:
| Variable | Where to get it |
|---|---|
| `DISCORD_TOKEN` | [Discord Developer Portal](https://discord.com/developers/applications) → your app → Bot → Token |
| `SPOTIFY_CLIENT_ID` | [Spotify Dashboard](https://developer.spotify.com/dashboard) → your app → Settings |
| `SPOTIFY_CLIENT_SECRET` | same place |
| `SESSION_SECRET` | run `openssl rand -hex 32` and paste the output |
| `PUBLIC_URL` | the public URL where your API server is reachable (e.g. `https://api.yourdomain.com` or your server's IP like `http://123.456.789.0:3000`) |
| `DATABASE_URL` | your PostgreSQL connection string (optional if you don't use DB features) |

### 3. Add the Spotify redirect URI
In your [Spotify Dashboard](https://developer.spotify.com/dashboard) → your app → Settings → Redirect URIs, add:
```
<PUBLIC_URL>/api/spotify/callback
```

### 4. Start with Docker Compose
```bash
# Build and start in the background
docker compose up -d --build

# View logs
docker compose logs -f
```

Bot data (configs, tokens) is saved to `./data/` on your host and persists across restarts.

### 5. Stop / restart
```bash
docker compose down       # stop
docker compose restart    # restart without rebuilding
docker compose up -d --build  # rebuild after code changes
```

---

## Option B — Railway (free tier, no Docker needed)

Railway gives you ~500 free hours/month — enough for a bot.

### 1. Create a Railway account
Sign up at [railway.app](https://railway.app) and connect your GitHub account.

### 2. Deploy from GitHub
1. Push this repo to GitHub (or fork it).
2. In Railway → **New Project** → **Deploy from GitHub repo** → select your repo.
3. Railway auto-detects `railway.toml` and builds with nixpacks.

### 3. Set environment variables
In your Railway service → **Variables**, add all the same values from `.env.example`.

For `PUBLIC_URL`: after the first deploy, Railway gives you a domain like `https://toramui-xxx.up.railway.app`. Set that as `PUBLIC_URL` and redeploy.

---

## Option C — Render (free tier, sleeps after inactivity)

> ⚠️ Render's free tier spins down after 15 minutes of no traffic. The bot will restart when a request hits the API, but commands might miss messages while it's asleep. Use Railway or a VPS for reliable 24/7.

1. Push to GitHub.
2. In [Render](https://render.com) → **New Web Service** → connect your repo.
3. Set:
   - **Build Command:** `npm i -g pnpm && pnpm install && pnpm --filter @workspace/api-server run build`
   - **Start Command:** `bash start.sh`
4. Add environment variables in the Render dashboard.

---

## Option D — Oracle Cloud Free Tier (truly free, always-on VM)

Oracle gives you a permanently free ARM VM with 4 CPUs and 24 GB RAM.

1. Sign up at [cloud.oracle.com](https://cloud.oracle.com) — you'll need a credit card but won't be charged.
2. Create an **Ampere (ARM) VM** — pick the "Always Free" shape.
3. SSH into it and install Docker:
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose-plugin
   sudo usermod -aG docker $USER && newgrp docker
   ```
4. Follow **Option A** above from step 1.
5. Open port 3000 in Oracle's Security List (Networking → VCN → Security Lists → add ingress rule for TCP 3000).

---

## Updating after code changes

```bash
git pull
docker compose up -d --build   # rebuilds and restarts
```
