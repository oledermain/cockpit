// Zeitreihen und Makrodaten für Programm und Handy: Formate, Zeitpunkte, Vergleiche und fertige Charts.
const nf = {}, n = (v, d = 0) => v == null || !isFinite(v) ? '–' : (nf[d] ??= new Intl.NumberFormat('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d })).format(Math.abs(v) < .5 / 10 ** d ? 0 : v);
const plus = (v, f) => (v > 0 ? '+' : '') + f(v), pct = v => n(100 * v, 1) + ' %';
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const tag = d => d.split('-').reverse().join('.'), prozent = r => r.einheit === '%';

// Wert mit Einheit, ohne Einheit für die Achse
export const rf = r => { const e = r.einheit || '', d = prozent(r) ? (/Zinsen|Staatsanleihen/.test(r.gruppe) ? 2 : 1) : /USD/.test(e) ? 4 : e === '€' ? 2 : /^Index/.test(e) ? 1 : 0; return v => n(v, d) + (prozent(r) ? ' %' : e === '€' ? ' €' : /USD/.test(e) ? ' $' : '') };
const af = r => prozent(r) ? v => n(v, 1) + ' %' : /USD/.test(r.einheit) ? v => n(v, 2) : v => n(v);
const punkte = r => prozent(r) ? v => n(v, /Zinsen|Staatsanleihen/.test(r.gruppe) ? 2 : 1) + ' Punkte' : null;
// Was die Zahl bedeutet, damit ein ETF-Kurs nicht wie ein Indexstand aussieht
export const einheitText = r => /\(ETF\)/.test(r.name) ? 'ETF-Kurs in Euro, nicht der Indexstand' : /Monatsmittel/.test(r.name) ? 'Indexstand, Mittel des Monats' : /^Index/.test(r.einheit || '') ? r.einheit.replace('=', ' = ') : /USD/.test(r.einheit || '') ? 'Dollar je Euro' : '';
const quartal = r => /vdp|Baupreis/.test(r.name), monat = r => /Monatsmittel|Inflation|Wohnungsbaukredite/.test(r.name);
export const zeitpunkt = r => d => { d = String(d).slice(0, 10); const m = +d.slice(5, 7); return quartal(r) ? `${Math.ceil(m / 3)}. Quartal ${d.slice(0, 4)}` : monat(r) ? `${MON[m - 1]} ${d.slice(0, 4)}` : tag(d) };
// Veränderung zum Wert vor einem Jahr, bei Prozentreihen in Punkten
export const seitJahr = r => {
  const g = new Date(Date.parse(leitzins(r) ? heute() : r.tage.at(-1)) - 364 * 864e5).toISOString().slice(0, 10); let i = -1; r.tage.forEach((t, j) => { if (t <= g) i = j });
  if (i < 0 || !leitzins(r) && Date.parse(g) - Date.parse(r.tage[i]) > 70 * 864e5) return null; const b = r.werte.at(-1), a = r.werte[i];
  return prozent(r) ? { v: b - a, text: plus(b - a, punkte(r)) } : { v: b / a - 1, text: plus(b / a - 1, pct) };
};
// Ein Leitzins gilt, bis er geändert wird: Treppe statt schräger Linie, letzter Stand gilt bis heute
const leitzins = r => /EZB/.test(r.kurz + r.name), heute = () => new Date().toISOString().slice(0, 10);
const stufen = (r, tage) => { let i = -1; return tage.map(t => { while (i + 1 < r.tage.length && r.tage[i + 1] <= t) i++; return i < 0 ? null : r.werte[i] }) };
export const standardReihen = l => { const s = l.filter(r => r.standard !== 0), x = s.length ? s : l.slice(0, 3); return x.filter(r => prozent(r) === prozent(x[0])).slice(0, 6) };
// Eine Gruppe in einem Chart: Prozentwerte direkt, alles andere als Entwicklung, nie verschiedene Einheiten nebeneinander
export function gruppenChart(gruppe, l, farbe) {
  const v = standardReihen(l), alsZins = prozent(v[0]), tage = [...new Set(v.flatMap(r => leitzins(r) ? alsTreppe(r).tage : r.tage))].sort(), nr = new Map(tage.map((t, i) => [t, i]));
  const reihen = v.map(r => { if (leitzins(r)) return { name: r.kurz, farbe: farbe(r), werte: stufen(r, tage) }; const w = Array(tage.length).fill(null); r.tage.forEach((t, i) => w[nr.get(t)] = alsZins ? r.werte[i] : r.werte[i] / r.werte[0] - 1); return { name: r.kurz, farbe: farbe(r), werte: w } });
  const einer = v.length === 1 && !alsZins;
  if (einer) return reihenChart(v[0], farbe(v[0]));
  return { tage, tagText: v.every(monat) ? zeitpunkt(v[0]) : null, modi: [{ k: 'g', l: gruppe, reihen, relativ: !alsZins, null0: !alsZins, neutral: 1, fmt: alsZins ? rf(v[0]) : pct, dfmt: alsZins ? punkte(v[0]) : null, achse: alsZins ? af(v[0]) : v => n(100 * v) + ' %', hinweis: alsZins ? '' : 'Entwicklung seit Beginn des gewählten Zeitraums.' }] };
}
const alsTreppe = r => { const v = r.tage.slice(1).map(t => new Date(Date.parse(t) - 864e5).toISOString().slice(0, 10)), tage = [...new Set([...r.tage, ...v, heute()])].sort(); return { ...r, tage, werte: stufen(r, tage) } };
export const kurzWerte = (r, k) => (leitzins(r) ? alsTreppe(r) : r).werte.slice(-k);
export const reihenChart = (r0, farbe) => { const r = leitzins(r0) ? alsTreppe(r0) : r0; return { tage: r.tage, tagText: zeitpunkt(r), modi: [{ k: 'r', l: r.kurz, fmt: rf(r), dfmt: punkte(r), achse: af(r), neutral: prozent(r), reihen: [{ name: r.kurz, farbe, werte: r.werte }] }] } };

// ---------- Meldungen ----------
// Die drei wichtigsten zuerst: höchstes Gewicht der letzten 14 Tage, bei wenigen Meldungen auch ältere. Der Rest folgt nach Datum.
export function newsFolge(l) {
  const alt = d => (Date.now() - Date.parse(d)) / 864e5, neu = (a, b) => String(b.datum).localeCompare(a.datum) || (b.gewicht || 0) - (a.gewicht || 0);
  const f = [14, 45, 1e6].map(t => l.filter(x => alt(x.datum) <= t)).find(x => x.length >= 3) || l;
  const top = [...f].sort((a, b) => (b.gewicht || 0) - (a.gewicht || 0) || neu(a, b)).slice(0, 3);
  return { top, rest: l.filter(x => !top.includes(x)).sort(neu) };
}
const STRANG = [/zins|EZB|Notenbank|Bundesanleihe/i, /Inflation|Verbraucherpreis/i, /DAX|S&P|Aktie|Börse/, /Immobilienpreis|vdp|Eigentumswohnungen/i, /Baugenehmigung|Wohnungsbau|Baupreis/i, /miet/i, /steuer|AfA/i];
const strang = x => STRANG.filter(r => r.test(x.titel));
// Frühere und spätere Meldungen zum selben Thema oder Ort, neueste zuerst, mit der Meldung selbst
export function newsVerlauf(x, l) {
  const s = strang(x), O = (x.orte || []).length <= 2 ? x.orte || [] : [], d = y => String(y.datum);
  const v = l.filter(y => y !== x && (s.some(r => r.test(y.titel)) || O.some(o => y.orte?.includes(o)))).sort((a, b) => d(b).localeCompare(d(a)));
  return [...v.filter(y => d(y) > d(x)).slice(-3), x, ...v.filter(y => d(y) <= d(x)).slice(0, 5)];
}
const ZUM_CHART = [[/Bauzins/i, 'Bauzins 10 Jahre'], [/EZB|Einlagensatz/, 'EZB Einlagensatz'], [/Bundesanleihe/i, 'Bundesanleihe 10 Jahre'], [/Pfandbrief/i, 'Pfandbriefe 10 Jahre'], [/Inflation/i, 'Inflation Deutschland (HVPI)'], [/DAX/, 'DAX (ETF)'], [/S&P/, 'S&P 500 (ETF)'], [/Immobilienpreis|vdp|Eigentumswohnungen/i, 'Eigentumswohnungen Deutschland (vdp)'], [/Baupreis/i, 'Baupreisindex Neubau Wohngebäude']];
export const newsReihe = (x, R) => { const k = ZUM_CHART.find(([r]) => r.test(x.titel)); return k && (R || []).find(r => r.name === k[1]) };

// ---------- Makrodaten je Ort ----------
// Lange Einheiten wie „% der Bevölkerung unter 65“ stehen als Bezug unter der Zahl, nicht dahinter
const kurzE = e => /^%/.test(e) ? '%' : /^Euro/.test(e) ? '€' : /^Meter/.test(e) ? 'm' : /^(Einwohner|Personen|Wohnungen)$|^je /.test(e) ? '' : e;
const bezug = e => /gegenüber/.test(e) ? '' : /^(% |Euro |Meter )/.test(e) ? e.replace(/^(%|Euro|Meter) /, '').replace('sozialversicherungspflichtig ', '') : /^je /.test(e) ? e : '';
const vorz = m => /gegenüber|Veränderung|saldo/i.test((m.einheit || '') + m.k);
export const einh = m => { const s = kurzE(m.einheit || ''); return v => `${vorz(m) && v > 0 ? '+' : ''}${n(v, Math.abs(v) < 100 && (v % 1 || s === '%') ? 1 : 0)}${s ? ' ' + s : ''}` };
// Zwischen 2021 und 2022 wechselt die Grundlage der Einwohnerzahl. Der Sprung ist keine echte Entwicklung.
export const neuZaehlung = m => m.k === 'Einwohner' && /Zensus 2022/.test(m.hinweis || '') && m.tage[0] < '2022' && m.tage.at(-1) > '2022';
export const mText = m => {
  const a = m.werte[0], b = m.werte.at(-1), ab = m.tage[0].slice(0, 4), j = m.tage.at(-1).slice(0, 4), e = m.einheit || '', g = /gegenüber (\d+)/.exec(e), z = bezug(e);
  const text = g ? `bis ${j}, gegenüber ${g[1]}` : /^%/.test(e) ? `${z ? z + ', ' : ''}${j}${m.werte.length > 1 ? `, ${plus(b - a, v => n(v, 1))} Punkte seit ${ab}` : ''}` : m.werte.length > 1 && a ? `${plus(b / a - 1, pct)} seit ${ab}${neuZaehlung(m) ? ', mit Neuzählung' : ''}` : z ? `${z}, ${j}` : j;
  return m.gebiet ? `${text}. Gilt für ${m.gebiet}` : text;
};
const GRUPPEN = [['Bevölkerung', /^Einwohner$|^Bevölkerung|alter|Wanderung/], ['Arbeit und Einkommen', /Arbeit|Beschäftig|SGB|Kaufkraft|Pendler|Steuer|Einkommen/], ['Wohnen und Lage', /./]];
export const makroGruppen = M => { const g = GRUPPEN.map(([l]) => [l, []]); (M || []).forEach((m, i) => g[GRUPPEN.findIndex(([, r]) => r.test(m.k))][1].push({ ...m, i })); return g.filter(x => x[1].length) };
export const makroChart = (m, farbe, zweite) => ({ tage: m.tage, zeiten: [['Max', 1e6]], tagText: d => String(d).slice(0, 4), modi: [{ k: 'm', l: m.k, fmt: einh(m), achse: v => n(v, Math.abs(v) < 100 && v % 1 ? 1 : 0), neutral: 1, ohneDiff: neuZaehlung(m),
  reihen: neuZaehlung(m) ? [['Zensus 2022', t => t >= '2022', farbe], ['Zensus 2011', t => t < '2022', zweite]].map(([name, g, f]) => ({ name, farbe: f, werte: m.werte.map((v, i) => g(m.tage[i]) ? v : null) })) : [{ name: m.k, farbe, werte: m.werte }] }] });
// Der Leerstand wurde nur an Zensus-Stichtagen gezählt. Eine Linie dazwischen wäre erfunden, deshalb Balken.
export const stichtage = m => m.k === 'Leerstandsquote' && m.werte.length > 1 ? m.tage.map((t, i) => [t.slice(0, 4), m.werte[i]]) : null;
// Einwohner mehrerer Orte im Vergleich, vor und nach der Neuzählung getrennt, damit der Zensus nicht wie Wachstum aussieht
export function einwohnerVergleich(wissen, orte, farben) {
  const l = orte.map(o => [o, wissen?.[o]?.makro?.find(m => m.k === 'Einwohner')]).filter(([, m]) => m && m.tage.filter(t => t < '2022').length > 5 && m.tage.filter(t => t >= '2022').length > 2).slice(0, 5); if (l.length < 2) return null;
  const tage = [...new Set(l.flatMap(([, m]) => m.tage))].sort();
  const modus = (k, name, g) => ({ k, l: name, relativ: 1, null0: 1, neutral: 1, fmt: pct, achse: v => n(100 * v, 1) + ' %', reihen: l.map(([o, m], i) => { const p = m.tage.map((t, j) => [t, m.werte[j]]).filter(([t]) => g(t)), w = new Map(p); return { name: o, farbe: farben[i], werte: tage.map(t => w.has(t) ? w.get(t) / p[0][1] - 1 : null) } }) });
  return { tage, zeiten: [['Max', 1e6]], tagText: d => String(d).slice(0, 4), modi: [modus('neu', 'Seit 2022', t => t >= '2022'), modus('alt', '2011 bis 2021', t => t < '2022')] };
}
// Orte nach einer Makrozahl oder der Lage vergleichen. wissen: {Schlüssel: Profil}
export function ortsKennzahlen(wissen) {
  const W = Object.values(wissen || {}).filter(w => !w.stadtteil), K = [], alle = W.flatMap(w => w.makro || []);
  if (W.some(w => w.lage_score != null)) K.push({ k: 'lage', l: 'Lage', f: v => n(v), h: 'Note von 0 bis 100 aus Größe, Erreichbarkeit, Bevölkerung, Leerstand, Arbeitsmarkt und Kaufkraft.', w: W.map(w => [w.ort, w.lage_score]) });
  for (const k of new Set(alle.map(m => m.k))) { const m = alle.find(m => m.k === k), g = new Set(alle.filter(x => x.k === k).map(x => x.einheit)).size > 1; K.push({ k, l: k, f: einh(m), auf: /Fahrzeit|Leerstand|Arbeitslos|SGB|niedrigem|Entfernung|leer$/.test(k) ? 1 : -1, g: makroGruppen([m])[0][0], h: g ? 'Die Länder rechnen mit verschiedenen Vergleichsjahren. Kleine Unterschiede zwischen den Orten sagen deshalb wenig.' : [bezug(m.einheit || ''), m.hinweis, m.quelle && `Quelle: ${m.quelle}`].filter(Boolean).map(t => t[0].toUpperCase() + t.slice(1)).join('. '), w: W.map(w => [w.ort, w.makro?.find(m => m.k === k)?.werte.at(-1)]) }) }
  return K.map(k => ({ ...k, w: k.w.filter(([, v]) => v != null).sort((a, b) => (a[1] - b[1]) * (k.auf || -1)) })).filter(k => k.w.length > 1);
}

// ---------- Stadtkarte ----------
// Lage der Stadtteile in vier Stufen einer Farbe, für alle Städte gleich
export const LAGE = [[85, 'Lage ab 85', '#dcc0ff'], [75, '75 bis 84', '#a866ff'], [65, '65 bis 74', '#6d2fc4'], [0, 'unter 65', '#6b6a76']];
export const lageFarbe = v => v == null ? '#3a3a42' : LAGE.find(([ab]) => v >= ab)[2];
// Übliche Cap Rate je Stadtteil in vier gleich breiten Stufen zwischen dem niedrigsten und höchsten Wert der Stadt, sonst hätte oft die ganze Stadt eine Farbe
const capStufen = l => { const v = l.filter(x => x != null), a = Math.floor(10 * Math.min(...v)) / 10, b = Math.max(...v), s = Math.max(.1, Math.ceil(10 * (b - a) / 4) / 10); return [3, 2, 1, 0].map((i, j) => [i ? a + i * s - 1e-9 : -1, i === 3 ? `ab ${n(a + 3 * s, 1)} %` : i ? `${n(a + i * s, 1)} bis ${n(a + (i + 1) * s, 1)} %` : `unter ${n(a + s, 1)} %`, LAGE[j][2]]) };
const stufenVon = (l, f, g = f) => { const v = l.filter(x => x != null), a = Math.min(...v), s = (Math.max(...v) - a) / 4 || 1; return [3, 2, 1, 0].map((i, j) => [i ? a + i * s - 1e-9 : -1e9, i === 3 ? `ab ${f(a + 3 * s)}` : i ? `${g(a + i * s)} bis ${f(a + (i + 1) * s)}` : `unter ${f(a + s)}`, LAGE[j][2]]) };
// Kennzahlen, nach denen sich Stadtteile vergleichen lassen: [Name, Feld, Format, Reihenfolge]
export const MIETE = { stadt: {} }; // Marktmieten je Ort und Stadtteil, beim Laden gesetzt
export const TEILWERTE = { cap: ['Cap Rate', 'cap', v => `${n(v, 1)} %`, -1], miete: ['Marktmiete', 'miete', v => `${n(v, 2)} €`, -1], leer: ['Leerstand', 'leer', v => `${n(v, 1)} %`, 1], preis: ['Kaufpreis', 'preis', v => `${n(v)} €`, 1], lage: ['Lage', 'score', v => n(v), -1] };
const med = l => { const s = l.filter(x => x != null).sort((a, b) => a - b); return s[s.length >> 1] };
// Gebiete einer Stadt: Umrisse aus der Recherche, sonst die Mitte der Inserate je Stadtteil. inserate: [{ort, stadtteil, lat, lon}]
export function stadtGebiete(ort, wissen, inserate, R, modus) {
  const W = wissen || {}, l = inserate.filter(i => i.ort === ort), zahl = t => l.filter(i => i.stadtteil === t).length, G = W[ort]?.gebiete || [];
  const alle = G.length ? G.map(g => ({ ...g, score: g.lage_score ?? W[`${ort}|${g.name}`]?.lage_score ?? null, zahl: l.filter(i => i.stadtteil === g.name || g.alias?.includes(i.stadtteil)).length }))
    : [...new Set([...l.map(i => i.stadtteil), ...Object.values(W).filter(w => w.ort === ort).map(w => w.stadtteil)])].filter(t => t && t !== ort).map(t => { const x = l.filter(i => i.stadtteil === t && i.lat); return { name: t, score: W[`${ort}|${t}`]?.lage_score ?? null, kurz: W[`${ort}|${t}`]?.kurz, zahl: zahl(t), lat: med(x.map(i => i.lat)), lon: med(x.map(i => i.lon)) } });
  alle.forEach(g => { const r = R?.orte[`${ort}|${g.name}`]; g.cap = r?.mitte ?? null; const x = MIETE.stadt[`${ort}|${g.name}`]; g.miete = x?.miete?.qm_70 ?? null; g.preis = r?.preis ?? null; g.leer = W[`${ort}|${g.name}`]?.makro?.find(m => m.k === 'Leerstandsquote')?.werte.at(-1) ?? x?.leerstand_pct?.wert ?? null }); const hat = Object.keys(TEILWERTE).filter(k => alle.filter(g => g[TEILWERTE[k][1]] != null).length > 1), nach = hat.includes(modus) ? modus : 'lage', nachCap = nach === 'cap', [, feld, fmt, folge] = TEILWERTE[nach], w = g => g[feld];
  alle.sort((a, b) => (w(a) == null) - (w(b) == null) || (w(a) - w(b)) * folge || b.zahl - a.zahl || a.name.localeCompare(b.name, 'de')); const stufen = nachCap ? capStufen(alle.map(g => g.cap)) : nach === 'lage' ? LAGE : stufenVon(alle.map(w), fmt); alle.forEach(g => g.farbe = w(g) == null ? '#3a3a42' : stufen.find(([ab]) => w(g) >= ab)[2]);
  const flaechen = alle.filter(g => g.polygon), punkte = alle.filter(g => !g.polygon && g.lat).map((g, i) => ({ ...g, id: i, ort, art: 'teil', schild: w(g) == null ? '–' : nach === 'preis' ? n(w(g) / 1000, 1) : nach === 'miete' || nach === 'leer' || nachCap ? n(w(g), 1) : n(w(g)) })), noten = alle.filter(g => g.score != null).map(g => g.score);
  const ecken = flaechen.flatMap(g => g.polygon.flat(typeof g.polygon[0][0][0] === 'number' ? 1 : 2)).map(([lo, la]) => [la, lo]);
  return { alle, flaechen, punkte, region: [...ecken, ...punkte.map(p => [p.lat, p.lon])], nachCap, nach, hat, fmt, w, stufen, hatCap: alle.some(g => g.cap != null), gleich: nach === 'lage' && noten.length > 2 && new Set(noten).size === 1 };
}
// Der eigene Ort zwischen den Orten mit den meisten Inseraten. k: Kennzahl mit w [[Ort, Wert]], orte: [[Ort, Inserate]]
export const umfeld = (k, ort, orte, zahl = 8) => { const g = new Set([ort, ...[...orte].sort((a, b) => b[1] - a[1]).map(o => o[0]).filter(o => k.w.some(([x]) => x === o))].slice(0, zahl + (ort ? 0 : 1))); return k.w.filter(([o]) => g.has(o)) };

// ---------- Marktübliche Cap Rate ----------
// Die Stufe vergleicht nur mit dem Ort oder Stadtteil. Sie sagt nichts über den Cashflow.
export const CAPSTUFE = { gut: ['besser als üblich', '#0aac23'], mitte: ['üblich', '#9a55ff'], schwach: ['schlechter als üblich', '#e76624'] };
const p1 = v => n(v, 1) + ' %', bis = (a, b) => `${n(a, 1)} bis ${n(b, 1)} %`.replaceAll(' ', '\u00a0');
// c: [von, mitte, bis, gut, schwach, Gebiet, Stufe]
export const capKurz = c => c?.[6] ? `Cap Rate ${{ gut: 'besser als', mitte: 'wie', schwach: 'schlechter als' }[c[6]]} in ${c[5]} üblich` : '';
export const capSatz = (c, cap, erb) => c[6] ? `${p1(100 * cap)} sind in ${c[5]} ${CAPSTUFE[c[6]][0]}. Üblich sind ${bis(c[4], c[3])}, im Mittel ${p1(c[1])}.` : `Üblich sind in ${c[5]} ${bis(c[4], c[3])}, im Mittel ${p1(c[1])}. ${erb ? 'Das gilt für Wohnungen ohne Erbbaurecht, deshalb gibt es hier keine Einordnung.' : 'Für dieses Inserat gibt es keine Einordnung.'}`;
export const nullSatz = R => R?.null ? `Die gestrichelte Linie bei ${p1(R.null)} zeigt, ab wann die Miete bei höchster Finanzierung Zins und Tilgung deckt.` : '';
// Vergleichbare Wohnungen im selben Gebiet nach Größe und Baujahr
export function capAehnlich(R, i, gebiet) {
  const r = R?.orte[`${i.ort}|${gebiet}`] || R?.orte[i.ort]; if (!r) return [];
  const f = i.flaeche, b = i.baujahr, namen = [f && (f < 40.5 ? 'bis 40 m²' : f < 60.5 ? '41 bis 60 m²' : f < 90.5 ? '61 bis 90 m²' : 'über 90 m²'), b && (b < 1970 ? 'Baujahr bis 1969' : b < 2000 ? 'Baujahr 1970 bis 1999' : b < 2016 ? 'Baujahr 2000 bis 2015' : 'Baujahr ab 2016')];
  return namen.map(x => r.seg.find(s => s[0] === x && s[1] === 'Markt')).filter(Boolean).map(s => [`Üblich für ${s[0].startsWith('Bau') ? s[0] : 'Wohnungen ' + s[0]}`, bis(s[3], s[4])]);
}
// Texte aus der Prüfung des Exposés: Fazit, Pluspunkte, Haken, offene Fragen
export const pruefText = x => [x?.fazit || '', ...['pluspunkte', 'haken', 'offene_fragen'].map(k => [x?.[k] || []].flat())];
export const PRUEFTITEL = [['Pluspunkte', 'var(--gut)'], ['Haken', 'var(--warn)'], ['Offene Fragen', 'var(--act)']];
// Gezahlte Preise. Bei zu wenigen oder unbekannt vielen Verkäufen steht nur der Preis da, ohne Cap Rate und ohne Vergleich.
const verkauf = r => { const a = r.amtlich; if (!a) return null; const f = `${a.faelle ? `${n(a.faelle)} Verkäufe` : 'Fallzahl nicht genannt'}${ausArtikel(r) ? ', aus einem Artikel' : ''}`;
  if (a.vergleichbar === 0) return a.preis_qm && ['Gezahlter Preis je m²', `${n(a.preis_qm)} €`, `${f}. Nicht vergleichbar`];
  return (a.cap ?? a.brutto) != null && ['Aus echten Verkäufen', p1(a.cap ?? a.brutto), `${a.cap != null ? 'Cap Rate' : 'Bruttorendite'}${a.preis_qm ? ` bei ${n(a.preis_qm)} € je m²` : ''}, ${f}`] };
// Kennzahlen eines Gebiets: [Name, Wert, Erklärung]
export const capWerte = r => [['Bruttorendite', p1(r.brutto), 'Jahresmiete durch Kaufpreis, ohne Kosten'], ['Üblicher Kaufpreis je m²', `${n(r.preis)} €`, `${n(r.preis_von)} bis ${n(r.preis_bis)} €`], ['Übliche neue Miete je m²', `${n(r.miete, 2)} €`, r.angebot && r.ohne_bremse ? `mit Mietpreisbremse, Angebote bei ${n(r.angebot, 2)} €` : 'bei neuer Vermietung'], r.miete_amt?.miete_qm && ['Miete laut Marktbericht je m²', `${n(r.miete_amt.miete_qm, 2)} €`, (r.miete_amt.basis || '').match(/für (\d+ m².*?) beim/)?.[1] || 'amtlicher Mittelwert'],
  r.abschlag != null && ['Abschlag bis Cashflow null', `${n(r.abschlag)} %`, 'vom üblichen Kaufpreis'], r.ohne_bremse && ['Ohne Mietpreisbremse', p1(r.ohne_bremse), 'Cap Rate mit der Angebotsmiete'], verkauf(r)].filter(Boolean);
// Direkt aus dem Bericht des Gutachterausschusses oder nur aus einem Artikel, der ihn zitiert
const ausArtikel = r => /zitiert nach/i.test(r.amtlich?.basis || '');
export const verkaufHerkunft = r => ausArtikel(r) ? 'Echte Verkäufe, aus einem Artikel, der den Gutachterausschuss zitiert. Den Bericht selbst haben wir nicht geprüft:' : 'Echte Verkäufe, direkt vom Gutachterausschuss:';
export const capGrundlage = r => `${r.geschaetzt ? 'Geschätzt, weil es keinen eigenen Marktpreis gibt. ' : ''}Verlässlichkeit: ${r.belastbar}. ${r.anzahl ? `Wir haben hier ${n(r.anzahl)} eigene Inserate bis 150.000 €. Der Marktpreis beruht auf mehr Angeboten.` : 'Eigene Inserate bis 150.000 € haben wir hier gerade nicht.'}`;
export const capSegmente = (r, art) => r.seg.filter(s => art === 'Inserate' ? s[1] === art : s[1] === 'Markt' && s[0].startsWith('Baujahr') === (art === 'Baujahr')).map(s => ({ name: /^vermietet/.test(s[0]) ? 'Vermietete Inserate' : s[0][0].toUpperCase() + s[0].slice(1), mitte: s[2], von: s[3], bis: s[4], zusatz: art === 'Inserate' ? `${n(s[8])} Inserate` : `${n(s[6])} € je m²` }));
// Hinweise zu einzelnen Baujahren, etwa was laut Marktbericht wirklich gezahlt wurde
export const capHinweise = r => r.seg.filter(s => s[9]).map(s => `${s[0]}: ${s[9]}`);
export const capOrte = (R, wissen, zahl, folge) => { const z = new Map(zahl), w = { cap: r => r.mitte, zahl: r => z.get(r.ort) || 0, lage: r => wissen?.[r.ort]?.lage_score ?? -1 }[folge]; return Object.values(R?.orte || {}).filter(r => !r.teil).sort((a, b) => w(b) - w(a) || b.mitte - a.mitte).map(r => ({ ...r, k: r.ort, name: r.ort, zusatz: [r.geschaetzt && 'geschätzt', folge === 'lage' && wissen?.[r.ort]?.lage_score != null ? `Lage ${n(wissen[r.ort].lage_score)}` : z.get(r.ort) && `${n(z.get(r.ort))} ${z.get(r.ort) === 1 ? 'Inserat' : 'Inserate'}`].filter(Boolean).join(', ') })) };
