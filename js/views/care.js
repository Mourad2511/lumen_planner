/* Lumen — Care view: personal routine (free sections) + products */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;
  const L = (e, f) => (U.lang() === 'fr' ? f : e);

  App.addStrings({
    careRoutine: ['Routine', 'Routine'], careProducts: ['Products', 'Produits'],
    careIntro: ['Build your own routine: skin, beard, hair, body… only what you actually do.', 'Construis ta propre routine : peau, barbe, cheveux, corps… seulement ce que tu fais vraiment.'],
    routineName: ['Routine name for this day (e.g. Light, Scrub day)', 'Nom de la routine ce jour-là (ex. Légère, Jour gommage)'],
    renameDay: ['Name this day', 'Nommer ce jour'], addSection: ['Add a section', 'Ajouter une section'], section: ['Section', 'Section'],
    sectionName: ['Section name', 'Nom de la section'], color: ['Color', 'Couleur'],
    newStep: ['New step', 'Nouvelle étape'], editStep: ['Edit step', 'Modifier l’étape'], stepName: ['Step or product', 'Étape ou produit'],
    altOpt: ['Alternative (optional, swap with ⇄)', 'Alternative (optionnel, échange avec ⇄)'],
    sectionEmpty: ['No step yet. Ideas:', 'Aucune étape. Idées :'], copyRoutine: ['Copy this day to…', 'Copier ce jour vers…'],
    routineCopied: ['Routine copied', 'Routine copiée'], allDays: ['All days', 'Tous les jours'], applyTo: ['Apply to', 'Appliquer à'],
    deleteSection: ['Delete this section and all its steps?', 'Supprimer cette section et toutes ses étapes ?'],
    sectionSugg: ['Ideas', 'Idées'],
    prodIntro: ['Keep track of what you use and what to buy next.', 'Garde une trace de ce que tu utilises et de ce qu’il faut racheter.'],
    toBuy: ['To buy', 'À acheter'], gotIt: ['Got it', 'Je l’ai'], have: ['In use', 'En cours'], allCats: ['All', 'Tout'],
    newProduct: ['New product', 'Nouveau produit'], editProduct: ['Edit product', 'Modifier le produit'], brand: ['Brand (optional)', 'Marque (optionnel)'],
    category: ['Category', 'Catégorie'], status: ['Status', 'Statut'], prodEmpty: ['No product yet. Add the ones you use with +.', 'Aucun produit. Ajoute ceux que tu utilises avec +.'],
    searchProd: ['Search products', 'Chercher un produit'], shoppingList: ['Shopping list', 'À racheter'],
    manageCats: ['Categories', 'Catégories'], newCat: ['New category', 'Nouvelle catégorie'], catName: ['Category name', 'Nom de la catégorie'],
    catInUse: ['Products in this category will move to “{c}”.', 'Les produits de cette catégorie passeront dans « {c} ».'],
    nothingFound: ['Nothing found.', 'Rien trouvé.'],
  });

  const COLORS = ['#e9833f', '#e08ea0', '#93c18b', '#8fb3e8', '#c5a3ee', '#e7c35a', '#9a8f80'];
  const SEC_SUGG = () => [L('Hair', 'Cheveux'), L('Beard', 'Barbe'), L('Shaving', 'Rasage'), L('Body', 'Corps'), L('Weekly', 'Hebdo'), L('After sport', 'Après le sport')];
  const STEP_SUGG = (sec) => {
    const n = (sec.name || '').toLowerCase();
    if (/soir|night|nuit|evening/.test(n)) return [L('Cleanser', 'Nettoyant'), L('Serum', 'Sérum'), L('Night cream', 'Crème de nuit'), L('Lip balm', 'Baume à lèvres')];
    if (/barbe|beard/.test(n)) return [L('Beard oil', 'Huile à barbe'), L('Trim', 'Taille'), L('Beard wash', 'Shampoing barbe')];
    if (/rasage|shav/.test(n)) return [L('Shaving gel', 'Gel de rasage'), L('Razor', 'Rasoir'), L('Aftershave balm', 'Baume après-rasage')];
    if (/cheveu|hair/.test(n)) return [L('Shampoo', 'Shampoing'), L('Conditioner', 'Après-shampoing'), L('Styling', 'Coiffant')];
    if (/corps|body/.test(n)) return [L('Shower gel', 'Gel douche'), L('Body lotion', 'Lait corps'), L('Deodorant', 'Déodorant')];
    return [L('Cleanser', 'Nettoyant'), L('Serum', 'Sérum'), L('Moisturizer', 'Hydratant'), L('Sunscreen', 'Crème solaire')];
  };

  const care = () => S.data.care;
  const selDow = () => (S.ui.careDay ?? U.dow(S.ui.date));
  const dateOf = (dw) => U.week(S.ui.date)[dw];

  /* ---------- Routine ---------- */
  function dayPills(dw) {
    const c = care();
    return `<div class="skin-days">${[0, 1, 2, 3, 4, 5, 6].map((d) => {
      const steps = App.careSteps(d), k = dateOf(d);
      const done = steps.filter((x) => S.isChecked(k, x.id)).length;
      return `<button class="skin-day glass ${d === dw ? 'sel' : ''}" data-act="careDay" data-d="${d}" style="--i:${2 + d * 0.3}">
        <b>${U.dowNames('short')[d]} ${U.parse(k).getDate()}</b><span>${E(c.dayNames[d] || (steps.length ? t('nStepsN', { n: steps.length }) : '—'))}</span>
        ${h.bar(steps.length ? (done / steps.length) * 100 : 0, 'var(--pink-d)')}</button>`;
    }).join('')}</div>`;
  }

  function sectionCard(sec, dw, i) {
    const c = care(), r = c.routines[dw] || (c.routines[dw] = {});
    const steps = r[sec.id] || [];
    const k = dateOf(dw);
    const done = steps.filter((x) => S.isChecked(k, x.id)).length;
    return `<div class="card glass care-sec" style="--i:${4 + i}" data-sec="${sec.id}">
      <div class="card-h"><h3><i class="dot" style="background:${sec.color}"></i> ${E(sec.name)}</h3>
        <div class="card-h-r"><span class="count">${done}/${steps.length}</span>${h.plus('addStep', `data-sec="${sec.id}"`)}${h.dots('editSection', sec.id)}</div></div>
      ${steps.length ? `<ul class="list steps" data-steps="${sec.id}">${steps.map((x) => {
        const on = S.isChecked(k, x.id);
        return `<li class="row ${on ? 'is-done' : ''}" draggable="true" data-step="${x.id}">
          ${h.check(x.id, on, 'check', `data-date="${k}"`)}
          <div class="row-main" data-act="editStep" data-id="${x.id}" data-sec="${sec.id}"><div class="row-title">${E(x.name)}</div>${x.note ? `<div class="row-note">${E(x.note)}</div>` : ''}${x.alt ? `<div class="row-note">⇄ ${E(x.alt)}</div>` : ''}</div>
          ${x.alt ? `<button class="icon-btn swap" data-act="swapStep" data-id="${x.id}" data-sec="${sec.id}" title="${E(x.alt)}">${I('swap', 14)}</button>` : ''}
          ${h.dots('editStep', x.id, `data-sec="${sec.id}"`)}
        </li>`;
      }).join('')}</ul>` : `${h.empty(t('sectionEmpty'))}${h.suggest(STEP_SUGG(sec), 'suggStep" data-sec="' + sec.id)}`}
    </div>`;
  }

  function routineView() {
    const c = care(), dw = selDow();
    const secs = c.sections;
    const used = secs.map((s) => s.name.toLowerCase());
    const ideas = SEC_SUGG().filter((n) => !used.includes(n.toLowerCase()));
    return `${dayPills(dw)}
      <div class="view-head" style="--i:3">
        <h2 class="h2">${U.dowNames('long')[dw]}${c.dayNames[dw] ? ` · <span class="muted">${E(c.dayNames[dw])}</span>` : ''}</h2>
        <button class="chip" data-act="renameCareDay">${I('pencil', 13)} ${t('renameDay')}</button>
        <button class="chip" data-act="copyCareDay">${I('copy', 13)} ${t('copyRoutine')}</button>
      </div>
      <div class="care-grid">${secs.map((s, i) => sectionCard(s, dw, i)).join('')}
        <div class="card glass add-sec" style="--i:${4 + secs.length}">
          <button class="add-sec-btn" data-act="addSection">${I('plus', 20, 2)}<span>${t('addSection')}</span></button>
          ${ideas.length ? h.suggest(ideas, 'suggSection') : ''}
        </div>
      </div>`;
  }

  /* ---------- Products ---------- */
  function productsView() {
    const P = S.data.products, cats = S.data.productCats;
    const f = S.ui.prodCat || 'all', q = (S.ui.prodQ || '').toLowerCase();
    const buy = P.filter((p) => p.status === 'buy');
    const list = P.filter((p) => (f === 'all' || p.cat === f) && (!q || (p.name + ' ' + (p.brand || '')).toLowerCase().includes(q)));
    const groups = cats.map((c) => [c, list.filter((p) => p.cat === c)]).filter(([, a]) => a.length);
    const orphan = list.filter((p) => !cats.includes(p.cat));
    if (orphan.length) groups.push([L('Other', 'Autre'), orphan]);
    const row = (p) => `<li class="row prod">
        <div class="row-main" data-act="editProduct" data-id="${p.id}"><div class="row-title">${E(p.name)}</div>${p.brand ? `<div class="row-note">${E(p.brand)}</div>` : ''}${p.note ? `<div class="row-note">${E(p.note)}</div>` : ''}</div>
        <button class="chip ${p.status === 'buy' ? 'on-orange' : ''}" data-act="toggleBuy" data-id="${p.id}">${p.status === 'buy' ? t('toBuy') : t('have')}</button>
        ${h.dots('editProduct', p.id)}</li>`;
    return `<div class="view-head" style="--i:2">
        <div class="chips filter">${[['all', t('allCats')], ...cats.map((c) => [c, c])].map(([v, l]) => `<button class="chip-opt ${v === f ? 'on' : ''}" data-act="prodCat" data-v="${E(v)}">${E(l)}</button>`).join('')}
          <button class="chip-opt" data-act="manageCats">${I('pencil', 12)} ${t('manageCats')}</button></div>
        <span class="sp"></span>
        <label class="search glass-lite">${I('search', 15)}<input data-input="prodQ" placeholder="${t('searchProd')}" value="${E(S.ui.prodQ || '')}"></label>
        <button class="btn primary" data-act="addProduct">${I('plus', 15, 2.2)} ${t('newProduct')}</button>
      </div>
      ${buy.length ? `<div class="card glass shop-strip" style="--i:3">${h.cardHead(t('shoppingList'), `<span class="count">${buy.length}</span>`)}
        <div class="shop-chips">${buy.map((p) => `<span class="shop-chip">${E(p.name)}<em data-act="toggleBuy" data-id="${p.id}" role="button">${I('check', 12, 2.4)} ${t('gotIt')}</em></span>`).join('')}</div></div>` : ''}
      ${!P.length ? `<div class="card glass" style="--i:3">${h.empty(t('prodEmpty'))}</div>` : groups.length ? `<div class="masonry">${groups.map(([c, arr], i) => `<div class="card glass" style="--i:${4 + i}">
        ${h.cardHead(E(c), `<span class="count">${arr.length}</span>`)}<ul class="list">${arr.map(row).join('')}</ul></div>`).join('')}</div>` : `<div class="card glass">${h.empty(t('nothingFound'))}</div>`}`;
  }

  App.views.care = {
    render() {
      const tab = S.ui.careTab || 'routine';
      return `<div class="view-head" style="--i:0">
          ${h.seg([['routine', t('careRoutine')], ['products', t('careProducts')]], tab, 'careTab')}
          <p class="muted small">${tab === 'routine' ? t('careIntro') : t('prodIntro')}</p>
        </div>
        ${tab === 'routine' ? routineView() : productsView()}`;
    },
    mount(root) {
      /* drag to reorder steps inside a section */
      let drag = null;
      root.querySelectorAll('[data-step]').forEach((li) => {
        li.addEventListener('dragstart', (e) => { drag = li; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', li.dataset.step); });
        li.addEventListener('dragend', () => {
          li.classList.remove('dragging');
          if (!drag) return;
          const ul = li.parentElement, sec = ul.dataset.steps, arr = care().routines[selDow()][sec];
          const order = [...ul.children].map((x) => x.dataset.step);
          const next = order.map((id) => arr.find((s) => s.id === id)).filter(Boolean);
          drag = null;
          if (next.length === arr.length && next.some((s, i) => s !== arr[i])) { care().routines[selDow()][sec] = next; App.commit(); }
        });
        li.addEventListener('dragover', (e) => {
          if (!drag || drag === li || drag.parentElement !== li.parentElement) return;
          e.preventDefault();
          const r = li.getBoundingClientRect();
          li.parentElement.insertBefore(drag, e.clientY < r.top + r.height / 2 ? li : li.nextSibling);
        });
      });
      const q = root.querySelector('[data-input=prodQ]');
      if (q && S.ui._prodFocus) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); S.ui._prodFocus = false; }
    },
  };
  App.addStrings({ nStepsN: ['{n} steps', '{n} étapes'] });

  /* ---------- actions ---------- */
  const A = App.act;
  A.careTab = (el) => { S.ui.careTab = el.dataset.v; App.render(false); };
  A.careDay = (el) => { S.ui.careDay = +el.dataset.d; App.render(false); };
  A.renameCareDay = () => {
    const dw = selDow();
    App.form({
      title: t('renameDay') + ' · ' + U.dowNames('long')[dw],
      fields: [{ name: 'n', label: t('routineName'), value: care().dayNames[dw] }],
      onSubmit(v) { care().dayNames[dw] = v.n; App.commit(); },
    });
  };
  A.copyCareDay = () => {
    const dw = selDow(), names = U.dowNames('long');
    App.form({
      title: t('copyRoutine'),
      fields: [{ name: 'to', label: t('applyTo'), type: 'select', value: 'all', options: [['all', t('allDays')], ...names.map((n, i) => [String(i), n]).filter(([i]) => +i !== dw)] }],
      onSubmit(v) {
        const src = care().routines[dw] || {};
        const targets = v.to === 'all' ? [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== dw) : [+v.to];
        targets.forEach((d) => {
          const copy = {};
          Object.keys(src).forEach((sid) => (copy[sid] = src[sid].map((s) => ({ ...s, id: U.uid() }))));
          care().routines[d] = copy;
          care().dayNames[d] = care().dayNames[dw];
        });
        App.commit(); App.toast(t('routineCopied'), { undo: true });
      },
    });
  };

  function sectionForm(sec, presetName) {
    const c = care();
    App.form({
      title: sec ? t('section') : t('addSection'),
      fields: [
        { name: 'name', label: t('sectionName'), value: sec ? sec.name : presetName || '', placeholder: L('e.g. Beard', 'ex. Barbe'), required: true },
        { name: 'color', label: t('color'), type: 'chips', value: sec ? sec.color : COLORS[c.sections.length % COLORS.length], options: COLORS.map((x) => [x, '', x]) },
      ],
      onSubmit(v) {
        if (sec) Object.assign(sec, { name: v.name, color: v.color });
        else c.sections.push({ id: U.uid(), name: v.name, color: v.color });
        App.commit();
      },
      onDelete: sec ? async () => {
        if (!(await App.confirm(t('deleteSection')))) return;
        c.sections.splice(c.sections.indexOf(sec), 1);
        Object.values(c.routines).forEach((r) => delete r[sec.id]);
        App.commit(); App.toast(t('deleted'), { undo: true });
      } : null,
    });
  }
  A.addSection = () => sectionForm(null);
  A.editSection = (el) => sectionForm(care().sections.find((s) => s.id === el.dataset.id));
  A.suggSection = (el) => {
    const ideas = SEC_SUGG().filter((n) => !care().sections.some((s) => s.name.toLowerCase() === n.toLowerCase()));
    const name = ideas[+el.dataset.i]; if (!name) return;
    care().sections.push({ id: U.uid(), name, color: COLORS[care().sections.length % COLORS.length] });
    App.commit();
  };

  const stepsOf = (dw, sec) => { const r = care().routines[dw] || (care().routines[dw] = {}); return r[sec] || (r[sec] = []); };
  function stepForm(secId, step) {
    const dw = selDow();
    App.form({
      title: step ? t('editStep') : t('newStep'),
      fields: [
        { name: 'name', label: t('stepName'), value: step ? step.name : '', required: true, placeholder: L('e.g. Moisturizer', 'ex. Hydratant') },
        { name: 'note', label: t('noteOpt'), value: step ? step.note : '' },
        { name: 'alt', label: t('altOpt'), value: step ? step.alt || '' : '' },
        ...(step ? [] : [{ name: 'rep', label: t('repeatOn'), type: 'select', value: 'all', options: App.repeatOptions(dw) }]),
      ],
      onSubmit(v) {
        if (step) Object.assign(step, { name: v.name, note: v.note, alt: v.alt });
        else App.repeatDays(v.rep, dw).forEach((d) => stepsOf(d, secId).push({ id: U.uid(), name: v.name, note: v.note, alt: v.alt }));
        App.commit();
      },
      onDelete: step ? () => { const a = stepsOf(dw, secId); a.splice(a.indexOf(step), 1); App.commit(); App.toast(t('deleted'), { undo: true }); } : null,
    });
  }
  A.addStep = (el) => stepForm(el.dataset.sec);
  A.editStep = (el) => stepForm(el.dataset.sec, stepsOf(selDow(), el.dataset.sec).find((s) => s.id === el.dataset.id));
  A.suggStep = (el) => {
    const sec = care().sections.find((s) => s.id === el.dataset.sec);
    const name = STEP_SUGG(sec)[+el.dataset.i];
    for (let d = 0; d < 7; d++) stepsOf(d, sec.id).push({ id: U.uid(), name, note: '', alt: '' });
    App.commit(); App.toast(t('addedEveryDay'), { undo: true });
  };
  A.swapStep = (el) => {
    const s = stepsOf(selDow(), el.dataset.sec).find((x) => x.id === el.dataset.id); if (!s || !s.alt) return;
    const row = el.closest('.row'); row.classList.add('swapping');
    setTimeout(() => { [s.name, s.alt] = [s.alt, s.name]; App.commit(); }, 220);
  };

  /* products */
  A.prodCat = (el) => { S.ui.prodCat = el.dataset.v; App.render(false); };
  App.inputs.prodQ = (el) => { S.ui.prodQ = el.value; S.ui._prodFocus = true; App.render(false); };
  function productForm(p) {
    const cats = S.data.productCats;
    App.form({
      title: p ? t('editProduct') : t('newProduct'),
      fields: [
        { name: 'name', label: t('name'), value: p ? p.name : '', required: true, placeholder: L('e.g. Moisturizer', 'ex. Crème hydratante') },
        { name: 'brand', label: t('brand'), value: p ? p.brand : '', half: true },
        { name: 'cat', label: t('category'), type: 'select', value: p ? p.cat : (S.ui.prodCat && S.ui.prodCat !== 'all' ? S.ui.prodCat : cats[0]), options: cats.map((c) => [c, c]), half: true },
        { name: 'status', label: t('status'), type: 'chips', value: p ? p.status : 'have', options: [['have', t('have')], ['buy', t('toBuy')]] },
        { name: 'note', label: t('noteOpt'), value: p ? p.note : '' },
      ],
      onSubmit(v) {
        const d = { name: v.name, brand: v.brand, cat: v.cat, status: v.status || 'have', note: v.note };
        if (p) Object.assign(p, d); else S.data.products.push({ id: U.uid(), ...d });
        App.commit();
      },
      onDelete: p ? () => { S.data.products.splice(S.data.products.indexOf(p), 1); App.commit(); App.toast(t('deleted'), { undo: true }); } : null,
    });
  }
  A.addProduct = () => productForm();
  A.editProduct = (el) => productForm(S.data.products.find((p) => p.id === el.dataset.id));
  A.toggleBuy = (el) => { const p = S.data.products.find((x) => x.id === el.dataset.id); p.status = p.status === 'buy' ? 'have' : 'buy'; App.commit(); };

  A.manageCats = () => {
    const cats = S.data.productCats;
    App.modal(`<div class="modal-h"><h3>${t('manageCats')}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
      <ul class="list cat-list">${cats.map((c, i) => `<li class="row"><div class="row-main"><div class="row-title">${E(c)}</div></div>
        <button class="icon-btn" data-ren="${i}" aria-label="${t('edit')}">${I('pencil', 14)}</button><button class="icon-btn danger" data-del="${i}" aria-label="${t('delete')}">${I('trash', 14)}</button></li>`).join('')}</ul>
      <form class="add-row" data-newcat><input name="c" placeholder="${t('newCat')}" autocomplete="off"><button class="btn primary">${I('plus', 14, 2.2)}</button></form>`, {
      onMount(m, close) {
        const done = () => { close(); App.commit(); setTimeout(A.manageCats, 220); };
        m.querySelector('[data-newcat]').onsubmit = (e) => { e.preventDefault(); const v = e.target.c.value.trim(); if (v && !cats.includes(v)) { cats.push(v); done(); } };
        m.querySelectorAll('[data-ren]').forEach((b) => (b.onclick = () => {
          const i = +b.dataset.ren, old = cats[i];
          close();
          setTimeout(() => App.form({ title: t('edit'), fields: [{ name: 'c', label: t('catName'), value: old, required: true }], onSubmit(v) {
            cats[i] = v.c; S.data.products.forEach((p) => { if (p.cat === old) p.cat = v.c; }); if (S.ui.prodCat === old) S.ui.prodCat = v.c; App.commit();
          } }), 220);
        }));
        m.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => {
          const i = +b.dataset.del, old = cats[i];
          if (cats.length <= 1) return;
          cats.splice(i, 1);
          S.data.products.forEach((p) => { if (p.cat === old) p.cat = cats[0]; });
          if (S.ui.prodCat === old) S.ui.prodCat = 'all';
          done(); App.toast(t('deleted'), { undo: true });
        }));
      },
    });
  };
})();
