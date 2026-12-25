// Straßenkarte von ganz Deutschland für Programm und Handy. Die Kacheln kommen von basemap.de (Bund und Länder), abgerufen wird nur der sichtbare Kartenausschnitt.
// Inserate und Projekte zeichnet die Anwendung selbst darüber, sie verlassen das Gerät nicht.
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
class Roh { constructor(s) { this.s = s } }
const mask = v => v == null || v === false ? '' : v instanceof Roh ? v.s : Array.isArray(v) ? v.map(mask).join('') : String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const html = (t, ...w) => new Roh(t.reduce((a, s, i) => a + s + (i < w.length ? mask(w[i]) : ''), '')), setze = (el, h) => { el.innerHTML = h.s };
const ic = d => new Roh(`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`);
const I = { plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', ort: 'M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4z', karte: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14' };

const G = 256, X = lo => (lo + 180) / 360 * G, Y = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * G;
const LAND = [X(5.7), Y(55.1), X(15.2), Y(47.2)], MIN = 2 ** 4, MAX = 2 ** 18.4;
const kachel = (art, z, x, y) => `https://sgx.geodatenzentrum.de/wmts_basemapde/tile/1.0.0/de_basemapde_web_raster_${art}/default/GLOBAL_WEBMERCATOR/${z}/${y}/${x}.png`;
export const sicht = { x: 0, y: 0, k: 1, gesetzt: false };

// Jedes Inserat bekommt einen eigenen Platz. Schilder und Punkte rücken vom gemeinsamen Ortspunkt weg, bis sich nichts mehr überdeckt.
function verteilen(objekte, k) {
  const je = {}, m = [...objekte].sort((a, b) => b.gross - a.gross || (b.score ?? -1) - (a.score ?? -1)).map(o => {
    const ax = X(o.lon) * k, ay = Y(o.lat) * k, s = `${Math.round(o.lon * 1e4)}/${Math.round(o.lat * 1e4)}`, i = je[s] = (je[s] ?? -1) + 1, d = o.n ? 26 + 5 * Math.log2(o.n) : 13, w = o.gross ? o.schild.length * 7.4 + 22 : d, h = o.gross ? 26 : d;
    const r = o.n ? 0 : o.gross ? 20 + 13 * Math.sqrt(i) : 8 * Math.sqrt(i + .3), t = i * 2.39996 - (o.gross ? 1.2 : 0);
    return { o, ax, ay, x: ax + r * Math.cos(t), y: ay + r * Math.sin(t), w, h };
  });
  for (let l = 0; l < 70; l++) {
    let ruhig = true;
    m.sort((a, b) => a.x - b.x); // nur Nachbarn vergleichen, sonst ruckelt es bei vielen Inseraten
    for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length && m[j].x - m[i].x < 170; j++) {
      const a = m[i], b = m[j], ux = (a.w + b.w) / 2 + 3 - Math.abs(a.x - b.x); if (ux <= 0) continue;
      const uy = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y); if (uy <= 0) continue;
      ruhig = false; const g = a.o.n && !b.o.n ? .05 : b.o.n && !a.o.n ? .95 : a.o.gross === b.o.gross ? .5 : a.o.gross ? .15 : .85; // Schilder bleiben eher stehen, Punkte weichen aus
      if (ux < uy) { const v = a.x < b.x || (a.x === b.x && i < j) ? -ux : ux; a.x += v * g; b.x -= v * (1 - g) } else { const v = a.y < b.y || (a.y === b.y && i < j) ? -uy : uy; a.y += v * g; b.y -= v * (1 - g) }
    }
    if (ruhig) break;
  }
  return m.map(p => ({ ...p, dx: p.x - p.ax, dy: p.y - p.ay }));
}
// Weit weg: Punkte eines Orts werden zu einem Kreis mit Anzahl. Klick zoomt hinein.
const NAHZOOM = 2 ** 11.6;
function buendeln(objekte, k) {
  if (k >= NAHZOOM) return objekte;
  const je = new Map(), aus = []; const viele = objekte.length > 60; objekte.forEach(o => { if (o.gross && (!viele || o.top || o.art === 'projekt')) return aus.push(o); je.has(o.ort) ? je.get(o.ort).push(o) : je.set(o.ort, [o]) });
  for (const [ort, l] of je) l.length < 6 ? aus.push(...l) : aus.push({ art: 'buendel', id: ort, ort, name: `${l.length} Inserate`, gross: false, n: l.length, lat: l.reduce((a, o) => a + o.lat, 0) / l.length, lon: l.reduce((a, o) => a + o.lon, 0) / l.length });
  return aus;
}

