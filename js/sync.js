/* Lumen — calendar sync: .ics import (file / link / paste), Google Calendar (OAuth), .ics export */
(function () {
  const { U, S, t } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    syncCal: ['Sync calendars', 'Synchroniser un agenda'], syncNow: ['Sync now', 'Synchroniser'], sources: ['Connected calendars', 'Agendas connectés'],
    noSources: ['No calendar connected yet.', 'Aucun agenda connecté pour l’instant.'],
    icsFile: ['Import a .ics file', 'Importer un fichier .ics'], icsFileHint: ['Google, Outlook, Apple Calendar… all can export a .ics file.', 'Google, Outlook, Apple Agenda… tous savent exporter un fichier .ics.'],
    icsLink: ['Subscribe with a calendar link', 'S’abonner avec un lien d’agenda'], icsLinkPh: ['https://…/basic.ics', 'https://…/basic.ics'],
    icsLinkHint: ['Google: Settings → your calendar → “Secret address in iCal format”. Outlook: Settings → Calendar → Shared calendars → Publish → ICS link.', 'Google : Paramètres → ton agenda → « Adresse secrète au format iCal ». Outlook : Paramètres → Calendrier → Calendriers partagés → Publier → lien ICS.'],
    google: ['Google Calendar (direct connection)', 'Google Agenda (connexion directe)'], googleConnect: ['Connect Google', 'Connecter Google'],
    googleHint: ['Needs a free Google “OAuth client ID” for your site address (Google Cloud → APIs → Credentials). Paste it once here.', 'Demande un « ID client OAuth » Google gratuit pour l’adresse de ton site (Google Cloud → API → Identifiants). Colle-le une fois ici.'],
    clientId: ['OAuth client ID', 'ID client OAuth'], exportIcs: ['Export Lumen events (.ics)', 'Exporter les événements Lumen (.ics)'],
    exportHint: ['Then import this file into Google, Outlook or Apple Calendar.', 'Importe ensuite ce fichier dans Google, Outlook ou Apple Agenda.'],
    imported: ['{n} events imported', '{n} événements importés'], updatedN: ['{a} new · {b} updated', '{a} nouveaux · {b} mis à jour'],
    corsFail: ['This calendar refuses direct access from a website. Download its .ics file and import it instead, or connect Google directly.', 'Cet agenda refuse l’accès direct depuis un site. Télécharge son fichier .ics et importe-le, ou connecte Google directement.'],
    parseFail: ['No events found in this file.', 'Aucun événement trouvé dans ce fichier.'],
    remove: ['Remove', 'Retirer'], removeSource: ['Remove this calendar and its imported events?', 'Retirer cet agenda et ses événements importés ?'],
    whenRemind: ['When should we remind you?', 'Quand veux-tu qu’on te rappelle ?'],
    whenRemindText: ['{n} upcoming events were added. Choose your reminders — you can change them per event later.', '{n} événements à venir ont été ajoutés. Choisis tes rappels : tu pourras les changer événement par événement.'],
    applyAll: ['Apply to all', 'Appliquer à tous'], lastSync: ['Last sync {t}', 'Dernière synchro {t}'], pasteIcs: ['…or paste .ics content', '…ou colle le contenu .ics'],
    googleFail: ['Google connection failed: {e}', 'Connexion Google impossible : {e}'], linkAdded: ['Calendar linked', 'Agenda lié'], comingEvents: ['Next events', 'Prochains événements'],
  });

  const C = () => (S.data.calSync = Object.assign({ sources: [], googleClientId: '' }, S.data.calSync || {}));

  /* ---------- ICS parsing (with simple recurrence expansion) ---------- */
  function unfold(txt) { return txt.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, ''); }
  function unesc(v) { return v.replace(/\\n/gi, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\').trim(); }
  function parseDT(val, params) {
    // DATE: 20261210 · DATE-TIME: 20261210T093000(Z)
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(val.trim());
    if (!m) return null;
    if (!m[4] || /VALUE=DATE(?!-)/.test(params)) return { date: `${m[1]}-${m[2]}-${m[3]}`, time: '' };
    let d;
    if (m[7]) d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
    else d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]); // floating or TZID → treated as local time
    return { date: U.key(d), time: U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()) };
  }
  App.parseICS = function (txt) {
    const lines = unfold(txt).split('\n');
    const out = [];
    let cur = null;
    lines.forEach((ln) => {
      if (ln === 'BEGIN:VEVENT') { cur = {}; return; }
      if (ln === 'END:VEVENT') { if (cur && cur.start && cur.title !== undefined) out.push(cur); cur = null; return; }
      if (!cur) return;
      const i = ln.indexOf(':'); if (i < 0) return;
      const head = ln.slice(0, i), val = ln.slice(i + 1);
      const [name, ...ps] = head.split(';'); const params = ps.join(';');
      if (name === 'SUMMARY') cur.title = unesc(val);
      else if (name === 'DTSTART') cur.start = parseDT(val, params);
      else if (name === 'UID') cur.uid = val.trim();
      else if (name === 'LOCATION') cur.loc = unesc(val);
      else if (name === 'RRULE') cur.rrule = val.trim();
      else if (name === 'STATUS') cur.status = val.trim();
      else if (name === 'EXDATE') (cur.ex = cur.ex || []).push(...val.split(',').map((x) => (parseDT(x, params) || {}).date));
      else if (name === 'RECURRENCE-ID') cur.recId = (parseDT(val, params) || {}).date;
    });
    // expand recurring events within [-30 days, +180 days]
    const from = U.add(U.today(), -30), to = U.add(U.today(), 180);
    const res = [];
    out.forEach((ev) => {
      if (ev.status === 'CANCELLED') return;
      const base = { title: ev.title || '(sans titre)', time: ev.start.time, loc: ev.loc || '', uid: ev.uid || U.uid() };
      if (!ev.rrule) { if (ev.start.date >= from && ev.start.date <= to) res.push({ ...base, date: ev.start.date, key: base.uid + '|' + ev.start.date }); return; }
      const R = Object.fromEntries(ev.rrule.split(';').map((p) => p.split('=')));
      const freq = R.FREQ, step = +(R.INTERVAL || 1), count = R.COUNT ? +R.COUNT : Infinity;
      const until = R.UNTIL ? (parseDT(R.UNTIL, '') || {}).date : null;
      const byday = R.BYDAY ? R.BYDAY.split(',').map((d) => ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'].indexOf(d.slice(-2))) : null;
      let n = 0, d = ev.start.date, guard = 0;
      const push = (k) => { n++; if (k >= from && k <= to && !(ev.ex || []).includes(k)) res.push({ ...base, date: k, key: base.uid + '|' + k }); };
      while (n < count && guard++ < 1500) {
        if (until && d > until) break;
        if (d > to) break;
        if (freq === 'WEEKLY' && byday) {
          const ws = U.weekStart(d);
          for (const bd of byday.sort()) { const k = U.add(ws, bd); if (k >= ev.start.date && (!until || k <= until) && n < count) push(k); }
          d = U.add(ws, 7 * step);
        } else {
          push(d);
          if (freq === 'DAILY') d = U.add(d, step);
          else if (freq === 'WEEKLY') d = U.add(d, 7 * step);
          else if (freq === 'MONTHLY') d = U.addMonth(d.slice(0, 7), step) + d.slice(7);
          else if (freq === 'YEARLY') d = (+d.slice(0, 4) + step) + d.slice(4);
          else break;
        }
      }
    });
    // single overridden occurrences (RECURRENCE-ID) replace the generated one
    out.filter((e) => e.recId).forEach((e) => {
      const i = res.findIndex((r) => r.key === (e.uid + '|' + e.recId));
      if (i >= 0) res.splice(i, 1);
    });
    return res;
  };

  /* merge incoming events for one source; returns {added, updated, upcoming[]} */
  function merge(srcId, srcName, list) {
    const evs = S.data.events, now = Date.now();
    const byKey = new Map(evs.filter((e) => e.srcId === srcId).map((e) => [e.extKey, e]));
    let added = 0, updated = 0; const fresh = [];
    const seen = new Set();
    list.forEach((x) => {
      seen.add(x.key);
      const ex = byKey.get(x.key);
      if (ex) {
        if (ex.title !== x.title || ex.time !== x.time || ex.date !== x.date || (ex.loc || '') !== x.loc) { Object.assign(ex, { title: x.title, time: x.time, date: x.date, loc: x.loc, ts: now }); updated++; }
      } else {
        const e = { id: U.uid(), title: x.title, date: x.date, time: x.time, loc: x.loc, color: 'blue', srcId, src: srcName, extKey: x.key, remind: App.remindCfg().defaults.slice(), ts: now };
        evs.push(e); added++; if (x.date >= U.today()) fresh.push(e);
      }
    });
    // events deleted upstream disappear (only future ones, keep history)
    for (let i = evs.length - 1; i >= 0; i--) { const e = evs[i]; if (e.srcId === srcId && !seen.has(e.extKey) && e.date >= U.today()) evs.splice(i, 1); }
    return { added, updated, fresh };
  }

  function afterImport(res, silentIfNone) {
    App.commit();
    if (!res.added && !res.updated) { if (!silentIfNone) App.toast(t('updatedN', { a: 0, b: 0 }), { icon: 'sync' }); return; }
    App.toast(t('updatedN', { a: res.added, b: res.updated }), { icon: 'sync', undo: true });
    if (res.fresh.length) askReminders(res.fresh);
  }

  /* after a sync, ask when to be reminded (pre-filled with the defaults) */
  function askReminders(list) {
    const next = [...list].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    App.form({
      title: t('whenRemind'),
      introHtml: `<p class="muted small" style="margin:-2px 0 10px">${t('whenRemindText', { n: list.length })}</p>
        <span class="f-label">${t('comingEvents')}</span><ul class="list compact sync-prev">${next.slice(0, 5).map((e) => `<li class="row"><i class="ev-dot c-blue"></i><div class="row-main"><div class="row-title">${E(e.title)}</div><div class="row-note">${U.dayName(e.date, 'short')} ${U.short(e.date)}${e.time ? ' · ' + U.time(e.time) : ''}</div></div></li>`).join('')}${next.length > 5 ? `<li class="muted small">+${next.length - 5}</li>` : ''}</ul>`,
      fields: [
        { name: 'remind', label: I('bell', 13) + ' ' + t('remindMe'), type: 'multi', value: App.remindCfg().defaults, options: App.remindOptions() },
        { name: 'remindAt', label: t('customTime'), type: 'time', value: '' },
      ],
      submit: t('applyAll'),
      onSubmit(v) { const now = Date.now(); list.forEach((e) => { e.remind = v.remind; e.remindAt = v.remindAt; e.ts = now; }); App.commit(); },
    });
  }

  /* ---------- sources ---------- */
  async function fetchIcs(url) {
    const u = url.trim().replace(/^webcal:\/\//i, 'https://');
    const r = await fetch(u, { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.text();
  }
  async function syncSource(src, quiet) {
    if (src.type === 'url') {
      const txt = await fetchIcs(src.url);
      const res = merge(src.id, src.name, App.parseICS(txt));
      src.last = Date.now(); return res;
    }
    if (src.type === 'google') {
      const list = await googleEvents(quiet);
      const res = merge(src.id, src.name, list);
      src.last = Date.now(); return res;
    }
    return { added: 0, updated: 0, fresh: [] };
  }
  App.syncAll = async function (quiet) {
    const srcs = C().sources.filter((s) => s.type !== 'file');
    const tot = { added: 0, updated: 0, fresh: [] };
    for (const s of srcs) {
      if (quiet && s.type === 'google' && !gToken) continue;
      try { const r = await syncSource(s, quiet); tot.added += r.added; tot.updated += r.updated; tot.fresh.push(...r.fresh); }
      catch (e) { if (!quiet) App.toast(s.type === 'url' ? t('corsFail') : t('googleFail', { e: e.message || e }), { icon: 'x' }); }
    }
    if (srcs.length) afterImport(tot, quiet);
  };

  /* ---------- Google Calendar (Google Identity Services token flow) ---------- */
  let gToken = null, gExp = 0;
  function loadGis() {
    return new Promise((res, rej) => {
      if (window.google && google.accounts && google.accounts.oauth2) return res();
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = () => rej(new Error('script'));
      document.head.appendChild(s);
    });
  }
  async function googleToken(quiet) {
    if (gToken && Date.now() < gExp) return gToken;
    const id = C().googleClientId; if (!id) throw new Error('client ID');
    await loadGis();
    return new Promise((res, rej) => {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: id, scope: 'https://www.googleapis.com/auth/calendar.readonly', prompt: quiet ? '' : undefined,
        callback: (r) => { if (r.error) return rej(new Error(r.error)); gToken = r.access_token; gExp = Date.now() + (r.expires_in - 60) * 1000; res(gToken); },
        error_callback: (e) => rej(new Error(e.type || 'popup')),
      });
      client.requestAccessToken();
    });
  }
  async function googleEvents(quiet) {
    const tok = await googleToken(quiet);
    const min = U.parse(U.add(U.today(), -30)).toISOString(), max = U.parse(U.add(U.today(), 180)).toISOString();
    let url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=2500&timeMin=${encodeURIComponent(min)}&timeMax=${encodeURIComponent(max)}`;
    const r = await fetch(url, { headers: { Authorization: 'Bearer ' + tok } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    return (j.items || []).filter((e) => e.status !== 'cancelled').map((e) => {
      let date, time = '';
      if (e.start.dateTime) { const d = new Date(e.start.dateTime); date = U.key(d); time = U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()); }
      else date = e.start.date;
      return { title: e.summary || '(sans titre)', date, time, loc: e.location || '', key: e.id };
    });
  }

  /* ---------- export ---------- */
  App.exportIcs = function () {
    const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lumen//Planner//FR', 'CALSCALE:GREGORIAN'];
    S.data.events.filter((e) => !e.srcId).forEach((e) => {
      const d = e.date.replace(/-/g, '');
      L.push('BEGIN:VEVENT', 'UID:' + e.id + '@lumen', 'DTSTAMP:' + stamp, 'SUMMARY:' + esc(e.title));
      if (e.time) {
        const [hh, mm] = e.time.split(':'); const endH = U.pad(Math.min(23, +hh + 1));
        L.push('DTSTART:' + d + 'T' + hh + mm + '00', 'DTEND:' + d + 'T' + endH + mm + '00');
      } else L.push('DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + U.add(e.date, 1).replace(/-/g, ''));
      if (e.loc) L.push('LOCATION:' + esc(e.loc));
      (e.remind || []).forEach((r) => { const min = { '2h': 120, '1h': 60, '30m': 30, '15m': 15, at: 0 }[r]; if (min !== undefined && e.time) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.title), 'TRIGGER:-PT' + min + 'M', 'END:VALARM'); });
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    App.download('lumen-agenda.ics', L.join('\r\n'), 'text/calendar');
  };

  /* ---------- UI ---------- */
  App.syncPanel = function () {
    const c = C();
    const ago = (ts) => (ts ? new Intl.DateTimeFormat(U.locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(ts)) : '—');
    App.modal(`<div class="modal-h"><h3>${I('sync', 18)} ${t('syncCal')}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
      <span class="f-label">${t('sources')}</span>
      ${c.sources.length ? `<ul class="list compact src-list">${c.sources.map((s) => `<li class="row"><span class="bn-ic">${I(s.type === 'google' ? 'globe' : s.type === 'url' ? 'link' : 'upload', 15)}</span><div class="row-main"><div class="row-title">${E(s.name)}</div><div class="row-note">${t('lastSync', { t: ago(s.last) })} · ${S.data.events.filter((e) => e.srcId === s.id).length} ${t('eventsCount').toLowerCase()}</div></div><button class="icon-btn danger" data-rm="${s.id}" aria-label="${t('remove')}">${I('trash', 14)}</button></li>`).join('')}</ul>
        ${c.sources.some((s) => s.type !== 'file') ? `<button class="btn primary wide" data-x="now">${I('sync', 15)} ${t('syncNow')}</button>` : ''}` : `<p class="empty">${t('noSources')}</p>`}
      <div class="sync-opt"><b>${I('upload', 15)} ${t('icsFile')}</b><p class="muted small">${t('icsFileHint')}</p>
        <button class="btn ghost" data-x="file">${I('upload', 15)} ${t('icsFile')}</button>
        <details><summary class="muted small">${t('pasteIcs')}</summary><textarea rows="3" data-x="paste" placeholder="BEGIN:VCALENDAR…"></textarea><button class="chip sm" data-x="pasteGo">${t('add')}</button></details></div>
      <div class="sync-opt"><b>${I('link', 15)} ${t('icsLink')}</b><p class="muted small">${t('icsLinkHint')}</p>
        <form class="add-row" data-x="link"><input name="u" placeholder="${t('icsLinkPh')}" autocomplete="off" inputmode="url"><button class="btn primary">${t('add')}</button></form></div>
      <div class="sync-opt"><b>${I('globe', 15)} ${t('google')}</b><p class="muted small">${t('googleHint')}</p>
        <form class="add-row" data-x="google"><input name="id" placeholder="${t('clientId')} (…apps.googleusercontent.com)" value="${E(c.googleClientId)}" autocomplete="off"><button class="btn primary">${t('googleConnect')}</button></form></div>
      <div class="sync-opt"><b>${I('download', 15)} ${t('exportIcs')}</b><p class="muted small">${t('exportHint')}</p><button class="btn ghost" data-x="export">${I('download', 15)} ${t('exportIcs')}</button></div>`, {
      cls: 'sync',
      onMount(m, close) {
        const q = (s) => m.querySelector(s);
        const reopen = () => { close(); };
        const now = q('[data-x=now]'); if (now) now.onclick = () => { reopen(); App.syncAll(false); };
        m.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = async () => {
          if (!(await App.confirm(t('removeSource')))) return;
          const id = b.dataset.rm; c.sources = c.sources.filter((s) => s.id !== id);
          S.data.events = S.data.events.filter((e) => e.srcId !== id);
          App.commit(); App.toast(t('deleted'), { undo: true }); close();
        }));
        const importText = (txt, name) => {
          const list = App.parseICS(txt);
          if (!list.length) { App.toast(t('parseFail'), { icon: 'x' }); return; }
          const src = { id: U.uid(), type: 'file', name, last: Date.now() };
          c.sources.push(src);
          reopen(); afterImport(merge(src.id, name, list));
        };
        q('[data-x=file]').onclick = () => {
          const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.ics,text/calendar';
          inp.onchange = () => { const f = inp.files[0]; if (f) f.text().then((txt) => importText(txt, f.name.replace(/\.ics$/i, ''))); };
          inp.click();
        };
        q('[data-x=pasteGo]').onclick = () => { const v = q('[data-x=paste]').value; if (v.trim()) importText(v, 'Agenda importé'); };
        q('[data-x=link]').onsubmit = async (e) => {
          e.preventDefault();
          const url = e.target.u.value.trim(); if (!/^(https?|webcal):\/\//i.test(url)) { e.target.u.classList.add('shake'); return; }
          const name = (/google/.test(url) ? 'Google Agenda' : /outlook|office|live/.test(url) ? 'Outlook' : /icloud/.test(url) ? 'iCloud' : 'Agenda');
          const src = { id: U.uid(), type: 'url', url, name, last: 0 };
          try {
            const res = await syncSource(src);
            c.sources.push(src); reopen(); App.toast(t('linkAdded'), { icon: 'link' }); afterImport(res);
          } catch (err) { App.toast(t('corsFail'), { icon: 'x' }); }
        };
        q('[data-x=google]').onsubmit = async (e) => {
          e.preventDefault();
          const id = e.target.id.value.trim(); if (!id) { e.target.id.classList.add('shake'); return; }
          c.googleClientId = id; S.save();
          let src = c.sources.find((s) => s.type === 'google');
          try {
            const fresh = !src; if (!src) src = { id: U.uid(), type: 'google', name: 'Google Agenda', last: 0 };
            const res = await syncSource(src);
            if (fresh) c.sources.push(src);
            reopen(); afterImport(res);
          } catch (err) { App.toast(t('googleFail', { e: err.message || err }), { icon: 'x' }); }
        };
        q('[data-x=export]').onclick = () => { close(); setTimeout(App.exportIcs, 250); };
      },
    });
  };
  App.act.syncCal = () => App.syncPanel();

  /* re-sync linked calendars quietly at most once an hour */
  App.autoSync = function () {
    const c = C();
    const stale = c.sources.some((s) => s.type === 'url' && Date.now() - (s.last || 0) > 3600e3);
    if (stale) App.syncAll(true);
  };
})();
