/* Lumen — Notebook: pages, rich text, and a drawing layer (pencil / marker / eraser) */
(function () {
  const { U, S, t, h } = App;
  const I = App.icon, E = U.esc;

  App.addStrings({
    pages: ['Pages', 'Pages'], untitled: ['Untitled', 'Sans titre'], startWriting: ['Start writing…', 'Commence à écrire…'],
    m_type: ['Type', 'Texte'], m_pencil: ['Pencil', 'Crayon'], m_marker: ['Marker', 'Surligneur'], m_eraser: ['Eraser', 'Gomme'],
    deletePage: ['Delete page', 'Supprimer la page'], exportPage: ['Export as HTML', 'Exporter en HTML'], clearInk: ['Clear drawing', 'Effacer le dessin'],
    noPages: ['No pages yet', 'Aucune page'], words: ['{n} words', '{n} mots'], edited: ['Edited {d}', 'Modifié {d}'],
    searchPages: ['Search pages…', 'Rechercher…'], paper: ['Paper', 'Papier'], lined: ['Lined', 'Lignée'], dotted: ['Dotted', 'Pointillée'], plain: ['Plain', 'Unie'],
  });

  const COLORS = ['#1d1b19', '#e9833f', '#d9567a', '#4a76c9', '#5f9e5a'];
  let mode = 'type', ink = COLORS[0];

  const strip = (html) => { const d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent || ''; };
  const page = () => S.data.pages.find((p) => p.id === S.ui.page);

  App.views.notebook = {
    render() {
      const pages = [...S.data.pages].sort((a, b) => b.updated - a.updated);
      let p = page() || pages[0];
      S.ui.page = p && p.id;
      const tb = (cmd, label, title, arg = '') => `<button type="button" class="tb" data-cmd="${cmd}" data-arg="${arg}" title="${title || cmd}">${label}</button>`;
      return `<div class="nb">
        <aside class="card glass nb-side" style="--i:0">
          ${h.cardHead(t('pages'), h.plus('newPage'))}
          <div class="nb-pages">${pages.length ? pages.map((x) => `<button class="nb-page ${p && x.id === p.id ? 'sel' : ''}" data-act="pickPage" data-id="${x.id}">
            <span class="np-t">${E(x.title || t('untitled'))}</span><span class="np-d">${U.short(U.key(new Date(x.updated)))}</span>
            <span class="np-x">${E(strip(x.html).slice(0, 60))}</span></button>`).join('') : h.empty(t('noPages'))}</div>
        </aside>
        ${p ? `<section class="nb-main" style="--i:1">
          <div class="card glass nb-toolbar">
            <div class="tb-row">
              <div class="seg modes">${['type', 'pencil', 'marker', 'eraser'].map((m) => `<button type="button" class="${m === mode ? 'on' : ''}" data-mode="${m}">${I(m, 15)} <span>${t('m_' + m)}</span></button>`).join('')}</div>
              <div class="swatches ${mode === 'pencil' || mode === 'marker' ? '' : 'dim'}">${COLORS.map((c) => `<button type="button" class="sw ${c === ink ? 'on' : ''}" data-ink="${c}" style="--c:${c}"></button>`).join('')}</div>
              <span class="sp"></span>
              <select class="paper-sel" data-paper title="${t('paper')}">${['lined', 'dotted', 'plain'].map((x) => `<option value="${x}" ${(p.paper || 'lined') === x ? 'selected' : ''}>${t(x)}</option>`).join('')}</select>
            </div>
            <div class="tb-row fmt">
              ${tb('formatBlock', 'H1', 'Heading 1', 'h1')}${tb('formatBlock', 'H2', 'Heading 2', 'h2')}${tb('formatBlock', 'Aa', 'Text', 'p')}
              <i class="sep"></i>${tb('bold', '<b>B</b>', 'Bold')}${tb('italic', '<i>I</i>', 'Italic')}${tb('underline', '<u>U</u>', 'Underline')}${tb('strikeThrough', '<s>S</s>', 'Strike')}
              <i class="sep"></i>${tb('insertUnorderedList', I('list', 16), 'Bullets')}${tb('insertOrderedList', I('ol', 16), 'Numbers')}${tb('checklist', I('checklist', 16), 'Checklist')}${tb('insertHorizontalRule', I('hr', 16), 'Divider')}
              <i class="sep"></i>${tb('foreColor', `<span class="fc" style="color:#e9833f">A</span>`, 'Text color', '#e9833f')}${tb('hiliteColor', I('highlight', 16), 'Highlight', '#fde7a8')}${tb('removeFormat', I('clear', 16), 'Clear format')}
              <span class="sp"></span>${tb('undo', I('undo', 16), 'Undo')}${tb('redo', I('redo', 16), 'Redo')}
              <button type="button" class="tb" data-more title="More">${I('dots', 16)}</button>
            </div>
          </div>
          <div class="paper glass paper-${p.paper || 'lined'} mode-${mode}">
            <input class="pg-title" value="${E(p.title)}" placeholder="${t('untitled')}" maxlength="120">
            <div class="pg-meta muted small"><span class="wc">${t('words', { n: strip(p.html).split(/\s+/).filter(Boolean).length })}</span> · ${t('edited', { d: U.short(U.key(new Date(p.updated))) })}</div>
            <div class="pg-body" contenteditable="true" data-ph="${t('startWriting')}">${p.html || ''}</div>
            <canvas class="ink"></canvas>
          </div>
        </section>` : ''}
      </div>`;
    },
    mount(root) {
      const p = page(); if (!p) return;
      const title = root.querySelector('.pg-title'), body = root.querySelector('.pg-body'), paper = root.querySelector('.paper');
      const cv = root.querySelector('canvas.ink'), ctx = cv.getContext('2d');
      let saveT;
      const persist = (now) => {
        clearTimeout(saveT);
        const doIt = () => {
          p.title = title.value; p.html = body.innerHTML; p.updated = Date.now(); S.save();
          const side = root.querySelector(`.nb-page[data-id="${p.id}"]`);
          if (side) { side.querySelector('.np-t').textContent = p.title || t('untitled'); side.querySelector('.np-x').textContent = strip(p.html).slice(0, 60); }
          root.querySelector('.wc').textContent = t('words', { n: strip(p.html).split(/\s+/).filter(Boolean).length });
        };
        now ? doIt() : (saveT = setTimeout(doIt, 350));
      };
      title.addEventListener('input', () => persist());
      title.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); body.focus(); } });
      body.addEventListener('input', () => persist());
      body.addEventListener('click', (e) => {
        const li = e.target.closest('.checklist li');
        if (li && e.offsetX < 26) { li.classList.toggle('done'); persist(); }
      });
      if (!p.html && !p.title) setTimeout(() => title.focus(), 120);

      /* toolbar */
      root.querySelectorAll('.tb[data-cmd]').forEach((b) => {
        b.addEventListener('mousedown', (e) => e.preventDefault());
        b.addEventListener('click', () => {
          const cmd = b.dataset.cmd, arg = b.dataset.arg || null;
          if (mode !== 'type') setMode('type');
          body.focus();
          if (cmd === 'checklist') {
            document.execCommand('insertHTML', false, '<ul class="checklist"><li>' + (window.getSelection().toString() || '&#8203;') + '</li></ul>');
          } else if (cmd === 'formatBlock') {
            document.execCommand('formatBlock', false, '<' + arg + '>');
          } else {
            try { document.execCommand('styleWithCSS', false, cmd === 'hiliteColor' || cmd === 'foreColor'); } catch (e) { /* noop */ }
            document.execCommand(cmd, false, arg);
          }
          persist();
        });
      });
      root.querySelector('[data-more]').addEventListener('click', () => {
        App.modal(`<div class="modal-h"><h3>${E(p.title || t('untitled'))}</h3><button class="icon-btn" data-close>${I('x', 16)}</button></div>
          <div class="menu-list"><button class="menu-i" data-m="export">${I('download', 16)} ${t('exportPage')}</button>
          <button class="menu-i" data-m="ink">${I('eraser', 16)} ${t('clearInk')}</button>
          <button class="menu-i danger" data-m="del">${I('trash', 16)} ${t('deletePage')}</button></div>`, {
          cls: 'small',
          onMount(m, close) {
            m.querySelector('[data-m=export]').onclick = () => {
              close();
              App.download((p.title || 'page').replace(/[^\w\- ]+/g, '') + '.html', `<!doctype html><meta charset="utf-8"><title>${E(p.title)}</title><body style="font-family:system-ui;max-width:720px;margin:40px auto;line-height:1.6"><h1>${E(p.title)}</h1>${p.html}${p.ink ? `<img src="${p.ink}" style="max-width:100%">` : ''}</body>`, 'text/html');
            };
            m.querySelector('[data-m=ink]').onclick = () => { close(); p.ink = ''; ctx.clearRect(0, 0, cv.width, cv.height); S.save(); };
            m.querySelector('[data-m=del]').onclick = () => {
              close();
              const L = S.data.pages, i = L.indexOf(p); L.splice(i, 1); S.ui.page = null; App.commit();
              App.toast(t('deleted'), { undo: true });
            };
          },
        });
      });
      root.querySelector('[data-paper]').addEventListener('change', (e) => { p.paper = e.target.value; S.save(); paper.className = paper.className.replace(/paper-\w+/, 'paper-' + p.paper); });

      /* drawing layer */
      const dpr = Math.min(2, devicePixelRatio || 1);
      let first = true;
      const size = () => {
        const w = paper.clientWidth, hgt = Math.max(paper.scrollHeight, 640);
        if (!first && cv.width === Math.round(w * dpr) && cv.height >= Math.round(hgt * dpr)) return;
        const snap = first ? p.ink : cv.toDataURL();
        first = false;
        cv.width = Math.round(w * dpr); cv.height = Math.round(hgt * dpr);
        cv.style.width = w + 'px'; cv.style.height = hgt + 'px';
        if (snap) { const img = new Image(); img.onload = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, 0, 0); }; img.src = snap; }
      };
      size();
      const ro = new ResizeObserver(() => size()); ro.observe(paper);
      App._nbCleanup = () => ro.disconnect();

      let drawing = false, last = null, inkT;
      const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, p: e.pressure || 0.5 }; };
      cv.addEventListener('pointerdown', (e) => {
        if (mode === 'type') return;
        drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (mode === 'eraser') { ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.lineWidth = 22 * dpr; }
        else if (mode === 'marker') { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.28; ctx.strokeStyle = ink; ctx.lineWidth = 16 * dpr; }
        else { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * dpr; }
        ctx.beginPath(); ctx.moveTo(last.x, last.y);
      });
      cv.addEventListener('pointermove', (e) => {
        if (!drawing) return;
        const pt = pos(e);
        if (mode === 'pencil') ctx.lineWidth = (1.4 + pt.p * 2.2) * dpr;
        const mx = (last.x + pt.x) / 2, my = (last.y + pt.y) / 2;
        ctx.quadraticCurveTo(last.x, last.y, mx, my);
        if (mode === 'marker') { ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx, my); } else { ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx, my); }
        last = pt;
      });
      const end = () => {
        if (!drawing) return; drawing = false;
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        clearTimeout(inkT); inkT = setTimeout(() => { p.ink = cv.toDataURL('image/png'); p.updated = Date.now(); S.save(); }, 300);
      };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

      const setMode = (m) => {
        mode = m;
        root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
        paper.className = paper.className.replace(/mode-\w+/, 'mode-' + m);
        root.querySelector('.swatches').classList.toggle('dim', !(m === 'pencil' || m === 'marker'));
      };
      root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
      root.querySelectorAll('[data-ink]').forEach((b) => b.addEventListener('click', () => {
        ink = b.dataset.ink; root.querySelectorAll('[data-ink]').forEach((x) => x.classList.toggle('on', x === b));
        if (mode === 'type' || mode === 'eraser') setMode('pencil');
      }));
    },
    unmount() { App._nbCleanup && App._nbCleanup(); },
  };

  const A = App.act;
  A.pickPage = (el) => { S.ui.page = el.dataset.id; App.render(false); };
  A.newPage = () => {
    const p = { id: U.uid(), title: '', html: '', ink: '', updated: Date.now(), paper: 'lined' };
    S.data.pages.push(p); S.ui.page = p.id; mode = 'type'; App.commit();
  };
})();
