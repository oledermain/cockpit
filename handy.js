// Handy-Ansicht: lädt den verschlüsselten Stand, entschlüsselt ihn auf dem Gerät und zeigt ihn an. Nur lesen.
// Gespeichert werden auf dem Handy nur Quelle, Lesezugang und der verschlüsselte Stand. Passwort, Schlüssel und Klartext bleiben im Arbeitsspeicher.
import { kurvenfeld, funken } from './kurve.js';
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
class Roh { constructor(s) { this.s = s } }
const mask = v => v == null || v === false ? '' : v instanceof Roh ? v.s : Array.isArray(v) ? v.map(mask).join('') : String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const html = (t, ...w) => new Roh(t.reduce((a, s, i) => a + s + (i < w.length ? mask(w[i]) : ''), ''));
const setze = (el, h) => { el.innerHTML = h.s };
const n = (v, d = 0) => v == null || !isFinite(v) ? '–' : new Intl.NumberFormat('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }).format(Math.abs(v) < .5 / 10 ** d ? 0 : v);
const eur = (v, d = 0) => v == null ? '–' : n(v, d) + ' €', pct = (v, d = 1) => v == null ? '–' : n(v * 100, d) + ' %', ton = v => v == null ? '' : v < 0 ? 'schlecht' : 'gut', plus = (v, f) => (v > 0 ? '+' : '') + f(v);
const dat = s => s ? String(s).slice(0, 10).split('-').reverse().join('.') : '–', link = u => /^https:\/\//.test(u || '') ? u : null;
const paar = (a, b, f) => html`<span class="${ton(a)}">${f(a)}</span> / <span class="${ton(b)}">${f(b)}</span>`;
const P = {
  haus: 'M3 21h18M5 21V8l7-5 7 5v13M9 12h.01M15 12h.01M9 16h.01M15 16h.01', folio: 'M4 20V10M10 20V4M16 20v-8M21 20H3', kalender: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', neu: 'M20 11a8 8 0 10-2 6M20 5v6h-6', aus: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', zurueck: 'M15 5l-7 7 7 7', rechts: 'M9 5l7 7-7 7', link: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', rein: 'M12 3v12M7 10l5 5 5-5M4 20h16', raus: 'M12 16V4M7 9l5-5 5 5M4 20h16', steigt: 'M3 17l6-6 4 4 8-9M15 6h6v6', stern: 'M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.7z', blatt: 'M6 3h9l4 4v14H6zM9 9h3M9 13h7M9 17h7', ordner: 'M3 6h7l2 2h9v12H3z', schild: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', ort: 'M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4z', prozent: 'M6 18L18 6M8 9a2 2 0 100-4 2 2 0 000 4zM16 19a2 2 0 100-4 2 2 0 000 4z', suche: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', rechnen: 'M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
};
const ic = k => new Roh(`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k] || P.blatt}"/></svg>`);

const LOKAL = ['127.0.0.1', 'localhost'].includes(location.hostname), M = $('#m'), N = $('#n');
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let D = null, K = null, weg = 0; // K: abgeleiteter Schlüssel mit Salz, nur bis zum Abmelden

async function hole() { // neuester Stand, sonst der zuletzt geladene
  const q = JSON.parse(localStorage.quelle || 'null'), alt = localStorage.paket;
  try {
    const r = LOKAL ? await fetch('daten.enc', { cache: 'no-store' }) : await fetch(`https://api.github.com/repos/${q.repo}/contents/daten.enc`, { cache: 'no-store', headers: { Authorization: 'Bearer ' + q.token, Accept: 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28' } });
    if (r.status === 401) throw Error('Der Lesezugang ist abgelaufen oder ungültig. Bitte richte ihn neu ein.');
    if (r.status === 404) throw Error('Unter dieser Adresse liegt kein Stand. Prüfe den Namen und den Zugang.');
    if (!r.ok) throw Error(`GitHub antwortet nicht wie erwartet (${r.status}).`);
    const t = await r.text(); if (!LOKAL) try { localStorage.paket = t } catch { localStorage.removeItem('paket') } return { t };
  } catch (e) { if (alt) return { t: alt, hinweis: e instanceof TypeError ? 'Kein Netz, das ist der zuletzt geladene Stand.' : e.message }; throw e instanceof TypeError ? Error('Keine Verbindung und noch kein geladener Stand.') : e }
}
async function schluessel(passwort, p) {
  const roh = await crypto.subtle.importKey('raw', new TextEncoder().encode(passwort), 'PBKDF2', false, ['deriveKey']);
  return { salz: p.salz, k: await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(p.salz), iterations: p.iter }, roh, { name: 'AES-GCM', length: 256 }, false, ['decrypt']) };
}
async function oeffne(k, p) { try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(p.iv) }, k.k, bytes(p.daten)))) } catch { throw Error('Das Passwort stimmt nicht.') } }
function meldung(text) { $('#toast')?.remove(); const e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); e.textContent = text; document.body.append(e); setTimeout(() => e.remove(), 3200) }

