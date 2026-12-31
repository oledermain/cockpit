// Karte für Programm und Handy. Die Kacheln kommen vom Bundesamt für Kartographie und Geodäsie (TopPlusOpen, weltweit), abgerufen wird nur der sichtbare Kartenausschnitt.
// Inserate, Projekte und Stadtteile zeichnet die Anwendung selbst darüber, sie verlassen das Gerät nicht.
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
class Roh { constructor(s) { this.s = s } }
const mask = v => v == null || v === false ? '' : v instanceof Roh ? v.s : Array.isArray(v) ? v.map(mask).join('') : String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const html = (t, ...w) => new Roh(t.reduce((a, s, i) => a + s + (i < w.length ? mask(w[i]) : ''), '')), setze = (el, h) => { el.innerHTML = h.s };
const ic = d => new Roh(`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`);
const I = { plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', ort: 'M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4z', karte: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14' };

const G = 256, X = lo => (lo + 180) / 360 * G, Y = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * G;
const LAND = [X(5.7), Y(55.1), X(15.2), Y(47.2)], MIN = 2 ** 3.2, MAX = 2 ** 18.4;
const kachel = (art, z, x, y) => `https://sgx.geodatenzentrum.de/wmts_topplus_open/tile/1.0.0/${art}/default/WEBMERCATOR/${z}/${y}/${x}.png`;
export const sicht = { x: 0, y: 0, k: 1, gesetzt: false };

// Portale nennen selten die Adresse. Alle Inserate am selben Punkt sind deshalb eine Blase mit ihrer Anzahl.
// Beim Herauszoomen gehen Nachbarn in der größten Blase auf, statt sich zu überdecken.
export function blasen(objekte, k, eng) {
  const orte = new Map(), aus = [];
  for (const o of objekte) { if (o.art !== 'inserat') { aus.push({ x: X(o.lon), y: Y(o.lat), l: [o], punkte: 1 }); continue } const s = `${o.lat.toFixed(4)}/${o.lon.toFixed(4)}`; orte.has(s) ? orte.get(s).l.push(o) : orte.set(s, { x: X(o.lon), y: Y(o.lat), l: [o], punkte: 1 }) }
  const B = [];
  for (const p of [...orte.values()].sort((a, b) => b.l.length - a.l.length)) {
    const nah = B.find(b => Math.hypot((b.x - p.x) * k, (b.y - p.y) * k) < (eng ? 30 : 26 + durchmesser(b.l.length) / 2));
    if (nah) { nah.l.push(...p.l); nah.punkte++; nah.rand = [Math.min(nah.rand[0], p.x), Math.min(nah.rand[1], p.y), Math.max(nah.rand[2], p.x), Math.max(nah.rand[3], p.y)] } else B.push({ ...p, l: [...p.l], rand: [p.x, p.y, p.x, p.y] });
  }
  return [...B, ...aus];
}
// Ring um die Blase: Anteile der Stufen, die besten zuerst
const ringVon = l => { const z = new Map(); [...l].sort((a, b) => (a.stufe ?? 9) - (b.stufe ?? 9)).forEach(o => z.set(o.farbe, (z.get(o.farbe) || 0) + 1)); let w = 0; return `conic-gradient(${[...z].map(([f, n]) => { const von = w; w += 360 * n / l.length; return `${f} ${von}deg ${w}deg` }).join(',')})` };
const durchmesser = n => Math.min(66, 32 + 6 * Math.log2(n));

