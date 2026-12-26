// Grafiken für Programm und Handy: Stadt bei Nacht, Bilder zu Meldungen, Punktwolke. Alles SVG-Text ohne eingebettete Stile.
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), r0 = v => Math.round(v);
const wuerfel = start => { let z = start; return (a, b) => { z = (z * 16807) % 2147483647; return a + (b - a) * z / 2147483647 } };

// Bei jedem Start gleich gezeichnet
export function stadt(B = 1600, H = 700, fein = 1) {
  const zufall = wuerfel(7), reihe = (hoch, tief, breit, deckung, fenster) => {
    let d = '', f = '';
    for (let x = -20; x < B + 20;) {
      const w = zufall(breit * .6, breit * 1.5), rand = Math.abs(x + w / 2 - B / 2) / (B / 2), h = zufall(tief, hoch) * (.55 + .6 * rand), y = H - h, dach = zufall(0, 1);
      d += dach > .8 ? `M${r0(x)} ${H}V${r0(y)}L${r0(x + w / 2)} ${r0(y - w * .45)}L${r0(x + w)} ${r0(y)}V${H}Z` : dach > .62 ? `M${r0(x)} ${H}V${r0(y)}H${r0(x + w * .3)}V${r0(y - 26 * fein)}H${r0(x + w * .7)}V${r0(y)}H${r0(x + w)}V${H}Z` : `M${r0(x)} ${H}V${r0(y)}H${r0(x + w)}V${H}Z`;
      if (fenster) for (let a = x + 9; a < x + w - 10; a += 13) for (let b = y + 14; b < H - 10; b += 18) if (zufall(0, 1) > .8) f += `M${r0(a)} ${r0(b)}h5v8h-5z`;
      x += w + zufall(0, breit * .12);
    }
    return `<path d="${d}" fill="color-mix(in srgb,var(--ac) ${deckung}%,var(--bg))"/>${f && `<path d="${f}" fill="var(--act)" opacity=".5"/>`}`;
  };
  return `<svg class="stadt" viewBox="0 0 ${B} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="gl" cx="50%" cy="82%" r="62%"><stop offset="0" stop-color="var(--ac)" stop-opacity=".62"/><stop offset=".55" stop-color="var(--ac)" stop-opacity=".16"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></radialGradient>
    <linearGradient id="bod" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="var(--bg)" stop-opacity="0"/><stop offset="1" stop-color="var(--bg)"/></linearGradient></defs>
    <rect width="${B}" height="${H}" fill="url(#gl)"/>${reihe(H * .8, H * .33, 46 * fein, 38)}${reihe(H * .6, H * .21, 52 * fein, 22, 1)}${reihe(H * .34, H * .11, 64 * fein, 8, 1)}<rect width="${B}" height="${H}" fill="url(#bod)"/></svg>`;
}

// Themen der Meldungen mit Farbe und Zeichen
const ZEICHEN = { Zinsen: 'M6 18L18 6M8 9a2 2 0 100-4 2 2 0 000 4zM16 19a2 2 0 100-4 2 2 0 000 4z', Wirtschaft: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', Aktien: 'M3 17l6-6 4 4 8-9M15 6h6v6', Immobilienmarkt: 'M3 11l9-8 9 8M5 9.500V21h14V9.500M10 21v-6h4v6', Stadtentwicklung: 'M3 21h18M5 21V10h6v11M13 21V4h6v17M8 13v.01M8 17v.01M16 8v.01M16 12v.01M16 16v.01', 'Bevölkerung': 'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 010 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500', 'Recht und Steuern': 'M12 3v18M7 21h10M4 7h16M4 7l-2.500 7h5zM20 7l-2.500 7h5z' };
export const THEMEN = Object.keys(ZEICHEN);
export const thema = t => ZEICHEN[t] ? t : /steuer|recht|gesetz/i.test(t || '') ? 'Recht und Steuern' : /zins|ezb|finanz/i.test(t || '') ? 'Zinsen' : /bau|stadt/i.test(t || '') ? 'Stadtentwicklung' : /immo|miet|markt/i.test(t || '') ? 'Immobilienmarkt' : 'Wirtschaft';
export const themaBild = t => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ZEICHEN[thema(t)]}"/></svg>`;

