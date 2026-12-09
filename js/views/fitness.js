/* Lumen — Fitness: sessions per day, weekly goal ring, minutes chart, activity mix */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    f_yoga: ['Yoga', 'Yoga'], f_gym: ['Gym', 'Muscu'], f_run: ['Run', 'Course'], f_walk: ['Walk', 'Marche'], f_pilates: ['Pilates', 'Pilates'],
    f_bike: ['Bike', 'Vélo'], f_swim: ['Swim', 'Natation'], f_other: ['Other', 'Autre'],
    sessions: ['Sessions', 'Séances'], newSession: ['New session', 'Nouvelle séance'], editSession: ['Edit session', 'Modifier la séance'],
    minutes: ['Minutes', 'Minutes'], activity: ['Activity', 'Activité'], weeklyGoal: ['Weekly goal', 'Objectif hebdo'],
    minOf: ['{a} of {b} min', '{a} sur {b} min'], minutesWeek: ['Minutes this week', 'Minutes cette semaine'],
    activeDays: ['Active days', 'Jours actifs'], activityMix: ['Activity mix', 'Répartition'], noSessions: ['Rest day? Add a session with +.', 'Jour de repos ? Ajoute une séance avec +.'],
    quickAdd: ['Quick add', 'Ajout rapide'], sessionsOf: ['{day} sessions', 'Séances du {day}'], goalReached: ['Weekly goal reached! 💪', 'Objectif hebdo atteint ! 💪'],
    bestDay: ['Best day', 'Meilleur jour'], streakActive: ['Active streak', 'Série active'],
  });

  const TYPES = ['yoga', 'gym', 'run', 'walk', 'pilates', 'bike', 'swim', 'other'];
  const TCOL = { yoga: '#93c18b', gym: '#e9833f', run: '#eba3b0', walk: '#d9b13b', pilates: '#9db7ec', bike: '#3fa7a0', swim: '#4a76c9', other: '#9a948b' };
  const EMO = { yoga: '🧘', gym: '🏋️', run: '🏃', walk: '🚶', pilates: '🤸', bike: '🚴', swim: '🏊', other: '✨' };
  App.fitLabel = (ty) => t('f_' + ty);

  App.views.fitness = {
    render() {
      const date = S.ui.date, days = U.week(date), T = U.today();
      const W = S.data.workouts;
      const todays = W.filter((w) => w.date === date);
      const weekDone = W.filter((w) => days.includes(w.date) && w.done);
      const mins = U.sum(weekDone, (w) => w.minutes), goal = S.data.profile.fitGoal;
      const perDay = days.map((k) => U.sum(W.filter((w) => w.date === k && w.done), (w) => w.minutes));
      const max = Math.max(60, ...perDay);
      const active = perDay.filter((m) => m > 0).length;
      const mix = {}; weekDone.forEach((w) => (mix[w.type] = (mix[w.type] || 0) + w.minutes));
      let streak = 0; for (let k = T; ; k = U.add(k, -1)) { if (W.some((w) => w.date === k && w.done)) streak++; else if (k !== T) break; if (streak > 365) break; if (k < U.add(T, -400)) break; }
      const pct = Math.round((mins / goal) * 100);
      return `<div class="view-head" style="--i:0">
          <button class="icon-btn glass-lite" data-act="shiftDay" data-n="-7">${I('left', 16)}</button>
          <h2 class="vh-title">${U.range(days[0])}</h2>
          <button class="icon-btn glass-lite" data-act="shiftDay" data-n="7">${I('right', 16)}</button>
          ${!days.includes(T) ? `<button class="chip" data-act="goToday">${t('today')}</button>` : ''}
        </div>
        <div class="fit-top">
          <div class="card glass fit-goal ${pct >= 100 ? 'perfect' : ''}" style="--i:1">
            ${h.ring(pct, 132, 9, `<span class="fg-n" data-count="${mins}">${mins}</span><span class="fg-u">min</span>`, 'goal-ring')}
            <div><span class="eyebrow">${t('weeklyGoal')}</span><div class="big-num">${U.clamp(pct, 0, 999)}%</div><button class="muted small link" data-act="setFitGoal">${t('minOf', { a: mins, b: goal })} ${I('pencil', 12)}</button>
            <div class="fit-mini"><span><b>${active}</b>/7 ${t('activeDays')}</span><span>${I('flame', 14, 2)} <b>${streak}</b> ${t('streakActive')}</span></div></div>
          </div>
          <div class="card glass fit-chart" style="--i:2">
            ${h.cardHead(t('minutesWeek'))}
            <div class="bars">${days.map((k, i) => `<button class="bcol ${k === date ? 'sel' : ''}" data-act="pickDate" data-date="${k}"><span class="bval">${perDay[i] || ''}</span><i style="height:${(perDay[i] / max) * 100}%"></i><span class="blab">${U.dayName(k, 'narrow')}</span></button>`).join('')}</div>
          </div>
          <div class="card glass" style="--i:3">
            ${h.cardHead(t('activityMix'))}
            ${Object.keys(mix).length ? `<div class="mix-bar">${Object.entries(mix).map(([ty, m]) => `<i style="flex:${m};background:${TCOL[ty]}"></i>`).join('')}</div>
            <ul class="list compact">${Object.entries(mix).sort((a, b) => b[1] - a[1]).map(([ty, m]) => `<li class="row"><i class="dot lg" style="background:${TCOL[ty]}"></i><div class="row-main"><div class="row-title">${EMO[ty]} ${t('f_' + ty)}</div></div><b>${m} min</b></li>`).join('')}</ul>` : h.empty(t('noSessions'))}
          </div>
        </div>
        <div class="fit-bottom">
          <div class="card glass" style="--i:4">
            ${h.cardHead(t('sessionsOf', { day: U.dayIn(date) }), `<span class="count">${todays.filter((w) => w.done).length}/${todays.length}</span>${h.plus('newSession')}`)}
            ${todays.length ? `<ul class="list">${todays.map((w) => `<li class="row ${w.done ? 'is-done' : ''}">${h.check(w.id, w.done, 'toggleWorkout')}<span class="emo">${EMO[w.type]}</span><div class="row-main"><div class="row-title">${E(w.title || t('f_' + w.type))}</div><div class="row-note">${t('f_' + w.type)} · ${w.minutes} min</div></div>${h.dots('editWorkout', w.id)}</li>`).join('')}</ul>` : h.empty(t('noSessions'))}
          </div>
          <div class="card glass" style="--i:5">
            ${h.cardHead(t('quickAdd'))}
            <div class="quick-grid">${TYPES.map((ty) => `<button class="quick glass-lite" data-act="quickWorkout" data-type="${ty}"><span class="emo">${EMO[ty]}</span><span>${t('f_' + ty)}</span></button>`).join('')}</div>
          </div>
        </div>`;
    },
  };

  const A = App.act;
  function wForm(w, type) {
    App.form({
      title: w ? t('editSession') : t('newSession'),
      fields: [
        { name: 'type', label: t('activity'), type: 'chips', value: w ? w.type : type || 'yoga', options: TYPES.map((x) => [x, EMO[x] + ' ' + t('f_' + x)]) },
        { name: 'title', label: t('title') + ' (' + t('optional') + ')', value: w ? w.title : '' },
        { name: 'minutes', label: t('minutes'), type: 'range', min: 5, max: 180, step: 5, value: w ? w.minutes : 30, unit: ' min' },
      ],
      onSubmit(v) {
        const before = weekMins();
        if (w) Object.assign(w, v); else S.data.workouts.push({ id: U.uid(), date: S.ui.date, done: true, ...v });
        App.commit(); celebrate(before);
      },
      onDelete: w ? () => { const L = S.data.workouts, i = L.indexOf(w); L.splice(i, 1); App.commit(); App.toast(t('deleted'), { undo: true }); } : null,
    });
  }
  const weekMins = () => { const days = U.week(S.ui.date); return U.sum(S.data.workouts.filter((w) => days.includes(w.date) && w.done), (w) => w.minutes); };
  App.act.setFitGoal = () => App.form({
    title: t('weeklyGoal'),
    fields: [{ name: 'g', label: t('weeklyGoal') + ' (min)', type: 'number', value: S.data.profile.fitGoal, min: 10, step: 10 }],
    onSubmit(v) { S.data.profile.fitGoal = U.clamp(Math.round(v.g) || 150, 10, 3000); App.commit(); },
  });
  const celebrate = (before) => { const g = S.data.profile.fitGoal; if (before < g && weekMins() >= g) { App.confetti(); App.toast(t('goalReached'), { icon: 'flame' }); } };
  A.newSession = () => wForm();
  A.quickWorkout = (el) => wForm(null, el.dataset.type);
  A.editWorkout = (el) => wForm(S.data.workouts.find((w) => w.id === el.dataset.id));
  A.toggleWorkout = (el) => {
    const before = weekMins();
    const w = S.data.workouts.find((x) => x.id === el.dataset.id); w.done = !w.done; if (w.done) App._pop = w.id;
    App.commit(); celebrate(before);
  };
})();
