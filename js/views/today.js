/* Lumen — Today view */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    goodMorning: ['Good morning', 'Bonjour'], goodAfternoon: ['Good afternoon', 'Bel après-midi'], goodEvening: ['Good evening', 'Bonsoir'],
    ofDone: ['{a} of {b} done', '{a} sur {b} faits'], schedule: ['Schedule', 'Planning'], skinhair: ['Care', 'Soins'],
    trackers: ['Trackers', 'Suivis'], habits: ['Habits', 'Habitudes'], scheduleOf: ['{day} schedule', 'Planning du {day}'],
    water: ['Water', 'Eau'], glasses: ['{a} of {b} glasses', '{a} sur {b} verres'], mood: ['Mood', 'Humeur'], energy: ['Energy', 'Énergie'],
    notLogged: ['Not logged', 'Non renseigné'],
    mood0: ['Heavy', 'Lourde'], mood1: ['Low', 'Basse'], mood2: ['Okay', 'Ok'], mood3: ['Good', 'Bien'], mood4: ['Bright', 'Rayonnante'],
    comingUp: ['Coming up', 'À venir'], nothingNext7: ['Nothing in the next 7 days.', 'Rien dans les 7 prochains jours.'],
    reminders: ['Reminders', 'Rappels'], nOpen: ['{n} open', '{n} en cours'],
    remindersEmpty: ['Nothing to remember. Add something with +, and it stays every day until you check it off.', 'Rien à retenir. Ajoute un rappel avec +, il reste chaque jour jusqu’à ce que tu le coches.'],
    intentions: ['Intentions', 'Intentions'], notesOf: ['{day} notes', 'Notes du {day}'],
    intentionsEmpty: ['Long-term goals you want to keep in sight. Add one with +.', 'Tes objectifs de fond, à garder en vue. Ajoutes-en un avec +.'],
    notesPh: ['Write anything about this day…', 'Écris ce que tu veux sur cette journée…'],
    now: ['Now', 'En cours'], perfectDay: ['Perfect day! Everything is done ✨', 'Journée parfaite ! Tout est fait ✨'],
    newScheduleItem: ['New schedule item', 'Nouvel élément du planning'], editItem: ['Edit item', 'Modifier l’élément'],
    tagOpt: ['Tag (optional)', 'Étiquette (optionnel)'], noteOpt: ['Note (optional)', 'Note (optionnel)'],
    newTracker: ['New tracker', 'Nouveau suivi'], newHabit: ['New habit', 'Nouvelle habitude'], newReminder: ['New reminder', 'Nouveau rappel'],
    newIntention: ['New intention', 'Nouvelle intention'], period: ['Period', 'Période'], progress: ['Progress', 'Progression'],
    reminderDone: ['Reminder done', 'Rappel terminé'],
    scheduleEmpty: ['Your day is empty. Add your first block with +, or start from an idea:', 'Ta journée est vide. Ajoute un premier créneau avec +, ou pars d’une idée :'],
    trackersEmpty: ['Things you want to tick every day (vitamins, reading…). Ideas:', 'Ce que tu veux cocher chaque jour (vitamines, lecture…). Idées :'],
    habitsEmpty: ['Build streaks day after day. Ideas:', 'Construis des séries jour après jour. Idées :'],
    careEmpty: ['No care routine for this day yet.', 'Pas encore de routine de soins pour ce jour.'], createRoutine: ['Create my routine', 'Créer ma routine'],
    work: ['Work', 'Travail'], fitness: ['Fitness', 'Sport'], selfcare: ['Care', 'Soins'],
    xOfYDone: ['{a} of {b} done', '{a} sur {b} faits'], nothingYet: ['Nothing yet', 'Rien pour l’instant'],
    renameDayLabel: ['Day label (e.g. Office day, Rest day)', 'Type de journée (ex. Bureau, Repos)'], dayType: ['Day type', 'Type de journée'],
    addDayType: ['+ day type', '+ type de journée'],
    repeatOn: ['Repeat on', 'Répéter'], onlyThisDay: ['Only this day ({d})', 'Seulement ce jour ({d})'], everyDay: ['Every day', 'Tous les jours'],
    weekdays: ['Weekdays (Mon–Fri)', 'En semaine (lun–ven)'], weekend: ['Weekend', 'Week-end'],
    habitStreak: ['{n}-day streak', '{n} jours d’affilée'],
    intentionPh: ['e.g. Read 2 books this month', 'ex. Lire 2 livres ce mois-ci'],
    ideas: ['Ideas', 'Idées'], addedEveryDay: ['Added to every day', 'Ajouté à tous les jours'], added: ['Added', 'Ajouté'],
    heroEmpty: ['Add your schedule, trackers and habits — the pebbles fill up as you go.', 'Ajoute ton planning, tes suivis et tes habitudes : les galets se remplissent au fil de ta journée.'],
    setWaterGoal: ['Daily water goal (glasses)', 'Objectif d’eau quotidien (verres)'],
  });

  const L = (e, f) => (U.lang() === 'fr' ? f : e);
  const SUGG = {
    sched: () => [['07:00', L('Wake up', 'Réveil')], ['07:30', L('Breakfast', 'Petit-déjeuner')], ['09:00', L('Start work', 'Début du travail')], ['12:30', L('Lunch', 'Déjeuner')], ['18:30', L('Workout', 'Sport')], ['20:00', L('Dinner', 'Dîner')], ['23:00', L('Bedtime', 'Coucher')]],
    trackers: () => [L('Vitamin D', 'Vitamine D'), L('Magnesium', 'Magnésium'), L('Read 10 pages', 'Lire 10 pages'), L('Meditation', 'Méditation'), L('Journal', 'Journal')],
    habits: () => [L('Wake up early', 'Se lever tôt'), L('Walk 30 min', 'Marcher 30 min'), L('No screens before bed', 'Pas d’écran avant de dormir'), L('No sugar', 'Pas de sucre'), L('In bed by 11 pm', 'Au lit avant 23h')],
  };
  App.h.suggest = (items, act) => `<div class="suggest">${items.map((s, i) => `<button type="button" class="sugg" data-act="${act}" data-i="${i}">${I('plus', 12, 2.4)} ${E(s)}</button>`).join('')}</div>`;

  const PEB = [
    { k: 'schedule', c1: '#ffffff', c2: '#e8e2d8', base: '#dcd5ca', lab: 'schedule' },
    { k: 'skin', c1: '#ffb37a', c2: '#e9833f', base: '#c8662a', lab: 'skinhair' },
    { k: 'trackers', c1: '#ffd0d8', c2: '#eba3b0', base: '#cf8794', lab: 'trackers' },
    { k: 'habits', c1: '#cfe8c8', c2: '#93c18b', base: '#76a56e', lab: 'habits' },
  ];
  const DOT = { schedule: '#d9d2c7', skin: '#e9833f', trackers: '#eba3b0', habits: '#93c18b' };

  function pebbles(st) {
    const geo = [
      { k: 'habits', cx: 100, cy: 156, rx: 66, ry: 25 },
      { k: 'trackers', cx: 102, cy: 118, rx: 54, ry: 21 },
      { k: 'skin', cx: 98, cy: 85, rx: 45, ry: 18 },
      { k: 'schedule', cx: 101, cy: 56, rx: 37, ry: 16 },
    ];
    const ph = -((performance.now() / 1000) % 6).toFixed(2);
    const defs = PEB.map((p) => `<radialGradient id="pg-${p.k}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="${p.c1}"/><stop offset=".55" stop-color="${p.c2}"/><stop offset="1" stop-color="${p.base}"/></radialGradient>`).join('');
    const body = geo.map((g, i) => {
      const [dn, tot] = st.parts[g.k] || [0, 0];
      const p = tot ? dn / tot : 0;
      const sat = 0.18 + 0.82 * p;
      return `<g class="peb peb-${g.k} ${tot && p >= 1 ? 'full' : ''}" style="animation-delay:${ph - i * 0.45}s">
        <ellipse cx="${g.cx}" cy="${g.cy + 4}" rx="${g.rx}" ry="${g.ry}" fill="rgba(60,40,20,.10)" filter="url(#pblur)"/>
        <ellipse cx="${g.cx}" cy="${g.cy}" rx="${g.rx}" ry="${g.ry}" fill="#e7e2da"/>
        <ellipse class="peb-col" cx="${g.cx}" cy="${g.cy}" rx="${g.rx}" ry="${g.ry}" fill="url(#pg-${g.k})" style="opacity:${sat.toFixed(2)}"/>
        <ellipse cx="${g.cx - g.rx * 0.32}" cy="${g.cy - g.ry * 0.48}" rx="${g.rx * 0.38}" ry="${g.ry * 0.22}" fill="#fff" opacity=".55"/>
      </g>`;
    }).reverse().join('');
    return `<svg class="pebbles-svg" viewBox="0 0 200 200" role="img" aria-label="${st.pct}%">
      <defs>${defs}<filter id="pblur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
      <ellipse cx="100" cy="186" rx="74" ry="7" fill="rgba(60,40,20,.12)" filter="url(#pblur)"/>${body}</svg>`;
  }
  App.pebbles = pebbles;

  function greeting(date) {
    if (date !== U.today()) return `<h1 class="greet">${U.dayName(date)}</h1>`;
    const hr = new Date().getHours();
    const g = t(hr < 12 ? 'goodMorning' : hr < 18 ? 'goodAfternoon' : 'goodEvening');
    const n = S.data.profile.name;
    return `<h1 class="greet">${n ? `${g},<br>${E(n)}` : `${g} 👋`}</h1>`;
  }

  let lastPct = null;
  function hero(date, st) {
    const dw = U.dow(date);
    const label = S.data.dayLabels[dw], routine = S.data.care.dayNames[dw];
    const sub = [U.short(date), label, routine].filter(Boolean).map(E).join(' · ');
    const from = lastPct === null ? 0 : lastPct;
    lastPct = st.pct;
    return `<section class="hero glass card ${st.total && st.pct === 100 ? 'perfect' : ''}" style="--i:0">
      <div class="hero-text">${greeting(date)}
        <button class="sub link" data-act="editDayLabel" data-dow="${dw}">${sub}${label ? '' : ` <span class="add-label">${t('addDayType')}</span>`}</button>
        ${st.total && st.pct === 100 ? `<p class="perfect-msg">${t('perfectDay')}</p>` : ''}
        ${!st.total ? `<p class="hero-hint">${t('heroEmpty')}</p>` : ''}
      </div>
      <div class="pebbles" data-act="pebbleTap">${pebbles(st)}</div>
      <div class="hero-stats">
        <div class="big-pct"><span data-count="${st.pct}" data-from="${from}">${from === st.pct ? st.pct : from}</span>%</div>
        <div class="muted">${t('ofDone', { a: st.done, b: st.total })}</div>
        <ul class="legend">${PEB.map((p) => `<li><i class="dot" style="background:${DOT[p.k]}"></i><span>${t(p.lab)}</span><b>${st.parts[p.k][0]}/${st.parts[p.k][1]}</b></li>`).join('')}</ul>
      </div>
    </section>`;
  }

  App.weekStrip = function (date, act = 'pickDate', statFn = (k) => App.dayStats(k).pct, i = 1) {
    const days = U.week(date), today = U.today();
    return `<div class="weeknav" style="--i:${i}">
      <button class="icon-btn glass-lite" data-act="shiftWeek" data-n="-7" aria-label="prev">${I('left', 16)}</button>
      <span class="weeknav-label">${U.range(days[0])}</span>
      <button class="icon-btn glass-lite" data-act="shiftWeek" data-n="7" aria-label="next">${I('right', 16)}</button>
      ${date !== today ? `<button class="chip" data-act="goToday">${t('today')}</button>` : ''}
    </div>
    <div class="week-strip" style="--i:${i + 1}">${days.map((k) => {
      const future = k > today;
      const pct = future ? 0 : statFn(k);
      return `<button class="day-card glass ${k === date ? 'sel' : ''} ${k === today ? 'is-today' : ''}" data-act="${act}" data-date="${k}">
        <span class="dc-name">${U.dayName(k, 'short')}</span>
        ${future ? `<span class="dc-num">${U.parse(k).getDate()}</span>` : h.ring(pct, 36, 2.4, U.parse(k).getDate(), pct >= 100 ? 'full' : '')}
      </button>`;
    }).join('')}</div>`;
  };

  function catRow(date) {
    const tasks = S.data.tasks.filter((x) => x.date === date);
    const tDone = tasks.filter((x) => x.done).length;
    const wos = S.data.workouts.filter((x) => x.date === date);
    const wDone = wos.filter((x) => x.done).length;
    const dw = U.dow(date), r = S.data.care.routines[dw] || {};
    const secs = S.data.care.sections.map((s) => [s.name, r[s.id] || []]).filter(([, a]) => a.length);
    const sAll = App.careSteps(dw);
    const sDone = sAll.filter((x) => S.isChecked(date, x.id)).length;
    const pc = (a, b) => (b ? Math.round((a / b) * 100) : 0);
    const card = (title, a, b, items, go, color) => `
      <div class="card glass cat-card" style="--i:4">
        <div class="cat-top"><h3>${title}</h3><span class="cat-pct">${pc(a, b)}%</span></div>
        ${h.bar(pc(a, b), color)}
        <p class="muted small">${t('xOfYDone', { a, b })}</p>
        <ul class="mini">${items.length ? items.slice(0, 3).map((x) => `<li class="${x.on ? 'on' : ''}"><i class="dot"></i><span>${E(x.label)}</span>${x.right ? `<em>${E(x.right)}</em>` : ''}</li>`).join('') : `<li class="muted">${t('nothingYet')}</li>`}</ul>
        <button class="link small" data-act="go" data-v="${go}">${t('open')} ${I('arrow', 13)}</button>
      </div>`;
    return `<div class="cat-row">
      ${card(t('work'), tDone, tasks.length, tasks.map((x) => ({ label: x.title, on: x.done })), 'work', 'var(--orange)')}
      ${card(t('fitness'), wDone, wos.length, wos.map((x) => ({ label: x.title || App.fitLabel(x.type), on: x.done, right: x.minutes + ' min' })), 'fitness', 'var(--green)')}
      ${card(t('selfcare'), sDone, sAll.length, secs.map(([n, arr]) => ({ label: n, right: arr.filter((x) => S.isChecked(date, x.id)).length + '/' + arr.length, on: arr.every((x) => S.isChecked(date, x.id)) })), 'care', 'var(--pink-d)')}
    </div>`;
  }

  function scheduleCard(date) {
    const dw = U.dow(date);
    const items = [...(S.data.schedule[dw] || [])].sort((a, b) => a.time.localeCompare(b.time));
    const done = items.filter((x) => S.isChecked(date, x.id)).length;
    let nowId = null;
    if (date === U.today()) { const nm = U.minutesNow(); items.forEach((x) => { if (U.toMin(x.time) <= nm) nowId = x.id; }); }
    return `<div class="card glass" style="--i:5">
      ${h.cardHead(t('scheduleOf', { day: U.dayIn(date) }), `<span class="count">${done}/${items.length}</span>${h.plus('addSched', `data-dow="${dw}"`)}`)}
      ${items.length ? `<ul class="list sched">${items.map((x) => {
        const on = S.isChecked(date, x.id);
        return `<li class="row ${on ? 'is-done' : ''} ${x.id === nowId ? 'is-now' : ''}">
          ${h.check(x.id, on)}
          <span class="time">${U.time(x.time)}</span>
          <div class="row-main" data-act="editSched" data-id="${x.id}" data-dow="${dw}"><div class="row-title">${E(x.title)}${x.id === nowId ? `<span class="now-pill">${t('now')}</span>` : ''}</div>
            ${x.note ? `<div class="row-note">${E(x.note)}</div>` : ''}${x.tag ? `<span class="tag">${E(x.tag)}</span>` : ''}</div>
          ${h.dots('editSched', x.id, `data-dow="${dw}"`)}
        </li>`;
      }).join('')}</ul>` : `${h.empty(t('scheduleEmpty'))}${h.suggest(SUGG.sched().map(([tm, n]) => U.time(tm) + ' · ' + n), 'suggSched')}`}
    </div>`;
  }

  function trackersCard(date) {
    const d = S.data, tr = d.trackers;
    const done = tr.filter((x) => S.isChecked(date, x.id)).length;
    const w = d.water[date] || 0, goal = d.profile.waterGoal;
    const mood = d.mood[date], en = d.energy[date];
    return `<div class="card glass" style="--i:6">
      ${h.cardHead(t('trackers'), `<span class="count">${done}/${tr.length}</span>${h.plus('addTracker')}`)}
      ${tr.length ? `<ul class="list">${tr.map((x) => {
        const on = S.isChecked(date, x.id);
        return `<li class="row ${on ? 'is-done' : ''}">${h.check(x.id, on)}<div class="row-main" data-act="editTracker" data-id="${x.id}"><div class="row-title">${E(x.name)}</div>${x.note ? `<div class="row-note">${E(x.note)}</div>` : ''}</div>${h.dots('editTracker', x.id)}</li>`;
      }).join('')}</ul>` : `${h.empty(t('trackersEmpty'))}${h.suggest(SUGG.trackers(), 'suggTracker')}`}
      <div class="sub-block">
        <div class="sb-h"><span>${t('water')}</span><button class="muted small link" data-act="setWaterGoal">${t('glasses', { a: w, b: goal })} ${I('pencil', 12)}</button></div>
        <div class="drops">${Array.from({ length: goal }, (_, i) => `<button class="drop ${i < w ? 'on' : ''}" data-act="water" data-n="${i + 1}" aria-label="${i + 1}">${I('drop', 20, 1.6)}</button>`).join('')}</div>
      </div>
      <div class="sub-block">
        <div class="sb-h"><span>${t('mood')}</span><span class="muted small">${mood === undefined ? t('notLogged') : t('mood' + mood)}</span></div>
        <div class="pills5">${[0, 1, 2, 3, 4].map((i) => `<button class="pill ${mood === i ? 'on' : ''}" data-act="mood" data-n="${i}">${t('mood' + i)}</button>`).join('')}</div>
      </div>
      <div class="sub-block">
        <div class="sb-h"><span>${t('energy')}</span><span class="muted small">${en === undefined ? t('notLogged') : en + '/5'}</span></div>
        <div class="pills5">${[1, 2, 3, 4, 5].map((i) => `<button class="pill ${en === i ? 'on' : ''}" data-act="energy" data-n="${i}">${i}</button>`).join('')}</div>
      </div>
    </div>`;
  }

  function careCard(date) {
    const dw = U.dow(date), r = S.data.care.routines[dw] || {};
    const secs = S.data.care.sections.filter((s) => (r[s.id] || []).length);
    const sec = (s) => {
      const arr = r[s.id];
      return `<div class="skin-sec"><div class="skin-sec-h"><i class="dot" style="background:${s.color}"></i>${E(s.name)} · ${arr.filter((x) => S.isChecked(date, x.id)).length}/${arr.length}</div>
      <ul class="list compact">${arr.map((x) => { const on = S.isChecked(date, x.id); return `<li class="row ${on ? 'is-done' : ''}">${h.check(x.id, on)}<div class="row-main"><div class="row-title">${E(x.name)}</div>${x.note ? `<div class="row-note">${E(x.note)}</div>` : ''}</div>${x.tag ? `<span class="tag">${E(x.tag)}</span>` : ''}</li>`; }).join('')}</ul></div>`;
    };
    return `<div class="card glass" style="--i:7">
      ${h.cardHead(t('skinhair'), `<span class="muted small">${E(S.data.care.dayNames[dw] || '')}</span><button class="chip" data-act="go" data-v="care">${t('edit')}</button>`)}
      ${secs.length ? secs.map(sec).join('') : `${h.empty(t('careEmpty'))}<button class="chip" data-act="go" data-v="care">${I('plus', 13, 2.2)} ${t('createRoutine')}</button>`}
    </div>`;
  }

  function comingCard() {
    const T = U.today(), end = U.add(T, 7);
    const ev = S.data.events.filter((e) => e.date >= T && e.date <= end).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return `<div class="card glass" style="--i:5">
      ${h.cardHead(t('comingUp'), `<button class="chip" data-act="go" data-v="calendar">${t('tab_calendar')}</button>${h.plus('addEvent', `data-date="${T}"`)}`)}
      ${ev.length ? `<ul class="list compact">${ev.map((e) => `<li class="row ev-row"><i class="ev-dot c-${e.color}"></i><div class="row-main" data-act="editEvent" data-id="${e.id}"><div class="row-title">${E(e.title)}</div><div class="row-note">${U.dayName(e.date, 'short')} ${U.short(e.date)}${e.time ? ' · ' + U.time(e.time) : ''}</div></div>${h.dots('editEvent', e.id)}</li>`).join('')}</ul>` : h.empty(t('nothingNext7'))}
    </div>`;
  }

  function remindersCard() {
    const r = S.data.reminders;
    return `<div class="card glass" style="--i:6">
      ${h.cardHead(t('reminders'), `<span class="count">${t('nOpen', { n: r.length })}</span>${h.plus('addReminder')}`)}
      ${r.length ? `<ul class="list compact">${r.map((x) => `<li class="row">${h.check(x.id, false, 'doneReminder')}<div class="row-main" data-act="editReminder" data-id="${x.id}"><div class="row-title">${E(x.text)}</div><div class="row-note">${U.short(x.created)}</div></div>${h.dots('editReminder', x.id)}</li>`).join('')}</ul>` : h.empty(t('remindersEmpty'))}
    </div>`;
  }

  function habitsCard(date) {
    const hb = S.data.habits;
    const done = hb.filter((x) => S.isChecked(date, x.id)).length;
    const last7 = [6, 5, 4, 3, 2, 1, 0].map((n) => U.add(date, -n));
    return `<div class="card glass" style="--i:7">
      ${h.cardHead(t('habits'), `<span class="count">${done}/${hb.length}</span>${h.plus('addHabit')}`)}
      ${hb.length ? `<ul class="list">${hb.map((x) => {
        const on = S.isChecked(date, x.id), streak = App.habitStreak(x.id, date);
        return `<li class="row habit ${on ? 'is-done' : ''}">${h.check(x.id, on)}
          <div class="row-main" data-act="editHabit" data-id="${x.id}"><div class="row-title">${E(x.name)}</div></div>
          ${streak >= 2 ? `<span class="streak" title="${t('habitStreak', { n: streak })}">${I('flame', 13, 2)}${streak}</span>` : ''}
          <span class="hdots">${last7.map((k) => `<i class="${S.isChecked(k, x.id) ? 'on' : ''}"></i>`).join('')}</span>
          ${h.dots('editHabit', x.id)}</li>`;
      }).join('')}</ul>` : `${h.empty(t('habitsEmpty'))}${h.suggest(SUGG.habits(), 'suggHabit')}`}
    </div>`;
  }

  function intentionsCard() {
    const it = S.data.intentions;
    return `<div class="card glass" style="--i:8">
      ${h.cardHead(t('intentions'), h.plus('addIntention'))}
      ${it.length ? `<ul class="list">${it.map((x) => `<li class="row intention" data-act="editIntention" data-id="${x.id}">
        <div class="row-main"><div class="row-title">${E(x.text)}</div>${x.period ? `<div class="row-note">${E(x.period)}</div>` : ''}${h.bar(x.progress, 'var(--ink)')}</div>
        <span class="pct-s">${x.progress}%</span>${h.dots('editIntention', x.id)}</li>`).join('')}</ul>` : h.empty(t('intentionsEmpty'))}
    </div>`;
  }

  function notesCard(date) {
    return `<div class="card glass" style="--i:9">
      ${h.cardHead(t('notesOf', { day: U.dayIn(date) }))}
      <textarea class="notes" data-input="note" data-date="${date}" placeholder="${t('notesPh')}" rows="3">${E(S.data.notes[date] || '')}</textarea>
    </div>`;
  }

  App.views.today = {
    render() {
      const date = S.ui.date, st = App.dayStats(date);
      return `${hero(date, st)}${App.weekStrip(date)}${catRow(date)}
      <div class="cols3">
        <div class="col">${scheduleCard(date)}</div>
        <div class="col">${trackersCard(date)}${careCard(date)}</div>
        <div class="col">${comingCard()}${remindersCard()}${habitsCard(date)}${intentionsCard()}${notesCard(date)}</div>
      </div>`;
    },
    mount(root) {
      const ta = root.querySelector('textarea.notes');
      if (ta) { const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }; fit(); ta.addEventListener('input', fit); }
    },
  };

  /* ---------- actions ---------- */
  const A = App.act;
  A.check = (el) => {
    const date = el.dataset.date || S.ui.date;
    const before = App.dayStats(date).pct;
    const on = S.toggleCheck(date, el.dataset.id);
    if (on) App._pop = el.dataset.id;
    App.commit();
    const st = App.dayStats(date);
    if (st.total && st.pct === 100 && before < 100) setTimeout(() => { App.confetti(); App.toast(t('perfectDay')); }, 250);
  };
  A.pickDate = (el) => { S.ui.date = el.dataset.date; App.render(false); };
  A.shiftWeek = (el) => { S.ui.date = U.add(S.ui.date, Number(el.dataset.n)); App.render(false); };
  A.goToday = () => { S.ui.date = U.today(); App.render(false); };
  A.go = (el) => App.go(el.dataset.v);
  A.pebbleTap = (el) => { el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); };
  A.water = (el) => { const n = Number(el.dataset.n), d = S.data.water; d[S.ui.date] = d[S.ui.date] === n ? n - 1 : n; App.commit(); };
  A.setWaterGoal = () => App.form({
    title: t('water'), fields: [{ name: 'g', label: t('setWaterGoal'), type: 'range', min: 1, max: 20, value: S.data.profile.waterGoal }],
    onSubmit(v) { S.data.profile.waterGoal = U.clamp(v.g, 1, 20); App.commit(); },
  });
  A.mood = (el) => { const n = +el.dataset.n, m = S.data.mood; if (m[S.ui.date] === n) delete m[S.ui.date]; else m[S.ui.date] = n; App.commit(); };
  A.energy = (el) => { const n = +el.dataset.n, m = S.data.energy; if (m[S.ui.date] === n) delete m[S.ui.date]; else m[S.ui.date] = n; App.commit(); };
  App.inputs.note = (el) => {
    const v = el.value;
    if (v.trim()) S.data.notes[el.dataset.date] = v; else delete S.data.notes[el.dataset.date];
    S.save(); App.snapshot();
  };

  A.editDayLabel = (el) => {
    const dw = +el.dataset.dow;
    App.form({
      title: t('dayType') + ' · ' + U.dowNames('long')[dw],
      fields: [{ name: 'label', label: t('renameDayLabel'), value: S.data.dayLabels[dw] }],
      onSubmit(v) { S.data.dayLabels[dw] = v.label; App.commit(); },
    });
  };

  /* which weekdays a "repeat" choice covers */
  App.repeatDays = (choice, dw) => ({ all: [0, 1, 2, 3, 4, 5, 6], wk: [0, 1, 2, 3, 4], we: [5, 6] }[choice] || [dw]);
  App.repeatOptions = (dw) => [['one', t('onlyThisDay', { d: U.dowNames('long')[dw] })], ['all', t('everyDay')], ['wk', t('weekdays')], ['we', t('weekend')]];

  function schedForm(dw, item) {
    App.form({
      title: item ? t('editItem') : t('newScheduleItem'),
      fields: [
        { name: 'time', label: t('time'), type: 'time', value: item ? item.time : '09:00', half: true, required: true },
        { name: 'tag', label: t('tagOpt'), value: item ? item.tag : '', half: true },
        { name: 'title', label: t('title'), value: item ? item.title : '', required: true },
        { name: 'note', label: t('noteOpt'), value: item ? item.note : '' },
        ...(item ? [] : [{ name: 'rep', label: t('repeatOn'), type: 'select', value: 'one', options: App.repeatOptions(dw) }]),
      ],
      onSubmit(v) {
        if (item) Object.assign(item, { time: v.time, title: v.title, note: v.note, tag: v.tag });
        else App.repeatDays(v.rep, dw).forEach((d) => S.data.schedule[d].push({ id: U.uid(), time: v.time, title: v.title, note: v.note, tag: v.tag }));
        App.commit();
      },
      onDelete: item ? () => {
        const list = S.data.schedule[dw]; list.splice(list.indexOf(item), 1); App.commit();
        App.toast(t('deleted'), { undo: true });
      } : null,
    });
  }
  A.addSched = (el) => schedForm(+el.dataset.dow);
  A.editSched = (el) => { const dw = +el.dataset.dow; schedForm(dw, S.data.schedule[dw].find((x) => x.id === el.dataset.id)); };
  A.suggSched = (el) => {
    const [time, title] = SUGG.sched()[+el.dataset.i];
    for (let d = 0; d < 7; d++) S.data.schedule[d].push({ id: U.uid(), time, title, note: '', tag: '' });
    App.commit(); App.toast(t('addedEveryDay'), { undo: true });
  };
  A.suggTracker = (el) => { S.data.trackers.push({ id: U.uid(), name: SUGG.trackers()[+el.dataset.i], note: '' }); App.commit(); };
  A.suggHabit = (el) => { S.data.habits.push({ id: U.uid(), name: SUGG.habits()[+el.dataset.i] }); App.commit(); };

  function simpleListForm(listKey, item, titleNew, fields, build) {
    const list = S.data[listKey];
    App.form({
      title: item ? t('edit') : titleNew,
      fields: fields(item),
      onSubmit(v) { if (item) Object.assign(item, build(v)); else list.push({ id: U.uid(), ...build(v) }); App.commit(); },
      onDelete: item ? () => { list.splice(list.indexOf(item), 1); App.commit(); App.toast(t('deleted'), { undo: true }); } : null,
    });
  }
  App.simpleListForm = simpleListForm;
  const trF = (it) => [{ name: 'name', label: t('name'), value: it ? it.name : '', required: true }, { name: 'note', label: t('noteOpt'), value: it ? it.note : '' }];
  A.addTracker = () => simpleListForm('trackers', null, t('newTracker'), trF, (v) => ({ name: v.name, note: v.note }));
  A.editTracker = (el) => simpleListForm('trackers', S.data.trackers.find((x) => x.id === el.dataset.id), '', trF, (v) => ({ name: v.name, note: v.note }));
  const hbF = (it) => [{ name: 'name', label: t('name'), value: it ? it.name : '', required: true }];
  A.addHabit = () => simpleListForm('habits', null, t('newHabit'), hbF, (v) => ({ name: v.name }));
  A.editHabit = (el) => simpleListForm('habits', S.data.habits.find((x) => x.id === el.dataset.id), '', hbF, (v) => ({ name: v.name }));
  const rmF = (it) => [{ name: 'text', label: t('reminders'), value: it ? it.text : '', required: true }];
  A.addReminder = () => simpleListForm('reminders', null, t('newReminder'), rmF, (v) => ({ text: v.text, created: U.today() }));
  A.editReminder = (el) => { const it = S.data.reminders.find((x) => x.id === el.dataset.id); simpleListForm('reminders', it, '', rmF, (v) => ({ text: v.text, created: it.created })); };
  A.doneReminder = (el) => {
    const list = S.data.reminders, i = list.findIndex((x) => x.id === el.dataset.id);
    el.classList.add('on', 'pop');
    setTimeout(() => { list.splice(i, 1); App.commit(); App.toast(t('reminderDone'), { undo: true }); }, 350);
  };
  const inF = (it) => [
    { name: 'text', label: t('title'), value: it ? it.text : '', placeholder: t('intentionPh'), required: true },
    { name: 'period', label: t('period') + ' (' + t('optional') + ')', value: it ? it.period : '' },
    { name: 'progress', label: t('progress'), type: 'range', value: it ? it.progress : 0, unit: '%', step: 5 },
  ];
  A.addIntention = () => simpleListForm('intentions', null, t('newIntention'), inF, (v) => ({ text: v.text, period: v.period, progress: v.progress }));
  A.editIntention = (el) => simpleListForm('intentions', S.data.intentions.find((x) => x.id === el.dataset.id), '', inF, (v) => ({ text: v.text, period: v.period, progress: v.progress }));
})();
