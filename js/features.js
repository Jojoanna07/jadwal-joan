/**
 * features.js - Fitur v4 Jadwal Joan:
 *  1. Mode Bangun (check-in "Aku sudah bangun" + tantangan kecil + alarm berulang)
 *  2. Notifikasi HP lewat Web Push (server Vercel) — tetap jalan walau aplikasi ditutup
 *  3. Tugas Bendahara (pengingat berulang mingguan / bulanan)
 *  4. Waktu Pribadi (blok belajar Jepang / recharge sebagai komitmen beneran)
 *  5. "Ada yang ngajak dadakan?" → cek jadwal + saran pesan menolak yang jujur
 */

const E = window.JoanEngine;

function $(id) { return document.getElementById(id); }
function todayKey() { return E.dateKey(new Date()); }

// =====================================================================
// INIT
// =====================================================================
function initFeatures() {
  const host = $('feature-modals');
  if (host) host.innerHTML = FEATURE_MODALS_HTML;

  // Service worker WAJIB terdaftar supaya notifikasi bisa muncul di HP Android.
  // (Versi lama tidak pernah mendaftarkan service worker → notifikasi HP tidak pernah jalan.)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(err => console.warn('SW gagal didaftarkan', err));
  }

  const params = new URLSearchParams(location.search);
  if (params.get('wake')) {
    history.replaceState(null, '', location.pathname);
    setTimeout(openWakeChallenge, 300);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (currentView === 'today') renderTodayView();
      schedulePushSync();
    }
  });
  setTimeout(schedulePushSync, 2500);
}

// =====================================================================
// 1. MODE BANGUN
// =====================================================================
let wakeSoundTimer = null;

function getWakeInfo(date) {
  const plan = getPlan(date);
  const wake = plan.events.find(e => e.isWake);
  const first = plan.events.find(e => e.tag === 'kuliah' || e.isSudden);
  const critical = plan.events.filter(e => e.critical);
  return { plan, wake, first, critical };
}

function renderWakeCard() {
  const el = $('wake-card');
  if (!el) return;
  const now = new Date();
  const tk = todayKey();
  const { wake, first, critical } = getWakeInfo(now);
  const tmr = getWakeInfo(E.addDays(now, 1));
  const checked = wakeCheckins[tk];
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const wakeMin = wake ? E.toMin(wake.start) : null;
  const late = wake && !checked && nowMin >= wakeMin && nowMin < wakeMin + 180;

  // Streak check-in
  let streak = 0;
  for (let i = checked ? 0 : 1; i < 60; i++) {
    if (wakeCheckins[E.dateKey(E.addDays(now, -i))]) streak++; else break;
  }

  let status;
  if (checked) {
    status = `<div class="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300/60 text-xs text-emerald-800 dark:text-emerald-200">✅ Check-in bangun jam <strong>${new Date(checked).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</strong>. Mantap! ${streak > 1 ? `🔥 ${streak} hari beruntun.` : ''}</div>`;
  } else if (late) {
    status = `<button onclick="openWakeChallenge()" class="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-extrabold animate-pulse shadow-lg">⏰ AKU SUDAH BANGUN ✅</button>`;
  } else if (wake && nowMin >= wakeMin - 90 && nowMin < wakeMin) {
    status = `<button onclick="openWakeChallenge()" class="w-full py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold">✅ Check-in bangun hari ini</button>`;
  } else {
    status = '';
  }

  const tmrLine = tmr.wake
    ? `<div class="p-3 rounded-2xl ${tmr.critical.length ? 'bg-rose-50 dark:bg-rose-950/30 border border-rose-300/60' : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800'} text-xs space-y-1">
        <div class="font-bold ${tmr.critical.length ? 'text-rose-700 dark:text-rose-300' : 'text-slate-800 dark:text-slate-200'}">${tmr.critical.length ? '🚨 Besok ada kelas KRITIS' : '🌙 Besok'}: bangun <span class="font-mono">${tmr.wake.start}</span>${tmr.first ? ` • ${escapeHTML(tmr.first.title)} ${tmr.first.start}` : ''}</div>
        ${tmr.critical.length ? `<div class="text-rose-700 dark:text-rose-300">Kritis: ${tmr.critical.map(c => `${escapeHTML(c.title.replace(/^KULIAH \d+:\s*/, ''))} (${c.start})`).join(', ')}</div>` : ''}
        <div class="text-slate-600 dark:text-slate-400">Pasang alarm HP: <span class="font-mono font-bold">${[-5, 0, 5, 10].map(d => E.toHHMM(E.toMin(tmr.wake.start) + d)).join(' • ')}</span></div>
      </div>`
    : '';

  el.innerHTML = `
    <div class="bg-white dark:bg-slate-900 border ${critical.length && !checked ? 'border-rose-400/70' : 'border-slate-200 dark:border-slate-800'} rounded-3xl p-5 shadow-sm space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2"><span>⏰</span> Mode Bangun</h3>
        ${wake ? `<span class="text-[11px] font-mono font-bold text-slate-500">Hari ini ${wake.start}</span>` : ''}
      </div>
      ${critical.length && !checked ? `<p class="text-xs text-rose-600 dark:text-rose-400 font-semibold">🚨 Hari ini: ${escapeHTML(critical[0].title)} (${critical[0].start}). Jangan sampai bolos lagi!</p>` : ''}
      ${status}
      ${tmrLine}
      <details class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        <summary class="cursor-pointer font-semibold text-slate-600 dark:text-slate-300">Kenapa alarm sering kelewat & cara bikin ampuh</summary>
        <ul class="list-disc pl-4 mt-1 space-y-0.5">
          <li><strong>Jujur:</strong> aplikasi web tidak bisa menggantikan alarm HP. Notifikasi ini <em>pelengkap</em>, alarm bawaan HP tetap utama.</li>
          <li>Pasang <strong>3–4 alarm</strong> (jam di atas) dan <strong>taruh HP jauh dari kasur</strong> supaya harus berdiri untuk mematikan.</li>
          <li>Pakai aplikasi alarm yang wajib menyelesaikan tugas (misal Alarmy: scan barcode di kamar mandi).</li>
          <li>Minta teman sekelas/kos <strong>miscall</strong> di hari kelas kritis kalau kamu belum chat "udah bangun" jam sekian.</li>
          <li>Notif bangun di sini diulang tiap ${appSettings.wakeRepeatEvery} menit selama ${appSettings.wakeRepeatFor} menit sampai kamu check-in.</li>
        </ul>
      </details>
    </div>`;
}

