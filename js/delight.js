/**
 * delight.js - Sentuhan girly & interaktif (v4.1):
 *  - Sapaan sesuai jam + maskot (ketuk untuk kata penyemangat)
 *  - Bar progres hari ini & bar progres kegiatan yang sedang berjalan
 *  - Efek hati/bunga saat menyelesaikan sesuatu (rutinitas, tugas, check-in bangun, waktu pribadi)
 *  - Pilihan tema: 🌸 Sakura, 💜 Lavender, 🍑 Peach
 */
(function () {
  const THEMES = {
    sakura: { label: 'Sakura', color: '#ec4899', burst: ['🌸', '💖', '✨', '🎀', '💗'] },
    lavender: { label: 'Lavender', color: '#8b5cf6', burst: ['💜', '🦋', '✨', '🔮', '💫'] },
    peach: { label: 'Peach', color: '#f97373', burst: ['🍑', '🧡', '✨', '🌷', '💕'] }
  };
  const AFFIRMATIONS = [
    'Pelan-pelan juga tetap maju kok 🌷',
    'Kamu nggak harus sempurna, cukup hadir 💗',
    'Istirahat itu bagian dari rencana, bukan kegagalan ✨',
    'Satu kegiatan selesai = satu kemenangan kecil 🎀',
    'Bilang "nggak" ke orang lain kadang = bilang "iya" ke dirimu 💜',
    'Minum air dulu yuk, Joan 💧',
    'Kamu udah sejauh ini, bangga deh 🌸',
    'Fokus ke satu hal dulu, sisanya nanti 🫶'
  ];

  let lastPointer = { x: window.innerWidth / 2, y: window.innerHeight / 3 };
  document.addEventListener('pointerdown', e => { lastPointer = { x: e.clientX, y: e.clientY }; }, true);

  function currentTheme() {
    return localStorage.getItem('joan_theme') || 'sakura';
  }

  function setTheme(name) {
    if (!THEMES[name]) name = 'sakura';
    document.body.dataset.theme = name;
    localStorage.setItem('joan_theme', name);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEMES[name].color);
    document.querySelectorAll('.theme-dot').forEach(d => d.classList.toggle('active', d.dataset.theme === name));
  }

  /** Semburan hati/bunga dari titik (x, y). */
  function burst(x, y, count) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const icons = THEMES[currentTheme()].burst;
    const n = count || 12;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'joan-burst';
      el.textContent = icons[i % icons.length];
      const angle = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const dist = 50 + Math.random() * 70;
      el.style.left = (x - 10) + 'px';
      el.style.top = (y - 10) + 'px';
      el.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      el.style.setProperty('--dy', Math.sin(angle) * dist - 30 + 'px');
      el.style.setProperty('--rot', (Math.random() * 120 - 60) + 'deg');
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 950);
    }
  }
  window.joanBurst = burst;

  function greeting(now) {
    const h = now.getHours();
    if (h < 4) return { text: 'Udah malam banget, Joan', mascot: '🌙' };
    if (h < 11) return { text: 'Pagi, Joan!', mascot: '🌸' };
    if (h < 15) return { text: 'Siang, Joan!', mascot: '☀️' };
    if (h < 18) return { text: 'Sore, Joan!', mascot: '🌷' };
    return { text: 'Malam, Joan!', mascot: '🌙' };
  }

  let affIdx = Math.floor(Math.random() * AFFIRMATIONS.length);

  function renderHello() {
    if (typeof getPlan !== 'function') return;
    const now = new Date();
    const g = greeting(now);
    const greet = document.getElementById('app-greet');
    if (greet) greet.innerHTML = `<span class="mascot" onclick="joanNextAffirmation(event)" title="Ketuk aku">${g.mascot}</span> ${g.text}`;
    const dots = document.getElementById('app-theme-dots');
    if (dots && !dots.childElementCount) {
      dots.innerHTML = Object.entries(THEMES).map(([k, t]) => `<button class="theme-dot ${k === currentTheme() ? 'active' : ''}" data-theme="${k}" title="Tema ${t.label}" style="background:${t.color}" onclick="joanSetTheme('${k}', event)"></button>`).join('');
    }
    const host = document.getElementById('joan-chips');
    if (!host) return;
    const plan = getPlan(now);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const tk = JoanEngine.dateKey(now);
    const taskToday = plan.events.filter(e => e.isTask);
    const taskLeft = taskToday.filter(e => !taskDone[`${e.taskId}@${tk}`]).length;
    const awake = wakeCheckins[tk];
    const next = plan.events.find(e => JoanEngine.toMin(e.start) > nowMin && e.kind === 'fixed' && e.tag !== 'sleep');
    host.innerHTML = `
      <span id="joan-aff" class="joan-chip joan-chip-soft" onclick="joanNextAffirmation(event)">💌 ${AFFIRMATIONS[affIdx]}</span>
      ${next ? `<span class="joan-chip">📍 ${next.start} ${escapeHTML(next.title.replace(/^KULIAH \d+:\s*/, '').slice(0, 26))}</span>` : ''}
      <span class="joan-chip" onclick="${awake ? '' : 'openWakeChallenge()'}">${awake ? '☀️ Udah bangun' : '⏰ Check-in bangun'}</span>
      ${taskToday.length ? `<span class="joan-chip" onclick="openTaskModal()">💰 ${taskLeft ? taskLeft + ' tugas bendahara' : 'Bendahara beres!'}</span>` : ''}`;
  }

  // ---------- Menu aksi (tombol ＋) ----------
  const ACTIONS = [
    ['⚡', 'Rapat / agenda dadakan', 'Jadwal lain otomatis geser', 'openRescheduleModal'],
    ['🙋', 'Ada yang ngajak', 'Cek jadwal + pesan nolak yang jujur', 'openInviteModal'],
    ['🔋', 'Blok waktu pribadi', 'Belajar Jepang, recharge, me-time', 'openMetimeModal'],
    ['🎯', 'Ada kuis / ujian', 'Sisipkan sesi belajar', 'openQuizModal'],
    ['💰', 'Tugas bendahara', 'Pengingat rutin', 'openTaskModal'],
    ['➕', 'Agenda biasa', 'Sekali atau tiap minggu', 'openAddCustomModal']
  ];
  window.openActionSheet = function () {
    let sheet = document.getElementById('action-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'action-sheet';
      sheet.className = 'sheet-backdrop';
      sheet.onclick = e => { if (e.target === sheet) closeActionSheet(); };
      sheet.innerHTML = `<div class="sheet">
        <div class="sheet-handle"></div>
        <div class="sheet-title">Ada yang berubah? ✨</div>
        <div class="sheet-grid">${ACTIONS.map(([ic, t, sub, fn]) => `
          <button class="sheet-item" onclick="closeActionSheet(); ${fn}()"><span class="si-icon">${ic}</span><span class="si-t">${t}</span><span class="si-s">${sub}</span></button>`).join('')}
        </div></div>`;
      document.body.appendChild(sheet);
    }
    requestAnimationFrame(() => sheet.classList.add('open'));
  };
  window.closeActionSheet = function () {
    const sheet = document.getElementById('action-sheet');
    if (sheet) sheet.classList.remove('open');
  };

  window.joanNextAffirmation = function (e) {
    affIdx = (affIdx + 1) % AFFIRMATIONS.length;
    const el = document.getElementById('joan-aff');
    if (el) el.textContent = '💌 ' + AFFIRMATIONS[affIdx];
    burst(e.clientX, e.clientY, 8);
  };
  window.joanSetTheme = function (name, e) {
    setTheme(name);
    if (e) burst(e.clientX, e.clientY, 10);
  };

  /** Bar progres kegiatan yang sedang berjalan (di kartu hero). */
  function updateActivityProgress() {
    const bar = document.getElementById('live-progress');
    if (!bar || typeof getTodayPlanCached !== 'function') return;
    const now = new Date();
    const m = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const ev = getTodayPlanCached(now).events.find(e => {
      const s = JoanEngine.toMin(e.start);
      let en = JoanEngine.toMin(e.end);
      if (en <= s) en += 1440;
      return m >= s && m < en;
    });
    if (!ev) { bar.parentElement.style.visibility = 'hidden'; return; }
    const s = JoanEngine.toMin(ev.start);
    let en = JoanEngine.toMin(ev.end);
    if (en <= s) en += 1440;
    bar.parentElement.style.visibility = 'visible';
    bar.style.width = Math.min(100, ((m - s) / (en - s)) * 100).toFixed(1) + '%';
  }

  // Bungkus fungsi yang ada supaya ada efek perayaan, tanpa mengubah logikanya.
  function celebrate(fnName, shouldBurst) {
    const orig = window[fnName];
    if (typeof orig !== 'function') return;
    window[fnName] = function () {
      const p = { ...lastPointer };
      const result = orig.apply(this, arguments);
      try { if (!shouldBurst || shouldBurst.apply(this, arguments)) burst(p.x, p.y); } catch (e) { /* abaikan */ }
      return result;
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    setTheme(currentTheme());

    const countdown = document.getElementById('live-task-countdown');
    if (countdown && !document.getElementById('live-progress')) {
      const wrap = document.createElement('div');
      wrap.className = 'joan-progress mt-2 max-w-md';
      wrap.innerHTML = '<div id="live-progress" style="width:0%"></div>';
      countdown.after(wrap);
    }

    celebrate('toggleHabit', key => {
      const h = habitsData[new Date().toISOString().split('T')[0]];
      return h && h[key];
    });
    celebrate('toggleTaskDone', (id, d) => Boolean(taskDone[`${id}@${d}`]));
    celebrate('saveMetime');
    celebrate('finishQuiz');
    const origWake = window.submitWakeChallenge;
    if (typeof origWake === 'function') {
      window.submitWakeChallenge = function (e) {
        const before = wakeCheckins[JoanEngine.dateKey(new Date())];
        const r = origWake.apply(this, arguments);
        if (!before && wakeCheckins[JoanEngine.dateKey(new Date())]) {
          burst(window.innerWidth / 2, window.innerHeight / 2, 24);
        }
        return r;
      };
    }

    const origRender = window.renderTodayView;
    window.renderTodayView = function () {
      const r = origRender.apply(this, arguments);
      renderHello();
      return r;
    };

    setInterval(updateActivityProgress, 5000);
    setInterval(() => { if (currentView === 'today') renderHello(); }, 60000);
    setTimeout(() => { renderHello(); updateActivityProgress(); }, 50);
  });
})();
