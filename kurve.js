// Verlaufs-Charts für Programm und Handy: Fadenkreuz mit Maus oder Finger, Zeiträume, mehrere Ansichten.
// Ohne eingebettete Stile, weil die Handy-Seite sie nicht erlaubt. Farben kommen als SVG-Attribut oder per Skript.
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const T = d => Date.parse(String(d).slice(0, 10) + 'T12:00Z'), TAG = 864e5;
const tag = d => String(d).slice(0, 10).split('-').reverse().join('.');
const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
export const ZEITEN = [['1M', 31], ['3M', 92], ['6M', 183], ['1J', 366], ['Max', 1e6]];

function stufen(min, max, zahl = 4) {
  if (max - min < 1e-9) { const p = Math.abs(max) * .02 || 1; max += p; min -= p }
  const r = (max - min) / zahl, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= r * .999), out = [];
  for (let v = Math.floor(min / s + 1e-9) * s; v < max + s * .999; v += s) out.push(+v.toFixed(10));
  return out;
}
function zeitmarken(a, b, breite) {
  const tage = (b - a) / TAG, soll = Math.max(2, Math.floor(breite / 74)), out = [];
  if (tage < 75) { const s = Math.max(1, Math.ceil(tage / soll)); for (let t = b; t >= a; t -= s * TAG) { const d = new Date(t); out.push([t, `${d.getUTCDate()}. ${MON[d.getUTCMonth()]}`]) } return out }
  const monate = tage / 30.4, s = [1, 2, 3, 6, 12, 24, 36, 60, 120].find(x => monate / x <= soll) || 120, d = new Date(a);
  let m = d.getUTCFullYear() * 12 + d.getUTCMonth() + 1; m = Math.ceil(m / s) * s;
  for (; ; m += s) { const t = Date.UTC(Math.floor(m / 12), m % 12, 1, 12); if (t > b) break; out.push([t, s >= 12 ? String(Math.floor(m / 12)) : `${MON[m % 12]} ${String(Math.floor(m / 12)).slice(2)}`]) }
  return out;
}

