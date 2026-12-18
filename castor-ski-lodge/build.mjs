// Generador estático de Castor Ski Lodge. Sin dependencias: `node build.mjs`
// Lee content/*.mjs y src/*, escribe dist/{es,pt,en}/*.html + assets.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import es from './content/es.mjs';
import pt from './content/pt.mjs';
import en from './content/en.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dist');

export const CONFIG = {
  siteUrl: 'https://www.castorskilodge.com', // dominio final, usado en canonical, hreflang y Open Graph
  draft: true,                               // true = <meta robots noindex>. Pasar a false al publicar en el dominio real
  email: 'reservas@castorskilodge.com',
  facebook: 'https://www.facebook.com/CastorSkiLodge',
  instagram: '',                             // completar con la URL real; vacío = no se muestra
  whatsapp: '',                              // número internacional sin signos (ej. 549…); vacío = no se muestra
  cerro: 'https://www.cerrocastor.com/',
  geo: { lat: -54.724177, lng: -68.019576 },
};
const MAPS = `https://www.google.com/maps?q=${CONFIG.geo.lat},${CONFIG.geo.lng}`;
const LANGS = { es, pt, en };
const IMGS = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/images.json'), 'utf8'));
const VERSION = Date.now().toString(36);

const CABINS = {
  c23: { m2: 68, min: 1, max: 3, cover: 'ext-3', plan: 'plan-23', gallery: ['living-23', 'kitchen-23', 'living-white', 'window-night', 'amenities', 'ext-1'] },
  c45: { m2: 105, min: 4, max: 5, cover: 'aerial-4', plan: 'plan-45', gallery: ['living-stairs', 'kitchen-pano', 'living-105', 'bedroom-balcony', 'bedroom-twin', 'bathroom', 'living-red', 'kitchen-105'] },
  c67: { m2: 180, min: 6, max: 7, cover: 'ext-5', plan: 'plan-67', gallery: ['living-fire', 'living-stone', 'dining-window', 'jacuzzi-cabin', 'bedroom-fur', 'bedroom-stone', 'bathroom-double', 'ext-4'] },
};
const GALLERIES = {
  lodge: ['aerial-1', 'cabin-forest', 'ext-2', 'path-sun', 'aerial-3', 'ext-4', 'aerial-4', 'cabin-close'],
  gastronomia: ['cordero', 'dish-1', 'dish-2', 'dish-3', 'table', 'steak', 'cafe', 'breakfast'],
  spa: ['pool', 'pool-swim', 'jacuzzi-out', 'relax', 'jacuzzi-in', 'massage', 'towels', 'gym', 'relax-room'],
};
const PAGES = ['index', 'lodge', 'cabanas', 'gastronomia', 'spa', 'actividades', 'ayuda', 'reservar'];
const NAV = ['lodge', 'cabanas', 'gastronomia', 'spa', 'actividades', 'ayuda'];

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const href = (slug) => `${slug}.html`;
const src = (name, w) => `../assets/img/${name}-${w}.webp`;
const biggest = (name) => src(name, IMGS[name].widths.at(-1));

function img(t, name, { sizes = '100vw', eager = false, cls = '', alt } = {}) {
  const m = IMGS[name];
  if (!m) throw new Error(`Imagen desconocida: ${name}`);
  const srcset = m.widths.map((w) => `${src(name, w)} ${w}w`).join(', ');
  const load = eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  return `<img${cls ? ` class="${cls}"` : ''} src="${src(name, m.widths[0])}" srcset="${srcset}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt ?? t.alt[name] ?? '')}" ${load}>`;
}

const ICON = {
  peak: '<svg viewBox="0 0 44 24" aria-hidden="true"><path d="M1 23 14 6l5 7 6-11 18 21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chair: '<svg viewBox="0 0 22 30" aria-hidden="true"><path d="M11 0v10M4 10h14M5 10v10h12V10M5 20v5m12-5v5M2 25h18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  flake: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M12 6 9.5 3.5M12 6l2.5-2.5M12 18l-2.5 2.5M12 18l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c4 0 6.5-2.7 6.5-6.2 0-3-1.9-4.8-3-7.3-.6 1.8-1.6 2.6-2.6 3C13.4 8 12.2 4.5 9.5 2c.3 3.2-1.3 5-2.5 6.8-1 1.5-1.5 3-1.5 4.8C5.5 19.3 8 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  drag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 7-5 5 5 5m6-10 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg>',
};
const RIDGE = '<svg class="ridge" viewBox="0 0 1100 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V62l70-22 46 14 88-44 62 34 54-20 96 46 78-52 60 30 44-16 92 44 86-58 70 40 58-22 96 50 100-36v42Z"/></svg>';