let wakeChallenge = null;
function openWakeChallenge() {
  const a = 11 + Math.floor(Math.random() * 38);
  const b = 11 + Math.floor(Math.random() * 38);
  wakeChallenge = a + b;
  $('wake-q').textContent = `${a} + ${b} = ?`;
  $('wake-answer').value = '';
  $('wake-msg').textContent = '';
  $('modal-wake').classList.remove('hidden');
  setTimeout(() => $('wake-answer').focus(), 100);
}

function closeWakeChallenge() {
  $('modal-wake').classList.add('hidden');
}

function submitWakeChallenge(e) {
  e.preventDefault();
  if (Number($('wake-answer').value) !== wakeChallenge) {
    $('wake-msg').textContent = 'Belum bener 😴 Coba lagi, pelan-pelan.';
    openWakeChallengeRetry();
    return;
  }
  const tk = todayKey();
  wakeCheckins[tk] = Date.now();
  saveExtras();
  stopWakeAlarmSound();
  sendWakeAck(tk);
  closeWakeChallenge();
  const { first } = getWakeInfo(new Date());
  showToast(`☀️ Selamat pagi, Joan! ${first ? `${first.title} jam ${first.start}.` : ''} Minum air dulu ya.`);
  renderTodayView();
}

function openWakeChallengeRetry() {
  const msg = $('wake-msg').textContent;
  openWakeChallenge();
  $('wake-msg').textContent = msg;
}

function startWakeAlarmSound() {
  if (wakeSoundTimer || wakeCheckins[todayKey()]) return;
  let n = 0;
  wakeSoundTimer = setInterval(() => {
    if (wakeCheckins[todayKey()] || n++ > 150) return stopWakeAlarmSound();
    playChime();
    if (navigator.vibrate) navigator.vibrate([400, 150, 400]);
  }, 2000);
}

function stopWakeAlarmSound() {
  clearInterval(wakeSoundTimer);
  wakeSoundTimer = null;
}

// =====================================================================
// 2. NOTIFIKASI HP (WEB PUSH)
// =====================================================================
function getPushConfig() {
  return readJSON('joan_push', { enabled: false, pin: '' });
}
function isPushActive() {
  const c = getPushConfig();
  return Boolean(c.enabled && c.pin);
}
function getAckToken() {
  let t = localStorage.getItem('joan_ack_token');
  if (!t) {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    t = Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('joan_ack_token', t);
  }
  return t;
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

async function pushApi(body) {
  const res = await fetch('/api/push', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-joan-pin': getPushConfig().pin || '' },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

async function enablePush() {
  const pin = ($('push-pin').value || '').trim();
  const out = $('push-status-msg');
  const say = (t) => { if (out) out.textContent = t; };
  if (!pin) return say('Isi PIN dulu (sama dengan PUSH_PIN di Vercel).');
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return say('Browser ini belum mendukung Web Push. Di iPhone: buka lewat ikon di Layar Utama (Add to Home Screen), iOS 16.4+.');
  }
  try {
    say('Meminta izin notifikasi…');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return say('Izin notifikasi ditolak. Buka pengaturan situs di browser → izinkan Notifikasi.');
    const status = await fetch('/api/push').then(r => r.json());
    if (!status.publicKey) return say('Server push belum dikonfigurasi (VAPID belum ada). Ikuti PANDUAN_NOTIFIKASI.md.');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(status.publicKey) });
    localStorage.setItem('joan_push', JSON.stringify({ enabled: true, pin }));
    say('Mendaftarkan HP ini ke server…');
    await pushApi({ action: 'subscribe', subscription: sub.toJSON(), label: navigator.userAgent.slice(0, 60) });
    await schedulePushSync(true);
    say('✅ Push aktif! Coba tombol "Kirim tes dari server", lalu tutup aplikasinya.');
    renderPushSettings();
  } catch (err) {
    localStorage.setItem('joan_push', JSON.stringify({ enabled: false, pin }));
    say('Gagal: ' + err.message);
  }
}

async function disablePush() {
  localStorage.setItem('joan_push', JSON.stringify({ enabled: false, pin: getPushConfig().pin }));
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) await sub.unsubscribe();
  } catch (e) { /* abaikan */ }
  renderPushSettings();
  showToast('Push dimatikan di HP ini.');
}

async function testServerPush() {
  try {
    const r = await pushApi({ action: 'test' });
    showToast(`📨 Dikirim ke ${r.sent}/${r.total} perangkat. Tutup aplikasi & tunggu notifnya.`);
  } catch (err) {
    showToast('Gagal kirim tes: ' + err.message);
  }
}

let _lastSync = 0;
async function schedulePushSync(force) {
  if (!isPushActive()) return;
  if (!force && Date.now() - _lastSync < 60000) return;
  _lastSync = Date.now();
  const reminders = E.buildReminders(new Date(), 7, getState(), Object.assign({}, appSettings, { checkins: wakeCheckins }));
  try {
    const r = await pushApi({ action: 'sync', reminders, ackToken: getAckToken(), checkins: wakeCheckins });
    localStorage.setItem('joan_push_meta', JSON.stringify({ syncedAt: Date.now(), count: r.count, horizon: r.horizon }));
    if (currentView === 'settings') renderPushSettings();
  } catch (err) {
    console.warn('Sinkron push gagal', err);
  }
}

async function sendWakeAck(dateK) {
  if (!isPushActive()) return;
  try {
    await pushApi({ action: 'ack', group: 'wake-' + dateK, token: getAckToken() });
  } catch (e) {
    console.warn('ack gagal', e);
  }
}

