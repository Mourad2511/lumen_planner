/* Lumen — Groceries: shopping lists + weekly meal planner */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    lists: ['Lists', 'Listes'], newList: ['New list', 'Nouvelle liste'], listName: ['List name', 'Nom de la liste'],
    addItemPh: ['Add item', 'Ajouter un article'], qty: ['Qty', 'Qté'], itemsLeft: ['{n} left', '{n} restants'],
    clearChecked: ['Clear checked', 'Retirer les cochés'], noLists: ['No lists yet. Create one with +.', 'Aucune liste. Crée-en une avec +.'],
    listEmpty: ['This list is empty. Add your first item above.', 'Cette liste est vide. Ajoute un premier article.'],
    mealsWeek: ['Meals this week', 'Repas de la semaine'], copyLast: ['Copy last week', 'Copier la semaine dernière'],
    tapToPlan: ['Tap to plan', 'Toucher pour prévoir'], addMeal: ['Meal', 'Repas'],
    m_first: ['First meal', 'Petit-déj'], m_lunch: ['Lunch', 'Déjeuner'], m_dinner: ['Dinner', 'Dîner'], m_snack: ['Snack', 'Collation'],
    mealType: ['Meal', 'Repas'], whatEat: ['What are you eating?', 'Qu’est-ce que tu manges ?'],
    copied: ['Last week copied', 'Semaine dernière copiée'], nothingToCopy: ['Last week is empty', 'La semaine dernière est vide'],
    toList: ['Add to list', 'Ajouter à la liste'], addedToList: ['Added to “{l}”', 'Ajouté à « {l} »'],
    renameList: ['Edit list', 'Modifier la liste'], editItemG: ['Edit item', 'Modifier l’article'], itemName: ['Item', 'Article'],
    createFirstList: ['Create my first list', 'Créer ma première liste'], weeklyShop: ['Weekly groceries', 'Courses de la semaine'],
    listPh: ['e.g. Weekly groceries', 'ex. Courses de la semaine'], qtyPh: ['e.g. 2, 1 kg', 'ex. 2, 1 kg'], itemPh: ['e.g. Milk', 'ex. Lait'], ingredients: ['Ingredients (comma separated)', 'Ingrédients (séparés par des virgules)'],
  });
  const MT = ['first', 'lunch', 'dinner', 'snack'];
  const G_SUGG = () => (U.lang() === 'fr' ? ['Lait', 'Œufs', 'Pain', 'Fruits', 'Légumes', 'Riz', 'Pâtes', 'Café'] : ['Milk', 'Eggs', 'Bread', 'Fruit', 'Vegetables', 'Rice', 'Pasta', 'Coffee']);

  function listsCard(sel) {
    const L = S.data.groceryLists;
    return `<div class="card glass lists-card" style="--i:1">
      ${h.cardHead(t('lists'), h.plus('newList'))}
      ${L.length ? `<div class="list-tabs">${L.map((l) => {
        const left = l.items.filter((x) => !x.done).length;
        return `<button class="list-tab ${sel && l.id === sel.id ? 'sel' : ''}" data-act="pickList" data-id="${l.id}">
          <span class="lt-t">${E(l.title)}</span><span class="lt-d">${U.dayName(l.date, 'short')} ${U.short(l.date)}</span><span class="lt-n">${left}</span></button>`;
      }).join('')}</div>` : `${h.empty(t('noLists'))}<button class="chip" data-act="quickList">${I('plus', 13, 2.2)} ${t('weeklyShop')}</button>`}
    </div>`;
  }

  function listDetail(l) {
    if (!l) return `<div class="card glass list-detail empty-detail" style="--i:2"><div class="big-empty">${I('cart', 34, 1.4)}<p>${t('noLists')}</p><button class="btn primary" data-act="newList">${I('plus', 15, 2.2)} ${t('createFirstList')}</button></div></div>`;
    const items = [...l.items].sort((a, b) => a.done - b.done);
    const left = l.items.filter((x) => !x.done).length;
    return `<div class="card glass list-detail" style="--i:2">
      <div class="card-h"><div><h3>${E(l.title)}</h3><p class="muted small">${U.dayName(l.date)} ${U.short(l.date)} · ${t('itemsLeft', { n: left })}</p></div>
        <div class="card-h-r">${l.items.some((x) => x.done) ? `<button class="chip" data-act="clearChecked">${t('clearChecked')}</button>` : ''}${h.dots('editList', l.id)}</div></div>
      <form class="add-row" data-submit="addGItem"><input name="name" placeholder="${t('addItemPh')} · ${t('itemPh')}" autocomplete="off" id="g-input"><input name="qty" placeholder="${t('qty')}" class="qty" autocomplete="off"><button class="btn primary">${t('add')}</button></form>
      ${items.length ? `<ul class="list g-items">${items.map((x) => `<li class="row ${x.done ? 'is-done' : ''}">${h.check(x.id, x.done, 'toggleGItem')}<div class="row-main" data-act="editGItem" data-id="${x.id}"><div class="row-title">${E(x.name)}</div></div>${x.qty ? `<span class="qty-pill">${E(x.qty)}</span>` : ''}<button class="icon-btn sm ghost-x" data-act="delGItem" data-id="${x.id}" aria-label="${t('delete')}">${I('x', 14)}</button></li>`).join('')}</ul>` : `${h.empty(t('listEmpty'))}${h.suggest(G_SUGG(), 'suggGItem')}`}
    </div>`;
  }

  function mealsCard() {
    const ws = U.weekStart(S.ui.mealWeek || U.today());
    S.ui.mealWeek = ws;
    const days = U.week(ws), T = U.today();
    return `<div class="card glass meals" style="--i:3">
      <div class="card-h"><h3>${t('mealsWeek')}</h3><div class="card-h-r"><button class="chip" data-act="copyMeals">${I('copy', 14)} ${t('copyLast')}</button></div></div>
      <div class="weeknav in-card"><button class="icon-btn glass-lite" data-act="mealWeek" data-n="-7">${I('left', 16)}</button><span class="weeknav-label">${U.range(ws)}</span><button class="icon-btn glass-lite" data-act="mealWeek" data-n="7">${I('right', 16)}</button></div>
      <div class="meal-cols">${days.map((k) => {
        const ms = S.data.meals[k] || [];
        return `<div class="meal-col ${k === T ? 'is-today' : ''}"><div class="mc-h"><b>${U.dayName(k, 'short')}</b><span>${U.parse(k).getDate()}</span></div>
          ${!ms.length ? ['lunch', 'dinner'].map((ty) => `<button class="meal virtual" data-act="planMeal" data-date="${k}" data-type="${ty}"><span class="meal-t">${t('m_' + ty)}</span><span class="meal-x">${t('tapToPlan')}</span></button>`).join('') : ''}
          ${ms.map((m) => `<button class="meal ${m.text ? 'set' : ''}" data-act="editMeal" data-date="${k}" data-id="${m.id}"><span class="meal-t">${t('m_' + m.type)}</span><span class="meal-x">${m.text ? E(m.text) : t('tapToPlan')}</span></button>`).join('')}
          <button class="link small" data-act="addMeal" data-date="${k}">+ ${t('addMeal')}</button></div>`;
      }).join('')}</div>
    </div>`;
  }

  App.views.groceries = {
    render() {
      const L = S.data.groceryLists;
      let sel = L.find((l) => l.id === S.ui.gList) || L[0];
      S.ui.gList = sel && sel.id;
      return `<div class="groc-top">${listsCard(sel)}${listDetail(sel)}</div>${mealsCard()}`;
    },
  };

  const cur = () => S.data.groceryLists.find((l) => l.id === S.ui.gList);
  const A = App.act;
  A.pickList = (el) => { S.ui.gList = el.dataset.id; App.render(false); };
  A.newList = () => App.form({
    title: t('newList'),
    fields: [{ name: 'title', label: t('listName'), required: true, placeholder: t('listPh') }, { name: 'date', label: t('date'), type: 'date', value: U.today() }],
    onSubmit(v) { const l = { id: U.uid(), title: v.title, date: v.date || U.today(), items: [] }; S.data.groceryLists.unshift(l); S.ui.gList = l.id; App.commit(); setTimeout(() => document.getElementById('g-input')?.focus(), 50); },
  });
  A.editList = () => {
    const l = cur();
    App.form({
      title: t('renameList'),
      fields: [{ name: 'title', label: t('listName'), value: l.title, required: true }, { name: 'date', label: t('date'), type: 'date', value: l.date }],
      onSubmit(v) { Object.assign(l, v); App.commit(); },
      onDelete() {
        const L = S.data.groceryLists, i = L.indexOf(l); L.splice(i, 1); S.ui.gList = null; App.commit();
        App.toast(t('deleted'), { undo: true });
      },
    });
  };
  A.addGItem = (form) => {
    const name = form.elements.name.value.trim(); if (!name) return;
    cur().items.push({ id: U.uid(), name, qty: form.elements.qty.value.trim(), done: false });
    App.commit(); setTimeout(() => document.getElementById('g-input')?.focus(), 20);
  };
  A.toggleGItem = (el) => { const it = cur().items.find((x) => x.id === el.dataset.id); it.done = !it.done; if (it.done) App._pop = it.id; App.commit(); };
  A.delGItem = (el) => { const l = cur(); l.items = l.items.filter((x) => x.id !== el.dataset.id); App.commit(); App.toast(t('deleted'), { undo: true }); };
  A.editGItem = (el) => {
    const l = cur(), it = l.items.find((x) => x.id === el.dataset.id);
    App.form({
      title: t('editItemG'),
      fields: [{ name: 'name', label: t('itemName'), value: it.name, required: true }, { name: 'qty', label: t('qty'), value: it.qty, placeholder: t('qtyPh') }],
      onSubmit(v) { Object.assign(it, v); App.commit(); },
      onDelete() { l.items.splice(l.items.indexOf(it), 1); App.commit(); App.toast(t('deleted'), { undo: true }); },
    });
  };
  A.suggGItem = (el) => { cur().items.push({ id: U.uid(), name: G_SUGG()[+el.dataset.i], qty: '', done: false }); App.commit(); };
  A.quickList = () => { const l = { id: U.uid(), title: t('weeklyShop'), date: U.today(), items: [] }; S.data.groceryLists.unshift(l); S.ui.gList = l.id; App.commit(); };
  A.planMeal = (el) => {
    const k = el.dataset.date, ms = (S.data.meals[k] = S.data.meals[k] || []);
    const m = { id: U.uid(), type: el.dataset.type, text: '' };
    ms.push(m);
    A.editMeal({ dataset: { date: k, id: m.id } }, true);
  };
  A.clearChecked = () => { const l = cur(), old = l.items; l.items = l.items.filter((x) => !x.done); App.commit(); App.toast(t('deleted'), { undo: true }); };

  A.mealWeek = (el) => { S.ui.mealWeek = U.add(S.ui.mealWeek, +el.dataset.n); App.render(false); };
  A.addMeal = (el) => {
    const k = el.dataset.date, ms = (S.data.meals[k] = S.data.meals[k] || []);
    const used = ms.map((m) => m.type);
    ms.push({ id: U.uid(), type: MT.find((x) => !used.includes(x)) || 'snack', text: '' });
    App.commit();
  };
  A.editMeal = (el, isNew) => {
    const k = el.dataset.date, ms = S.data.meals[k], m = ms.find((x) => x.id === el.dataset.id);
    const lists = S.data.groceryLists;
    App.form({
      title: U.dayName(k) + ' · ' + t('m_' + m.type),
      fields: [
        { name: 'type', label: t('mealType'), type: 'chips', value: m.type, options: MT.map((x) => [x, t('m_' + x)]) },
        { name: 'text', label: t('whatEat'), value: m.text },
        ...(lists.length ? [{ name: 'ing', label: t('ingredients') + ' → ' + E(lists[0].title), placeholder: 'tofu, rice, …' }] : []),
      ],
      onSubmit(v) {
        m.type = v.type; m.text = v.text;
        if (v.ing) {
          v.ing.split(',').map((s) => s.trim()).filter(Boolean).forEach((name) => lists[0].items.push({ id: U.uid(), name, qty: '', done: false }));
          App.toast(t('addedToList', { l: E(lists[0].title) }), { icon: 'cart' });
        }
        App.commit();
      },
      onDelete() { ms.splice(ms.indexOf(m), 1); App.commit(); },
      onClose() { if (isNew === true && !m.text && ms.includes(m)) { ms.splice(ms.indexOf(m), 1); if (!ms.length) delete S.data.meals[k]; S.save(); App.snapshot(); } },
    });
  };
  A.copyMeals = () => {
    const ws = S.ui.mealWeek, prev = U.week(U.add(ws, -7));
    if (!prev.some((k) => (S.data.meals[k] || []).some((m) => m.text))) { App.toast(t('nothingToCopy'), { icon: 'x' }); return; }
    const backup = {};
    prev.forEach((k, i) => {
      const nk = U.add(ws, i);
      backup[nk] = S.data.meals[nk];
      S.data.meals[nk] = (S.data.meals[k] || []).map((m) => ({ ...m, id: U.uid() }));
    });
    App.commit();
    App.toast(t('copied'), { icon: 'copy', undo: true });
  };
})();
