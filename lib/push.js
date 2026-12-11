// lib/push.js — kirim Web Push ke semua HP yang terdaftar.
import webpush from 'web-push';
import { getJSON, setJSON } from './store.js';

export function vapidConfigured() {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

let ready = false;
function init() {
  if (ready) return;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:jadwal-joan@example.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  ready = true;
}

/** Kirim payload ke semua subscription. Subscription yang sudah mati (404/410) dihapus. */
export async function sendToAll(payload, opts = {}) {
  init();
  const subs = await getJSON('subs', []);
  let sent = 0;
  const dead = new Set();
  await Promise.all(subs.map(async (sub) => {
    try {
      await webpush.sendNotification(sub, JSON.stringify(payload), {
        TTL: opts.ttl || 600,
        urgency: opts.urgency || 'high',
        topic: opts.topic
      });
      sent++;
    } catch (err) {
      if (err && (err.statusCode === 404 || err.statusCode === 410)) dead.add(sub.endpoint);
      else console.error('push gagal', err && err.statusCode, err && err.body);
    }
  }));
  if (dead.size) await setJSON('subs', subs.filter(s => !dead.has(s.endpoint)));
  return { sent, total: subs.length, removed: dead.size };
}

export function generateKeys() {
  return webpush.generateVAPIDKeys();
}