// ---------- Einrichten und Anmelden ----------
function einrichten(text) {
  N.hidden = true; D = K = null; M.className = '';
  setze(M, html`<div class="kopf"><h1>Einrichten</h1></div><p class="leise">Einmalig. Beides steht in der Anleitung und bleibt nur auf diesem Handy.</p>${text && html`<p class="schlecht">${text}</p>`}<form><label>Datenablage, Kontoname/Name<input name="repo" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="kontoname/daten" required></label><label>Lesezugang, beginnt mit github_pat_<input name="token" type="password" autocomplete="off" required></label><button class="haupt">Weiter</button></form>`);
  $('form').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), repo = f.get('repo').trim(), token = f.get('token').trim();
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/^github_pat_\w+$/.test(token)) return einrichten('Bitte prüfe beide Angaben.');
    localStorage.quelle = JSON.stringify({ repo, token }); anmelden();
  };
}
function anmelden(text, art = 'leise') {
  D = K = null; N.hidden = true; $('#toast')?.remove(); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (!LOKAL && !localStorage.quelle) return einrichten();
  M.className = 'sperre';
  setze(M, html`<h1>Investment</h1>${text && html`<p class="${art}" role="alert">${text}</p>`}<form><label>Passwort<input name="p" type="password" autocomplete="current-password" required></label><button class="haupt">Anmelden</button></form>${LOKAL ? '' : html`<button data-neu>Zugang neu einrichten</button>`}`);
  $('form').onsubmit = async e => {
    e.preventDefault(); const w = e.target.p.value, b = $('button', e.target); b.disabled = true; b.textContent = 'Wird geöffnet …';
    try { const { t, hinweis } = await hole(), p = JSON.parse(t), k = await schluessel(w, p); D = { ...await oeffne(k, p), hinweis }; K = k; M.className = ''; ruhe = Date.now(); zeig() } catch (x) { anmelden(x.message, 'schlecht') }
  };
  const z = $('[data-neu]'); if (z) z.onclick = () => { localStorage.clear(); einrichten() };
}
async function aktualisieren(knopf) {
  knopf.disabled = true; knopf.classList.add('dreht'); const alt = D.stand;
  try {
    const { t, hinweis } = await hole(), p = JSON.parse(t); if (!K) return;
    if (p.salz !== K.salz) return anmelden('Das Passwort wurde am PC geändert. Bitte melde dich neu an.');
    const neu = await oeffne(K, p); if (!K) return; D = { ...neu, hinweis }; zeig(); meldung(hinweis || (D.stand === alt ? 'Schon auf dem neuesten Stand' : `Neuer Stand von ${D.stand.slice(11, 16)} Uhr`));
  } catch (x) { meldung(x.message); knopf.disabled = false; knopf.classList.remove('dreht') }
}

