/* planner.js — sentuhan "buku planner" untuk Jadwal Joan (v4.3)
 * - Bulatan centang di tiap kegiatan (selesai = dicoret + efek hati)
 * - Sticky note: kata Jepang hari ini (ketuk untuk lihat arti) + catatan harian
 * - Bintang streak di rutinitas kos
 * - Kalender bulanan mini di tab Mingguan
 * Semua data tetap di localStorage HP Joan.
 */
(function () {
  'use strict';

  // ---------- kegiatan selesai ----------
  let eventDone = {};
  try { eventDone = JSON.parse(localStorage.getItem('joan_event_done') || '{}') || {}; } catch (e) { eventDone = {}; }

  function pruneDone() {
    const cutoff = JoanEngine.dateKey(JoanEngine.addDays(new Date(), -60));
    for (const k of Object.keys(eventDone)) if (k < cutoff) delete eventDone[k];
  }

  window.isEventDone = function (date, id) {
    return Boolean(eventDone[date] && eventDone[date][id]);
  };

  let lastPointer = null;
  document.addEventListener('pointerdown', e => { lastPointer = { x: e.clientX, y: e.clientY }; }, true);

  function rerender() {
    if (typeof currentView !== 'undefined' && currentView === 'weekly') renderWeeklyView();
    else renderTodayView();
  }

  window.toggleEventDone = function (date, id) {
    const day = eventDone[date] || (eventDone[date] = {});
    if (day[id]) delete day[id]; else day[id] = Date.now();
    if (!Object.keys(day).length) delete eventDone[date];
    pruneDone();
    localStorage.setItem('joan_event_done', JSON.stringify(eventDone));
    if (eventDone[date] && eventDone[date][id] && window.joanBurst && lastPointer) window.joanBurst(lastPointer.x, lastPointer.y);
    rerender();
  };

  // ---------- kata Jepang hari ini ----------
  const JP_WORDS = [
    ['朝', 'あさ', 'asa', 'pagi'],
    ['夜', 'よる', 'yoru', 'malam'],
    ['水', 'みず', 'mizu', 'air'],
    ['猫', 'ねこ', 'neko', 'kucing'],
    ['花', 'はな', 'hana', 'bunga'],
    ['本', 'ほん', 'hon', 'buku'],
    ['友だち', 'ともだち', 'tomodachi', 'teman'],
    ['勉強', 'べんきょう', 'benkyou', 'belajar'],
    ['先生', 'せんせい', 'sensei', 'guru / dosen'],
    ['時間', 'じかん', 'jikan', 'waktu'],
    ['今日', 'きょう', 'kyou', 'hari ini'],
    ['明日', 'あした', 'ashita', 'besok'],
    ['休み', 'やすみ', 'yasumi', 'istirahat / libur'],
    ['音楽', 'おんがく', 'ongaku', 'musik'],
    ['空', 'そら', 'sora', 'langit'],
    ['雨', 'あめ', 'ame', 'hujan'],
    ['星', 'ほし', 'hoshi', 'bintang'],
    ['月', 'つき', 'tsuki', 'bulan'],
    ['心', 'こころ', 'kokoro', 'hati'],
    ['夢', 'ゆめ', 'yume', 'mimpi'],
    ['元気', 'げんき', 'genki', 'sehat, bersemangat'],
    ['大丈夫', 'だいじょうぶ', 'daijoubu', 'tidak apa-apa'],
    ['頑張って', 'がんばって', 'ganbatte', 'semangat ya!'],
    ['お茶', 'おちゃ', 'ocha', 'teh'],
    ['ご飯', 'ごはん', 'gohan', 'nasi / makan'],
    ['部屋', 'へや', 'heya', 'kamar'],
    ['電車', 'でんしゃ', 'densha', 'kereta'],
    ['歌', 'うた', 'uta', 'lagu'],
    ['好き', 'すき', 'suki', 'suka'],
    ['少し', 'すこし', 'sukoshi', 'sedikit'],
    ['ゆっくり', '', 'yukkuri', 'pelan-pelan, santai'],
    ['おはよう', '', 'ohayou', 'selamat pagi'],
    ['ありがとう', '', 'arigatou', 'terima kasih'],
    ['お疲れさま', 'おつかれさま', 'otsukaresama', 'makasih udah kerja keras'],
    ['祈り', 'いのり', 'inori', 'doa'],
    ['静か', 'しずか', 'shizuka', 'tenang'],
    ['毎日', 'まいにち', 'mainichi', 'setiap hari'],
    ['宿題', 'しゅくだい', 'shukudai', 'PR / tugas'],
    ['お金', 'おかね', 'okane', 'uang'],
    ['寝る', 'ねる', 'neru', 'tidur'],
    ['起きる', 'おきる', 'okiru', 'bangun'],
    ['楽しい', 'たのしい', 'tanoshii', 'menyenangkan']
  ];

  function dayNumber(key) {
    const d = JoanEngine.parseDateKey(key);
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  function wordFor(key) {
    return JP_WORDS[dayNumber(key) % JP_WORDS.length];
  }

  // ---------- catatan harian ----------
  let notes = {};
  try { notes = JSON.parse(localStorage.getItem('joan_notes') || '{}') || {}; } catch (e) { notes = {}; }
  let noteTimer = null;

  window.saveDayNote = function (key, text) {
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      if (text.trim()) notes[key] = text; else delete notes[key];
      localStorage.setItem('joan_notes', JSON.stringify(notes));
      const st = document.getElementById('note-status');
      if (st) { st.textContent = 'tersimpan ♡'; setTimeout(() => { st.textContent = ''; }, 1500); }
    }, 400);
  };

  window.flipJpWord = function (el) { el.classList.toggle('show'); };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderStickies() {
    const host = document.getElementById('sticky-row');
    if (!host) return;
    const key = (typeof viewDate !== 'undefined' && viewDate) || JoanEngine.dateKey(new Date());
    const [jp, kana, romaji, arti] = wordFor(key);
    const isToday = key === JoanEngine.dateKey(new Date());
    const active = document.activeElement;
    if (active && active.classList.contains('note-area') && host.dataset.key === key) return; // jangan ganggu yang lagi ngetik
    host.dataset.key = key;
    const label = isToday ? 'hari ini' : JoanEngine.parseDateKey(key).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
    host.innerHTML = `
      <div class="sticky sticky-jp" onclick="flipJpWord(this)" role="button" tabindex="0" title="Ketuk untuk lihat arti">
        <div class="sticky-title">🇯🇵 kata ${isToday ? 'hari ini' : 'hari itu'}</div>
        <div class="jp-word" lang="ja">${jp}</div>
        <div class="jp-read">${kana ? `<span lang="ja">${kana}</span> · ` : ''}${romaji}</div>
        <div class="jp-mean"><span class="jp-hint">ketuk buat lihat arti ♡</span><span class="jp-ans">${esc(arti)}</span></div>
      </div>
      <div class="sticky sticky-note">
        <div class="sticky-title">📝 catatan ${esc(label)} <span id="note-status" class="note-status"></span></div>
        <textarea class="note-area" rows="4" placeholder="tulis apa aja… perasaan, ide, hal yang disyukuri ✿" oninput="saveDayNote('${key}', this.value)">${esc(notes[key] || '')}</textarea>
      </div>`;
  }

  // ---------- bintang streak rutinitas ----------
  function habitStreak(hkey) {
    let d = new Date();
    if (!(habitsData[JoanEngine.dateKey(d)] || {})[hkey]) d = JoanEngine.addDays(d, -1);
    let n = 0;
    while (n < 366 && (habitsData[JoanEngine.dateKey(d)] || {})[hkey]) { n++; d = JoanEngine.addDays(d, -1); }
    return n;
  }

  function decorateHabits() {
    document.querySelectorAll('#habit-list .habit-bubble').forEach(btn => {
      const m = /toggleHabit\('(\w+)'\)/.exec(btn.getAttribute('onclick') || '');
      if (!m) return;
      const n = habitStreak(m[1]);
      let tag = btn.querySelector('.hb-streak');
      if (!tag) { tag = document.createElement('span'); tag.className = 'hb-streak'; btn.appendChild(tag); }
      tag.textContent = n >= 2 ? `⭐${n}` : '';
      tag.title = n >= 2 ? `${n} hari berturut-turut` : '';
    });
  }

  // ---------- kalender bulanan mini ----------
  let calOffset = 0;
  const DOW = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  window.shiftMonthCal = function (delta) {
    calOffset = delta === 0 ? 0 : calOffset + delta;
    renderMonthCal();
  };

  window.openDayFromCal = function (key) {
    selectViewDate(key);
    switchView('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function renderMonthCal() {
    const host = document.getElementById('month-cal');
    if (!host) return;
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth() + calOffset, 1);
    const todayK = JoanEngine.dateKey(now);
    const lead = (first.getDay() + 6) % 7; // Senin = kolom pertama
    const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span class="mc-cell mc-empty"></span>';
    for (let d = 1; d <= daysIn; d++) {
      const date = new Date(first.getFullYear(), first.getMonth(), d);
      const key = JoanEngine.dateKey(date);
      let dots = '';
      let star = '';
      try {
        const plan = getPlan(date);
        if (plan.events.some(e => e.critical)) dots += '<i class="mc-hot"></i>';
        if (plan.events.some(e => e.isTask)) dots += '<i class="mc-task"></i>';
        if ((datedEvents[key] || []).length) dots += '<i class="mc-dated"></i>';
      } catch (e) { /* hari tanpa jadwal */ }
      if (wakeCheckins && wakeCheckins[key]) star = '<span class="mc-star" title="Bangun tepat waktu">⭐</span>';
      const cls = ['mc-cell', key === todayK ? 'mc-today' : '', date.getDay() === 6 ? 'mc-sab' : '', key < todayK ? 'mc-past' : ''].join(' ');
      cells += `<button class="${cls}" onclick="openDayFromCal('${key}')"><b>${d}</b>${star}<em>${dots}</em></button>`;
    }
    const title = first.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    host.innerHTML = `
      <div class="mc-head">
        <button class="mc-nav" onclick="shiftMonthCal(-1)" aria-label="Bulan sebelumnya">‹</button>
        <h3 class="hand-title">${title}</h3>
        <button class="mc-nav" onclick="shiftMonthCal(1)" aria-label="Bulan berikutnya">›</button>
      </div>
      <div class="mc-grid">${DOW.map((n, i) => `<span class="mc-dow ${i === 5 ? 'mc-sab' : ''}">${n}</span>`).join('')}${cells}</div>
      <div class="mc-legend"><span><i class="mc-hot"></i>kelas kritis</span><span><i class="mc-task"></i>bendahara</span><span><i class="mc-dated"></i>acara khusus</span><span>⭐ bangun tepat waktu</span></div>
      ${calOffset ? '<button class="tl-back mt-2" onclick="shiftMonthCal(0)">kembali ke bulan ini</button>' : ''}`;
  }

  // ---------- pasang ke render yang sudah ada ----------
  function wrap(name, after) {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function () {
      const r = orig.apply(this, arguments);
      try { after(); } catch (e) { console.warn(name, e); }
      return r;
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    wrap('renderTodayView', renderStickies);
    wrap('renderHabits', decorateHabits);
    wrap('renderWeeklyView', renderMonthCal);
    renderStickies();
    decorateHabits();
    renderMonthCal();
  });
})();