async function renderPushSettings() {
  const el = $('push-settings');
  if (!el) return;
  const cfg = getPushConfig();
  const meta = readJSON('joan_push_meta', null);
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  el.innerHTML = `
    <div class="bg-white dark:bg-slate-900 border border-blue-300/60 dark:border-blue-800 rounded-3xl p-6 shadow-sm space-y-3 md:col-span-2">
      <div class="flex items-center gap-3">
        <span class="text-2xl p-2.5 rounded-2xl bg-blue-500/10 text-blue-500">📲</span>
        <div>
          <h3 class="font-bold text-base text-slate-900 dark:text-white">Notifikasi HP (walau aplikasi ditutup)</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">Status: ${isPushActive() ? '<strong class="text-emerald-600">✅ Push aktif</strong>' : '<strong class="text-rose-600">Belum aktif</strong>'} • Izin browser: ${perm} • ${standalone ? 'Terpasang di Layar Utama ✅' : 'Belum dibuka dari Layar Utama'}</p>
        </div>
      </div>
      <div id="notif-ready"></div>
      ${meta ? `<p class="text-[11px] text-slate-500">Terakhir sinkron: ${new Date(meta.syncedAt).toLocaleString('id-ID')} • ${meta.count} pengingat tersimpan sampai ${meta.horizon ? new Date(meta.horizon).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }) : '-'}. Buka aplikasi minimal seminggu sekali supaya terus terisi.</p>` : ''}
      <div class="flex flex-col sm:flex-row gap-2">
        <input id="push-pin" type="password" inputmode="numeric" placeholder="PIN (PUSH_PIN di Vercel)" value="${escapeHTML(cfg.pin || '')}" class="flex-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">
        ${isPushActive()
          ? `<button onclick="testServerPush()" class="px-4 py-2.5 text-xs font-bold rounded-xl bg-blue-600 text-white">📨 Kirim tes dari server</button>
             <button onclick="schedulePushSync(true).then(()=>showToast('🔄 Tersinkron'))" class="px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700">🔄 Sinkron</button>
             <button onclick="disablePush()" class="px-4 py-2.5 text-xs font-semibold rounded-xl text-rose-600 border border-rose-200 dark:border-rose-900/40">Matikan</button>`
          : `<button onclick="enablePush()" class="px-4 py-2.5 text-xs font-bold rounded-xl bg-blue-600 text-white">🔔 Aktifkan push di HP ini</button>`}
      </div>
      <p id="push-status-msg" class="text-[11px] font-semibold text-blue-700 dark:text-blue-300"></p>
      <label class="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
        <input type="checkbox" ${appSettings.everyActivity ? 'checked' : ''} onchange="appSettings.everyActivity=this.checked; saveExtras(); schedulePushSync(true)"> Notif tiap ganti kegiatan (matikan = hanya bangun, kuliah, berangkat, rapat, bendahara & yang digeser)
      </label>
      <label class="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
        Peringatan malam untuk besok jam <input type="time" value="${appSettings.nightBeforeAt}" onchange="appSettings.nightBeforeAt=this.value; saveExtras(); schedulePushSync(true)" class="p-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono">
      </label>
      <details class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        <summary class="cursor-pointer font-semibold text-slate-600 dark:text-slate-300">Batasan yang perlu kamu tahu</summary>
        <ul class="list-disc pl-4 mt-1 space-y-0.5">
          <li>Push butuh setup server sekali (Upstash + cron tiap menit). Langkahnya di <strong>PANDUAN_NOTIFIKASI.md</strong>.</li>
          <li><strong>iPhone:</strong> wajib dibuka dari ikon Layar Utama (Share → Add to Home Screen), iOS 16.4 ke atas.</li>
          <li><strong>Android:</strong> matikan "Penghemat baterai" untuk Chrome & jangan matikan notifikasi Chrome. Mode DND/Senyap akan ikut membisukan notif ini.</li>
          <li>Notif bisa telat ±1 menit. Untuk bangun pagi, <strong>alarm HP tetap yang utama</strong>.</li>
          <li>Tanpa push server, notif hanya muncul saat aplikasi sedang terbuka.</li>
        </ul>
      </details>
    </div>`;
  renderNotifReady();
}

// ---------- Cek kesiapan notifikasi (langkah demi langkah) ----------
function randomSecret(n) {
  const arr = new Uint8Array(n);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
}

function copyText(t, label) {
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
    .then(() => showToast(`📋 ${label || 'Teks'} disalin`))
    .catch(() => window.prompt('Salin manual:', t));
}

