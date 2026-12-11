// api/push.js — daftar HP, sinkron pengingat, check-in bangun, uji coba push.
//
// GET  /api/push                      → status konfigurasi + VAPID public key
// GET  /api/push?action=genkeys       → buat pasangan VAPID baru (HANYA saat belum dikonfigurasi)
// POST /api/push {action:'subscribe', subscription}        (butuh header x-joan-pin)
// POST /api/push {action:'sync', reminders, ackToken}      (butuh header x-joan-pin)
// POST /api/push {action:'test'}                           (butuh header x-joan-pin)
// POST /api/push {action:'ack', group, token}              (token dari payload notifikasi)
import { storeConfigured, getJSON, setJSON } from '../lib/store.js';
import { vapidConfigured, sendToAll, generateKeys } from '../lib/push.js';

const MAX_REMINDERS = 1500;

function json(res, code, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function pinOk(req) {
  const pin = process.env.PUSH_PIN;
  return Boolean(pin) && req.headers['x-joan-pin'] === pin;
}

function cleanReminder(r) {
  if (!r || typeof r.id !== 'string' || typeof r.at !== 'number') return null;
  return {
    id: r.id.slice(0, 120),
    at: r.at,
    title: String(r.title || '').slice(0, 140),
    body: String(r.body || '').slice(0, 300),
    tag: String(r.tag || r.id).slice(0, 80),
    wakeGroup: r.wakeGroup ? String(r.wakeGroup).slice(0, 40) : undefined,
    critical: Boolean(r.critical)
  };
}

export default async function handler(req, res) {
  const configured = storeConfigured() && vapidConfigured() && Boolean(process.env.PUSH_PIN);

  if (req.method === 'GET') {
    const action = req.query && req.query.action;
    if (action === 'genkeys') {
      if (vapidConfigured()) return json(res, 403, { error: 'VAPID sudah dikonfigurasi.' });
      return json(res, 200, { ...generateKeys(), note: 'Salin ke Environment Variables di Vercel: VAPID_PUBLIC_KEY & VAPID_PRIVATE_KEY, lalu Redeploy.' });
    }
    let cronSeenAt = null;
    if (storeConfigured()) {
      try { cronSeenAt = (await getJSON('cronSeen', 0)) || null; } catch (e) { cronSeenAt = null; }
    }
    return json(res, 200, {
      configured,
      cronSeenAt,
      missing: {
        redis: !storeConfigured(),
        vapid: !vapidConfigured(),
        pin: !process.env.PUSH_PIN,
        cronSecret: !process.env.CRON_SECRET
      },
      publicKey: process.env.VAPID_PUBLIC_KEY || null
    });
  }

  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!configured) return json(res, 503, { error: 'Push server belum dikonfigurasi. Lihat PANDUAN_NOTIFIKASI.md.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const action = body.action;

  // Check-in "Aku sudah bangun" — diverifikasi dengan token acak, bukan PIN (service worker tidak tahu PIN).
  if (action === 'ack') {
    const token = await getJSON('ackToken', null);
    if (!token || body.token !== token) return json(res, 403, { error: 'Token salah' });
    const acks = await getJSON('acks', {});
    acks[String(body.group).slice(0, 40)] = Date.now();
    await setJSON('acks', acks);
    return json(res, 200, { ok: true });
  }

  if (!pinOk(req)) return json(res, 401, { error: 'PIN salah' });

  if (action === 'subscribe') {
    const sub = body.subscription;
    if (!sub || typeof sub.endpoint !== 'string' || !sub.keys) return json(res, 400, { error: 'Subscription tidak valid' });
    const subs = (await getJSON('subs', [])).filter(s => s.endpoint !== sub.endpoint);
    subs.push({ endpoint: sub.endpoint, keys: sub.keys, addedAt: Date.now(), label: String(body.label || '').slice(0, 60) });
    await setJSON('subs', subs.slice(-5)); // maksimal 5 perangkat
    return json(res, 200, { ok: true, devices: Math.min(subs.length, 5) });
  }

  if (action === 'sync') {
    const list = Array.isArray(body.reminders) ? body.reminders.slice(0, MAX_REMINDERS).map(cleanReminder).filter(Boolean) : [];
    await setJSON('reminders', list);
    if (typeof body.ackToken === 'string' && body.ackToken.length >= 16) await setJSON('ackToken', body.ackToken.slice(0, 64));
    // Check-in dari aplikasi juga dihitung sebagai ack.
    if (body.checkins && typeof body.checkins === 'object') {
      const acks = await getJSON('acks', {});
      for (const k of Object.keys(body.checkins)) acks['wake-' + k.slice(0, 10)] = body.checkins[k];
      await setJSON('acks', acks);
    }
    const horizon = list.reduce((m, r) => Math.max(m, r.at), 0);
    await setJSON('meta', { syncedAt: Date.now(), horizon, count: list.length });
    return json(res, 200, { ok: true, count: list.length, horizon });
  }

  if (action === 'test') {
    const result = await sendToAll({
      title: '✅ Push dari server berhasil!',
      body: 'Kalau notif ini muncul saat aplikasi ditutup, berarti pengingat jadwal sudah jalan.',
      tag: 'joan-test'
    });
    return json(res, 200, { ok: true, ...result });
  }

  return json(res, 400, { error: 'Aksi tidak dikenal' });
}