// waerme: {wert(o), rgb(wert)} zeichnet aus der Ferne eine Heatmap, von nahem einzelne Inserate.
// blick: eigener Ausschnitt für kleine Karten. flaechen: Stadtteile {name, polygon (MultiPolygon, Länge und Breite), farbe}. fest: Karte mitten in einer Seite, Wischen scrollt weiter die Seite
export async function karte(el, { objekte = [], auf: oeffne, region = [], farbig, tipp = () => '', ueber, flaechen = [], blick = sicht, fest, waerme }) {
  const sicht = blick;
  setze(el, html`<div class="kacheln ${farbig ? 'farbig' : ''}"></div>${waerme ? html`<canvas class="kwarm" aria-hidden="true"></canvas>` : ''}<svg class="kfl"><g></g></svg><div class="kbl"></div><p class="koffline" hidden>Die Karte lädt nicht. Prüfe deine Internetverbindung.</p>`);
  const boden = $('.kacheln', el), flaeche = $('.kfl g', el), ebene = $('.kbl', el), da = new Map(), gr = () => el.getBoundingClientRect();
  const zu = ([a, b, c, d], rand = 60, hoch = MAX) => { const r = gr(); sicht.k = Math.max(MIN, Math.min(hoch, (r.width - 2 * rand) / Math.max(c - a, 1e-6), (r.height - 2 * rand) / Math.max(d - b, 1e-6))); sicht.x = r.width / 2 - (a + c) / 2 * sicht.k; sicht.y = r.height / 2 - (b + d) / 2 * sicht.k };
  const nah = () => { if (!region.length) return zu(LAND, 16); const a = region.map(p => X(p[1])), b = region.map(p => Y(p[0])), m = fest ? .002 : .02; zu([Math.min(...a) - m, Math.min(...b) - m, Math.max(...a) + m, Math.max(...b) + m], fest ? 12 : 40, fest && !flaechen.length ? 2 ** 11.5 : 2 ** 14) };
  if (!sicht.gesetzt) { nah(); sicht.gesetzt = true }

  // Kacheln: feste Zoomstufen, dazwischen skaliert. Darunter liegt immer eine grobe Stufe mit Rand, damit beim Schieben und Herauszoomen nie ein Loch entsteht.
  let stufe = null, uhr;
  const zielstufe = () => Math.max(3, Math.min(18, Math.round(Math.log2(sicht.k) + (devicePixelRatio > 1.4 ? .5 : 0))));
  function legen() {
    const { x, y, k } = sicht;
    for (const t of da.values()) { const s = k * G / 2 ** t.z; t.b.style.transform = `translate(${t.x * s + x}px,${t.y * s + y}px) scale(${s / G * 1.002})` }
    flaeche.setAttribute('transform', `translate(${x} ${y}) scale(${k})`);
  }
  function kacheln() {
    const z = stufe = zielstufe(), { x, y, k } = sicht, r = gr(), soll = new Set(), grob = Math.max(3, z - 3);
    const raeume = () => { const offen = [...soll].some(n => da.has(n) && !da.get(n).fertig); for (const [n, t] of da) if (!soll.has(n) && (t.z === z || !offen)) { t.b.remove(); da.delete(n) } };
    for (const [st, rand] of [[grob, 1], [z, 0]]) {
      const s = k * G / 2 ** st, m = 2 ** st - 1;
      for (let a = Math.max(0, Math.floor(-x / s) - rand); a <= Math.min(m, Math.floor((r.width - x) / s) + rand); a++) for (let b = Math.max(0, Math.floor(-y / s) - rand); b <= Math.min(m, Math.floor((r.height - y) / s) + rand); b++) {
        const n = `${st}/${a}/${b}`; if (soll.has(n)) continue; soll.add(n);
        if (da.has(n)) continue;
        const i = new Image(G, G), t = { b: i, z: st, x: a, y: b, fertig: false }; i.alt = ''; i.draggable = false; i.style.zIndex = st;
        i.onload = () => { t.fertig = true; i.classList.add('da'); $('.koffline', el).hidden = true; raeume() };
        i.onerror = () => { i.remove(); da.delete(n); if (![...da.values()].some(t => t.fertig)) $('.koffline', el).hidden = false; raeume() };
        i.src = kachel(farbig ? 'web' : 'web_light_grau', st, a, b); da.set(n, t); boden.append(i);
      }
    }
    raeume(); legen();
  }

  // Heatmap: Deckkraft nach Anzahl im Umkreis, Farbe nach dem dort mittleren Wert. Gerechnet wird in grober Auflösung, das Weichzeichnen übernimmt der Browser
  const RASTER = 5, RADIUS = 44, NAHK = 2 ** 11.7, tuch = $('.kwarm', el), fern = () => waerme && sicht.k < NAHK;
  let PW = null, spitze = 1, spitzeK = 0;
  const kern = d2 => (1 - d2 / RADIUS ** 2) ** 2;
  function warm() {
    if (!waerme) return;
    if (!PW) { const m = new Map(); for (const o of objekte) { const s = `${o.lat.toFixed(3)}/${o.lon.toFixed(3)}`, p = m.get(s) || { x: X(o.lon), y: Y(o.lat), z: 0, w: 0 }; p.z++; p.w += waerme.wert(o); m.set(s, p) } PW = [...m.values()] }
    const { x, y, k } = sicht, r = gr(), W = Math.ceil(r.width / RASTER), H = Math.ceil(r.height / RASTER), blass = Math.max(.3, Math.min(1, 1 - (Math.log2(k) - 11.2) / 1.6));
    if (Math.abs(spitzeK / k - 1) > .04) { spitzeK = k; spitze = Math.max(...PW.map(p => PW.reduce((s, q) => { const d = ((p.x - q.x) * k) ** 2 + ((p.y - q.y) * k) ** 2; return d < RADIUS ** 2 ? s + q.z * kern(d) : s }, 0)), 1) }
    if (tuch.width !== W) tuch.width = W; if (tuch.height !== H) tuch.height = H;
    const dichte = new Float32Array(W * H), summe = new Float32Array(W * H), R = RADIUS / RASTER;
    for (const p of PW) { const px = (p.x * k + x) / RASTER, py = (p.y * k + y) / RASTER; if (px < -R || py < -R || px > W + R || py > H + R) continue;
      for (let b = Math.max(0, Math.ceil(py - R)); b <= Math.min(H - 1, py + R); b++) for (let a = Math.max(0, Math.ceil(px - R)); a <= Math.min(W - 1, px + R); a++) { const d = ((a - px) ** 2 + (b - py) ** 2) * RASTER ** 2; if (d < RADIUS ** 2) { const g = kern(d), i = b * W + a; dichte[i] += g * p.z; summe[i] += g * p.w } } }
    const c = tuch.getContext('2d'), B_ = c.createImageData(W, H);
    dichte.forEach((d, i) => { if (!d) return; const f = waerme.rgb(summe[i] / d); B_.data.set([...f, 245 * blass * Math.min(1, 1.6 * d) * Math.min(1, d / spitze) ** .38], 4 * i) });
    c.putImageData(B_, 0, 0);
  }

  // Blasen und Schilder behalten beim Zoomen ihre Größe, nur ihr Ort wandert mit
  let B = [], blasenK = 0, hell = null, bild = 0, still;
  const stellen = () => B.forEach(b => b.e.style.transform = `translate(${b.x * sicht.k + sicht.x}px,${b.y * sicht.k + sicht.y}px) translate(-50%,-50%)`);
  function buendeln() {
    blasenK = sicht.k; const alt = document.activeElement?.dataset?.n; B = blasen(objekte, sicht.k, fern()); ebene.textContent = '';
    B.forEach(b => {
      const n = b.l.length, o = b.l[0], e = b.e = document.createElement('button'), d = durchmesser(n); e.type = 'button'; b.o = o;
      if (n > 1) { const orte = [...new Set(b.l.map(x => x.ort))]; b.name = b.punkte > 1 ? orte.length > 2 ? `${orte[0]} und Umgebung` : orte.join(' und ') : o.stadtteil && o.stadtteil !== o.ort ? `${o.ort}, ${o.stadtteil}` : o.ort; e.className = 'blase'; setze(e, html`<b>${n}</b>`); if (waerme) { const f = `rgb(${waerme.rgb(b.l.reduce((s, x) => s + waerme.wert(x), 0) / n)})`; if (fern()) e.classList.add('warm'); else e.style.background = f } else e.style.background = ringVon(b.l); e.style.width = e.style.height = d + 'px'; e.setAttribute('aria-label', `${b.name}: ${n} Inserate`); e.dataset.tip = JSON.stringify([b.name, [['Inserate', String(n)]]]) }
      else { e.className = `kschild ${o.art}`; if (o.art === 'inserat') { if (waerme && fern()) e.classList.add('warm'); if (o.offen) { e.classList.add('offen'); e.style.borderColor = o.farbe } else e.style.background = o.farbe; e.style.zIndex = 2 } else setze(e, html`<i></i>${o.schild}`); if (o.art === 'teil') { e.style.background = o.farbe; e.style.color = o.score >= 85 ? '#1a1024' : '#fff' } e.setAttribute('aria-label', o.art === 'teil' ? `${o.name}, Lage ${o.schild}` : `${o.ort}: ${o.name}`); const t = tipp(o); if (t) e.dataset.tip = t }
      e.dataset.n = o.art + o.id;
      e.onclick = ev => { ev.stopPropagation(); if (zieht) return; const tp = $('#tipp'); if (tp) tp.hidden = true;
        const naeher = () => { const [a, c, f, g] = b.rand, alt = sicht.k; zu([a, c, f, g], 90, 2 ** 15); if (sicht.k < alt * 1.5) { sicht.k = alt * 2; const r = gr(); sicht.x = r.width / 2 - (a + f) / 2 * sicht.k; sicht.y = r.height / 2 - (c + g) / 2 * sicht.k } male() };
        if (b.punkte > 1 && sicht.k < 2 ** 15 && !waerme) return naeher();
        const q = e.getBoundingClientRect(), wo = { x: q.left + q.width / 2, y: q.top + q.height / 2 }; oeffne?.(n > 1 ? { art: 'gruppe', name: b.name, ort: o.ort, liste: b.l, naeher: b.punkte > 1 && sicht.k < 2 ** 15 ? naeher : null } : o, wo) };
      e.onpointerenter = () => n > 1 || ueber?.(o); e.onpointerleave = () => ueber?.(null);
      ebene.append(e);
    });
    if (alt) $(`[data-n="${alt}"]`, ebene)?.focus({ preventScroll: true });
    markiere();
  }
  const markiere = () => B.forEach(b => b.e.classList.toggle('hell', hell != null && b.l.some(o => o.art + o.id === hell)));
  function male() {
    if (!el.isConnected || !gr().width) return; clearTimeout(still); clearTimeout(uhr); if (blasenK !== sicht.k) buendeln(); stellen(); kacheln(); warm();
  }
  const bewege = () => { if (!bild) bild = requestAnimationFrame(() => {
    bild = 0; if (!el.isConnected) return; legen(); const f = sicht.k / (blasenK || 1); if (f < .7 || f > 1.45) buendeln(); stellen(); warm();
    clearTimeout(still); still = setTimeout(male, 130); if (stufe !== zielstufe()) { clearTimeout(uhr); uhr = setTimeout(kacheln, 60) } else kacheln();
  }) };

  const ring = r => 'M' + r.map(([lo, la]) => `${X(lo).toFixed(5)} ${Y(la).toFixed(5)}`).join('L') + 'Z', multi = p => typeof p?.[0]?.[0]?.[0] === 'number' ? [p] : p || [];
  flaeche.innerHTML = flaechen.map((f, i) => html`<path d="${multi(f.polygon).map(p => p.map(ring).join('')).join('')}" fill="${f.farbe}" stroke="${f.farbe}" fill-rule="evenodd" vector-effect="non-scaling-stroke" data-f="${i}" tabindex="0" role="button" aria-label="${f.name}" data-tip="${tipp(f) || ''}"/>`.s).join('');
  $$('path', flaeche).forEach(e => { const f = flaechen[e.dataset.f], auf = () => { if (zieht) return; $$('path', flaeche).forEach(x => x.classList.toggle('an', x === e)); const q = e.getBoundingClientRect(); oeffne?.({ ...f, art: 'flaeche' }, { x: q.left + q.width / 2, y: q.top + q.height / 2 }) }; e.onclick = auf; e.onkeydown = ev => { if (ev.key === 'Enter') auf() } });

  const zoom = (f, cx, cy) => { const r = gr(); cx ??= r.width / 2; cy ??= r.height / 2; const k = Math.max(MIN, Math.min(MAX, sicht.k * f)); f = k / sicht.k; sicht.x = cx - (cx - sicht.x) * f; sicht.y = cy - (cy - sicht.y) * f; sicht.k = k; bewege() };
  let zieht = false; const f = new Map();
  if (!fest) {
    el.onwheel = e => { e.preventDefault(); const r = gr(); zoom(Math.exp(-e.deltaY * .0022), e.clientX - r.left, e.clientY - r.top) };
    el.ondblclick = e => { if (e.target.closest('button,a')) return; const r = gr(); zoom(2, e.clientX - r.left, e.clientY - r.top) };
  }
  el.onpointerdown = e => { zieht = false; if (e.target.closest('.kzoom,a') || fest && e.pointerType === 'touch') return; f.set(e.pointerId, [e.clientX, e.clientY]) };
  el.onpointermove = e => {
    const v = f.get(e.pointerId); if (!v) return;
    const dx = e.clientX - v[0], dy = e.clientY - v[1];
    if (f.size === 1) { if (!zieht && Math.hypot(dx, dy) < 6) return; if (!zieht) { zieht = true; try { el.setPointerCapture(e.pointerId) } catch { } el.classList.add('zieht') } sicht.x += dx; sicht.y += dy }
    else { const o = [...f].find(([i]) => i !== e.pointerId)[1], r = gr(), a = Math.hypot(v[0] - o[0], v[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]), mx = (e.clientX + o[0]) / 2 - r.left, my = (e.clientY + o[1]) / 2 - r.top; sicht.x += dx / 2; sicht.y += dy / 2; f.set(e.pointerId, [e.clientX, e.clientY]); zieht = true; return zoom(b / Math.max(a, 1), mx, my) }
    f.set(e.pointerId, [e.clientX, e.clientY]); bewege();
  };
  el.onpointerup = el.onpointercancel = e => { f.delete(e.pointerId); el.classList.remove('zieht'); if (!f.size) setTimeout(() => zieht = false) };
  const zb = document.createElement('div'); zb.className = 'kzoom';
  setze(zb, html`<button class="k" aria-label="Näher">${ic(I.plus)}</button><button class="k" aria-label="Weiter weg">${ic(I.minus)}</button>${fest ? '' : html`<button class="k" title="Suchorte" aria-label="Suchorte">${ic(I.ort)}</button><button class="k" title="Ganz Deutschland" aria-label="Ganz Deutschland">${ic(I.karte)}</button>`}`);
  const [a, b, c, d] = $$('button', zb);
  a.onclick = () => zoom(2); b.onclick = () => zoom(.5); if (c) { c.onclick = () => { nah(); male() }; d.onclick = () => { zu(LAND, 16); male() } }
  const q = document.createElement('div'); q.className = 'kquelle';
  setze(q, html`© <a href="https://www.bkg.bund.de" target="_blank" rel="noopener noreferrer">BKG</a> (${new Date().getFullYear()}) <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noopener noreferrer">dl-de/by-2-0</a>, <a href="https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_topplusopen.html" target="_blank" rel="noopener noreferrer">Datenquellen</a>${farbig ? '' : ', Farben verändert'}${flaechen.length ? html`. Stadtteile © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap-Mitwirkende</a>` : ''}`);
  el.append(zb, q);
  new ResizeObserver(() => { if (el.isConnected) { if (fest) nah(); male() } }).observe(el);
  male();
  return {
    zeige(la, lo, k) { const r = gr(); sicht.k = k || Math.max(sicht.k, 2 ** 13); sicht.x = r.width / 2 - X(lo) * sicht.k; sicht.y = r.height / 2 - Y(la) * sicht.k; male() },
    hebe(n) { hell = n; markiere() },
  };
}