async function renderNotifReady() {
  const host = $('notif-ready');
  if (!host) return;
  let st = null;
  try { st = await fetch('/api/push', { cache: 'no-store' }).then(r => r.ok ? r.json() : null); } catch (e) { st = null; }
  const origin = location.origin;
  const miss = (st && st.missing) || {};
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const cronOk = Boolean(st && st.cronSeenAt && Date.now() - st.cronSeenAt < 15 * 60 * 1000);
  const known = Boolean(st);
  const steps = [
    {
      ok: known && !miss.redis, t: 'Server: database kecil (Upstash, gratis)',
      s: 'Di laptop buka <b>vercel.com</b> → project <b>jadwal-joan</b> → tab <b>Storage</b> → <b>Create Database</b> / Marketplace → pilih <b>Upstash for Redis</b> → paket <b>Free</b> → <b>Connect</b> ke project jadwal-joan.'
    },
    {
      ok: known && !miss.vapid, t: 'Server: kunci pengirim notif (VAPID)',
      s: `Ketuk <button class="tl-act" onclick="window.open('${origin}/api/push?action=genkeys','_blank')">🔑 Buat kunci</button> → di Vercel → <b>Settings</b> → <b>Environment Variables</b>, tambahkan <code>VAPID_PUBLIC_KEY</code> = publicKey dan <code>VAPID_PRIVATE_KEY</code> = privateKey. Private key jangan dibagikan ke siapa pun.`
    },
    {
      ok: known && !miss.pin && !miss.cronSecret, t: 'Server: PIN & kata rahasia cron',
      s: `Tambahkan juga <code>PUSH_PIN</code> = angka bebas (misal 6 digit, ingat ya) dan <code>CRON_SECRET</code> = teks acak <button class="tl-act" onclick="copyText(randomSecret(32),'CRON_SECRET acak')">🎲 Salin teks acak</button>. Lalu <b>Deployments</b> → titik tiga → <b>Redeploy</b>.`
    },
    {
      ok: cronOk, t: 'Server: pemicu tiap menit (cron-job.org, gratis)',
      s: `Daftar di <b>cron-job.org</b> → <b>Create cronjob</b> → URL: <code>${origin}/api/cron?key=ISI_CRON_SECRET</code> → jadwal <b>Every 1 minute</b> → Save. Centang ini muncul sendiri ±1 menit setelah cron jalan.`
    },
    {
      ok: standalone, t: 'HP: pasang sebagai aplikasi',
      s: 'Buka situs ini di <b>Chrome</b> → menu ⋮ → <b>Instal aplikasi</b> (bukan cuma "Tambahkan ke layar utama"), lalu buka dari ikon barunya. Di Xiaomi/Redmi, kalau ikonnya nggak muncul: Setelan → Aplikasi → Chrome → Izin lainnya → izinkan <b>Pintasan layar utama</b>. Ikon lama boleh dihapus dulu supaya logonya ganti.'
    },
    {
      ok: perm === 'granted', t: 'HP: izinkan notifikasi',
      s: perm === 'denied'
        ? 'Izin sedang <b>diblokir</b>. Tahan ikon aplikasi → Info aplikasi → Notifikasi → aktifkan.'
        : '<button class="tl-act" onclick="Notification.requestPermission().then(renderPushSettings)">🔔 Minta izin</button>'
    },
    {
      ok: isPushActive(), t: 'HP: daftarkan HP ini',
      s: 'Isi PIN (yang sama dengan <code>PUSH_PIN</code>) di kotak bawah → <b>Aktifkan push di HP ini</b>.'
    },
    {
      ok: false, t: 'Tes!', test: true,
      s: 'Tekan <b>Kirim tes dari server</b>, lalu langsung tutup aplikasinya. Kalau notif "Jadwal Joan" dengan logo pink muncul, berarti beres 🎉'
    }
  ];
  const firstTodo = steps.findIndex(x => !x.ok);
  host.innerHTML = `
    <div class="ready-head flex items-center justify-between mb-2">
      <span class="hand-title" style="font-size:1.2rem">Cek kesiapan notifikasi</span>
      <button class="tl-act" onclick="renderNotifReady()">↻ cek ulang</button>
    </div>
    ${known ? '' : '<p class="text-[11px] text-rose-600 mb-2">Server belum bisa dicek dari sini (offline atau dibuka dari file lokal).</p>'}
    <ol class="ready-list">${steps.map((x, i) => `
      <li class="ready-step ${x.ok ? 'ok' : i === firstTodo ? 'todo' : ''}">
        <span class="ready-dot">${x.ok ? '✓' : i + 1}</span>
        <div><div class="ready-t">${x.t}${i === firstTodo ? ' <span class="tl-pill tl-pill-hot">langkah berikutnya</span>' : ''}</div>
        ${x.ok ? '' : `<div class="ready-s">${x.s}</div>`}</div>
      </li>`).join('')}
    </ol>
    <details class="info-fold mt-3">
      <summary>🔊 Kenapa notif nggak bunyi / "ngumpet"?</summary>
      <div class="ready-s mt-2 space-y-1.5">
        <p><b>Bunyi "ting" saat aplikasi terbuka</b> itu suara dari dalam aplikasi, jadi ikut volume <b>Media</b>. Bisa dimatikan lewat tombol 🔔 di pojok atas.</p>
        <p><b>Notif sistem</b> (yang muncul di bar atas) ikut volume <b>Ringtone/Notifikasi</b>, sama kayak WhatsApp. Jadi kalau HP lagi <b>Senyap</b> atau <b>Jangan Ganggu (DND)</b> nyala, notifnya tetap masuk tapi <b>tanpa suara</b>. Ini aturan HP, aplikasi web mana pun nggak bisa nembus.</p>
        <p><b>Yang bisa bunyi walau HP senyap/DND cuma Alarm</b> (aplikasi Jam). Makanya buat bangun pagi & kelas kritis, pasang alarm di Jam sesuai jam di kartu Mode Bangun. Notif dari sini jadi lapisan kedua.</p>
        <p><b>Biar notif nggak "ngumpet"</b> (Xiaomi/Redmi): Setelan → Aplikasi → Kelola aplikasi → <b>Jadwal Joan</b> (atau Chrome kalau belum terpasang) → Notifikasi → nyalakan <b>Notifikasi mengambang</b>, <b>Layar kunci</b>, dan <b>Suara</b>. Lalu di Baterai pilih <b>Tanpa batasan</b>.</p>
        <p><b>Jadwal DND kamu</b> (Setelan → Suara & getaran → Jangan Ganggu → Jadwal): pastikan selesainya <b>sebelum</b> jam bangun, biar notif pagi bisa bunyi.</p>
      </div>
    </details>`;
}

// =====================================================================
// 3. TUGAS BENDAHARA
// =====================================================================
const TASK_PRESETS = [
  { title: 'Tagih uang kas anggota', freq: 'weekly', weekday: 'senin', time: '19:00', duration: 20, note: 'Kirim pengingat di grup + catat yang sudah bayar' },
  { title: 'Catat pemasukan & pengeluaran minggu ini', freq: 'weekly', weekday: 'minggu', time: '19:00', duration: 30, note: 'Cocokkan dengan bukti transfer / nota' },
  { title: 'Rekap & simpan bukti transfer / nota', freq: 'weekly', weekday: 'kamis', time: '15:00', duration: 20, note: 'Foto nota, simpan di folder Drive' },
  { title: 'Laporan keuangan bulanan', freq: 'monthly', dayOfMonth: 25, time: '19:30', duration: 60, note: 'Siapkan laporan untuk ketua / rapat' }
];

