/* Castor Ski Lodge · interacciones. Sin dependencias. */
(() => {
  'use strict';
  window.__csl = true;
  // La vista previa de un solo archivo reescribe el documento al navegar: los bucles de la página anterior se detienen solos.
  const gen = (window.__cslGen = (window.__cslGen || 0) + 1), alive = () => window.__cslGen === gen;
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const I = JSON.parse($('#i18n').textContent);
  const lang = root.lang || 'es';

  /* ---------- clima: frío afuera, cálido junto al hogar ---------- */
  const toned = $$('main [data-tone], .ftr[data-tone]');
  const themeMeta = $('meta[name="theme-color"]');
  const isWarm = () => root.dataset.mode === 'warm' || root.dataset.tone === 'warm';
  function updateTone() {
    const y = innerHeight * 0.5;
    let tone = toned.length ? toned[0].dataset.tone : 'cold';
    for (const s of toned) {
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { tone = s.dataset.tone; break; }
    }
    if (root.dataset.tone !== tone) root.dataset.tone = tone;
    if (themeMeta) themeMeta.content = isWarm() ? '#15100C' : '#F1F5F8';
  }
  function syncToneButtons() {
    const on = root.dataset.mode === 'warm';
    $$('[data-tone-toggle]').forEach((b) => {
      b.setAttribute('aria-pressed', on);
      const txt = b.dataset.on ? $('span:not(.tone-ico)', b) : $('.tone-txt', b);
      const src = b.dataset.on ? b : txt;
      if (txt && src) txt.textContent = on ? src.dataset.on : src.dataset.off;
    });
  }
  $$('[data-tone-toggle]').forEach((b) => b.addEventListener('click', () => {
    if (root.dataset.mode === 'warm') delete root.dataset.mode; else root.dataset.mode = 'warm';
    try { localStorage.setItem('csl-mode', root.dataset.mode || 'cold'); } catch (e) { /* almacenamiento bloqueado */ }
    syncToneButtons(); updateTone();
  }));
  syncToneButtons();

  /* ---------- scroll: cabecera, telesilla, parallax, barra de reserva ---------- */
  const hdr = $('[data-hdr]'), chair = $('.lift-chair'), dock = $('[data-dock]');
  const par = $$('[data-parallax]').map((el) => ({ el, k: parseFloat(el.dataset.parallax) }));
  const tilts = $$('[data-tilt] .pass-in');
  const coarse = matchMedia('(hover: none)').matches;
  let lastY = scrollY, ticking = false, swayTimer;
  // las fotos usan clip-path, que deja sin área al IntersectionObserver: se revelan por posición
  let pendingImgs = reduce ? [] : $$('.rv-img');
  function onFrame() {
    ticking = false;
    if (!alive()) return;
    const y = scrollY, max = d.documentElement.scrollHeight - innerHeight;
    hdr.classList.toggle('solid', y > 24);
    hdr.style.setProperty('--p', max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0);
    if (chair && !reduce) {
      chair.style.setProperty('--sway', clamp((y - lastY) * -0.9, -22, 22).toFixed(1) + 'deg');
      clearTimeout(swayTimer); swayTimer = setTimeout(() => chair.style.setProperty('--sway', '0deg'), 140);
    }
    if (dock) dock.classList.toggle('show', y > innerHeight * 0.55 && y < max - 260);
    if (!reduce) {
      for (const { el, k } of par) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) continue;
        el.style.transform = `translate3d(0,${((r.top + r.height / 2 - innerHeight / 2) * -k).toFixed(1)}px,0)`;
      }
      if (coarse) for (const el of tilts) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const t = clamp((r.top + r.height / 2) / innerHeight, 0, 1);
        el.style.setProperty('--ry', (-16 + t * 26).toFixed(1) + 'deg');
        el.style.setProperty('--rx', (10 - t * 14).toFixed(1) + 'deg');
        el.style.setProperty('--mx', (10 + t * 80).toFixed(0) + '%');
      }
    }
    if (pendingImgs.length) pendingImgs = pendingImgs.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92 && r.bottom > 0 && r.left < innerWidth && r.right > 0) { el.classList.add('in'); return false; }
      return true;
    });
    updateTone();
    lastY = y;
  }
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } };
  addEventListener('scroll', requestTick, { passive: true, capture: true });
  addEventListener('resize', requestTick);
  onFrame();

  /* ---------- revelado de secciones ---------- */
  const revealEls = $$('.rv, .route');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else $$('.rv, .rv-img, .route').forEach((el) => el.classList.add('in'));

  /* ---------- nieve que cae afuera, brasas que suben adentro ---------- */
  const cv = $('.sky');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d');
    const heroEl = $('.hero, .phero'); let heroBottom = 0;
    let W = 0, H = 0, dpr = 1, heat = isWarm() ? 1 : 0, wind = 0, windTarget = 0, push = 0, running = true, raf = 0;
    const N = innerWidth < 700 ? 42 : 84;
    const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.75, ph: Math.random() * 6.28 }));
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
    size(); addEventListener('resize', size);
    addEventListener('pointermove', (e) => { windTarget = (e.clientX / innerWidth - 0.5) * 2.2; }, { passive: true });
    addEventListener('scroll', () => { push = clamp((scrollY - lastY) * 0.02, -1.2, 1.2); }, { passive: true });
    let t0 = performance.now();
    const draw = (t) => {
      if (!alive()) return;
      raf = requestAnimationFrame(draw);
      const dt = Math.min(40, t - t0) / 16.7; t0 = t;
      heat += ((isWarm() ? 1 : 0) - heat) * 0.035 * dt;
      wind += (windTarget - wind) * 0.03 * dt; push *= 0.94;
      heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom - 40 : 0;
      ctx.clearRect(0, 0, W, H);
      if (heroBottom <= 0) return; // sólo sobre la foto de portada, nunca encima del texto
      const hb = heroBottom * dpr;
      const ember = heat > 0.5, fade = Math.abs(heat - 0.5) * 2; // se apaga al cruzar de un clima al otro
      for (const p of P) {
        p.ph += 0.018 * dt;
        const vy = ember ? -p.v * 0.9 : p.v * 0.9;
        p.y += (vy * 1.5 - push * 6) * dt / innerHeight;
        p.x += ((ember ? wind * 0.25 : wind * 0.8) + Math.sin(p.ph) * 0.35) * dt / innerWidth;
        if (p.y > 1.03) p.y = -0.03; if (p.y < -0.03) p.y = 1.03;
        if (p.x > 1.03) p.x = -0.03; if (p.x < -0.03) p.x = 1.03;
        const x = p.x * W, y = p.y * H, r = p.r * dpr;
        if (y > hb) continue;
        const edge = clamp((hb - y) / (90 * dpr), 0, 1); // se desvanece al llegar a la cresta
        if (ember) {
          const a = edge * fade * (0.35 + 0.65 * Math.abs(Math.sin(p.ph * 2.2))) * (0.25 + p.y * 0.75);
          ctx.fillStyle = `rgba(255,150,70,${(a * 0.18).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 6.28); ctx.fill();
          ctx.fillStyle = `rgba(255,196,128,${(a * 0.9).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, 6.28); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255,255,255,${(edge * fade * 0.9).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(draw);
    d.addEventListener('visibilitychange', () => {
      if (d.hidden && running) { running = false; cancelAnimationFrame(raf); }
      else if (!d.hidden && !running) { running = true; t0 = performance.now(); raf = requestAnimationFrame(draw); }
    });
  }

  /* ---------- el ventanal ---------- */
  $$('[data-ventanal]').forEach((v) => {
    const range = $('.v-range', v), sec = v.closest('[data-ventanal-section]');
    let touched = false, drag = false, pos = 50;
    const set = (p) => {
      pos = clamp(p, 5, 95);
      v.style.setProperty('--pos', pos.toFixed(2) + '%');
      const inside = Math.round(100 - pos);
      range.value = inside; range.setAttribute('aria-valuetext', inside + ' %');
      v.dataset.side = pos < 30 ? 'in' : pos > 70 ? 'out' : 'both';
      if (sec) {
        const tone = inside > 62 ? 'warm' : inside < 52 ? 'cold' : sec.dataset.tone;
        if (tone !== sec.dataset.tone) { sec.dataset.tone = tone; updateTone(); }
      }
    };
    const fromX = (x) => { const r = v.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
    v.addEventListener('pointerdown', (e) => { touched = drag = true; v.classList.add('drag'); try { v.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } fromX(e.clientX); });
    v.addEventListener('pointermove', (e) => { if (drag) fromX(e.clientX); });
    const end = () => { drag = false; v.classList.remove('drag'); };
    v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end);
    range.addEventListener('input', () => { touched = true; set(100 - range.value); });
    set(50);
    // primera vez en pantalla: el ventanal se desliza solo para mostrar que se mueve
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; io.disconnect();
        const keys = [50, 24, 68, 50], dur = 2200, t0 = performance.now();
        const step = (t) => {
          if (touched) return;
          const k = clamp((t - t0) / dur, 0, 1) * (keys.length - 1), i = Math.min(keys.length - 2, Math.floor(k)), f = k - i;
          const e2 = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
          set(keys[i] + (keys[i + 1] - keys[i]) * e2);
          if (k < keys.length - 1) requestAnimationFrame(step);
        };
        setTimeout(() => requestAnimationFrame((t) => step(t)), 350);
      }, { threshold: 0.6 });
      io.observe(v);
    }
  });

  /* ---------- ¿cuántos son? ---------- */
  const finder = $('[data-finder]');
  if (finder) {
    const cards = $$('.fcard', finder), out = $('#finder-n'), btns = $$('[data-finder-stepper] button');
    let n = 4;
    const render = (bump) => {
      const b = $('b', out); b.textContent = n; $('span', out).textContent = n === 1 ? I.people[0] : I.people[1];
      if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
      cards.forEach((c) => {
        const on = n >= +c.dataset.min && n <= +c.dataset.max;
        c.classList.toggle('on', on); c.toggleAttribute('inert', !on);
        const ask = $('[data-ask]', c); if (ask) ask.href = `reservar.html?cabana=${c.dataset.cabin}&huespedes=${n}`;
      });
      btns[0].disabled = n <= 1; btns[1].disabled = n >= 7;
    };
    btns.forEach((b) => b.addEventListener('click', () => { n = clamp(n + +b.dataset.step, 1, 7); render(true); }));
    render(false);
  }

  /* ---------- galerías y visor ---------- */
  let lb;
  function openLightbox(items, index) {
    if (!lb) {
      lb = d.createElement('dialog'); lb.className = 'lb'; lb.setAttribute('aria-label', I.ui.photos);
      lb.innerHTML = `<div class="lb-bar"><span class="label" data-lb-count></span><button type="button" class="lb-close" aria-label="${I.ui.close}">×</button></div><div class="lb-track" tabindex="0"></div><button type="button" class="lb-prev" aria-label="${I.ui.prev}"><svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="lb-next" aria-label="${I.ui.next}"><svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><p class="lb-cap" aria-live="polite"></p>`;
      d.body.append(lb);
      const track = $('.lb-track', lb);
      const go = (dir) => track.scrollBy({ left: dir * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      $('.lb-close', lb).addEventListener('click', () => lb.close());
      $('.lb-prev', lb).addEventListener('click', () => go(-1));
      $('.lb-next', lb).addEventListener('click', () => go(1));
      lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
      track.addEventListener('click', (e) => { if (e.target.tagName !== 'IMG') lb.close(); });
      track.addEventListener('scroll', () => {
        const i = Math.round(track.scrollLeft / track.clientWidth), figs = track.children;
        if (!figs[i]) return;
        $('[data-lb-count]', lb).textContent = figs.length > 1 ? `${I.ui.photo} ${i + 1} ${I.ui.of} ${figs.length}` : '';
        $('.lb-cap', lb).textContent = figs[i].firstElementChild.alt;
        $('.lb-prev', lb).hidden = i === 0; $('.lb-next', lb).hidden = i === figs.length - 1;
      }, { passive: true });
    }
    const track = $('.lb-track', lb);
    track.innerHTML = items.map((it) => `<figure><img src="${it.src}" width="${it.w}" height="${it.h}" alt="${it.alt.replace(/"/g, '&quot;')}"${it.plan ? ' class="plan"' : ''} loading="lazy"></figure>`).join('');
    lb.showModal();
    track.scrollTo({ left: index * track.clientWidth, behavior: 'auto' });
    track.dispatchEvent(new Event('scroll'));
  }
  $$('[data-gallery]').forEach((strip) => {
    const links = $$('a', strip);
    const items = links.map((a) => ({ src: a.getAttribute('href'), w: a.dataset.w, h: a.dataset.h, alt: $('img', a).alt }));
    let moved = false, down = null;
    links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); if (!moved) openLightbox(items, i); }));
    // arrastrar con el mouse
    strip.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, left: strip.scrollLeft }; moved = false; });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 5) { moved = true; strip.style.scrollSnapType = 'none'; strip.scrollLeft = down.left - dx; } });
    addEventListener('pointerup', () => { if (down) { down = null; strip.style.scrollSnapType = ''; setTimeout(() => { moved = false; }, 0); } });
    strip.addEventListener('dragstart', (e) => e.preventDefault());
    // contador y flechas
    const headEl = strip.previousElementSibling && strip.previousElementSibling.classList.contains('gal-head') ? strip.previousElementSibling : null;
    const now = headEl && $('[data-gal-now]', headEl);
    if (headEl) {
      const nav = d.createElement('div'); nav.className = 'gal-nav';
      const arrow = '<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      nav.innerHTML = `<button type="button" aria-label="${I.ui.prev}">${arrow}</button><button type="button" aria-label="${I.ui.next}">${arrow}</button>`;
      const [prev, next] = nav.children;
      const by = (dir) => strip.scrollBy({ left: dir * strip.clientWidth * 0.7, behavior: reduce ? 'auto' : 'smooth' });
      prev.addEventListener('click', () => by(-1)); next.addEventListener('click', () => by(1));
      headEl.append(nav);
    }
    if (now) strip.addEventListener('scroll', () => {
      const mid = strip.scrollLeft + strip.clientWidth * 0.35;
      let idx = 0; links.forEach((a, i) => { if (a.parentElement.offsetLeft <= mid) idx = i; });
      now.textContent = idx + 1;
    }, { passive: true });
  });
  $$('[data-plan]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openLightbox([{ src: a.getAttribute('href'), w: a.dataset.w, h: a.dataset.h, alt: a.dataset.alt, plan: true }], 0); }));

  /* ---------- menú ---------- */
  const menu = $('#menu');
  if (menu && menu.showModal) {
    $$('[data-menu-open]').forEach((b) => b.addEventListener('click', () => { menu.classList.remove('closing'); menu.showModal(); }));
    const close = () => {
      if (reduce) return menu.close();
      menu.classList.add('closing');
      menu.addEventListener('animationend', () => { menu.classList.remove('closing'); menu.close(); }, { once: true });
    };
    $$('[data-menu-close]', menu).forEach((b) => b.addEventListener('click', close));
  }

  /* ---------- cabañas: marca la sección activa ---------- */
  const jump = $$('.jump a');
  if (jump.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) jump.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.cabin').forEach((s) => io.observe(s));
  }

  /* ---------- tarjeta de huésped: se inclina con el puntero ---------- */
  if (!reduce && !coarse) $$('[data-tilt]').forEach((card) => {
    const inner = $('.pass-in', card);
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inner.style.setProperty('--ry', ((x - 0.5) * 26).toFixed(1) + 'deg'); inner.style.setProperty('--rx', ((0.5 - y) * 20).toFixed(1) + 'deg');
      inner.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); inner.style.setProperty('--my', (y * 100).toFixed(0) + '%');
    });
    card.addEventListener('pointerleave', () => ['--rx', '--ry', '--mx', '--my'].forEach((p) => inner.style.removeProperty(p)));
  });

  /* ---------- transiciones entre páginas ---------- */
  $$('a[data-vt]').forEach((a) => a.addEventListener('click', () => { const im = $('img', a); if (im) im.style.viewTransitionName = 'page-hero'; }));
  if ((window.__cslPreview || !('CSSViewTransitionRule' in window)) && !reduce) {
    const veil = d.createElement('div'); veil.className = 'veil'; veil.setAttribute('aria-hidden', 'true'); d.body.append(veil);
    d.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.origin !== location.origin) return;
      if (a.pathname === location.pathname && a.hash) return;
      if (/^(mailto|tel):/.test(a.getAttribute('href'))) return;
      e.preventDefault(); root.classList.add('leaving'); setTimeout(() => { location.href = a.href; }, 430);
    });
    addEventListener('pageshow', () => root.classList.remove('leaving'));
  }

  /* ---------- solicitud de reserva ---------- */
  const form = $('[data-book]');
  if (form) {
    const B = I.book, f = form.elements, qs = new URLSearchParams(window.__cslSearch != null ? window.__cslSearch : location.search);
    const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const parse = (s) => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd); };
    const today = new Date(); f.in.min = iso(today);
    if (qs.get('cabana') && form.querySelector(`[name=cabin][value="${CSS.escape(qs.get('cabana'))}"]`)) f.cabin.value = qs.get('cabana');
    const g = parseInt(qs.get('huespedes'), 10); if (g >= 1 && g <= 14) f.adults.value = g;
    $$('[data-stepper]', form).forEach((s) => {
      const input = $('input', s);
      $$('button', s).forEach((b) => b.addEventListener('click', () => { input.value = clamp((+input.value || 0) + +b.dataset.step, +input.min, +input.max); input.dispatchEvent(new Event('input', { bubbles: true })); }));
    });
    const fmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' });
    const state = () => {
      const a = clamp(+f.adults.value || 1, 1, 14), k = clamp(+f.kids.value || 0, 0, 14), b = clamp(+f.babies.value || 0, 0, 14);
      const din = f.in.value ? parse(f.in.value) : null, dout = f.out.value ? parse(f.out.value) : null;
      const nights = din && dout ? Math.round((dout - din) / 864e5) : 0;
      const total = a + k;
      let cabin = f.cabin.value;
      if (cabin === 'auto') cabin = total > 7 ? null : Object.keys(I.cabins).find((id) => total <= I.cabins[id].max);
      return { a, k, b, din, dout, nights, total, cabin };
    };
    const sum = (k) => $(`[data-sum="${k}"]`);
    const update = () => {
      if (f.in.value) { const m = parse(f.in.value); m.setDate(m.getDate() + 1); f.out.min = iso(m); }
      const s = state();
      sum('dates').textContent = s.din && s.dout && s.nights > 0 ? `${fmt.format(s.din)} → ${fmt.format(s.dout)} · ${s.nights} ${s.nights === 1 ? B.s.night : B.s.nights}` : B.s.none;
      const people = s.total + s.b;
      sum('guests').textContent = `${people} ${people === 1 ? B.s.guest : B.s.guests}`;
      sum('cabin').textContent = s.cabin ? I.cabins[s.cabin].name : '2+';
      sum('m2').textContent = s.cabin ? `${I.cabins[s.cabin].m2} m²` : B.s.many;
    };
    form.addEventListener('input', update); form.addEventListener('change', update); update();
    const showErr = (key, msg, input) => {
      const el = $(`[data-err="${key}"]`, form); el.textContent = msg || ''; el.hidden = !msg;
      if (input) input.setAttribute('aria-invalid', !!msg);
      return !!msg;
    };
    const validate = () => {
      const s = state(); let first = null;
      const dateMsg = !s.din || !s.dout ? B.e.dates : s.nights <= 0 ? B.e.order : s.nights < 3 ? B.e.min : '';
      if (showErr('dates', dateMsg, f.in)) first = first || (s.din ? f.out : f.in);
      f.out.setAttribute('aria-invalid', !!dateMsg);
      if (showErr('name', f.name.value.trim() ? '' : B.e.name, f.name)) first = first || f.name;
      if (showErr('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()) ? '' : B.e.email, f.email)) first = first || f.email;
      if (first) first.focus();
      return !first;
    };
    // El correo va siempre en español: es el idioma del equipo de reservas.
    const compose = () => {
      const s = state(), dmy = (x) => x.toLocaleDateString('es-AR');
      const extras = [f.passes.checked && 'pases para medios de elevación', f.rental.checked && 'alquiler de equipos', f.crib.checked && 'cuna'].filter(Boolean);
      const lines = ['Hola, quisiera consultar disponibilidad en Castor Ski Lodge.', '',
        `Llegada: ${dmy(s.din)}`, `Salida: ${dmy(s.dout)}`, `Noches: ${s.nights}`,
        `Adultos: ${s.a}`, `Menores (4 a 11 años): ${s.k}`, `Infantes (0 a 3 años): ${s.b}`,
        `Cabaña: ${f.cabin.value === 'auto' ? 'la que corresponda' + (s.cabin ? ` (sugerida: ${s.cabin.replace('c', '').split('').join('/')} personas)` : '') : s.cabin.replace('c', '').split('').join('/') + ' personas'}`,
        `Adicionales: ${extras.length ? extras.join(', ') : 'ninguno'}`, '',
        `Nombre: ${f.name.value.trim()}`, `E-mail: ${f.email.value.trim()}`, `Teléfono: ${f.phone.value.trim() || '-'}`, `Idioma: ${lang}`];
      if (f.msg.value.trim()) lines.push('', 'Mensaje:', f.msg.value.trim());
      return { subject: `Solicitud de disponibilidad: ${dmy(s.din)} al ${dmy(s.dout)}, ${s.total + s.b} huéspedes`, body: lines.join('\n') };
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault(); if (!validate()) return;
      const m = compose();
      location.href = `mailto:${I.email}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`;
    });
    const copy = $('[data-copy]', form);
    copy.addEventListener('click', async () => {
      if (!validate()) return;
      const m = compose(), text = `${m.subject}\n\n${m.body}`, label = copy.textContent;
      try { await navigator.clipboard.writeText(text); } catch (err) { const ta = d.createElement('textarea'); ta.value = text; d.body.append(ta); ta.select(); d.execCommand('copy'); ta.remove(); }
      copy.textContent = copy.dataset.done; setTimeout(() => { copy.textContent = label; }, 2200);
    });
  }
})();
