/* Lumen — app shell: nav, routing, events, shortcuts, theme, language */
(function () {
  const { U, S, t } = App;
  const I = App.icon, E = U.esc;

  App.TABS = ['today', 'work', 'calendar', 'groceries', 'care', 'fitness', 'notebook', 'money', 'goals', 'rules'];
  App.TAB_ICONS = { today: 'sun', work: 'list', calendar: 'cal', groceries: 'cart', care: 'heart', fitness: 'dumbbell', notebook: 'book', money: 'wallet', goals: 'trophy', rules: 'star' };
  const LEGACY = { selfcare: 'care', products: 'care' };
  App.addStrings({
    tab_today: ['Today', "Aujourd'hui"], tab_work: ['Work', 'Travail'], tab_calendar: ['Calendar', 'Calendrier'], tab_groceries: ['Groceries', 'Courses'],
    tab_care: ['Care', 'Soins'], tab_fitness: ['Fitness', 'Sport'],
    tab_notebook: ['Notebook', 'Carnet'], tab_money: ['Money', 'Budget'], tab_rules: ['Rules', 'Règles'],
    install: ['Install', 'Installer'], installApp: ['Install the app', 'Installer l’app'], installed: ['Lumen is installed ✨', 'Lumen est installée ✨'],
    installTitle: ['Install Lumen on your phone', 'Installer Lumen sur ton téléphone'],
    installAndroid: ['<b>Android (Chrome)</b>: menu ⋮ → <b>Install app</b> (or “Add to Home screen”).', '<b>Android (Chrome)</b> : menu ⋮ → <b>Installer l’application</b> (ou « Ajouter à l’écran d’accueil »).'],
    installIos: ['<b>iPhone (Safari)</b>: Share button <b>⬆︎</b> → <b>Add to Home Screen</b>.', '<b>iPhone (Safari)</b> : bouton Partager <b>⬆︎</b> → <b>Sur l’écran d’accueil</b>.'],
    installDesktop: ['<b>Computer (Chrome / Edge)</b>: the install icon at the right of the address bar.', '<b>Ordinateur (Chrome / Edge)</b> : l’icône d’installation à droite de la barre d’adresse.'],
    installFrame: ['This preview runs inside a frame, so phones can’t install it from here. Open the hosted site (your own address) in the phone browser, then follow the steps above.', 'Cet aperçu tourne dans un cadre : le téléphone ne peut pas l’installer d’ici. Ouvre le site hébergé (ta propre adresse) dans le navigateur du téléphone, puis suis les étapes ci-dessus.'],
    installNote: ['Once installed, it opens full-screen like an app and works offline. Data stays on the device.', 'Une fois installée, elle s’ouvre en plein écran comme une app et marche hors ligne. Les données restent sur l’appareil.'],
    installNow: ['Install now', 'Installer maintenant'],
    welcomeTitle: ['Welcome to Lumen ✨', 'Bienvenue sur Lumen ✨'],
    welcomeText: ['Your planner starts empty: add only what matters to you. Every action can be undone (Ctrl Z or the ↶ button).', 'Ton planner démarre vide : ajoute seulement ce qui compte pour toi. Chaque action peut être annulée (Ctrl Z ou le bouton ↶).'],
    yourName: ['Your first name (optional)', 'Ton prénom (optionnel)'], pickEmoji: ['Your emoji', 'Ton emoji'], language: ['Language', 'Langue'], letsGo: ["Let's go", "C'est parti"],
    light: ['Light', 'Clair'], dark: ['Dark', 'Sombre'], search: ['Search', 'Rechercher'],
  });

  /* ---------- Shell ---------- */
  App.renderShell = function () {
    const p = S.data.profile;
    document.documentElement.lang = p.lang;
    document.documentElement.dataset.theme = p.theme;
    document.getElementById('topbar').innerHTML = `
      <button class="avatar glass" data-act="settings" aria-label="${t('settings')}"><span>${E(p.emoji)}</span></button>
      <nav class="nav glass" aria-label="Sections"><div class="nav-track">
        <span class="nav-ind" aria-hidden="true"></span>
        ${App.TABS.map((tab) => `<button class="nav-btn" data-tab="${tab}" ${tab === S.ui.view ? 'aria-current="page"' : ''}><span class="nb-ic">${I(App.TAB_ICONS[tab], 19)}</span><span class="nb-l">${t('tab_' + tab)}</span></button>`).join('')}
      </div></nav>
      <div class="top-r">
        <div class="hist glass-lite"><button class="hist-btn" data-act="undo" id="btn-undo" title="${t('undoAction')} (Ctrl Z)" aria-label="${t('undoAction')}">${I('undo', 16)}</button><button class="hist-btn" data-act="redo" id="btn-redo" title="${t('redoAction')} (Ctrl Y)" aria-label="${t('redoAction')}">${I('redo', 16)}</button></div>
        ${App.canInstall() ? `<button class="chip glass-lite install-chip" data-act="install" title="${t('installApp')}">${I('download', 15)}<span class="hide-sm">${t('install')}</span></button>` : ''}
        <button class="chip glass-lite icon-chip music-btn ${App.music && App.music.playing ? 'on' : ''}" id="btn-music" data-act="music" title="${t('music')}" aria-label="${t('music')}" aria-pressed="${!!(App.music && App.music.playing)}">${I('music', 15)}<span class="eq"><i></i><i></i><i></i></span></button>
        <button class="chip glass-lite icon-chip bell-btn" id="btn-bell" data-act="bell" title="${t('notifications')}" aria-label="${t('notifications')}">${I('bell', 15)}<span class="badge"></span></button>
        <button class="chip glass-lite icon-chip hide-xs" data-act="palette" aria-label="${t('search')}" title="Ctrl K">${I('search', 15)}<kbd class="hide-sm">⌘K</kbd></button>
        <button class="chip glass-lite" data-act="lang" aria-label="language">${p.lang === 'fr' ? 'FR' : 'EN'}</button>
        <button class="chip glass-lite" data-act="theme">${p.theme === 'dark' ? I('moon', 15) : I('sun', 15)}<span class="hide-sm">${p.theme === 'dark' ? t('dark') : t('light')}</span></button>
        <span class="synced" id="synced"><i></i><span class="hide-sm">${t('synced')}</span></span>
      </div>`;
    requestAnimationFrame(() => moveInd(true));
    App.updateHistoryButtons();
    App.updateBell && App.updateBell();
    const nav = document.querySelector('.nav-track');
    nav.addEventListener('click', (e) => { const b = e.target.closest('.nav-btn'); if (b) App.go(b.dataset.tab); });
  };

  App.updateHistoryButtons = function () {
    const u = document.getElementById('btn-undo'), r = document.getElementById('btn-redo');
    if (u) u.disabled = !App.hist.undo.length;
    if (r) r.disabled = !App.hist.redo.length;
  };

  let lastLeft = null;
  function moveInd(instant) {
    const nav = document.querySelector('.nav-track'); if (!nav) return;
    const btn = nav.querySelector(`[data-tab="${S.ui.view}"]`), ind = nav.querySelector('.nav-ind');
    nav.querySelectorAll('.nav-btn').forEach((b) => { const on = b === btn; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (!btn) return;
    const left = btn.offsetLeft, w = btn.offsetWidth;
    if (instant) ind.style.transition = 'none';
    else {
      // liquid stretch: elongate toward the target, then settle
      const dist = lastLeft === null ? 0 : Math.abs(left - lastLeft);
      ind.animate([{ transform: 'scaleY(1)' }, { transform: `scaleY(${dist > 40 ? 0.78 : 0.9})` }, { transform: 'scaleY(1.04)' }, { transform: 'scaleY(1)' }], { duration: 520, easing: 'ease-out' });
    }
    ind.style.left = left + 'px'; ind.style.width = w + 'px';
    if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
    lastLeft = left;
    // keep active visible on small screens
    const sc = nav.parentElement;
    if (sc.scrollWidth > sc.clientWidth) sc.scrollTo({ left: left - sc.clientWidth / 2 + w / 2, behavior: instant ? 'auto' : 'smooth' });
  }

  /* ---------- Render / routing ---------- */
  let current = null;
  App.render = function (anim) {
    const root = document.getElementById('view');
    const v = App.views[S.ui.view];
    if (current && current.unmount) current.unmount();
    current = v;
    const y = window.scrollY;
    root.className = 'view view-' + S.ui.view + (anim ? ' enter' : '');
    root.innerHTML = v.render();
    v.mount && v.mount(root);
    App.countUp(root);
    if (App._pop) {
      root.querySelectorAll(`[data-id="${App._pop}"].check`).forEach((c) => {
        c.classList.add('pop');
        const r = c.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2);
      });
      App._pop = null;
    }
    if (!anim) window.scrollTo(0, y);
  };

  App.go = function (view) {
    if (!App.TABS.includes(view)) return;
    if (view === S.ui.view) { App.render(false); return; }
    S.ui.view = view; S.saveUi();
    if (location.hash !== '#' + view) { try { history.replaceState(null, '', '#' + view); } catch (e) { /* sandboxed */ } }
    moveInd(false);
    const root = document.getElementById('view');
    root.classList.add('leaving');
    setTimeout(() => {
      window.scrollTo({ top: 0 });
      App.render(true);
    }, 170);
  };

  /* mini sparkle burst when checking an item */
  function burst(x, y) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wrap = document.createElement('div');
    wrap.className = 'burst'; wrap.style.left = x + 'px'; wrap.style.top = y + 'px';
    for (let i = 0; i < 8; i++) { const s = document.createElement('i'); s.style.setProperty('--a', i * 45 + 'deg'); wrap.appendChild(s); }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 650);
  }

  /* ---------- Saved indicator ---------- */
  App.flashSaved = function () {
    const el = document.getElementById('synced'); if (!el) return;
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  };

  /* ---------- Theme & language ---------- */
  App.toggleTheme = function () {
    const p = S.data.profile;
    p.theme = p.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.add('theme-anim');
    setTimeout(() => document.documentElement.classList.remove('theme-anim'), 700);
    S.save(); App.renderShell(); App.render(false);
  };
  App.toggleLang = function () {
    const p = S.data.profile;
    p.lang = p.lang === 'fr' ? 'en' : 'fr';
    S.save(); App.renderShell(); App.render(true); App.timer.render();
  };

  /* ---------- Global events ---------- */
  const A = App.act;
  A.settings = () => App.settings();
  A.palette = () => App.palette();
  A.theme = () => App.toggleTheme();
  A.lang = () => App.toggleLang();
  A.undo = () => App.undo();
  A.install = () => App.installApp();
  A.redo = () => App.redo();

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.closest('.modal')) return;
    if (el.tagName === 'FORM') return;
    const fn = A[el.dataset.act];
    if (fn) { if (el.tagName === 'A') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-input]');
    if (el && App.inputs[el.dataset.input]) App.inputs[el.dataset.input](el, e);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-submit]');
    if (!f) return;
    e.preventDefault();
    A[f.dataset.submit] && A[f.dataset.submit](f, e);
  });

  /* keyboard */
  document.addEventListener('keydown', (e) => {
    const tg = e.target;
    const typing = tg.closest && (tg.closest('input,textarea,select,[contenteditable="true"]'));
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); App.palette(); return; }
    if ((e.ctrlKey || e.metaKey) && !typing && !document.querySelector('.modal-wrap')) {
      const kk = e.key.toLowerCase();
      if (kk === 'z' && !e.shiftKey) { e.preventDefault(); App.undo(); return; }
      if (kk === 'y' || (kk === 'z' && e.shiftKey)) { e.preventDefault(); App.redo(); return; }
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-wrap')) return;
    const k = e.key;
    if (/^[0-9]$/.test(k)) { const i = k === '0' ? 9 : +k - 1; if (App.TABS[i]) App.go(App.TABS[i]); return; }
    if (k === 'd' || k === 'D') App.toggleTheme();
    else if (k === 't' || k === 'T') { S.ui.date = U.today(); App.render(false); }
    else if (k === 'f' || k === 'F') { App.timer.panel = !App.timer.panel; App.timer.render(); }
    else if (k === '?') App.shortcuts();
    else if (k === '/') { e.preventDefault(); App.palette(); }
    else if ((k === 'ArrowLeft' || k === 'ArrowRight') && ['today', 'work', 'fitness'].includes(S.ui.view)) {
      S.ui.date = U.add(S.ui.date, k === 'ArrowLeft' ? -1 : 1); App.render(false);
    }
  });

  /* specular light that follows the pointer on glass cards */
  let raf = 0;
  document.addEventListener('pointermove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const c = e.target.closest && e.target.closest('.glass');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
      c.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
    });
  }, { passive: true });

  /* background parallax on the liquid blobs */
  document.addEventListener('pointermove', (e) => {
    const bg = document.querySelector('.bg');
    if (!bg) return;
    bg.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
    bg.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
  }, { passive: true });

  window.addEventListener('resize', () => moveInd(true));

  /* refresh "now" + greeting every minute, and roll over at midnight */
  let lastDay = U.today();
  setInterval(() => {
    const now = U.today();
    if (now !== lastDay) { if (S.ui.date === lastDay) S.ui.date = now; lastDay = now; }
    if (S.ui.view === 'today' && !document.querySelector('.modal-wrap') && !(document.activeElement && document.activeElement.matches('textarea,input'))) App.render(false);
  }, 60000);

  /* ---------- Boot ---------- */
  window.addEventListener('hashchange', () => {
    let h = location.hash.slice(1); h = LEGACY[h] || h;
    if (App.TABS.includes(h) && h !== S.ui.view) App.go(h);
  });

  /* ---------- Install (PWA) ---------- */
  const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let deferred = null;
  App.canInstall = () => !standalone() && (!!deferred || /iphone|ipad|ipod|android/i.test(navigator.userAgent));
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; App.renderShell(); });
  window.addEventListener('appinstalled', () => { deferred = null; App.toast(t('installed')); App.renderShell(); });
  App.installApp = function () {
    if (deferred) {
      const d = deferred; deferred = null;
      d.prompt(); d.userChoice.finally(() => App.renderShell());
      return;
    }
    App.modal(`<div class="modal-h"><h3>${t('installTitle')}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
      <div class="install-help"><img src="icons/icon-192.png" alt="" width="64" height="64">
      <ul><li>${t('installIos')}</li><li>${t('installAndroid')}</li><li>${t('installDesktop')}</li></ul></div>
      ${inFrame ? `<p class="small install-warn">${t('installFrame')}</p>` : ''}
      <p class="muted small">${t('installNote')}</p>`, { cls: 'small' });
  };
  if ('serviceWorker' in navigator && !inFrame && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  function boot() {
    S.load();
    App.snapshot();
    let h = location.hash.slice(1); h = LEGACY[h] || h;
    if (App.TABS.includes(h)) S.ui.view = h;
    S.ui.view = LEGACY[S.ui.view] || S.ui.view;
    if (!App.TABS.includes(S.ui.view)) S.ui.view = 'today';
    App.renderShell();
    App.render(true);
    App.timer.setMode('focus');
    document.body.classList.add('ready');
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveInd(true));
    if (!S.data.profile.onboarded) setTimeout(welcome, 500);
    else setTimeout(App.autoRecap, 1500);
    setTimeout(() => { App.checkReminders(); App.checkGoals(); App.autoSync(); }, 2500);
  }

  function welcome() {
    const p = S.data.profile;
    const EMO = ['🌿', '☀️', '🌙', '🔥', '🌊', '⚡', '🍀', '🦊', '🐻', '🎧', '☕', '🚀'];
    App.form({
      title: t('welcomeTitle'),
      introHtml: `<p class="muted" style="margin:-4px 0 14px">${t('welcomeText')}</p>`,
      fields: [
        { name: 'name', label: t('yourName'), value: p.name },
        { name: 'emoji', label: t('pickEmoji'), type: 'chips', value: p.emoji, options: EMO.map((x) => [x, x]) },
        { name: 'lang', label: t('language'), type: 'chips', value: p.lang, options: [['fr', 'Français'], ['en', 'English']] },
      ],
      submit: t('letsGo'),
      onSubmit(v) {
        const langChanged = v.lang && v.lang !== p.lang;
        Object.assign(p, { name: v.name.trim(), emoji: v.emoji || p.emoji, lang: v.lang || p.lang, onboarded: true });
        if (langChanged) { const fresh = App.seed(p.lang); ['money', 'care', 'productCats', 'rules', 'pages'].forEach((k) => (S.data[k] = fresh[k])); }
        S.save(); App.snapshot(); App.renderShell(); App.render(false); App.timer.render();
      },
      onClose() { if (!p.onboarded) { p.onboarded = true; S.save(); } },
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
