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
    if (h < 11) return { text: 'Selamat pagi, Joan', mascot: '🌸' };
    if (h < 15) return { text: 'Selamat siang, Joan', mascot: '☀️' };
    if (h < 18) return { text: 'Selamat sore, Joan', mascot: '🌷' };
    return { text: 'Selamat malam, Joan', mascot: '🌙' };
  }

  let affIdx = Math.floor(Math.random() * AFFIRMATIONS.length);

  function renderHello() {
    const host = document.getElementById('joan-hello');
    if (!host || typeof getPlan !== 'function') return;
    const now = new Date();
    const g = greeting(now);
    const plan = getPlan(now);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const waking = plan.events.filter(e => !(e.tag === 'sleep' && JoanEngine.toMin(e.end) <= JoanEngine.toMin(e.start)));
    const done = waking.filter(e => {
      let end = JoanEngine.toMin(e.end);
      if (end <= JoanEngine.toMin(e.start)) end += 1440;
      return end <= nowMin;
    }).length;
    const pct = waking.length ? Math.round((done / waking.length) * 100) : 0;
    const tk = JoanEngine.dateKey(now);
    const habits = (habitsData[now.toISOString().split('T')[0]]) || {};
    const habitDone = Object.values(habits).filter(Boolean).length;
    const taskToday = plan.events.filter(e => e.isTask);
    const taskLeft = taskToday.filter(e => !taskDone[`${e.taskId}@${tk}`]).length;
    const awake = wakeCheckins[tk];
    const next = plan.events.find(e => JoanEngine.toMin(e.start) > nowMin && e.kind === 'fixed' && e.tag !== 'sleep');

    host.innerHTML = `
      <div class="joan-hello space-y-3">
        <div class="flex items-center gap-3">
          <span class="mascot" onclick="joanNextAffirmation(event)" title="Ketuk aku">${g.mascot}</span>
          <div class="flex-1 min-w-0">
            <div class="text-lg font-black" style="color:var(--a-strong)">${g.text} 💕</div>
            <div id="joan-aff" class="text-xs font-semibold text-slate-500">${AFFIRMATIONS[affIdx]}</div>
          </div>
          <div class="flex gap-1.5" aria-label="Pilih tema">
            ${Object.entries(THEMES).map(([k, t]) => `<button class="theme-dot ${k === currentTheme() ? 'active' : ''}" data-theme="${k}" title="Tema ${t.label}" style="background:${t.color}" onclick="joanSetTheme('${k}', event)"></button>`).join('')}
          </div>
        </div>
        <div>
          <div class="flex justify-between text-[11px] font-bold text-slate-500 mb-1"><span>Hari ini</span><span>${done}/${waking.length} kegiatan lewat • ${pct}%</span></div>
          <div class="joan-dayline"><div style="width:${pct}%"></div></div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <span class="joan-chip">${awake ? '☀️ Udah bangun' : '⏰ Belum check-in bangun'}</span>
          <span class="joan-chip">✅ Rutinitas ${habitDone}/5</span>
          ${taskToday.length ? `<span class="joan-chip">💰 ${taskLeft ? taskLeft + ' tugas bendahara' : 'Tugas bendahara beres!'}</span>` : ''}
          ${next ? `<span class="joan-chip">📍 Berikutnya: ${next.start} ${escapeHTML(next.title.replace(/^KULIAH \d+:\s*/, '').slice(0, 28))}</span>` : ''}
        </div>
      </div>`;
  }

  window.joanNextAffirmation = function (e) {
    affIdx = (affIdx + 1) % AFFIRMATIONS.length;
    const el = document.getElementById('joan-aff');
    if (el) el.textContent = AFFIRMATIONS[affIdx];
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

    const todayView = document.getElementById('view-today');
    if (todayView && !document.getElementById('joan-hello')) {
      const div = document.createElement('div');
      div.id = 'joan-hello';
      const hero = document.getElementById('live-activity-card');
      if (hero) hero.after(div); else todayView.prepend(div);
    }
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
