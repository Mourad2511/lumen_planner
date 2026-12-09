/* Lumen — Goals: weekly / monthly goals measured automatically, trophies, and week / month recaps */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;
  const L = (e, f) => (U.lang() === 'fr' ? f : e);

  App.addStrings({
    tab_goals: ['Goals', 'Objectifs'], weekly: ['Weekly', 'Semaine'], monthly: ['Monthly', 'Mois'],
    weekOf: ['Week of {d}', 'Semaine du {d}'], seeRecap: ['See the recap', 'Voir le bilan'], newGoal: ['New goal', 'Nouvel objectif'], editGoal: ['Edit goal', 'Modifier l’objectif'],
    goalsEmpty: ['Set a few small goals for the week or the month. They track themselves from what you already log. Ideas:', 'Fixe-toi quelques petits objectifs pour la semaine ou le mois. Ils se mettent à jour tout seuls avec ce que tu notes déjà. Idées :'],
    goalType: ['What do you want to track?', 'Qu’est-ce que tu veux suivre ?'], target: ['Target', 'Objectif'], period: ['Period', 'Période'], goalName: ['Name (optional)', 'Nom (optionnel)'],
    g_water: ['Days with enough water', 'Jours où j’ai bu assez d’eau'], g_tasks: ['Tasks completed', 'Tâches terminées'], g_habits: ['Habit success rate', 'Réussite des habitudes'],
    g_sport: ['Minutes of sport', 'Minutes de sport'], g_perfect: ['Perfect days (100 %)', 'Journées parfaites (100 %)'], g_mood: ['Days in a good mood', 'Jours de bonne humeur'],
    g_spend: ['Spend at most', 'Dépenser au maximum'], g_save: ['Save at least (money left)', 'Épargner au moins (reste du mois)'], g_custom: ['Custom counter', 'Compteur libre'],
    u_days: ['days', 'jours'], u_tasks: ['tasks', 'tâches'], u_min: ['min', 'min'],
    reached: ['Reached 🏆', 'Atteint 🏆'], onTrack: ['On track', 'En bonne voie'], over: ['Over budget', 'Dépassé'], inProgress: ['In progress', 'En cours'], missedGoal: ['Not reached', 'Pas atteint'],
    trophies: ['Trophies', 'Trophées'], noTrophies: ['Your trophies will land here each time you reach a goal.', 'Tes trophées arriveront ici à chaque objectif atteint.'],
    goalReachedN: ['Goal reached 🏆', 'Objectif atteint 🏆'], periodStats: ['This period at a glance', 'La période en un coup d’œil'],
    monthOnlySave: ['Savings goals are monthly.', 'L’objectif d’épargne est mensuel.'],
    recapWeek: ['Your week recap', 'Bilan de ta semaine'], recapMonth: ['Your {m} recap', 'Bilan de {m}'], quickWins: ['Quick wins', 'Tes petites victoires'],
    toImprove: ['To improve next time', 'À améliorer la prochaine fois'], vsPrev: ['vs previous', 'vs période précédente'],
    recapEmpty: ['Not enough activity in this period yet. Log a few days and come back!', 'Pas encore assez d’activité sur cette période. Note quelques jours et reviens !'],
    recapReady: ['Your {p} recap is ready ✨', 'Ton bilan {p} est prêt ✨'], ofWeek: ['of the week', 'de la semaine'], ofMonth: ['of the month', 'du mois'],
    st_tasks: ['Tasks done', 'Tâches faites'], st_water: ['Water goal days', 'Jours eau OK'], st_habits: ['Habits', 'Habitudes'], st_sport: ['Sport', 'Sport'],
    st_perfect: ['Perfect days', 'Jours parfaits'], st_mood: ['Mood', 'Humeur'], st_spent: ['Spent', 'Dépensé'], st_left: ['Left this month', 'Reste du mois'],
    goalsDone: ['Goals reached', 'Objectifs atteints'], close: ['Close', 'Fermer'], great: ['Nice work!', 'Bien joué !'],
  });

  const TYPES = ['water', 'tasks', 'habits', 'sport', 'perfect', 'mood', 'spend', 'save', 'custom'];
  const UNIT = { water: 'u_days', tasks: 'u_tasks', habits: '%', sport: 'u_min', perfect: 'u_days', mood: 'u_days', spend: '€', save: '€', custom: '' };
  const unit = (ty) => (UNIT[ty] === '%' ? '%' : UNIT[ty] === '€' ? '' : UNIT[ty] ? t(UNIT[ty]) : '');
  const fmtVal = (ty, v) => (ty === 'spend' || ty === 'save' ? U.money(v) : Math.round(v) + (ty === 'habits' ? ' %' : ''));

  /* ---------- periods ---------- */
  const periodKey = (kind, date) => (kind === 'week' ? U.weekStart(date) : U.month(date));
  function range(kind, key) {
    if (kind === 'week') return { from: key, to: U.add(key, 6) };
    return { from: key + '-01', to: key + '-' + U.pad(U.daysInMonth(key)) };
  }
  const prevKey = (kind, key) => (kind === 'week' ? U.add(key, -7) : U.addMonth(key, -1));
  const periodLabel = (kind, key) => (kind === 'week' ? t('weekOf', { d: U.short(key) }) : U.monthLabel(key));

  /* ---------- metrics for a date range ---------- */
  App.metrics = function (from, to) {
    const d = S.data, T = U.today();
    const end = to < T ? to : T;
    const days = []; for (let k = from; k <= end; k = U.add(k, 1)) days.push(k);
    const goal = d.profile.waterGoal || 8;
    const waterDays = days.filter((k) => (d.water[k] || 0) >= goal).length;
    const tasks = d.tasks.filter((x) => x.date >= from && x.date <= to);
    const tasksDone = tasks.filter((x) => x.done).length;
    const hb = d.habits;
    let hChecks = 0; days.forEach((k) => hb.forEach((x) => { if (S.isChecked(k, x.id)) hChecks++; }));
    const habitRate = hb.length && days.length ? Math.round((hChecks / (hb.length * days.length)) * 100) : 0;
    let best = 0, bestName = '';
    hb.forEach((x) => { let run = 0; days.forEach((k) => { if (S.isChecked(k, x.id)) { run++; if (run > best) { best = run; bestName = x.name; } } else run = 0; }); });
    const wo = d.workouts.filter((w) => w.done && w.date >= from && w.date <= to);
    const sport = U.sum(wo, (w) => w.minutes);
    const tracked = days.filter((k) => App.dayStats(k).total);
    const perfect = tracked.filter((k) => App.dayStats(k).pct >= 100).length;
    const avgPct = tracked.length ? Math.round(U.sum(tracked, (k) => App.dayStats(k).pct) / tracked.length) : 0;
    const moods = days.map((k) => d.mood[k]).filter((x) => x !== undefined);
    const goodMood = moods.filter((m) => m >= 3).length;
    const moodAvg = moods.length ? U.sum(moods) / moods.length : null;
    const spent = U.sum(d.money.expenses.filter((e) => e.date >= from && e.date <= to), (e) => e.amount);
    // money left only makes sense for a whole month
    let left = null;
    if (from.slice(8) === '01' && to.slice(0, 7) === from.slice(0, 7) && +to.slice(8) === U.daysInMonth(from.slice(0, 7))) {
      left = U.sum(d.money.incomes, (x) => x.amount) - U.sum(d.money.bills, (b) => b.amount) - spent;
    }
    const active = days.filter((k) => (d.checks[k] && Object.keys(d.checks[k]).length) || d.water[k] || d.mood[k] !== undefined || d.tasks.some((x) => x.date === k && x.done) || d.workouts.some((w) => w.date === k)).length;
    return { days: days.length, waterDays, tasksDone, tasksTotal: tasks.length, habitRate, best, bestName, hasHabits: hb.length > 0, sport, sessions: wo.length, perfect, avgPct, goodMood, moodAvg, moodN: moods.length, spent, left, active, events: d.events.filter((e) => e.date >= from && e.date <= to).length };
  };

  function value(g, M, key) {
    switch (g.type) {
      case 'water': return M.waterDays;
      case 'tasks': return M.tasksDone;
      case 'habits': return M.habitRate;
      case 'sport': return M.sport;
      case 'perfect': return M.perfect;
      case 'mood': return M.goodMood;
      case 'spend': return M.spent;
      case 'save': return M.left === null ? 0 : M.left;
      case 'custom': return (g.counts || {})[key] || 0;
    }
    return 0;
  }
  /* status: reached / ok (spending under limit) / over / progress; finished periods are final */
  function status(g, v, finished) {
    if (g.type === 'spend') return v > g.target ? 'over' : finished ? 'reached' : 'ok';
    if (v >= g.target) return 'reached';
    return finished ? 'missed' : 'progress';
  }
  const pctOf = (g, v) => (g.type === 'spend' ? Math.min(100, (v / (g.target || 1)) * 100) : Math.min(100, (v / (g.target || 1)) * 100));

  const goals = () => (S.data.goals = S.data.goals || []);
  const wins = () => (S.data.wins = S.data.wins || {});

  /* award trophies (called after changes and periodically) */
  App.checkGoals = function () {
    if (!S.data) return;
    const T = U.today(), NS = App.NS;
    let changed = false;
    goals().forEach((g) => {
      // current period and the previous one (so a finished week/month gets judged)
      const cur = periodKey(g.period, T);
      [cur, prevKey(g.period, cur)].forEach((key) => {
        const r = range(g.period, key), finished = r.to < T;
        if (key !== cur && (g.created || 0) > U.parse(U.add(r.to, 1)).getTime()) return; // goal didn't exist back then
        const v = value(g, App.metrics(r.from, r.to), key);
        const st = status(g, v, finished);
        const wk = g.id + '|' + key;
        if (st === 'reached' && !wins()[wk]) {
          wins()[wk] = { ts: Date.now(), name: goalName(g), period: g.period, key };
          changed = true;
          if (!NS.sent['win|' + wk]) {
            NS.sent['win|' + wk] = 1; NS.save();
            App.notify({ title: t('goalReachedN'), body: goalName(g) + ' · ' + periodLabel(g.period, key), icon: 'trophy', go: 'goals' });
            if (key === cur) App.confetti(120);
          }
        }
      });
    });
    if (changed) S.save();
  };
  let cg = 0;
  const origCommit = App.commit;
  App.commit = function () { origCommit.apply(this, arguments); clearTimeout(cg); cg = setTimeout(App.checkGoals, 600); };

  function goalName(g) {
    if (g.name) return g.name;
    const v = g.type === 'spend' || g.type === 'save' ? U.money(g.target) : g.target + (g.type === 'habits' ? ' %' : ' ' + unit(g.type));
    return t('g_' + g.type) + ' · ' + v;
  }

  const SUGG = () => [
    { type: 'water', period: 'week', target: 5 }, { type: 'tasks', period: 'week', target: 10 }, { type: 'sport', period: 'week', target: 150 },
    { type: 'spend', period: 'week', target: 100 }, { type: 'save', period: 'month', target: 100 }, { type: 'habits', period: 'month', target: 80 },
    { type: 'perfect', period: 'month', target: 8 },
  ];

  /* ---------- view ---------- */
  function goalCard(g, key, i, finished) {
    const r = range(g.period, key);
    const M = App.metrics(r.from, r.to);
    const v = value(g, M, key), st = status(g, v, finished), p = pctOf(g, v);
    const col = st === 'over' ? 'var(--red)' : st === 'reached' ? 'var(--green)' : g.type === 'spend' ? 'var(--orange)' : 'var(--ink)';
    const label = { reached: t('reached'), ok: t('onTrack'), over: t('over'), progress: t('inProgress'), missed: t('missedGoal') }[st];
    const saveNA = g.type === 'save' && g.period === 'week';
    return `<div class="card glass goal ${st}" style="--i:${3 + i}">
      <div class="goal-top">${h.ring(p, 58, 5, `<span class="g-pct">${Math.round(p)}%</span>`, 'goal-ring ' + st)}
        <div class="goal-txt"><div class="goal-name">${E(goalName(g))}</div><div class="muted small">${saveNA ? t('monthOnlySave') : fmtVal(g.type, v) + ' / ' + fmtVal(g.type, g.target)}</div><span class="g-st ${st}">${label}</span></div>
        ${h.dots('editGoal', g.id)}</div>
      ${g.type === 'custom' && !finished ? `<div class="goal-ctr"><button class="step-btn" data-act="goalCount" data-id="${g.id}" data-n="-1" aria-label="-1">${I('minus', 14, 2.4)}</button><b>${v}</b><button class="step-btn" data-act="goalCount" data-id="${g.id}" data-n="1" aria-label="+1">${I('plus', 14, 2.4)}</button></div>` : ''}
    </div>`;
  }

  function statTiles(M, kind) {
    const tiles = [
      [I('list', 16), t('st_tasks'), M.tasksTotal ? `${M.tasksDone}/${M.tasksTotal}` : M.tasksDone],
      [I('drop', 16), t('st_water'), `${M.waterDays}/${M.days}`],
      [I('flame', 16), t('st_habits'), M.hasHabits ? M.habitRate + ' %' : '—'],
      [I('dumbbell', 16), t('st_sport'), M.sport + ' min'],
      [I('star', 16), t('st_perfect'), M.perfect],
      [I('wallet', 16), kind === 'month' && M.left !== null ? t('st_left') : t('st_spent'), kind === 'month' && M.left !== null ? U.money(M.left) : U.money(M.spent)],
    ];
    return `<div class="stat-tiles">${tiles.map(([ic, l, v]) => `<div class="stile"><span class="st-ic">${ic}</span><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
  }

  App.views.goals = {
    render() {
      const kind = S.ui.goalKind || 'week';
      const key = S.ui.goalKey && S.ui.goalKey.length === (kind === 'week' ? 10 : 7) ? S.ui.goalKey : periodKey(kind, U.today());
      S.ui.goalKey = key;
      const r = range(kind, key), finished = r.to < U.today(), isCur = key === periodKey(kind, U.today());
      const list = goals().filter((g) => g.period === kind);
      const M = App.metrics(r.from, r.to);
      const W = Object.entries(wins()).sort((a, b) => b[1].ts - a[1].ts);
      const used = new Set(goals().map((g) => g.type + g.period));
      const ideas = SUGG().filter((s) => !used.has(s.type + s.period));
      return `<div class="view-head" style="--i:0">
          ${h.seg([['week', t('weekly')], ['month', t('monthly')]], kind, 'goalKind')}
          <button class="icon-btn glass-lite" data-act="goalShift" data-n="-1">${I('left', 16)}</button>
          <h2 class="vh-title">${periodLabel(kind, key)}</h2>
          <button class="icon-btn glass-lite" data-act="goalShift" data-n="1" ${isCur ? 'disabled' : ''}>${I('right', 16)}</button>
          <span class="sp"></span>
          <button class="btn primary" data-act="openRecap">${I('gift', 15)} ${t('seeRecap')}</button>
        </div>
        <div class="card glass" style="--i:1">${h.cardHead(t('periodStats'))}${statTiles(M, kind)}</div>
        <div class="goals-grid">
          ${list.map((g, i) => goalCard(g, key, i, finished)).join('')}
          <div class="card glass add-sec" style="--i:${3 + list.length}">
            <button class="add-sec-btn" data-act="addGoal">${I('plus', 20, 2)}<span>${t('newGoal')}</span></button>
            ${!goals().length ? `<p class="muted small">${t('goalsEmpty')}</p>` : ''}
            ${ideas.length ? h.suggest(ideas.map((s) => goalName(s) + (s.period === 'week' ? ' / ' + t('weekly').toLowerCase() : ' / ' + t('monthly').toLowerCase())), 'suggGoal') : ''}
          </div>
        </div>
        <div class="card glass trophies" style="--i:${5 + list.length}">
          ${h.cardHead(I('trophy', 17) + ' ' + t('trophies'), `<span class="count">${W.length}</span>`)}
          ${W.length ? `<div class="trophy-row">${W.slice(0, 24).map(([, w]) => `<div class="trophy" title="${E(w.name)}"><span class="tr-medal">${w.period === 'month' ? '🏆' : '🏅'}</span><span class="tr-name">${E(w.name)}</span><span class="tr-when">${E(periodLabel(w.period, w.key))}</span></div>`).join('')}</div>` : h.empty(t('noTrophies'))}
        </div>`;
    },
  };

  /* ---------- recap ---------- */
  function recapData(kind, key) {
    const r = range(kind, key), pk = prevKey(kind, key), pr = range(kind, pk);
    const M = App.metrics(r.from, r.to), P = App.metrics(pr.from, pr.to);
    const wins_ = [], improve = [];
    const pct = (a, b) => (b ? a / b : 0);
    if (M.tasksDone) wins_.push(['✅', L(`${M.tasksDone} task${M.tasksDone > 1 ? 's' : ''} completed`, `${M.tasksDone} tâche${M.tasksDone > 1 ? 's' : ''} terminée${M.tasksDone > 1 ? 's' : ''}`) + (P.tasksDone && M.tasksDone > P.tasksDone ? L(` (+${M.tasksDone - P.tasksDone} vs before)`, ` (+${M.tasksDone - P.tasksDone} par rapport à avant)`) : '')]);
    if (M.waterDays && pct(M.waterDays, M.days) >= 0.5) wins_.push(['💧', L(`Enough water ${M.waterDays} days out of ${M.days}`, `Assez d’eau ${M.waterDays} jours sur ${M.days}`)]);
    if (M.best >= 3) wins_.push(['🔥', L(`Best streak: ${M.best} days in a row (${M.bestName})`, `Meilleure série : ${M.best} jours d’affilée (${M.bestName})`)]);
    if (M.hasHabits && M.habitRate >= 60) wins_.push(['🌱', L(`Habits kept ${M.habitRate}% of the time`, `Habitudes tenues à ${M.habitRate} %`)]);
    if (M.sport) wins_.push(['💪', L(`${M.sport} min of sport over ${M.sessions} session${M.sessions > 1 ? 's' : ''}`, `${M.sport} min de sport en ${M.sessions} séance${M.sessions > 1 ? 's' : ''}`)]);
    if (M.perfect) wins_.push(['⭐', L(`${M.perfect} perfect day${M.perfect > 1 ? 's' : ''}`, `${M.perfect} journée${M.perfect > 1 ? 's' : ''} parfaite${M.perfect > 1 ? 's' : ''}`)]);
    if (M.goodMood && M.moodN && pct(M.goodMood, M.moodN) >= 0.5) wins_.push(['😊', L(`In a good mood ${M.goodMood} days`, `De bonne humeur ${M.goodMood} jours`)]);
    if (M.left !== null && M.left > 0) wins_.push(['💰', L(`${U.money(M.left)} left this month — that's savings!`, `Il te reste ${U.money(M.left)} ce mois-ci : c’est de l’épargne !`)]);
    if (P.spent && M.spent < P.spent) wins_.push(['📉', L(`You spent ${Math.round((1 - M.spent / P.spent) * 100)}% less than the previous ${kind}`, `Tu as dépensé ${Math.round((1 - M.spent / P.spent) * 100)} % de moins que ${kind === 'week' ? 'la semaine' : 'le mois'} d’avant`)]);
    const reachedGoals = goals().filter((g) => g.period === kind && wins()[g.id + '|' + key]).map(goalName);
    reachedGoals.forEach((n) => wins_.push(['🏆', L('Goal reached: ', 'Objectif atteint : ') + n]));

    // pick up to two things to work on, most impactful first
    if (M.left !== null && M.left < 0) improve.push(['💸', L(`The month ended ${U.money(-M.left)} over budget. Try a weekly spending goal next month.`, `Le mois finit à ${U.money(-M.left)} au-dessus du budget. Essaie un objectif « dépenser au maximum » par semaine le mois prochain.`)]);
    if (pct(M.waterDays, M.days) < 0.5) improve.push(['💧', L('Water: keep a bottle in sight and log a glass after each meal.', 'Eau : garde une bouteille en vue et note un verre après chaque repas.')]);
    if (M.tasksTotal >= 3 && pct(M.tasksDone, M.tasksTotal) < 0.6) improve.push(['📋', L(`Only ${M.tasksDone}/${M.tasksTotal} tasks done. Plan fewer, higher-priority tasks per day.`, `Seulement ${M.tasksDone}/${M.tasksTotal} tâches faites. Prévois moins de tâches par jour, en priorisant.`)]);
    if (M.hasHabits && M.habitRate < 50) improve.push(['🌱', L('Habits under 50%: start with just one and never miss twice.', 'Habitudes sous 50 % : concentre-toi sur une seule et ne rate jamais deux fois de suite.')]);
    if (!M.sport) improve.push(['🚶', L('No sport logged: even a 20-minute walk counts.', 'Aucun sport noté : même 20 minutes de marche, ça compte.')]);
    if (P.spent && M.spent > P.spent * 1.2) improve.push(['🛍️', L(`Spending is up ${Math.round((M.spent / P.spent - 1) * 100)}% vs before.`, `Dépenses en hausse de ${Math.round((M.spent / P.spent - 1) * 100)} % par rapport à avant.`)]);
    return { M, P, wins: wins_, improve: improve.slice(0, 2), r };
  }

  App.showRecap = function (kind, key) {
    const D = recapData(kind, key), M = D.M, P = D.P;
    const title = kind === 'week' ? t('recapWeek') : t('recapMonth', { m: U.monthLabel(key).toLowerCase() });
    const sub = kind === 'week' ? `${U.short(D.r.from)} – ${U.short(D.r.to)}` : '';
    const arrow = (a, b, invert) => { if (a === b || (!a && !b)) return ''; const up = a > b; return `<em class="trend ${up !== !!invert ? 'good' : 'bad'}">${up ? '▲' : '▼'}</em>`; };
    const empty = !M.active && !M.tasksDone && !M.spent;
    App.modal(`<div class="recap-hero"><span class="recap-ic">${I('gift', 26, 1.6)}</span><h3>${title}</h3>${sub ? `<p class="muted small">${sub}</p>` : ''}</div>
      ${empty ? `<p class="empty" style="text-align:center">${t('recapEmpty')}</p>` : `
      <div class="stat-tiles recap-tiles">
        <div class="stile"><b>${M.tasksDone}${arrow(M.tasksDone, P.tasksDone)}</b><span>${t('st_tasks')}</span></div>
        <div class="stile"><b>${M.waterDays}/${M.days}${arrow(M.waterDays, P.waterDays)}</b><span>${t('st_water')}</span></div>
        <div class="stile"><b>${M.hasHabits ? M.habitRate + '%' : '—'}${arrow(M.habitRate, P.habitRate)}</b><span>${t('st_habits')}</span></div>
        <div class="stile"><b>${M.sport}′${arrow(M.sport, P.sport)}</b><span>${t('st_sport')}</span></div>
        <div class="stile"><b>${U.money(M.spent)}${arrow(M.spent, P.spent, true)}</b><span>${t('st_spent')}</span></div>
        ${M.left !== null ? `<div class="stile"><b class="${M.left < 0 ? 'neg' : ''}">${U.money(M.left)}</b><span>${t('st_left')}</span></div>` : `<div class="stile"><b>${M.perfect}</b><span>${t('st_perfect')}</span></div>`}
      </div>
      ${D.wins.length ? `<h4 class="recap-h">${t('quickWins')}</h4><ul class="recap-list">${D.wins.map(([e, x]) => `<li><span>${e}</span>${E(x)}</li>`).join('')}</ul>` : ''}
      ${D.improve.length ? `<h4 class="recap-h">${t('toImprove')}</h4><ul class="recap-list improve">${D.improve.map(([e, x]) => `<li><span>${e}</span>${E(x)}</li>`).join('')}</ul>` : ''}`}
      <div class="modal-f"><span class="sp"></span><button class="btn primary" data-close>${D.wins.length ? t('great') : t('close')}</button></div>`, { cls: 'recap' });
    if (D.wins.length >= 3) setTimeout(() => App.confetti(110), 350);
    const seen = (S.data.recapSeen = S.data.recapSeen || {});
    seen[kind + '|' + key] = 1; S.save();
  };

  /* at the start of a new week / month, offer the recap of the one that just ended */
  App.autoRecap = function () {
    const T = U.today(), seen = (S.data.recapSeen = S.data.recapSeen || {});
    const pm = U.addMonth(U.month(T), -1), pw = U.add(U.weekStart(T), -7);
    const cand = [['month', pm], ['week', pw]].find(([k, key]) => {
      if (seen[k + '|' + key]) return false;
      const r = range(k, key); const M = App.metrics(r.from, r.to);
      return M.active >= (k === 'week' ? 2 : 5);
    });
    if (!cand) return;
    const [k, key] = cand;
    App.notify({ title: t('recapReady', { p: k === 'week' ? t('ofWeek') : t('ofMonth') }), body: periodLabel(k, key), icon: 'gift', go: 'goals' });
    setTimeout(() => App.showRecap(k, key), 900);
  };

  /* ---------- actions ---------- */
  const A = App.act;
  A.goalKind = (el) => { S.ui.goalKind = el.dataset.v; S.ui.goalKey = null; App.render(false); };
  A.goalShift = (el) => {
    const kind = S.ui.goalKind || 'week', n = +el.dataset.n;
    const next = kind === 'week' ? U.add(S.ui.goalKey, 7 * n) : U.addMonth(S.ui.goalKey, n);
    if (next > periodKey(kind, U.today())) return;
    S.ui.goalKey = next; App.render(false);
  };
  A.openRecap = () => App.showRecap(S.ui.goalKind || 'week', S.ui.goalKey);
  A.goalCount = (el) => {
    const g = goals().find((x) => x.id === el.dataset.id), key = S.ui.goalKey;
    g.counts = g.counts || {}; g.counts[key] = Math.max(0, (g.counts[key] || 0) + +el.dataset.n);
    App.commit();
  };
  function goalForm(g) {
    App.form({
      title: g ? t('editGoal') : t('newGoal'),
      fields: [
        { name: 'type', label: t('goalType'), type: 'select', value: g ? g.type : 'tasks', options: TYPES.map((x) => [x, t('g_' + x)]) },
        { name: 'period', label: t('period'), type: 'chips', value: g ? g.period : S.ui.goalKind || 'week', options: [['week', t('weekly')], ['month', t('monthly')]] },
        { name: 'target', label: t('target') + ' (' + L('days, tasks, %, minutes or €', 'jours, tâches, %, minutes ou €') + ')', type: 'number', value: g ? g.target : 10, min: 0, step: 1, required: true },
        { name: 'name', label: t('goalName'), value: g ? g.name || '' : '', placeholder: L('e.g. Read 4 books', 'ex. Lire 4 livres') },
      ],
      onSubmit(v) {
        if (v.type === 'save') v.period = 'month';
        if (g) Object.assign(g, v); else goals().push({ id: U.uid(), ...v, counts: {}, created: Date.now() });
        App.commit();
      },
      onDelete: g ? () => { goals().splice(goals().indexOf(g), 1); App.commit(); App.toast(t('deleted'), { undo: true }); } : null,
    });
  }
  A.addGoal = () => goalForm();
  A.editGoal = (el) => goalForm(goals().find((x) => x.id === el.dataset.id));
  A.suggGoal = (el) => {
    const used = new Set(goals().map((g) => g.type + g.period));
    const s = SUGG().filter((x) => !used.has(x.type + x.period))[+el.dataset.i]; if (!s) return;
    goals().push({ id: U.uid(), ...s, name: '', counts: {}, created: Date.now() });
    S.ui.goalKind = s.period; S.ui.goalKey = null;
    App.commit();
  };
})();
