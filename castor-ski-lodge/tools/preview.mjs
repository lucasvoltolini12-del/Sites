// Empaqueta todo dist/ en UN solo archivo HTML (páginas, estilos, fuentes y fotos adentro),
// para revisar la propuesta sin servidor ni hosting. Uso: node tools/preview.mjs [salida.html]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'preview.html'));
const b64 = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;

// Fotos: una sola medida por imagen (liviana), la portada un poco más grande.
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/images.json'), 'utf8'));
const IMG = {};
for (const [name, m] of Object.entries(manifest)) {
  const cap = name === 'hero-aerial' ? 1440 : 720;
  const w = m.widths.filter((x) => x <= cap).pop() || m.widths[0];
  IMG[name] = b64(path.join(DIST, 'assets/img', `${name}-${w}.webp`), 'image/webp');
}

const CSS = fs.readFileSync(path.join(DIST, 'assets/css/styles.css'), 'utf8')
  .replace(/url\((["']?)\.\.\/fonts\/([a-z0-9-]+\.woff2)\1\)/g, (_, q, f) => `url(${b64(path.join(DIST, 'assets/fonts', f), 'font/woff2')})`)
  .replace('@view-transition{navigation:auto}', '')
  + '\n.pv-strip{position:fixed;inset:0 0 auto 0;height:24px;z-index:60;background:#0E1F2B;color:#fff;font:600 11px/24px var(--f-label);letter-spacing:.12em;text-transform:uppercase;text-align:center;white-space:nowrap;overflow:hidden}.hdr{top:24px}';
// Franja fija: deja claro que es una propuesta y no el sitio del lodge.
const STRIP = { es: 'Propuesta de rediseño · no es el sitio oficial', pt: 'Proposta de redesign · não é o site oficial', en: 'Redesign proposal · not the official site' };
const JS = fs.readFileSync(path.join(DIST, 'assets/js/app.js'), 'utf8');
if (/<\/script/i.test(JS) || /<\/style/i.test(CSS)) throw new Error('El JS o el CSS contienen una etiqueta de cierre: no se pueden incrustar.');

// Navegación dentro del archivo: intercepta los enlaces entre páginas y reescribe el documento.
const NAV = `(function(){var root=document.documentElement;
if(window.__cslArrived){root.classList.add('leaving');requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.remove('leaving')})})}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
var m=/^(?:\\.\\.\\/(es|pt|en)\\/)?([a-z]+)\\.html(\\?[^#]*)?(#.*)?$/.exec(a.getAttribute('href'));if(!m)return;
e.preventDefault();e.stopImmediatePropagation();
var key=(m[1]||window.__cslCur.split('/')[0])+'/'+m[2];
if(key===window.__cslCur&&m[4]&&!m[3]){var t=document.getElementById(m[4].slice(1));if(t)t.scrollIntoView({behavior:'smooth'});return}
if(!window.__cslPages[key])return;
root.classList.add('leaving');setTimeout(function(){window.__cslGo(key,m[3]||'',m[4]||'')},matchMedia('(prefers-reduced-motion: reduce)').matches?0:430)},true)})();`;

const PAGES = {};
for (const lang of ['es', 'pt', 'en']) {
  for (const file of fs.readdirSync(path.join(DIST, lang)).filter((f) => f.endsWith('.html'))) {
    let h = fs.readFileSync(path.join(DIST, lang, file), 'utf8');
    h = h.replace(/<link rel="(?:preload|icon|canonical|alternate)"[^>]*>\n?/g, '')
      .replace(/<link rel="stylesheet"[^>]*>/, '<style>%%CSS%%</style>')
      .replace(/<script src="[^"]*app\.js[^"]*"[^>]*><\/script>/, '<script>%%JS%%</script><script>%%NAV%%</script>')
      .replace(/<body([^>]*)>/, (m) => `${m}<div class="pv-strip">${STRIP[lang]}</div>`)
      .replace(/ (?:srcset|sizes)="[^"]*"/g, '')
      .replace(/\.\.\/assets\/img\/([a-z0-9-]+?)-\d+\.webp/g, '%%IMG:$1%%');
    for (const tok of ['%%CSS%%', '%%JS%%', '%%NAV%%']) if (!h.includes(tok)) throw new Error(`${lang}/${file}: falta ${tok}`);
    const left = h.match(/\.\.\/assets\/[^"')\s]+/g);
    if (left && left.some((u) => !/og\.jpg/.test(u))) throw new Error(`${lang}/${file}: recurso sin incrustar ${left[0]}`);
    PAGES[`${lang}/${file.replace('.html', '')}`] = h;
  }
}

const safe = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const boot = `window.__cslPreview=true;window.__cslPages=${safe(PAGES)};window.__cslImg=${safe(IMG)};window.__cslCss=${safe(CSS)};window.__cslJs=${safe(JS)};window.__cslNavJs=${safe(NAV)};
window.__cslGo=function(key,search,hash){var p=window.__cslPages[key];if(!p)return;
window.__cslArrived=!!window.__cslCur;window.__cslCur=key;window.__cslSearch=search||'';
var I=window.__cslImg,h=p.replace(/%%IMG:([a-z0-9-]+)%%/g,function(_,n){return I[n]||''}).replace('%%CSS%%',function(){return window.__cslCss}).replace('%%JS%%',function(){return window.__cslJs}).replace('%%NAV%%',function(){return window.__cslNavJs});
document.open();document.write(h);document.close();
if(hash){var t=document.getElementById(hash.slice(1));if(t){t.scrollIntoView();return}}scrollTo(0,0)};
var l=(navigator.language||'es').slice(0,2).toLowerCase();window.__cslGo((l==='pt'||l==='en'?l:'es')+'/index');`;

fs.writeFileSync(OUT, `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Castor Ski Lodge · proposta de redesign (não oficial)</title><meta name="claude:search" content="Unofficial redesign proposal for a ski lodge website, shown as a clickable prototype in Spanish, Portuguese and English. Browse the home page, cabins, dining, spa, activities, help and an availability request form. Photo-led layout that shifts from a cold snowy palette to a warm fireside one, with a draggable window comparing outside and inside. Also called a website mockup or concept site."></head><body><script>${boot}</script></body></html>`);
console.log(`${Object.keys(PAGES).length} páginas en ${OUT} (${(fs.statSync(OUT).size / 1048576).toFixed(1)} MB)`);
