// Tes mesin jadwal: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

await import('../js/engine.js');
const E = globalThis.JoanEngine;

// Ambil DEFAULT_SCHEDULE asli dari app.js supaya tes memakai jadwal Joan yang sebenarnya.
const src = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const DEFAULT = Function('return ' + src.match(/const DEFAULT_SCHEDULE = (\{[\s\S]*?\n\});/)[1])();

const MON = new Date(2026, 11, 14); // Senin
const WED = new Date(2026, 11, 16); // Rabu
const state = (extra = {}) => ({ scheduleData: DEFAULT, datedEvents: {}, hiddenOnDate: {}, tasks: [], ...extra });
const find = (plan, re) => plan.events.find(e => re.test(e.title));
const noOverlap = (plan) => {
  const iv = plan.events.map(e => { const s = E.toMin(e.start); let x = E.toMin(e.end); if (x <= s) x += 1440; return [s, x, e.title]; }).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < iv.length; i++) assert.ok(iv[i][0] >= iv[i - 1][1], `overlap: ${iv[i - 1][2]} & ${iv[i][2]}`);
};

test('klasifikasi: kuliah/berangkat/bangun tetap, mandi fleksibel, Jepang dijaga, leisure opsional', () => {
  const sen = DEFAULT.senin.events.map(E.annotateEvent);
  assert.equal(sen.find(e => e.id === 'sen-6').kind, 'fixed');
  assert.equal(sen.find(e => e.id === 'sen-5').kind, 'fixed');
  assert.equal(sen.find(e => e.id === 'sen-1').kind, 'fixed');
  assert.equal(sen.find(e => e.id === 'sen-1').isWake, true);
  assert.equal(sen.find(e => e.id === 'sen-3').kind, 'flexible');
  assert.equal(sen.find(e => e.id === 'sen-14').kind, 'optional');
  assert.equal(DEFAULT.selasa.events.map(E.annotateEvent).find(e => e.id === 'sel-12').kind, 'protected');
});

test('Praktikum PBO ditandai kritis', () => {
  const rab5 = E.annotateEvent(DEFAULT.rabu.events.find(e => e.id === 'rab-5'));
  assert.equal(rab5.critical, true);
});

test('jadwal default tidak punya bentrok', () => {
  for (let i = 0; i < 7; i++) {
    const p = E.buildDayPlan(E.addDays(MON, i), state());
    assert.equal(p.conflicts.length, 0, p.weekday);
    assert.equal(p.changes.length, 0, p.weekday);
    noOverlap(p);
  }
});

test('rapat 07:00 menggeser/memendekkan mandi, bukan bertumpuk', () => {
  const st = state({ datedEvents: { '2026-12-14': [{ id: 'r', start: '07:00', end: '08:00', title: 'Rapat', tag: 'rapat', isSudden: true }] } });
  const p = E.buildDayPlan(MON, st);
  noOverlap(p);
  const mandi = find(p, /Mandi Pagi/);
  assert.ok(mandi.adjust, 'mandi harus disesuaikan');
  assert.ok(E.toMin(mandi.end) <= 7 * 60 || E.toMin(mandi.start) >= 8 * 60);
  assert.equal(find(p, /KULIAH 1/).start, '09:30', 'kuliah tidak boleh bergeser');
  assert.equal(p.conflicts.length, 0);
});

test('rapat dadakan hanya berlaku di tanggalnya, minggu depan normal lagi', () => {
  const st = state({ datedEvents: { '2026-12-14': [{ id: 'r', start: '07:00', end: '08:00', title: 'Rapat', tag: 'rapat', isSudden: true }] } });
  const next = E.buildDayPlan(E.addDays(MON, 7), st);
  assert.equal(next.changes.length, 0);
  assert.ok(!next.events.some(e => e.id === 'r'));
});

test('bentrok dengan kuliah dilaporkan sebagai konflik', () => {
  const st = state({ datedEvents: { '2026-12-14': [{ id: 'r', start: '10:00', end: '11:00', title: 'Rapat', kind: 'fixed' }] } });
  const p = E.buildDayPlan(MON, st);
  assert.equal(p.conflicts.length, 1);
});

