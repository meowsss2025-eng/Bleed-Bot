/**
 * Spotify Web API client.
 * Uses stored OAuth tokens; auto-refreshes when expired.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const __dir = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dir, "../../data");
const TOKENS_FILE = path.join(DATA_DIR, "spotify-tokens.json");

interface StoredToken {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface SpotifyTrack {
  name: string;
  artists: string;
  album: string;
  albumArtUrl: string | null;
  durationMs: number;
  progressMs: number;
  isPlaying: boolean;
  spotifyUrl: string;
}

function readTokens(): Record<string, StoredToken> {
  if (!existsSync(TOKENS_FILE)) return {};
  try { return JSON.parse(readFileSync(TOKENS_FILE, "utf-8")); } catch { return {}; }
}

function saveTokens(tokens: Record<string, StoredToken>) {
  writeFileSync(TOKENS_FILE, JSON.stringify(tokens, null, 2), "utf-8");
}

export function hasSpotifyConnected(userId: string): boolean {
  return !!readTokens()[userId];
}

export function disconnectSpotify(userId: string): void {
  const tokens = readTokens();
  delete tokens[userId];
  saveTokens(tokens);
}

/** Get a valid access token, refreshing if needed. Returns null if not connected. */
async function getAccessToken(userId: string): Promise<string | null> {
  const tokens = readTokens();
  const entry = tokens[userId];
  if (!entry) return null;

  // Refresh if within 60 seconds of expiry
  if (Date.now() > entry.expiresAt - 60_000) {
    const clientId = process.env.SPOTIFY_CLIENT_ID!;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;

    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: entry.refreshToken,
      }),
    });

    if (!res.ok) {
      // Refresh failed — token revoked or expired; remove it
      delete tokens[userId];
      saveTokens(tokens);
      return null;
    }

    const data = await res.json() as {
      access_token: string;
      refresh_token?: string;
      expires_in: number;
    };

    tokens[userId] = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? entry.refreshToken,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
    saveTokens(tokens);
    return data.access_token;
  }

  return entry.accessToken;
}

/** Fetch the currently playing track from Spotify. Returns null if nothing is playing. */
export async function getCurrentlyPlaying(userId: string): Promise<SpotifyTrack | null> {
  const token = await getAccessToken(userId);
  if (!token) return null;

  const res = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 204) return null; // Explicitly nothing playing
  if (res.status === 403) throw new Error("PREMIUM_REQUIRED");
  if (!res.ok) throw new Error(`Spotify API error: ${res.status}`);

  const data = await res.json() as {
    is_playing: boolean;
    progress_ms: number;
    item: {
      name: string;
      duration_ms: number;
      artists: { name: string }[];
      album: {
        name: string;
        images: { url: string; width: number }[];
      };
      external_urls: { spotify: string };
    } | null;
  };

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
    spotifyUrl: data.item.external_urls.spotify,
  };
}
