(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = n => n ? n.toLocaleString('ru-RU') + ' ₸' : 'Цена по запросу';
  const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const mem = {};
  const get = k => { try { return JSON.parse(localStorage.getItem('carat_' + k)) || []; } catch { return mem[k] || []; } };
  const set = (k, v) => { mem[k] = v; try { localStorage.setItem('carat_' + k, JSON.stringify(v)); } catch {} count(); };
  const has = (k, id) => get(k).some(i => i.id === id);
  function count() { $$('[data-n]').forEach(b => { b.textContent = get(b.dataset.n).length || ''; }); }

  const burger = $('.burger'), nav = $('#nav');
  burger?.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('open')));

  $$('[data-fav]').forEach(b => {
    const i = JSON.parse(b.dataset.fav), paint = () => b.setAttribute('aria-pressed', has('fav', i.id));
    b.addEventListener('click', () => { set('fav', has('fav', i.id) ? get('fav').filter(x => x.id !== i.id) : [...get('fav'), i]); paint(); }); paint();
  });
  $$('[data-cart]').forEach(b => {
    const i = JSON.parse(b.dataset.cart), paint = () => { b.textContent = has('cart', i.id) ? 'В заявке. Открыть' : 'Добавить в заявку'; };
    b.addEventListener('click', () => { if (has('cart', i.id)) { location.href = $('.tools a:last-child').href; return; } set('cart', [...get('cart'), i]); paint(); }); paint();
  });

  const f = $('#filters');
  if (f) {
    const grid = $('#grid'), cards = $$('.card', grid).map((e, n) => ({ e, n, items: JSON.parse(e.dataset.items) }));
    const plural = n => n % 10 === 1 && n % 100 !== 11 ? 'модель' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'модели' : 'моделей';
    const run = () => {
      const v = Object.fromEntries(new FormData(f)), [a, b] = v.c ? v.c.split('-').map(Number) : [];
      const on = cards.filter(c => {
        const m = c.items.filter(i => (!v.m || i.m === v.m) && (!v.p || i.p === v.p) && (!v.c || (i.c >= a && i.c <= b && i.c > 0)));
        c.e.hidden = !m.length; if (!m.length) return false;
        const pr = m.map(i => i.r).filter(Boolean); c.min = pr.length ? Math.min(...pr) : 0;
        $('.p span', c.e).textContent = money(c.min); return true;
      });
      cards.sort((x, y) => !v.o ? x.n - y.n : (!x.min - !y.min) || (v.o === 'up' ? x.min - y.min : y.min - x.min)).forEach(c => grid.append(c.e));
      $('output', f).textContent = on.length + ' ' + plural(on.length); $('#none').hidden = !!on.length;
    };
    f.addEventListener('change', run); run();
  }

  const favs = $('#favs');
  if (favs) (function draw() {
    const l = get('fav'); $('#favs-none').hidden = !!l.length;
    favs.replaceChildren(...l.map(i => {
      const rm = el('button', { type: 'button', className: 'fav', ariaLabel: 'Убрать из избранного', textContent: '×' });
      rm.onclick = () => { set('fav', get('fav').filter(x => x.id !== i.id)); draw(); };
      return el('li', { className: 'card' }, el('a', { href: i.url }, el('figure', {}, el('img', { src: i.img, alt: '' })), el('h3', { textContent: i.title }), el('p', { textContent: i.line }), el('p', { className: 'p', textContent: money(i.price) })), rm);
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