// Säulen: klassen [[Beschriftung, Anzahl, Hinweis]], hell: Nummer der hervorgehobenen Säule
export function saeulen(klassen, { W = 640, H = 220, hell = -1, name = '' }) {
  const hoch = Math.max(...klassen.map(k => k[1]), 1), b = W / klassen.length, un = 26, jede = Math.ceil(46 / b);
  return `<svg class="saeulen" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)}">${klassen.map(([l, v, tip], i) => { const h = v ? Math.max(3, v / hoch * (H - un - 22)) : 0, x = i * b + 2, w = b - 4, y = H - un - h, r = Math.min(5, h); return `<g${tip ? ` data-tip="${esc(tip)}"` : ''}><rect class="fang" x="${(i * b).toFixed(1)}" y="0" width="${b.toFixed(1)}" height="${H - un}"/>${h ? `<path class="${i === hell ? 'hell' : ''}" d="M${x.toFixed(1)} ${H - un}v${(r - h).toFixed(1)}q0 ${-r} ${r} ${-r}h${(w - 2 * r).toFixed(1)}q${r} 0 ${r} ${r}v${(h - r).toFixed(1)}z"/><text class="wt" x="${(x + w / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle">${v}</text>` : ''}</g>${i % jede ? '' : `<text x="${(i * b + b / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle">${esc(l)}</text>`}` }).join('')}<line x1="0" x2="${W}" y1="${H - un}" y2="${H - un}"/></svg>`;
}
// Wo ein Wert zwischen allen Orten liegt: Strecke vom kleinsten zum größten Wert, Strich beim mittleren Ort, Punkt beim eigenen
export function einordnung(v, alle, W = 150) {
  const s = alle.filter(x => x != null).sort((a, b) => a - b); if (s.length < 5 || s[0] === s.at(-1)) return '';
  const x = w => (6 + (w - s[0]) / (s.at(-1) - s[0]) * (W - 12)).toFixed(1);
  return `<svg class="einord" viewBox="0 0 ${W} 14" aria-hidden="true"><line x1="6" x2="${W - 6}" y1="7" y2="7"/><line class="mi" x1="${x(s[s.length >> 1])}" x2="${x(s[s.length >> 1])}" y1="2" y2="12"/><circle cx="${x(v)}" cy="7" r="5"/></svg>`;
}

// Punktwolke: punkte [{x, y, g (Größe), name, k (Schlüssel), farbe}]. Beschriftet wird nur, wo Platz ist.
export function wolke(punkte, { W = 640, H = 330, fx, fy, tx, ty }) {
  const P = punkte.filter(p => isFinite(p.x) && isFinite(p.y) && p.x != null && p.y != null); if (P.length < 2) return '';
  const spanne = k => { const v = P.map(p => p[k]), a = Math.min(...v), b = Math.max(...v), r = (b - a || Math.abs(b) || 1) * .1; return [a - r, b + r] };
  const [x0, x1] = spanne('x'), [y0, y1] = spanne('y'), li = 50, un = 40, X = v => li + (v - x0) / (x1 - x0) * (W - li - 12), Y = v => 12 + (y1 - v) / (y1 - y0) * (H - un - 12), gm = Math.max(...P.map(p => p.g || 1));
  const skala = (a, b, zahl) => { const r = (b - a) / zahl, e = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].map(m => m * e).find(m => m >= r), o = []; for (let v = Math.ceil(a / s) * s; v <= b; v += s) o.push(v); return o };
  const belegt = [], K = [...P].sort((a, b) => (b.g || 1) - (a.g || 1)).map(p => ({ ...p, a: X(p.x), b: Y(p.y), r: 5 + 15 * Math.sqrt((p.g || 1) / gm) })); K.forEach(k => belegt.push([k.a - k.r, k.b - k.r, k.a + k.r, k.b + k.r]));
  const texte = K.map(k => { const w = k.name.length * 6.4, orte = [[k.a - w / 2, k.b - k.r - 5], [k.a - w / 2, k.b + k.r + 13], [k.a + k.r + 4, k.b + 4], [k.a - k.r - 4 - w, k.b + 4]]; for (const [x, y] of orte) { const q = [x, y - 10, x + w, y + 3]; if (q[0] < li || q[2] > W || q[1] < 0 || q[3] > H - un || belegt.some(b => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1])) continue; belegt.push(q); return `<text class="wt" x="${r0(x)}" y="${r0(y)}">${esc(k.name)}</text>` } return '' });
  return `<svg class="wolke" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ty)} gegen ${esc(tx)}">${skala(y0, y1, 4).map(v => `<line x1="${li}" x2="${W - 12}" y1="${r0(Y(v))}" y2="${r0(Y(v))}"/><text x="${li - 8}" y="${r0(Y(v)) + 4}" text-anchor="end">${esc(fy(v))}</text>`).join('')}${skala(x0, x1, W < 480 ? 3 : 6).map(v => `<text x="${r0(X(v))}" y="${H - 22}" text-anchor="middle">${esc(fx(v))}</text>`).join('')}
    <text x="${(W + li) / 2}" y="${H - 4}" text-anchor="middle">${esc(tx)}</text>${K.map(k => `<circle data-w="${esc(k.k ?? k.name)}" cx="${k.a.toFixed(1)}" cy="${k.b.toFixed(1)}" r="${k.r.toFixed(1)}" fill="${esc(k.farbe || 'var(--ac)')}" tabindex="0" role="button" aria-label="${esc(k.name)}"${k.tip ? ` data-tip="${esc(k.tip)}"` : ''}/>`).join('')}${texte.join('')}</svg>`;
}