const label = (s) => `<p class="label rv">${s}</p>`;
const head = (l, title, lead) => `<header class="sh">${l ? label(l) : ''}<h2 class="h2 rv">${title}</h2>${lead ? `<p class="lead rv">${lead}</p>` : ''}</header>`;
const list = (items, cls = 'ticks') => `<ul class="${cls}">${items.map((i) => `<li>${ICON.check}<span>${i}</span></li>`).join('')}</ul>`;

function gallery(t, names, title, id) {
  return `<section class="gal" data-tone="cold"><div class="wrap gal-head">${title ? `<h2 class="h2 rv">${title}</h2>` : ''}<p class="label gal-count" aria-hidden="true"><b data-gal-now>1</b> / ${names.length}</p></div>
<ul class="gal-strip" data-gallery="${id}" aria-label="${esc(t.ui.photos)}">${names.map((n, i) => `<li class="rv-img" style="--i:${i % 4}"><a href="${biggest(n)}" data-w="${IMGS[n].w}" data-h="${IMGS[n].h}" aria-label="${esc(t.ui.open)}: ${esc(t.alt[n])}">${img(t, n, { sizes: '(min-width: 900px) 40vw, 82vw' })}</a></li>`).join('')}</ul></section>`;
}

function includedBlock(t) {
  return `<ul class="inc">${t.included.map(([a, b], i) => `<li class="rv" style="--i:${i}">${ICON.check}<div><b>${a}</b><span>${b}</span></div></li>`).join('')}</ul>`;
}

function passBlock(t) {
  const p = t.pass;
  return `<div class="pass-wrap"><div class="pass rv" data-tilt><div class="pass-in">
<div class="pass-top"><span class="brand-mark">${ICON.peak}</span><span class="label">Castor Ski Lodge</span></div>
<p class="pass-holder">${p.holder}</p>
<p class="pass-line">${p.access}</p>
<div class="pass-foot"><span class="label">${p.priority}</span><span class="pass-chip" aria-hidden="true"></span></div>
</div></div>
<div class="pass-copy">${label(p.label)}<h2 class="h2 rv">${p.title}</h2><p class="lead rv">${p.text}</p><div class="rv">${list(p.items)}</div></div></div>`;
}

function ctaBand(t) {
  return `<section class="cta" data-tone="warm"><div class="wrap"><h2 class="h1 rv">${t.ui.ctaTitle}</h2><p class="lead rv">${t.ui.ctaText}</p>
<p class="rv"><a class="btn btn-ember btn-lg" href="${href('reservar')}">${t.ui.book}${ICON.arrow}</a></p></div></section>`;
}

function pageHero(t, slug, p, image, tone = 'cold') {
  return `<section class="phero" data-tone="${tone}"><div class="hero-media" data-parallax="0.16">${img(t, image, { eager: true, sizes: '100vw' })}</div><div class="hero-shade"></div>
<div class="wrap phero-body"><nav class="crumbs" aria-label="${esc(t.ui.breadcrumb)}"><a href="${href('index')}">${t.nav.home}</a><span aria-hidden="true">/</span><span aria-current="page">${t.nav[slug] ?? strip(p.h1)}</span></nav>
<h1 class="h1 lines"><span class="line"><span>${p.h1}</span></span></h1><p class="hero-lead">${p.lead}</p></div>${RIDGE}</section>`;
}

