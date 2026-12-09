/* Lumen — Rules: personal principles, rule of the day, drag to reorder */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    myRules: ['My rules', 'Mes règles'], ruleOfDay: ['Rule of the day', 'Règle du jour'], newRule: ['New rule', 'Nouvelle règle'],
    editRule: ['Edit rule', 'Modifier la règle'], rule: ['Rule', 'Règle'], why: ['Why it matters (optional)', 'Pourquoi c’est important (optionnel)'],
    rulesHint: ['Drag to reorder. Your top rules show first.', 'Glisse pour réordonner. Les premières règles passent en premier.'],
    noRules: ['Write the rules you want to live by.', 'Écris les règles selon lesquelles tu veux vivre.'], shuffle: ['Another one', 'Une autre'],
  });

  App.views.rules = {
    render() {
      const R = S.data.rules;
      const idx = R.length ? ((S.ui.ruleShift || 0) + Math.floor(U.parse(U.today()).getTime() / 864e5)) % R.length : 0;
      const rd = R[idx];
      return `${rd ? `<section class="card glass rule-hero" style="--i:0">
          <span class="eyebrow">${I('sparkle', 14)} ${t('ruleOfDay')}</span>
          <blockquote>${E(rd.text)}</blockquote>${rd.why ? `<p class="muted">${E(rd.why)}</p>` : ''}
          <button class="chip" data-act="shuffleRule">${I('reset', 14)} ${t('shuffle')}</button>
          <div class="rule-orb"></div>
        </section>` : ''}
        <div class="view-head" style="--i:1"><h2 class="vh-title">${t('myRules')}</h2><span class="muted small hide-sm">${t('rulesHint')}</span><span class="sp"></span>${h.plus('newRule', '', t('newRule'))}</div>
        ${R.length ? `<ol class="rules">${R.map((r, i) => `<li class="card glass rule" draggable="true" data-ri="${i}" style="--i:${2 + i}">
            <span class="rule-n">${U.pad(i + 1)}</span>
            <div class="rule-b"><p class="rule-t">${E(r.text)}</p>${r.why ? `<p class="muted small">${E(r.why)}</p>` : ''}</div>
            <span class="grip">${I('grip', 16)}</span>${h.dots('editRule', r.id)}
          </li>`).join('')}</ol>` : `<div class="card glass">${h.empty(t('noRules'))}</div>`}`;
    },
    mount(root) {
      let from = null;
      root.querySelectorAll('.rule').forEach((li) => {
        li.addEventListener('dragstart', (e) => { from = +li.dataset.ri; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'r'); });
        li.addEventListener('dragend', () => li.classList.remove('dragging'));
        li.addEventListener('dragover', (e) => { if (from !== null) { e.preventDefault(); li.classList.add('drop-over'); } });
        li.addEventListener('dragleave', () => li.classList.remove('drop-over'));
        li.addEventListener('drop', (e) => {
          e.preventDefault(); li.classList.remove('drop-over');
          const to = +li.dataset.ri;
          if (from !== null && from !== to) { const [x] = S.data.rules.splice(from, 1); S.data.rules.splice(to, 0, x); App.commit(); }
          from = null;
        });
      });
    },
  };

  const A = App.act;
  A.shuffleRule = () => { S.ui.ruleShift = (S.ui.ruleShift || 0) + 1; App.render(false); };
  function ruleForm(r) {
    App.form({
      title: r ? t('editRule') : t('newRule'),
      fields: [{ name: 'text', label: t('rule'), value: r ? r.text : '', required: true }, { name: 'why', label: t('why'), type: 'textarea', value: r ? r.why : '', rows: 2 }],
      onSubmit(v) { if (r) Object.assign(r, v); else S.data.rules.push({ id: U.uid(), ...v }); App.commit(); },
      onDelete: r ? () => { const L = S.data.rules, i = L.indexOf(r); L.splice(i, 1); App.commit(); App.toast(t('deleted'), { undo: true }); } : null,
    });
  }
  A.newRule = () => ruleForm();
  A.editRule = (el) => ruleForm(S.data.rules.find((r) => r.id === el.dataset.id));
})();
