{
  // Reemplazar por el número real: código de país + DDD + número, solo dígitos
  const WA_NUMBER = '5511999999999';

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  root.classList.add('js');

  /* ---------- Idioma ---------- */
  const dict = (window.I18N && window.I18N.pt) || {};
  const msgs = (window.I18N && window.I18N.msg) || { es: {}, pt: {} };
  let lang = store.get('lang') === 'pt' ? 'pt' : 'es';
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement.closest('script,style,svg') || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  while (walker.nextNode()) {
    const n = walker.currentNode;
    const key = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (dict[key] !== undefined) textNodes.push({ n, key, orig: n.nodeValue });
  }
  const ATTRS = ['placeholder', 'aria-label', 'alt'];
  const attrItems = [];
  for (const el of $$('[placeholder],[aria-label],[alt]')) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && dict[v] !== undefined) attrItems.push({ el, a, orig: v });
    }
  }
  const options = $$('option').map(o => ({ o, orig: o.textContent }));
  const meta = $('meta[name="description"]');
  const metaOrig = meta ? meta.content : '';

  const applyLang = l => {
    lang = l;
    const pt = l === 'pt';
    for (const t of textNodes) t.n.nodeValue = pt ? t.orig.replace(t.key, dict[t.key]) : t.orig;
    for (const t of attrItems) t.el.setAttribute(t.a, pt ? dict[t.orig] : t.orig);
    for (const t of options) {
      t.o.value = t.orig; // el valor no cambia; el texto visible sí
      t.o.textContent = pt && dict[t.orig] ? dict[t.orig] : t.orig;
    }
    root.lang = pt ? 'pt-BR' : 'es';
    if (meta) meta.content = pt ? dict.__description : metaOrig;
    for (const b of $$('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.lang === l));
    setBurgerLabel();
    updateLinks();
    store.set('lang', l);
  };
  for (const b of $$('.lang button')) {
    b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      document.body.classList.add('lang-fade');
      setTimeout(() => { applyLang(b.dataset.lang); document.body.classList.remove('lang-fade'); }, reduce ? 0 : 180);
    });
  }

  /* ---------- WhatsApp ---------- */
  const base = 'https://wa.me/' + WA_NUMBER + '?text=';
  const send = $('#send');
  const ids = ['fn', 'fc', 'fs', 'fm'];
  const optText = id => { const s = document.getElementById(id); return s.options[s.selectedIndex].textContent; };
  function updateLinks() {
    const m = msgs[lang] || msgs.es;
    for (const a of $$('.js-wa')) a.href = base + encodeURIComponent(m.greet);
    const name = $('#fn').value.trim();
    const detail = $('#fm').value.trim();
    const text = m.head +
      (name ? '\n' + m.name + ': ' + name : '') +
      '\n' + m.city + ': ' + optText('fc') +
      '\n' + m.svc + ': ' + optText('fs') +
      (detail ? '\n' + m.detail + ': ' + detail : '');
    send.href = base + encodeURIComponent(text);
  }
  for (const a of [...$$('.js-wa'), send]) { a.target = '_blank'; a.rel = 'noopener'; }
  for (const i of ids) {
    document.getElementById(i).addEventListener('input', updateLinks);
    document.getElementById(i).addEventListener('change', updateLinks);
  }
  $('#f').addEventListener('submit', e => e.preventDefault());
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger');
  const scrim = $('#scrim');
  function setBurgerLabel() {
    const open = root.classList.contains('menu-open');
    const es = open ? 'Cerrar menú' : 'Abrir menú';
    burger.setAttribute('aria-label', lang === 'pt' ? dict[es] : es);
  }
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (open) scrim.hidden = false;
    else setTimeout(() => { if (!root.classList.contains('menu-open')) scrim.hidden = true; }, 300);
    setBurgerLabel();
  };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  scrim.addEventListener('click', () => setMenu(false));
  for (const a of $$('#menu a')) a.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  const wide = matchMedia('(min-width: 961px)');
  const onWide = e => { if (e.matches) setMenu(false); };
  if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);

  /* ---------- Scroll: cabecera, progreso, parallax, volver arriba ---------- */
  const header = $('header');
  const bar = $('#bar');
  const scene = $('#scene');
  const totop = $('#totop');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    header.classList.toggle('scrolled', y > 20);
    totop.classList.toggle('show', y > 700);
    if (!reduce && y < 900) scene.style.setProperty('--py', (y * 0.12).toFixed(1) + 'px');
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Aparición al hacer scroll ---------- */
  const groups = [
    ['.head', ''], ['.svc .col', ''], ['.extra', ''],
    ['.cov h2', ''], ['.cov .lead', ''], ['.zone', ''], ['.covnote', ''],
    ['.free .wrap > div', 'from-left'], ['.steps li', 'from-right'],
    ['.pay h2', ''], ['.pay .lead', ''], ['.pc', ''],
    ['.contact .wrap > div', 'from-left'], ['.contact form', 'from-right'],
    ['footer .wrap > div', '']
  ];
  for (const [sel, cls] of groups) {
    $$(sel).forEach((el, i) => {
      el.classList.add('reveal');
      if (cls) el.classList.add(cls);
      el.style.setProperty('--i', i);
    });
  }
  for (const list of $$('.stops, .checks')) [...list.children].forEach((li, i) => li.style.setProperty('--n', i));
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { const t = e.target; t.classList.add('on'); revealObs.unobserve(t); setTimeout(() => { t.style.transitionDelay = '0s'; }, 1400); }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => revealObs.observe(el));

    // Enlace activo del menú según la sección visible
    const links = new Map($$('.links a[href^="#"]').map(a => [a.getAttribute('href').slice(1), a]));
    const navObs = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        for (const a of links.values()) a.classList.remove('active');
        const a = links.get(e.target.id);
        if (a) a.classList.add('active');
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => navObs.observe(s));
  } else {
    reveals.forEach(el => el.classList.add('on'));
  }

  /* ---------- Inclinación 3D de las tarjetas (solo con mouse) ---------- */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    for (const card of $$('.col, .pc, .steps li')) {
      card.addEventListener('pointermove', e => {
        if (!card.classList.contains('on')) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateY(-6px)';
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    }
  }

  /* ---------- Aviso del botón flotante ---------- */
  const bubble = $('#bubble');
  let bubbleClosed = false;
  try { bubbleClosed = sessionStorage.getItem('bubble') === '0'; } catch (e) {}
  if (!bubbleClosed) {
    setTimeout(() => bubble.classList.add('show'), 4000);
    setTimeout(() => bubble.classList.remove('show'), 16000);
  }
  $('#bubbleX').addEventListener('click', () => {
    bubble.classList.remove('show');
    try { sessionStorage.setItem('bubble', '0'); } catch (e) {}
  });

  /* ---------- Inicio ---------- */
  if (lang === 'pt') applyLang('pt'); else { setBurgerLabel(); updateLinks(); }
}
