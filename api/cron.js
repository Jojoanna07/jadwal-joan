// api/cron.js — dipanggil tiap 1 menit oleh cron eksternal (mis. cron-job.org):
//   https://jadwal-joan.vercel.app/api/cron?key=CRON_SECRET
// Mengirim semua pengingat yang sudah jatuh tempo (≤ 10 menit lalu) dan belum terkirim.
import { storeConfigured, getJSON, setJSON } from '../lib/store.js';
import { vapidConfigured, sendToAll } from '../lib/push.js';

const LATE_LIMIT_MS = 10 * 60 * 1000;

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  const given = (req.query && req.query.key) || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  if (!secret || given !== secret) {
    res.statusCode = 401;
    return res.end(JSON.stringify({ error: 'unauthorized' }));
  }
  if (!storeConfigured() || !vapidConfigured()) {
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: 'not configured' }));
  }

  const now = Date.now();
  const [reminders, sent, acks, meta, cronSeen] = await Promise.all([
    getJSON('reminders', []), getJSON('sent', {}), getJSON('acks', {}), getJSON('meta', {}), getJSON('cronSeen', 0)
  ]);
  const before = JSON.stringify([sent, acks]);
  // Tanda "cron hidup" untuk kartu kesiapan di aplikasi (ditulis paling sering tiap 10 menit, hemat kuota).
  if (!cronSeen || now - cronSeen > 10 * 60 * 1000) await setJSON('cronSeen', now);

  const due = reminders.filter(r =>
    r.at <= now && r.at > now - LATE_LIMIT_MS && !sent[r.id] && !(r.wakeGroup && acks[r.wakeGroup])
  );

  const results = [];
  for (const r of due) {
    sent[r.id] = now;
    const out = await sendToAll({
      title: r.title,
      body: r.body,
      tag: r.tag,
      wakeGroup: r.wakeGroup || null,
      critical: r.critical,
      at: r.at
    }, { urgency: 'high', ttl: r.wakeGroup ? 180 : 900 });
    results.push({ id: r.id, ...out });
  }

  // Peringatan kalau pengingat hampir habis (aplikasi tidak dibuka > ~6 hari).
  const dayKey = new Date(now + 7 * 3600 * 1000).toISOString().slice(0, 10);
  if (meta.horizon && meta.horizon - now < 36 * 3600 * 1000 && !sent['stale-' + dayKey]) {
    sent['stale-' + dayKey] = now;
    await sendToAll({ title: '📲 Buka Jadwal Joan sebentar ya', body: 'Pengingat yang tersimpan di server hampir habis. Buka aplikasinya supaya jadwal minggu depan ikut tersinkron.', tag: 'joan-stale' });
  }

  // Bersihkan catatan lama (> 3 hari).
  for (const k of Object.keys(sent)) if (sent[k] < now - 3 * 86400000) delete sent[k];
  for (const k of Object.keys(acks)) if (acks[k] < now - 3 * 86400000) delete acks[k];
  if (JSON.stringify([sent, acks]) !== before) await Promise.all([setJSON('sent', sent), setJSON('acks', acks)]);

  res.statusCode = 200;
  res.end(JSON.stringify({ ok: true, due: due.length, results }));
}
