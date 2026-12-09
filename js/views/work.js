/* Lumen — Work view: agenda by day / week, priorities, carried over */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    day: ['Day', 'Jour'], weekV: ['Week', 'Semaine'], todaysAgenda: ['Today’s agenda', 'Agenda du jour'], agendaOf: ['Agenda', 'Agenda'],
    addTaskPh: ['Add a task…', 'Ajouter une tâche…'], addTask: ['Add task', 'Ajouter la tâche'],
    high: ['High', 'Haute'], med: ['Medium', 'Moyenne'], low: ['Low', 'Basse'], none: ['None', 'Aucune'],
    nothingPlanned: ['Nothing planned yet. Add a task above.', 'Rien de prévu. Ajoute une tâche ci-dessus.'],
    carriedOver: ['Carried over', 'Reportées'], moveAll: ['Move all to today', 'Tout déplacer à aujourd’hui'],
    toToday: ['Today', 'Auj.'], next7: ['Next 7 days', '7 prochains jours'], nothingNext: ['Nothing planned for the next 7 days.', 'Rien de prévu pour les 7 prochains jours.'],
    allClear: ['All clear — nothing carried over 🎉', 'Rien en retard 🎉'],
    workHint: ['Tip: tap a circle to finish, tap a task to edit or delete it, drag it to another day. Ctrl Z undoes anything.', 'Astuce : touche un cercle pour terminer, touche une tâche pour la modifier ou la supprimer, glisse-la vers un autre jour. Ctrl Z annule tout.'],
    movedTomorrow: ['Moved to tomorrow', 'Reportée à demain'], allMovedToday: ['{n} tasks moved to today', '{n} tâches déplacées à aujourd’hui'],
    editTask: ['Edit task', 'Modifier la tâche'], priority: ['Priority', 'Priorité'], tomorrow: ['Tomorrow', 'Demain'],
    movedToday: ['Moved to today', 'Déplacée à aujourd’hui'], moveTomorrow: ['Move to tomorrow', 'Reporter à demain'],
    weekProgress: ['Week progress', 'Progression de la semaine'], focusScore: ['Focus score', 'Score focus'],
    tasksDone: ['{a}/{b} tasks', '{a}/{b} tâches'],
  });

  const PR = ['high', 'med', 'low', 'none'];
  const PCOL = { high: 'var(--red)', med: 'var(--yellow)', low: 'var(--blue)', none: 'var(--ink-3)' };
  let prio = 'med';
  const sortT = (a, b) => (a.done - b.done) || (PR.indexOf(a.prio) - PR.indexOf(b.prio)) || (a.time || '99').localeCompare(b.time || '99');

  function taskRow(x, opts = {}) {
    return `<li class="row task ${x.done ? 'is-done' : ''}" draggable="true" data-drag="${x.id}">
      ${h.check(x.id, x.done, 'toggleTask')}
      <i class="prio-dot" style="background:${PCOL[x.prio]}"></i>
      <div class="row-main" data-act="editTask" data-id="${x.id}"><div class="row-title">${E(x.title)}${(x.remind || []).length || x.remindAt ? ` <span class="bell-mini">${I('bell', 11)}</span>` : ''}</div>${x.time || opts.showDate ? `<div class="row-note">${opts.showDate ? U.dayName(x.date, 'short') + ' ' + U.short(x.date) + (x.time ? ' · ' : '') : ''}${x.time ? U.time(x.time) : ''}</div>` : ''}</div>
      ${opts.carry ? `<button class="chip sm" data-act="taskToday" data-id="${x.id}" title="${t('movedToday')}">${t('toToday')}</button>` : !x.done ? `<button class="chip sm" data-act="taskTomorrow" data-id="${x.id}" title="${t('moveTomorrow')}">${t('tomorrow')} ${I('arrow', 12)}</button>` : ''}${h.dots('editTask', x.id)}
    </li>`;
  }

  function dayView(date) {
    const T = U.today();
    const tasks = S.data.tasks.filter((x) => x.date === date).sort(sortT);
    const carried = S.data.tasks.filter((x) => !x.done && x.date < T).sort((a, b) => a.date.localeCompare(b.date));
    const next = S.data.tasks.filter((x) => !x.done && x.date > date && x.date <= U.add(date, 7)).sort((a, b) => a.date.localeCompare(b.date));
    const done = tasks.filter((x) => x.done).length;
    return `<div class="work-grid">
      <div class="card glass agenda" style="--i:2">
        ${h.cardHead(date === T ? t('todaysAgenda') : t('agendaOf') + ' · ' + U.dayName(date), `<span class="count">${done}/${tasks.length}</span>`)}
        <form class="task-form" data-submit="addTask">
          <div class="tf-row"><input id="task-input" name="title" placeholder="${t('addTaskPh')}" autocomplete="off" required>
          <input name="time" type="time" class="tf-time"></div>
          <div class="tf-row"><div class="chips">${PR.map((p) => `<button type="button" class="chip-opt ${p === prio ? 'on' : ''}" data-act="setPrio" data-v="${p}"><i class="dot" style="background:${PCOL[p]}"></i>${t(p)}</button>`).join('')}</div></div>
          <button class="btn primary wide">${I('plus', 16, 2.2)} ${t('addTask')}</button>
        </form>
        ${tasks.length ? `<ul class="list tasks" data-drop="${date}">${tasks.map((x) => taskRow(x)).join('')}</ul>` : `<div data-drop="${date}">${h.empty(t('nothingPlanned'))}</div>`}
      </div>
      <div class="col">
        <div class="card glass" style="--i:3">
          ${h.cardHead(t('carriedOver'), carried.length ? `<button class="chip" data-act="moveAllToday">${t('moveAll')}</button>` : '')}
          ${carried.length ? `<ul class="list compact">${carried.map((x) => taskRow(x, { carry: true, showDate: true })).join('')}</ul>` : h.empty(t('allClear'))}
        </div>
        <div class="card glass" style="--i:4">
          ${h.cardHead(t('next7'))}
          ${next.length ? `<ul class="list compact">${next.map((x) => taskRow(x, { showDate: true })).join('')}</ul>` : h.empty(t('nothingNext'))}
        </div>
      </div>
    </div>
    <p class="hint" style="--i:5">${t('workHint')}</p>`;
  }

  function weekView(date) {
    const days = U.week(date), T = U.today();
    const all = S.data.tasks.filter((x) => days.includes(x.date));
    const dn = all.filter((x) => x.done).length;
    return `<div class="card glass week-sum" style="--i:2">
        <div><span class="muted small">${t('weekProgress')}</span><div class="big-num">${all.length ? Math.round((dn / all.length) * 100) : 0}%</div></div>
        <div class="grow">${h.bar(all.length ? (dn / all.length) * 100 : 0, 'var(--orange)')}<p class="muted small">${t('tasksDone', { a: dn, b: all.length })}</p></div>
      </div>
      <div class="week-cols">${days.map((k, i) => {
      const ts = S.data.tasks.filter((x) => x.date === k).sort(sortT);
      return `<div class="card glass wcol ${k === T ? 'is-today' : ''}" style="--i:${3 + i}" data-drop="${k}">
          <div class="wcol-h"><b>${U.dayName(k, 'short')}</b><span>${U.parse(k).getDate()}</span></div>
          <ul class="list compact">${ts.map((x) => `<li class="row task ${x.done ? 'is-done' : ''}" draggable="true" data-drag="${x.id}">${h.check(x.id, x.done, 'toggleTask')}<div class="row-main" data-act="editTask" data-id="${x.id}"><div class="row-title"><i class="prio-dot" style="background:${PCOL[x.prio]}"></i> ${E(x.title)}</div></div></li>`).join('')}</ul>
          <button class="link small" data-act="quickTask" data-date="${k}">+ ${t('add')}</button>
        </div>`;
    }).join('')}</div>`;
  }

  App.views.work = {
    render() {
      const date = S.ui.date, mode = S.ui.workMode || 'day';
      const label = mode === 'day' ? U.dayName(date) + ', ' + U.short(date) : U.range(U.weekStart(date));
      return `<div class="view-head" style="--i:0">
        ${h.seg([['day', t('day')], ['week', t('weekV')]], mode, 'workMode')}
        <button class="icon-btn glass-lite" data-act="shiftDay" data-n="${mode === 'day' ? -1 : -7}">${I('left', 16)}</button>
        <h2 class="vh-title">${label}</h2>
        <button class="icon-btn glass-lite" data-act="shiftDay" data-n="${mode === 'day' ? 1 : 7}">${I('right', 16)}</button>
        ${date !== U.today() ? `<button class="chip" data-act="goToday">${t('today')}</button>` : ''}
      </div>
      ${mode === 'day' ? dayView(date) : weekView(date)}`;
    },
    mount(root) { App.enableDrag(root, 'tasks'); },
  };

  /* drag & drop tasks between days */
  App.enableDrag = function (root) {
    let dragId = null;
    root.querySelectorAll('[data-drag]').forEach((el) => {
      el.addEventListener('dragstart', (e) => { dragId = el.dataset.drag; el.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); });
      el.addEventListener('dragend', () => { el.classList.remove('dragging'); root.querySelectorAll('.drop-over').forEach((x) => x.classList.remove('drop-over')); });
    });
    root.querySelectorAll('[data-drop]').forEach((z) => {
      z.addEventListener('dragover', (e) => { if (!dragId) return; e.preventDefault(); z.classList.add('drop-over'); });
      z.addEventListener('dragleave', () => z.classList.remove('drop-over'));
      z.addEventListener('drop', (e) => {
        e.preventDefault(); z.classList.remove('drop-over');
        const tk = S.data.tasks.find((x) => x.id === dragId);
        if (tk && tk.date !== z.dataset.drop) { tk.date = z.dataset.drop; App.commit(); }
        dragId = null;
      });
    });
  };

  const A = App.act;
  A.workMode = (el) => { S.ui.workMode = el.dataset.v; App.render(false); };
  A.shiftDay = (el) => { S.ui.date = U.add(S.ui.date, +el.dataset.n); App.render(false); };
  A.setPrio = (el) => { prio = el.dataset.v; el.parentNode.querySelectorAll('.chip-opt').forEach((b) => b.classList.toggle('on', b === el)); };
  A.addTask = (form) => {
    const title = form.elements.title.value.trim();
    if (!title) { form.elements.title.classList.add('shake'); setTimeout(() => form.elements.title.classList.remove('shake'), 500); return; }
    S.data.tasks.push({ id: U.uid(), date: S.ui.date, title, time: form.elements.time.value, prio, done: false, remind: App.remindCfg().defaults.slice(), ts: Date.now() });
    App.commit();
    setTimeout(() => document.getElementById('task-input')?.focus(), 30);
  };
  A.toggleTask = (el) => {
    const tk = S.data.tasks.find((x) => x.id === el.dataset.id); if (!tk) return;
    tk.done = !tk.done; if (tk.done) App._pop = tk.id;
    App.commit();
  };
  A.taskToday = (el) => { const tk = S.data.tasks.find((x) => x.id === el.dataset.id); tk.date = U.today(); S.ui.date = U.today(); App.commit(); App.toast(t('movedToday'), { undo: true }); };
  A.taskTomorrow = (el) => { const tk = S.data.tasks.find((x) => x.id === el.dataset.id); tk.date = U.add(tk.date, 1); App.commit(); App.toast(t('movedTomorrow'), { undo: true }); };
  A.moveAllToday = () => { const T = U.today(); let n = 0; S.data.tasks.forEach((x) => { if (!x.done && x.date < T) { x.date = T; n++; } }); S.ui.date = T; App.commit(); App.toast(t('allMovedToday', { n }), { undo: true }); };
  function taskForm(tk, date) {
    App.form({
      title: tk ? t('editTask') : t('addTask'),
      fields: [
        { name: 'title', label: t('title'), value: tk ? tk.title : '', required: true },
        { name: 'date', label: t('date'), type: 'date', value: tk ? tk.date : date, half: true },
        { name: 'time', label: t('time'), type: 'time', value: tk ? tk.time : '', half: true },
        { name: 'prio', label: t('priority'), type: 'chips', value: tk ? tk.prio : 'med', options: PR.map((p) => [p, t(p), PCOL[p]]) },
        { name: 'remind', label: I('bell', 13) + ' ' + t('remindMe'), type: 'multi', value: tk ? tk.remind || [] : App.remindCfg().defaults, options: App.remindOptions() },
        { name: 'remindAt', label: t('customTime'), type: 'time', value: tk ? tk.remindAt || '' : '' },
      ],
      onSubmit(v) {
        if (tk) { const changed = ['date', 'time', 'remindAt'].some((k) => (tk[k] || '') !== (v[k] || '')) || String(tk.remind || []) !== String(v.remind); Object.assign(tk, v); if (changed) tk.ts = Date.now(); }
        else S.data.tasks.push({ id: U.uid(), done: false, ...v, date: v.date || date, ts: Date.now() });
        App.commit();
      },
      onDelete: tk ? () => {
        const L = S.data.tasks, i = L.indexOf(tk); L.splice(i, 1); App.commit();
        App.toast(t('deleted'), { undo: true });
      } : null,
    });
  }
  A.editTask = (el) => taskForm(S.data.tasks.find((x) => x.id === el.dataset.id));
  A.quickTask = (el) => taskForm(null, el.dataset.date);
})();
