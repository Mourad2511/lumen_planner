/* Lumen — core: namespace, date utils, i18n, store */
(function () {
  const App = (window.App = { views: {}, act: {}, inputs: {}, strings: {} });
  const pad = (n) => String(n).padStart(2, '0');

  const U = (App.U = {
    pad,
    key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); },
    parse(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d || 1); },
    add(k, n) { const d = U.parse(k); d.setDate(d.getDate() + n); return U.key(d); },
    today() { return U.key(new Date()); },
    dow(k) { return (U.parse(k).getDay() + 6) % 7; }, // 0 = Monday
    weekStart(k) { return U.add(k, -U.dow(k)); },
    week(k) { const s = U.weekStart(k); return [0, 1, 2, 3, 4, 5, 6].map((i) => U.add(s, i)); },
    month(k) { return k.slice(0, 7); },
    addMonth(m, n) {
      const [y, mo] = m.split('-').map(Number);
      const d = new Date(y, mo - 1 + n, 1);
      return d.getFullYear() + '-' + pad(d.getMonth() + 1);
    },
    daysInMonth(m) { const [y, mo] = m.split('-').map(Number); return new Date(y, mo, 0).getDate(); },
    uid() { return Math.random().toString(36).slice(2, 10); },
    esc(s) {
      return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
    lang() { return App.S.data.profile.lang; },
    locale() { return U.lang() === 'fr' ? 'fr-FR' : 'en-US'; },
    fmt(k, opts) { return new Intl.DateTimeFormat(U.locale(), opts).format(U.parse(k)); },
    cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; },
    dayName(k, len = 'long') { return U.cap(U.fmt(k, { weekday: len })); },
    // inside a sentence: "Planning du mardi" (fr) / "Tuesday schedule" (en)
    dayIn(k) { const n = U.fmt(k, { weekday: 'long' }); return U.lang() === 'fr' ? n : U.cap(n); },
    short(k) { return U.fmt(k, { month: 'short', day: 'numeric' }); },
    monthLabel(m) { return U.cap(new Intl.DateTimeFormat(U.locale(), { month: 'long', year: 'numeric' }).format(U.parse(m + '-01'))); },
    dowNames(len = 'short') { return U.week('2024-01-01').map((k) => U.dayName(k, len)); },
    range(ws) {
      const we = U.add(ws, 6);
      return U.short(ws) + ' – ' + U.short(we);
    },
    time(t) {
      if (!t) return '';
      const [h, m] = t.split(':').map(Number);
      if (U.lang() === 'fr') return pad(h) + ':' + pad(m);
      return ((h % 12) || 12) + ':' + pad(m) + ' ' + (h < 12 ? 'am' : 'pm');
    },
    money(n, dec = 0) {
      return new Intl.NumberFormat(U.locale(), {
        style: 'currency', currency: App.S.data.profile.currency || 'EUR',
        maximumFractionDigits: dec, minimumFractionDigits: dec,
      }).format(n || 0);
    },
    minutesNow() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); },
    toMin(t) { if (!t) return 0; const [h, m] = t.split(':').map(Number); return h * 60 + m; },
    sum(arr, f = (x) => x) { return arr.reduce((a, x) => a + (Number(f(x)) || 0), 0); },
    clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
  });

  /* ---------- i18n ---------- */
  App.addStrings = (o) => Object.assign(App.strings, o);
  App.t = (k, v) => {
    const e = App.strings[k];
    let s = e ? (U.lang() === 'fr' ? e[1] : e[0]) : k;
    if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
    return s;
  };
  App.addStrings({
    save: ['Save', 'Enregistrer'], delete: ['Delete', 'Supprimer'], cancel: ['Cancel', 'Annuler'],
    add: ['Add', 'Ajouter'], name: ['Name', 'Nom'], note: ['Note', 'Note'], date: ['Date', 'Date'],
    time: ['Time', 'Heure'], title: ['Title', 'Titre'], undo: ['Undo', 'Annuler'], open: ['Open', 'Ouvrir'],
    edit: ['Edit', 'Modifier'], today: ['Today', "Aujourd'hui"], deleted: ['Deleted', 'Supprimé'],
    optional: ['optional', 'optionnel'], amount: ['Amount', 'Montant'], category: ['Category', 'Catégorie'],
    color: ['Color', 'Couleur'], done: ['Done', 'Fait'], saved: ['Saved', 'Enregistré'], synced: ['Synced', 'Synchronisé'],
  });

  /* ---------- Store ---------- */
  const KEY = 'lumen-planner-v2';
  const UIKEY = 'lumen-planner-ui';
  const S = (App.S = {
    data: null,
    ui: { view: 'today', date: U.today() },
  });

  S.load = function () {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) S.data = JSON.parse(raw);
    } catch (e) { /* ignore */ }
    if (!S.data || S.data.v !== 2) S.data = App.seed();
    try {
      const ui = JSON.parse(localStorage.getItem(UIKEY) || '{}');
      if (ui.view && App.TABS.includes(ui.view)) S.ui.view = ui.view;
    } catch (e) { /* ignore */ }
    S.ui.date = U.today();
  };

  let saveTimer;
  S.save = function () {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(S.data));
        App.flashSaved && App.flashSaved();
      } catch (e) {
        App.toast && App.toast('⚠️ Storage full');
      }
    }, 200);
  };
  S.saveUi = function () {
    try { localStorage.setItem(UIKEY, JSON.stringify({ view: S.ui.view })); } catch (e) { /* ignore */ }
  };
  S.reset = function () {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    S.data = App.seed();
    S.save();
  };

  /* checks: one map per date, ids are unique across all checkable things */
  S.isChecked = (date, id) => !!(S.data.checks[date] && S.data.checks[date][id]);
  S.toggleCheck = (date, id, val) => {
    const c = (S.data.checks[date] = S.data.checks[date] || {});
    const next = val === undefined ? !c[id] : val;
    if (next) c[id] = 1; else delete c[id];
    return next;
  };

  /* ---------- History: global undo / redo ----------
     Every App.commit() records the state before the change. */
  const hist = (App.hist = { undo: [], redo: [], last: null, MAX: 40 });
  App.snapshot = () => { hist.last = JSON.stringify(S.data); };

  /* Commit = record history + save + re-render current view */
  App.commit = function () {
    const now = JSON.stringify(S.data);
    if (hist.last !== null && now !== hist.last) {
      hist.undo.push(hist.last);
      if (hist.undo.length > hist.MAX) hist.undo.shift();
      hist.redo = [];
    }
    hist.last = now;
    S.save();
    App.render(false);
    App.updateHistoryButtons && App.updateHistoryButtons();
  };
  function restore(from, to) {
    if (!from.length) return false;
    to.push(JSON.stringify(S.data));
    S.data = JSON.parse(from.pop());
    hist.last = JSON.stringify(S.data);
    S.save();
    App.renderShell(); App.render(false);
    App.updateHistoryButtons && App.updateHistoryButtons();
    return true;
  }
  App.undo = function (silent) {
    const ok = restore(hist.undo, hist.redo);
    if (!silent) App.toast(ok ? App.t('undone') : App.t('nothingUndo'), { icon: 'undo' });
    return ok;
  };
  App.redo = function () {
    const ok = restore(hist.redo, hist.undo);
    App.toast(ok ? App.t('redone') : App.t('nothingRedo'), { icon: 'redo' });
    return ok;
  };
  App.addStrings({
    undone: ['Action undone', 'Action annulée'], redone: ['Action redone', 'Action rétablie'],
    nothingUndo: ['Nothing to undo', 'Rien à annuler'], nothingRedo: ['Nothing to redo', 'Rien à rétablir'],
    undoAction: ['Undo (Ctrl Z)', 'Annuler (Ctrl Z)'], redoAction: ['Redo (Ctrl Y)', 'Rétablir (Ctrl Y)'],
  });

  /* ---------- Day statistics (used everywhere) ---------- */
  App.careSteps = function (dw) {
    const c = S.data.care, r = c.routines[dw] || {};
    return c.sections.flatMap((s) => r[s.id] || []);
  };
  App.dayParts = function (date) {
    const d = S.data, dw = U.dow(date);
    const sch = d.schedule[dw] || [];
    return { schedule: sch, skin: App.careSteps(dw), trackers: d.trackers, habits: d.habits };
  };
  App.dayStats = function (date) {
    const parts = App.dayParts(date);
    const out = { parts: {}, done: 0, total: 0, pct: 0 };
    for (const k in parts) {
      const arr = parts[k];
      const dn = arr.filter((x) => S.isChecked(date, x.id)).length;
      out.parts[k] = [dn, arr.length];
      out.done += dn; out.total += arr.length;
    }
    out.pct = out.total ? Math.round((out.done / out.total) * 100) : 0;
    return out;
  };
  App.habitStreak = function (hid, from) {
    let n = 0, k = from || U.today();
    if (!S.isChecked(k, hid)) k = U.add(k, -1); // today not done yet doesn't break streak
    while (S.isChecked(k, hid) && n < 999) { n++; k = U.add(k, -1); }
    return n;
  };
})();
