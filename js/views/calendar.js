/* Lumen — Calendar: month grid, events, mood + completion per day, monthly highlights */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    thisMonth: ['This month', 'Ce mois-ci'], highlights: ['This month’s highlights', 'Les temps forts du mois'],
    avgCompletion: ['Average completion', 'Complétion moyenne'], perfectDays: ['Perfect days', 'Journées parfaites'],
    bestStreak: ['Best habit streak', 'Meilleure série'], eventsCount: ['Events', 'Événements'], moodMix: ['Mood mix', 'Humeurs du mois'],
    newEvent: ['New event', 'Nouvel événement'], place: ['Place', 'Lieu'], editEvent: ['Edit event', 'Modifier l’événement'], openDay: ['Open this day', 'Ouvrir cette journée'],
    noEvents: ['No events this day.', 'Aucun événement ce jour-là.'], days: ['days', 'jours'], trackedDays: ['{n} days tracked', '{n} jours suivis'],
    legendDone: ['Ring = day completion · dot = mood', 'Anneau = complétion · point = humeur'],
    c_blue: ['Blue', 'Bleu'], c_pink: ['Pink', 'Rose'], c_orange: ['Orange', 'Orange'], c_green: ['Green', 'Vert'], c_purple: ['Purple', 'Violet'],
  });

  const COLORS = ['blue', 'pink', 'orange', 'green', 'purple'];
  const MOODC = ['#9a8f86', '#9db7ec', '#e2cf8e', '#93c18b', '#f2a65e'];
  App.MOODC = MOODC;

  function grid(m) {
    const first = m + '-01', start = U.weekStart(first), T = U.today();
    const cells = [];
    for (let i = 0; i < 42; i++) cells.push(U.add(start, i));
    const rows = U.month(cells[35]) !== m ? 5 : 6;
    return `<div class="cal-head">${U.dowNames('short').map((d) => `<span>${d}</span>`).join('')}</div>
    <div class="cal-grid">${cells.slice(0, rows * 7).map((k, i) => {
      const inM = U.month(k) === m;
      const ev = S.data.events.filter((e) => e.date === k).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
      const past = k <= T;
      const st = past ? App.dayStats(k) : null;
      const tracked = st && S.data.checks[k] && Object.keys(S.data.checks[k]).length;
      const mood = S.data.mood[k];
      return `<button class="cal-cell glass ${inM ? '' : 'out'} ${k === T ? 'is-today' : ''}" data-act="calDay" data-date="${k}" style="--d:${i}">
        <span class="cc-top"><span class="cc-num">${U.parse(k).getDate()}</span>${tracked ? h.ring(st.pct, 22, 2.2, '', st.pct >= 100 ? 'full' : '') : ''}</span>
        ${mood !== undefined ? `<i class="mood-dot" style="background:${MOODC[mood]}" title="${t('mood' + mood)}"></i>` : ''}
        <span class="cc-ev">${ev.slice(0, 2).map((e) => `<em class="evc c-${e.color} ${e.srcId ? 'ext' : ''}">${e.time ? U.time(e.time) + ' ' : ''}${E(e.title)}</em>`).join('')}${ev.length > 2 ? `<em class="more">+${ev.length - 2}</em>` : ''}</span>
      </button>`;
    }).join('')}</div>`;
  }

  function highlights(m) {
    const T = U.today();
    const n = U.daysInMonth(m);
    const days = Array.from({ length: n }, (_, i) => m + '-' + U.pad(i + 1)).filter((k) => k <= T && S.data.checks[k] && Object.keys(S.data.checks[k]).length);
    const stats = days.map((k) => App.dayStats(k).pct);
    const avg = stats.length ? Math.round(U.sum(stats) / stats.length) : 0;
    const perfect = stats.filter((p) => p >= 100).length;
    let best = 0, bestName = '';
    S.data.habits.forEach((hb) => {
      let run = 0, mx = 0;
      for (let i = 1; i <= n; i++) { const k = m + '-' + U.pad(i); if (S.isChecked(k, hb.id)) { run++; mx = Math.max(mx, run); } else run = 0; }
      if (mx > best) { best = mx; bestName = hb.name; }
    });
    const evs = S.data.events.filter((e) => U.month(e.date) === m).length;
    const moods = [0, 0, 0, 0, 0];
    Object.keys(S.data.mood).forEach((k) => { if (U.month(k) === m) moods[S.data.mood[k]]++; });
    const mt = U.sum(moods);
    return `<div class="card glass highlights" style="--i:3">
      ${h.cardHead(t('highlights'), `<span class="muted small">${t('trackedDays', { n: days.length })}</span>`)}
      <div class="hl-grid">
        <div class="hl">${h.ring(avg, 64, 5, `<span data-count="${avg}">${avg}</span>%`)}<span>${t('avgCompletion')}</span></div>
        <div class="hl"><b class="hl-big">${perfect}</b><span>${t('perfectDays')}</span></div>
        <div class="hl"><b class="hl-big">${I('flame', 22, 2)} ${best}</b><span>${t('bestStreak')}${bestName ? ' · ' + E(bestName) : ''}</span></div>
        <div class="hl"><b class="hl-big">${evs}</b><span>${t('eventsCount')}</span></div>
        <div class="hl wide"><div class="mood-bar">${mt ? moods.map((c, i) => c ? `<i style="flex:${c};background:${MOODC[i]}" title="${t('mood' + i)} · ${c}"></i>` : '').join('') : '<i style="flex:1;background:var(--line)"></i>'}</div>
          <span>${t('moodMix')}</span><div class="mood-leg">${[0, 1, 2, 3, 4].map((i) => `<span><i class="dot" style="background:${MOODC[i]}"></i>${t('mood' + i)}</span>`).join('')}</div></div>
      </div>
    </div>`;
  }

  App.views.calendar = {
    render() {
      const m = S.ui.calMonth || U.month(U.today());
      S.ui.calMonth = m;
      return `<div class="view-head" style="--i:0">
          <button class="icon-btn glass-lite" data-act="calShift" data-n="-1">${I('left', 16)}</button>
          <h2 class="vh-title">${U.monthLabel(m)}</h2>
          <button class="icon-btn glass-lite" data-act="calShift" data-n="1">${I('right', 16)}</button>
          ${m !== U.month(U.today()) ? `<button class="chip" data-act="calThis">${t('thisMonth')}</button>` : ''}
          <span class="sp"></span><span class="muted small hide-sm">${t('legendDone')}</span>
          <button class="chip" data-act="syncCal">${I('sync', 14)} <span class="hide-sm">${t('syncCal')}</span></button>
          ${h.plus('addEvent', `data-date="${U.today()}"`, t('newEvent'))}
        </div>
        <div class="card glass cal" style="--i:1">${grid(m)}</div>
        ${highlights(m)}`;
    },
  };

  function eventForm(ev, date) {
    App.form({
      title: ev ? t('editEvent') : t('newEvent'),
      fields: [
        { name: 'title', label: t('title'), value: ev ? ev.title : '', required: true },
        { name: 'date', label: t('date'), type: 'date', value: ev ? ev.date : date, half: true },
        { name: 'time', label: t('time') + ' (' + t('optional') + ')', type: 'time', value: ev ? ev.time : '', half: true },
        { name: 'loc', label: t('place') + ' (' + t('optional') + ')', value: ev ? ev.loc || '' : '' },
        { name: 'color', label: t('color'), type: 'chips', value: ev ? ev.color : 'blue', options: COLORS.map((c) => [c, t('c_' + c), `var(--ev-${c})`]) },
        { name: 'remind', label: I('bell', 13) + ' ' + t('remindMe'), type: 'multi', value: ev ? ev.remind || [] : App.remindCfg().defaults, options: App.remindOptions() },
        { name: 'remindAt', label: t('customTime'), type: 'time', value: ev ? ev.remindAt || '' : '' },
      ],
      onSubmit(v) {
        if (!v.date) v.date = date;
        if (ev) { const changed = ['date', 'time', 'remindAt'].some((k) => (ev[k] || '') !== (v[k] || '')) || String(ev.remind || []) !== String(v.remind); Object.assign(ev, v); if (changed) ev.ts = Date.now(); }
        else S.data.events.push({ id: U.uid(), ...v, ts: Date.now() });
        App.commit();
      },
      onDelete: ev ? () => {
        const L = S.data.events, i = L.indexOf(ev); L.splice(i, 1); App.commit();
        App.toast(t('deleted'), { undo: true });
      } : null,
    });
  }

  const A = App.act;
  A.calShift = (el) => { S.ui.calMonth = U.addMonth(S.ui.calMonth, +el.dataset.n); App.render(false); };
  A.calThis = () => { S.ui.calMonth = U.month(U.today()); App.render(false); };
  A.addEvent = (el) => eventForm(null, (el && el.dataset && el.dataset.date) || S.ui.date);
  A.editEvent = (el) => eventForm(S.data.events.find((e) => e.id === el.dataset.id));
  A.calDay = (el) => {
    const k = el.dataset.date;
    const ev = S.data.events.filter((e) => e.date === k).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const st = k <= U.today() ? App.dayStats(k) : null;
    App.modal(
      `<div class="modal-h"><h3>${U.dayName(k)} ${U.short(k)}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
      ${st ? `<div class="day-pop-stats">${h.ring(st.pct, 48, 4, st.pct + '%')}<span class="muted">${t('ofDone', { a: st.done, b: st.total })}</span></div>` : ''}
      ${ev.length ? `<ul class="list compact">${ev.map((e) => `<li class="row ev-row"><i class="ev-dot c-${e.color}"></i><div class="row-main"><div class="row-title">${E(e.title)}${e.src ? ` <span class="src-tag">${E(e.src)}</span>` : ''}</div>${e.time || e.loc ? `<div class="row-note">${e.time ? U.time(e.time) : ''}${e.loc ? ' · ' + E(e.loc) : ''}${(e.remind || []).length ? ' · 🔔' : ''}</div>` : ''}</div><button class="dots" data-ev="${e.id}">${I('dots', 18)}</button></li>`).join('')}</ul>` : h.empty(t('noEvents'))}
      <div class="modal-f"><button class="btn ghost" data-open>${I('arrow', 15)} ${t('openDay')}</button><span class="sp"></span><button class="btn primary" data-new>${I('plus', 15, 2.2)} ${t('newEvent')}</button></div>`,
      {
        cls: 'small',
        onMount(m, close) {
          m.querySelector('[data-new]').onclick = () => { close(); setTimeout(() => eventForm(null, k), 120); };
          m.querySelector('[data-open]').onclick = () => { close(); S.ui.date = k; App.go('today'); };
          m.querySelectorAll('[data-ev]').forEach((b) => (b.onclick = () => { close(); setTimeout(() => eventForm(S.data.events.find((e) => e.id === b.dataset.ev)), 120); }));
        },
      }
    );
  };
})();
