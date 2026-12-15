// Audencia Apart Hotel · demo liviana (intro + una foto + reservas + el depto + olas de fotos + galería + cómo llegar)
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const celu = () => matchMedia('(max-width: 767px)').matches;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raton = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const WA = '59899150827';
  const heroEl = $('#inicio');

  /* ---------- datos ---------- */
  const APTO = Array.from({ length: 12 }, (_, i) => ({ s: `img/u/apto-${i + 1}-s.webp`, l: `img/u/apto-${i + 1}-l.webp`, alt: `Apartamento con vista al mar, foto ${i + 1}` }));
  const CATS = [
    { id: 'piscinas', nombre: 'Piscinas', n: 10 },
    { id: 'parque', nombre: 'Parque acuático', n: 7 },
    { id: 'desayuno', nombre: 'Desayuno', n: 3 },
    { id: 'juegos', nombre: 'Juegos y gimnasio', n: 4 },
    { id: 'playa', nombre: 'La playa', n: 7 },
  ];

  /* ---------- foto con carga (brillo mientras baja, nunca gris ni la anterior) ---------- */
  function foto(src, alt, { lazy = true, srcset, sizes, w = 1200, h = 900 } = {}) {
    const f = document.createElement('div'); f.className = 'foto';
    const i = new Image(); i.alt = alt || ''; i.decoding = 'async'; i.draggable = false; i.width = w; i.height = h;
    if (lazy) i.loading = 'lazy';
    if (srcset) { i.srcset = srcset; i.sizes = sizes || '100vw'; }
    i.onload = () => f.classList.add('ok');
    i.src = src; f.append(i);
    if (i.complete && i.naturalWidth) f.classList.add('ok');
    return f;
  }
  const indice = (p) => Math.round(p.scrollLeft / Math.max(1, p.clientWidth));

  /* ---------- arrastre con mouse en filas con scroll-snap (fluido, desde cualquier lado) ---------- */
  function arrastrable(pista, alClick) {
    let x0 = 0, s0 = 0, movio = false, activo = false, id = null;
    pista.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      activo = true; movio = false; x0 = e.clientX; s0 = pista.scrollLeft; id = e.pointerId;
    });
    pista.addEventListener('pointermove', (e) => {
      if (!activo || e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (!movio && Math.abs(dx) > 5) { movio = true; pista.classList.add('arrastrando'); pista.setPointerCapture(id); }
      if (movio) pista.scrollLeft = s0 - dx;
    });
    const fin = (e) => {
      if (!activo) return; activo = false;
      if (movio) {
        const w = pista.clientWidth, dx = e.clientX - x0;
        let i = Math.round(s0 / w); if (Math.abs(dx) > w * 0.12) i += dx < 0 ? 1 : -1;
        i = Math.max(0, Math.min(i, pista.children.length - 1));
        pista.classList.remove('arrastrando');
        pista.scrollTo({ left: i * w, behavior: 'smooth' });
      } else if (alClick && e.type === 'pointerup') alClick(e);
    };
    pista.addEventListener('pointerup', fin); pista.addEventListener('pointercancel', fin);
    pista.addEventListener('click', (e) => { if (movio) { e.preventDefault(); e.stopPropagation(); } }, true);
    pista.addEventListener('dragstart', (e) => e.preventDefault());
  }

  /* ---------- intro: el logo se arma y el panel sube como una ola ---------- */
  function abrir() {
    root.classList.add('intro-lista');
    $$('.ln>span', heroEl).forEach((el, i) => el.style.setProperty('--d', 380 + i * 90));
    $$('.hf__marca, .hf__bajada, .acc', heroEl).forEach((el, i) => el.style.setProperty('--d', 300 + i * 160));
    requestAnimationFrame(() => root.classList.add('listo'));
    setTimeout(() => root.classList.remove('con-intro'), 1150);
  }
  if (root.classList.contains('con-intro')) {
    const minimo = celu() ? 900 : 1400, t0 = performance.now();
    const img = $('img', heroEl);
    const listos = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      img && !img.complete ? new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }) : Promise.resolve(),
    ]);
    Promise.race([listos, new Promise((r) => setTimeout(r, celu() ? 1700 : 2400))])
      .then(() => setTimeout(abrir, Math.max(0, minimo - (performance.now() - t0))));
  } else root.classList.add('listo');

  /* ---------- kit (estadías por WhatsApp + panel) ---------- */
  let kit = null, kitListo = null;
  function cargarKit() {
    return kitListo ||= import('../kit/kit.js?v=1').then((m) => m.initKit({ config: 'cliente.json', badge: false }))
      .then((k) => (kit = k)).catch((e) => { console.error('[audencia] kit', e); kitListo = null; });
  }
  addEventListener('load', () => setTimeout(cargarKit, 2200), { once: true });
  async function reservar(hab) {
    cerrarVisor();
    await cargarKit();
    if (kit?.estadias) kit.estadias.abrir({ habitacion: hab || 'apto' });
    else location.href = `https://wa.me/${WA}?text=${encodeURIComponent('Hola Audencia! Quiero consultar por una estadía.')}`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-reservar]'); if (!b) return;
    e.preventDefault(); reservar(b.dataset.hab);
  });
  // el mapa se monta solo cuando se acerca (Leaflet perezoso del kit)
  const mapa = $('[data-kit-mapa]');
  if (mapa) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); import('../kit/mapa.js?v=1').then((m) => m.montarMapas()).catch((er) => console.error('[audencia] mapa', er)); }, { rootMargin: '400px' }).observe(mapa);

  /* ---------- anclas suaves ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = document.querySelector(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); t.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
  });

  /* ---------- barra / appbar aparecen al pasar el hero ---------- */
  const barra = $('#barra'), appbar = $('#appbar');
  new IntersectionObserver(([e]) => {
    const pasado = !e.isIntersecting;
    barra.classList.toggle('ver', pasado); appbar.classList.toggle('ver', pasado);
  }, { threshold: 0.12 }).observe(heroEl);

  /* ---------- entradas (marea) ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { threshold: 0.18 });
  $$('.rv').forEach((el) => io.observe(el));

  /* ---------- VISOR ---------- */
  let visorPrevio = null, visorFotos = [];
  const visor = $('[data-visor]'), vPista = $('[data-visor-pista]', visor);
  function contarVisor() { const i = indice(vPista); $('[data-visor-cont]', visor).textContent = `${i + 1} / ${visorFotos.length}`; $('[data-visor-ant]', visor).disabled = i === 0; $('[data-visor-sig]', visor).disabled = i === visorFotos.length - 1; }
  function abrirVisor(fotos, desde = 0, { titulo = '', texto = '', hab = null } = {}) {
    visorFotos = fotos;
    $('[data-visor-tit]', visor).textContent = titulo;
    vPista.innerHTML = '';
    fotos.forEach((f, i) => vPista.append(foto(f.l, f.alt, { lazy: Math.abs(i - desde) > 1 })));
    const pie = $('[data-visor-pie]', visor); pie.innerHTML = '';
    if (texto) { const p = document.createElement('p'); p.textContent = texto; pie.append(p); }
    if (hab) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn-ola btn-ola--claro btn-ola--chico'; b.dataset.reservar = ''; b.dataset.hab = hab; b.innerHTML = '<span>Ver fechas</span>'; pie.append(b); }
    visorPrevio = document.activeElement;
    visor.hidden = false; root.classList.add('visor-abierto');
    requestAnimationFrame(() => { vPista.scrollLeft = desde * vPista.clientWidth; contarVisor(); $('[data-visor-x]', visor).focus({ preventScroll: true }); });
  }
  function cerrarVisor() { if (visor.hidden) return; visor.hidden = true; root.classList.remove('visor-abierto'); visorPrevio?.focus?.({ preventScroll: true }); }
  const irV = (d) => vPista.scrollTo({ left: (indice(vPista) + d) * vPista.clientWidth, behavior: 'smooth' });
  $('[data-visor-x]', visor).addEventListener('click', cerrarVisor);
  $('[data-visor-ant]', visor).addEventListener('click', () => irV(-1));
  $('[data-visor-sig]', visor).addEventListener('click', () => irV(1));
  let rafV; vPista.addEventListener('scroll', () => { cancelAnimationFrame(rafV); rafV = requestAnimationFrame(() => { contarVisor(); const i = indice(vPista); $$('.foto img', vPista).slice(i, i + 2).forEach((im) => (im.loading = 'eager')); }); }, { passive: true });
  arrastrable(vPista);
  document.addEventListener('keydown', (e) => { if (visor.hidden) return; if (e.key === 'Escape') cerrarVisor(); if (e.key === 'ArrowRight') irV(1); if (e.key === 'ArrowLeft') irV(-1); });

  /* ---------- EL DEPARTAMENTO: carrusel como en Booking ---------- */
  (function armarDepto() {
    const car = $('[data-carru]'); if (!car) return;
    const pista = $('[data-pista]', car), puntos = $('[data-puntos]', car), minis = $('[data-minis]');
    const ver = (k) => abrirVisor(APTO, k ?? indice(pista), { titulo: 'Apartamento con vista al mar', texto: 'Hasta 4 personas · cama doble grande y 2 sofás cama', hab: 'apto' });
    APTO.forEach((f, i) => {
      pista.append(foto(f.s, f.alt, { lazy: true, srcset: `${f.s} 720w, ${f.l} 1280w`, sizes: '(max-width:1023px) 92vw, 720px' }));
      puntos.append(document.createElement('i'));
      if (i > 5) return;
      const b = document.createElement('button'); b.type = 'button';
      b.append(foto(f.s, '', { lazy: true }));
      if (i === 5) { b.classList.add('mini-mas'); b.setAttribute('aria-label', 'Ver todas las fotos'); const t = document.createElement('b'); t.textContent = `+${APTO.length - 5}`; b.append(t); b.addEventListener('click', () => ver(5)); }
      else { b.setAttribute('aria-label', `Ver foto ${i + 1}`); b.addEventListener('click', () => pista.scrollTo({ left: i * pista.clientWidth, behavior: 'smooth' })); }
      minis?.append(b);
    });
    const cont = $('[data-cont]', car), ant = $('[data-ant]', car), sig = $('[data-sig]', car);
    const pintar = () => {
      const i = indice(pista); cont.textContent = `${i + 1} / ${APTO.length}`;
      $$('i', puntos).forEach((p, k) => p.classList.toggle('on', k === i));
      $$('button', minis).forEach((b, k) => b.classList.toggle('on', k === i && k < 5));
      ant.disabled = i === 0; sig.disabled = i === APTO.length - 1;
    };
    pintar();
    let raf; pista.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pintar); }, { passive: true });
    const ir = (d) => pista.scrollTo({ left: (indice(pista) + d) * pista.clientWidth, behavior: 'smooth' });
    ant.addEventListener('click', () => ir(-1)); sig.addEventListener('click', () => ir(1));
    arrastrable(pista, () => ver());
    pista.addEventListener('click', (e) => { if (e.pointerType !== 'mouse' && !e.defaultPrevented) ver(); });
    $('[data-ver-fotos]').addEventListener('click', () => ver(0));
  })();

  /* ---------- GALERÍA por lugares ---------- */
  (function armarGaleria() {
    const cats = $('[data-cats]'), mos = $('[data-mosaico]'); if (!cats || !mos) return;
    const lista = (c) => Array.from({ length: c.n }, (_, i) => ({ l: `img/c/${c.id}-${i + 1}-l.webp`, m: `img/c/${c.id}-${i + 1}-s.webp`, alt: `${c.nombre}, foto ${i + 1}` }));
    const pintar = (k) => {
      const c = CATS[k], fs = lista(c);
      $$('button', cats).forEach((b, j) => b.setAttribute('aria-selected', j === k ? 'true' : 'false'));
      mos.innerHTML = '';
      const cuantas = celu() ? fs.length : Math.min(5, fs.length);
      fs.slice(0, cuantas).forEach((f, i) => {
        const el = foto(i === 0 && !celu() ? f.l : f.m, f.alt, { lazy: true });
        el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `Ver ${f.alt} en grande`);
        const ab = () => abrirVisor(fs, i, { titulo: c.nombre });
        el.addEventListener('click', (e) => { if (!e.defaultPrevented) ab(); });
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ab(); } });
        mos.append(el);
      });
      const ult = mos.lastElementChild; const mas = document.createElement('span'); mas.className = 'mosaico__mas'; mas.textContent = `Ver las ${c.n} fotos`; ult.append(mas);
      mos.classList.remove('cambia'); void mos.offsetWidth; mos.classList.add('cambia');
      mos.scrollLeft = 0;
    };
    $('[data-gal-todas]')?.addEventListener('click', () => { const k = Math.max(0, $$('button', cats).findIndex((b) => b.getAttribute('aria-selected') === 'true')); abrirVisor(lista(CATS[k]), 0, { titulo: CATS[k].nombre }); });
    CATS.forEach((c, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.innerHTML = `${c.nombre}<small>${c.n}</small>`; b.addEventListener('click', () => pintar(k)); cats.append(b); });
    pintar(0);
    if (raton && celu()) arrastrable(mos);
    let ancho = celu(); addEventListener('resize', () => { if (celu() !== ancho) { ancho = celu(); const k = $$('button', cats).findIndex((b) => b.getAttribute('aria-selected') === 'true'); pintar(Math.max(0, k)); } });
  })();

  /* ---------- WOW: dos olas de fotos que corren solas (y se arrastran) ---------- */
  $$('.cinta').forEach((cinta, k) => {
    const pista = $('.cinta__pista', cinta);
    const marcar = (f) => { const im = $('img', f); if (im.complete && im.naturalWidth) f.classList.add('ok'); else im.addEventListener('load', () => f.classList.add('ok'), { once: true }); };
    [...pista.children].forEach((f) => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $('img', c).alt = ''; pista.appendChild(c); });
    $$('.cf', pista).forEach(marcar);
    const dir = k ? 1 : -1;
    const vel = (celu() ? 22 : 34) * dir;
    let x = 0, ancho = 0, visible = false, arr = null, vx = 0, last = 0, lento = 1, primera = true;
    const medir = () => { ancho = pista.scrollWidth / 2; if (k && primera && ancho) { x = -ancho / 2; primera = false; } };
    medir(); addEventListener('resize', medir);
    function paso(now) {
      if (!visible) return;
      const dt = Math.min(64, now - last) / 1000; last = now;
      if (!arr) { x += (quieto ? 0 : vel * lento + vx) * dt; vx *= 0.94; }
      if (ancho) { while (x <= -ancho) x += ancho; while (x > 0) x -= ancho; }
      pista.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      requestAnimationFrame(paso);
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { medir(); last = performance.now(); requestAnimationFrame(paso); } }, { rootMargin: '120px' }).observe(cinta);
    cinta.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lento = 0.15; });
    cinta.addEventListener('pointerleave', () => { lento = 1; });
    cinta.addEventListener('pointerdown', (e) => { arr = { x0: e.clientX, y0: e.clientY, base: x, t: performance.now(), px: e.clientX, mov: false, id: e.pointerId }; });
    cinta.addEventListener('pointermove', (e) => {
      if (!arr) return;
      const dx = e.clientX - arr.x0, dy = e.clientY - arr.y0;
      if (!arr.mov) { if (Math.abs(dx) < 6) return; if (Math.abs(dy) > Math.abs(dx)) { arr = null; return; } arr.mov = true; cinta.setPointerCapture(arr.id); cinta.classList.add('arrastra'); }
      const now = performance.now(); vx = (e.clientX - arr.px) / Math.max(1, now - arr.t) * 1000 * 0.35; arr.px = e.clientX; arr.t = now;
      x = arr.base + dx;
    });
    const soltar = () => { if (!arr) return; arr = null; cinta.classList.remove('arrastra'); };
    cinta.addEventListener('pointerup', soltar); cinta.addEventListener('pointercancel', soltar);
    cinta.addEventListener('dragstart', (e) => e.preventDefault());
  });
})();
