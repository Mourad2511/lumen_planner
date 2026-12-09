/* Lumen — notifications: reminders for events & tasks, banner + bell, notification center, sound settings */
(function () {
  const { U, S, t } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    notifications: ['Notifications', 'Notifications'], noNotif: ['No notifications yet. Reminders for your events and tasks will show up here.', 'Aucune notification. Les rappels de tes événements et tâches apparaîtront ici.'],
    markRead: ['Mark all read', 'Tout marquer comme lu'], clearAll: ['Clear', 'Effacer'],
    remindMe: ['Remind me', 'Me rappeler'], r_eve: ['The day before', 'La veille'], r_morning: ['Morning of', 'Le matin même'],
    r_2h: ['2 h before', '2 h avant'], r_1h: ['1 h before', '1 h avant'], r_30m: ['30 min before', '30 min avant'], r_15m: ['15 min before', '15 min avant'], r_at: ['At the time', 'À l’heure'],
    customTime: ['Also remind me at (optional)', 'Me rappeler aussi à (optionnel)'],
    soundsAndAlerts: ['Sounds & reminders', 'Sons et rappels'], eveTime: ['“Day before” reminder time', 'Heure du rappel « la veille »'],
    morningTime: ['“Morning of” time', 'Heure du rappel « le matin même »'], defaultRemind: ['Default reminders for new events & tasks', 'Rappels par défaut des nouveaux événements et tâches'],
    sysNotif: ['Phone / computer notifications', 'Notifications du téléphone / de l’ordinateur'],
    sysNotifHint: ['Shows reminders outside the app while Lumen is open in the background.', 'Affiche les rappels hors de l’app quand Lumen est ouverte en arrière-plan.'],
    sysOn: ['Enable', 'Activer'], sysDenied: ['Blocked by the browser — allow notifications in its settings.', 'Bloquées par le navigateur : autorise les notifications dans ses réglages.'],
    sysActive: ['Enabled', 'Activées'], testNotif: ['Test a notification', 'Tester une notification'], testBody: ['This is what a reminder looks like 🔔', 'Voilà à quoi ressemble un rappel 🔔'],
    volume: ['Volume', 'Volume'], tomorrowAt: ['Tomorrow at {t}', 'Demain à {t}'], tomorrowAllDay: ['Tomorrow', 'Demain'], inMin: ['In {n} min', 'Dans {n} min'], inH: ['In {n} h', 'Dans {n} h'],
    nowLabel: ['Now', 'Maintenant'], todayAt: ['Today at {t}', 'Aujourd’hui à {t}'], eventReminder: ['Event', 'Rendez-vous'], taskReminder: ['Task', 'Tâche'],
    missed: ['while you were away', 'pendant ton absence'], ago_now: ['just now', 'à l’instant'], ago_m: ['{n} min ago', 'il y a {n} min'], ago_h: ['{n} h ago', 'il y a {n} h'], ago_d: ['{n} d ago', 'il y a {n} j'],
    keepOpen: ['Reminders ring while Lumen is open (or installed and running in the background). Without a server, a fully closed app can’t ring: missed reminders appear here when you come back.', 'Les rappels sonnent quand Lumen est ouverte (ou installée et en arrière-plan). Sans serveur, une app complètement fermée ne peut pas sonner : les rappels manqués s’affichent ici à ton retour.'],
    soundOnOff: ['Sound', 'Son'], none: ['None', 'Aucun'],
  });

  /* notifications + "already sent" marks live outside the undo history (own storage key) */
  const NKEY = 'lumen-notif';
  const NS = (App.NS = (() => { try { return Object.assign({ list: [], sent: {} }, JSON.parse(localStorage.getItem(NKEY) || '{}')); } catch (e) { return { list: [], sent: {} }; } })());
  NS.save = () => { try { localStorage.setItem(NKEY, JSON.stringify({ list: NS.list, sent: NS.sent })); } catch (e) { /* full */ } };

  const RULES = ['eve', 'morning', '2h', '1h', '30m', '15m', 'at'];
  App.REMIND_RULES = RULES;
  const cfg = () => {
    const p = S.data.profile;
    return (p.remind = Object.assign({ eve: '20:00', morning: '08:00', defaults: ['eve', '1h'], sys: false }, p.remind || {}));
  };
  App.remindCfg = cfg;
  App.remindOptions = () => RULES.map((r) => [r, t('r_' + r)]);

  /* when should each rule fire for an item {date, time}? returns ms timestamps */
  function fireTimes(it) {
    const c = cfg(), out = [];
    const rules = it.remind || [];
    const at = (date, hm) => { const d = U.parse(date); const [hh, mm] = (hm || '00:00').split(':').map(Number); d.setHours(hh, mm, 0, 0); return d.getTime(); };
    const start = it.time ? at(it.date, it.time) : null;
    rules.forEach((r) => {
      let ts = null;
      if (r === 'eve') ts = at(U.add(it.date, -1), c.eve);
      else if (r === 'morning') ts = at(it.date, c.morning);
      else if (start !== null) ts = start - ({ '2h': 120, '1h': 60, '30m': 30, '15m': 15, at: 0 }[r] || 0) * 60000;
      else if (r === 'at') ts = at(it.date, c.morning);
      if (ts !== null) out.push([r, ts]);
    });
    if (it.remindAt) out.push(['custom', at(it.date, it.remindAt)]);
    return out;
  }
  App.fireTimes = fireTimes;

  function items() {
    const d = S.data;
    const ev = d.events.map((e) => ({ kind: 'event', ref: e.id, title: e.title, date: e.date, time: e.time, remind: e.remind, remindAt: e.remindAt, ts: e.ts || 0, loc: e.loc }));
    const tk = d.tasks.filter((x) => !x.done).map((x) => ({ kind: 'task', ref: x.id, title: x.title, date: x.date, time: x.time, remind: x.remind, remindAt: x.remindAt, ts: x.ts || 0 }));
    return ev.concat(tk);
  }

  function whenText(it, now) {
    if (!it.time) return it.date === U.today() ? t('today') : it.date === U.add(U.today(), 1) ? t('tomorrowAllDay') : U.dayName(it.date) + ' ' + U.short(it.date);
    const start = U.parse(it.date); const [hh, mm] = it.time.split(':').map(Number); start.setHours(hh, mm, 0, 0);
    const diff = Math.round((start - now) / 60000);
    if (diff <= 0 && diff > -5) return t('nowLabel');
    if (diff > 0 && diff < 60) return t('inMin', { n: diff });
    if (it.date === U.today()) return t('todayAt', { t: U.time(it.time) });
    if (it.date === U.add(U.today(), 1)) return t('tomorrowAt', { t: U.time(it.time) });
    return U.dayName(it.date) + ' ' + U.short(it.date) + ' · ' + U.time(it.time);
  }

  /* ---------- scheduler ---------- */
  const LATE = 12 * 3600 * 1000; // missed reminders older than this are dropped silently
  App.checkReminders = function () {
    if (!S.data) return;
    const now = Date.now(), d = NS;
    const due = [];
    items().forEach((it) => {
      fireTimes(it).forEach(([r, ts]) => {
        const key = it.ref + '|' + r + '|' + ts;
        if (d.sent[key] || ts > now) return;
        // only remind for moments after the item was created/imported, and not too old
        if (ts < (it.ts || 0) || now - ts > LATE) { d.sent[key] = 1; return; }
        d.sent[key] = now;
        due.push({ it, late: now - ts > 3 * 60000 });
      });
    });
    // keep the sent map small
    const keys = Object.keys(d.sent);
    if (keys.length > 600) keys.slice(0, keys.length - 400).forEach((k) => delete d.sent[k]);
    if (!due.length) return;
    due.forEach(({ it, late }, i) => setTimeout(() => App.notify({
      title: it.title,
      body: (it.kind === 'event' ? t('eventReminder') : t('taskReminder')) + ' · ' + whenText(it, now) + (it.loc ? ' · ' + it.loc : '') + (late ? ' (' + t('missed') + ')' : ''),
      icon: it.kind === 'event' ? 'cal' : 'list', go: it.kind === 'event' ? 'calendar' : 'work', date: it.date,
    }), i * 1600));
    NS.save();
  };

  /* ---------- deliver a notification ---------- */
  App.notify = function ({ title, body = '', icon = 'bell', go, date, silent }) {
    const n = { id: U.uid(), title, body, icon, go, date, at: Date.now(), read: false };
    NS.list.unshift(n);
    if (NS.list.length > 60) NS.list.length = 60;
    NS.save();
    if (!silent) App.bell();
    banner(n);
    if (cfg().sys && 'Notification' in window && Notification.permission === 'granted' && document.hidden) {
      try { new Notification(title, { body, icon: 'icons/icon-192.png', tag: n.id }); } catch (e) { /* some browsers need a service worker */ navigator.serviceWorker && navigator.serviceWorker.ready.then((r) => r.showNotification(title, { body, icon: 'icons/icon-192.png' })).catch(() => {}); }
    }
    App.updateBell();
  };

  /* iOS-like banner dropping from the top */
  let stack = null;
  function banner(n) {
    if (!stack) { stack = document.createElement('div'); stack.className = 'banners'; document.body.appendChild(stack); }
    const el = document.createElement('button');
    el.className = 'banner glass';
    el.innerHTML = `<span class="bn-ic">${I(n.icon, 18)}</span><span class="bn-txt"><span class="bn-top"><b>Lumen</b><em>${t('ago_now')}</em></span><span class="bn-title">${E(n.title)}</span>${n.body ? `<span class="bn-body">${E(n.body)}</span>` : ''}</span>`;
    stack.prepend(el);
    requestAnimationFrame(() => el.classList.add('in'));
    const kill = () => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => el.remove(), 400); };
    const tm = setTimeout(kill, 6500);
    el.onclick = () => { clearTimeout(tm); kill(); n.read = true; NS.save(); App.updateBell(); if (n.go) { if (n.date) S.ui.date = n.date; App.go(n.go); } };
    // swipe up to dismiss
    let y0 = null;
    el.addEventListener('pointerdown', (e) => (y0 = e.clientY));
    el.addEventListener('pointermove', (e) => { if (y0 !== null && e.clientY - y0 < -20) { clearTimeout(tm); kill(); y0 = null; } });
  }

  const ago = (ts) => {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return t('ago_now'); if (m < 60) return t('ago_m', { n: m });
    const h = Math.round(m / 60); if (h < 24) return t('ago_h', { n: h });
    return t('ago_d', { n: Math.round(h / 24) });
  };

  App.updateBell = function () {
    const b = document.getElementById('btn-bell'); if (!b) return;
    const n = NS.list.filter((x) => !x.read).length;
    b.querySelector('.badge').textContent = n > 9 ? '9+' : n || '';
    b.classList.toggle('has', n > 0);
  };
  App.updateSoundButtons = function () {
    const b = document.getElementById('btn-music'); if (!b) return;
    b.classList.toggle('on', App.music.playing);
    b.setAttribute('aria-pressed', App.music.playing);
  };

  /* ---------- notification center ---------- */
  App.notifCenter = function () {
    const list = NS.list;
    const sp = S.data.profile.sound || {}, c = cfg();
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    App.modal(`<div class="modal-h"><h3>${t('notifications')}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
      <div class="nc-tabs">${App.h.seg([['list', t('notifications')], ['settings', t('soundsAndAlerts')]], S.ui.ncTab || 'list', 'ncTab')}</div>
      <div class="nc-body" data-pane="list" ${S.ui.ncTab === 'settings' ? 'hidden' : ''}>
        ${list.length ? `<div class="nc-actions"><button class="chip sm" data-x="read">${I('check', 13, 2.2)} ${t('markRead')}</button><button class="chip sm" data-x="clear">${I('trash', 13)} ${t('clearAll')}</button></div>
        <ul class="nc-list">${list.map((n) => `<li class="nc-item ${n.read ? '' : 'unread'}" data-n="${n.id}"><span class="bn-ic">${I(n.icon || 'bell', 16)}</span><div><div class="nc-t">${E(n.title)}</div>${n.body ? `<div class="nc-b">${E(n.body)}</div>` : ''}<div class="nc-a">${ago(n.at)}</div></div></li>`).join('')}</ul>` : `<div class="big-empty">${I('bell', 32, 1.4)}<p>${t('noNotif')}</p></div>`}
      </div>
      <div class="nc-body" data-pane="settings" ${S.ui.ncTab === 'settings' ? '' : 'hidden'}>
        <div class="set-row"><span>${I('music', 16)} ${t('music')}</span><button class="switch ${App.music.playing ? 'on' : ''}" data-x="music" role="switch" aria-checked="${App.music.playing}"><i></i></button></div>
        <div class="set-row sub"><span class="muted small">${t('volume')}</span><input type="range" min="0.05" max="1" step="0.05" value="${sp.musicVol ?? 0.4}" data-x="vol"></div>
        <div class="set-row"><span>${I('bell', 16)} ${t('notifSound')}</span><button class="switch ${sp.notif !== false ? 'on' : ''}" data-x="nsound" role="switch" aria-checked="${sp.notif !== false}"><i></i></button></div>
        <div class="set-row"><span>${I('phone', 16)} ${t('sysNotif')}</span>${perm === 'granted' && c.sys ? `<button class="switch on" data-x="sys" role="switch" aria-checked="true"><i></i></button>` : perm === 'denied' ? `<span class="muted small">${t('sysDenied')}</span>` : perm === 'unsupported' ? '<span class="muted small">—</span>' : `<button class="chip sm" data-x="sys">${t('sysOn')}</button>`}</div>
        <p class="muted small">${t('sysNotifHint')}</p>
        <span class="f-label mt">${t('defaultRemind')}</span>
        <div class="chips multi" data-x="defaults">${App.remindOptions().map(([v, l]) => `<button type="button" class="chip-opt ${c.defaults.includes(v) ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="set-grid"><label class="field half"><span class="f-label">${t('eveTime')}</span><input type="time" value="${c.eve}" data-x="eve"></label>
        <label class="field half"><span class="f-label">${t('morningTime')}</span><input type="time" value="${c.morning}" data-x="morning"></label></div>
        <button class="btn ghost" data-x="test">${I('bell', 15)} ${t('testNotif')}</button>
        <p class="muted small mt">${t('keepOpen')}</p>
      </div>`, {
      cls: 'nc',
      onMount(m, close) {
        const q = (s) => m.querySelector(s);
        m.querySelector('.nc-tabs').addEventListener('click', (e) => {
          const b = e.target.closest('[data-v]'); if (!b) return;
          S.ui.ncTab = b.dataset.v;
          m.querySelectorAll('.nc-tabs button').forEach((x) => x.classList.toggle('on', x === b));
          m.querySelectorAll('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== S.ui.ncTab));
        });
        const r = q('[data-x=read]'); if (r) r.onclick = () => { list.forEach((n) => (n.read = true)); NS.save(); App.updateBell(); m.querySelectorAll('.unread').forEach((x) => x.classList.remove('unread')); };
        const cl = q('[data-x=clear]'); if (cl) cl.onclick = () => { NS.list = []; NS.save(); App.updateBell(); close(); setTimeout(App.notifCenter, 260); };
        m.querySelectorAll('[data-n]').forEach((li) => (li.onclick = () => {
          const n = list.find((x) => x.id === li.dataset.n); n.read = true; NS.save(); App.updateBell();
          if (n.go) { close(); if (n.date) S.ui.date = n.date; App.go(n.go); }
        }));
        q('[data-x=music]').onclick = (e) => { App.music.toggle(); e.currentTarget.classList.toggle('on', App.music.playing); };
        q('[data-x=vol]').oninput = (e) => App.music.setVolume(+e.target.value);
        q('[data-x=nsound]').onclick = (e) => { const s = S.data.profile.sound; s.notif = s.notif === false; S.save(); e.currentTarget.classList.toggle('on', s.notif); if (s.notif) App.bell(); };
        const sys = q('[data-x=sys]');
        if (sys) sys.onclick = async () => {
          if (cfg().sys && Notification.permission === 'granted') { cfg().sys = false; S.save(); close(); setTimeout(App.notifCenter, 260); return; }
          const p = await Notification.requestPermission();
          cfg().sys = p === 'granted'; S.save(); close(); setTimeout(App.notifCenter, 260);
        };
        q('[data-x=defaults]').onclick = (e) => {
          const b = e.target.closest('[data-v]'); if (!b) return;
          b.classList.toggle('on');
          cfg().defaults = [...q('[data-x=defaults]').querySelectorAll('.on')].map((x) => x.dataset.v); S.save();
        };
        q('[data-x=eve]').onchange = (e) => { cfg().eve = e.target.value || '20:00'; S.save(); };
        q('[data-x=morning]').onchange = (e) => { cfg().morning = e.target.value || '08:00'; S.save(); };
        q('[data-x=test]').onclick = () => { close(); setTimeout(() => App.notify({ title: 'Lumen', body: t('testBody'), icon: 'bell' }), 300); };
      },
    });
  };
  App.act.ncTab = () => {};
  App.act.bell = () => App.notifCenter();
  App.act.music = () => App.music.toggle();

  setInterval(() => App.checkReminders(), 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) App.checkReminders(); });
})();