/* ---------- páginas ---------- */
const pages = {
  index(t) {
    const h = t.home;
    const west = t.code === 'en' ? 'W' : 'O';
    const cabinCards = Object.entries(CABINS).map(([id, c]) => {
      const tc = t.cabins[id];
      return `<article class="fcard" data-cabin="${id}" data-min="${c.min}" data-max="${c.max}">
<a class="fcard-media" href="${href('cabanas')}#${id}" data-vt tabindex="-1" aria-hidden="true">${img(t, c.cover, { sizes: '(min-width: 900px) 46vw, 92vw' })}</a>
<div class="fcard-body"><p class="label">${tc.cap} · ${tc.levels}</p><h3 class="h3">${tc.name}</h3><p class="fcard-m2"><b>${c.m2}</b> m²</p>
${list(tc.groups.flatMap((g) => g[1]).slice(1, 5))}
<div class="fcard-cta"><a class="btn btn-ember" href="${href('reservar')}?cabana=${id}" data-ask>${h.ask}</a><a class="link" href="${href('cabanas')}#${id}">${h.see}${ICON.arrow}</a></div></div></article>`;
    }).join('');
    return `
<section class="hero" data-tone="cold">
<div class="hero-media" data-parallax="0.2">${img(t, 'hero-aerial', { eager: true, sizes: '100vw' })}</div><div class="hero-shade"></div>
<div class="wrap hero-body">
<p class="label hero-eyebrow"><span>${h.eyebrow}</span><span class="coords">54°43′ S · 68°01′ ${west}</span></p>
<h1 class="h1 hero-title lines">${h.h1.map((l) => `<span class="line"><span>${l}</span></span>`).join('')}</h1>
<p class="hero-lead">${h.lead}</p>
<div class="hero-cta"><a class="btn btn-ember btn-lg" href="${href('reservar')}">${t.ui.book}${ICON.arrow}</a><a class="btn btn-ghost btn-lg" href="${href('cabanas')}" data-vt>${h.cta2}</a></div>
</div>${RIDGE}</section>

<section class="stats wrap" data-tone="cold" aria-label="Castor Ski Lodge"><dl>${h.stats.map(([n, l], i) => `<div class="rv" style="--i:${i}"><dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl></section>

<section class="intro wrap" data-tone="cold">
<div class="intro-copy">${label(h.introLabel)}<h2 class="h2 rv">${h.introTitle}</h2><p class="lead rv">${h.introText}</p><p class="rv"><a class="link" href="${href('lodge')}" data-vt>${t.nav.lodge}${ICON.arrow}</a></p></div>
<div class="intro-media"><figure class="rv-img frame a" data-parallax="-0.06">${img(t, 'cabin-forest', { sizes: '(min-width: 900px) 34vw, 70vw' })}</figure><figure class="rv-img frame b" data-parallax="0.08">${img(t, 'path-sun', { sizes: '(min-width: 900px) 22vw, 46vw' })}</figure></div>
</section>

<section class="win" data-tone="cold" data-ventanal-section>
<div class="wrap">${head(h.winLabel, h.winTitle, h.winLead)}</div>
<div class="wrap win-stage rv">
<div class="ventanal" data-ventanal style="--pos:50%">
<div class="v-pane v-out">${img(t, 'cabin-front', { sizes: '(min-width: 1200px) 1100px, 100vw' })}</div>
<div class="v-pane v-in">${img(t, 'living-fire', { sizes: '(min-width: 1200px) 1100px, 100vw' })}</div>
<span class="v-tag v-tag-out"><b>${h.out}</b>${h.outSub}</span><span class="v-tag v-tag-in"><b>${h.in}</b>${h.inSub}</span>
<div class="v-bar" aria-hidden="true"><span class="v-knob">${ICON.drag}</span></div>
<input class="v-range" id="ventanal" type="range" min="0" max="100" value="50" step="1" aria-label="${esc(h.winAria)}">
</div>
<p class="win-actions"><button class="btn btn-line" type="button" data-tone-toggle data-on="${esc(h.leave)}" data-off="${esc(h.stay)}">${ICON.flame}<span>${h.stay}</span></button></p>
</div></section>

<section class="finder" data-tone="cold" id="cabanas">
<div class="wrap">${head(h.findLabel, h.findTitle, h.findLead)}
<div class="stepper rv" data-finder-stepper><button type="button" data-step="-1" aria-label="${esc(h.minus)}">${ICON.minus}</button><output id="finder-n" aria-live="polite"><b>4</b> <span>${t.ui.people}</span></output><button type="button" data-step="1" aria-label="${esc(h.plus)}">${ICON.plus}</button></div>
<div class="fcards" data-finder>${cabinCards}</div><p class="note rv">${t.cabins.all}</p></div></section>

<section class="incl" data-tone="warm"><div class="wrap">${head(h.incLabel, h.incTitle, h.incLead)}${includedBlock(t)}</div>
<div class="wrap">${passBlock(t)}</div></section>

<section class="exp" data-tone="cold"><div class="wrap">${head(h.expLabel, h.expTitle)}
<div class="exp-grid">${h.exp.map((e, i) => `<a class="xcard rv-img" style="--i:${i}" href="${href(e.slug)}" data-vt>${img(t, e.img, { sizes: '(min-width: 900px) 32vw, 92vw' })}<span class="xcard-body"><span class="label">${t.nav[e.slug]}</span><b class="h3">${e.title}</b><span class="xcard-text">${e.text}</span><span class="link">${t.ui.more}${ICON.arrow}</span></span></a>`).join('')}</div></div></section>

<section class="day" data-tone="warm"><div class="wrap">${head(h.dayLabel, h.dayTitle)}</div>
<ol class="day-strip">${h.day.map(([time, title, text], i) => `<li class="rv" style="--i:${i};--k:${(i / (h.day.length - 1)).toFixed(2)}"><span class="day-time">${time}</span><b class="h3">${title}</b><span>${text}</span></li>`).join('')}</ol></section>

<section class="where wrap" data-tone="cold"><div>${head(h.whereLabel, h.whereTitle, h.whereText)}
<p class="rv addr">${ICON.pin}<span>${t.ui.address}</span></p>
<p class="rv"><a class="btn btn-line" href="${MAPS}" target="_blank" rel="noopener">${t.ui.maps}<span class="sr"> (${t.ui.external})</span>${ICON.arrow}</a></p></div>
<div class="route rv" aria-hidden="true"><div class="route-line"><i></i></div><div class="route-a"><b>Ushuaia</b><span>km 0</span></div><div class="route-mid">${ICON.chair}<span>Ruta 3</span></div><div class="route-b"><b>Castor Ski Lodge</b><span>km 26</span></div></div></section>
${ctaBand(t)}`;
  },

  lodge(t) {
    const p = t.lodge;
    return `${pageHero(t, 'lodge', p, 'aerial-1')}
${p.blocks.map((b, i) => `<section class="split wrap${i % 2 ? ' flip' : ''}" data-tone="${b.tone || 'cold'}"><figure class="rv-img frame" data-parallax="${i % 2 ? '0.05' : '-0.05'}">${img(t, b.img, { sizes: '(min-width: 900px) 48vw, 92vw' })}</figure><div>${label(b.label)}<h2 class="h2 rv">${b.title}</h2><p class="lead rv">${b.text}</p></div></section>`).join('')}
<section class="incl" data-tone="warm"><div class="wrap">${head(t.home.incLabel, t.home.incTitle, t.home.incLead)}${includedBlock(t)}</div><div class="wrap">${passBlock(t)}</div></section>
<section class="split wrap" data-tone="cold"><figure class="rv-img frame" data-parallax="-0.05">${img(t, 'lockers-1', { sizes: '(min-width: 900px) 48vw, 92vw' })}</figure><div>${label(p.lockLabel)}<h2 class="h2 rv">${p.lockTitle}</h2><p class="lead rv">${p.lockText}</p><p class="rv note">${p.lockWhere}</p></div></section>
${gallery(t, GALLERIES.lodge, p.galTitle, 'lodge')}${ctaBand(t)}`;
  },

  cabanas(t) {
    const p = t.cabanas;
    const jump = `<nav class="jump" aria-label="${esc(p.jump)}"><div class="wrap">${Object.keys(CABINS).map((id) => `<a href="#${id}">${t.cabins[id].name}<span>${CABINS[id].m2} m²</span></a>`).join('')}</div></nav>`;
    const sections = Object.entries(CABINS).map(([id, c], i) => {
      const tc = t.cabins[id];
      return `<section class="cabin" id="${id}" data-tone="${i === 1 ? 'warm' : 'cold'}"><div class="wrap cabin-top">
<div class="cabin-copy">${label(`${tc.cap} · ${tc.levels}`)}<h2 class="h2 rv">${tc.name}</h2>
<p class="cabin-m2 rv"><span class="label">${p.surface}</span><b>${c.m2}</b><span>m²</span></p>
<div class="cabin-cta rv"><a class="btn btn-ember" href="${href('reservar')}?cabana=${id}">${t.home.ask}</a><a class="btn btn-line" href="${biggest(c.plan)}" data-plan data-w="${IMGS[c.plan].w}" data-h="${IMGS[c.plan].h}" data-alt="${esc(t.alt[c.plan])}">${t.ui.plan}</a></div></div>
<div class="cabin-specs">${tc.groups.map(([g, items]) => `<div class="rv"><h3 class="h4">${g}</h3>${list(items)}</div>`).join('')}</div></div>
<ul class="gal-strip" data-gallery="${id}" aria-label="${esc(t.ui.photos)}: ${esc(tc.name)}">${[c.cover, ...c.gallery].map((n, k) => `<li class="rv-img" style="--i:${k % 4}"><a href="${biggest(n)}" data-w="${IMGS[n].w}" data-h="${IMGS[n].h}" aria-label="${esc(t.ui.open)}: ${esc(t.alt[n])}">${img(t, n, { sizes: '(min-width: 900px) 40vw, 82vw' })}</a></li>`).join('')}</ul></section>`;
    }).join('');
    return `${pageHero(t, 'cabanas', p, 'cabin-forest')}${jump}${sections}
<section class="wrap allnote" data-tone="cold"><p class="lead rv">${t.cabins.all}</p></section>${ctaBand(t)}`;
  },

  gastronomia(t) {
    const p = t.gastronomia;
    return `${pageHero(t, 'gastronomia', p, 'dish-4', 'warm')}
<section class="split wrap" data-tone="warm"><figure class="rv-img frame" data-parallax="-0.05">${img(t, 'cordero', { sizes: '(min-width: 900px) 48vw, 92vw' })}</figure><div>${label('Morada del Águila')}<h2 class="h2 rv">${p.introTitle}</h2><p class="lead rv">${p.intro}</p></div></section>
<section class="moments" data-tone="warm"><div class="wrap moments-grid">${p.moments.map((m, i) => `<article class="moment rv-img" style="--i:${i}"><figure>${img(t, m.img, { sizes: '(min-width: 900px) 30vw, 92vw' })}</figure><p class="label">${m.time}</p><h3 class="h3">${m.title}</h3><p>${m.text}</p></article>`).join('')}</div>
<p class="wrap note-pill rv">${ICON.check}<span>${p.note}</span></p></section>
${gallery(t, GALLERIES.gastronomia, p.galTitle, 'gastro')}${ctaBand(t)}`;
  },

  spa(t) {
    const p = t.spa;
    return `${pageHero(t, 'spa', p, 'pool')}
<section class="split wrap" data-tone="cold"><figure class="rv-img frame" data-parallax="-0.05">${img(t, 'jacuzzi-out', { sizes: '(min-width: 900px) 48vw, 92vw' })}</figure><div>${label('Alpino')}<h2 class="h2 rv">${p.introTitle}</h2><p class="lead rv">${p.intro}</p></div></section>
<section class="facts wrap" data-tone="warm"><div class="rv"><h2 class="h3">${p.listTitle}</h2><ul class="chips">${p.list.map((x) => `<li>${x}</li>`).join('')}</ul></div>
<div class="rv"><h2 class="h3">${t.ui.hours}</h2><dl class="hours">${p.hours.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="note-pill">${ICON.check}<span>${p.note}</span></p></div></section>
${gallery(t, GALLERIES.spa, p.galTitle, 'spa')}${ctaBand(t)}`;
  },

  actividades(t) {
    const p = t.actividades;
    return `${pageHero(t, 'actividades', p, 'aerial-rink')}
${p.items.map((b, i) => `<section class="split wrap${i % 2 ? ' flip' : ''}" data-tone="cold"><figure class="rv-img frame" data-parallax="${i % 2 ? '0.05' : '-0.05'}">${img(t, b.img, { sizes: '(min-width: 900px) 48vw, 92vw' })}</figure><div>${label(b.label)}<h2 class="h2 rv">${b.title}</h2><p class="lead rv">${b.text}</p></div></section>`).join('')}
<section class="extra" data-tone="warm"><div class="wrap">${head(p.extraLabel, p.extraTitle, p.extraText)}
<p class="rv extra-cta"><a class="btn btn-ember" href="${href('reservar')}">${t.ui.book}${ICON.arrow}</a><a class="btn btn-line" href="${CONFIG.cerro}" target="_blank" rel="noopener">${p.cerro}<span class="sr"> (${t.ui.external})</span></a></p></div></section>${ctaBand(t)}`;
  },

  ayuda(t) {
    const p = t.ayuda;
    return `${pageHero(t, 'ayuda', p, 'aerial-3')}
<section class="faq wrap" data-tone="cold">${p.groups.map(([g, qs]) => `<div class="faq-group"><h2 class="h3 rv">${g}</h2>${qs.map(([q, a]) => `<details class="rv"><summary><span>${q}</span>${ICON.plus}</summary><div class="faq-a"><p>${a.replace(CONFIG.email, `<a href="mailto:${CONFIG.email}">${CONFIG.email}</a>`)}</p></div></details>`).join('')}</div>`).join('')}</section>
<section class="extra" data-tone="warm"><div class="wrap"><h2 class="h2 rv">${p.moreTitle}</h2><p class="lead rv">${p.moreText} <a href="mailto:${CONFIG.email}">${CONFIG.email}</a></p></div></section>${ctaBand(t)}`;
  },

  reservar(t) {
    const p = t.reservar, f = p.f;
    const stepper = (id, lab, help, val, min) => `<div class="field-step"><div><label for="${id}">${lab}</label><small>${help}</small></div><div class="stepper sm" data-stepper><button type="button" data-step="-1" aria-label="${esc(lab)} −">${ICON.minus}</button><input id="${id}" name="${id}" type="number" inputmode="numeric" min="${min}" max="14" value="${val}"><button type="button" data-step="1" aria-label="${esc(lab)} +">${ICON.plus}</button></div></div>`;
    return `${pageHero(t, 'reservar', p, 'ext-4')}
<section class="book wrap" data-tone="cold">
<form class="form" id="book" novalidate data-book>
<fieldset><legend class="h3">${f.dates}</legend><div class="row2">
<div class="field"><label for="in">${f.checkin}</label><input id="in" name="in" type="date" required></div>
<div class="field"><label for="out">${f.checkout}</label><input id="out" name="out" type="date" required></div></div>
<p class="err" data-err="dates" role="alert" hidden></p></fieldset>
<fieldset><legend class="h3">${f.guests}</legend>${stepper('adults', f.adults, f.adultsHelp, 2, 1)}${stepper('kids', f.kids, f.kidsHelp, 0, 0)}${stepper('babies', f.babies, f.babiesHelp, 0, 0)}</fieldset>
<fieldset><legend class="h3">${f.cabin}</legend><div class="seg" role="radiogroup" aria-label="${esc(f.cabin)}">
<label><input type="radio" name="cabin" value="auto" checked><span>${f.auto}</span></label>${Object.keys(CABINS).map((id) => `<label><input type="radio" name="cabin" value="${id}"><span>${t.cabins[id].name}<small>${CABINS[id].m2} m²</small></span></label>`).join('')}</div></fieldset>
<fieldset><legend class="h3">${f.extras}</legend><div class="checks">${[['passes', f.passes], ['rental', f.rental], ['crib', f.crib]].map(([k, l]) => `<label><input type="checkbox" name="${k}" id="x-${k}"><span>${l}</span></label>`).join('')}</div></fieldset>
<fieldset><legend class="h3">${f.you}</legend>
<div class="field"><label for="name">${f.name}</label><input id="name" name="name" type="text" autocomplete="name" required><p class="err" data-err="name" role="alert" hidden></p></div>
<div class="row2"><div class="field"><label for="email">${f.email}</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required><p class="err" data-err="email" role="alert" hidden></p></div>
<div class="field"><label for="phone">${f.phone} <small>(${f.optional})</small></label><input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel"></div></div>
<div class="field"><label for="msg">${f.msg} <small>(${f.optional})</small></label><textarea id="msg" name="msg" rows="3" placeholder="${esc(f.msgPh)}"></textarea></div></fieldset>
<div class="form-actions"><button class="btn btn-ember btn-lg" type="submit">${f.send}${ICON.arrow}</button><button class="btn btn-line" type="button" data-copy data-done="${esc(f.copied)}">${f.copy}</button></div>
<p class="note">${f.note}</p>
</form>
<aside class="summary" aria-live="polite"><div class="summary-card"><p class="label">${p.s.title}</p><p class="summary-dates" data-sum="dates">${p.s.none}</p><p class="summary-guests" data-sum="guests"></p>
<div class="summary-cabin"><span class="label">${p.s.suggest}</span><b data-sum="cabin"></b><small data-sum="m2"></small></div>
<p class="label">${t.ui.included}</p><ul class="ticks sm">${t.included.map(([a]) => `<li>${ICON.check}<span>${a}</span></li>`).join('')}</ul></div></aside>
</section>
<section class="after" data-tone="warm"><div class="wrap after-grid">
<div><h2 class="h3 rv">${p.stepsTitle}</h2><ol class="steps">${p.steps.map(([a, b], i) => `<li class="rv" style="--i:${i}"><b>${a}</b><span>${b}</span></li>`).join('')}</ol></div>
<div><h2 class="h3 rv">${p.payTitle}</h2><div class="rv">${list(p.pay)}</div><p class="rv"><a class="link" href="${href('ayuda')}">${t.nav.ayuda}${ICON.arrow}</a></p></div>
<div><h2 class="h3 rv">${p.contactTitle}</h2><p class="rv"><a class="biglink" href="mailto:${CONFIG.email}">${CONFIG.email}</a></p><p class="rv addr">${ICON.pin}<span>${t.ui.address}</span></p><p class="rv"><a class="link" href="${MAPS}" target="_blank" rel="noopener">${t.ui.maps}<span class="sr"> (${t.ui.external})</span>${ICON.arrow}</a></p></div>
</div></section>`;
  },

  terminos(t) {
    const p = t.terminos;
    const lines = fs.readFileSync(path.join(ROOT, 'content/terminos.es.txt'), 'utf8').split('\n').filter(Boolean);
    let html = '', inList = false;
    for (const l of lines) {
      const li = /^-\s?/.test(l);
      if (inList && !li) { html += '</ul>'; inList = false; }
      if (li) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${esc(l.replace(/^-\s?/, ''))}</li>`; }
      else if (l.length < 60 && !/^\d/.test(l) && !/\.$/.test(l)) html += /:$/.test(l) ? `<h3 class="h4">${esc(l.replace(/:$/, ''))}</h3>` : `<h2 class="h3">${esc(l)}</h2>`;
      else html += `<p>${esc(l)}</p>`;
    }
    if (inList) html += '</ul>';
    return `<section class="doc-head wrap" data-tone="cold"><nav class="crumbs" aria-label="${esc(t.ui.breadcrumb)}"><a href="${href('index')}">${t.nav.home}</a><span aria-hidden="true">/</span><span aria-current="page">${t.ui.legal}</span></nav><h1 class="h1">${p.h1}</h1><p class="lead">${p.lead}</p></section>
<section class="doc wrap" data-tone="cold">${html}</section>`;
  },
};