// ---------- Bausteine ----------
const FARBEN = ['#9a55ff', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#338ced', '#eb6263'];
const kachel = (l, v, t, k = '') => html`<div class="kachel"><span>${l}</span><b class="num ${k}">${v}</b>${t && html`<small>${t}</small>`}</div>`;
const liste = z => html`<dl>${z.filter(x => x && x[1] != null && x[1] !== false).map(([a, b]) => html`<dt>${a}</dt><dd>${b}</dd>`)}</dl>`;
const zeile = (z, i, a, b, c, d) => html`<a class="zl" href="${z}"><i class="zi">${ic(i)}</i><span><b>${a}</b><small>${b}</small></span><span class="rechts num">${c}${d && html`<small>${d}</small>`}</span>${ic('rechts')}</a>`;
const FELD = {}; // Charts der sichtbaren Seite, je Name eine Funktion
const NAH = { ziel: ['Ziel erreicht', '#53c556'], nah: ['bis 15 % Abschlag', '#b98cff'], mittel: ['15 bis 30 %', '#fbb315'], fern: ['über 30 %', '#8b8a94'], sonder: ['Sonderfall', '#338ced'], offen: ['Angaben fehlen', '#55555e'] };
const nah = i => i.sonder ? 'sonder' : i.cf == null ? 'offen' : i.abstand == null || i.abstand > 30 ? 'fern' : i.abstand <= 0 ? 'ziel' : i.abstand <= 15 ? 'nah' : 'mittel';
const nahText = i => i.sonder ? 'Sonderfall' : i.cf == null ? 'Angaben fehlen' : i.abstand == null ? 'über 80 % Abschlag nötig' : i.abstand <= 0 ? 'Cashflow-Ziel erreicht' : `${n(i.abstand)} % Abschlag nötig`;
let IN = [], fuer = null;
const inserate = () => { if (fuer !== D) { fuer = D; const m = D.markt; IN = m ? m.inserate.map((z, nr) => Object.assign(Object.fromEntries(m.felder.map((f, j) => [f, z[j]])), { nr })) : [] } return IN };
const karte = i => html`<article class="ins"><a href="#immo/i/${i.nr}"><div class="oben"><div><b>${i.ort}</b><small>${n(i.flaeche)} m²${i.zimmer ? `, ${n(i.zimmer, i.zimmer % 1 ? 1 : 0)} Zimmer` : ''}${i.miete ? '' : ', Miete geschätzt'}</small></div><b class="num">${eur(i.preis)}</b></div><div class="ab"><i data-farbe="${NAH[nah(i)][1]}"></i><span>${nahText(i)}</span><span class="num leise">${i.cf == null ? '' : `${eur(i.cf)} im Monat`}</span></div></a>${link(i.url) && html`<a class="ext" href="${i.url}" target="_blank" rel="noopener noreferrer">${ic('link')}Inserat öffnen</a>`}</article>`;

// ---------- Immobilien ----------
const LF = { nah: '', ort: '', sort: 'abstand', bis: 30 };
const gefiltert = () => { const s = { abstand: i => i.sonder ? 102 : i.abstand ?? 101, preis: i => i.preis, qm: i => i.preis / i.flaeche, cf: i => -(i.cf ?? -1e6) }[LF.sort]; return inserate().filter(i => (!LF.nah || nah(i) === LF.nah) && (!LF.ort || i.ort === LF.ort)).sort((a, b) => s(a) - s(b)) };
const OW = { preis: ['Preis je m²', 2, v => eur(v)], rendite: ['Bruttorendite', 3, v => n(v, 1) + ' %'], abstand: ['Abstand zum Ziel', 4, v => n(v) + ' %'], zahl: ['Inserate', 1, v => n(v)], zeit: ['Tage am Markt', 5, v => n(v)], senkung: ['Preissenkungen', 6, v => n(v)] };
const ortKarte = o => html`<a class="ortk" href="#immo/o/${encodeURIComponent(o.ort)}"><div><b>${o.ort}</b><small>${n(o.zahl)} ${o.zahl === 1 ? 'Inserat' : 'Inserate'}${o.jetzt[7] ? `, ${n(o.jetzt[7])} neu` : ''}</small></div><div class="fu" data-fu="${o.ort}"></div><div class="rechts num"><b>${eur(o.jetzt[2])}</b><small>je m²</small></div>${ic('rechts')}</a>`;
const ortFunken = () => $$('[data-fu]').forEach(e => { const o = D.markt.orte.find(o => o.ort === e.dataset.fu); if (o.verlauf.length > 1) e.innerHTML = funken(o.verlauf.map(v => v[2]), FARBEN[0], 80, 30) });
const projektZeile = (p, i) => zeile(`#immo/p/${i}`, 'rechnen', p.name, `${p.ort || ''} · ${p.status}`, eur(p.preis));
function immoAlt() { return html`<h2>Mögliche Angebote</h2><p class="leise">Die Marktbeobachtung erscheint nach der nächsten Übertragung vom PC.</p>` }
const immo = {
  start() {
    const m = D.markt; if (!m) return immoAlt();
    const O = [...m.orte].sort((a, b) => b.zahl - a.zahl);
    nach(() => { ortFunken(); $$('[data-n]').forEach(b => b.onclick = () => { LF.nah = b.dataset.n; LF.ort = ''; LF.bis = 30; geh('#immo/liste') }); $('[data-alle]').onclick = () => { LF.nah = LF.ort = ''; LF.bis = 30; geh('#immo/liste') } });
    return html`${m.baut && html`<p class="hinweis">Der Bestand wird noch aufgebaut. Zahlen je Ort sind bis dahin unvollständig.</p>`}
      <div class="kacheln">${kachel('Inserate', n(m.gesamt), m.umkreise.map(u => `${u.ort} ${n(u.km)} km`).join(', '))}${kachel('Preis je m²', eur(m.mitte.qm), `mittlerer Preis ${eur(m.mitte.preis)}`)}${kachel('Bruttorendite', pct(m.mitte.brutto), 'mittlerer Wert')}${kachel('Cashflow im Monat', eur(m.mitte.cf), 'nach Steuern, mittlerer Wert', ton(m.mitte.cf))}</div>
      ${D.projekte.length ? html`<h2>Projekte</h2><div class="feld zlf">${D.projekte.map(projektZeile)}</div>` : ''}
      <h2>Abstand zum Ziel</h2><p class="leise klein">So viel müsste der Preis sinken, damit der Cashflow nach Steuern nicht negativ ist. Antippen zeigt die Inserate.</p>
      <div class="feld vert">${Object.entries(NAH).filter(([k]) => m.je[k]).map(([k, [l, c]]) => html`<button data-n="${k}"><span>${l}</span><i><u data-farbe="${c}" data-breite="${100 * m.je[k] / Math.max(...Object.values(m.je))}"></u></i><b class="num">${n(m.je[k])}</b></button>`)}</div>
      <div class="reihe"><h2>Am nächsten am Ziel</h2><button data-alle>Alle ansehen</button></div>${inserate().filter(i => !i.sonder).slice(0, 6).map(karte)}
      <h2>Orte</h2><div class="feld zlf">${O.slice(0, 8).map(ortKarte)}</div>${O.length > 8 ? html`<a class="knopf" href="#immo/orte">Alle ${O.length} Orte</a>` : ''}`;
  },
  orte() { nach(ortFunken); return ['Orte', html`<div class="feld zlf">${[...D.markt.orte].sort((a, b) => a.ort.localeCompare(b.ort, 'de')).map(ortKarte)}</div>`] },
  liste() {
    const l = gefiltert(), orte = [...new Set(inserate().map(i => i.ort))].sort((a, b) => a.localeCompare(b, 'de')), w = (k, o) => html`<select data-f="${k}" aria-label="${{ nah: 'Abstand', ort: 'Ort', sort: 'Sortierung' }[k]}">${o.map(([v, t]) => html`<option value="${v}" ${LF[k] === v ? new Roh('selected') : ''}>${t}</option>`)}</select>`;
    nach(() => { $$('[data-f]').forEach(s => s.onchange = () => { LF[s.dataset.f] = s.value; LF.bis = 30; zeig(1) }); const m = $('[data-mehr]'); if (m) m.onclick = () => { LF.bis += 40; zeig(1) } });
    return ['Inserate', html`<div class="filter">${w('nah', [['', 'Jeder Abstand'], ...Object.entries(NAH).map(([k, [t]]) => [k, t])])}${w('ort', [['', 'Alle Orte'], ...orte.map(o => [o, o])])}${w('sort', [['abstand', 'Nächste am Ziel zuerst'], ['preis', 'Günstigste zuerst'], ['qm', 'Niedrigster Preis je m²'], ['cf', 'Höchster Cashflow']])}</div>
      <p class="leise klein">${n(l.length)} Inserate${D.markt.gesamt > IN.length ? `. Hier sind die ${n(IN.length)} von ${n(D.markt.gesamt)} dabei, die am nächsten am Ziel liegen. Alle stehen am PC` : ''}.</p>${l.slice(0, LF.bis).map(karte)}${l.length ? '' : html`<p class="leise">Kein Inserat passt zum Filter.</p>`}${l.length > LF.bis ? html`<button data-mehr>Weitere anzeigen</button>` : ''}`];
  },
  i(nr) {
    const i = inserate()[+nr]; if (!i) return null; const h = i.hinweis != null && D.markt.hinweise[i.hinweis];
    return [i.ort, html`<p>${i.titel}</p><div class="feld"><p class="gross num">${eur(i.preis)}</p><p class="leise">${n(i.flaeche)} m² · ${eur(i.preis / i.flaeche)} je m²</p><div class="ab gr"><i data-farbe="${NAH[nah(i)][1]}"></i><span>${nahText(i)}</span></div></div>
      ${link(i.url) && html`<a class="knopf haupt" href="${i.url}" target="_blank" rel="noopener noreferrer">${ic('link')}Inserat öffnen</a>`}
      <h2>Zum Inseratspreis</h2><div class="feld">${liste([['Cashflow im Monat', paar(i.cf_vor, i.cf, eur)], ['Cash-on-Cash Yield', paar(i.coc_vor, i.coc, pct)], ['IRR', paar(i.irr_vor, i.irr, pct)], ['Cap Rate', pct(i.cap)], ['Equity', eur(i.equity)]])}<p class="leise klein">Jeweils vor / nach Steuern.</p></div>
      <h2>Eckdaten</h2><div class="feld">${liste([['Zimmer', i.zimmer && n(i.zimmer, i.zimmer % 1 ? 1 : 0)], ['Baujahr', i.baujahr], ['Kaltmiete', i.miete ? eur(i.miete) : 'nicht genannt, geschätzt'], ['Status', i.status]])}${h && html`<p class="leise klein">${h}</p>`}</div><a class="knopf" href="#immo/o/${encodeURIComponent(i.ort)}">${ic('ort')}Markt in ${i.ort}</a>`];
  },
  o(ort) {
    const o = D.markt.orte.find(o => o.ort === decodeURIComponent(ort)); if (!o) return null; const j = o.jetzt, l = inserate().filter(i => i.ort === o.ort);
    if (o.verlauf.length) FELD.ort = { tage: o.verlauf.map(v => v[0]), H: 210, modi: Object.entries(OW).map(([k, [t, s, f]]) => ({ k, l: t, fmt: f, neutral: 1, reihen: [{ name: t, farbe: FARBEN[0], werte: o.verlauf.map(v => v[s]) }] })) };
    return [o.ort, html`<div class="kacheln">${kachel('Inserate', n(o.zahl), j[7] ? `${n(j[7])} neu` : '')}${kachel('Preis je m²', eur(j[2]), 'mittlerer Wert')}${kachel('Bruttorendite', j[3] == null ? '–' : n(j[3], 1) + ' %', j[3] == null ? 'keine Miete genannt' : 'mit genannter Miete')}${kachel('Abstand zum Ziel', j[4] == null ? '–' : n(j[4]) + ' %', 'nötiger Abschlag')}${j[5] != null && kachel('Tage am Markt', n(j[5]), 'mittlerer Wert')}${j[6] != null && kachel('Preissenkungen', n(j[6]), 'seit dem letzten Stand')}</div>
      ${o.verlauf.length ? html`<h2>Verlauf</h2><div class="feld" data-kv="ort"></div>` : html`<p class="leise klein">Der Verlauf erscheint, sobald eine zweite Messung vorliegt.</p>`}${l.length ? html`<h2>Inserate</h2>${l.slice(0, 40).map(karte)}` : ''}`];
  },
  p(nr) {
    const p = D.projekte[+nr]; if (!p) return null; const S = ['Prüfung', 'Anfrage', 'Besichtigung', 'Finanzierung', 'gekauft'], j = S.indexOf(p.status);
    return [p.name, html`<div class="feld"><p class="gross num">${eur(p.preis)}</p><p class="leise">Kaufpreis im Modell${p.flaeche ? `, ${n(p.flaeche)} m² in ${p.ort}` : ''}</p></div>${link(p.url) && html`<a class="knopf haupt" href="${p.url}" target="_blank" rel="noopener noreferrer">${ic('link')}Inserat öffnen</a>`}
      <h2>Stand</h2><div class="feld weg">${S.map((s, i) => html`<div class="${i < j ? 'fertig' : i === j ? 'jetzt' : ''}"><i></i><span>${s}</span><small>${p.schritte?.[s] ? dat(p.schritte[s]) : !i && p.seit ? dat(p.seit) : i === j ? 'aktuell' : ''}</small></div>`)}</div>
      ${p.irr !== undefined ? html`<h2>Kennzahlen</h2><div class="feld">${liste([['Cashflow im Monat', paar(p.cf_monat_vor, p.cf_monat, eur)], ['Cash-on-Cash Yield', paar(p.coc_vor, p.coc, pct)], ['IRR', paar(p.irr_vor, p.irr, pct)], ['Cap Rate', pct(p.cap)], ['Equity', eur(p.equity)], ['Kredit', eur(p.kredit)]])}<p class="leise klein">Jeweils vor / nach Steuern.</p></div>` : ''}`];
  },
};

// ---------- Portfolio ----------
const UI = { Kauf: ['plus', -1], Verkauf: ['minus', 1], Einzahlung: ['rein', 1], Auszahlung: ['raus', -1], Zins: ['steigt', 1], 'Ausschüttung': ['stern', 1], 'Gebühr': ['blatt', -1], Steuer: ['blatt', -1], Steuererstattung: ['zurueck', 1] };
const uName = a => ({ Einlieferung: 'Depotumzug, Eingang', Auslieferung: 'Depotumzug, Ausgang' }[a] || a), stk = v => n(v, v % 1 ? 3 : 0);
const uBetrag = u => { const z = UI[u.a]?.[1] || 0; return u.b ? html`<b class="${z > 0 ? 'gut' : ''}">${z > 0 ? '+' : z < 0 ? '−' : ''}${eur(Math.abs(u.b), 2)}</b>` : '–' };
const uZeile = (u, nr, ohne) => zeile(`#folio/t/${nr}`, UI[u.a]?.[0] || 'blatt', uName(u.a), `${ohne ? '' : D.folio.produkte[u.p].name + ' · '}${dat(u.d)}`, uBetrag(u), u.s ? `${stk(u.s)} Stück` : '');
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const uListe = (l, ohne) => { const je = new Map(); l.forEach(x => { const k = x[0].d.slice(0, 7); je.has(k) ? je.get(k).push(x) : je.set(k, [x]) }); return [...je].map(([k, z]) => html`<h3>${MONATE[+k.slice(5) - 1]} ${k.slice(0, 4)}</h3><div class="feld zlf">${z.map(([u, i]) => uZeile(u, i, ohne))}</div>`) };
const gw = v => eur(v), g2 = v => eur(v, 2), ga = v => n(v), pa = v => pct(v, 0);
const UF = { p: '', a: '' };
const folio = {
  start() {
    const f = D.folio; if (!f) return html`<p class="leise">Noch keine aktuellen Daten.</p>`;
    const p = f.produkte.map((x, i) => ({ ...x, i })), da = p.filter(x => x.wertjetzt > 0).sort((a, b) => b.wertjetzt - a.wertjetzt), s = da.reduce((a, x) => a + x.wertjetzt, 0), g = p.reduce((a, x) => a + x.gewinnjetzt, 0), g0 = f.gesamt, entw = p.filter(x => x.entw);
    FELD.gesamt = { tage: f.tage, H: 230, modi: [{ k: 'wert', l: 'Wert', fmt: gw, achse: ga, neutral: 1, reihen: [{ name: 'Wert', farbe: FARBEN[0], werte: g0.wert, flaeche: 1 }, { name: 'Eingezahlt', farbe: '#a2a1ab', werte: g0.ein, strich: 1 }] }, { k: 'gewinn', l: 'Gewinn', fmt: gw, achse: ga, null0: 1, ton: 1, reihen: [{ name: 'Gewinn', farbe: FARBEN[0], werte: g0.gewinn }] }, { k: 'entw', l: 'Entwicklung', fmt: pct, achse: pa, relativ: 1, null0: 1, hinweis: 'Ein- und Auszahlungen verändern diese Kurve nicht.', reihen: [{ name: 'Portfolio', farbe: FARBEN[0], werte: g0.entw }] }, ...(entw.length > 1 ? [{ k: 'vergl', l: 'Vergleich', fmt: pct, achse: pa, relativ: 1, null0: 1, reihen: entw.map(x => ({ name: x.name, farbe: FARBEN[x.i % 8], werte: x.entw })) }] : [])] };
    nach(() => $$('[data-pf]').forEach(e => { const x = p[+e.dataset.pf]; e.innerHTML = funken(x.entw || x.wert, FARBEN[x.i % 8], 100, 34) }));
    return html`<div class="kacheln">${kachel('Gesamtwert', eur(s), `${da.length} Positionen`)}${kachel('Gewinn', plus(g, gw), f.rendite == null ? '' : `${pct(f.rendite)} pro Jahr`, ton(g))}</div><div class="feld" data-kv="gesamt"></div>
      <h2>Produkte</h2><div class="anteile">${da.map(x => html`<a href="#folio/p/${x.i}" aria-label="${x.name}, ${pct(x.wertjetzt / s, 0)}" data-farbe="${FARBEN[x.i % 8]}" data-wachs="${x.wertjetzt}"></a>`)}</div>
      ${da.map(x => html`<a class="prod" href="#folio/p/${x.i}"><i data-farbe="${FARBEN[x.i % 8]}"></i><div><b>${x.name}</b><small>${x.klasse} · ${pct(x.wertjetzt / s, 0)}</small></div><div class="fu" data-pf="${x.i}"></div><div class="rechts num"><b>${eur(x.wertjetzt)}</b><small class="${ton(x.gewinnjetzt)}">${plus(x.gewinnjetzt, gw)}</small></div>${ic('rechts')}</a>`)}
      ${p.some(x => !(x.wertjetzt > 0)) ? html`<h2>Verkauft</h2><div class="feld zlf">${p.filter(x => !(x.wertjetzt > 0)).map(x => zeile(`#folio/p/${x.i}`, 'folio', x.name, x.klasse, html`<b class="${ton(x.gewinnjetzt)}">${plus(x.gewinnjetzt, gw)}</b>`))}</div>` : ''}
      <div class="reihe"><h2>Transaktionen</h2><a class="knopf kl" href="#folio/alle">Alle ${n(f.umsaetze.length)}</a></div><div class="feld zlf">${f.umsaetze.slice(0, 5).map((u, i) => uZeile(u, i))}</div>`;
  },
  p(nr) {
    const f = D.folio, x = f?.produkte[+nr]; if (!x) return null; const c = FARBEN[nr % 8], u = f.umsaetze.map((u, i) => [u, i]).filter(([u]) => u.p === +nr), schnitt = x.stueck > 0 && x.einstand ? x.einstand / x.stueck : null, sum = a => u.filter(([u]) => u.a === a).reduce((s, [u]) => s + u.b, 0);
    const naechster = d => { let b = -1; f.tage.forEach((t, i) => { if (t >= d && b < 0) b = i }); return b };
    FELD.produkt = { tage: f.tage, H: 230, modi: !x.kurse ? [{ k: 'wert', l: 'Kontostand', fmt: gw, achse: ga, neutral: 1, reihen: [{ name: 'Kontostand', farbe: c, werte: x.wert }] }] : [{ k: 'kurs', l: 'Kurs', fmt: g2, achse: v => n(v, v < 20 ? 1 : 0), reihen: [{ name: 'Kurs', farbe: c, werte: x.kurse }], marken: u.filter(([u]) => ['Kauf', 'Verkauf'].includes(u.a)).map(([u]) => ({ i: naechster(u.d), art: u.a, text: `${u.a} ${stk(u.s)} Stück` })).filter(m => m.i >= 0), hinweis: 'Kreise zeigen deine Käufe (+) und Verkäufe (–).' }, { k: 'wert', l: 'Wert', fmt: gw, achse: ga, neutral: 1, reihen: [{ name: 'Wert', farbe: c, werte: x.wert, flaeche: 1 }, { name: 'Eingesetzt', farbe: '#a2a1ab', werte: x.ein, strich: 1 }] }, { k: 'gewinn', l: 'Gewinn', fmt: gw, achse: ga, null0: 1, ton: 1, reihen: [{ name: 'Gewinn', farbe: c, werte: x.gewinn }] }, { k: 'entw', l: 'Entwicklung', fmt: pct, achse: pa, relativ: 1, null0: 1, reihen: [{ name: 'Entwicklung', farbe: c, werte: x.entw }] }] };
    return [x.name, html`<div class="kacheln">${kachel(x.kurse ? 'Wert' : 'Kontostand', eur(x.wertjetzt), x.stueck ? `${stk(x.stueck)} Stück` : x.klasse)}${kachel('Gewinn', plus(x.gewinnjetzt, gw), x.rendite == null ? 'seit Beginn' : `${pct(x.rendite)} pro Jahr`, ton(x.gewinnjetzt))}${x.kurs && kachel('Kurs', eur(x.kurs, 2), dat(x.kursdatum))}${schnitt && kachel('Kaufkurs im Schnitt', eur(schnitt, 2), x.kurs ? `heute ${plus(x.kurs / schnitt - 1, pct)}` : '')}</div><div class="feld" data-kv="produkt"></div>
      <h2>Auf einen Blick</h2><div class="feld">${liste([['Anlageklasse', x.klasse], ['Anbieter', x.anbieter], ['Laufende Kosten (TER)', x.ter != null && n(x.ter, 2) + ' %'], ['Zielanteil', x.zielquote && n(x.zielquote) + ' %'], ['Gekauft gesamt', sum('Kauf') ? eur(sum('Kauf')) : null], ['Verkauft gesamt', sum('Verkauf') ? eur(sum('Verkauf')) : null], ['Eingezahlt', sum('Einzahlung') ? eur(sum('Einzahlung')) : null], ['Ausgezahlt', sum('Auszahlung') ? eur(sum('Auszahlung')) : null], ['Zinsen', sum('Zins') ? eur(sum('Zins'), 2) : null]])}</div><h2>Transaktionen</h2>${u.length ? uListe(u, 1) : html`<p class="leise">Keine.</p>`}`];
  },
  alle() {
    const f = D.folio; if (!f) return null; const l = f.umsaetze.map((u, i) => [u, i]).filter(([u]) => (UF.p === '' || u.p === +UF.p) && (!UF.a || u.a === UF.a)), w = (k, o, a) => html`<select data-uf="${k}" aria-label="${a}">${o.map(([v, t]) => html`<option value="${v}" ${String(UF[k]) === String(v) ? new Roh('selected') : ''}>${t}</option>`)}</select>`;
    nach(() => $$('[data-uf]').forEach(s => s.onchange = () => { UF[s.dataset.uf] = s.value; zeig(1) }));
    return ['Transaktionen', html`<div class="filter">${w('p', [['', 'Alle Produkte'], ...f.produkte.map((x, i) => [i, x.name])], 'Produkt')}${w('a', [['', 'Alle Arten'], ...[...new Set(f.umsaetze.map(u => u.a))].map(a => [a, uName(a)])], 'Art')}</div><p class="leise klein">${n(l.length)} Transaktionen, neueste zuerst.</p>${uListe(l)}`];
  },
  t(nr) {
    const u = D.folio?.umsaetze[+nr]; if (!u) return null; const x = D.folio.produkte[u.p], h = u.a === 'Kauf' && u.s && x.kurs ? u.s * x.kurs : null;
    return [uName(u.a), html`<div class="feld gk"><i class="zi">${ic(UI[u.a]?.[0] || 'blatt')}</i><div><p class="gross num">${uBetrag(u)}</p><p class="leise">${dat(u.d)}${u.t ? `, ${u.t} Uhr` : ''}</p></div></div>${h != null ? html`<div class="kacheln">${kachel('Heute wert', eur(h), `Kurs vom ${dat(x.kursdatum)}`)}${kachel('Seit dem Kauf', plus(h / u.b - 1, pct), plus(h - u.b, gw), ton(h - u.b))}</div>` : ''}
      <div class="feld">${liste([['Produkt', x.name], ['Stückzahl', u.s && stk(u.s)], ['Kurs', u.s && eur(u.k || u.b / u.s, 4)], ['Betrag', eur(Math.abs(u.b || 0), 2)], ['Gebühr', u.g != null && eur(u.g, 2)], ['Steuer', u.st != null && eur(u.st, 2)]])}</div><a class="knopf" href="#folio/p/${u.p}">${ic('folio')}Zum Produkt</a>`];
  },
};

// ---------- Termine, Aufgaben und Zinsen ----------
const aIcon = a => /freistell/i.test(a.titel) ? 'schild' : /bescheinigung|ablegen|beleg/i.test(a.titel) ? 'ordner' : a.bereich === 'Steuern' ? 'blatt' : a.bereich === 'Immobilien' ? 'haus' : a.bereich === 'Portfolio' ? 'folio' : 'kalender';
const frist = d => { if (!d) return ['ohne Termin', '']; const t = Math.round((Date.parse(d + 'T12:00') - Date.now()) / 864e5); return t < 0 ? [`seit ${n(-t)} Tagen fällig`, 'schlecht'] : t === 0 ? ['heute', 'warn'] : t < 60 ? [`in ${n(t)} ${t === 1 ? 'Tag' : 'Tagen'}`, t < 15 ? 'warn' : ''] : [`in ${n(t / 30.4)} Monaten`, ''] };
const quellen = t => String(t).split(/(https:\/\/[^\s)]+)/).map((s, i) => i % 2 ? html`<a href="${s}" target="_blank" rel="noopener noreferrer">${s.replace(/^https:\/\/(www\.)?/, '').split('/')[0]}</a>` : s);
const zinsFeld = H => { // alle Reihen auf eine gemeinsame Zeitachse
  const z = D.zinsverlauf || [], tage = [...new Set(z.flatMap(r => r.tage))].sort(), voll = r => tage.map(t => { const i = r.tage.indexOf(t); return i < 0 ? null : r.werte[i] });
  return { tage, H, modi: z.map((r, i) => ({ k: 'z' + i, l: r.name.split(',')[0], fmt: v => n(v, 2) + ' %', achse: v => n(v, 1) + ' %', neutral: 1, reihen: [{ name: r.name, farbe: FARBEN[0], werte: voll(r) }], hinweis: ['Angebote der Banken bei 80 % Beleihung. Der Verlauf wächst mit jeder Abfrage.', 'Tatsächlich abgeschlossene Baukredite laut Bundesbank, ein Wert je Monat.', 'Gibt die Richtung der Bauzinsen vor.'][i] })) };
};
const bauzins = () => D.zinsen.map(z => ({ ...z, j: +(z.reihe.match(/(\d+) Jahre/) || [])[1], b: +(z.reihe.match(/\((\d+) %/) || [])[1] || null }));
const termine = {
  start() {
    const A = D.aufgaben.map((a, i) => [a, i]), T = A.filter(([a]) => a.faellig), O = A.filter(([a]) => !a.faellig), z = bauzins().filter(z => z.b === 80).sort((a, b) => a.j - b.j), f = (l, leer) => l.length ? html`<div class="feld zlf">${l.map(([a, i]) => { const [t, k] = frist(a.faellig); return zeile(`#termine/a/${i}`, aIcon(a), a.titel, a.faellig ? `${a.bereich} · ${dat(a.faellig)}` : a.bereich, a.faellig ? html`<span class="klein ${k}">${t}</span>` : '') })}</div>` : html`<p class="leise">${leer}</p>`;
    if (D.zinsverlauf?.length) FELD.zins = zinsFeld(200);
    return html`<h2>Termine</h2>${f(T, 'Keine Termine.')}<h2>Offene Aufgaben</h2>${f(O, 'Keine weiteren Aufgaben.')}<div class="reihe"><h2>Bauzinsen</h2><a class="knopf kl" href="#termine/z">Alle Zinsen</a></div>${z.length ? html`<div class="zinsen">${z.map(z => html`<a href="#termine/z"><small>${z.j} Jahre</small><b class="num">${n(z.wert, 2)} %</b></a>`)}</div>` : ''}${FELD.zins && html`<div class="feld" data-kv="zins"></div>`}`;
  },
  a(nr) {
    const a = D.aufgaben[+nr]; if (!a) return null; const [t, k] = frist(a.faellig);
    return [a.bereich, html`<div class="feld gk"><i class="zi">${ic(aIcon(a))}</i><div><b class="mittel">${a.titel}</b><p class="${k || 'leise'}">${a.faellig ? `${dat(a.faellig)}, ${t}` : 'Ohne festen Termin'}</p></div></div>${a.notiz ? html`<h2>Was zu tun ist</h2><div class="feld text">${String(a.notiz).split(/\n+/).map(s => html`<p>${quellen(s)}</p>`)}</div>` : html`<p class="leise">Noch keine Beschreibung. Du kannst sie am PC ergänzen.</p>`}<p class="leise klein">Als erledigt markierst du Aufgaben am PC.</p>`];
  },
  z() {
    const z = bauzins(), je = [...new Set(z.filter(x => x.b).map(x => x.b))].sort((a, b) => a - b); if (D.zinsverlauf?.length) FELD.zinsg = zinsFeld(260);
    return ['Bauzinsen', html`${FELD.zinsg && html`<div class="feld" data-kv="zinsg"></div>`}${je.map(b => html`<h2>${b} % Beleihung</h2><div class="feld">${liste(z.filter(x => x.b === b).sort((x, y) => x.j - y.j).map(x => [`${x.j} Jahre fest`, html`<b>${n(x.wert, 2)} %</b>`]))}</div>`)}<p class="leise klein">Stand ${dat(z.map(x => x.datum).sort().at(-1))}. Beleihung heißt: Kredit im Verhältnis zum Kaufpreis.</p>`];
  },
};

// ---------- Rahmen ----------
const SEITEN = { immo: ['Immobilien', 'haus', immo], folio: ['Portfolio', 'folio', folio], termine: ['Termine', 'kalender', termine] };
const WAHL = {}, ORT = new Map(); let danach = [], letzte = '';
const nach = f => danach.push(f), geh = h => location.hash = h;
function zeig(bleib) {
  if (!D) return;
  const [r0, art, ...rest] = location.hash.slice(1).split('/'), r = SEITEN[r0] ? r0 : 'immo', S = SEITEN[r][2], hier = location.hash || '#immo';
  if (!bleib && letzte && letzte !== hier) ORT.set(letzte, scrollY);
  danach = []; Object.keys(FELD).forEach(k => delete FELD[k]);
  const fn = art && Object.hasOwn(S, art) && art !== 'start' ? S[art] : null, d = fn && (D.markt || r !== 'immo') ? fn(rest.join('/')) : null; if (art && !d) return history.replaceState(null, '', '#' + r), zeig();
  setze(M, d ? html`<div class="kopf unter"><button data-zur aria-label="Zurück">${ic('zurueck')}</button><h1>${d[0]}</h1></div>${d[1]}` : html`<div class="kopf"><h1>${SEITEN[r][0]}</h1><p class="leise klein">Stand ${dat(D.stand)}, ${D.stand.slice(11, 16)} Uhr</p></div><div class="knoepfe"><button data-ak>${ic('neu')}Aktualisieren</button><button data-ab>${ic('aus')}Abmelden</button></div>${D.hinweis && html`<p class="hinweis">${D.hinweis}</p>`}${S.start()}`);
  // Farben und Breiten per Skript, weil die Seite keine eingebetteten Stile erlaubt
  $$('[data-farbe]').forEach(e => e.style.background = e.dataset.farbe); $$('[data-breite]').forEach(e => e.style.width = Math.max(2, e.dataset.breite) + '%'); $$('[data-wachs]').forEach(e => e.style.flexGrow = e.dataset.wachs);
  $$('[data-kv]').forEach(e => kurvenfeld(e, { ...FELD[e.dataset.kv], wahl: WAHL[e.dataset.kv + hier] ??= {} }));
  danach.forEach(f => f());
  const z = $('[data-zur]'); if (z) z.onclick = () => history.state?.tief ? history.back() : geh('#' + r);
  const ak = $('[data-ak]'); if (ak) { ak.onclick = () => aktualisieren(ak); $('[data-ab]').onclick = () => anmelden('Du bist abgemeldet.') }
  setze(N, html`${Object.entries(SEITEN).map(([k, [l, i]]) => html`<a href="#${k}" class="${k === r ? 'an' : ''}" ${k === r ? new Roh('aria-current="page"') : ''}>${ic(i)}${l}</a>`)}`); N.hidden = false;
  if (!bleib) scrollTo(0, d ? ORT.get(hier) && zurueck ? ORT.get(hier) : 0 : zurueck ? ORT.get(hier) || 0 : 0); zurueck = false; letzte = hier;
}
let zurueck = false;
addEventListener('popstate', () => { zurueck = !!history.state?.da });
addEventListener('hashchange', () => { if (!D) return; if (!history.state?.da) history.replaceState({ da: 1, tief: 1 }, ''); zeig() });
// Zum Schutz der Daten: nach zwei Minuten im Hintergrund oder fünf Minuten ohne Berührung abmelden
const VORBEI = 'Du wurdest zum Schutz deiner Daten automatisch abgemeldet.';
let ruhe = Date.now(); addEventListener('pointerdown', () => ruhe = Date.now()); addEventListener('scroll', () => ruhe = Date.now(), { passive: true });
setInterval(() => { if (D && Date.now() - ruhe > 300000) anmelden(VORBEI) }, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) weg = Date.now(); else if (D && Date.now() - weg > 120000) anmelden(VORBEI) });
if (!LOKAL && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
anmelden();
