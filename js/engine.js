/**
 * engine.js - Mesin jadwal Joan (tanpa UI, bisa dites di Node).
 *
 * Konsep inti:
 *  - Setiap kegiatan punya `kind`:
 *      'fixed'     → tidak boleh digeser (kuliah, rapat, Sabat, tidur, berangkat, waktu pribadi yg diblok)
 *      'protected' → boleh digeser tapi TIDAK boleh hilang (belajar Jepang)
 *      'flexible'  → boleh digeser / dipendekkan (mandi, sarapan, belajar, hobi)
 *      'optional'  → boleh dilewati kalau tidak muat (leisure, buffer zone)
 *  - Template mingguan (scheduleData[hari]) + agenda bertanggal (datedEvents['YYYY-MM-DD'])
 *    digabung jadi "rencana hari ini", lalu `resolveDay` menggeser kegiatan fleksibel
 *    supaya tidak bentrok dengan kegiatan tetap.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JoanEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : self, function () {
  const DAY_KEYS = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
  const DAY_LABELS = { minggu: 'Minggu', senin: 'Senin', selasa: 'Selasa', rabu: 'Rabu', kamis: 'Kamis', jumat: 'Jumat', sabtu: 'Sabtu' };
  const MAX_SHIFT_MIN = 180; // kegiatan fleksibel maksimal digeser 3 jam

  // ---------- util waktu ----------
  function toMin(hhmm) {
    const [h, m] = String(hhmm).split(':').map(Number);
    return h * 60 + (m || 0);
  }
  function toHHMM(min) {
    const m = ((Math.round(min) % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }
  function dateKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function addDays(d, n) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  }
  function weekdayKey(d) {
    return DAY_KEYS[d.getDay()];
  }
  function atMinute(date, min) {
    const x = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    x.setMinutes(min);
    return x;
  }

  // ---------- klasifikasi ----------
  const CRITICAL_RE = /praktikum|\blab\b|jangan telat|ultra strict/i;

  function classifyEvent(ev) {
    if (ev.kind) return ev.kind;
    const t = (ev.title || '').toLowerCase();
    if (ev.personal) return 'fixed';
    if (ev.isSudden) return 'fixed';
    if (['kuliah', 'sabat', 'sleep', 'rapat', 'bendahara-fixed'].includes(ev.tag)) return 'fixed';
    if (/bangun/.test(t)) return 'fixed';
    if (/berangkat|perjalanan|pulang ke kos/.test(t)) return 'fixed';
    if (ev.isQuizPrep || ev.tag === 'jepang' || ev.tag === 'metime') return 'protected';
    if (ev.tag === 'buffer' || ev.tag === 'leisure') return 'optional';
    return 'flexible';
  }

  function isCritical(ev) {
    if (typeof ev.critical === 'boolean') return ev.critical;
    if (ev.tag !== 'kuliah') return false;
    return CRITICAL_RE.test(ev.title || '') || CRITICAL_RE.test(ev.detail || '');
  }

  /** Tambahkan field kind/critical/isWake ke event lama tanpa mengubah isinya. */
  function annotateEvent(ev) {
    const out = Object.assign({}, ev);
    if (!out.kind) out.kind = classifyEvent(out);
    if (typeof out.critical !== 'boolean') out.critical = isCritical(out);
    if (typeof out.isWake !== 'boolean') out.isWake = /^bangun/i.test(out.title || '');
    return out;
  }

  function minDurationOf(ev, dur) {
    if (typeof ev.minDur === 'number') return Math.min(ev.minDur, dur);
    const k = ev.kind;
    if (k === 'optional') return Math.min(dur, 15);
    if (k === 'protected') return Math.min(dur, Math.max(30, Math.round(dur * 0.6)));
    const t = (ev.title || '').toLowerCase();
    if (/mandi/.test(t)) return Math.min(dur, 15);
    if (/sarapan|makan/.test(t)) return Math.min(dur, 20);
    return Math.min(dur, Math.max(15, Math.round(dur * 0.5)));
  }

  const KIND_PRIORITY = { fixed: 4, protected: 3, flexible: 2, optional: 1 };

  // ---------- interval helper ----------
  function mergeIntervals(list) {
    const s = list.filter(i => i[1] > i[0]).sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const i of s) {
      if (out.length && i[0] <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], i[1]);
      else out.push([i[0], i[1]]);
    }
    return out;
  }
  function freeGaps(occupied, winStart, winEnd) {
    const gaps = [];
    let cur = winStart;
    for (const [a, b] of mergeIntervals(occupied)) {
      if (b <= cur) continue;
      if (a >= winEnd) break;
      if (a > cur) gaps.push([cur, Math.min(a, winEnd)]);
      cur = Math.max(cur, b);
    }
    if (cur < winEnd) gaps.push([cur, winEnd]);
    return gaps;
  }
  function overlaps(a, b) {
    return a[0] < b[1] && b[0] < a[1];
  }

  /**
   * Selesaikan bentrok untuk satu hari.
   * @param {Array} events - event (sudah dianotasi) dengan start/end "HH:MM"
   * @returns {{events: Array, changes: Array, conflicts: Array, skipped: Array}}
   *  events: event terurut dengan start/end hasil resolusi; event yang digeser punya
   *          `origStart`/`origEnd` dan `adjust` = 'moved' | 'shortened'.
   */
  function resolveDay(events) {
    const items = events.map((raw, idx) => {
      const ev = annotateEvent(raw);
      let s = toMin(ev.start);
      let e = toMin(ev.end);
      if (e <= s) e += 1440; // menyeberang tengah malam (tidur)
      return { ev, s, e, idx };
    });


    // Bangun ikut maju kalau ada kegiatan tetap sebelum/bertabrakan dengan jam bangun
    // (misal rapat 07:00 di hari Minggu yang biasanya bangun 07:30 → bangun 06:30).
    const preChanges = [];
    for (const w of items.filter(i => i.ev.isWake)) {
      const others = items.filter(i => i !== w && i.ev.kind === 'fixed' && i.e <= 1440 && !i.ev.isWake);
      const earliest = others.length ? Math.min(...others.map(i => i.s)) : Infinity;
      if (earliest < w.e) {
        const L = Math.min(w.e - w.s, 30);
        preChanges.push({ type: 'moved', ev: w.ev, from: [w.s, w.e], to: [earliest - L, earliest] });
        w.origS = w.s; w.origE = w.e;
        w.s = earliest - L; w.e = earliest;
      }
    }

    // Jendela hari: dari kegiatan paling awal sampai tidur malam (event yang menyeberang tengah malam).
    const winStart = items.length ? Math.min(...items.map(i => i.s)) : 0;
    const overnight = items.filter(i => i.e > 1440);
    const winEnd = overnight.length ? Math.min(...overnight.map(i => i.s)) : 1440;

    const fixed = items.filter(i => i.ev.kind === 'fixed');
    const movable = items.filter(i => i.ev.kind !== 'fixed');

    // Bentrok antar kegiatan tetap → tidak bisa diselesaikan otomatis.
    const conflicts = [];
    for (let a = 0; a < fixed.length; a++) {
      for (let b = a + 1; b < fixed.length; b++) {
        if (overlaps([fixed[a].s, fixed[a].e], [fixed[b].s, fixed[b].e])) {
          conflicts.push({ a: fixed[a].ev, b: fixed[b].ev });
        }
      }
    }

    const occupied = fixed.map(i => [i.s, i.e]);
    const placed = fixed.map(i => ({ item: i, s: i.s, e: i.e }));
    const changes = preChanges.slice();
    const skipped = [];

    // Yang lebih penting dapat slot duluan; urutan asli dipertahankan untuk prioritas sama.
    movable.sort((x, y) => (KIND_PRIORITY[y.ev.kind] - KIND_PRIORITY[x.ev.kind]) || (x.s - y.s));

    for (const it of movable) {
      const dur = it.e - it.s;
      const clash = occupied.some(o => overlaps(o, [it.s, it.e]));
      if (!clash) {
        occupied.push([it.s, it.e]);
        placed.push({ item: it, s: it.s, e: it.e });
        continue;
      }
      const minDur = minDurationOf(it.ev, dur);
      let best = null;
      for (const [gs, ge] of freeGaps(occupied, winStart, winEnd)) {
        const room = ge - gs;
        if (room < minDur) continue;
        const L = Math.min(dur, room);
        const ns = Math.min(Math.max(it.s, gs), ge - L);
        const shift = Math.abs(ns - it.s);
        if (shift > MAX_SHIFT_MIN && it.ev.kind !== 'protected') continue;
        // Lebih suka geser sedikit daripada memotong banyak; lebih suka maju (lebih awal) kalau sama.
        const score = shift + 0.6 * (dur - L) + (ns > it.s ? 0.1 : 0);
        if (!best || score < best.score) best = { s: ns, e: ns + L, score };
      }
      if (!best) {
        skipped.push(it.ev);
        changes.push({ type: 'skipped', ev: it.ev, from: [it.s, it.e] });
        continue;
      }
      occupied.push([best.s, best.e]);
      placed.push({ item: it, s: best.s, e: best.e });
      const type = best.s !== it.s ? 'moved' : 'shortened';
      changes.push({ type, ev: it.ev, from: [it.s, it.e], to: [best.s, best.e] });
    }

    const out = placed
      .sort((a, b) => a.s - b.s || a.item.idx - b.item.idx)
      .map(p => {
        const ev = Object.assign({}, p.item.ev);
        if (p.item.origS !== undefined) {
          ev.origStart = ev.start;
          ev.origEnd = ev.end;
          ev.start = toHHMM(p.s);
          ev.end = toHHMM(p.e);
          ev.adjust = 'moved';
        } else if (p.s !== p.item.s || p.e !== p.item.e) {
          ev.origStart = ev.start;
          ev.origEnd = ev.end;
          ev.start = toHHMM(p.s);
          ev.end = toHHMM(p.e);
          ev.adjust = p.s !== p.item.s ? 'moved' : 'shortened';
        }
        return ev;
      });

    return { events: out, changes, conflicts, skipped };
  }

  // ---------- tugas berulang (bendahara) ----------
  /** Apakah tugas berulang jatuh pada tanggal ini? Tugas yang jatuh di hari Sabat (Sabtu) dipindah ke Minggu. */
  function taskOccursOn(task, date) {
    if (!task || task.active === false) return false;
    const wk = weekdayKey(date);
    if (task.freq === 'weekly') return task.weekday === wk;
    if (task.freq === 'monthly') {
      const target = Number(task.dayOfMonth);
      const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      const effective = Math.min(target, lastDay);
      const scheduled = new Date(date.getFullYear(), date.getMonth(), effective);
      if (weekdayKey(scheduled) === 'sabtu') {
        return dateKey(addDays(scheduled, 1)) === dateKey(date);
      }
      return effective === date.getDate();
    }
    return false;
  }

  function taskToEvent(task, date) {
    const dur = Number(task.duration) || 20;
    const s = toMin(task.time || '17:00');
    return {
      id: `task-${task.id}-${dateKey(date)}`,
      taskId: task.id,
      start: toHHMM(s),
      end: toHHMM(s + dur),
      title: task.title,
      tag: 'bendahara',
      badge: 'badge-bendahara',
      icon: '💰',
      dnd: 'dnd-focus',
      dndLabel: '🎯 Focus',
      kind: 'flexible',
      minDur: Math.min(dur, 15),
      detail: task.note || 'Tugas bendahara',
      isTask: true
    };
  }

  /**
   * Gabungkan template mingguan + agenda bertanggal + tugas bendahara untuk satu tanggal,
   * lalu selesaikan bentrok.
   */
  function buildDayPlan(date, state) {
    const wk = weekdayKey(date);
    const key = dateKey(date);
    const base = (state.scheduleData[wk] && state.scheduleData[wk].events) || [];
    const hidden = new Set(((state.hiddenOnDate || {})[key]) || []);
    const dated = ((state.datedEvents || {})[key]) || [];
    const tasks = (state.tasks || []).filter(t => taskOccursOn(t, date)).map(t => taskToEvent(t, date));
    const all = base.filter(e => !hidden.has(e.id)).concat(dated, tasks);
    const res = resolveDay(all);
    return Object.assign({ date: key, weekday: wk }, res);
  }

  // ---------- pengingat (notifikasi) ----------
  /**
   * Bangun daftar pengingat absolut (timestamp ms) untuk `days` hari mulai `fromDate`.
   * opts: { everyActivity: bool, wakeRepeatEvery: menit, wakeRepeatFor: menit, nightBeforeAt: "HH:MM",
   *         checkins: {dateKey: ts}, now: Date }
   */
  function buildReminders(fromDate, days, state, opts) {
    opts = opts || {};
    const everyActivity = opts.everyActivity !== false;
    const repeatEvery = opts.wakeRepeatEvery || 3;
    const repeatFor = opts.wakeRepeatFor || 30;
    const nightBefore = toMin(opts.nightBeforeAt || '21:00');
    const checkins = opts.checkins || {};
    const now = opts.now ? opts.now.getTime() : Date.now();
    const out = [];
    const push = r => { if (r.at > now - 60000) out.push(r); };

    for (let i = 0; i < days; i++) {
      const date = addDays(fromDate, i);
      const key = dateKey(date);
      const plan = buildDayPlan(date, state);

      for (const ev of plan.events) {
        const s = toMin(ev.start);
        const moved = ev.adjust ? ` (digeser dari ${ev.origStart})` : '';
        if (ev.isWake) continue; // ditangani seri bangun di bawah
        if (ev.kind === 'fixed' && (ev.tag === 'kuliah' || ev.isSudden || ev.tag === 'rapat')) {
          push({
            id: `pre-${key}-${ev.id}`,
            at: atMinute(date, s - (ev.critical ? 30 : 15)).getTime(),
            title: `${ev.critical ? '🚨 ' : '⏰ '}${ev.critical ? 30 : 15} menit lagi: ${ev.title}`,
            body: `${ev.start}–${ev.end}${ev.detail ? ' • ' + ev.detail : ''}`.slice(0, 180),
            tag: `pre-${ev.id}`
          });
        }
        if (/berangkat/i.test(ev.title || '')) {
          push({
            id: `go5-${key}-${ev.id}`,
            at: atMinute(date, s - 5).getTime(),
            title: `🎒 5 menit lagi berangkat!`,
            body: `${ev.title}. Cek charger, botol minum, kartu.`,
            tag: `go-${ev.id}`
          });
        }
        if (everyActivity || ev.isTask || ev.adjust || ev.kind === 'protected') {
          push({
            id: `start-${key}-${ev.id}`,
            at: atMinute(date, s).getTime(),
            title: `${ev.icon || '📌'} Saatnya: ${ev.title}`,
            body: `${ev.start}–${ev.end}${moved} • Mode HP: ${ev.dndLabel || '🔔 Normal'}`,
            tag: 'joan-activity'
          });
        }
      }

      // Seri bangun: ulang tiap N menit sampai check-in "Aku sudah bangun".
      const wake = plan.events.find(e => e.isWake);
      if (wake && !checkins[key]) {
        const ws = toMin(wake.start);
        const firstFixed = plan.events.find(e => e.tag === 'kuliah' || e.isSudden);
        const critical = plan.events.some(e => e.critical);
        const group = `wake-${key}`;
        for (let t = 0; t <= repeatFor; t += repeatEvery) {
          push({
            id: `${group}-${t}`,
            at: atMinute(date, ws + t).getTime(),
            title: t === 0 ? `⏰ BANGUN, Joan! (${wake.start})` : `⏰ Masih belum check-in… (+${t} menit)`,
            body: firstFixed
              ? `${critical ? '🚨 Hari ini ada kelas KRITIS. ' : ''}${firstFixed.title} jam ${firstFixed.start}. Pencet "Aku sudah bangun" untuk menghentikan pengingat.`
              : 'Pencet "Aku sudah bangun" untuk menghentikan pengingat.',
            tag: group,
            wakeGroup: group,
            critical
          });
        }
      }

      // Peringatan malam sebelumnya untuk BESOK.
      const tomorrow = addDays(date, 1);
      const tPlan = buildDayPlan(tomorrow, state);
      const tWake = tPlan.events.find(e => e.isWake);
      const tFirst = tPlan.events.find(e => e.tag === 'kuliah' || e.isSudden);
      const tCritical = tPlan.events.filter(e => e.critical);
      if (tWake && (tFirst || tCritical.length)) {
        const w = toMin(tWake.start);
        const alarms = [w - 5, w, w + 5, w + 10].map(toHHMM).join(', ');
        push({
          id: `night-${dateKey(tomorrow)}`,
          at: atMinute(date, nightBefore).getTime(),
          title: tCritical.length ? `🚨 Besok ada kelas KRITIS: ${tCritical[0].title.replace(/^KULIAH \d+:\s*/, '')}` : `🌙 Persiapan besok: ${tFirst.title}`,
          body: `Bangun ${tWake.start}, ${tFirst ? tFirst.title + ' jam ' + tFirst.start : ''}. Pasang alarm HP: ${alarms}. Taruh HP jauh dari kasur & siapkan tas sekarang.`,
          tag: 'joan-night'
        });
      }
    }
    return out.sort((a, b) => a.at - b.at);
  }

  // ---------- slot kosong & pesan menolak ----------
  /** Kegiatan yang beririsan dengan rentang [start,end) pada tanggal tertentu. */
  function eventsInRange(plan, start, end) {
    const s = toMin(start);
    let e = toMin(end);
    if (e <= s) e += 1440;
    return plan.events.filter(ev => {
      let es = toMin(ev.start), ee = toMin(ev.end);
      if (ee <= es) ee += 1440;
      return es < e && s < ee;
    });
  }

  /** Cari slot luang (hanya menimpa kegiatan 'optional') minimal `minLen` menit dalam `days` hari ke depan. */
  function findFreeSlots(fromDate, days, state, minLen, opts) {
    opts = opts || {};
    const earliest = toMin(opts.earliest || '10:00');
    const latest = toMin(opts.latest || '21:30');
    const out = [];
    for (let i = 0; i < days; i++) {
      const date = addDays(fromDate, i);
      const wk = weekdayKey(date);
      const plan = buildDayPlan(date, state);
      const busy = plan.events.filter(e => e.kind !== 'optional').map(e => {
        const s = toMin(e.start); let en = toMin(e.end); if (en <= s) en += 1440; return [s, en];
      });
      // Sabat: Jumat ≥ 18:00 dan Sabtu < 18:00 bukan untuk nongkrong/tugas.
      if (wk === 'jumat') busy.push([18 * 60, 1440]);
      if (wk === 'sabtu') busy.push([0, 19 * 60]);
      let lo = earliest;
      if (i === 0 && opts.now) lo = Math.max(lo, opts.now.getHours() * 60 + opts.now.getMinutes() + 30);
      for (const [a, b] of freeGaps(busy, lo, latest)) {
        if (b - a >= minLen) out.push({ date: dateKey(date), weekday: wk, start: toHHMM(a), end: toHHMM(b) });
      }
    }
    return out;
  }

  /**
   * Saran pesan menolak yang JUJUR. Tidak pernah mengarang kegiatan.
   * ctx: { busy: [events], energy: 'penuh'|'lumayan'|'habis', want: 'ya'|'ragu'|'tidak', who, alt: slot|null }
   */
  function declineMessages(ctx) {
    const who = ctx.who ? ctx.who.trim() : '';
    const hi = who ? `Hai ${who}! ` : 'Hai! ';
    const altTxt = ctx.alt ? `Kalau ${DAY_LABELS[ctx.alt.weekday]} ${ctx.alt.start}-an gimana? Aku kosong.` : 'Next time ajak lagi ya, aku pengen ikut kalau pas kosong.';
    const fixed = (ctx.busy || []).filter(e => e.kind === 'fixed' && !e.personal);
    const personal = (ctx.busy || []).filter(e => e.personal || e.kind === 'protected');
    const msgs = [];

    if (fixed.length) {
      const f = fixed[0];
      msgs.push({
        label: 'Ada kegiatan tetap',
        text: `${hi}Makasih udah ngajak 🙏 Jam segitu aku ada ${f.title.replace(/^KULIAH \d+:\s*/, '')} (${f.start}–${f.end}). ${altTxt}`
      });
    }
    if (personal.length) {
      const p = personal[0];
      const what = p.tag === 'jepang' ? 'belajar bahasa Jepang' : (p.personalLabel || 'waktu buat diri sendiri');
      msgs.push({
        label: 'Waktu pribadi yang udah diblok',
        text: `${hi}Makasih udah ngajak! Jam segitu aku udah janji sama diri sendiri buat ${what}, lagi aku jaga banget biar nggak keteteran. ${altTxt}`
      });
    }
    if (ctx.energy === 'habis' || ctx.want === 'tidak' || (!fixed.length && !personal.length)) {
      msgs.push({
        label: 'Jujur butuh recharge',
        text: `${hi}Makasih banyak udah ngajak 🤍 Hari ini aku lagi butuh recharge sendirian, jadi aku skip dulu ya. Bukan karena kalian kok. ${altTxt}`
      });
    }
    msgs.push({
      label: 'Singkat & sopan',
      text: `${hi}Aku nggak bisa ikut kali ini, tapi makasih udah inget aku! ${ctx.alt ? altTxt : 'Have fun ya!'}`
    });
    return msgs;
  }

  return {
    DAY_KEYS, DAY_LABELS,
    toMin, toHHMM, dateKey, parseDateKey, addDays, weekdayKey, atMinute,
    classifyEvent, isCritical, annotateEvent, minDurationOf,
    mergeIntervals, freeGaps, resolveDay,
    taskOccursOn, taskToEvent, buildDayPlan, buildReminders,
    eventsInRange, findFreeSlots, declineMessages
  };
});