// Kleine Linie ohne Achsen für Karten. Gibt SVG-Text zurück.
export function funken(werte, farbe, b = 120, h = 36) {
  const p = werte.map((v, i) => [i, v]).filter(([, v]) => v != null); if (p.length < 2) return '';
  const min = Math.min(...p.map(x => x[1])), max = Math.max(...p.map(x => x[1])), n = p.at(-1)[0] - p[0][0] || 1;
  const x = i => ((i - p[0][0]) / n * (b - 6) + 3).toFixed(1), y = v => (h - 3 - (v - min) / (max - min || 1) * (h - 6)).toFixed(1);
  return `<svg class="kv-funken" viewBox="0 0 ${b} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="M${p.map(([i, v]) => x(i) + ' ' + y(v)).join('L')}" fill="none" stroke="${esc(farbe)}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}

/* Ein Chart mit Umschaltern.
   tage: ISO-Daten. modi: [{k, l, fmt, achse, reihen: [{name, farbe, werte, strich, flaeche}], relativ, null0, marken: [{i, art, text}], hinweis}]
   relativ: Werte sind aufgelaufene Entwicklung (0.12 = 12 %) und beginnen im gewählten Zeitraum bei null.
   wahl: Objekt {modus, zeit}, das die Auswahl über Neuzeichnungen hinweg merkt. */
export function kurvenfeld(el, { tage, modi, wahl = {}, H = 300, zeiten = ZEITEN, klick, tagText }) {
  const zp = d => (tagText || tag)(d);
  const gesamt = tage.length ? (T(tage.at(-1)) - T(tage[0])) / TAG : 0;
  modi = modi.filter(m => m.reihen.some(r => r.werte.filter(v => v != null).length > 0));
  if (!modi.length) { el.innerHTML = '<div class="kv-leer">Noch keine Werte.</div>'; return }
  zeiten = zeiten.filter(([, d], i) => d > 1e5 || d < gesamt * 1.02 || (i && zeiten[i - 1][1] < gesamt));
  if (zeiten.length > 1 && zeiten.at(-2)[1] >= gesamt) zeiten = [...zeiten.slice(0, -2), zeiten.at(-1)];
  if (!modi.some(m => m.k === wahl.modus)) wahl.modus = modi[0].k;
  if (!zeiten.some(z => z[0] === wahl.zeit)) wahl.zeit = 'Max';
  el.classList.add('kv');
  el.innerHTML = `<div class="kv-kopf"><div class="kv-stand" aria-live="off"></div>${modi.length > 1 ? `<div class="kv-wahl" role="group" aria-label="Ansicht">${modi.map(m => `<button type="button" data-m="${esc(m.k)}">${esc(m.l)}</button>`).join('')}</div>` : ''}</div><div class="kv-bild"></div><div class="kv-leg"></div>${zeiten.length > 1 ? `<div class="kv-wahl kv-zeit" role="group" aria-label="Zeitraum">${zeiten.map(([l]) => `<button type="button" data-z="${l}">${l}</button>`).join('')}</div>` : ''}<p class="kv-hin"></p>`;
  const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)];
  let breite = 0;
  // Platz für Kopfzeile, Legende und Hinweis bleibt über alle Ansichten gleich, damit beim Wechseln und Wischen nichts verspringt
  q('.kv-bild').style.minHeight = H + 'px';
  const mitLeg = Math.max(...modi.map(m => m.reihen.length)); q('.kv-leg').hidden = mitLeg < 2;
  const ruhig = () => { const h = q('.kv-hin'), l = q('.kv-leg'); h.style.minHeight = l.style.minHeight = ''; const alt = h.textContent; let a = 0; for (const m of modi) { h.textContent = m.hinweis || ''; a = Math.max(a, m.hinweis ? h.offsetHeight : 0) } h.textContent = alt; h.style.minHeight = a + 'px'; h.hidden = !a; if (mitLeg > 1) { const spalten = Math.max(1, Math.floor((breite + 14) / 164)); l.style.minHeight = Math.ceil(mitLeg / spalten) * 21 - 1 + 'px' } };
  const rand = m => { const a = m.achse || m.fmt, w = m.reihen.flatMap(r => r.werte.filter(v => v != null)); return Math.max(...stufen(Math.min(...w, ...(m.null0 ? [0] : [])), Math.max(...w, ...(m.null0 ? [0] : []))).map(v => a(v).length)) };
  const raender = Math.min(84, Math.max(...modi.map(rand)) * 6.9 + 12);
  const male = () => {
    const m = modi.find(x => x.k === wahl.modus), ende = T(tage.at(-1)), tief = zeiten.find(z => z[0] === wahl.zeit)[1], ab = ende - tief * TAG;
    qa('[data-m]').forEach(b => { b.classList.toggle('an', b.dataset.m === m.k); b.setAttribute('aria-pressed', b.dataset.m === m.k) });
    qa('[data-z]').forEach(b => { b.classList.toggle('an', b.dataset.z === wahl.zeit); b.setAttribute('aria-pressed', b.dataset.z === wahl.zeit) });
    let v0 = tage.findIndex(d => T(d) >= ab); if (v0 > 0 && T(tage[v0]) > ab + 3 * TAG) v0--; // der letzte Wert davor gehört dazu
    const R = m.reihen.map(r => {
      let w = r.werte.slice(v0);
      if (m.relativ) { const erst = w.find(x => x != null); w = w.map(x => x == null ? null : (1 + x) / (1 + erst) - 1) }
      return { ...r, w };
    }).filter(r => r.w.some(x => x != null));
    const D = tage.slice(v0), alle = R.flatMap(r => r.w).filter(x => x != null);
    if (!alle.length) { q('.kv-bild').innerHTML = '<div class="kv-leer">In diesem Zeitraum gibt es keine Werte.</div>'; q('.kv-stand').innerHTML = '<b>–</b><span>&nbsp;</span>'; q('.kv-leg').innerHTML = ''; return }
    const erste = Math.min(...R.map(r => r.w.findIndex(x => x != null))), letzte = Math.max(...R.map(r => r.w.findLastIndex(x => x != null)));
    const a0 = T(D[erste]), b0 = Math.max(T(D[letzte]), a0 + TAG), st = stufen(Math.min(...alle, ...(m.null0 ? [0] : [])), Math.max(...alle, ...(m.null0 ? [0] : []))), lo = st[0], hi = st.at(-1);
    const W = breite, achse = m.achse || m.fmt, li = Math.max(raender, Math.min(84, Math.max(...st.map(v => achse(v).length)) * 6.9 + 12)), un = 26, re = 12;
    const x = t => li + (t - a0) / (b0 - a0) * (W - li - re), y = v => 10 + (hi - v) / (hi - lo) * (H - un - 10);
    const weg = r => { let d = '', offen = false; r.w.forEach((v, i) => { if (v == null) return; d += (offen ? 'L' : 'M') + x(T(D[i])).toFixed(1) + ' ' + y(v).toFixed(1); offen = true }); return d };
    const eins = R.length === 1 || R[0].flaeche, punkte = r => r.w.filter(v => v != null).length;
    const marken = (m.marken || []).filter(k => k.i >= v0 && R[0].w[k.i - v0] != null);
    q('.kv-bild').innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.l)}, ${esc(wahl.zeit)}" tabindex="0">
      ${st.map(v => `<line class="kv-g${v === 0 ? ' kv-0' : ''}" x1="${li}" x2="${W - re}" y1="${y(v)}" y2="${y(v)}"/><text x="${li - 8}" y="${y(v) + 4}" text-anchor="end">${esc(achse(v))}</text>`).join('')}
      ${zeitmarken(a0, b0, W - li).map(([t, l]) => { const p = x(t); return p < li + 14 || p > W - 20 ? '' : `<text x="${p}" y="${H - 6}" text-anchor="middle">${l}</text>` }).join('')}
      ${eins && punkte(R[0]) > 1 ? `<path class="kv-fl" d="${weg(R[0])}L${x(T(D[R[0].w.findLastIndex(v => v != null)]))} ${H - un}L${x(T(D[R[0].w.findIndex(v => v != null)]))} ${H - un}Z" fill="${esc(R[0].farbe)}"/>` : ''}
      ${[...R].reverse().map(r => punkte(r) > 1 ? `<path d="${weg(r)}" fill="none" stroke="${esc(r.farbe)}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${r.strich ? ' stroke-dasharray="5 5"' : ''}/>` : `<circle cx="${x(T(D[r.w.findIndex(v => v != null)]))}" cy="${y(r.w.find(v => v != null))}" r="4.500" fill="${esc(r.farbe)}"/>`).join('')}
      ${marken.map(k => `<g class="kv-marke kv-${k.art === 'Verkauf' ? 'ab' : 'zu'}"><circle cx="${x(T(tage[k.i]))}" cy="${y(R[0].w[k.i - v0])}" r="6"/><path d="${k.art === 'Verkauf' ? 'M-3 0h6' : 'M-3 0h6M0-3v6'}" transform="translate(${x(T(tage[k.i]))} ${y(R[0].w[k.i - v0])})"/></g>`).join('')}
      <g class="kv-faden" visibility="hidden"><line y1="6" y2="${H - un}"/>${R.map(r => `<circle r="4.500" fill="${esc(r.farbe)}"/>`).join('')}</g></svg>`;
    const stand = i => { // ohne Finger oder Maus: letzter Stand mit Veränderung im Zeitraum
      const j = i ?? D.length - 1, letzt = r => { for (let k = j; k >= 0; k--) if (r.w[k] != null) return [r.w[k], k]; return [null, j] }, [v, k] = letzt(R[0]), erst = R[0].w.find(z => z != null), mk = i != null && marken.filter(z => z.i - v0 === k);
      const diff = m.relativ || v == null ? null : v - erst, ton = z => z >= 0 ? 'gut' : 'schlecht', vor = z => z > 0 ? '+' : '';
      q('.kv-stand').innerHTML = `<b${m.relativ || m.ton ? ` class="${ton(v)}"` : ''}>${m.relativ ? vor(v) : ''}${esc(v == null ? '–' : m.fmt(v))}</b><span>${m.reihen.length > 1 ? esc(m.reihen[0].name) + ' · ' : ''}${zp(D[k])}${diff != null && punkte(R[0]) > 1 && !m.ohneDiff ? ` · <i class="${m.neutral ? '' : ton(diff)}">${vor(diff)}${esc((m.dfmt || m.fmt)(diff))}</i> seit ${zp(D[R[0].w.findIndex(z => z != null)])}` : ''}${mk && mk.length ? ` · ${esc(mk.map(z => z.text).join(', '))}` : ''}</span>`;
      q('.kv-leg').innerHTML = R.length > 1 ? R.map(r => `<span><i></i><em>${esc(r.name)}</em> <b>${esc((z => z == null ? '–' : (m.relativ ? vor(z) : '') + m.fmt(z))(letzt(r)[0]))}</b></span>`).join('') : '';
      qa('.kv-leg i').forEach((e, n) => { e.style.background = R[n].strich ? 'none' : R[n].farbe; if (R[n].strich) e.style.borderTop = `2px dashed ${R[n].farbe}` });
    };
    stand(); q('.kv-hin').textContent = m.hinweis || '';
    const svg = q('svg'), faden = q('.kv-faden'), px = D.map(d => x(T(d))); let hier = null;
    const zeig = i => {
      hier = i; faden.setAttribute('visibility', i == null ? 'hidden' : 'visible'); if (i == null) return stand();
      const l = faden.querySelector('line'); l.setAttribute('x1', px[i]); l.setAttribute('x2', px[i]);
      [...faden.querySelectorAll('circle')].forEach((c, n) => { const v = R[n].w[i]; c.setAttribute('visibility', v == null ? 'hidden' : 'inherit'); if (v != null) { c.setAttribute('cx', px[i]); c.setAttribute('cy', y(v)) } }); stand(i);
    };
    const bei = e => { const p = e.clientX - svg.getBoundingClientRect().left; let b = erste; for (let i = erste; i <= letzte; i++) if (R.some(r => r.w[i] != null) && Math.abs(px[i] - p) < Math.abs(px[b] - p)) b = i; return b };
    svg.onpointermove = e => zeig(bei(e)); svg.onpointerdown = e => zeig(bei(e));
    svg.onpointerleave = svg.onpointerup = svg.onpointercancel = e => { if (e.type === 'pointerleave' || e.pointerType !== 'mouse') zeig(null) }; svg.onblur = () => zeig(null);
    svg.onkeydown = e => { const r = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!r) return; e.preventDefault(); let i = (hier ?? letzte + (r < 0 ? 1 : 0)) + r; while (i > erste && i < letzte && !R.some(z => z.w[i] != null)) i += r; zeig(Math.max(erste, Math.min(letzte, i))) };
    if (klick) svg.onclick = e => klick(D[bei(e)]);
  };
  qa('[data-m]').forEach(b => b.onclick = () => { wahl.modus = b.dataset.m; male() });
  qa('[data-z]').forEach(b => b.onclick = () => { wahl.zeit = b.dataset.z; male() });
  new ResizeObserver(() => { const w = Math.floor(q('.kv-bild')?.clientWidth || 0); if (w > 60 && w !== breite) { breite = w; ruhig(); male() } }).observe(q('.kv-bild'));
}