function upcomingTaskOccurrences(days) {
  const out = [];
  const now = new Date();
  for (let i = 0; i < days; i++) {
    const d = E.addDays(now, i);
    for (const t of tasksData) {
      if (E.taskOccursOn(t, d)) out.push({ task: t, date: E.dateKey(d), dateObj: d });
    }
  }
  return out;
}

function renderBendaharaCard() {
  const el = $('bendahara-card');
  if (!el) return;
  const occ = upcomingTaskOccurrences(7);
  const tk = todayKey();
  el.innerHTML = `
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2"><span>💰</span> Tugas Bendahara</h3>
        <button onclick="openTaskModal()" class="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline">⚙️ Atur</button>
      </div>
      ${tasksData.length === 0 ? `<p class="text-xs text-slate-500">Belum ada tugas rutin. Klik <strong>Atur</strong> untuk menambah (ada template tagih kas, rekap, laporan bulanan).</p>` : ''}
      <div class="space-y-1.5">
        ${occ.slice(0, 6).map(o => {
          const done = taskDone[`${o.task.id}@${o.date}`];
          const isToday = o.date === tk;
          return `<label class="flex items-center gap-2 p-2 rounded-xl border ${isToday ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/20' : 'border-slate-100 dark:border-slate-800'} text-xs cursor-pointer">
            <input type="checkbox" ${done ? 'checked' : ''} onchange="toggleTaskDone('${o.task.id}','${o.date}')">
            <span class="font-mono text-[11px] text-slate-500 w-16 flex-shrink-0">${isToday ? 'HARI INI' : o.dateObj.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' })}</span>
            <span class="font-mono text-[11px] text-slate-500">${o.task.time}</span>
            <span class="flex-1 ${done ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}">${escapeHTML(o.task.title)}</span>
          </label>`;
        }).join('')}
      </div>
    </div>`;
}

function toggleTaskDone(taskId, dateK) {
  const k = `${taskId}@${dateK}`;
  if (taskDone[k]) delete taskDone[k]; else taskDone[k] = Date.now();
  saveExtras();
  renderTodayView();
}

function openTaskModal() {
  renderTaskList();
  $('modal-tasks').classList.remove('hidden');
}
function closeTaskModal() {
  $('modal-tasks').classList.add('hidden');
}

function renderTaskList() {
  const el = $('task-list');
  const freqText = t => t.freq === 'weekly' ? `Tiap ${E.DAY_LABELS[t.weekday]}` : `Tiap tgl ${t.dayOfMonth}`;
  el.innerHTML = tasksData.length ? tasksData.map(t => `
    <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs">
      <div><strong class="text-slate-900 dark:text-white">${escapeHTML(t.title)}</strong><div class="text-[11px] text-slate-500">${freqText(t)} • ${t.time} • ${t.duration}m</div></div>
      <button onclick="deleteTask('${t.id}')" class="px-2 py-1 rounded-lg text-rose-600 bg-rose-50 dark:bg-rose-950/30">🗑️</button>
    </div>`).join('') : '<p class="text-xs text-slate-400 italic">Belum ada tugas.</p>';
  $('task-presets').innerHTML = TASK_PRESETS.map((p, i) => `<button type="button" onclick="addTaskPreset(${i})" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30">+ ${escapeHTML(p.title)}</button>`).join('');
}

function addTaskPreset(i) {
  const p = TASK_PRESETS[i];
  tasksData.push(Object.assign({ id: 't' + Date.now() }, p));
  saveExtras();
  renderTaskList();
  renderTodayView();
}

function toggleTaskFreq() {
  const weekly = $('task-freq').value === 'weekly';
  $('task-weekday-wrap').classList.toggle('hidden', !weekly);
  $('task-dom-wrap').classList.toggle('hidden', weekly);
}

function saveTask(e) {
  e.preventDefault();
  const freq = $('task-freq').value;
  const t = {
    id: 't' + Date.now(),
    title: $('task-title').value.trim(),
    freq,
    weekday: freq === 'weekly' ? $('task-weekday').value : undefined,
    dayOfMonth: freq === 'monthly' ? Number($('task-dom').value) : undefined,
    time: $('task-time').value || '19:00',
    duration: Number($('task-duration').value) || 20,
    note: $('task-note').value.trim()
  };
  if (t.weekday === 'sabtu') showToast('ℹ️ Sabtu itu Sabat. Tugas tetap dicatat, tapi pertimbangkan pindah ke Minggu ya.');
  tasksData.push(t);
  saveExtras();
  e.target.reset();
  toggleTaskFreq();
  renderTaskList();
  renderTodayView();
}

function deleteTask(id) {
  tasksData = tasksData.filter(t => t.id !== id);
  saveExtras();
  renderTaskList();
  renderTodayView();
}

// =====================================================================
// 4. WAKTU PRIBADI (ME-TIME / BELAJAR SANTAI)
// =====================================================================
const METIME_TYPES = {
  jepang: { title: 'Belajar Bahasa Jepang (santai)', icon: '🇯🇵', label: 'belajar bahasa Jepang', dnd: 'dnd-focus' },
  recharge: { title: 'Recharge: Waktu Sendiri', icon: '🔋', label: 'istirahat & recharge', dnd: 'dnd-total' },
  belajar: { title: 'Belajar Mandiri', icon: '📚', label: 'belajar mandiri', dnd: 'dnd-focus' },
  keyboard: { title: 'Latihan Keyboard', icon: '🎹', label: 'latihan musik', dnd: 'dnd-focus' }
};

function openMetimeModal(prefill) {
  prefill = prefill || {};
  $('metime-date').value = prefill.date || todayKey();
  $('metime-start').value = prefill.start || '';
  $('metime-end').value = prefill.end || '';
  $('metime-type').value = prefill.type || 'recharge';
  $('metime-title').value = '';
  renderMetimeSuggestions();
  $('modal-metime').classList.remove('hidden');
}
function closeMetimeModal() {
  $('modal-metime').classList.add('hidden');
}

function renderMetimeSuggestions() {
  const slots = E.findFreeSlots(new Date(), 7, getState(), 60, { now: new Date() }).slice(0, 6);
  $('metime-suggest').innerHTML = slots.length
    ? slots.map(s => `<button type="button" onclick="pickMetimeSlot('${s.date}','${s.start}','${s.end}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/30">${E.DAY_LABELS[s.weekday]} ${s.start}–${s.end}</button>`).join('')
    : '<span class="text-[11px] text-slate-400">Minggu ini padat banget. Coba ganti kegiatan leisure jadi waktu pribadi.</span>';
}

function pickMetimeSlot(date, start, end) {
  $('metime-date').value = date;
  $('metime-start').value = start;
  const s = E.toMin(start);
  $('metime-end').value = E.toHHMM(Math.min(E.toMin(end), s + 90));
}

function saveMetime(e) {
  e.preventDefault();
  const type = METIME_TYPES[$('metime-type').value];
  const key = $('metime-date').value;
  const ev = {
    id: `me-${Date.now()}`,
    start: $('metime-start').value,
    end: $('metime-end').value,
    title: $('metime-title').value.trim() || type.title,
    tag: 'metime',
    badge: 'badge-metime',
    icon: type.icon,
    dnd: type.dnd,
    dndLabel: DND_LABELS[type.dnd],
    kind: 'fixed',
    personal: true,
    personalLabel: type.label,
    isCustom: true,
    detail: 'Waktu pribadi yang sudah diblok. Ini komitmen juga, sama pentingnya dengan janji ke orang lain.'
  };
  getEventList(key).push(ev);
  sortEvents(getEventList(key));
  saveExtras();
  closeMetimeModal();
  switchView(key === todayKey() ? 'today' : 'custom');
  showToast(`🔋 ${ev.title} diblok ${ev.start}–${ev.end}. Kegiatan fleksibel lain otomatis menyesuaikan.`);
}

// =====================================================================
// 5. ADA YANG NGAJAK DADAKAN?
// =====================================================================
const invite = { energy: null, want: null };

function openInviteModal() {
  const now = new Date();
  $('inv-date').value = todayKey();
  $('inv-start').value = E.toHHMM(Math.ceil((now.getHours() * 60 + now.getMinutes() + 30) / 30) * 30);
  $('inv-end').value = E.toHHMM(E.toMin($('inv-start').value) + 120);
  $('inv-who').value = '';
  invite.energy = null;
  invite.want = null;
  $('inv-result').innerHTML = '';
  renderInviteChoices();
  $('modal-invite').classList.remove('hidden');
}
function closeInviteModal() {
  $('modal-invite').classList.add('hidden');
}

function setInvite(field, val) {
  invite[field] = val;
  renderInviteChoices();
}

function renderInviteChoices() {
  const btn = (field, val, label) => `<button type="button" onclick="setInvite('${field}','${val}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold border ${invite[field] === val ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'}">${label}</button>`;
  $('inv-energy').innerHTML = btn('energy', 'penuh', '🔋 Penuh') + btn('energy', 'lumayan', '🪫 Lumayan') + btn('energy', 'habis', '😮‍💨 Habis');
  $('inv-want').innerHTML = btn('want', 'ya', '😄 Pengen ikut') + btn('want', 'ragu', '🤔 Ragu') + btn('want', 'tidak', '🙅 Lagi nggak pengen');
}

function checkInvite() {
  const key = $('inv-date').value;
  const start = $('inv-start').value;
  const end = $('inv-end').value;
  if (!key || !start || !end) return;
  const date = E.parseDateKey(key);
  const plan = getPlan(date);
  const busy = E.eventsInRange(plan, start, end);
  const realBusy = busy.filter(e => e.kind !== 'optional');
  const wk = E.weekdayKey(date);
  const s = E.toMin(start);
  const isSabbath = (wk === 'jumat' && s >= 18 * 60) || (wk === 'sabtu' && s < 18 * 60);
  const alt = E.findFreeSlots(E.addDays(date, 1), 7, getState(), 90, {})[0] || null;
  const msgs = E.declineMessages({ busy: realBusy, energy: invite.energy, want: invite.want, who: $('inv-who').value, alt });

  let verdict;
  if (isSabbath) verdict = '⛪ Itu jam Sabat. Kamu bisa jujur bilang lagi ibadah/istirahat Sabat.';
  else if (realBusy.some(e => e.kind === 'fixed' && !e.personal)) verdict = '⚓ Ada kegiatan TETAP di jam itu. Alasanmu nyata, kamu nggak perlu merasa bersalah.';
  else if (realBusy.some(e => e.personal || e.kind === 'protected')) verdict = '🔋 Jam itu sudah kamu blok buat dirimu sendiri. Itu komitmen beneran, dan boleh kamu pertahankan.';
  else if (invite.energy === 'habis' || invite.want === 'tidak') verdict = '🪫 Jadwalmu kosong, tapi energimu nggak. "Aku butuh recharge" itu alasan yang valid & jujur.';
  else if (invite.want === 'ya') verdict = '😄 Jadwalmu cukup longgar & kamu pengen. Gas! Kegiatan fleksibel akan otomatis digeser.';
  else verdict = '🤔 Jam itu cuma berisi kegiatan santai/opsional. Keputusan sepenuhnya di kamu, dua-duanya oke.';

  const busyList = busy.length
    ? busy.map(e => `<li>${e.start}–${e.end} ${escapeHTML(e.title)} <span class="opacity-70">(${{ fixed: e.personal ? 'waktu pribadi' : 'tetap', protected: 'dijaga', flexible: 'fleksibel', optional: 'opsional' }[e.kind]})</span></li>`).join('')
    : '<li>Kosong</li>';

  $('inv-result').innerHTML = `
    <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
      <div class="font-bold text-slate-800 dark:text-slate-100">Jadwalmu ${start}–${end}:</div>
      <ul class="list-disc pl-4 text-slate-600 dark:text-slate-300">${busyList}</ul>
    </div>
    <div class="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs font-semibold text-blue-900 dark:text-blue-200">${verdict}</div>
    <div class="space-y-2">
      <div class="text-xs font-bold text-slate-700 dark:text-slate-200">💬 Pesan jujur yang bisa kamu kirim:</div>
      ${msgs.map((m, i) => `
        <div class="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
          <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${escapeHTML(m.label)}</div>
          <p id="inv-msg-${i}" class="text-xs text-slate-800 dark:text-slate-100">${escapeHTML(m.text)}</p>
          <div class="flex gap-2">
            <button type="button" onclick="copyInviteMsg(${i})" class="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900">📋 Salin</button>
            <a href="https://wa.me/?text=${encodeURIComponent(m.text)}" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 text-white">WhatsApp</a>
          </div>
        </div>`).join('')}
    </div>
    <div class="flex flex-wrap gap-2 pt-1">
      ${!realBusy.length || realBusy.every(e => e.kind !== 'fixed') ? `<button type="button" onclick="blockInviteAsMetime()" class="px-3 py-2 rounded-xl text-xs font-bold bg-teal-600 text-white">🔋 Blok jam ini jadi waktu pribadi</button>` : ''}
      <button type="button" onclick="acceptInvite()" class="px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white">😄 Aku ikut, masukkan ke jadwal</button>
    </div>
    <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">💡 Nolak ajakan buat jaga energi itu bukan egois. Kamu nggak wajib jelasin detail. Dan kalau acaramu sendiri batal, waktu itu tetap punyamu. Kamu boleh tetap pakai buat istirahat.</p>`;
}

function copyInviteMsg(i) {
  const text = $('inv-msg-' + i).textContent;
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
    () => showToast('📋 Pesan disalin'),
    () => showToast('Tekan lama teks pesannya untuk menyalin')
  );
}