test('kegiatan dilindungi (Jepang) tidak pernah dihapus', () => {
  const st = state({ datedEvents: { '2026-12-15': [{ id: 'r', start: '17:30', end: '21:30', title: 'Rapat panjang', kind: 'fixed' }] } });
  const p = E.buildDayPlan(new Date(2026, 11, 15), st);
  assert.ok(find(p, /Bahasa Jepang/), 'Jepang tetap ada');
  assert.ok(!p.skipped.some(e => e.tag === 'jepang'));
  noOverlap(p);
});

test('lewati kegiatan template hanya di satu tanggal', () => {
  const p = E.buildDayPlan(MON, state({ hiddenOnDate: { '2026-12-14': ['sen-12'] } }));
  assert.ok(!p.events.some(e => e.id === 'sen-12'));
});

test('tugas bendahara mingguan & bulanan (Sabtu → Minggu)', () => {
  const tasks = [
    { id: 'a', title: 'Tagih kas', freq: 'weekly', weekday: 'senin', time: '19:00', duration: 20 },
    { id: 'b', title: 'Laporan', freq: 'monthly', dayOfMonth: 26, time: '19:30', duration: 60 } // 26 Des 2026 = Sabtu
  ];
  assert.ok(E.taskOccursOn(tasks[0], MON));
  assert.ok(!E.taskOccursOn(tasks[1], new Date(2026, 11, 26)));
  assert.ok(E.taskOccursOn(tasks[1], new Date(2026, 11, 27)));
  const p = E.buildDayPlan(MON, state({ tasks }));
  assert.ok(p.events.some(e => e.isTask && e.title === 'Tagih kas'));
  noOverlap(p);
});

test('pengingat: seri bangun, peringatan malam untuk kelas kritis, berhenti setelah check-in', () => {
  const tue = new Date(2026, 11, 15);
  const r = E.buildReminders(tue, 2, state(), { now: new Date(2026, 11, 14, 12) });
  const wakeWed = r.filter(x => x.wakeGroup === 'wake-2026-12-16');
  assert.equal(wakeWed.length, 11); // 0,3,...,30
  assert.equal(new Date(wakeWed[0].at).getHours(), 5);
  const night = r.find(x => x.id === 'night-2026-12-16');
  assert.ok(night && /KRITIS/.test(night.title) && /PBO/.test(night.title));
  assert.equal(new Date(night.at).getHours(), 21);
  const r2 = E.buildReminders(tue, 2, state(), { now: new Date(2026, 11, 14, 12), checkins: { '2026-12-16': 1 } });
  assert.equal(r2.filter(x => x.wakeGroup === 'wake-2026-12-16').length, 0);
});

test('pesan menolak jujur: menyebut kegiatan nyata, tidak mengarang', () => {
  const p = E.buildDayPlan(WED, state());
  const busy = E.eventsInRange(p, '07:00', '08:00');
  const msgs = E.declineMessages({ busy, who: 'Nadia', alt: null });
  assert.ok(msgs[0].text.includes('Praktikum PBO'));
  const free = E.declineMessages({ busy: [], energy: 'habis', who: '' });
  assert.ok(free.some(m => /recharge/.test(m.text)));
});

test('slot kosong tidak pernah di jam Sabat', () => {
  const slots = E.findFreeSlots(MON, 7, state(), 60, {});
  for (const s of slots) {
    if (s.weekday === 'sabtu') assert.ok(E.toMin(s.start) >= 19 * 60);
    if (s.weekday === 'jumat') assert.ok(E.toMin(s.end) <= 18 * 60);
  }
});

test('rapat sebelum jam bangun → bangun ikut dimajukan', () => {
  const SUN = new Date(2026, 11, 13);
  const st = state({ datedEvents: { '2026-12-13': [{ id: 'r', start: '07:00', end: '08:00', title: 'Rapat', tag: 'rapat', isSudden: true }] } });
  const p = E.buildDayPlan(SUN, st);
  const wake = p.events.find(e => e.isWake);
  assert.equal(wake.start, '06:30');
  assert.equal(p.conflicts.length, 0);
  noOverlap(p);
  const r = E.buildReminders(SUN, 1, st, { now: new Date(2026, 11, 12) });
  assert.equal(new Date(r.find(x => x.wakeGroup).at).getHours(), 6);
});