export async function karte(el, { objekte, orte = [], auf: oeffne, region, farbig, tipp = () => '', ueber }) {
  setze(el, html`<div class="kacheln ${farbig ? 'farbig' : ''}"></div><svg class="kpunkte"></svg><p class="koffline" hidden>Die Karte lädt nicht. Prüfe deine Internetverbindung.</p>`);
  const svg = $('.kpunkte', el), boden = $('.kacheln', el), da = new Map(), gr = () => el.getBoundingClientRect();
  const zu = ([a, b, c, d], rand = 60) => { const r = gr(); sicht.k = Math.min((r.width - 2 * rand) / (c - a), (r.height - 2 * rand) / (d - b)); sicht.x = r.width / 2 - (a + c) / 2 * sicht.k; sicht.y = r.height / 2 - (b + d) / 2 * sicht.k };
  const nah = () => { if (!region.length) return zu(LAND, 16); const a = region.map(p => X(p[1])), b = region.map(p => Y(p[0])), m = .04; zu([Math.min(...a) - m, Math.min(...b) - m, Math.max(...a) + m, Math.max(...b) + m]) };
  if (!sicht.gesetzt) { nah(); sicht.gesetzt = true }

  // Kacheln: feste Zoomstufen, dazwischen skaliert. Die alte Stufe bleibt liegen, bis die neue geladen ist.
  let stufe = null, uhr;
  const zielstufe = () => Math.max(5, Math.min(18, Math.round(Math.log2(sicht.k) + (devicePixelRatio > 1.4 ? .5 : 0))));
  function legen() {
    const { x, y, k } = sicht;
    for (const t of da.values()) { const s = k * G / 2 ** t.z; t.b.style.transform = `translate(${t.x * s + x}px,${t.y * s + y}px) scale(${s / G * 1.002})` }
  }
  function kacheln() {
    const z = stufe = zielstufe(), { x, y, k } = sicht, r = gr(), s = k * G / 2 ** z, soll = new Set();
    const raeume = () => { const offen = [...soll].some(n => da.has(n) && !da.get(n).fertig); for (const [n, t] of da) if (!soll.has(n) && (t.z === z || !offen)) { t.b.remove(); da.delete(n) } };
    for (let a = Math.max(0, Math.floor(-x / s)); a <= Math.min(2 ** z - 1, (r.width - x) / s); a++) for (let b = Math.max(0, Math.floor(-y / s)); b <= Math.min(2 ** z - 1, (r.height - y) / s); b++) {
      const n = `${z}/${a}/${b}`; soll.add(n);
      if (da.has(n)) continue;
      const i = new Image(G, G), t = { b: i, z, x: a, y: b, fertig: false }; i.alt = ''; i.draggable = false;
      i.onload = () => { t.fertig = true; i.classList.add('da'); $('.koffline', el).hidden = true; raeume() };
      i.onerror = () => { i.remove(); da.delete(n); if (![...da.values()].some(t => t.fertig)) $('.koffline', el).hidden = false; raeume() };
      i.src = kachel(farbig ? 'farbe' : 'grau', z, a, b); da.set(n, t); boden.append(i);
    }
    raeume(); legen();
  }

  let platz = [], platzK = 0, hell = null, da0 = null, still, bild = 0;
  // Beim Schieben und Zoomen wandert das fertige Bild mit. Neu gezeichnet wird erst danach, sonst ruckelt es am Handy.
  const bewege = () => { if (!bild) bild = requestAnimationFrame(() => {
    bild = 0; if (!el.isConnected || !da0) return; const f = sicht.k / da0.k, dx = sicht.x - da0.x * f, dy = sicht.y - da0.y * f;
    legen(); clearTimeout(still); if (f < .6 || f > 1.7 || Math.hypot(sicht.x - da0.x, sicht.y - da0.y) > 260 * Math.max(1, f)) return male();
    svg.style.transform = `translate(${dx}px,${dy}px) scale(${f})`; still = setTimeout(male, 130);
  }) };
  function male() {
    if (!el.isConnected) return; clearTimeout(still);
    const { x, y, k } = sicht, r = gr(); if (!r.width) return; da0 = { x, y, k }; svg.style.transform = '';
    legen(); clearTimeout(uhr);
    if (stufe == null || stufe === zielstufe()) kacheln(); else uhr = setTimeout(kacheln, 140);
    if (platzK !== k) { platz = verteilen(buendeln(objekte, k), k); platzK = k }
    const sicher = platz.map(p => ({ ...p, a: X(p.o.lon) * k + x, b: Y(p.o.lat) * k + y })).filter(p => p.a > -280 && p.b > -280 && p.a < r.width + 280 && p.b < r.height + 280);
    const namen = orte.map(o => { const a = X(o.lon) * k + x, b = Y(o.lat) * k + y, m = sicher.filter(p => p.o.ort === o.ort), zahl = m.reduce((s, p) => s + (p.o.n || 1), 0); return { o, a, y: m.length ? Math.max(b, ...m.map(p => p.b + p.dy + p.h / 2)) + 17 : b + 5, n: zahl } }).sort((p, q) => q.n - p.n);
    // Ortsnamen nur dort, wo Platz ist. Orte mit Inseraten gehen vor.
    const belegt = sicher.filter(p => p.o.gross || p.o.n).map(p => [p.a + p.dx - p.w / 2, p.b + p.dy - p.h / 2, p.a + p.dx + p.w / 2, p.b + p.dy + p.h / 2]), frei = namen.filter(t => {
      const w = (t.o.ort.length + (t.n ? 4 : 0)) * 3.8 + 4, q = [t.a - w, t.y - 13, t.a + w, t.y + 4];
      if (belegt.some(b => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1])) return false;
      return belegt.push(q);
    });
    const punkte = [...new Map(sicher.map(p => [`${p.a}/${p.b}`, p])).values()];
    setze(svg, html`${sicher.filter(p => p.o.gross).map(p => html`<line class="faden" x1="${p.a}" y1="${p.b}" x2="${p.a + p.dx}" y2="${p.b + p.dy}"/>`)}
      ${punkte.map(p => html`<circle class="mitte" cx="${p.a}" cy="${p.b}" r="2.5"/>`)}
      ${[...sicher].reverse().map(p => {
      const c = p.o.art === 'projekt' ? 'var(--ac)' : p.o.farbe || 'var(--tx2)', a = p.a + p.dx, b = p.b + p.dy;
      return html`<g class="knoten ${p.o.gross ? 'schild' : ''} ${p.o.art} ${hell === p.o.art + p.o.id ? 'hell' : ''}" tabindex="0" role="button" data-n="${p.o.art + p.o.id}" data-tip="${p.o.n ? JSON.stringify([p.o.ort, [['Inserate', p.o.n], ['Klick', 'hineinzoomen']]]) : tipp(p.o)}" aria-label="${p.o.ort}: ${p.o.name}">${p.o.gross
        ? html`<rect x="${a - p.w / 2}" y="${b - p.h / 2}" width="${p.w}" height="${p.h}" rx="13" stroke="${c}"/><circle cx="${a - p.w / 2 + 12}" cy="${b}" r="4" fill="${c}"/><text x="${a + 6}" y="${b + 4.5}" text-anchor="middle">${p.o.schild}</text>`
        : p.o.n ? html`<circle class="bnd" cx="${a}" cy="${b}" r="${p.w / 2}"/><text class="bndt" x="${a}" y="${b + 4.5}" text-anchor="middle">${p.o.n}</text>` : html`<circle cx="${a}" cy="${b}" r="5.500" fill="${c}"/>`}</g>` })}
      ${frei.map(t => html`<text class="ortsname" x="${t.a}" y="${t.y}" text-anchor="middle">${t.o.ort}${t.n ? ` · ${t.n}` : ''}</text>`)}`);
    $$('.knoten', svg).forEach(e => {
      const o = platz.find(p => p.o.art + p.o.id === e.dataset.n).o, auf = () => { const tp = $('#tipp'); if (tp) tp.hidden = true; if (o.n) { sicht.k = NAHZOOM * 1.05; const r = gr(); sicht.x = r.width / 2 - X(o.lon) * sicht.k; sicht.y = r.height / 2 - Y(o.lat) * sicht.k; return male() } const b = e.getBoundingClientRect(); oeffne(o, { x: b.left + b.width / 2, y: b.top + b.height / 2 }) };
      e.onclick = ev => { ev.stopPropagation(); if (!zieht) auf() };
      e.onkeydown = ev => { if (ev.key === 'Enter') auf() };
      e.onpointerenter = () => o.n || ueber?.(o); e.onpointerleave = () => ueber?.(null);
    });
  }
  const zoom = (f, cx, cy) => { const r = gr(); cx ??= r.width / 2; cy ??= r.height / 2; const k = Math.max(MIN, Math.min(MAX, sicht.k * f)); f = k / sicht.k; sicht.x = cx - (cx - sicht.x) * f; sicht.y = cy - (cy - sicht.y) * f; sicht.k = k; bewege() };
  el.onwheel = e => { e.preventDefault(); const r = gr(); zoom(Math.exp(-e.deltaY * .0022), e.clientX - r.left, e.clientY - r.top) };
  el.ondblclick = e => { if (e.target.closest('button,a,.knoten')) return; const r = gr(); zoom(2, e.clientX - r.left, e.clientY - r.top) };
  let zieht = false; const f = new Map();
  el.onpointerdown = e => { if (e.target.closest('button,a')) return; f.set(e.pointerId, [e.clientX, e.clientY]); zieht = false };
  el.onpointermove = e => {
    const v = f.get(e.pointerId); if (!v) return;
    const dx = e.clientX - v[0], dy = e.clientY - v[1];
    if (f.size === 1) { if (!zieht && Math.hypot(dx, dy) < 5) return; if (!zieht) { zieht = true; try { el.setPointerCapture(e.pointerId) } catch { } el.classList.add('zieht') } sicht.x += dx; sicht.y += dy }
    else { const o = [...f].find(([i]) => i !== e.pointerId)[1], r = gr(), a = Math.hypot(v[0] - o[0], v[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); f.set(e.pointerId, [e.clientX, e.clientY]); zieht = true; return zoom(b / a, o[0] - r.left, o[1] - r.top) }
    f.set(e.pointerId, [e.clientX, e.clientY]); bewege();
  };
  el.onpointerup = el.onpointercancel = e => { f.delete(e.pointerId); el.classList.remove('zieht'); setTimeout(() => zieht = false) };
  const zb = document.createElement('div'); zb.className = 'kzoom';
  setze(zb, html`<button class="k" aria-label="Näher">${ic(I.plus)}</button><button class="k" aria-label="Weiter weg">${ic(I.minus)}</button><button class="k" title="Suchorte" aria-label="Suchorte">${ic(I.ort)}</button><button class="k" title="Ganz Deutschland" aria-label="Ganz Deutschland">${ic(I.karte)}</button>`);
  const [a, b, c, d] = $$('button', zb);
  a.onclick = () => zoom(2); b.onclick = () => zoom(.5); c.onclick = () => { nah(); male() }; d.onclick = () => { zu(LAND, 16); male() };
  const q = document.createElement('div'); q.className = 'kquelle';
  setze(q, html`© GeoBasis-DE / <a href="https://www.bkg.bund.de" target="_blank" rel="noopener noreferrer">BKG</a> (${new Date().getFullYear()}) <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>${farbig ? '' : ', Farben verändert'}`);
  el.append(zb, q);
  new ResizeObserver(() => el.isConnected && male()).observe(el);
  male();
  return {
    zeige(la, lo) { const r = gr(); sicht.k = Math.max(sicht.k, 2 ** 13); sicht.x = r.width / 2 - X(lo) * sicht.k; sicht.y = r.height / 2 - Y(la) * sicht.k; male() },
    hebe(n) { hell = n; $$('.knoten', svg).forEach(e => e.classList.toggle('hell', e.dataset.n === n)) },
  };
}
