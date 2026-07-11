import { Router, type IRouter } from "express";
import path from "node:path";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";

const router: IRouter = Router();

// Shared data dir with the discord bot
const DATA_DIR = path.join(__dirname, "../../discord-bot/data");

function getBaseUrl(): string {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  throw new Error(
    "Set the PUBLIC_URL environment variable to the public URL of this API server (e.g. https://your-domain.com)."
  );
}

function ensureDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

function readJson<T>(file: string): Record<string, T> {
  const p = path.join(DATA_DIR, file);
  if (!existsSync(p)) return {};
  try { return JSON.parse(readFileSync(p, "utf-8")); } catch { return {}; }
}

function writeJson<T>(file: string, data: Record<string, T>) {
  ensureDir();
  writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), "utf-8");
}

/** Exchange auth code for tokens and store them */
router.get("/spotify/callback", async (req, res) => {
  const { code, state, error } = req.query as Record<string, string>;

  if (error) {
    res.send(htmlPage("Access Denied", "You cancelled the Spotify connection.", false));
    return;
  }

  if (!code || !state) {
    res.status(400).send(htmlPage("Bad Request", "Missing code or state parameter.", false));
    return;
  }

  // Look up the pending state → Discord user ID
  const states = readJson<{ userId: string; expiresAt: number }>("spotify-states.json");
  const entry = states[state];

  if (!entry || Date.now() > entry.expiresAt) {
    res.status(400).send(htmlPage("Expired Link", "This authorization link has expired. Run `.spotify connect` again.", false));
    return;
  }

  const { userId } = entry;

  // Exchange code for tokens
  const clientId = process.env.SPOTIFY_CLIENT_ID!;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;
  const redirectUri = `${getBaseUrl()}/api/spotify/callback`;

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    const body = await tokenRes.text();
    req.log.error({ body }, "Spotify token exchange failed");
    res.status(500).send(htmlPage("Connection Failed", "Spotify rejected the token exchange. Try `.spotify connect` again.", false));
    return;
  }

  const tokens = await tokenRes.json() as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };

  // Store tokens keyed by Discord user ID
  const allTokens = readJson<{
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
  }>("spotify-tokens.json");

  allTokens[userId] = {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
  };
  writeJson("spotify-tokens.json", allTokens);

  // Remove used state
  delete states[state];
  writeJson("spotify-states.json", states);

  res.send(htmlPage("Connected!", "Your Spotify account is now linked. You can close this tab and return to Discord.", true));
});

function htmlPage(title: string, message: string, success: boolean): string {
  const color = success ? "#2ecc71" : "#e74c3c";
  const icon = success ? "✓" : "✗";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:#0d0d0d;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
      display:flex;align-items:center;justify-content:center;min-height:100vh}
    .card{background:#1a1a1a;border:1px solid #2a2a2a;border-radius:12px;padding:40px;
      max-width:400px;width:90%;text-align:center}
    .icon{font-size:48px;color:${color};margin-bottom:16px}
    h1{font-size:22px;font-weight:600;margin-bottom:10px}
    p{color:#aaa;font-size:14px;line-height:1.6}
    .bar{width:48px;height:3px;background:${color};border-radius:2px;margin:18px auto 0}
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">${icon}</div>
    <h1>${title}</h1>
    <p>${message}</p>
    <div class="bar"></div>
  </div>
</body>
</html>`;
}

export default router;
