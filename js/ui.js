/* Lumen — UI toolkit: icons, modal, form, toast, confetti, count-up, palette, focus timer, settings */
(function () {
  const { U, S, t } = App;
  const E = U.esc;

  App.addStrings({
    settings: ['Settings', 'Réglages'], yourName: ['Your name', 'Ton prénom'], avatar: ['Avatar', 'Avatar'],
    currency: ['Currency', 'Devise'], waterGoal: ['Water goal (glasses)', 'Objectif eau (verres)'],
    fitGoal: ['Weekly movement goal (min)', 'Objectif sport hebdo (min)'],
    data: ['Your data', 'Tes données'], exportData: ['Export backup', 'Exporter une sauvegarde'],
    importData: ['Import backup', 'Importer une sauvegarde'], resetDemo: ['Reset demo data', 'Réinitialiser la démo'],
    startEmpty: ['Start from scratch', 'Repartir de zéro'],
    dataHint: ['Everything is stored privately in this browser. Export a backup to move it to another device.', 'Tout est stocké en privé dans ce navigateur. Exporte une sauvegarde pour la transférer sur un autre appareil.'],
    confirmReset: ['Replace everything with the demo data?', 'Tout remplacer par les données de démo ?'],
    confirmEmpty: ['Erase everything and start with an empty planner?', 'Tout effacer et repartir d’un planner vide ?'],
    imported: ['Backup imported', 'Sauvegarde importée'], importFail: ['That file is not a Lumen backup', 'Ce fichier n’est pas une sauvegarde Lumen'],
    sure: ['Are you sure?', 'Tu es sûr·e ?'], yes: ['Yes', 'Oui'],
    paletteHint: ['Search or jump to…', 'Rechercher ou aller à…'], goTo: ['Go to', 'Aller à'],
    toggleTheme: ['Toggle light / dark', 'Basculer clair / sombre'], switchLang: ['Passer en français', 'Switch to English'],
    startFocus: ['Start a focus session', 'Lancer une session focus'], openSettings: ['Open settings', 'Ouvrir les réglages'],
    quickTask: ['Add a work task', 'Ajouter une tâche'], quickExpense: ['Log an expense', 'Ajouter une dépense'],
    quickReminder: ['Add a reminder', 'Ajouter un rappel'], quickEvent: ['Add a calendar event', 'Ajouter un événement'],
    shortcuts: ['Keyboard shortcuts', 'Raccourcis clavier'],
    focus: ['Focus', 'Focus'], shortBreak: ['Break', 'Pause'], longBreak: ['Long break', 'Longue pause'],
    start: ['Start', 'Démarrer'], pause: ['Pause', 'Pause'], reset: ['Reset', 'Réinitialiser'],
    focusDone: ['Focus session complete. Take a breath 🌿', 'Session focus terminée. Respire 🌿'],
    breakDone: ['Break over. Back to it ✨', 'Pause terminée. On s’y remet ✨'],
    sessionsToday: ['{n} sessions today', '{n} sessions aujourd’hui'], focusTimer: ['Focus timer', 'Minuteur focus'],
    noResults: ['No results', 'Aucun résultat'],
    copy: ['Copy', 'Copier'], downloadFile: ['Download', 'Télécharger'], copied2: ['Copied to clipboard ✓', 'Copié dans le presse-papiers ✓'],
    selectCopy: ['Selected — press Ctrl+C to copy', 'Sélectionné — Ctrl+C pour copier'],
    dlHint: ['If nothing downloads here, use Copy instead.', 'Si rien ne se télécharge ici, utilise Copier.'],
    kbTabs: ['Switch tabs', 'Changer d’onglet'], kbPalette: ['Command palette', 'Palette de commandes'],
    kbTheme: ['Light / dark', 'Clair / sombre'], kbDays: ['Previous / next day', 'Jour précédent / suivant'],
    kbToday: ['Back to today', 'Revenir à aujourd’hui'], kbTimer: ['Focus timer', 'Minuteur focus'],
  });

  /* ---------- Icons (stroke, 24 grid) ---------- */
  const P = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H4.5a3 3 0 003.5 4M16 6h3.5a3 3 0 01-3.5 4M12 13v4M8.5 20.5h7M10 17h4l.5 3.5h-5z"/>',
    sync: '<path d="M20 11a8 8 0 00-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0014.5 4.5L20 16M20 20v-4h-4"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 4 8.5 4a2 2 0 000 4H12zm0 0s1.5-4 3.5-4a2 2 0 010 4H12z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    dots: '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
    swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.5 13.5A8.5 8.5 0 1110.5 3.5a6.5 6.5 0 0010 10z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
    flame: '<path d="M12 21a6 6 0 006-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-3-2 2-3 4-3 7a6 6 0 006 6z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    type: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
    pencil: '<path d="M4 20l1-4L16 5l3 3L8 19l-4 1z"/>',
    marker: '<path d="M14 4l6 6-8 8H8v-4l6-6zM4 21h8"/>',
    eraser: '<path d="M7 20h13M4.5 15.5l9.5-9.5 5 5-8.5 8.5H8.5l-4-4z"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 000 11H13"/>',
    download: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
    play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
    pause: '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    reset: '<path d="M4 12a8 8 0 108-8 8.5 8.5 0 00-6 2.5L4 8.5"/><path d="M4 4v4.5h4.5"/>',
    grip: '<circle cx="9" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.3" fill="currentColor" stroke="none"/>',
    cmd: '<path d="M9 6a3 3 0 10-3 3h12a3 3 0 10-3-3v12a3 3 0 103-3H6a3 3 0 103 3z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
    ol: '<path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M3.5 14.5a1.5 1.5 0 113 .5L3.5 19h3"/>',
    checklist: '<path d="M3.5 6.5l1.5 1.5 3-3M3.5 16.5l1.5 1.5 3-3M11 7h9M11 17h9"/>',
    hr: '<path d="M4 12h16"/>',
    highlight: '<path d="M15 4l5 5-8 8H7v-5l8-8zM4 21h16"/>',
    paint: '<path d="M4 20h16"/><path d="M7 16l5-12 5 12M9 12h6"/>',
    clear: '<path d="M6 5h12M12 5l-3 14M4 19l16-14"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>',
    book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4z"/><path d="M5 17a3 3 0 013-3h11"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-2.9 1.2V21a2 2 0 01-4 0v-.1A1.7 1.7 0 009 19.4a1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.7 1.7 0 003.6 14H3a2 2 0 010-4h.1A1.7 1.7 0 004.6 9a1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1A1.7 1.7 0 009 4.6V3a2 2 0 014 0v.1a1.7 1.7 0 002.9 1.2l.1-.1a2 2 0 112.8 2.8l-.1.1A1.7 1.7 0 0019.4 9H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15L6 16zM10 20a2 2 0 004 0"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
  };
  App.icon = (n, s = 18, sw = 1.8) =>
    `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
  const I = App.icon;

  /* small html helpers shared by views */
  App.h = {
    check(id, on, act = 'check', extra = '') {
      return `<button type="button" class="check ${on ? 'on' : ''}" data-act="${act}" data-id="${id}" ${extra} aria-pressed="${on}" aria-label="${on ? t('done') : ''}">${I('check', 14, 2.6)}</button>`;
    },
    plus(act, extra = '', label = '') {
      return `<button type="button" class="plus" data-act="${act}" ${extra} aria-label="${E(label || t('add'))}">${I('plus', 15, 2.4)}</button>`;
    },
    dots(act, id, extra = '') {
      return `<button type="button" class="dots" data-act="${act}" data-id="${id}" ${extra} aria-label="${t('edit')}">${I('dots', 18)}</button>`;
    },
    ring(pct, size = 34, stroke = 2.6, label = '', cls = '') {
      const r = (size - stroke) / 2 - 1, c = 2 * Math.PI * r;
      const off = c * (1 - U.clamp(pct, 0, 100) / 100);
      return `<span class="ring ${cls}" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle class="ring-bg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"/><circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" style="--c:${c.toFixed(2)}"/></svg><b>${label}</b></span>`;
    },
    bar(pct, color = 'var(--orange)') {
      return `<div class="bar"><i style="width:${U.clamp(pct, 0, 100)}%;background:${color}"></i></div>`;
    },
    cardHead(title, right = '') { return `<div class="card-h"><h3>${title}</h3><div class="card-h-r">${right}</div></div>`; },
    empty(text) { return `<p class="empty">${text}</p>`; },
    seg(items, active, act) {
      return `<div class="seg glass-lite">${items.map(([v, l]) => `<button type="button" class="${v === active ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
    },
  };

  /* ---------- Modal ---------- */
  App.modal = function (html, { onMount, cls = '', onClose } = {}) {
    const root = document.getElementById('modal-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = `<div class="modal-backdrop"></div><div class="modal glass ${cls}" role="dialog" aria-modal="true">${html}</div>`;
    root.appendChild(wrap);
    const prevFocus = document.activeElement;
    requestAnimationFrame(() => wrap.classList.add('open'));
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      wrap.classList.remove('open');
      wrap.classList.add('closing');
      document.removeEventListener('keydown', onKey, true);
      setTimeout(() => wrap.remove(), 260);
      onClose && onClose();
      prevFocus && prevFocus.focus && prevFocus.focus({ preventScroll: true });
    };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    wrap.querySelector('.modal-backdrop').addEventListener('click', close);
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
    const m = wrap.querySelector('.modal');
    onMount && onMount(m, close);
    return close;
  };

  function fieldHtml(f) {
    const v = f.value ?? '';
    const lab = f.label ? `<span class="f-label">${f.label}</span>` : '';
    let input;
    switch (f.type) {
      case 'textarea':
        input = `<textarea name="${f.name}" rows="${f.rows || 3}" placeholder="${E(f.placeholder || '')}">${E(v)}</textarea>`; break;
      case 'select':
        input = `<select name="${f.name}">${f.options.map(([ov, ol]) => `<option value="${E(ov)}" ${String(ov) === String(v) ? 'selected' : ''}>${E(ol)}</option>`).join('')}</select>`; break;
      case 'chips':
        input = `<input type="hidden" name="${f.name}" value="${E(v)}"><div class="chips" data-field="${f.name}">${f.options.map(([ov, ol, col]) => `<button type="button" class="chip-opt ${String(ov) === String(v) ? 'on' : ''}" data-v="${E(ov)}">${col ? `<i class="dot" style="background:${col}"></i>` : ''}${E(ol)}</button>`).join('')}</div>`; break;
      case 'multi': {
        const arr = Array.isArray(v) ? v : String(v).split(',').filter(Boolean);
        input = `<input type="hidden" name="${f.name}" value="${E(arr.join(','))}"><div class="chips multi" data-mfield="${f.name}">${f.options.map(([ov, ol]) => `<button type="button" class="chip-opt ${arr.includes(String(ov)) ? 'on' : ''}" data-v="${E(ov)}">${E(ol)}</button>`).join('')}</div>`; break;
      }
      case 'range':
        input = `<div class="range-row"><input type="range" name="${f.name}" min="${f.min ?? 0}" max="${f.max ?? 100}" step="${f.step ?? 1}" value="${E(v)}"><output>${E(v)}${f.unit || ''}</output></div>`; break;
      default:
        input = `<input type="${f.type || 'text'}" name="${f.name}" value="${E(v)}" placeholder="${E(f.placeholder || '')}" ${f.required ? 'required' : ''} ${f.step ? `step="${f.step}"` : ''} ${f.min !== undefined ? `min="${f.min}"` : ''} autocomplete="off">`;
    }
    return `<label class="field ${f.half ? 'half' : ''}">${lab}${input}</label>`;
  }

  App.form = function ({ title, fields, submit, onSubmit, onDelete, onClose, extraHtml = '', introHtml = '', cls = '' }) {
    return App.modal(
      `<form class="mform" novalidate>
        <div class="modal-h"><h3>${title}</h3><button type="button" class="icon-btn" data-close aria-label="Close">${I('x', 16)}</button></div>
        ${introHtml}<div class="fields">${fields.map(fieldHtml).join('')}</div>${extraHtml}
        <div class="modal-f">${onDelete ? `<button type="button" class="btn ghost danger" data-del>${I('trash', 15)} ${t('delete')}</button>` : ''}<span class="sp"></span>
        <button type="button" class="btn ghost" data-close>${t('cancel')}</button><button type="submit" class="btn primary">${submit || t('save')}</button></div>
      </form>`,
      {
        cls, onClose,
        onMount(m, close) {
          const form = m.querySelector('form');
          const first = form.querySelector('input:not([type=hidden]),textarea,select');
          setTimeout(() => first && first.focus(), 60);
          m.querySelectorAll('.chips:not(.multi)').forEach((ch) => {
            ch.addEventListener('click', (e) => {
              const b = e.target.closest('.chip-opt'); if (!b) return;
              ch.querySelectorAll('.chip-opt').forEach((x) => x.classList.toggle('on', x === b));
              form.elements[ch.dataset.field].value = b.dataset.v;
            });
          });
          m.querySelectorAll('[data-mfield]').forEach((ch) => {
            ch.addEventListener('click', (e) => {
              const b = e.target.closest('.chip-opt'); if (!b) return;
              b.classList.toggle('on');
              form.elements[ch.dataset.mfield].value = [...ch.querySelectorAll('.on')].map((x) => x.dataset.v).join(',');
            });
          });
          m.querySelectorAll('input[type=range]').forEach((r) => {
            const f = fields.find((x) => x.name === r.name);
            r.addEventListener('input', () => (r.nextElementSibling.textContent = r.value + ((f && f.unit) || '')));
          });
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            const v = {};
            fields.forEach((f) => {
              const el = form.elements[f.name]; if (!el) return;
              v[f.name] = f.type === 'number' || f.type === 'range' ? Number(el.value) : f.type === 'multi' ? String(el.value).split(',').filter(Boolean) : String(el.value).trim();
            });
            const req = fields.find((f) => f.required && !v[f.name]);
            if (req) { const el = form.elements[req.name]; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); el.focus(); return; }
            if (onSubmit(v) !== false) close();
          });
          const del = m.querySelector('[data-del]');
          if (del) del.addEventListener('click', () => { onDelete(); close(); });
        },
      }
    );
  };

  App.confirm = function (text, okLabel) {
    return new Promise((res) => {
      let answered = false;
      App.modal(
        `<div class="modal-h"><h3>${t('sure')}</h3></div><p class="muted" style="margin:4px 0 18px">${text}</p>
         <div class="modal-f"><span class="sp"></span><button class="btn ghost" data-close>${t('cancel')}</button><button class="btn primary" data-ok>${okLabel || t('yes')}</button></div>`,
        {
          cls: 'small',
          onMount(m, close) { m.querySelector('[data-ok]').onclick = () => { answered = true; close(); res(true); }; },
          onClose() { if (!answered) res(false); },
        }
      );
    });
  };

  /* ---------- Toast ---------- */
  App.toast = function (msg, { undo, icon = 'sparkle' } = {}) {
    const root = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = 'toast glass';
    if (undo === true) undo = () => App.undo(true);
    el.innerHTML = `${I(icon, 16)}<span>${msg}</span>${undo ? `<button class="toast-undo">${t('undo')}</button>` : ''}`;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    const kill = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); };
    const tm = setTimeout(kill, undo ? 5000 : 2600);
    if (undo) el.querySelector('.toast-undo').onclick = () => { clearTimeout(tm); undo(); kill(); };
  };

  /* ---------- Confetti ---------- */
  App.confetti = function (amount = 160, origin) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas');
    c.className = 'confetti';
    const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    document.body.appendChild(c);
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    const cols = ['#e98b4b', '#ecaab4', '#8fb88a', '#f4d27a', '#9db7ec', '#c5a3ee', '#ffffff'];
    const ox = origin ? origin.x : innerWidth / 2, oy = origin ? origin.y : innerHeight * 0.35;
    const ps = Array.from({ length: amount }, () => {
      const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 9;
      return { x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, r: 4 + Math.random() * 6, c: cols[(Math.random() * cols.length) | 0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, sh: Math.random() < 0.5 };
    });
    let f = 0;
    (function loop() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach((p) => {
        p.vy += 0.28; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - f / 150);
        if (p.sh) ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else { ctx.beginPath(); ctx.arc(0, 0, p.r / 2.4, 0, 7); ctx.fill(); }
        ctx.restore();
      });
      if (++f < 150) requestAnimationFrame(loop); else c.remove();
    })();
  };

  /* ---------- Count-up numbers ---------- */
  App.countUp = function (root) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('[data-count]').forEach((el) => {
      const to = Number(el.dataset.count), from = Number(el.dataset.from || 0);
      const fmt = el.dataset.fmt === 'money' ? (n) => U.money(n) : (n) => Math.round(n);
      if (from === to || reduce) { el.textContent = fmt(to); return; }
      const t0 = performance.now(), dur = 900;
      (function step(now) {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(from + (to - from) * e);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  };

  /* ---------- Command palette ---------- */
  App.palette = function () {
    if (document.querySelector('.palette')) return;
    const cmds = [];
    App.TABS.forEach((tab, i) => cmds.push({ icon: App.TAB_ICONS[tab], label: t('goTo') + ' · ' + t('tab_' + tab), kb: i < 10 ? String((i + 1) % 10) : '', run: () => App.go(tab) }));
    cmds.push(
      { icon: 'plus', label: t('quickTask'), run: () => { App.go('work'); setTimeout(() => document.querySelector('#task-input')?.focus(), 400); } },
      { icon: 'wallet', label: t('quickExpense'), run: () => { App.go('money'); setTimeout(() => document.querySelector('#exp-amount')?.focus(), 400); } },
      { icon: 'bell', label: t('quickReminder'), run: () => App.act.addReminder() },
      { icon: 'cal', label: t('quickEvent'), run: () => App.act.addEvent && App.act.addEvent({ dataset: { date: S.ui.date } }) },
      { icon: 'timer', label: t('startFocus'), run: () => App.timer.open(true) },
      { icon: 'bell', label: t('notifications'), run: () => App.notifCenter() },
      { icon: 'music', label: t('music'), run: () => App.music.toggle() },
      { icon: 'sync', label: t('syncCal'), run: () => App.syncPanel() },
      { icon: 'gift', label: t('seeRecap') + ' · ' + t('weekly'), run: () => App.showRecap('week', App.U.weekStart(App.U.today())) },
      { icon: 'gift', label: t('seeRecap') + ' · ' + t('monthly'), run: () => App.showRecap('month', App.U.month(App.U.today())) },
      { icon: S.data.profile.theme === 'dark' ? 'sun' : 'moon', label: t('toggleTheme'), kb: 'D', run: () => App.toggleTheme() },
      { icon: 'globe', label: t('switchLang'), run: () => App.toggleLang() },
      { icon: 'gear', label: t('openSettings'), run: () => App.settings() },
      { icon: 'cmd', label: t('shortcuts'), kb: '?', run: () => App.shortcuts() },
    );
    App.modal(
      `<div class="pal-in">${I('search', 18)}<input placeholder="${t('paletteHint')}" autocomplete="off" spellcheck="false"><kbd>esc</kbd></div><ul class="pal-list"></ul>`,
      {
        cls: 'palette',
        onMount(m, close) {
          const inp = m.querySelector('input'), ul = m.querySelector('ul');
          let sel = 0, list = cmds;
          const draw = () => {
            ul.innerHTML = list.length
              ? list.map((c, i) => `<li class="${i === sel ? 'sel' : ''}" data-i="${i}">${I(c.icon || 'arrow', 16)}<span>${E(c.label)}</span>${c.kb ? `<kbd>${c.kb}</kbd>` : ''}</li>`).join('')
              : `<li class="none">${t('noResults')}</li>`;
            const s = ul.querySelector('.sel'); s && s.scrollIntoView({ block: 'nearest' });
          };
          const run = (c) => { if (!c) return; close(); setTimeout(c.run, 60); };
          inp.addEventListener('input', () => {
            const q = inp.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
            list = cmds.filter((c) => c.label.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q));
            sel = 0; draw();
          });
          inp.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') { sel = (sel + 1) % Math.max(1, list.length); draw(); e.preventDefault(); }
            if (e.key === 'ArrowUp') { sel = (sel - 1 + list.length) % Math.max(1, list.length); draw(); e.preventDefault(); }
            if (e.key === 'Enter') run(list[sel]);
          });
          ul.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) run(list[+li.dataset.i]); });
          ul.addEventListener('mousemove', (e) => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; draw(); } });
          draw();
          setTimeout(() => inp.focus(), 50);
        },
      }
    );
  };

  App.shortcuts = function () {
    const row = (k, l) => `<li><span>${l}</span><span>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join(' ')}</span></li>`;
    App.modal(
      `<div class="modal-h"><h3>${t('shortcuts')}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
      <ul class="kb-list">${row('1 … 0', t('kbTabs'))}${row('Ctrl K', t('kbPalette'))}${row('D', t('kbTheme'))}${row('← →', t('kbDays'))}${row('T', t('kbToday'))}${row('F', t('kbTimer'))}${row('Ctrl Z', t('kbUndo'))}${row('?', t('shortcuts'))}</ul>`,
      { cls: 'small' }
    );
  };

  /* ---------- Settings ---------- */
  App.settings = function () {
    const p = S.data.profile;
    const emojis = ['🌸', '🌿', '🍑', '🌙', '☀️', '🦋', '🍵', '🫧', '🐚', '🌷', '🍋', '🪴'];
    App.form({
      title: t('settings'),
      fields: [
        { name: 'name', label: t('yourName'), value: p.name },
        { name: 'emoji', label: t('avatar'), type: 'chips', value: p.emoji, options: emojis.map((e) => [e, e]) },
        { name: 'currency', label: t('currency'), type: 'select', value: p.currency, options: [['EUR', '€ Euro'], ['USD', '$ US Dollar'], ['GBP', '£ Pound'], ['CHF', 'CHF Franc'], ['CAD', '$ CAD'], ['XOF', 'CFA Franc'], ['MAD', 'MAD Dirham']], half: true },
        { name: 'waterGoal', label: t('waterGoal'), type: 'number', value: p.waterGoal, min: 1, half: true },
        { name: 'fitGoal', label: t('fitGoal'), type: 'number', value: p.fitGoal, min: 10, step: 10 },
      ],
      extraHtml: `<div class="settings-data"><span class="f-label">${t('data')}</span><p class="muted small">${t('dataHint')}</p>
        <div class="btn-row"><button type="button" class="btn ghost" data-x="export">${I('download', 15)} ${t('exportData')}</button>
        <button type="button" class="btn ghost" data-x="import">${I('upload', 15)} ${t('importData')}</button>
        <button type="button" class="btn ghost" data-x="install">${I('download', 15)} ${t('installApp')}</button>
        <button type="button" class="btn ghost danger" data-x="empty">${I('trash', 15)} ${t('startEmpty')}</button></div></div>`,
      onSubmit(v) {
        Object.assign(p, { name: v.name, emoji: v.emoji || p.emoji, currency: v.currency, waterGoal: U.clamp(v.waterGoal || 8, 1, 20), fitGoal: v.fitGoal || 150 });
        App.renderShell(); App.commit();
      },
    });
    const m = document.querySelector('.modal-wrap:last-child .modal');
    m.querySelector('[data-x=export]').onclick = () => App.exportData();
    m.querySelector('[data-x=import]').onclick = () => App.importData();
    m.querySelector('[data-x=install]').onclick = () => { document.querySelector('.modal-wrap:last-child [data-close]').click(); setTimeout(() => App.installApp(), 250); };
    m.querySelector('[data-x=empty]').onclick = async () => {
      if (await App.confirm(t('confirmEmpty'))) { const keep = S.data.profile; S.data = App.seed(keep.lang); S.data.profile = keep; App.commit(); App.renderShell(); App.toast(t('emptied'), { undo: true }); }
    };
  };


  /* Download when allowed; always offer Copy too (sandboxed hosts block downloads) */
  App.download = function (name, text, type = 'application/json') {
    App.modal(
      `<div class="modal-h"><h3>${E(name)}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
       <textarea class="export-box" rows="8" readonly>${E(text)}</textarea>
       <div class="modal-f"><span class="muted small" data-msg></span><span class="sp"></span>
       <button class="btn ghost" data-copy>${I('copy', 15)} ${t('copy')}</button>
       <button class="btn primary" data-dl>${I('download', 15)} ${t('downloadFile')}</button></div>`,
      {
        onMount(m) {
          const msg = m.querySelector('[data-msg]');
          m.querySelector('[data-copy]').onclick = async () => {
            try { await navigator.clipboard.writeText(text); msg.textContent = t('copied2'); }
            catch (e) { const ta = m.querySelector('textarea'); ta.select(); msg.textContent = t('selectCopy'); }
          };
          m.querySelector('[data-dl]').onclick = () => {
            try {
              const a = document.createElement('a');
              a.href = URL.createObjectURL(new Blob([text], { type }));
              a.download = name; document.body.appendChild(a); a.click();
              setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
              msg.textContent = t('dlHint');
            } catch (e) { msg.textContent = t('dlHint'); }
          };
        },
      }
    );
  };
  App.exportData = () => App.download('lumen-backup-' + U.today() + '.json', JSON.stringify(S.data, null, 2));
  App.importData = function () {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'application/json,.json';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      f.text().then((txt) => {
        try {
          const d = JSON.parse(txt);
          if (!d || d.v !== 2 || !d.profile || !d.schedule || !d.care) throw new Error('bad');
          S.data = d; S.save(); App.toast(t('imported')); setTimeout(() => location.reload(), 500);
        } catch (e) { App.toast(t('importFail'), { icon: 'x' }); }
      });
    };
    inp.click();
  };

  /* ---------- Focus timer (floating) ---------- */
  const TM = (App.timer = { mode: 'focus', total: 25 * 60, left: 25 * 60, running: false, iv: null, sessions: 0, panel: false });
  const MODES = ['focus', 'short', 'long'];
  const dur = (m) => { const tm = S.data.profile.timer || (S.data.profile.timer = { focus: 25, short: 5, long: 15 }); return tm[m] || { focus: 25, short: 5, long: 15 }[m]; };
  App.addStrings({ minAbbr: ['min', 'min'], durationOf: ['Duration', 'Durée'], lessTime: ['−1 min (Shift: −5)', '−1 min (Maj : −5)'], moreTime: ['+1 min (Shift: +5)', '+1 min (Maj : +5)'], emptied: ['Everything cleared', 'Tout a été vidé'], next: ['Next', 'Suivant'], kbUndo: ['Undo / redo', 'Annuler / rétablir'] });
  const mmss = (s) => U.pad(Math.floor(s / 60)) + ':' + U.pad(s % 60);
  TM.render = function () {
    const el = document.getElementById('timer');
    if (!el) return;
    const pct = 100 * (1 - TM.left / TM.total);
    el.classList.toggle('running', TM.running);
    el.classList.toggle('open', TM.panel);
    el.innerHTML = `
      <button class="fab glass" data-t="toggle" aria-label="${t('focusTimer')}">${App.h.ring(pct, 30, 2.4, '', 'fab-ring')}${TM.running || TM.left < TM.total ? `<span class="fab-time">${mmss(TM.left)}</span>` : I('timer', 18)}</button>
      <div class="timer-panel glass" aria-hidden="${!TM.panel}">
        <div class="tp-modes">${MODES.map((m) => `<button class="${m === TM.mode ? 'on' : ''}" data-t="mode" data-m="${m}">${t({ focus: 'focus', short: 'shortBreak', long: 'longBreak' }[m])}</button>`).join('')}</div>
        <div class="tp-ring">${App.h.ring(pct, 150, 6, `<span class="tp-time">${mmss(TM.left)}</span>`, 'big-ring')}</div>
        <div class="tp-dur"><span class="muted small">${t('durationOf')}</span>
          <div class="stepper"><button class="step-btn" data-t="dec" title="${t('lessTime')}" aria-label="${t('lessTime')}">${I('minus', 14, 2.4)}</button>
          <input type="number" class="tp-in" min="1" max="180" value="${dur(TM.mode)}" aria-label="${t('durationOf')}"><span class="muted small">${t('minAbbr')}</span>
          <button class="step-btn" data-t="inc" title="${t('moreTime')}" aria-label="${t('moreTime')}">${I('plus', 14, 2.4)}</button></div></div>
        <div class="tp-ctrl"><button class="btn ghost round" data-t="reset" aria-label="${t('reset')}" title="${t('reset')}">${I('reset', 16)}</button>
        <button class="btn primary round big" data-t="play">${TM.running ? I('pause', 18) : I('play', 18)}</button>
        <button class="btn ghost round" data-t="skip" aria-label="skip" title="${t('next')}">${I('right', 16)}</button></div>
        <p class="muted small center">${t('sessionsToday', { n: TM.sessions })}</p>
      </div>`;
  };
  TM.tick = function () {
    TM.left--;
    if (TM.left <= 0) {
      TM.stop(); TM.left = 0;
      const wasFocus = TM.mode === 'focus';
      if (wasFocus) TM.sessions++;
      App.beep(); App.toast(wasFocus ? t('focusDone') : t('breakDone'), { icon: 'timer' });
      if (wasFocus) App.confetti(90, { x: innerWidth - 60, y: innerHeight - 60 });
      TM.setMode(wasFocus ? 'short' : 'focus');
    }
    TM.renderLight();
  };
  TM.renderLight = function () {
    const el = document.getElementById('timer'); if (!el) return;
    const pct = 100 * (1 - TM.left / TM.total);
    el.querySelectorAll('.ring-fg').forEach((c) => (c.style.strokeDashoffset = (parseFloat(c.style.getPropertyValue('--c')) * (1 - pct / 100)).toFixed(2)));
    el.querySelectorAll('.fab-time,.tp-time').forEach((x) => (x.textContent = mmss(TM.left)));
    document.title = TM.running ? mmss(TM.left) + ' · Lumen' : 'Lumen — Planner';
  };
  TM.start = function () { if (TM.running) return; TM.running = true; TM.iv = setInterval(TM.tick, 1000); TM.render(); };
  TM.stop = function () { TM.running = false; clearInterval(TM.iv); TM.render(); document.title = 'Lumen — Planner'; };
  TM.setMode = function (m) { TM.stop(); TM.mode = m; TM.total = TM.left = dur(m) * 60; TM.render(); };
  /* change the current mode's duration; keeps elapsed time when the timer has started */
  TM.setDuration = function (min) {
    min = U.clamp(Math.round(min) || 1, 1, 180);
    const old = dur(TM.mode);
    S.data.profile.timer[TM.mode] = min; S.save();
    const elapsed = TM.total - TM.left;
    TM.total = min * 60;
    TM.left = Math.max(1, TM.total - elapsed);
    if (elapsed === 0) TM.left = TM.total;
    if (old !== min) { const inp = document.querySelector('#timer .tp-in'); if (inp && document.activeElement !== inp) inp.value = min; TM.renderLight(); }
  };
  document.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('#timer .tp-in')) { TM.setDuration(+e.target.value); TM.render(); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches && e.target.matches('#timer .tp-in')) { TM.setDuration(+e.target.value); TM.render(); } });
  TM.open = function (start) { TM.panel = true; TM.render(); if (start) TM.start(); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#timer [data-t]');
    if (!b) { if (TM.panel && !e.target.closest('#timer')) { TM.panel = false; TM.render(); } return; }
    const a = b.dataset.t;
    if (a === 'toggle') { TM.panel = !TM.panel; TM.render(); }
    if (a === 'play') TM.running ? TM.stop() : TM.start();
    if (a === 'reset') TM.setMode(TM.mode);
    if (a === 'mode') TM.setMode(b.dataset.m);
    if (a === 'inc' || a === 'dec') { TM.setDuration(dur(TM.mode) + (a === 'inc' ? 1 : -1) * (e.shiftKey ? 5 : 1)); const inp = document.querySelector('#timer .tp-in'); if (inp) inp.value = dur(TM.mode); }
    if (a === 'skip') { const i = MODES.indexOf(TM.mode); TM.setMode(MODES[(i + 1) % 3]); }
  });

  App.beep = function () {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.18, 0.36].forEach((d, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = [660, 880, 990][i];
        g.gain.setValueAtTime(0.0001, ac.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.2, ac.currentTime + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d + 0.5);
        o.connect(g).connect(ac.destination); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + 0.55);
      });
    } catch (e) { /* no audio */ }
  };
})();