function blockInviteAsMetime() {
  closeInviteModal();
  openMetimeModal({ date: $('inv-date').value, start: $('inv-start').value, end: $('inv-end').value, type: 'recharge' });
}

function acceptInvite() {
  const key = $('inv-date').value;
  const who = $('inv-who').value.trim();
  const ev = {
    id: `inv-${Date.now()}`,
    start: $('inv-start').value,
    end: $('inv-end').value,
    title: who ? `Jalan bareng ${who}` : 'Jalan bareng teman',
    tag: 'sosial',
    badge: 'badge-leisure',
    icon: '🧋',
    dnd: 'dnd-normal',
    dndLabel: DND_LABELS['dnd-normal'],
    kind: 'fixed',
    isCustom: true,
    detail: 'Dari fitur "Ada yang ngajak". Kegiatan fleksibel lain otomatis digeser.'
  };
  getEventList(key).push(ev);
  sortEvents(getEventList(key));
  saveExtras();
  const plan = getPlan(E.parseDateKey(key));
  closeInviteModal();
  switchView(key === todayKey() ? 'today' : 'custom');
  showToast(`✅ Masuk jadwal. ${plan.changes.length} kegiatan disesuaikan${plan.conflicts.length ? ' — ⚠️ ada bentrok dengan kegiatan tetap!' : ''}.`);
}

