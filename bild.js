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

// Bild zu einer Meldung, je Thema ein Motiv. Dieselbe Meldung sieht immer gleich aus.
export const THEMEN = { Zinsen: '#9a55ff', Wirtschaft: '#338ced', Aktien: '#00a888', Immobilienmarkt: '#e24d8b', Stadtentwicklung: '#e76624', 'Bevölkerung': '#d28e05', 'Recht und Steuern': '#8b8a94' };
export const thema = t => THEMEN[t] ? t : /steuer|recht|gesetz/i.test(t || '') ? 'Recht und Steuern' : /zins|ezb|finanz/i.test(t || '') ? 'Zinsen' : /bau|stadt/i.test(t || '') ? 'Stadtentwicklung' : /immo|miet|markt/i.test(t || '') ? 'Immobilienmarkt' : 'Wirtschaft';
let zaehler = 0;
export function motiv(t, saat = '') {
  t = thema(t); const c = THEMEN[t], z = wuerfel([...String(saat)].reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 2147483646, 7) + 1), id = 'mo' + zaehler++;
  for (let i = 0; i < 4; i++) z(0, 1);
  const weg = (n, a, b, auf) => { let y = z(a, b), d = `M-5 ${r0(y)}`; for (let i = 1; i <= n; i++) { y = Math.max(20, Math.min(150, y + z(-26, 26) - auf)); d += `L${r0(i * 410 / n - 5)} ${r0(y)}` } return d };
  const M = {
    Zinsen: () => { let d = 'M-5 140', y = 140; for (let x = 40; x < 410; x += z(38, 66)) { d += `H${r0(x)}`; y = Math.max(34, Math.min(146, y + (z(0, 1) > .35 ? -1 : 1) * z(12, 30))); d += `V${r0(y)}` } d += 'H410'; return `<path d="${d}V190H-5Z" fill="${c}" opacity=".28"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/><text x="336" y="66" font-size="64" font-weight="700" fill="#fff" opacity=".2">%</text>` },
    Aktien: () => { const d = weg(16, 90, 140, 4); return `<path d="${d}V190H-5Z" fill="${c}" opacity=".3"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" opacity=".9"/>` },
    Wirtschaft: () => { let b = ''; for (let i = 0; i < 11; i++) { const h = z(24, 120); b += `<rect x="${12 + i * 36}" y="${r0(180 - h)}" width="22" height="${r0(h)}" rx="4" fill="${i % 3 ? c : '#fff'}" opacity="${i % 3 ? .6 : .85}"/>` } return b },
    Immobilienmarkt: () => { let b = ''; for (let x = 6; x < 400;) { const w = z(40, 74), h = z(38, 96); b += `<path d="M${r0(x)} 180V${r0(180 - h)}l${r0(w / 2)} -26l${r0(w / 2)} 26V180Z" fill="${z(0, 1) > .5 ? c : '#fff'}" opacity="${z(.3, .75).toFixed(2)}"/>`; x += w + 6 } return b },
    Stadtentwicklung: () => { let b = ''; for (let x = 4; x < 400;) { const w = z(26, 54), h = z(34, 118); b += `<rect x="${r0(x)}" y="${r0(180 - h)}" width="${r0(w)}" height="${r0(h)}" fill="${c}" opacity="${z(.35, .8).toFixed(2)}"/>`; x += w + 4 } const k = r0(z(90, 250)); return `${b}<path d="M${k} 180V28M${k - 34} 40H${k + 110}M${k} 28l-34 12M${k} 28l110 12M${k + 88} 40v34" stroke="#fff" stroke-width="3" fill="none" opacity=".9"/>` },
    'Bevölkerung': () => { let b = ''; for (let i = 0; i < 26; i++) { const x = r0(z(10, 390)), y = r0(z(40, 160)), g = z(6, 13), f = z(0, 1) > .7 ? '#fff' : c; b += `<g fill="${f}" opacity="${z(.4, .95).toFixed(2)}"><circle cx="${x}" cy="${y}" r="${r0(g * .62)}"/><path d="M${r0(x - g)} ${r0(y + g * 2.1)}a${r0(g)} ${r0(g * 1.2)} 0 0 1 ${r0(2 * g)} 0z"/></g>` } return b },
    'Recht und Steuern': () => { let b = ''; for (let i = 0; i < 5; i++) { const x = r0(20 + i * 76 + z(-8, 8)), y = r0(z(24, 70)); b += `<g opacity="${z(.45, .9).toFixed(2)}"><rect x="${x}" y="${y}" width="62" height="150" rx="6" fill="${i % 2 ? c : '#fff'}"/><path d="M${x + 11} ${y + 22}h40M${x + 11} ${y + 38}h40M${x + 11} ${y + 54}h26" stroke="#1b1b1f" stroke-width="4" opacity=".55"/></g>` } return b },
  }[t];
  return `<svg class="motiv" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="#17121f"/></linearGradient></defs><rect width="400" height="180" fill="#17121f"/><rect width="400" height="180" fill="url(#${id})"/>${M()}</svg>`;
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