/* ---------- layout ---------- */
function layout(t, slug, body) {
  const p = slug === 'index' ? t.home : t[slug];
  const url = (l, s = slug) => `${CONFIG.siteUrl}/${l}/${s === 'index' ? '' : s + '.html'}`;
  const langsFor = slug === 'terminos' ? ['es'] : Object.keys(LANGS);
  const alternates = langsFor.map((l) => `<link rel="alternate" hreflang="${LANGS[l].htmlLang}" href="${url(l)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${url('es')}">`;
  const termsHref = t.code === 'es' ? href('terminos') : '../es/terminos.html';
  const langLinks = (cls) => `<div class="${cls}" role="group" aria-label="${esc(t.ui.langs)}">${Object.keys(LANGS).map((l) => `<a href="../${l}/${langsFor.includes(l) ? href(slug) : 'index.html'}" lang="${LANGS[l].htmlLang}" hreflang="${LANGS[l].htmlLang}"${l === t.code ? ' aria-current="true"' : ''} title="${LANGS[l].name}">${l.toUpperCase()}</a>`).join('')}</div>`;
  const navLinks = NAV.map((s) => `<a href="${href(s)}"${s === slug ? ' aria-current="page"' : ''}>${t.nav[s]}</a>`).join('');
  const toneBtn = (cls) => `<button class="${cls}" type="button" data-tone-toggle aria-pressed="false" aria-label="${esc(t.ui.toneHelp)}" title="${esc(t.ui.toneHelp)}"><span class="tone-ico tone-cold">${ICON.flake}</span><span class="tone-ico tone-warm">${ICON.flame}</span><span class="tone-txt" data-on="${esc(t.ui.toneWarm)}" data-off="${esc(t.ui.toneCold)}">${t.ui.toneCold}</span></button>`;
  const social = [CONFIG.facebook && `<a href="${CONFIG.facebook}" target="_blank" rel="noopener">Facebook<span class="sr"> (${t.ui.external})</span></a>`, CONFIG.instagram && `<a href="${CONFIG.instagram}" target="_blank" rel="noopener">Instagram<span class="sr"> (${t.ui.external})</span></a>`, CONFIG.whatsapp && `<a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">WhatsApp<span class="sr"> (${t.ui.external})</span></a>`].filter(Boolean).join('');
  const i18n = { ui: t.ui, people: [t.ui.person, t.ui.people], cabins: Object.fromEntries(Object.keys(CABINS).map((id) => [id, { name: t.cabins[id].name, m2: CABINS[id].m2, min: CABINS[id].min, max: CABINS[id].max }])), book: slug === 'reservar' ? { s: t.reservar.s, e: t.reservar.e } : undefined, email: CONFIG.email };

  let schema = '';
  if (slug === 'index') schema = JSON.stringify({ '@context': 'https://schema.org', '@type': 'LodgingBusiness', name: 'Castor Ski Lodge', description: p.desc, url: url(t.code), image: `${CONFIG.siteUrl}/assets/img/og.jpg`, email: CONFIG.email, numberOfRooms: 15, checkinTime: '15:00', checkoutTime: '10:00', address: { '@type': 'PostalAddress', streetAddress: 'Ruta Nacional 3, km 26', addressLocality: 'Ushuaia', addressRegion: 'Tierra del Fuego', addressCountry: 'AR' }, geo: { '@type': 'GeoCoordinates', latitude: CONFIG.geo.lat, longitude: CONFIG.geo.lng }, amenityFeature: t.included.map(([n]) => ({ '@type': 'LocationFeatureSpecification', name: n, value: true })), sameAs: [CONFIG.facebook, CONFIG.instagram].filter(Boolean) });
  if (slug === 'ayuda') schema = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.groups.flatMap(([, qs]) => qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))) });

  return `<!doctype html>
<html lang="${t.htmlLang}" data-page="${slug}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${CONFIG.draft ? '<meta name="robots" content="noindex, nofollow">' : ''}
<link rel="canonical" href="${url(t.code)}">${alternates}
<meta property="og:type" content="website"><meta property="og:site_name" content="Castor Ski Lodge"><meta property="og:locale" content="${t.og}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url(t.code)}">
<meta property="og:image" content="${CONFIG.siteUrl}/assets/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F1F5F8">
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="../assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../assets/fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../assets/css/styles.css?v=${VERSION}">
<script>(function(d){d.classList.add('js');try{if(localStorage.getItem('csl-mode')==='warm')d.dataset.mode='warm'}catch(e){}setTimeout(function(){if(!window.__csl)d.classList.remove('js')},3500)})(document.documentElement)</script>
${schema ? `<script type="application/ld+json">${schema}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">${t.ui.skip}</a>
<canvas class="sky" aria-hidden="true"></canvas>
<header class="hdr" data-hdr>
<a class="brand" href="${href('index')}" aria-label="Castor Ski Lodge: ${esc(t.nav.home)}"><span class="brand-mark">${ICON.peak}</span><span class="brand-name">Castor<b>Ski Lodge</b></span></a>
<nav class="nav" aria-label="${esc(t.ui.main)}">${navLinks}</nav>
<div class="hdr-tools">${toneBtn('tone-btn')}${langLinks('langs')}<a class="btn btn-ember btn-sm hdr-book" href="${href('reservar')}">${t.ui.bookShort}</a>
<button class="menu-btn" type="button" aria-haspopup="dialog" aria-controls="menu" data-menu-open><span class="sr">${t.ui.menu}</span><i></i><i></i></button></div>
<div class="lift" aria-hidden="true"><span class="lift-chair">${ICON.chair}</span></div>
</header>
<dialog class="menu" id="menu" aria-label="${esc(t.ui.menu)}">
<div class="menu-top"><span class="brand"><span class="brand-mark">${ICON.peak}</span><span class="brand-name">Castor<b>Ski Lodge</b></span></span><button class="menu-close" type="button" data-menu-close><span class="sr">${t.ui.close}</span><i></i><i></i></button></div>
<nav class="menu-nav" aria-label="${esc(t.ui.main)}"><a href="${href('index')}"${slug === 'index' ? ' aria-current="page"' : ''}>${t.nav.home}</a>${navLinks}</nav>
<div class="menu-foot"><a class="btn btn-ember btn-lg" href="${href('reservar')}">${t.ui.book}${ICON.arrow}</a><div class="menu-tools">${toneBtn('tone-btn wide')}${langLinks('langs')}</div></div>
</dialog>
<main id="main">${body}</main>
<footer class="ftr" data-tone="warm"><div class="wrap ftr-grid">
<div class="ftr-brand"><span class="brand"><span class="brand-mark">${ICON.peak}</span><span class="brand-name">Castor<b>Ski Lodge</b></span></span><p>${t.ui.footTag}</p><p class="addr">${ICON.pin}<span>${t.ui.address}</span></p></div>
<nav aria-label="${esc(t.ui.explore)}"><p class="label">${t.ui.explore}</p>${NAV.map((s) => `<a href="${href(s)}">${t.nav[s]}</a>`).join('')}<a href="${href('reservar')}">${t.ui.book}</a></nav>
<div><p class="label">${t.ui.contact}</p><a href="mailto:${CONFIG.email}">${CONFIG.email}</a>${social}<a href="${MAPS}" target="_blank" rel="noopener">${t.ui.maps}<span class="sr"> (${t.ui.external})</span></a><a href="${CONFIG.cerro}" target="_blank" rel="noopener">${t.nav.cerro}<span class="sr"> (${t.ui.external})</span></a></div>
</div><div class="wrap ftr-base"><span>© ${new Date().getFullYear()} ${t.ui.rights}</span><a href="${termsHref}">${t.ui.legal}${t.ui.termsOnlyEs ? ` (${t.ui.termsOnlyEs})` : ''}</a>${langLinks('langs')}</div></footer>
${slug === 'reservar' ? '' : `<a class="dock" href="${href('reservar')}" data-dock><span>${t.ui.book}</span>${ICON.arrow}</a>`}
<script type="application/json" id="i18n">${JSON.stringify(i18n).replace(/</g, '\\u003c')}</script>
<script src="../assets/js/app.js?v=${VERSION}" defer></script>
</body>
</html>
`;
}

/* ---------- build ---------- */
const write = (file, content) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content); };
let count = 0;
const sitemap = [];
for (const [code, t] of Object.entries(LANGS)) {
  for (const slug of [...PAGES, ...(code === 'es' ? ['terminos'] : [])]) {
    write(path.join(OUT, code, `${slug}.html`), layout(t, slug, pages[slug](t)));
    sitemap.push(`${CONFIG.siteUrl}/${code}/${slug === 'index' ? '' : slug + '.html'}`);
    count++;
  }
}
write(path.join(OUT, 'assets/css/styles.css'), fs.readFileSync(path.join(ROOT, 'src/styles.css')));
write(path.join(OUT, 'assets/js/app.js'), fs.readFileSync(path.join(ROOT, 'src/app.js')));
write(path.join(OUT, 'assets/favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0E1F2B"/><path d="M10 46 25 24l7 10 8-16 14 28" fill="none" stroke="#F0A35E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
// Entrada: elige idioma por navegador y cae en español
write(path.join(OUT, 'index.html'), `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Castor Ski Lodge</title><meta name="robots" content="noindex"><link rel="canonical" href="${CONFIG.siteUrl}/es/"><script>var l=(navigator.language||'es').slice(0,2).toLowerCase();location.replace((l==='pt'||l==='en'?l:'es')+'/'+location.search)</script><meta http-equiv="refresh" content="1;url=es/"></head><body><a href="es/">Castor Ski Lodge</a></body></html>`);
write(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write(path.join(OUT, 'robots.txt'), CONFIG.draft ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${CONFIG.siteUrl}/sitemap.xml\n`);
console.log(`${count} páginas generadas en dist/`);
