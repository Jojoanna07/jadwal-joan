// lib/store.js — penyimpanan kecil di Upstash Redis (REST API, tanpa SDK).
// Env yang didukung: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
// atau KV_REST_API_URL + KV_REST_API_TOKEN (nama dari integrasi Vercel Marketplace).

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const PREFIX = 'joan:';

export function storeConfigured() {
  return Boolean(URL_ && TOKEN);
}

async function command(args) {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args)
  });
  if (!res.ok) throw new Error(`Redis ${res.status}: ${await res.text()}`);
  const data = await res.json();
  if (data.error) throw new Error(`Redis: ${data.error}`);
  return data.result;
}

export async function getJSON(key, fallback) {
  const raw = await command(['GET', PREFIX + key]);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function setJSON(key, value) {
  await command(['SET', PREFIX + key, JSON.stringify(value)]);
}
