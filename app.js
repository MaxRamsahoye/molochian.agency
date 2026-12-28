// Switches between the Codex and Labyrinth views, and drives the spiral.
// Every entry lives in index.html: add an <article class="entry"> there and it joins both views.
(() => {
  const root = document.documentElement;
  const timeline = document.getElementById('timeline');
  const hero = document.querySelector('.hero');
  const interlude = document.getElementById('interlude');
  const spiral = document.querySelector('.spiral');
  const entries = [...document.querySelectorAll('.entry')];
  const back = document.getElementById('back');
  const deeper = document.getElementById('deeper');
  const narrow = matchMedia('(max-width: 820px)');
  const themeButton = document.querySelector('.theme');
  let current = 0;

  const recall = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const remember = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

  // Reserve each timeline image's space before it loads, so the page never shifts under the reader.
  // Uses the width and height written in index.html; 560 matches the max-height in style.css.
  document.querySelectorAll('.voices img').forEach((img) => {
    const w = Number(img.getAttribute('width'));
    const h = Number(img.getAttribute('height'));
    if (w && h) img.style.width = `${Math.min(w, 560 * w / h)}px`;
  });

  // Space the years evenly along the spiral. These numbers match the drawing in index.html.
  const point = (u) => {
    const r = 44.5 - 30.5 * u;
    const a = -Math.PI / 2 + 4.5 * Math.PI * u;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  };
  const steps = 2000;
  const length = [0];
  for (let k = 1; k <= steps; k++) {
    const [x0, y0] = point((k - 1) / steps);
    const [x1, y1] = point(k / steps);
    length.push(length[k - 1] + Math.hypot(x1 - x0, y1 - y0));
  }
  const nodes = entries.map((entry, i) => {
    const target = length[steps] * i / Math.max(1, entries.length - 1);
    const k = length.findIndex((l) => l >= target - 1e-6);
    const [x, y] = point(k / steps);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = entry.dataset.label;
    button.setAttribute('aria-label', `${entry.dataset.label}: ${entry.querySelector('h3').textContent}`);
    button.style.left = `${(x + 3) / 1.06}%`;
    button.style.top = `${(y + 3) / 1.06}%`;
    button.addEventListener('click', () => go(i, true));
    spiral.append(button);
    return button;
  });

  const isLabyrinth = () => root.dataset.view === 'labyrinth';

  function url(hash) {
    const u = new URL(location.href);
    if (isLabyrinth()) u.searchParams.set('view', 'labyrinth');
    else u.searchParams.delete('view');
    if (hash !== undefined) u.hash = hash;
    history.replaceState(null, '', u);
  }

  function show(i) {
    current = Math.max(0, Math.min(entries.length - 1, i));
    entries.forEach((e, k) => e.classList.toggle('current', k === current));
    nodes.forEach((n, k) => n.setAttribute('aria-current', String(k === current)));
    back.disabled = current === 0;
    deeper.disabled = current === entries.length - 1;
  }

  function go(i, fromSpiral) {
    show(i);
    url(entries[current].id);
    const top = entries[current].getBoundingClientRect().top;
    if (fromSpiral ? narrow.matches : top < 0) entries[current].scrollIntoView();
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  }

  function setView(view) {
    root.dataset.view = view;
    // Each view remembers its own theme; both start dark.
    setTheme(recall(`theme-${view}`) || 'dark');
    // The labyrinth opens the page; the codex timeline follows the introduction.
    (view === 'labyrinth' ? hero : interlude).after(timeline);
    document.querySelectorAll('[data-set-view]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.setView === view)));
  }

  function fromHash() {
    const i = entries.findIndex((e) => e.id === location.hash.slice(1));
    if (i >= 0) show(i);
    return i >= 0;
  }

  back.addEventListener('click', () => go(current - 1));
  deeper.addEventListener('click', () => go(current + 1));

  document.querySelectorAll('[data-set-view]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.setView !== root.dataset.view) toggleView();
  }));

  function toggleTheme() {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    remember(`theme-${root.dataset.view}`, root.dataset.theme);
  }
  themeButton.addEventListener('click', toggleTheme);

  // Change view without losing the reader's place: same section, or same timeline entry.
  function toggleView() {
    const line = innerHeight / 3;
    const here = (el) => { const r = el.getBoundingClientRect(); return r.height && r.top <= line && r.bottom > line; };
    let place = (scrollY > 40 && [...document.querySelectorAll('main > section')].find(here)) || hero;
    // At the top of the alt view, an entry opened in the labyrinth counts as the reader's place.
    if (place === timeline || (place === hero && isLabyrinth() && current > 0)) {
      const i = isLabyrinth() ? current : entries.findIndex(here);
      if (i >= 0) { show(i); place = entries[i]; }
    }
    setView(isLabyrinth() ? 'codex' : 'labyrinth');
    url(place.matches('.entry') ? place.id : '');
    if (place === hero) scrollTo({ top: 0, behavior: 'instant' });
    else place.scrollIntoView({ behavior: 'instant' });
  }

  // Keyboard shortcuts: T changes the theme, V changes the view.
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const key = e.key.toLowerCase();
    if (key === 't') toggleTheme();
    if (key === 'v') toggleView();
  });

  addEventListener('hashchange', () => {
    if (fromHash() && isLabyrinth()) entries[current].scrollIntoView();
  });

  // The script in the page's <head> has already chosen the view and theme.
  show(0);
  const linked = fromHash();
  setView(root.dataset.view);
  if (linked) entries[current].scrollIntoView({ behavior: 'instant' });

  // Reading progress bar. Click or drag it to move through the page.
  const bar = document.querySelector('.progress');
  const fill = bar.querySelector('.fill');
  const range = () => Math.max(0, root.scrollHeight - innerHeight);
  let queued = false;

  // One mark per timeline entry, where the bar will have filled to when that entry is reached.
  const marks = entries.map((entry, i) => {
    const el = document.createElement('div');
    el.className = 'date';
    el.dataset.entry = i;
    el.append(document.createElement('span'));
    bar.append(el);
    return { el, at: 0, labelledBy: -1 };
  });
  function placeMarks() {
    if (isLabyrinth()) return;
    const gap = narrow.matches ? 38 : 15; // the least room a label needs before the next
    let last = -Infinity;
    let labelled = -1;
    marks.forEach((m, i) => {
      const top = entries[i].getBoundingClientRect().top + scrollY - 8;
      m.at = range() ? Math.max(0, Math.min(1, top / range())) : 0;
      const y = m.at * innerHeight;
      const text = entries[i].dataset.label;
      const repeat = labelled >= 0 && text === entries[labelled].dataset.label;
      const show = !repeat && y - last >= gap;
      if (show) { last = y; labelled = i; }
      m.labelledBy = repeat ? labelled : -1;
      m.el.style.top = `${m.at * 100}%`;
      m.el.classList.toggle('labelled', show);
      m.el.firstChild.textContent = show ? text : '';
    });
  }

  function draw() {
    queued = false;
    const done = range() ? Math.max(0, Math.min(1, scrollY / range())) : 0;
    fill.style.transform = `scaleY(${done})`;
    const now = marks.findLastIndex((m) => m.at <= done + 1e-4);
    marks.forEach((m, i) => m.el.classList.toggle('now', i === now || (now >= 0 && i === marks[now].labelledBy)));
  }
  const redraw = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

  const moveTo = (y) => scrollTo({
    top: Math.max(0, Math.min(1, y / innerHeight)) * range(),
    behavior: 'instant',
  });
  bar.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const date = e.target.closest('.date');
    if (date) { entries[date.dataset.entry].scrollIntoView({ behavior: 'instant' }); return; }
    bar.setPointerCapture(e.pointerId);
    bar.classList.add('dragging');
    moveTo(e.clientY);
  });
  bar.addEventListener('pointermove', (e) => { if (bar.classList.contains('dragging')) moveTo(e.clientY); });
  bar.addEventListener('lostpointercapture', () => bar.classList.remove('dragging'));

  root.classList.add('custom-bar');
  addEventListener('scroll', redraw, { passive: true });
  const refresh = () => { placeMarks(); redraw(); };
  addEventListener('resize', refresh);
  new ResizeObserver(refresh).observe(document.body);
  refresh();
})();