// =====================================================================
// RENDER HOOKS
// =====================================================================
function renderFeatureCards() {
  renderWakeCard();
  renderBendaharaCard();
}

// Dipanggil dari switchView('settings')
const _origRenderSettings = typeof renderSettingsView === 'function' ? renderSettingsView : null;
window.renderSettingsView = function () {
  if (_origRenderSettings) _origRenderSettings();
  renderPushSettings();
};

// --- Cadangan lengkap (semua data, bukan cuma jadwal) ---
window.exportData = function () {
  const keys = ['joan_schedule_data_v3', 'joan_habits_data', 'joan_quizzes_data', 'joan_dated_events', 'joan_hidden_on_date', 'joan_tasks', 'joan_task_done', 'joan_wake_checkins', 'joan_settings', 'joan_event_done', 'joan_notes'];
  const backup = { app: 'jadwal-joan', version: CURRENT_APP_VERSION, exportedAt: new Date().toISOString(), data: {} };
  for (const k of keys) backup.data[k] = readJSON(k, null);
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `jadwal_joan_backup_${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
};

function importData(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  file.text().then(txt => {
    const parsed = JSON.parse(txt);
    if (parsed.app === 'jadwal-joan' && parsed.data) {
      for (const [k, v] of Object.entries(parsed.data)) if (v != null) localStorage.setItem(k, JSON.stringify(v));
    } else if (parsed.senin) {
      localStorage.setItem('joan_schedule_data_v3', JSON.stringify(parsed)); // format cadangan lama
    } else {
      throw new Error('format tidak dikenal');
    }
    initData();
    switchView('today');
    showToast('✅ Cadangan dipulihkan.');
  }).catch(err => showToast('Gagal memulihkan: ' + err.message));
  input.value = '';
}

// =====================================================================
// MODAL MARKUP
// =====================================================================
const INPUT_CLS = 'w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500';
const LABEL_CLS = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1';
const CARD_CLS = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto';
const DAY_OPTIONS = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu'].map(d => `<option value="${d}">${E.DAY_LABELS[d]}</option>`).join('');

const FEATURE_MODALS_HTML = `
  <!-- Mode Bangun: tantangan -->
  <div id="modal-wake" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop bg-slate-950/70">
    <div class="${CARD_CLS} text-center">
      <div class="text-5xl">☀️</div>
      <h3 class="font-extrabold text-lg text-slate-900 dark:text-white">Buktikan kamu udah melek</h3>
      <p class="text-xs text-slate-500">Jawab dulu, biar nggak asal pencet sambil merem 😄</p>
      <form onsubmit="submitWakeChallenge(event)" class="space-y-3">
        <div id="wake-q" class="text-3xl font-mono font-bold text-slate-900 dark:text-white"></div>
        <input id="wake-answer" type="number" inputmode="numeric" class="${INPUT_CLS} text-center text-lg" required>
        <p id="wake-msg" class="text-xs text-rose-600 font-semibold"></p>
        <div class="flex gap-2 justify-center">
          <button type="button" onclick="closeWakeChallenge()" class="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700">Nanti</button>
          <button type="submit" class="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white">✅ Aku sudah bangun</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Bendahara -->
  <div id="modal-tasks" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop bg-slate-950/60">
    <div class="${CARD_CLS}">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-base text-slate-900 dark:text-white">💰 Tugas Rutin Bendahara</h3>
        <button onclick="closeTaskModal()" class="text-slate-400 font-bold text-sm">✕</button>
      </div>
      <div id="task-list" class="space-y-2"></div>
      <div>
        <div class="text-[11px] font-semibold text-slate-500 mb-1.5">Template cepat (bisa dihapus/diubah):</div>
        <div id="task-presets" class="flex flex-wrap gap-1.5"></div>
      </div>
      <form onsubmit="saveTask(event)" class="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div><label class="${LABEL_CLS}">Nama tugas</label><input id="task-title" class="${INPUT_CLS}" placeholder="Contoh: Bayar sewa ruangan" required></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="${LABEL_CLS}">Ulangi</label><select id="task-freq" onchange="toggleTaskFreq()" class="${INPUT_CLS}"><option value="weekly">Tiap minggu</option><option value="monthly">Tiap bulan</option></select></div>
          <div id="task-weekday-wrap"><label class="${LABEL_CLS}">Hari</label><select id="task-weekday" class="${INPUT_CLS}">${DAY_OPTIONS}</select></div>
          <div id="task-dom-wrap" class="hidden"><label class="${LABEL_CLS}">Tanggal</label><input id="task-dom" type="number" min="1" max="31" value="25" class="${INPUT_CLS}"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="${LABEL_CLS}">Jam</label><input id="task-time" type="time" value="19:00" class="${INPUT_CLS}" required></div>
          <div><label class="${LABEL_CLS}">Durasi (menit)</label><input id="task-duration" type="number" min="5" max="240" value="20" class="${INPUT_CLS}"></div>
        </div>
        <div><label class="${LABEL_CLS}">Catatan</label><input id="task-note" class="${INPUT_CLS}" placeholder="Opsional"></div>
        <p class="text-[11px] text-slate-400">Tugas bulanan yang jatuh di hari Sabtu otomatis dipindah ke Minggu. Tugas ikut digeser kalau bentrok.</p>
        <div class="flex justify-end"><button type="submit" class="px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 text-white">+ Tambah tugas</button></div>
      </form>
    </div>
  </div>

  <!-- Waktu pribadi -->
  <div id="modal-metime" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop bg-slate-950/60">
    <div class="${CARD_CLS}">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-base text-slate-900 dark:text-white">🔋 Blok Waktu Pribadi</h3>
        <button onclick="closeMetimeModal()" class="text-slate-400 font-bold text-sm">✕</button>
      </div>
      <p class="text-xs text-slate-500 leading-relaxed">Waktu untuk dirimu sendiri itu <strong>komitmen beneran</strong>. Setelah diblok, ia diperlakukan sebagai kegiatan TETAP: kegiatan lain yang menyesuaikan, dan kalau ada yang ngajak, kamu punya alasan yang jujur.</p>
      <div>
        <div class="text-[11px] font-semibold text-slate-500 mb-1.5">Slot kosong ≥ 1 jam minggu ini:</div>
        <div id="metime-suggest" class="flex flex-wrap gap-1.5"></div>
      </div>
      <form onsubmit="saveMetime(event)" class="space-y-3">
        <div><label class="${LABEL_CLS}">Jenis</label>
          <select id="metime-type" class="${INPUT_CLS}">
            <option value="recharge">🔋 Recharge / waktu sendiri</option>
            <option value="jepang">🇯🇵 Belajar bahasa Jepang (santai)</option>
            <option value="belajar">📚 Belajar mandiri</option>
            <option value="keyboard">🎹 Latihan keyboard</option>
          </select></div>
        <div><label class="${LABEL_CLS}">Nama (opsional)</label><input id="metime-title" class="${INPUT_CLS}" placeholder="Contoh: Kanji N4 bab 3 sambil ngeteh"></div>
        <div><label class="${LABEL_CLS}">Tanggal</label><input id="metime-date" type="date" class="${INPUT_CLS}" required></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="${LABEL_CLS}">Mulai</label><input id="metime-start" type="time" class="${INPUT_CLS}" required></div>
          <div><label class="${LABEL_CLS}">Selesai</label><input id="metime-end" type="time" class="${INPUT_CLS}" required></div>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="closeMetimeModal()" class="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700">Batal</button>
          <button type="submit" class="px-5 py-2 text-xs font-bold rounded-xl bg-teal-600 text-white">🔒 Blok waktu ini</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Ada yang ngajak -->
  <div id="modal-invite" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop bg-slate-950/60">
    <div class="${CARD_CLS}">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-base text-slate-900 dark:text-white">🙋 Ada yang ngajak dadakan?</h3>
        <button onclick="closeInviteModal()" class="text-slate-400 font-bold text-sm">✕</button>
      </div>
      <p class="text-xs text-slate-500">Tarik napas dulu. Cek jadwal & energimu, baru putuskan. Semua saran pesannya jujur, tanpa alasan karangan.</p>
      <div class="space-y-3">
        <div><label class="${LABEL_CLS}">Siapa yang ngajak? (opsional)</label><input id="inv-who" class="${INPUT_CLS}" placeholder="Contoh: Nadia"></div>
        <div><label class="${LABEL_CLS}">Tanggal</label><input id="inv-date" type="date" class="${INPUT_CLS}"></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="${LABEL_CLS}">Dari jam</label><input id="inv-start" type="time" class="${INPUT_CLS}"></div>
          <div><label class="${LABEL_CLS}">Sampai</label><input id="inv-end" type="time" class="${INPUT_CLS}"></div>
        </div>
        <div><label class="${LABEL_CLS}">Energimu sekarang?</label><div id="inv-energy" class="flex flex-wrap gap-1.5"></div></div>
        <div><label class="${LABEL_CLS}">Sebenarnya kamu pengen ikut?</label><div id="inv-want" class="flex flex-wrap gap-1.5"></div></div>
        <button type="button" onclick="checkInvite()" class="w-full py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white">🔍 Cek jadwal & kasih saran</button>
      </div>
      <div id="inv-result" class="space-y-3"></div>
    </div>
  </div>
`;