// Übliche Cap Rate als Spanne je Zeile: zeilen [{name, zusatz, von, mitte, bis, k}]. Punkt: Mitte, gestrichelt: Cashflow null
const k1 = v => v.toFixed(1).replace('.', ',');
export function capSpannen(zeilen, { W = 520, null0, max }) {
  const hoch = max || Math.max((null0 || 0) + .6, ...zeilen.map(z => z.bis + .2)), X = v => 6 + v / hoch * (W - 12), rh = 46, H = 22 + zeilen.length * rh;
  return `<svg class="spannen" viewBox="0 0 ${W} ${H}" role="group" aria-label="Übliche Cap Rate">${[0, 2, 4].map(v => `<line x1="${r0(X(v))}" x2="${r0(X(v))}" y1="17" y2="22"/><text x="${r0(X(v))}" y="12" text-anchor="${v ? 'middle' : 'start'}">${v} %</text>`).join('')}${null0 ? `<text x="${r0(X(null0))}" y="12" text-anchor="middle">${k1(null0)} %</text>` : ''}
    ${zeilen.map((z, i) => { const y = 24 + i * rh; return `<g${z.k ? ` data-o="${esc(z.k)}" tabindex="0" role="button"` : ''}><rect class="fang" x="0" y="${y - 2}" width="${W}" height="${rh}" rx="8"/><text class="wt" x="6" y="${y + 13}">${esc(z.name)}<tspan class="zu" dx="7">${z.name.length * 7.4 + (z.zusatz || '').length * 6.2 > W - 142 ? '' : esc(z.zusatz || '')}</tspan></text><text class="wt we" x="${W - 6}" y="${y + 13}" text-anchor="end">${k1(z.mitte)} %<tspan class="zu" dx="6">${k1(z.von)} bis ${k1(z.bis)}</tspan></text><rect class="spur" x="6" y="${y + 23}" width="${W - 12}" height="8" rx="4"/><rect class="sp" x="${X(z.von).toFixed(1)}" y="${y + 23}" width="${(X(z.bis) - X(z.von)).toFixed(1)}" height="8" rx="4"/>${null0 ? `<line class="nul" x1="${r0(X(null0))}" x2="${r0(X(null0))}" y1="${y + 18}" y2="${y + 36}"/>` : ''}<circle cx="${X(z.mitte).toFixed(1)}" cy="${y + 27}" r="5"/></g>` }).join('')}</svg>`;
}
// Einordnung am Ort: schlechter, üblich, besser. cap ist der Wert des Inserats in Prozent
export function capSkala({ schwach, gut }, { cap, null0, W = 340 }) {
  const hoch = Math.min(12, Math.max((null0 || 0) + 1, gut + 1.2, (cap || 0) + .6)), X = v => 6 + Math.min(v, hoch) / hoch * (W - 12), F = ['#e76624', '#9a55ff', '#0aac23'], g = [0, schwach, gut, hoch], x = cap == null ? null : X(Math.max(0, cap)), marke = null0 && Math.abs(X(null0) - X(gut)) > 40;
  return `<svg class="spannen skala" viewBox="0 0 ${W} 62" role="img" aria-label="Üblich sind ${k1(schwach)} bis ${k1(gut)} %${cap == null ? '' : `, dieses Inserat hat ${k1(cap)} %`}">${F.map((f, i) => `<rect x="${(X(g[i]) + (i ? 1 : 0)).toFixed(1)}" y="26" width="${Math.max(1, X(g[i + 1]) - X(g[i]) - (i < 2 ? 2 : 0)).toFixed(1)}" height="12" rx="3" fill="${f}"/>`).join('')}
    ${[schwach, gut].map(v => `<text x="${r0(X(v))}" y="55" text-anchor="middle">${k1(v)} %</text>`).join('')}${null0 ? `<line class="nul" x1="${r0(X(null0))}" x2="${r0(X(null0))}" y1="20" y2="44"/>${marke ? `<text x="${r0(X(null0))}" y="55" text-anchor="middle">${k1(null0)} %</text>` : ''}` : ''}
    ${x == null ? '' : `<circle cx="${x.toFixed(1)}" cy="32" r="8"/><text class="wt we" x="${Math.min(W - 22, Math.max(22, x)).toFixed(1)}" y="15" text-anchor="middle">${k1(cap)} %</text>`}</svg>`;
}
