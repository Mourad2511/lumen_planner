/* Lumen — Money: monthly overview, spending, bills, categories, weekly + yearly charts */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    monthV: ['Month', 'Mois'], yearV: ['Year', 'Année'], leftMonth: ['Left this month', 'Reste ce mois-ci'], leftYear: ['Saved this year', 'Épargné cette année'],
    incomeSpent: ['Income {a} · spent {b}', 'Revenus {a} · dépensé {b}'], bills: ['Bills', 'Factures'], spending: ['Spending', 'Dépenses'],
    left: ['Left', 'Reste'], whatFor: ['What for? (optional)', 'Pour quoi ? (optionnel)'], addExpense: ['Add expense', 'Ajouter la dépense'],
    noExpenses: ['No expenses this month yet.', 'Aucune dépense ce mois-ci.'], monthlyBills: ['Monthly bills', 'Factures du mois'],
    paidOf: ['{a}/{b} paid · {c}', '{a}/{b} payées · {c}'], due: ['Due {d}', 'Échéance {d}'], whereWent: ['Where it went', 'Où va l’argent'],
    categories: ['Categories', 'Catégories'], spendingWeek: ['Spending by week', 'Dépenses par semaine'], wk: ['Wk {n}', 'Sem {n}'],
    newBill: ['New bill', 'Nouvelle facture'], editBill: ['Edit bill', 'Modifier la facture'], dueDay: ['Due day of month', 'Jour d’échéance'],
    incomes: ['Income sources', 'Sources de revenus'], newIncome: ['New income', 'Nouveau revenu'], editIncome: ['Edit income', 'Modifier le revenu'],
    editExpense: ['Edit expense', 'Modifier la dépense'], expenseAdded: ['Expense added', 'Dépense ajoutée'],
    incomeVsSpent: ['Income vs spent', 'Revenus vs dépenses'], income: ['Income', 'Revenus'], spent: ['Spent', 'Dépensé'],
    savingsRate: ['Savings rate', 'Taux d’épargne'], recent: ['Recent', 'Récentes'], budgetLeft: ['Daily budget left', 'Budget/jour restant'],
    perDay: ['{a} / day for {n} days', '{a} / jour pendant {n} jours'], overspent: ['Over budget', 'Budget dépassé'],
    toSet: ['to set', 'à définir'], whereEmpty: ['Your spending breakdown appears here as you add bills and expenses.', 'La répartition apparaît ici dès que tu ajoutes factures et dépenses.'], setIncome: ['Tap your income to set the amount.', 'Touche ton revenu pour indiquer le montant.'],
    billsHint: ['Tap a bill to set its amount, rename it or delete it.', 'Touche une facture pour indiquer son montant, la renommer ou la supprimer.'],
    noBills: ['No bills. Add your fixed costs with +.', 'Aucune facture. Ajoute tes frais fixes avec +.'],
    manageCatsM: ['Edit categories', 'Modifier les catégories'], newCatM: ['New category', 'Nouvelle catégorie'],
    catMoved: ['Its expenses and bills move to “{c}”.', 'Ses dépenses et factures passent dans « {c} ».'], billPh: ['e.g. Rent + parking', 'ex. Loyer + parking'],
    expPh: ['e.g. Winter coat', 'ex. Pull d’hiver'], keepOne: ['Keep at least one category', 'Garde au moins une catégorie'],
  });

  const M = () => S.data.money;
  const cat = (id) => M().cats.find((c) => c.id === id) || M().cats[M().cats.length - 1] || { id: 'other', name: '—', color: '#9a8f80' };
  const amt = (v) => (v ? U.money(v) : `<span class="muted to-set">${t('toSet')}</span>`);
  const COLORS = ['#e9833f', '#e08ea0', '#93c18b', '#8fb3e8', '#c5a3ee', '#e7c35a', '#6fc2b5', '#9a8f80', '#d96a5b'];

  function monthData(m) {
    const mm = M();
    const income = U.sum(mm.incomes, (x) => x.amount);
    const exp = mm.expenses.filter((e) => U.month(e.date) === m);
    const billsTotal = U.sum(mm.bills, (b) => b.amount);
    const spentExp = U.sum(exp, (e) => e.amount);
    const byCat = {};
    mm.bills.forEach((b) => (byCat[b.cat] = (byCat[b.cat] || 0) + b.amount));
    exp.forEach((e) => (byCat[e.cat] = (byCat[e.cat] || 0) + e.amount));
    const spent = billsTotal + spentExp;
    return { income, exp, billsTotal, spentExp, spent, left: income - spent, byCat };
  }

  function monthView(m) {
    const mm = M(), d = monthData(m);
    const T = U.today();
    const paid = mm.paid[m] || {};
    const paidList = mm.bills.filter((b) => paid[b.id]);
    const catsSorted = Object.entries(d.byCat).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const denom = Math.max(d.income, d.spent) || 1;
    // daily budget
    const isCur = m === U.month(T);
    const daysLeft = isCur ? U.daysInMonth(m) - Number(T.slice(8)) + 1 : 0;
    // weeks
    const n = U.daysInMonth(m), weeks = [];
    for (let s = 1; s <= n; s += 7) weeks.push([s, Math.min(n, s + 6)]);
    const wv = weeks.map(([a, b]) => U.sum(d.exp.filter((e) => { const dd = +e.date.slice(8); return dd >= a && dd <= b; }), (e) => e.amount) + U.sum(mm.bills.filter((x) => x.day >= a && x.day <= b), (x) => x.amount));
    const wmax = Math.max(1, ...wv);
    const sel = mm.cats.some((c) => c.id === S.ui.expCat) ? S.ui.expCat : (mm.cats[0] || {}).id;
    return `
    <div class="card glass money-hero" style="--i:1">
      <div class="mh-left">
        <span class="eyebrow">${t('leftMonth')}</span>
        <div class="money-big ${d.left < 0 ? 'neg' : ''}" data-count="${d.left}" data-fmt="money">${U.money(d.left)}</div>
        <p class="muted small">${t('incomeSpent', { a: U.money(d.income), b: U.money(d.spent) })}</p>
        ${!d.income ? `<p class="small hint-inline">${I('sparkle', 13)} ${t('setIncome')}</p>` : ''}
        ${isCur && d.income ? `<p class="small budget-day ${d.left < 0 ? 'neg' : ''}">${d.left < 0 ? t('overspent') : t('perDay', { a: U.money(d.left / daysLeft), n: daysLeft })}</p>` : ''}
      </div>
      <div class="mh-right">
        <div class="mh-stats">
          ${mm.incomes.map((x) => `<button class="mh-stat" data-act="editIncome" data-id="${x.id}"><span>${E(x.name)} ${I('pencil', 11)}</span><b>${amt(x.amount)}</b></button>`).join('')}
          <button class="mh-stat add" data-act="newIncome"><span>${t('income')}</span><b>+</b></button>
          <div class="mh-stat"><span>${t('bills')}</span><b>${U.money(d.billsTotal)}</b></div>
          <div class="mh-stat"><span>${t('spending')}</span><b>${U.money(d.spentExp)}</b></div>
        </div>
        <div class="stack-bar">${catsSorted.map(([c, v]) => `<i style="flex:${v};background:${cat(c).color}" title="${E(cat(c).name)} · ${U.money(v)}"></i>`).join('')}${d.left > 0 ? `<i class="left-seg" style="flex:${d.left}"></i>` : ''}</div>
        <div class="stack-leg">${catsSorted.map(([c, v]) => `<span><i class="dot" style="background:${cat(c).color}"></i>${E(cat(c).name)} ${U.money(v)}</span>`).join('')}<span class="sp"></span><span class="muted">${t('left')} ${U.money(Math.max(0, d.left))}</span></div>
      </div>
    </div>
    <div class="cols3 money-cols">
      <div class="col">
        <div class="card glass" style="--i:2">
          ${h.cardHead(t('spending'), `<span class="count">${U.money(d.spentExp)}</span><button class="chip" data-act="moneyCats" title="${t('manageCatsM')}">${I('pencil', 12)} ${t('categories')}</button>`)}
          <form class="exp-form" data-submit="addExpense">
            <div class="tf-row"><input id="exp-amount" name="amount" type="number" step="0.01" min="0" placeholder="${U.money(0, 2)}" inputmode="decimal" class="amt"><input name="note" placeholder="${t('whatFor')} · ${t('expPh')}" autocomplete="off"></div>
            <input name="date" type="date" value="${isCur ? T : m + '-01'}">
            <div class="chips">${mm.cats.map((c) => `<button type="button" class="chip-opt ${c.id === sel ? 'on' : ''}" data-act="expCat" data-v="${c.id}"><i class="dot" style="background:${c.color}"></i>${E(c.name)}</button>`).join('')}</div>
            <button class="btn primary wide">${t('addExpense')}</button>
          </form>
          ${d.exp.length ? `<span class="eyebrow mt">${t('recent')}</span><ul class="list compact">${[...d.exp].sort((a, b) => b.date.localeCompare(a.date)).map((e) => `<li class="row"><i class="dot lg" style="background:${cat(e.cat).color}"></i><div class="row-main" data-act="editExpense" data-id="${e.id}"><div class="row-title">${E(e.note || cat(e.cat).name)}</div><div class="row-note">${U.short(e.date)} · ${E(cat(e.cat).name)}</div></div><b>${U.money(e.amount)}</b>${h.dots('editExpense', e.id)}</li>`).join('')}</ul>` : h.empty(t('noExpenses'))}
        </div>
      </div>
      <div class="col">
        <div class="card glass" style="--i:3">
          ${h.cardHead(t('monthlyBills'), `<span class="count">${t('paidOf', { a: paidList.length, b: mm.bills.length, c: U.money(U.sum(paidList, (b) => b.amount)) })}</span>${h.plus('newBill')}`)}
          ${mm.bills.length ? `<ul class="list bills">${[...mm.bills].sort((a, b) => a.day - b.day).map((b) => {
            const on = !!paid[b.id];
            return `<li class="row ${on ? 'is-done' : ''}">${h.check(b.id, on, 'payBill')}<div class="row-main" data-act="editBill" data-id="${b.id}"><div class="row-title">${E(b.name)}</div><div class="row-note"><i class="dot" style="background:${cat(b.cat).color}"></i> ${E(cat(b.cat).name)} · ${t('due', { d: U.short(m + '-' + U.pad(Math.min(b.day, n))) })}</div></div><b>${amt(b.amount)}</b>${h.dots('editBill', b.id)}</li>`;
          }).join('')}</ul><p class="muted small mt">${t('billsHint')}</p>` : h.empty(t('noBills'))}
        </div>
      </div>
      <div class="col">
        <div class="card glass" style="--i:4">
          ${h.cardHead(t('whereWent'), `<span class="muted small">${t('categories')}</span>`)}
          ${catsSorted.length ? '' : h.empty(t('whereEmpty'))}<ul class="list where">${catsSorted.map(([c, v]) => `<li><div class="w-row"><span><i class="dot" style="background:${cat(c).color}"></i>${E(cat(c).name)}</span><b>${U.money(v)}</b><em>${Math.round((v / (d.spent || 1)) * 100)}%</em></div>${h.bar((v / (d.spent || 1)) * 100, cat(c).color)}</li>`).join('')}</ul>
        </div>
        <div class="card glass" style="--i:5">
          ${h.cardHead(t('spendingWeek'))}
          <div class="bars money-bars">${wv.map((v, i) => `<div class="bcol"><span class="bval">${v === wmax ? U.money(v) : ''}</span><i style="height:${(v / wmax) * 100}%"></i><span class="blab">${t('wk', { n: i + 1 })}</span></div>`).join('')}</div>
        </div>
      </div>
    </div>`;
  }

  function yearView(y) {
    const months = Array.from({ length: 12 }, (_, i) => y + '-' + U.pad(i + 1));
    const T = U.month(U.today());
    const data = months.map((m) => (m <= T ? monthData(m) : null));
    const inc = U.sum(data.filter(Boolean), (d) => d.income), sp = U.sum(data.filter(Boolean), (d) => d.spent);
    const max = Math.max(1, ...data.filter(Boolean).map((d) => Math.max(d.income, d.spent)));
    const rate = inc ? Math.round(((inc - sp) / inc) * 100) : 0;
    return `<div class="card glass money-hero" style="--i:1">
        <div class="mh-left"><span class="eyebrow">${t('leftYear')}</span><div class="money-big ${inc - sp < 0 ? 'neg' : ''}" data-count="${inc - sp}" data-fmt="money">${U.money(inc - sp)}</div><p class="muted small">${t('incomeSpent', { a: U.money(inc), b: U.money(sp) })}</p></div>
        <div class="mh-right center-v">${h.ring(U.clamp(rate, 0, 100), 96, 7, rate + '%')}<span class="muted small">${t('savingsRate')}</span></div>
      </div>
      <div class="card glass" style="--i:2">
        ${h.cardHead(t('incomeVsSpent'), `<span class="legend-inline"><i class="dot" style="background:var(--green)"></i>${t('income')} <i class="dot" style="background:var(--ink)"></i>${t('spent')}</span>`)}
        <div class="year-bars">${months.map((m, i) => { const d = data[i]; return `<button class="ycol ${m === T ? 'cur' : ''}" data-act="pickMonth" data-m="${m}" ${d ? '' : 'disabled'}><div class="ypair"><i class="yi" style="height:${d ? (d.income / max) * 100 : 0}%"></i><i class="ys" style="height:${d ? (d.spent / max) * 100 : 0}%"></i></div><span class="blab">${U.cap(new Intl.DateTimeFormat(U.locale(), { month: 'narrow' }).format(U.parse(m + '-01')))}</span></button>`; }).join('')}</div>
      </div>`;
  }

  App.views.money = {
    render() {
      const mode = S.ui.moneyMode || 'month';
      const m = S.ui.moneyMonth || U.month(U.today());
      S.ui.moneyMonth = m;
      const y = m.slice(0, 4);
      return `<div class="view-head" style="--i:0">
          ${h.seg([['month', t('monthV')], ['year', t('yearV')]], mode, 'moneyMode')}
          <button class="icon-btn glass-lite" data-act="moneyShift" data-n="${mode === 'month' ? -1 : -12}">${I('left', 16)}</button>
          <h2 class="vh-title">${mode === 'month' ? U.monthLabel(m) : y}</h2>
          <button class="icon-btn glass-lite" data-act="moneyShift" data-n="${mode === 'month' ? 1 : 12}">${I('right', 16)}</button>
        </div>
        ${mode === 'month' ? monthView(m) : yearView(y)}`;
    },
  };

  const A = App.act;
  A.moneyMode = (el) => { S.ui.moneyMode = el.dataset.v; App.render(false); };
  A.moneyShift = (el) => { S.ui.moneyMonth = U.addMonth(S.ui.moneyMonth, +el.dataset.n); App.render(false); };
  A.pickMonth = (el) => { S.ui.moneyMonth = el.dataset.m; S.ui.moneyMode = 'month'; App.render(false); };
  A.expCat = (el) => { S.ui.expCat = el.dataset.v; el.parentNode.querySelectorAll('.chip-opt').forEach((b) => b.classList.toggle('on', b === el)); };
  A.addExpense = (form) => {
    const val = parseFloat(String(form.elements.amount.value).replace(',', '.'));
    if (!(val > 0)) { form.elements.amount.classList.add('shake'); setTimeout(() => form.elements.amount.classList.remove('shake'), 500); form.elements.amount.focus(); return; }
    const e = { id: U.uid(), date: form.elements.date.value || U.today(), amount: Math.round(val * 100) / 100, cat: M().cats.some((c) => c.id === S.ui.expCat) ? S.ui.expCat : M().cats[0].id, note: form.elements.note.value.trim() };
    M().expenses.push(e);
    App.commit();
    App.toast(t('expenseAdded') + ' · ' + U.money(e.amount, e.amount % 1 ? 2 : 0), { icon: 'wallet', undo: true });
  };
  A.editExpense = (el) => {
    const e = M().expenses.find((x) => x.id === el.dataset.id);
    App.form({
      title: t('editExpense'),
      fields: [
        { name: 'amount', label: t('amount'), type: 'number', value: e.amount, step: '0.01', half: true },
        { name: 'date', label: t('date'), type: 'date', value: e.date, half: true },
        { name: 'note', label: t('note'), value: e.note },
        { name: 'cat', label: t('category'), type: 'chips', value: e.cat, options: M().cats.map((c) => [c.id, c.name, c.color]) },
      ],
      onSubmit(v) { Object.assign(e, v); App.commit(); },
      onDelete() { const L = M().expenses, i = L.indexOf(e); L.splice(i, 1); App.commit(); App.toast(t('deleted'), { undo: true }); },
    });
  };
  A.payBill = (el) => {
    const m = S.ui.moneyMonth, p = (M().paid[m] = M().paid[m] || {});
    if (p[el.dataset.id]) delete p[el.dataset.id]; else { p[el.dataset.id] = 1; App._pop = el.dataset.id; }
    App.commit();
  };
  function billForm(b) {
    App.form({
      title: b ? t('editBill') : t('newBill'),
      fields: [
        { name: 'name', label: t('name'), value: b ? b.name : '', required: true, placeholder: t('billPh') },
        { name: 'amount', label: t('amount'), type: 'number', value: b && b.amount ? b.amount : '', half: true, step: '0.01', min: 0 },
        { name: 'day', label: t('dueDay'), type: 'number', value: b ? b.day : 1, half: true, min: 1 },
        { name: 'cat', label: t('category'), type: 'chips', value: b ? b.cat : (M().cats.find((c) => c.id === 'bills') || M().cats[0] || {}).id, options: M().cats.map((c) => [c.id, c.name, c.color]) },
      ],
      onSubmit(v) { v.day = U.clamp(v.day || 1, 1, 31); if (b) Object.assign(b, v); else M().bills.push({ id: U.uid(), ...v }); App.commit(); },
      onDelete: b ? () => { const L = M().bills, i = L.indexOf(b); L.splice(i, 1); App.commit(); App.toast(t('deleted'), { undo: true }); } : null,
    });
  }
  A.newBill = () => billForm();
  A.editBill = (el) => billForm(M().bills.find((b) => b.id === el.dataset.id));
  function incomeForm(x) {
    App.form({
      title: x ? t('editIncome') : t('newIncome'),
      fields: [{ name: 'name', label: t('name'), value: x ? x.name : '', required: true }, { name: 'amount', label: t('amount') + ' / ' + t('monthV').toLowerCase(), type: 'number', value: x && x.amount ? x.amount : '', step: '0.01', min: 0 }],
      onSubmit(v) { if (x) Object.assign(x, v); else M().incomes.push({ id: U.uid(), ...v }); App.commit(); },
      onDelete: x ? () => { M().incomes = M().incomes.filter((i) => i !== x); App.commit(); App.toast(t('deleted'), { undo: true }); } : null,
    });
  }
  A.newIncome = () => incomeForm();

  /* categories: add, rename, recolor, delete */
  function catForm(c) {
    const cats = M().cats;
    App.form({
      title: c ? t('edit') : t('newCatM'),
      fields: [
        { name: 'name', label: t('name'), value: c ? c.name : '', required: true },
        { name: 'color', label: t('color'), type: 'chips', value: c ? c.color : COLORS[cats.length % COLORS.length], options: COLORS.map((x) => [x, '', x]) },
      ],
      onSubmit(v) { if (c) Object.assign(c, v); else cats.push({ id: U.uid(), ...v }); App.commit(); setTimeout(A.moneyCats, 260); },
      onDelete: c ? () => {
        if (cats.length <= 1) { App.toast(t('keepOne'), { icon: 'x' }); return; }
        cats.splice(cats.indexOf(c), 1);
        const to = (cats.find((x) => x.id === 'other') || cats[cats.length - 1]).id;
        M().expenses.forEach((e) => { if (e.cat === c.id) e.cat = to; });
        M().bills.forEach((b) => { if (b.cat === c.id) b.cat = to; });
        App.commit(); App.toast(t('deleted'), { undo: true });
      } : null,
    });
  }
  A.moneyCats = () => {
    const cats = M().cats;
    App.modal(`<div class="modal-h"><h3>${t('manageCatsM')}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
      <ul class="list cat-list">${cats.map((c) => `<li class="row" data-c="${c.id}"><i class="dot lg" style="background:${c.color}"></i><div class="row-main"><div class="row-title">${E(c.name)}</div></div><button class="icon-btn" aria-label="${t('edit')}">${I('pencil', 14)}</button></li>`).join('')}</ul>
      <div class="modal-f"><span class="sp"></span><button class="btn primary" data-new>${I('plus', 14, 2.2)} ${t('newCatM')}</button></div>`, {
      cls: 'small',
      onMount(m, close) {
        m.querySelectorAll('[data-c]').forEach((li) => (li.onclick = () => { close(); setTimeout(() => catForm(cats.find((c) => c.id === li.dataset.c)), 200); }));
        m.querySelector('[data-new]').onclick = () => { close(); setTimeout(() => catForm(), 200); };
      },
    });
  };
  A.editIncome = (el) => incomeForm(M().incomes.find((x) => x.id === el.dataset.id));
})();
