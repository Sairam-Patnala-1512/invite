/* DEMO ONLY - palette browser. Linked by build.py while DEMO is true in
   source/events.py; never part of a shipped build (.gitignore excludes it).
   Reads the candidate list that demo-themes.css declares, applies a palette
   by swapping data-event on <html>, and asks invite.js to repaint the
   generated artwork so switching is instant and keeps the doors open. */
{
const KEY = 'demo-theme';
const root = document.documentElement;
const own = root.getAttribute('data-event');            // this page's real theme

const THEMES = window.__DEMO_THEMES || [];
const all = [{ id: own, label: 'This page (' + own + ')', own: true }, ...THEMES];

const css = document.createElement('style');
css.textContent = `
.dmo{position:fixed;left:50%;translate:-50% 0;bottom:14px;z-index:60;font:500 13px Jost,system-ui,sans-serif}
.dmo-btn{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;
 border:1.5px solid var(--line-mid,#c9a24a99);background:var(--card,#fffffff2);color:var(--ink,#333);
 cursor:pointer;box-shadow:0 10px 30px #0000002e;backdrop-filter:blur(8px)}
.dmo-btn svg{width:18px;height:18px}
.dmo-panel{position:absolute;bottom:56px;left:50%;translate:-50% 0;width:min(92vw,430px);
 max-height:62vh;overflow:auto;padding:12px;border-radius:18px;
 border:1px solid var(--line-soft,#c9a24a55);background:var(--card,#fffffff7);
 box-shadow:0 24px 60px #00000038;backdrop-filter:blur(10px);display:none}
.dmo.open .dmo-panel{display:block}
.dmo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:9px}
.dmo-sw{display:grid;gap:6px;padding:8px;border-radius:13px;cursor:pointer;text-align:left;
 border:1.5px solid transparent;background:#8881;color:inherit;font:inherit}
.dmo-sw[aria-pressed=true]{border-color:var(--gold,#b8913c);background:#8882}
.dmo-sw .chip{height:38px;border-radius:9px;border:1px solid #0001;position:relative;overflow:hidden}
.dmo-sw .chip i{position:absolute;bottom:5px;width:12px;height:12px;border-radius:50%;border:1px solid #fff6}
.dmo-sw .chip i.g{left:6px}.dmo-sw .chip i.a{left:22px}
.dmo-sw span{font-size:11.5px;line-height:1.25;opacity:.85}
.dmo-note{margin:10px 2px 2px;font-size:11px;opacity:.6;line-height:1.4}
@media(max-width:380px){.dmo-grid{grid-template-columns:repeat(2,1fr)}}`;
document.head.appendChild(css);

const wrap = document.createElement('div');
wrap.className = 'dmo';
wrap.innerHTML = `
<button class="dmo-btn" type="button" aria-expanded="false">
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
  <path d="M12 3a9 9 0 1 0 0 18c1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.1 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.3-9-7.3z"/>
  <circle cx="7.5" cy="11" r="1.1" fill="currentColor"/><circle cx="10.5" cy="7" r="1.1" fill="currentColor"/>
  <circle cx="15" cy="7.6" r="1.1" fill="currentColor"/><circle cx="17.5" cy="11" r="1.1" fill="currentColor"/>
 </svg><b style="font-weight:600">Themes</b></button>
<div class="dmo-panel"><div class="dmo-grid"></div>
 <p class="dmo-note">Demo only — not part of the invitation guests receive.
 Your pick is remembered across the pages.</p></div>`;
document.body.appendChild(wrap);

const btn = wrap.querySelector('.dmo-btn');
const grid = wrap.querySelector('.dmo-grid');

const apply = id => {
  root.setAttribute('data-event', id);
  try { id === own ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, id); } catch (e) {}
  grid.querySelectorAll('.dmo-sw').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  if (window.__repaintTheme) window.__repaintTheme();
};

// A swatch previews a palette by borrowing its own tokens off a probe element.
const probe = document.createElement('div');
probe.style.cssText = 'position:absolute;visibility:hidden';
document.body.appendChild(probe);
const peek = id => {
  // The page's own palette lives on :root, which a probe cannot match;
  // read that one straight off <html>.
  probe.setAttribute('data-event', id);
  const c = getComputedStyle(id === own ? root : probe);
  return { grad: c.getPropertyValue('--bg-grad').trim() || c.getPropertyValue('--bg').trim(),
           gold: c.getPropertyValue('--gold').trim(),
           accent: c.getPropertyValue('--emb-petal').trim() };
};

grid.innerHTML = all.map(t => {
  const p = peek(t.id);
  return `<button class="dmo-sw" type="button" data-id="${t.id}" aria-pressed="false">
    <span class="chip" style="background:${p.grad}">
      <i class="g" style="background:${p.gold}"></i><i class="a" style="background:${p.accent}"></i>
    </span><span>${t.label}</span></button>`;
}).join('');
probe.remove();

grid.addEventListener('click', e => {
  const b = e.target.closest('.dmo-sw');
  if (b) apply(b.dataset.id);
});
btn.addEventListener('click', () => {
  const open = wrap.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
});

let saved = null;
try { saved = localStorage.getItem(KEY); } catch (e) {}
apply(saved && all.some(t => t.id === saved) ? saved : own);
}
