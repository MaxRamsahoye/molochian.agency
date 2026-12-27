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
  let current = 0;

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

  function setView(view) {
    root.dataset.view = view;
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
    if (b.dataset.setView === root.dataset.view) return;
    const inTimeline = timeline.contains(b);
    setView(b.dataset.setView);
    url(inTimeline || isLabyrinth() ? undefined : '');
    try { localStorage.setItem('view', root.dataset.view); } catch {}
    (inTimeline ? timeline : document.body).scrollIntoView({ behavior: 'instant' });
    document.querySelector(`.bar [data-set-view="${root.dataset.view}"]`).focus({ preventScroll: true });
  }));

  addEventListener('hashchange', () => {
    if (fromHash() && isLabyrinth()) entries[current].scrollIntoView();
  });

  let saved = null;
  try { saved = localStorage.getItem('view'); } catch {}
  const asked = new URLSearchParams(location.search).get('view');
  const start = (asked || saved) === 'labyrinth' ? 'labyrinth' : 'codex';
  show(0);
  const linked = fromHash();
  setView(start);
  if (linked) entries[current].scrollIntoView({ behavior: 'instant' });
})();
