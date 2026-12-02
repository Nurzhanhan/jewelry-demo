(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = n => n ? n.toLocaleString('ru-RU') + ' ₸' : 'Цена по запросу';
  const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const mem = {};
  const get = k => { try { return JSON.parse(localStorage.getItem('carat_' + k)) || []; } catch { return mem[k] || []; } };
  const set = (k, v) => { mem[k] = v; try { localStorage.setItem('carat_' + k, JSON.stringify(v)); } catch {} count(); };
  const has = (k, id) => get(k).some(i => i.id === id);
  function count() { $$('[data-n]').forEach(b => { b.textContent = get(b.dataset.n).length || ''; }); }

  const root = document.documentElement, body = document.body, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = matchMedia('(max-width:900px)');
  const clamp = n => Math.min(1, Math.max(0, n));

  const burger = $('.burger'), head = $('.head');
  const menu = on => { body.classList.toggle('menu', on); burger.setAttribute('aria-expanded', on); };
  burger.addEventListener('click', () => menu(!body.classList.contains('menu')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('menu')) { menu(false); burger.focus(); } });
  small.addEventListener('change', () => menu(false));

  // Headings rise word by word.
  $$('.split').forEach(h => {
    let n = 0;
    const words = h.textContent.trim().split(/[ \n]+/);
    h.replaceChildren(...words.flatMap((w, i) => { const o = el('span', { className: 'w' }, el('span', { textContent: w })); o.style.setProperty('--n', n++); return i ? [' ', o] : [o]; }));
  });
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv,.split,.open,[data-see]').forEach(e => seen.observe(e));

  // Clips load shortly before they appear and stop when they leave the screen.
  const clips = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
    if (!on) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    if (calm) v.controls = !v.closest('a'); else v.play().catch(() => {});
  }), { rootMargin: '15% 10%' });
  $$('video[data-src]').forEach(v => clips.observe(v));

  const film = $('#film');
  if (film) {
    const b = $('.pause'); let held = calm;
    const pick = () => {
      const tall = matchMedia('(max-aspect-ratio:4/5)').matches, u = tall ? film.dataset.tall : film.dataset.wide;
      if (film.dataset.now === u) return;
      film.dataset.now = u; if (tall) film.poster = film.dataset.tallPoster; film.src = u; if (held) film.pause(); else film.play().catch(() => {});
    };
    const paint = () => { b.setAttribute('aria-pressed', held); b.setAttribute('aria-label', held ? 'Включить видео' : 'Остановить видео'); $('path', b).setAttribute('d', held ? 'M9 6l9 6-9 6z' : 'M9 6v12M15 6v12'); };
    if (calm) film.autoplay = false;
    b.addEventListener('click', () => { held = !held; held ? film.pause() : film.play(); paint(); });
    new IntersectionObserver(([e]) => { if (!held) e.isIntersecting ? film.play().catch(() => {}) : film.pause(); }).observe(film);
    addEventListener('resize', pick); pick(); paint();
  }

  const flags = root.classList;
  if (flags.contains('intro')) {
    const skip = () => flags.add('skip-intro'), late = e => e.target.classList.contains('curtain') && e.animationName === 'lift' && e.target.remove();
    $('.curtain').addEventListener('animationend', late); ['click', 'keydown', 'wheel', 'touchmove'].forEach(t => addEventListener(t, skip, { once: true, passive: true }));
  }

  // Scroll effects glide towards the scroll position, so even a notched mouse wheel looks smooth.
  const hero = $('[data-hero]'), live = $('[data-live]'), track = live && $('.track', live), parts = [];
  let far = 0, room = 0, last = scrollY, busy = false;
  if (hero) parts.push({ to: () => clamp(scrollY / (hero.offsetHeight - innerHeight)), put: v => hero.style.setProperty('--p', v) });
  if (live) parts.push({ to: () => far ? clamp((scrollY - live.offsetTop) / room) : 0, put: v => { live.style.setProperty('--p', v); track.style.transform = far ? `translate3d(${(-far * v).toFixed(1)}px,0,0)` : ''; } });
  $$('[data-p]').forEach(e => parts.push({ to: () => { const r = e.getBoundingClientRect(); return clamp((innerHeight - r.top) / (innerHeight + r.height)); }, put: v => e.style.setProperty('--p', v) }));
  let before = 0;
  function frame(now) {
    const k = calm ? 1 : 1 - Math.exp(-Math.min(64, now - before || 16) / 190); before = now; let more = false;
    parts.forEach(p => { const t = p.to(); if (p.v === undefined || calm) p.v = t; else p.v += (t - p.v) * k; if (Math.abs(t - p.v) < .0004) p.v = t; else more = true; if (p.was !== p.v) { p.was = p.v; p.put(+p.v.toFixed(5)); } });
    if (more) requestAnimationFrame(frame); else busy = false;
  }
  const go = () => {
    const y = scrollY, h = innerHeight;
    head.classList.toggle('solid', y > (hero ? h * .22 : 10));
    if (Math.abs(y - last) > 6) { head.classList.toggle('away', y > last && y > h * .9 && !head.contains(document.activeElement)); last = y; }
    if (!busy) { busy = true; before = performance.now(); requestAnimationFrame(frame); }
  };
  const measure = () => { if (live) { far = small.matches ? 0 : Math.max(0, track.scrollWidth - innerWidth); room = far * 1.5; live.style.height = far ? innerHeight + room + 'px' : ''; } go(); };
  addEventListener('scroll', go, { passive: true });
  addEventListener('resize', measure); addEventListener('load', measure); measure();
  // Keyboard users: bring a focused card of the pinned gallery into view.
  track?.addEventListener('focusin', e => { const li = e.target.closest('li'); if (li && far) { track.parentElement.scrollLeft = 0; scrollTo({ top: live.offsetTop + Math.min(far, Math.max(0, li.offsetLeft - innerWidth / 3)) * 1.5 }); } });

  const pk = $('#pick');
  if (pk) {
    const d = JSON.parse(pk.dataset.scale), max = d[d.length - 1].c, gem = $('.gem', pk), bs = $$('[data-k]', pk); let shown = 0, run = 0;
    const set = (k, jump) => {
      const x = d[k], from = shown || x.p, t0 = performance.now(), me = ++run;
      bs.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
      gem.style.setProperty('--s', Math.cbrt(x.c / max).toFixed(3)); gem.style.setProperty('--a', k * 22.5 + 'deg');
      $('#pk-l').textContent = x.l; $('#pk-d').textContent = (6.5 * Math.cbrt(x.c)).toFixed(1).replace('.', ','); $('#pk-a').href = x.u; shown = x.p;
      const tick = t => { if (me !== run) return; const q = jump || calm ? 1 : clamp((t - t0) / 2000), e = 1 - (1 - q) ** 4; $('#pk-p').textContent = money(Math.round((from + (x.p - from) * e) / 1000) * 1000 || x.p); if (q < 1) requestAnimationFrame(tick); else $('#pk-p').textContent = money(x.p); };
      tick(t0);
    };
    bs.forEach((b, i) => b.addEventListener('click', () => set(i))); set(bs.findIndex(b => b.getAttribute('aria-pressed') === 'true'), true);
  }

  $$('[data-zoom]').forEach(f => f.addEventListener('pointermove', e => { const r = f.getBoundingClientRect(); f.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%'); f.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%'); }));

  $$('[data-fav]').forEach(b => {
    const i = JSON.parse(b.dataset.fav), paint = () => b.setAttribute('aria-pressed', has('fav', i.id));
    b.addEventListener('click', () => { set('fav', has('fav', i.id) ? get('fav').filter(x => x.id !== i.id) : [...get('fav'), i]); paint(); }); paint();
  });
  $$('[data-cart]').forEach(b => {
    const i = JSON.parse(b.dataset.cart), paint = () => { b.textContent = has('cart', i.id) ? 'В заявке. Открыть' : 'Добавить в заявку'; };
    b.addEventListener('click', () => { if (has('cart', i.id)) { location.href = $('#to-cart').href; return; } set('cart', [...get('cart'), i]); paint(); }); paint();
  });

  const f = $('#filters');
  if (f) {
    const grid = $('#grid'), order = $('#order'), cards = $$('.card', grid).map((e, n) => ({ e, n, items: JSON.parse(e.dataset.items) }));
    const plural = n => n % 10 === 1 && n % 100 !== 11 ? 'модель' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'модели' : 'моделей';
    const run = () => {
      const v = new FormData(f), m = v.getAll('m'), p = v.getAll('p'), c = v.getAll('c').map(x => x.split('-').map(Number)), num = k => Number(v.get(k).replace(/\D/g, '')), from = num('from'), to = num('to') || Infinity, o = order.value;
      const on = cards.filter(k => {
        const ok = k.items.filter(i => (!m.length || m.includes(i.m)) && (!p.length || p.includes(i.p)) && (!c.length || c.some(([a, b]) => i.c > 0 && i.c >= a && i.c <= b)) && (!from && to === Infinity || i.r && i.r >= from && i.r <= to));
        k.e.hidden = !ok.length; if (!ok.length) return false;
        const pr = ok.map(i => i.r).filter(Boolean); k.min = pr.length ? Math.min(...pr) : 0; $('.p span', k.e).textContent = money(k.min); return true;
      });
      cards.sort((x, y) => !o ? x.n - y.n : (!x.min - !y.min) || (o === 'up' ? x.min - y.min : y.min - x.min)).forEach(k => grid.append(k.e));
      $('#count').textContent = on.length + ' ' + plural(on.length); $('#none').hidden = !!on.length;
    };
    const smooth = () => document.startViewTransition && !calm ? document.startViewTransition(run) : run();
    f.addEventListener('submit', e => e.preventDefault()); f.addEventListener('input', e => e.target.type === 'checkbox' ? smooth() : run()); order.addEventListener('change', smooth);
    if (small.matches) $('details', f).open = false;
    run();
  }

  const favs = $('#favs');
  if (favs) (function draw() {
    const l = get('fav'); $('#favs-none').hidden = !!l.length;
    favs.replaceChildren(...l.map(i => {
      const rm = el('button', { type: 'button', className: 'fav', ariaLabel: 'Убрать из избранного', textContent: '×' });
      rm.onclick = () => { set('fav', get('fav').filter(x => x.id !== i.id)); draw(); };
      return el('li', { className: 'card' }, el('a', { href: i.url }, el('figure', {}, el('img', { src: i.img, alt: '' })), el('div', { className: 't' }, el('h3', { textContent: i.title }), el('p', { textContent: i.line }), el('p', { className: 'p', textContent: money(i.price) }))), rm);
    }));
  })();

  const cart = $('#cart');
  if (cart) {
    (function draw() {
      const l = get('cart'); $('#cart-none').hidden = !!l.length; $('#req').hidden = !l.length;
      $('.sum').textContent = 'Сумма: ' + money(l.reduce((s, i) => s + i.price, 0)) + (l.some(i => !i.price) && l.some(i => i.price) ? ' и изделия с ценой по запросу' : '');
      cart.replaceChildren(...l.map(i => {
        const rm = el('button', { type: 'button', textContent: 'Убрать' });
        rm.onclick = () => { set('cart', get('cart').filter(x => x.id !== i.id)); draw(); };
        return el('li', {}, el('img', { src: i.img, alt: '' }), el('div', {}, el('a', { href: i.url, textContent: i.title }), el('p', { textContent: i.line }), el('p', { textContent: money(i.price) })), rm);
      }));
    })();
    $('#send').addEventListener('submit', e => {
      e.preventDefault(); const d = new FormData(e.target), l = get('cart');
      const t = ['Здравствуйте! Меня зовут ' + d.get('name').trim() + '. Интересуют изделия:', ...l.map((i, n) => `${n + 1}. ${i.title}, ${i.line}, артикул ${i.sku}, ${money(i.price)}`), d.get('note').trim()].filter(Boolean).join('\n');
      window.open('https://wa.me/' + document.body.dataset.wa + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
    });
  }
  count();
})();
