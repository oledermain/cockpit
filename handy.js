// Handy-Ansicht: lädt den verschlüsselten Stand, entschlüsselt ihn auf dem Gerät und zeigt ihn an. Nur lesen.
// Gespeichert werden auf dem Handy nur Quelle, Lesezugang und der verschlüsselte Stand. Passwort, Schlüssel und Klartext bleiben im Arbeitsspeicher.
import { kurvenfeld, funken } from './kurve.js';
import { stadt, thema, themaBild, wolke, saeulen, einordnung, capSpannen, capSkala } from './bild.js';
import { karte } from './landkarte.js';
import { MIETE, TEILWERTE, capHinweise, PRUEFTITEL, verkaufHerkunft, CAPSTUFE, capKurz, capSatz, nullSatz, capAehnlich, capWerte, capGrundlage, capSegmente, capOrte, rf, kurzWerte, einheitText, zeitpunkt, seitJahr, gruppenChart, reihenChart, einh, mText, makroGruppen, makroChart, ortsKennzahlen, neuZaehlung, stadtGebiete, umfeld, stichtage, einwohnerVergleich, newsFolge, newsVerlauf, newsReihe } from './reihen.js';
import { ARTEN, STAND, FRAGEN, vorwahl, entwurf } from './anfrage.js';
import { methFuer, METHODE, FORMELN, SCALABLE, formelWert, formelZahlen, methodikHtml, rechZeilen, kaufZeilen, verkaufZeilen, kernZeilen, annahme, sensHtml, matrixHtml, profilHtml, empfHtml, EMPF, punkteBild, punktTreffer, methodenZahlen, jahreBild, abschlagRgb, abschlagFarbe, CFSTUFE, cfStufe, mietFarbe, mietSchild, mietHtml, treiberHtml, mietWegHtml, faktorHtml, mietMethodikHtml, belegeHtml, projekteHtml, groessenHtml, verlaufChart, URTEILF } from './methodik.js';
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
  start: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z', karte: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', brief: 'M3 6h18v12H3zM3 7l9 7 9-7', check: 'M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M13 6h7M13 13h7M13 20h7', news: 'M4 5h13v14H6a2 2 0 01-2-2zM17 9h3v8a2 2 0 01-2 2M7 9h7M7 13h7M7 16h4', x: 'M6 6l12 12M18 6L6 18', kopie: 'M9 9h11v11H9zM5 15H4V4h11v1',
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
const auspacken = d => { if (d.texte) for (const o of Object.values(d.wissen || {})) for (const m of o.makro || []) for (const k of ['quelle', 'url', 'hinweis']) if (typeof m[k] === 'number') m[k] = d.texte[m[k]]; if (d.markt?.teile) { const s = d.markt.felder.indexOf('mm'); for (const z of d.markt.inserate) if (z[s]?.t) { for (const [k, j] of Object.entries(z[s].t)) z[s][k] = d.markt.teile[j]; delete z[s].t } } return d };
async function oeffne(k, p) { try { const b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(p.iv) }, k.k, bytes(p.daten))); return auspacken(JSON.parse(b[0] === 31 && b[1] === 139 ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b))) } catch { throw Error('Das Passwort stimmt nicht.') } }
function meldung(text) { $('#toast')?.remove(); const e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); e.textContent = text; document.body.append(e); setTimeout(() => e.remove(), 3200) }

// ---------- Einrichten und Anmelden ----------
function einrichten(text) {
  N.hidden = true; D = K = null; M.className = '';
  setze(M, html`<div class="kopf"><h1>Einrichten</h1></div><p class="leise">Einmalig. Beides steht in der Anleitung und bleibt nur auf diesem Handy.</p>${text && html`<p class="schlecht">${text}</p>`}<form><label>Datenablage, Kontoname/Name<input name="repo" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="kontoname/daten" required></label><label>Lesezugang, beginnt mit github_pat_<input name="token" type="password" autocomplete="off" required></label><button class="haupt">Weiter</button></form>`);
  // Eine kopierte Einrichtung enthält Name und Zugang in einer Zeile
  $('[name=repo]').oninput = e => { const m = /^\s*([\w.-]+\/[\w.-]+)\s+(github_pat_\w+)\s*$/.exec(e.target.value); if (m) { e.target.value = m[1]; $('[name=token]').value = m[2]; meldung('Einrichtung übernommen') } };
  $('form').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), repo = f.get('repo').trim(), token = f.get('token').trim();
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/^github_pat_\w+$/.test(token)) return einrichten('Bitte prüfe beide Angaben.');
    localStorage.quelle = JSON.stringify({ repo, token }); anmelden();
  };
}
let wunsch = location.hash === '#top'; // nach dem Tippen auf eine Mitteilung gleich zu den Top-Objekten
const zuTop = () => { wunsch = false; if (inserate().some(i => i.top)) zuListe({ nah: 'top' }) };
navigator.serviceWorker?.addEventListener('message', async e => { if (e.data !== 'top') return; wunsch = true; const b = document.createElement('button'); if (D) { await aktualisieren(b); if (D && wunsch) zuTop() } });
function anmelden(text, art = 'leise') {
  D = K = null; N.hidden = true; zuAlles(); $('#toast')?.remove(); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (!LOKAL && !localStorage.quelle) return einrichten();
  M.className = 'sperre';
  setze(M, html`<img class="logo" src="logo-192.png" alt=""><h1>Investment</h1>${text && html`<p class="${art}" role="alert">${text}</p>`}<form><label>Passwort<input name="p" type="password" autocomplete="current-password" required></label><button class="haupt">Anmelden</button></form>${LOKAL ? '' : html`<button data-neu>Zugang neu einrichten</button>`}`);
  $('form').onsubmit = async e => {
    e.preventDefault(); const w = e.target.p.value, b = $('button', e.target); b.disabled = true; b.textContent = 'Wird geöffnet …';
    try {
      let da = null, hinweis; // der zuletzt geladene Stand steht sofort da, der neue folgt im Hintergrund
      if (!LOKAL && localStorage.paket && !wunsch) try { const p = JSON.parse(localStorage.paket), k = await schluessel(w, p); da = { k, d: await oeffne(k, p), alt: 1 } } catch { }
      if (!da) { const r = await hole(), p = JSON.parse(r.t), k = await schluessel(w, p); hinweis = r.hinweis; da = { k, d: await oeffne(k, p) } }
      const k = da.k; D = { ...da.d, hinweis }; MIETE.stadt = D.mietmarkt?.stadt || {}; K = k; M.className = ''; ruhe = Date.now(); vor = []; zeig(); if (wunsch) zuTop(); if (da.alt) aktualisieren(null) } catch (x) { anmelden(x.message, 'schlecht') }
  };
  const z = $('[data-neu]'); if (z) z.onclick = () => { localStorage.clear(); einrichten() };
}
async function aktualisieren(knopf) {
  if (knopf) { knopf.disabled = true; knopf.classList.add('dreht') } const alt = D.stand;
  try {
    const { t, hinweis } = await hole(), p = JSON.parse(t); if (!K) return;
    if (p.salz !== K.salz) return anmelden('Das Passwort wurde am PC geändert. Bitte melde dich neu an.');
    const neu = await oeffne(K, p); if (!K) return; if (!knopf && neu.stand === alt && !hinweis) return; const auf = /^#immo\/i\/(\d+)/.exec(location.hash), id = auf && inserate()[auf[1]]?.id; D = { ...neu, hinweis }; MIETE.stadt = D.mietmarkt?.stadt || {};
    if (id != null) { const j = inserate().findIndex(i => i.id === id); history.replaceState(null, '', j < 0 ? '#immo' : location.hash.replace(/\d+/, j)) } // die Reihenfolge kann sich geändert haben, das offene Inserat bleibt
    zeig(knopf ? 0 : 1); meldung(hinweis || (D.stand === alt ? 'Schon auf dem neuesten Stand' : `Neuer Stand von ${D.stand.slice(11, 16)} Uhr`));
  } catch (x) { meldung(x.message); if (knopf) { knopf.disabled = false; knopf.classList.remove('dreht') } }
}

// ---------- Bausteine ----------
const GUTF = '#2fd08a', FARBEN = ['#9a55ff', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#338ced', '#eb6263'];
const kachel = (l, v, t, k = '', z, zahlen) => !z && methFuer(l) ? html`<button class="kachel" data-i="${methFuer(l)}" data-z="${zahlen ? JSON.stringify(zahlen) : ''}"><span>${l}${ibz}</span><b class="num ${k}">${v}</b>${t && html`<small>${t}</small>`}</button>` : z ? html`<a class="kachel" data-d href="${z}"><span>${l}</span><b class="num ${k}">${v}</b>${t && html`<small>${t}</small>`}</a>` : html`<div class="kachel"><span>${l}</span><b class="num ${k}">${v}</b>${t && html`<small>${t}</small>`}</div>`;
const liste = z => html`<dl>${z.filter(x => x && x[1] != null && x[1] !== false).map(([a, b]) => html`<dt>${a}</dt><dd>${b}</dd>`)}</dl>`;
const zeile = (z, i, a, b, c, d) => html`<a class="zl" href="${z}"><i class="zi">${ic(i)}</i><span><b>${a}</b><small>${b}</small></span><span class="rechts num">${c}${d && html`<small>${d}</small>`}</span>${ic('rechts')}</a>`;
const modul = (z, i, l, t) => html`<a class="modul" data-d href="${z}">${ic(i)}<b>${l}</b><small>${t}</small></a>`;
const aus = (k, o, w, l) => html`<select data-f="${k}" aria-label="${l}">${o.map(([v, t]) => html`<option value="${v}" ${String(w) === String(v) ? new Roh('selected') : ''}>${t}</option>`)}</select>`;
const chips = (k, o, w) => html`<div class="chips">${o.map(([v, t]) => html`<button data-chip="${k}" data-v="${v}" class="${v === w ? 'an' : ''}" aria-pressed="${v === w}">${t}</button>`)}</div>`;
const chipsAn = f => $$('[data-chip]').forEach(b => b.onclick = () => { f(b.dataset.chip, b.dataset.v); zeig(1) });
const FELD = {}; // Charts der sichtbaren Seite, je Name eine Funktion
const NAH = { ziel: ['Ziel erreicht', '#53c556'], nah: ['bis 15 % Abschlag', '#b98cff'], mittel: ['15 bis 30 %', '#fbb315'], fern: ['über 30 %', '#8b8a94'], sonder: ['Sonderfall', '#338ced'], offen: ['Angaben fehlen', '#55555e'], ungeprueft: ['noch nicht geprüft', '#4a4a55'] };
const ungeprueft = i => i.gelesen !== 1;
const nah = i => ungeprueft(i) ? 'ungeprueft' : i.sonder ? 'sonder' : i.cf == null ? 'offen' : i.abstand == null || i.abstand > 30 ? 'fern' : i.abstand <= 0 ? 'ziel' : i.abstand <= 15 ? 'nah' : 'mittel';
const nahFarbe = i => nah(i) === 'ziel' && i.info?.[2] ? '#fbb315' : NAH[nah(i)][1];
const nahText = i => i.ohne ? 'Keine Kennzahlen' : ungeprueft(i) ? 'noch nicht geprüft' : i.sonder ? 'Sonderfall' : i.cf == null ? 'Angaben fehlen' : i.abstand == null ? 'über 80 % Abschlag nötig' : i.abstand <= 0 ? i.info?.[2] ? 'Ziel nur mit der heutigen hohen Miete erreicht' : 'Cashflow-Ziel erreicht' : `${n(i.abstand)} % Abschlag nötig`;
let IN = [], fuer = null;
const inserate = () => { if (fuer !== D) { fuer = D; const m = D.markt; IN = m ? m.inserate.map((z, nr) => Object.assign(Object.fromEntries(m.felder.map((f, j) => [f, z[j]])), { nr })) : [] } return IN };
const wo = i => i.stadtteil && i.stadtteil !== i.ort ? `${i.ort}, ${i.stadtteil}` : i.ort;
const mitte = l => { const s = l.filter(x => x != null && isFinite(x)).sort((a, b) => a - b), m = s.length >> 1; return s.length ? s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 : null };
const note = (v, gr = '') => html`<span class="note ${gr}" data-ring="${v ?? 0}" aria-label="${v == null ? 'Ohne Note' : `Note ${v} von 100`}"><b class="num">${v ?? '–'}</b></span>`;
const extern = (u, t, k = 'knopf') => link(u) && html`<a class="${k}" href="${u}" target="_blank" rel="noopener noreferrer">${ic('link')}${t}</a>`;
const drei = i => i.ohne ? html`<p class="leise klein">${i.ohne}</p>` : html`<div class="kz3 ${ungeprueft(i) ? 'matt' : ''}"><div><small>Cap Rate</small><b class="num">${pct(i.cap)}</b></div>${(([a, b, t]) => html`<div><small>Pre-Tax${t}</small><b class="num ${ton(a)}">${eur(a)}</b></div><div><small>Post-Tax${t}</small><b class="num ${ton(b)}">${eur(b)}</b></div>`)(i.cf10 != null ? [i.cf10_vor, i.cf10, ', Ø 10 J.'] : [i.cf_vor, i.cf, ', Jahr 1'])}</div>`;
const CFFARBE = { beide: '#53c556', nach: '#b98cff', vor: '#338ced' };
// Merkmale als kleine Schilder: [Farbe, Text, Erklärung]
const merkZeile = l => html`<div class="merk">${l.filter(Boolean).map(([c, t, h]) => html`<span>${c && html`<i data-farbe="${c}"></i>`}${t}${h ? ib(h, t) : ''}</span>`)}</div>`;
const INDTEXT = i => i.ohne ? 'Das Exposé ist noch nicht gelesen. Deshalb gibt es keine Note.' : `Das Exposé ist noch nicht gelesen. Deshalb gibt es keine Note. ${i.bc?.grund ? `${i.bc.grund}. Angezeigt wird der Wert, der nach dieser Erfahrung zu erwarten ist.` : 'Alle Zahlen sind grob gerechnet, fehlende Angaben sind geschätzt.'} Erbpacht, hohes Hausgeld oder andere Kosten können sie stark ändern.`;
const spanne = (i, k, f) => i.bc?.[k]?.[0] != null && i.bc[k][1] != null ? `${f(i.bc[k][0]).replace(/ [€%]$/, '')} bis ${f(i.bc[k][1])}` : '';
const merkmale = (i, kurz) => { const cf = !ungeprueft(i) && !i.sonder && cfStufe(i.cf10_vor, i.cf10); return merkZeile([i.ohne ? [NAH.sonder[1], 'Keine Kennzahlen'] : i.empf && kurz ? [EMPF[i.empf[0]], i.empf[0]] : cf ? [CFFARBE[cf], CFSTUFE[cf]] : ungeprueft(i) ? null : [nahFarbe(i), nahText(i)], i.ohne || ungeprueft(i) && !kurz ? null : ungeprueft(i) && [NAH.ungeprueft[1], i.abstand > 0 ? `indikativ, ${n(i.abstand)} % Abschlag` : 'indikativ'], capKurz(i.capm) && [CAPSTUFE[i.capm[6]][1], `Cap Rate ${{ gut: 'über', mitte: 'wie', schwach: 'unter' }[i.capm[6]]} Ort`, !kurz && capSatz(i.capm, i.cap, i.erb)],
  i.mindest && ['#fbb315', 'Mindestpreis im Bieterverfahren', !kurz && 'Der Preis im Inserat ist nur der Start. Der echte Kaufpreis steht erst am Ende fest und liegt meist höher. Alle Zahlen gelten für den Mindestpreis, deshalb zählt das Objekt nicht als Cashflow-positiv.'], !kurz && i.dauer && ['#fbb315', `Miete ${eur(i.dauer[0])} statt ${eur(i.dauer[1])}`, `${i.dauer[2]}. Mit der heutigen Miete wären es ${pct(i.dauer[3])} Cap Rate und ${eur(i.dauer[4])} / ${eur(i.dauer[5])} Cashflow im Monat im Schnitt von 10 Jahren, Pre-Tax / Post-Tax.`],
  i.erb && ['#fbb315', `Erbbaurecht${i.erb[1] ? ` bis ${i.erb[1]}` : ''}`, !kurz && `${i.erb[0] ? `Der Erbbauzins von ${eur(i.erb[0])} im Monat ist in den Kosten schon enthalten. ` : 'Der Erbbauzins ist noch nicht bekannt, deshalb gibt es keine Note. '}${i.ltv ? `Gerechnet ist mit höchstens ${n(i.ltv)} % Beleihung, weil Banken bei Erbbaurecht meist nicht mehr geben. Dafür brauchst du ${eur(i.equity)} Equity${D.equity_max && i.equity > D.equity_max ? `, mehr als die eingestellte Obergrenze von ${eur(D.equity_max)}` : ''}.` : ''}`], i.mm?.abweichung_pct != null && [mietFarbe(i.mm.einstufung), mietSchild(i.mm), !kurz && `${i.mm.kurz}. Underrent heißt, die heutige Miete liegt unter dem Markt. Overrent heißt, sie liegt darüber und lässt sich nach einem Mieterwechsel kaum halten.`], !i.ohne && !i.miete && ['', 'Miete geschätzt']]) };
const objekt = i => html`<article class="ins"><a href="#immo/i/${i.nr}" data-om__="${i.nr}"><div class="oben">${note(i.rang)}<div><b>${wo(i)}</b><small>${n(i.flaeche)} m²${i.zimmer ? `, ${n(i.zimmer, i.zimmer % 1 ? 1 : 0)} Zimmer` : ''}</small></div><b class="num">${eur(i.preis)}</b></div>${drei(i)}${merkmale(i, 1)}${!i.ohne && i.text?.[2]?.[0] ? html`<p class="haken_">${i.text[2][0]}</p>` : ''}</a></article>`;

// ---------- Fächer, Blatt und Methodik ----------
const ibz = html`<em class="ib" aria-hidden="true">i</em>`; // nur Zeichen, das ganze Feld ist antippbar
const ib = (t, titel = '', zahlen) => html`<em class="ib" role="button" tabindex="0" aria-label="Erklärung" data-i="${t}" data-h="${titel}" data-z="${zahlen ? JSON.stringify(zahlen) : ''}">i</em>`;
const an = (k, nr) => k && html`<em class="ib" role="button" tabindex="0" aria-label="Annahme" data-an="${k}" data-nr="${nr}">i</em>`;
const methKachel = (k, l, v, t, c = '') => html`<button class="kachel" data-mk="${k}"><span>${l}${ibz}</span><b class="num ${c}">${v}</b>${t && html`<small>${t}</small>`}</button>`;
const klapp = (t, l, k = '') => html`<details class="feld klapp"><summary>${t}<b class="num">${n(l.length)}</b></summary><ul class="gruende ${k}">${l.map(x => html`<li>${x}</li>`)}</ul></details>`;
const leiste = (B, an, basis) => { nach(() => $$('[data-teil]').forEach(b => b.onclick = () => { history.replaceState(history.state, '', basis + (b.dataset.teil ? '/' + b.dataset.teil : '')); zeig() })); return html`<div class="chips reiter">${B.map(([k, l]) => html`<button data-teil="${k}" class="${k === an ? 'an' : ''}" aria-pressed="${k === an}">${l}</button>`)}</div>` };
let waechter = null;
const zuAlles = () => { $$('.ueber').forEach(e => e.remove()); const w = waechter; waechter = null; w?.destroy() };
function ueber(klasse, titel) { // Ebene über der Seite. Die Zurück-Taste des Handys schließt sie
  zuAlles(); const e = document.createElement('div'); e.className = 'ueber ' + klasse; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', titel); document.body.append(e);
  e.onclick = x => { if (x.target === e) zuAlles() }; if ('CloseWatcher' in window) try { waechter = new CloseWatcher(); waechter.onclose = () => { waechter = null; zuAlles() } } catch { }
  return e;
}
// Kurzes Urteil vorn, Satz und Quellen erst beim Antippen
const urteilKnopf = m => !m?.plausibel ? '' : html`<div class="chips um"><button data-ur><i class="punkt" data-farbe="${URTEILF[m.plausibel] || '#a2a1ab'}"></i>Marktmiete ${m.plausibel}</button>${m.miete_urteil ? html`<button data-ur><i class="punkt" data-farbe="${URTEILF[m.miete_urteil] || '#a2a1ab'}"></i>Heutige Miete ${m.miete_urteil}</button>` : ''}</div>`;
function blattAuf(titel, inhalt) {
  const e = ueber('unten', titel); setze(e, html`<div class="blatt"><header><b>${titel}</b><button data-zu aria-label="Schließen">${ic('x')}</button></header><div class="binnen">${inhalt}</div></div>`); farben();
  $('[data-zu]', e).onclick = zuAlles; let y = null; const k = $('header', e); k.ontouchstart = x => y = x.touches[0].clientY; k.ontouchmove = x => { if (y != null && x.touches[0].clientY - y > 50) { y = null; zuAlles() } };
}
// Menü, das vom linken Rand nach rechts aufklappt. Eintrag: l Name, h Zusatz, i Symbol, fn oder url
function faecher(titel, eintraege, ev) {
  const z = eintraege.filter(Boolean), N_ = z.length, hoehe = innerHeight, ab = Math.min(68, (hoehe - 150) / N_), h = ab * (N_ - 1), m = Math.max(h / 2 + 96, Math.min(hoehe - h / 2 - 58, ev?.clientY || hoehe / 2)), e = ueber('faecher', titel);
  setze(e, html`<div class="nabe">${ic('x')}</div><b class="ftitel">${titel}</b>${z.map(x => html`<button>${html`<i>${ic(x.i)}</i>`}<span>${x.l}${x.h && html`<small>${x.h}</small>`}</span></button>`)}`);
  const nabe = $('.nabe', e); nabe.style.top = m + 'px'; nabe.onclick = zuAlles; $('.ftitel', e).style.top = m - h / 2 - 72 + 'px';
  $$('button', e).forEach((b, i) => { const t = N_ > 1 ? 2 * i / (N_ - 1) - 1 : 0; b.style.top = m + t * h / 2 + 'px'; b.style.left = 18 + 62 * Math.sqrt(1 - (t * .92) ** 2) + 'px'; b.style.animationDelay = i * 22 + 'ms'; b.onclick = () => { const x = z[i]; zuAlles(); x.url ? window.open(x.url, '_blank', 'noopener') : x.fn(ev) } });
}
const methodik = (k, zahlen = [], zusatz = '') => blattAuf(METHODE[k][0], new Roh(methodikHtml(k, zahlen, zusatz)));
const zahlenZu = (k, i) => ({ ziel: () => [['Inseratspreis', eur(i.preis)], ['Nötiger Abschlag', i.abstand == null ? 'über 80 %' : `${n(i.abstand)} %`], ['Preis für 0 € Cashflow', i.abstand == null ? '–' : eur(i.preis * (1 - Math.max(0, i.abstand) / 100))]], gebot: () => i.gebot?.[0] ? [['Höchstgebot', eur(i.gebot[0])], ['Nachlass', pct(i.gebot[1])], ['Cashflow Pre-Tax / Post-Tax', `${eur(i.gebot[3])} / ${eur(i.gebot[4])}`]] : [], note: () => i.teile ? [...Object.entries(i.teile).map(([a, b]) => [{ Wirtschaftlichkeit: 'Zahlen, 55 %', Lage: 'Lage, 35 %', Angaben: 'Angaben, 10 %' }[a] || a, b == null ? '–' : n(b)]), ['Note', i.rang ?? '–'], ...(i.info?.[1] ? [['Obergrenze', i.info[1]]] : [])] : [] }[k] || (() => methodenZahlen(k, i.rech)))();
const zeigMethode = (k, i) => methodik(k, i ? zahlenZu(k, i) : [], i && ungeprueft(i) ? 'Indikativ: Das Exposé ist noch nicht gelesen.' : '');
const aufKarte = (o, k) => { KF.w = 'alle'; KF.blick = [o.lat, o.lon, 2 ** k]; geh('#immo/karte') };
const objektMenue = (i, e) => faecher(wo(i), [{ l: 'Analyse', h: 'Kennzahlen und Fazit', i: 'steigt', fn: () => geh('#immo/i/' + i.nr) }, i.rech && { l: 'Rechnung', h: 'von der Miete bis zum Cashflow', i: 'rechnen', fn: () => geh(`#immo/i/${i.nr}/rechnung`) },
  !i.ohne && { l: 'Methodik', h: 'Formeln mit diesen Zahlen', i: 'blatt', fn: e => faecher('Methodik', ['cap', 'cf', 'coc', 'irr', 'ziel', 'gebot', 'note'].map(k => ({ l: METHODE[k][0], i: { note: 'stern', ziel: 'steigt', gebot: 'haus' }[k] || 'prozent', fn: () => zeigMethode(k, i) })), e) }, i.lat && { l: 'Karte', h: 'Lage und Nachbarschaft', i: 'karte', fn: () => aufKarte(i, 13.4) }, { l: 'Mietanalyse', h: i.mm?.kurz || `im Vergleich zu ${i.ort}`, i: 'ort', fn: () => geh(`#immo/i/${i.nr}/markt`) }, { l: 'Anfrage', h: 'Entwurf öffnen', i: 'brief', fn: () => geh('#immo/e/' + i.nr) }, link(i.url) && { l: 'Inserat', h: 'beim Portal', i: 'link', url: i.url }], e);
const ortMenue = (roh, e) => { const [ort, teil] = roh.split('|'), l = inserate().filter(i => i.ort === ort && (!teil || i.stadtteil === teil)), p = l.find(i => i.lat), z = zuOrt(roh); faecher(teil ? `${teil}, ${ort}` : ort, [{ l: 'Analyse', h: 'alles auf einen Blick', i: 'steigt', fn: () => geh(z) }, !teil && (wissen(ort)?.gebiete || []).length > 1 && { l: 'Stadtteile', h: 'Miete, Leerstand und Lage', i: 'ort', fn: () => geh(z + '/stadtteile') }, { l: 'Mietmarkt', h: 'Mieten und Nachfrage', i: 'folio', fn: () => geh(z + '/miete') }, l.length && { l: 'Objekte', h: `${n(l.length)} Inserate`, i: 'stern', fn: () => teil ? geh(z + '/inserate') : zuListe({ ort }) }, p && { l: 'Karte', h: 'Inserate an dieser Stelle', i: 'karte', fn: () => aufKarte(p, teil ? 13 : 11.6) }], e) };
// Ein Ort für alle Klicks auf Info-Zeichen, Kennzahlen, Inserate, Orte und Produkte
document.addEventListener('click', e => {
  if (!D) return; const t = s => e.target.closest?.(s), halt = () => { e.preventDefault(); e.stopPropagation() }; let x;
  if (x = t('[data-i]')) { halt(); const k = x.dataset.i, z = x.dataset.z ? JSON.parse(x.dataset.z) : []; return METHODE[k] ? methodik(k, z) : blattAuf(x.dataset.h || 'Erklärung', html`<div class="meth"><p>${k}</p></div>`) }
  if (x = t('[data-an]')) { halt(); const a = annahme(x.dataset.an, inserate()[+x.dataset.nr].rech, D.annahmen); return a && blattAuf(a[0], new Roh(a[1])) }
  if (x = t('[data-mk]')) { halt(); return zeigMethode(x.dataset.mk, x.dataset.nr ? inserate()[+x.dataset.nr] : null) }
  if (x = t('[data-rend]')) { halt(); return renditeBlatt(x.dataset.rend) }
  if (x = t('[data-om__]')) { halt(); return objektMenue(inserate()[+x.dataset.om__], e) }
  if (x = t('[data-pm]')) { halt(); return produktMenue(+x.dataset.pm, e) }
  if (x = t('main a[href^="#immo/o/"]:not([data-d])')) { halt(); return ortMenue(decodeURIComponent(x.getAttribute('href').slice(8)), e) }
}, true);
addEventListener('keydown', e => { if (e.key === 'Escape') zuAlles(); if (e.key === 'Enter' && e.target.matches?.('[data-i],em[data-an]')) e.target.click() });
const ringe = () => $$('[data-ring]').forEach(e => { const v = +e.dataset.ring; e.style.background = `conic-gradient(${v > 65 ? '#53c556' : v >= 45 ? '#9a55ff' : '#8b8a94'} ${v * 3.6}deg, #2a2a30 0)` });

// ---------- Einstieg ----------
const start = {
  start() {
    const m = D.markt, T = D.todos || [], f = D.folio, wert = f ? f.produkte.reduce((a, x) => a + Math.max(0, x.wertjetzt || 0), 0) : null, z = (D.bauzinsen || []).find(z => z.jahre === 10 && z.ltv === 80);
    return html`<div class="module">${modul('#immo', 'haus', 'Immobilien', m ? `${n(m.gesamt)} Inserate, ${n(m.je.ziel || 0)} am Ziel` : 'Inserate und Märkte')}${modul('#folio', 'folio', 'Portfolio', wert ? eur(wert) : 'Alle Anlagen')}${modul('#todos', 'check', 'To-dos', T.length ? `${n(T.length)} offen` : 'Alles erledigt')}${modul('#insights', 'steigt', 'Market Insights', z ? `Bauzins ${n(z.wert, 2)} %` : 'Charts und News')}</div>
      <div class="knoepfe"><button data-ak>${ic('neu')}Aktualisieren</button><button data-ab>${ic('aus')}Abmelden</button></div><a class="klein mittig" href="#start/mitteilungen">Mitteilungen bei Top-Objekten</a><a class="klein mittig" href="#start/symbol">Symbol auf dem Startbildschirm erneuern</a>`;
  },
  mitteilungen() {
    const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0, geht = 'PushManager' in window && 'serviceWorker' in navigator && 'Notification' in window && D.push?.k;
    const alsUrl = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), F = f => { const e = $('#mt'); if (e) { setze(e, f); farben() } };
    const code = a => 'push1.' + alsUrl(new TextEncoder().encode(JSON.stringify({ e: a.endpoint, p: alsUrl(a.getKey('p256dh')), a: alsUrl(a.getKey('auth')) })));
    const zeigCode = a => { F(html`<div class="feld weg nr"><div class="fertig"><i>1</i><span>Dein Handy ist bereit. Kopiere den Code.</span></div><div class="fertig"><i>2</i><span>Schick ihn mir im Projekt „Immo“, oder füge ihn am PC unter Einstellungen, Handy ein. Dann kommt eine Probe.</span></div></div><button class="haupt" data-mc>${ic('kopie')}Code kopieren</button><p class="leise klein">Der Code nennt nur, wohin die Mitteilung geht. Ohne den Schlüssel auf deinem PC kann damit niemand etwas schicken.</p>`); $('[data-mc]').onclick = () => kopiere(code(a), 'Code kopiert') };
    const frage = text => { F(html`${text && html`<p class="schlecht" role="alert">${text}</p>`}<button class="haupt" data-me>${ic('stern')}Mitteilungen einschalten</button>`); $('[data-me]').onclick = async () => { try { if (await Notification.requestPermission() !== 'granted') return frage(`Dein Handy hat Mitteilungen abgelehnt. Erlaube sie in den Einstellungen des Handys unter Mitteilungen, ${apple ? 'Investment' : 'Chrome'}.`); const r = await navigator.serviceWorker.ready; zeigCode(await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(D.push.k.replace(/-/g, '+').replace(/_/g, '/') + '=') })) } catch { frage('Das Einschalten hat nicht geklappt. Versuche es bitte noch einmal.') } } };
    nach(async () => {
      if (!geht) return F(html`<div class="feld gk"><p>${apple ? 'Das iPhone erlaubt Mitteilungen nur, wenn du die App über ihr Symbol auf dem Home-Bildschirm öffnest, und ab iOS 16.4.' : 'Dieser Browser kann keine Mitteilungen empfangen. Öffne die App in Chrome.'}</p></div>`);
      const sw = await navigator.serviceWorker.getRegistration(); if (!sw) return F(html`<div class="feld gk"><p>Die App ist noch nicht fertig geladen. Schließe sie ganz und öffne sie noch einmal.</p></div>`);
      const a = await sw.pushManager.getSubscription(); if (!a || Notification.permission !== 'granted') return frage();
      const m = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(a.endpoint)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
      if (m === D.push.an) F(html`<div class="feld gk">${ic('check')}<p>Mitteilungen sind eingeschaltet.</p></div>`); else zeigCode(a);
    });
    return ['Mitteilungen', html`<div class="feld text"><p>Dein Handy meldet sich, wenn eine wirklich gute Wohnung hereinkommt. Jede wird nur einmal gemeldet.</p></div><h2>Das muss alles stimmen</h2><div class="feld">${liste([['Cashflow Pre-Tax und Post-Tax', 'ab 0 €'], ['Cap Rate', 'ab 6 %'], ['Note', 'ab 75'], ['Lage', 'ab 60'], ['Nötiger Preisabschlag', 'bis 5 %'], ['Miete', 'belegt']])}</div><div id="mt"></div>`];
  },
  symbol() {
    const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0;
    nach(() => { const b = $('[data-mit]'); if (b) b.onclick = () => { const q = JSON.parse(localStorage.quelle || '{}'); kopiere(`${q.repo} ${q.token}`, 'Einrichtung kopiert') } });
    const S = apple ? ['Tippe unten auf „Einrichtung kopieren“.', 'Öffne die Adresse dieser App in Safari.', 'Tippe auf Teilen und dann auf „Zum Home-Bildschirm“. Jetzt liegt das neue Symbol neben dem alten.', 'Öffne das neue Symbol, füge die Einrichtung in das erste Feld ein und melde dich an.', 'Lösche das alte Symbol erst, wenn das neue funktioniert.'] : ['Öffne die App einmal und schließe sie wieder. Chrome bietet das neue Symbol meist nach ein bis zwei Tagen an, dann tippst du auf „Aktualisieren“.', 'Schneller geht es so: Öffne die Adresse dieser App in Chrome.', 'Entferne das alte Symbol. Fragt das Handy, ob auch Daten gelöscht werden sollen, wähle das nicht aus.', 'Tippe in Chrome im Menü auf „Zum Startbildschirm hinzufügen“.', 'Fragt die App nach der Einrichtung, fügst du die kopierte Zeile in das erste Feld ein. Kopiere sie dafür vorher unten.'];
    return ['Symbol erneuern', html`<div class="feld gk"><img class="logo" src="logo-192.png" alt="Neues Symbol"><p>So sieht das neue Symbol aus. ${apple ? 'Das iPhone tauscht es nicht von selbst aus.' : 'Chrome tauscht es mit etwas Verzögerung aus.'}</p></div><div class="feld weg nr">${S.map((s, i) => html`<div class="fertig"><i>${i + 1}</i><span>${s}</span></div>`)}</div>${LOKAL ? '' : html`<button class="haupt" data-mit>${ic('kopie')}Einrichtung kopieren</button><p class="leise klein">Kopiert wird der Lesezugang dieser App. Er öffnet nur die verschlüsselte Datei, dein Passwort ist nicht dabei. Füge ihn nirgends sonst ein.</p>`}`];
  },
};

// ---------- Immobilien ----------
const LF = { gepr: 'ja', nah: '', ort: '', sort: 'rang', bis: 25 }, SF = { w: 'markt', alle: 0, sort: 'zahl', auf: 0, stadt: '', mf: 'cap', ma: 0, km: 'cap' }, KF = { w: 'alle' };
const vorWoche = () => new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
const ART = { capgut: ['Cap Rate besser als üblich', i => i.capm?.[6] === 'gut'], capmitte: ['Cap Rate wie üblich', i => i.capm?.[6] === 'mitte'], capschwach: ['Cap Rate schlechter als üblich', i => i.capm?.[6] === 'schwach'], top: ['Top-Objekte', i => i.top], neu: ['Neu in den letzten 7 Tagen', i => i.seit >= vorWoche()], cfp: ['Cashflow positiv', i => !ungeprueft(i) && !i.sonder && !!cfStufe(i.cf10_vor, i.cf10)] };
const gefiltert = g => { const s = { rang: i => i.nr, abstand: i => i.sonder ? 102 : i.abstand ?? 101, preis: i => i.preis, qm: i => i.preis / i.flaeche, cf: i => -(i.sonder ? -1e6 : i.cf10 ?? i.cf ?? -1e6), cap: i => -(i.sonder ? -1 : i.cap ?? -1) }[LF.sort], hinten = i => ['rang', 'cap', 'cf', 'abstand'].includes(LF.sort) && ungeprueft(i) ? 1 : 0; return inserate().filter(i => (!g || ungeprueft(i) === (g === 'nein')) && (!LF.nah || (ART[LF.nah] ? ART[LF.nah][1](i) : nah(i) === LF.nah)) && (!LF.ort || i.ort === LF.ort)).sort((a, b) => hinten(a) - hinten(b) || s(a) - s(b)) };
const cp = v => n(v, 1) + ' %', capOrt = o => D.markt.kpi?.orte[o] ?? null;
const OW = { preis: ['Preis je m²', 2, v => eur(v)], rendite: ['Bruttorendite', 3, v => n(v, 1) + ' %'], abstand: ['Abstand zum Ziel', 4, v => n(v) + ' %'], zahl: ['Inserate', 1, v => n(v)], zeit: ['Tage am Markt', 5, v => n(v)], senkung: ['Preissenkungen', 6, v => n(v)] };
const wissen = k => D.wissen?.[k], mk = (o, k) => wissen(o)?.makro?.find(m => m.k === k);
const projektZeile = (p, i) => zeile(`#immo/p/${i}`, 'rechnen', p.name, `${p.ort || ''} · ${p.status}`, eur(p.preis));
const zuListe = (f = {}) => { Object.assign(LF, { gepr: f.nah === 'cfp' ? '' : f.nah === 'neu' || f.ort && !inserate().some(i => i.ort === f.ort && !ungeprueft(i)) ? '' : 'ja', nah: '', ort: '', sort: 'rang', bis: 25 }, f); geh('#immo/liste') };
const balken = (l, f, ziel, hell) => { const hoch = Math.max(...l.map(x => Math.abs(x[1])), 1e-9); return html`<div class="feld vert orte">${l.map(([k, v]) => html`<a href="${ziel(k)}" class="${k === hell ? 'hell' : ''}"><span>${k}</span><i><u data-farbe="${v < 0 ? '#e76624' : hell && k !== hell ? '#4d3a70' : FARBEN[0]}" data-breite="${100 * Math.abs(v) / hoch}"></u></i><b class="num">${f(v)}</b></a>`)}</div>` };
const zuOrt = o => '#immo/o/' + encodeURIComponent(o);
// Stadtkarte: Stadtteile nach Lage gefärbt. Antippen öffnet den Stadtteil
const stadtkarte = ort => {
  const G = stadtGebiete(ort, D.wissen, inserate(), D.renditen, SF.km), da = G.alle.filter(g => g.score != null || g.zahl || g.cap != null); if (!da.length) return html`<p class="leise">Für ${ort} gibt es noch keine Daten je Stadtteil.</p>`;
  nach(() => { $$('[data-km]').forEach(b => b.onclick = () => { SF.km = b.dataset.km; zeig(1) }); $$('[data-alle]').forEach(b => b.onclick = () => { SF[b.dataset.alle] ^= 1; zeig(1) }); if ($('.stadtk')) karte($('.stadtk'), { objekte: G.punkte, flaechen: G.flaechen, region: G.region, blick: {}, fest: 1, auf: g => geh(zuOrt(`${ort}|${g.name}`)) }) });
  const z = (k, v) => html`<div><small>${TEILWERTE[k][0]}</small><b class="num">${v == null ? '–' : TEILWERTE[k][2](v)}</b></div>`;
  return html`<div class="chips">${G.hat.map(k => html`<button data-km="${k}" class="${G.nach === k ? 'an' : ''}">${TEILWERTE[k][0]}</button>`)}</div>${G.region.length > 2 ? html`<div class="lkf"><div class="lk stadtk"></div></div><div class="leg">${G.stufen.map(([, l, c]) => html`<span><i data-farbe="${c}"></i>${l}</span>`)}</div>` : ''}${G.gleich ? html`<p class="leise klein">Note der ganzen Stadt${ib(`Für die Stadtteile von ${ort} gibt es noch keine eigene Bewertung. Bis dahin gilt die Note der ganzen Stadt.`, 'Stadtteile')}</p>` : ''}
    ${da.slice(0, SF.teile ? 99 : 5).map(g => html`<a class="ins teilk" data-d href="${zuOrt(`${ort}|${g.name}`)}"><div class="oben"><i class="lampe_" data-farbe="${g.farbe}"></i><div><b>${g.name}</b><small>${[g.score != null && `Lage ${n(g.score)}`, g.wohnlage && `Wohnlage ${g.wohnlage}`, g.zahl && `${n(g.zahl)} ${g.zahl === 1 ? 'Inserat' : 'Inserate'}`].filter(Boolean).join(', ')}</small></div>${ic('rechts')}</div><div class="kz3">${z('cap', g.cap)}${z('miete', g.miete)}${z('leer', g.leer)}</div></a>`)}${da.length > 5 ? html`<button data-alle="teile">${SF.teile ? 'Weniger anzeigen' : `Alle ${da.length} Stadtteile`}</button>` : ''}`;
};
// Mittelwerte aus ein oder zwei Inseraten sagen wenig, solche Orte zeigt erst die volle Liste
const knapp = k => {  const l = k.w.filter(([o]) => D.markt.orte.find(x => x.ort === o)?.zahl > 2); return l.length > 2 ? l : k.w };
// Alle Kennzahlen, nach denen sich Orte vergleichen lassen: eigene Messung, Lage und Makrodaten
const kennzahlen = () => {
  const RO = Object.values(D.renditen?.orte || {}).filter(r => !r.teil), K = [{ k: 'markt', l: 'Übliche Cap Rate', f: cp, w: RO.filter(r => !r.geschaetzt).map(r => [r.ort, r.mitte]) }, { k: 'miete', l: 'Übliche neue Miete', f: v => `${n(v, 2)} €`, w: RO.map(r => [r.ort, r.miete]) }, { k: 'cap', l: 'Cap Rate der Inserate', f: cp, w: D.markt.orte.map(o => [o.ort, capOrt(o.ort)]) }, ...Object.entries(OW).slice(0, 5).map(([k, [l, s, f]]) => ({ k, l, f, w: D.markt.orte.map(o => [o.ort, s === 1 ? o.zahl : o.jetzt[s]]) }))];
  return [...K.map(k => ({ ...k, w: k.w.filter(([, v]) => v != null).sort((a, b) => k.k === 'abstand' || k.k === 'preis' ? a[1] - b[1] : b[1] - a[1]) })).filter(k => k.w.length), ...ortsKennzahlen(D.wissen)];
};
const capLeg = html`<div class="leg">${['schwach', 'mitte', 'gut'].map(k => html`<span><i data-farbe="${CAPSTUFE[k][1]}"></i>${CAPSTUFE[k][0]}</span>`)}</div>`;
// Marktübliche Cap Rate eines Orts oder Stadtteils mit Größe und Baujahr
const capTeil = r => !r ? '' : html`<h2>Übliche Cap Rate</h2><div class="feld text"><p class="gross num">${cp(r.mitte)}</p>${new Roh(capSkala(r, { null0: D.renditen.null }))}${capLeg}</div><details class="feld klapp"><summary>Einordnung</summary><div class="text ktext"><p>${r.einordnung}</p><p>${r.text}</p><p>${nullSatz(D.renditen)}</p></div></details>
  <h3>Nach Größe und Baujahr${ib(['Balken: übliche Spanne. Punkt: mittlerer Wert.', ...capHinweise(r)].join(' '), 'Nach Größe und Baujahr')}</h3><div class="feld">${new Roh(capSpannen([...capSegmente(r, 'Größe'), ...capSegmente(r, 'Baujahr'), ...capSegmente(r, 'Inserate')], { W: 340, null0: D.renditen.null }))}</div>
  <div class="kacheln">${capWerte(r).map(([a, b, c]) => kachel(a, b, c))}</div><details class="was"><summary>Woher kommen die Werte?</summary><p>${capGrundlage(r)}</p><p>${D.renditen.methode}</p><p>Quelle: ${link(r.url) ? html`<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.quelle}</a>` : r.quelle}</p>${r.amtlich?.basis ? html`<p>${verkaufHerkunft(r)} ${link(r.amtlich.url) ? html`<a href="${r.amtlich.url}" target="_blank" rel="noopener noreferrer">${r.amtlich.basis}</a>` : r.amtlich.basis}</p>` : ''}${r.miete_amt?.basis ? html`<p>Miete laut Marktbericht: ${link(r.miete_amt.url) ? html`<a href="${r.miete_amt.url}" target="_blank" rel="noopener noreferrer">${r.miete_amt.basis}</a>` : r.miete_amt.basis}. Kein Wert nur für diesen Ort.</p>` : ''}</details>`;
const entwuerfe = {};
const immo = {
  start() {
    const m = D.markt; if (!m) return html`<p class="leise">Die Marktbeobachtung erscheint nach der nächsten Übertragung vom PC.</p>`;
    const A = (D.anfragen || []).filter(a => a.status !== 'Erledigt'), Q = m.kpi || {}, C = Q.positiv, cz = C ? C.beide + C.nach + C.vor : 0, P = D.projekte;
    const kp = (k, l, v, h, c = '') => html`<button class="kpi ${c}" data-kp="${k}"><span>${l}</span><b class="num">${v}</b><small>${h}</small></button>`;
    const karteAn = w => ({ l: 'Karte', h: 'wo die Inserate liegen', i: 'karte', fn: () => { KF.w = w; geh('#immo/karte') } }), meth = k => ({ l: 'Methodik', h: 'Formel und Erklärung', i: 'rechnen', fn: () => methodik(k) }), stat = w => ({ l: 'Statistiken', h: 'Orte im Vergleich', i: 'steigt', fn: () => { SF.w = w; geh('#immo/stat') } });
    const G = inserate().filter(i => !ungeprueft(i) && !i.sonder && i.cf10 != null), gut_ = G.filter(i => ['Weiterverfolgen', 'Verhandeln'].includes(i.empf?.[0])), nahe = [...(gut_.length ? gut_ : G)].sort((a, b) => b.cf10 - a.cf10).slice(0, 3);
    const MENUE = {
      cf: ['Cashflow positiv', [cz && { l: 'Objekte', h: `${n(cz)} Inserate`, i: 'stern', fn: () => zuListe({ nah: 'cfp' }) }, { l: 'Am nächsten dran', h: 'höchster Cashflow zuerst', i: 'steigt', fn: () => zuListe({ sort: 'cf' }) }, karteAn('nah'), meth('positiv')]],
      qm: ['Ø Kaufpreis pro m²', [{ l: 'Objekte', h: 'niedrigster Preis je m² zuerst', i: 'stern', fn: () => zuListe({ sort: 'qm' }) }, stat('preis'), karteAn('alle'), meth('qm')]],
    };
    nach(() => { const v = $('.punkte'); if (v) v.onclick = e => { const k = punktTreffer(v, e); if (k != null) objektMenue(inserate()[k], e) } });
    nach(() => $$('[data-kp]').forEach(b => b.onclick = e => faecher(...MENUE[b.dataset.kp], e)));
    return html`<div class="kpis vier_">${kp('cf', 'Cashflow positiv', n(cz), `von ${n(Q.geprueft)} geprüften, über 10 Jahre`, 'stark')}${kp('qm', 'Ø Kaufpreis pro m²', eur(Q.qm), 'alle Inserate')}</div>
      ${G.length > 2 ? html`<div class="feld bild_"><b>Cashflow und Preis${ib('Jeder Punkt ist ein geprüftes Objekt. Je weiter oben, desto besser der Cashflow Post-Tax im Schnitt von 10 Jahren. Im grünen Bereich trägt sich die Wohnung selbst. Tippe auf einen Punkt, um das Objekt zu öffnen.', 'Cashflow und Preis')}</b><small class="leise">Ø im Monat über 10 Jahre, nach Kaufpreis pro m²</small>${new Roh(punkteBild(G.map(i => [i.nr, i.preis / i.flaeche, i.cf10, wo(i)])))}</div>
      <h2>${gut_.length ? 'Einen Versuch wert' : cz ? 'Die besten Cashflows' : 'Am nächsten dran'}</h2><div class="nahe">${nahe.map(i => html`<a href="#immo/i/${i.nr}" data-om__="${i.nr}"><b>${wo(i)}</b><span class="num ${ton(i.cf10)}">${eur(i.cf10)}</span><small>${i.empf?.[2] ? `Verhandeln bis ${eur(i.empf[2])}` : gut_.length ? i.empf[0] : i.abstand > 0 ? `${n(i.abstand)} % Abschlag nötig` : i.abstand == null ? 'kein Preis passt' : 'ohne Abschlag'}</small></a>`)}</div>` : ''}
      <div class="module">${modul('#immo/liste', 'stern', 'Objekte', `${n(Q.geprueft)} geprüft`)}${modul('#immo/karte', 'karte', 'Karte', `${n(inserate().filter(i => i.lat && !i.sonder && i.cf != null).length)} Inserate`)}${modul('#immo/stat', 'steigt', 'Statistiken', `${n(m.orte.length)} Orte`)}${modul('#immo/anfragen', 'brief', 'Anfragen', A.length ? `${n(A.length)} laufen` : 'Entwurf erstellen')}${P.length ? modul(P.length === 1 ? '#immo/p/0' : '#immo/projekte', 'rechnen', 'Projekte', `${n(P.length)} in Arbeit`) : ''}</div>`;
  },
  projekte() { return ['Projekte', html`<div class="feld zlf">${D.projekte.map(projektZeile)}</div>`] },
  // Ruhige Karte: Kreise mit Anzahl, einzelne Inserate als Punkt. Grün heißt höchstens 15 % Abschlag nötig
  karte() {
    const alle = inserate().filter(i => i.lat && !i.sonder && i.cf != null), gut = i => i.abstand != null && i.abstand <= 15, W = { alle: () => true, gepr: i => !ungeprueft(i), nah: gut, neu: i => i.seit >= vorWoche() }; if (!W[KF.w]) KF.w = 'alle';
    const l = alle.filter(W[KF.w]), ton_ = i => gut(i) ? GUTF : FARBEN[0]; chipsNach((_, v) => KF.w = v);
    nach(() => {
      const el = $('.lk'), blatt = $('.lkb'), zu = () => { blatt.hidden = true; blatt.innerHTML = '' }; if (!l.length) return;
      const zeigBlatt = h => { setze(blatt, html`<button data-x aria-label="Schließen">${ic('x')}</button>${h}`); blatt.hidden = false; farben(); $('[data-x]', blatt).onclick = zu };
      karte(el, { objekte: l.map(i => ({ ...i, id: i.nr, art: 'inserat', name: wo(i), gut: gut(i), farbe: ton_(i), offen: ungeprueft(i) })), region: alle.map(i => [i.lat, i.lon]), ruhig: 1,
        auf: o => { if (o.art !== 'gruppe') return zeigBlatt(objekt(inserate()[o.id])); const g = o.liste.map(x => inserate()[x.id]).sort((a, b) => (a.abstand ?? 99) - (b.abstand ?? 99)), ort = Object.entries(g.reduce((s, i) => (s[i.ort] = (s[i.ort] || 0) + 1, s), {})).sort((x, y) => y[1] - x[1]).map(x => x[0]);
          zeigBlatt(html`<div class="feld gruppe"><b class="mittel">${o.name}</b><small>${n(g.length)} Inserate, ${n(g.filter(i => !ungeprueft(i)).length)} geprüft</small><div class="knoepfe"><button data-or>${ic('steigt')}${ort[0]} ansehen</button></div><div class="zlf">${g.map(i => html`<a class="zl" data-om__="${i.nr}" href="#immo/i/${i.nr}">${note(i.rang)}<span><b>${i.stadtteil && i.stadtteil !== i.ort ? i.stadtteil : i.ort}, ${n(i.flaeche)} m²</b><small><i class="punkt ${ungeprueft(i) ? 'hohl' : ''}" data-rand="${ton_(i)}"></i>${i.abstand == null ? 'über 80 %' : i.abstand <= 0 ? 'kein' : `${n(i.abstand)} %`} Abschlag</small></span><span class="rechts num">${eur(i.preis)}</span>${ic('rechts')}</a>`)}</div></div>`);
          $('[data-or]', blatt).onclick = () => geh(zuOrt(ort[0])) } }).then(k => { const b = KF.blick; KF.blick = null; if (b) k.zeige(b[0], b[1], b[2]) });
      el.addEventListener('pointerdown', e => { if (!e.target.closest('button,a')) zu() });
    });
    return ['Karte', html`${chips('k', [['alle', `Alle ${n(alle.length)}`], ['gepr', `Geprüft ${n(alle.filter(W.gepr).length)}`], ['nah', `Bis 15 % Abschlag ${n(alle.filter(W.nah).length)}`], ['neu', `Neu ${n(alle.filter(W.neu).length)}`]], KF.w)}<div class="lkf">${l.length ? '' : html`<p class="leise">Keine Inserate mit dieser Auswahl.</p>`}<div class="lk gross_"></div><div class="lkb" hidden></div></div>
      <div class="leg"><span><i class="punkt" data-farbe="${GUTF}"></i>bis 15 % Abschlag</span><span><i class="punkt" data-farbe="${FARBEN[0]}"></i>mehr</span><span><i class="punkt hohl"></i>indikativ</span>${ib('karte', '', [['Inserate auf der Karte', n(l.length)], ['davon geprüft', n(l.filter(W.gepr).length)]])}</div>`];
  },
  stat(teil) {
    const m = D.markt, K = kennzahlen(), zahl = m.orte.map(o => [o.ort, o.zahl]), zm = new Map(zahl), R = D.renditen;
    if (teil === 'orte') {
      const wert = { ort: o => o.ort, markt: o => R?.orte[o.ort]?.mitte, miete: o => R?.orte[o.ort]?.miete, preis: o => R?.orte[o.ort]?.preis ?? o.jetzt[2], zahl: o => o.zahl }[SF.sort] || (o => o.zahl), O = [...m.orte].sort((a, b) => { const x = wert(a), y = wert(b); return (x == null) - (y == null) || (SF.sort === 'ort' ? x.localeCompare(y, 'de') : y - x) * (SF.auf ? -1 : 1) });
      const kopf = (s, l) => html`<th><button data-so="${s}" class="${SF.sort === s ? 'an' : ''}">${l}${SF.sort === s ? (SF.auf ? ' ↑' : ' ↓') : ''}</button></th>`;
      nach(() => { const S = $('[data-suche]'), Z = $$('tr[data-o]'), m_ = $('[data-alle=orte]'), f = () => { const q = S.value.trim().toLowerCase(); Z.forEach((z, i) => z.hidden = q ? !z.dataset.o.toLowerCase().includes(q) : !SF.orte && i > 14); if (m_) m_.hidden = !!q }; S.oninput = f; f(); if (m_) m_.onclick = () => { SF.orte ^= 1; zeig(1) }; $$('[data-so]').forEach(b => b.onclick = () => { SF.auf = SF.sort === b.dataset.so ? SF.auf ^ 1 : 0; SF.sort = b.dataset.so; zeig(1) }); Z.forEach(z => z.onclick = e => { e.preventDefault(); ortMenue(z.dataset.o, e) }) });
      return ['Alle Orte', html`<input type="search" data-suche placeholder="Ort suchen" aria-label="Ort suchen" autocomplete="off"><div class="feld tabelle"><table><thead><tr>${kopf('ort', 'Ort')}${kopf('markt', 'Cap Rate')}${kopf('miete', 'Miete')}${kopf('preis', '€ je m²')}${kopf('zahl', 'Ins.')}</tr></thead><tbody>${O.map(o => { const r = R?.orte[o.ort]; return html`<tr data-o="${o.ort}"><td><a data-d href="${zuOrt(o.ort)}">${o.ort}</a></td><td><b>${r ? cp(r.mitte) : '–'}</b></td><td>${r ? n(r.miete, 1) : '–'}</td><td>${n(r?.preis ?? o.jetzt[2])}</td><td>${n(o.zahl)}</td></tr>` })}</tbody></table></div>${O.length > 15 ? html`<button data-alle="orte">${SF.orte ? 'Weniger anzeigen' : `Alle ${O.length} Orte`}</button>` : ''}`];
    }
    if (teil === 'methodik') return ['Methodik der Mieten', html`<div class="feld">${new Roh(mietMethodikHtml(D.mietmarkt))}</div>`];
    if (teil === 'bevoelkerung') {
      const EV = einwohnerVergleich(D.wissen, [...m.orte].sort((a, b) => b.zahl - a.zahl).map(o => o.ort), FARBEN); if (EV) FELD.einwv = { ...EV, H: 240 };
      const chart = (k, h, t) => (k = K.find(x => x.k === k)) ? html`<h2>${h}${ib(t, h)}</h2>${balken(umfeld(k, null, zahl), k.f, zuOrt)}` : '';
      return ['Bevölkerung und Leerstand', html`${EV ? html`<h2>Einwohner${ib('Veränderung in den Orten mit den meisten Inseraten. 2022 wurde neu gezählt, deshalb zwei Zeiträume.', 'Einwohner')}</h2><div class="feld" data-kv="einwv"></div>` : ''}${chart('Leerstandsquote', 'Leerstand', 'Anteil leerer Wohnungen in den Orten mit den meisten Inseraten. Weniger Leerstand heißt leichter vermieten.')}${chart('Bevölkerungsprognose Wegweiser Kommune', 'Bevölkerung bis 2040', 'Vorausberechnete Veränderung in den Orten mit den meisten Inseraten.')}`];
    }
    const AUSW = [['markt', 'Cap Rate'], ['preis', 'Kaufpreis'], ['miete', 'Miete'], ['lage', 'Lage'], ['Leerstandsquote', 'Leerstand'], ['Bevölkerungsprognose Wegweiser Kommune', 'Bis 2040']].filter(([k]) => K.some(x => x.k === k)), k = K.find(x => x.k === SF.w) || K[0], top = knapp(k).slice(0, 6);
    const P = capOrte(R, D.wissen, zahl, 'cap').filter(r => !r.geschaetzt && wissen(r.ort)?.lage_score != null), I = inserate().filter(i => !i.sonder && i.cap != null), KL = [[0, 6e4, 'bis 60.000 €'], [6e4, 9e4, '60 bis 90.000 €'], [9e4, 12e4, '90 bis 120.000 €'], [12e4, 1e9, 'über 120.000 €']].map(([a, b, l]) => [l, I.filter(i => i.preis > a && i.preis <= b)]).filter(x => x[1].length);
    const N_ = Object.entries(NAH).filter(([x]) => ['ziel', 'nah', 'mittel', 'fern'].includes(x) && m.je[x]), hoch = Math.max(...N_.map(([x]) => m.je[x]));
    nach(() => { chipsAn((_, v) => SF.w = v); $$('circle[data-w]').forEach(c => c.onclick = e => ortMenue(c.dataset.w, e)); $$('[data-n]').forEach(b => b.onclick = () => zuListe({ nah: b.dataset.n, sort: 'abstand' })) });
    return ['Statistiken', html`<h2>Beste Märkte${ib(k.k === 'markt' ? 'ueblich' : k.k === 'miete' ? 'ortswert' : k.k === 'preis' ? 'qm' : k.k === 'lage' ? 'lage' : k.h || k.l, k.l)}</h2>${chips('w', AUSW, k.k)}<div class="kacheln markt_">${top.map(([o, v], j) => html`<a class="kachel" href="${zuOrt(o)}"><span><i class="platz_">${j + 1}</i>${o}</span><b class="num">${k.f(v)}</b><small>${zm.get(o) ? `${n(zm.get(o))} Inserate` : 'keine Inserate'}</small></a>`)}</div>
      ${P.length > 3 ? html`<h2>Lage und übliche Cap Rate${ib('Rechts bessere Lage, oben mehr Cap Rate. Orte weit oben rechts bieten viel Rendite für ihre Lage.', 'Lage und übliche Cap Rate')}</h2><div class="feld eng">${new Roh(wolke(P.map(r => ({ x: wissen(r.ort).lage_score, y: r.mitte, g: zm.get(r.ort) || 1, name: r.ort, farbe: FARBEN[0] })), { W: 360, H: 300, fx: v => n(v), fy: cp, tx: 'Lagenote', ty: 'Übliche Cap Rate' }))}</div>` : ''}
      ${KL.length > 1 ? html`<h2>Was lohnt sich in welcher Preisklasse?${ib('Mittlere Werte aller Inserate ohne Versteigerungen. Die meisten Exposés sind noch nicht gelesen, die Werte sind deshalb indikativ. Abschlag heißt: So viel müsste der Preis sinken, damit der Cashflow Post-Tax bei 0 € liegt.', 'Preisklassen')}</h2><div class="feld tabelle"><table><thead><tr><th>Kaufpreis</th><th>Inserate</th><th>Cap Rate</th><th>Abschlag</th></tr></thead><tbody>${KL.map(([l, x]) => html`<tr><td>${l}</td><td>${n(x.length)}</td><td><b>${pct(mitte(x.map(i => i.cap)))}</b></td><td>${n(mitte(x.map(i => i.abstand ?? 80)))} %</td></tr>`)}</tbody></table></div>` : ''}
      ${N_.length ? html`<h2>Nötiger Abschlag der geprüften Objekte${ib('ziel')}</h2><div class="feld vert">${N_.map(([x, [l, c]]) => html`<button data-n="${x}"><span>${l}</span><i><u data-farbe="${c}" data-breite="${100 * m.je[x] / hoch}"></u></i><b class="num">${n(m.je[x])}</b></button>`)}</div>` : ''}
      <div class="module">${modul('#immo/stat/orte', 'blatt', 'Alle Orte', `${n(m.orte.length)} mit Suche`)}${modul('#immo/stat/bevoelkerung', 'folio', 'Bevölkerung', 'und Leerstand')}${D.mietmarkt?.methodik?.length ? modul('#immo/stat/methodik', 'rechnen', 'Methodik', 'Mieten und Nachfrage') : ''}</div>`];
  },
  liste() {
    const da = gefiltert(), l = gefiltert(LF.gepr), ok = da.filter(i => !ungeprueft(i)).length, orte = [...new Set(inserate().map(i => i.ort))].sort((a, b) => a.localeCompare(b, 'de'));
    chipsNach((_, v) => { LF.gepr = v; LF.bis = 25; if (v === 'nein' && !['', 'neu'].includes(LF.nah)) LF.nah = '' });
    nach(() => { $$('[data-f]').forEach(s => s.onchange = () => { LF[s.dataset.f] = s.value; LF.bis = 25; zeig(1) }); const m = $('[data-mehr]'); if (m) m.onclick = () => { LF.bis += 40; zeig(1) } });
    return ['Objekte', html`${LF.nah === 'cfp' ? '' : chips('g', [['ja', `Geprüft ${n(ok)}`], ['nein', `Nicht geprüft ${n(da.length - ok)}`], ['', 'Alle']], LF.gepr)}<div class="filter">${aus('nah', [['', 'Alle Objekte'], ...Object.entries(ART).map(([k, [t]]) => [k, t]), ...Object.entries(NAH).filter(([k]) => k !== 'ungeprueft').map(([k, [t]]) => [k, t])], LF.nah, 'Auswahl')}${aus('ort', [['', 'Alle Orte'], ...orte.map(o => [o, o])], LF.ort, 'Ort')}${aus('sort', [['rang', 'Beste Note zuerst'], ['cap', 'Höchste Cap Rate zuerst'], ['abstand', 'Nächste am Ziel zuerst'], ['preis', 'Günstigste zuerst'], ['qm', 'Niedrigster Preis je m²'], ['cf', 'Höchster Cashflow Post-Tax']], LF.sort, 'Sortierung')}</div>
      <p class="leise klein">${n(ok)} von ${n(da.length)} geprüft${ib('note')}${D.markt.gesamt > IN.length ? `, die ${n(IN.length)} besten von ${n(D.markt.gesamt)}` : ''}</p>${LF.nah === 'cfp' ? Object.entries(CFSTUFE).map(([k, t]) => [t, l.filter(i => cfStufe(i.cf10_vor, i.cf10) === k)]).filter(([, x]) => x.length).map(([t, x]) => html`<h2>${t[0].toUpperCase() + t.slice(1)}<small class="zahl_">${n(x.length)}</small></h2>${x.map(objekt)}`) : l.slice(0, LF.bis).map(objekt)}${l.length ? '' : html`<p class="leise">${LF.gepr === 'ja' && da.length ? 'Hier ist noch kein Inserat geprüft. Tippe oben auf „Nicht geprüft“.' : 'Kein Inserat passt zum Filter.'}</p>`}${LF.nah !== 'cfp' && l.length > LF.bis ? html`<button data-mehr>Weitere anzeigen</button>` : ''}`];
  },
  i(rest) {
    const [nr, teil = ''] = rest.split('/'), i = inserate()[+nr]; if (!i) return null; const h = i.hinweis != null && D.markt.hinweise[i.hinweis], g = i.gebot, r = i.rech, roh = ungeprueft(i), ind = roh ? html`<em class="ind">indikativ</em>` : '';
    const B = [['', 'Überblick'], r && ['rechnung', 'Rechnung'], ['markt', 'Mietanalyse'], (i.teile || i.text) && ['pruefung', 'Prüfung'], ['daten', 'Eckdaten']].filter(Boolean), t = B.some(b => b[0] === teil) ? teil : '';
    nach(() => { const b = $('[data-om]'); if (b) b.onclick = e => objektMenue(i, e); $$('[data-reiter]').forEach(b => b.onclick = () => geh(`#immo/i/${i.nr}/rechnung`)) });
    const mk = (k, l, v, u, c = '') => html`<button class="kachel" data-mk="${k}" data-nr="${i.nr}"><span>${l}${ibz}</span><b class="num ${c}">${v}</b>${u && html`<small>${u}</small>`}</button>`;
    const zwei = (a, b, f) => html`<span class="${ton(a)}">${f(a)}</span><i>/</i><span class="${ton(b)}">${f(b)}</span>`;
    const inhalt = {
      '': () => html`<div class="feld gk"><div class="fl"><p class="gross num">${eur(i.preis)}</p><p class="leise">${n(i.flaeche)} m² · ${eur(i.preis / i.flaeche)} je m²</p></div><button class="ohne" data-mk="note" data-nr="${i.nr}" aria-label="Wie entsteht die Note?">${note(i.rang, 'gr')}</button></div>${merkmale(i)}${new Roh(empfHtml(i.empf))}
        ${i.text?.[0] ? html`<a class="feld text kurz_" href="#immo/i/${i.nr}/pruefung"><p>${i.text[0]}</p></a>` : ''}
        ${i.ohne ? html`<div class="feld text"><b>Keine Kennzahlen</b><p>${i.ohne}</p></div>` : html`<div class="kacheln">${mk('cap', 'Cap Rate', pct(i.cap), spanne(i, 'cap', pct) || (i.capm?.[6] ? `üblich ${n(i.capm[4], 1)} bis ${n(i.capm[3], 1)} %` : 'ohne Kredit'))}${mk('ziel', 'Nötiger Abschlag', i.sonder || i.abstand == null ? '–' : i.abstand <= 0 ? 'keiner' : `${n(i.abstand)} %`, spanne(i, 'abstand', v => `${n(v)} %`) || 'bis 0 € Cashflow')}</div>
        ${i.cf10 != null ? html`<button class="kachel breit" data-reiter="rechnung"><span>Ø Cashflow im Monat über 10 Jahre${ibz}</span><b class="num paar_">${zwei(i.cf10_vor, i.cf10, eur)}</b><small>${spanne(i, 'cf10', eur) ? `Post-Tax ${spanne(i, 'cf10', eur)}. ` : 'Pre-Tax / Post-Tax. '}Nur im ersten Jahr: ${eur(i.cf_vor)} / ${eur(i.cf)}</small></button>` : ''}
        <button class="kachel breit" data-mk="cf" data-nr="${i.nr}" ${i.cf10 != null ? new Roh('hidden') : ''}><span>Cashflow im ersten Jahr, Pre-Tax / Post-Tax${ibz}</span><b class="num paar_">${zwei(i.cf_vor, i.cf, eur)}</b>${roh && spanne(i, 'cf', eur) ? html`<small>Pre-Tax ${spanne(i, 'cf_vor', eur)}, Post-Tax ${spanne(i, 'cf', eur)}</small>` : ''}</button>
        <div class="kacheln">${mk('coc', 'Cash-on-Cash Yield', pct(i.coc), `1. Jahr, Pre-Tax ${pct(i.coc_vor)}`)}${mk('irr', 'IRR', pct(i.irr), spanne(i, 'irr', pct) || `Pre-Tax ${pct(i.irr_vor)}`)}${roh ? '' : mk('gebot', 'Höchstgebot', g?.[0] ? eur(g[0]) : '–', g?.[0] ? `${pct(g[1], 0)} unter Inserat${g[2] ? `, ${g[2]}` : ''}` : 'passt nicht in den Rahmen')}${mk('equity', 'Equity', eur(i.equity), r ? `${eur(r.loan)} Kredit` : '')}</div>`}
        <div class="knoepfe">${extern(i.url, 'Inserat')}<button class="haupt" data-om>${ic('plus')}Mehr</button></div>`,
      rechnung: () => { const box = z => html`<div class="feld rz">${z.map(([l, v, a = '', k]) => html`<div class="${a}"><span>${l}${an(k, i.nr)}</span><b class="num ${a === 'e' ? ton(v) : ''}">${eur(v)}</b></div>`)}</div>`; return html`${new Roh(empfHtml(i.empf))}
        <h2>Wichtigste Annahmen</h2><div class="kacheln kern">${kernZeilen(r).map(([k, l, v, h]) => html`<button class="kachel" data-an="${k}" data-nr="${i.nr}"><span>${l}${ibz}</span><b class="num">${v}</b><small>${h}</small></button>`)}</div>
        <h2>Cashflow über ${n(r.halten)} Jahre${an('wechsel', i.nr)}</h2><div class="feld"><div class="oben_"><div><small>Ø Pre-Tax</small><b class="num ${ton(r.schnitt10[0])}">${eur(r.schnitt10[0])}</b></div><div><small>Ø Post-Tax</small><b class="num ${ton(r.schnitt10[1])}">${eur(r.schnitt10[1])}</b></div><div><small>IRR Post-Tax</small><b class="num">${pct(r.irr[1])}</b></div></div>${new Roh(jahreBild(r.jahre))}<div class="leg"><span><i data-farbe="#6f6a80"></i>Pre-Tax</span><span><i data-farbe="#9a55ff"></i>Post-Tax</span><span>€ im Monat, je Jahr</span></div></div>
        ${r.profil ? html`<details class="feld klapp"><summary>Alle Jahre im Einzelnen</summary>${new Roh(profilHtml(r))}<p class="leise klein innen">Euro im Monat, Restschuld in Euro.</p></details>` : ''}
        ${r.sens ? html`<h2>Sensitivitäten der IRR${ib('Jede Zeile ändert nur eine Annahme. Der Strich ist der Basisfall, die Balken zeigen, wohin die IRR Post-Tax dann rutscht. Oben steht, was am meisten ausmacht. Darunter steht der Cashflow Post-Tax im Schnitt.', 'Sensitivitäten')}</h2><div class="feld">${new Roh(sensHtml(r))}</div>
        <h2>IRR nach Kaufpreis und Exit${ib('Zeilen: gezahlter Kaufpreis und Cashflow Post-Tax im Schnitt. Spalten: Exit Cap Rate in Prozentpunkten gegenüber dem Basisfall. Eine höhere Exit Cap Rate heißt, der Käufer zahlt später weniger. Der umrandete Wert ist der Basisfall.', 'Kaufpreis und Exit')}</h2><div class="feld">${new Roh(matrixHtml(r))}</div>` : ''}
        <h2>${roh ? 'Grundrechnung, erstes Jahr' : 'Erstes volles Jahr, pro Monat'}</h2>${box(rechZeilen(r))}${roh && i.bc?.cf ? html`<h2>Zu erwarten${ib(i.bc.grund, 'Zu erwarten')}</h2><div class="feld rz"><div><span>Korrektur nach Erfahrung${ib('Bei den bisher gelesenen Exposés fiel das Ergebnis meist schlechter aus als die Grundrechnung, zum Beispiel wegen höherem Hausgeld. Diese Zeile zieht den mittleren Unterschied ab.', 'Korrektur nach Erfahrung')}</span><b class="num">${eur(i.cf_vor - r.cf_vor)} / ${eur(i.cf - r.cf_nach)}</b></div><div class="e"><span>Pre-Tax / Post-Tax</span><b class="num">${paar(i.cf_vor, i.cf, eur)}</b></div></div>` : ''}
        <h2>Kauf</h2>${box(kaufZeilen(r))}
        ${g?.[0] ? html`<h2>Zum Höchstgebot${ib('gebot')}</h2><div class="feld">${liste([['Preis', html`<b>${eur(g[0])}</b>`], ['Nachlass zum Inserat', pct(g[1])], ['Einschätzung', g[2]], ['Cashflow im 1. Jahr', paar(g[3], g[4], eur)]])}</div>` : ''}
        <h2>Verkauf nach ${n(r.halten)} Jahren</h2>${box(verkaufZeilen(r))}
        <h2>Formeln</h2><div class="chips um">${['cap', 'cf', 'coc', 'irr', 'ziel', 'brutto'].map(k => html`<button data-mk="${k}" data-nr="${i.nr}">${METHODE[k][0]}</button>`)}</div>` },
      markt: () => { const qm = i.miete ? i.miete / i.flaeche : null, M_ = [['Heutige Miete', qm], ['Bei neuer Vermietung', i.markt?.[0] ?? r?.neu_qm], ['Vergleichsmiete', i.markt?.[1] ?? r?.vmiete_qm]].filter(x => x[1]), hoch = Math.max(...M_.map(x => x[1]));
        return html`${i.mm ? html`<h2>Miete je m² <em class="etikett" data-rand_="${mietFarbe(i.mm.einstufung)}">${mietSchild(i.mm)}</em></h2>${urteilKnopf(i.mm)}<div class="feld" data-mw>${new Roh(mietHtml(i.mm))}</div><button data-mw>${ic('rechnen')}So ist gerechnet</button>${new Roh(treiberHtml(i.mm))}` : M_.length ? html`<h2>Miete je m²${ib('miete')}</h2><div class="feld vert orte">${M_.map(([l, v], j) => html`<div><span>${l}</span><i><u data-farbe="${j ? '#6b4a9e' : FARBEN[0]}" data-breite="${100 * v / hoch}"></u></i><b class="num">${n(v, 2)} €</b></div>`)}</div>${merkZeile([i.markt ? ['', `Marktmiete ${i.markt[2] === 'belegt' || i.markt[2] === 'teilweise belegt' ? i.markt[2] : 'geschätzt'}`, i.markt[3]] : ['', 'Marktmiete: Ortswert', 'Für diese Wohnung ist die Marktmiete noch nicht einzeln bestimmt. Hier steht der mittlere Wert des Orts, angepasst an das, was das Inserat nennt.']])}` : ''}
        ${i.capm && i.cap != null ? html`<h2>Cap Rate im Vergleich${ib(`${capSatz(i.capm, i.cap, i.erb)} Besser heißt nur besser als hier üblich. ${nullSatz(D.renditen)}`, 'Cap Rate im Vergleich')}</h2><div class="feld">${new Roh(capSkala({ schwach: i.capm[4], gut: i.capm[3] }, { cap: 100 * i.cap, null0: D.renditen?.null }))}${capLeg}${liste(capAehnlich(D.renditen, i, i.capm[5]))}</div>` : ''}
        <h2>Kosten${i.inst?.[1] || i.mehr?.[0] ? ib(`${i.inst?.[1] ? `Instandhaltung: ${i.inst[1]}. ` : ''}${i.mehr?.[0] ? 'Der Überschuss laut Anbieter gilt vor Zins und Tilgung.' : ''}`, 'Kosten') : ''}</h2><div class="feld">${liste([['Hausgeld ohne Umlage', i.hausgeld != null ? eur(i.hausgeld) : r && `${eur(r.hausgeld)}, geschätzt`], ['davon Erbbauzins', i.erb?.[0] && eur(i.erb[0])], ['Instandhaltung', i.inst ? `${n(i.inst[0], 2)} €/m²` : r && `${eur(r.inst)} im Monat, geschätzt`], ['Stellplatz in der Miete', i.mehr?.[1] && eur(i.mehr[1])], ['Überschuss laut Anbieter', i.mehr?.[0] && eur(i.mehr[0])]])}</div>
        <button data-om_="1" data-ort_="${i.ort}">${ic('ort')}Markt in ${i.ort}</button>` },
      pruefung: () => html`${i.text?.[0] ? html`<div class="feld text"><p>${i.text[0]}</p></div>` : ''}${i.teile ? html`<h2>Note${i.info?.[0] === 'vorlaeufig' ? ', vorläufig' : ''}${ib('note')}</h2><div class="feld vert lang">${Object.entries(i.teile).map(([k, v]) => html`<div><span>${{ Wirtschaftlichkeit: 'Zahlen' }[k] || k}</span><i><u data-farbe="${FARBEN[0]}" data-breite="${v ?? 0}"></u></i><b class="num">${v ?? '–'}</b></div>`)}</div>` : ''}
        ${i.text ? PRUEFTITEL.map(([t], j) => i.text[j + 1].length ? html`<details class="feld klapp" ${j === 1 ? new Roh('open') : ''}><summary>${t}<b class="num">${n(i.text[j + 1].length)}</b></summary><ul class="gruende ${['plus', 'minus', ''][j]}">${i.text[j + 1].map(t => html`<li>${t}</li>`)}</ul></details>` : '') : ''}${i.gruende?.length ? html`<details class="feld klapp"><summary>Gründe für die Note<b class="num">${n(i.gruende.length)}</b></summary><ul class="gruende">${i.gruende.map(t => html`<li>${t}</li>`)}</ul></details>` : ''}`,
      daten: () => html`<div class="feld">${liste([['Zimmer', i.zimmer && n(i.zimmer, i.zimmer % 1 ? 1 : 0)], ['Baujahr', i.baujahr], ['Etage', i.mehr?.[3] && `${i.mehr[3]}${i.mehr[2] ? ', mit Aufzug' : ''}`], ['Kaltmiete', i.miete ? eur(i.miete) : i.ohne ? 'keine Angabe' : 'nicht genannt, geschätzt'], ['Vermietet', i.vermietet == null ? null : i.vermietet ? 'ja' : 'nein'], ['Anbieter', i.anbieter], ['Online seit', i.seit && dat(i.seit)], ['Status', i.status]])}</div><p class="leise klein">${i.titel}</p>${h && html`<p class="leise klein">${h}</p>`}<div class="knoepfe">${extern(i.url, 'Inserat')}<button class="haupt" data-om>${ic('plus')}Mehr</button></div>`,
    }[t]();
    nach(() => { $$('[data-ur]').forEach(b => b.onclick = () => blattAuf('Wie sicher ist die Marktmiete?', new Roh(belegeHtml([i.mm.plausibel_text, i.mm.miete_urteil_text], i.mm.belege)))); $$('[data-mw]').forEach(w => w.onclick = () => blattAuf('Methodik der Marktmiete', new Roh(mietWegHtml(i.mm, D.mietmarkt)))); const b = $('[data-ort_]'); if (b) b.onclick = e => ortMenue(b.dataset.ort_, e) });
    return [wo(i), html`${leiste(B, t, '#immo/i/' + i.nr)}${roh ? html`<p class="hinweis indi"><b>Indikativ</b> Exposé noch nicht gelesen${ib(INDTEXT(i), 'Indikativ')}</p>` : ''}${inhalt}`];
  },
  o(roh) {
    const [r1, sicht_ = ''] = roh.split('/'); roh = r1; const [ort, teil] = decodeURIComponent(roh).split('|'), o = D.markt.orte.find(o => o.ort === ort), eigen = !teil || wissen(`${ort}|${teil}`), w = wissen(teil && eigen ? `${ort}|${teil}` : ort); if (!o && !w) return null;
    const l = inserate().filter(i => i.ort === ort && (!teil || i.stadtteil === teil || i.stadtteil && wissen(ort)?.gebiete?.find(g => g.name === teil)?.alias?.includes(i.stadtteil))), f = l.filter(i => !i.sonder), j = teil || !o ? ['', l.length, mitte(f.map(i => i.preis / i.flaeche)), (v => v && v * 100)(mitte(f.filter(i => i.miete).map(i => i.brutto))), mitte(f.map(i => i.abstand)), null, null, 0] : o.jetzt, v = !teil && o?.verlauf || [];
    if (v.length) FELD.ort = { tage: v.map(v => v[0]), H: 210, modi: Object.entries(OW).map(([k, [t, s, f]]) => ({ k, l: t, fmt: f, neutral: 1, reihen: [{ name: t, farbe: FARBEN[0], werte: v.map(v => v[s]) }] })) };
    const CR = D.renditen?.orte[teil ? `${ort}|${teil}` : ort] || D.renditen?.orte[`${ort}|${wissen(ort)?.gebiete?.find(g => g.alias?.includes(teil))?.name}`], s = teil && eigen ? `${ort}|${teil}` : ort, cap = teil ? mitte(f.map(i => i.cap)) : (v => v == null ? null : v / 100)(capOrt(ort)), KZ = kennzahlen(), zahl = D.markt.orte.map(o => [o.ort, o.zahl]), G = teil && wissen(ort)?.gebiete?.find(g => g.name === teil);
    const MO = D.mietmarkt?.orte || {}, mo = MO[s] ? { ...MO[ort], ...MO[s] } : MO[ort];
    const bild = m => { const V = KZ.find(k => k.k === m.k); return m.werte.length > 1 && !neuZaehlung(m) && !stichtage(m) ? funken(m.werte, FARBEN[0], 150, 26) : V ? einordnung(m.werte.at(-1), V.w.map(x => x[1])) : '' }, gross = (w?.makro || []).find(m => m.k === 'Einwohner' && m.werte.length > 1); if (gross) FELD.einw = { ...makroChart(gross, FARBEN[0], FARBEN[6]), H: 200 };
    const neben = (k, h) => { const V = !w?.stadtteil && KZ.find(x => x.k === k); return V && V.w.some(([o]) => o === ort) ? html`<h2>${h}</h2>${balken(umfeld(V, ort, zahl, 7), V.f, zuOrt, ort)}` : '' };
    nach(() => $$('[data-alle]').forEach(b => b.onclick = () => { SF[b.dataset.alle] ^= 1; zeig(1) }));
    const ST = MIETE.stadt[s] || MIETE.stadt[ort], EST = MIETE.stadt[s] ? '' : `Wert für ganz ${ort}`; if (ST?.mietverlauf) FELD.mv = { ...verlaufChart(ST.mietverlauf, FARBEN[0]), H: 210 };
    nach(() => $$('[data-ur]').forEach(b => b.onclick = () => blattAuf('Wie sicher ist die Marktmiete?', new Roh(belegeHtml([ST.plausibel_text || MIETE.stadt[ort]?.plausibel_text, ST.miete_beleg], ST.belege || MIETE.stadt[ort]?.belege)))));
    const basis = '#immo/o/' + roh, name = teil ? `${teil}, ${ort}` : ort, leer = w?.makro?.findIndex(m => m.k === 'Leerstandsquote') ?? -1, G_ = teil ? 0 : stadtGebiete(ort, D.wissen, inserate(), D.renditen).alle.filter(g => g.score != null || g.zahl).length, MN = neuigkeiten().filter(x => x.orte?.includes(ort)), einwohner = w?.makro?.find(m => m.k === 'Einwohner');
    const S_ = {
      stadtteile: () => ['Stadtteile', stadtkarte(ort)],
      miete: () => ['Mietmarkt', html`${ST ? urteilKnopf({ plausibel: ST.plausibel || MIETE.stadt[ort]?.plausibel }) : ''}<div class="kacheln">${ST ? kachel('Marktmiete', `${n(ST.miete.qm_70, 2)} €`, EST || `${n(ST.miete.von, 2)} bis ${n(ST.miete.bis, 2)} € je m²`) : ''}${CR ? kachel('Übliche neue Miete', `${n(CR.miete, 2)} €`, 'je m², erlaubt') : ''}${ST?.bestandsmiete_qm ? kachel('Laufende Verträge', `${n(ST.bestandsmiete_qm.wert, 2)} €`, 'je m², Zensus 2022') : ''}${ST?.miete_gegen_stadt_pct != null ? kachel('Gegen die Stadt', `${ST.miete_gegen_stadt_pct > 0 ? '+' : ''}${n(ST.miete_gegen_stadt_pct)} %`, `Marktmiete in ${ort}`) : ''}${!ST && CR?.angebot ? kachel('Angebotsmiete', `${n(CR.angebot, 2)} €`, 'je m², ohne Bremse') : ''}${mo ? html`${kachel('Nachfrage', `${n(mo.nachfragewert)} / 100`, 'je höher, desto besser')}${kachel('Marktmiete im Jahr', `+${n(mo.wachstum_pct, 1)} %`, `${n(mo.wachstum_vorsichtig_pct, 1)} bis ${n(mo.wachstum_guenstig_pct, 1)} % erwartet`)}` : ''}</div>${ST ? html`<h2>Marktmiete nach Größe</h2><div class="feld">${new Roh(groessenHtml(ST.miete))}</div>${ST.mietverlauf ? html`<h2>Mietverlauf${ib('Mittel der inserierten Mieten bei miet-check.de je Jahr. Von 2018 bis 2023 nennt die Quelle keine Fallzahl.', 'Mietverlauf')}</h2><div class="feld" data-kv="mv"></div>` : teil ? '' : html`<p class="leise klein">Für den Mietverlauf wurden keine Daten gefunden.</p>`}${new Roh(projekteHtml(ST))}${ST.neubau_text ? html`<details class="feld klapp"><summary>Neubau</summary><div class="text ktext"><p>${ST.neubau_text}</p></div></details>` : ''}` : ''}${mo?.faktoren ? html`<h2>Was die Nachfrage bestimmt${ib('nachfrage')}</h2><div class="feld">${new Roh(faktorHtml(mo))}</div>` : ''}${mo?.ereignisse?.length ? klapp('Was die Miete bewegt', mo.ereignisse) : ''}${neben('Leerstandsquote', 'Leerstand im Vergleich')}`],
      preise: () => ['Kaufpreise und Cap Rate', html`${capTeil(CR)}<h2>Unsere Inserate</h2><div class="kacheln">${methKachel('cap', 'Cap Rate', pct(cap), 'mittlerer Wert, indikativ')}${methKachel('qm', 'Preis je m²', eur(j[2]), 'mittlerer Wert')}${methKachel('ziel', 'Nötiger Abschlag', j[4] == null ? '–' : n(j[4]) + ' %', 'bis 0 € Cashflow')}${j[5] != null ? kachel('Tage am Markt', n(j[5]), 'mittlerer Wert') : methKachel('brutto', 'Bruttorendite', j[3] == null ? '–' : n(j[3], 1) + ' %', 'mit genannter Miete')}</div>${v.length ? html`<h2>Verlauf der Inserate</h2><div class="feld" data-kv="ort"></div>` : ''}`],
      standort: () => ['Standort', html`${gross ? html`<h2>Einwohner</h2><div class="feld" data-kv="einw"></div>` : ''}${neben('Bevölkerungsprognose Wegweiser Kommune', 'Bevölkerung bis 2040 im Vergleich')}
        ${makroGruppen(w?.makro).map(([g, l], j) => html`<h2>${g}${j ? '' : ib(`Die Linie unter einer Zahl zeigt den Verlauf. Gibt es nur einen Wert, zeigt der Punkt, wo ${w.stadtteil || ort} zwischen allen Orten liegt. Der Strich ist der mittlere Ort.`, 'So liest du die Zahlen')}</h2><div class="kacheln">${l.map(m => html`<a class="kachel" href="#immo/k/${encodeURIComponent(s)}/${m.i}"><span>${m.k}</span><b class="num">${einh(m)(m.werte.at(-1))}</b>${new Roh(bild(m))}<small>${mText(m)}</small></a>`)}</div>`)}
        ${w?.text && html`<details class="feld klapp"><summary>Einschätzung</summary><div class="text ktext">${String(w.text).split(/\n+/).map(t => html`<p>${t}</p>`)}${w.lage_grund && html`<p class="leise klein">${w.lage_grund}</p>`}</div></details>`}${w?.treiber?.length ? klapp('Was für den Ort spricht', w.treiber, 'plus') : ''}${w?.risiken?.length ? klapp('Risiken', w.risiken, 'minus') : ''}
        ${MN.length ? html`<h2>Meldungen</h2>${MN.slice(0, 4).map(x => meldungKarte(x))}` : ''}${w?.quellen?.length ? html`<details class="feld klapp"><summary>Quellen<b class="num">${n(w.quellen.length)}</b></summary><div class="text ktext klein">${w.quellen.map(q => html`<p>${link(q.url) ? html`<a href="${q.url}" target="_blank" rel="noopener noreferrer">${q.name || q.url}</a>` : q.name}</p>`)}</div></details>` : ''}`],
      inserate: () => ['Inserate', l.length ? html`${l.slice(0, 5).map(objekt)}${l.length > 5 && !teil ? html`<button data-ol="${ort}">Alle ${n(l.length)} Inserate</button>` : l.slice(5, 40).map(objekt)}` : html`<p class="leise">Zurzeit keine Inserate.</p>`],
    };
    if (S_[sicht_]) { const [t, h] = S_[sicht_](); return [`${t} ${teil || ort}`, h] }
    return [name, html`${eigen ? '' : html`<p class="leise klein">Werte für ganz ${ort}${ib(`Für diesen Stadtteil gibt es keine eigenen Standortdaten. Lage, Kennzahlen und Einschätzung gelten für ganz ${ort}.`, teil)}</p>`}
      <div class="kacheln">${CR ? kachel('Übliche Cap Rate', cp(CR.mitte), `${n(CR.von, 1)} bis ${n(CR.bis, 1)} %`, '', basis + '/preise') : kachel('Cap Rate der Inserate', pct(cap), 'indikativ', '', basis + '/preise')}${CR ? kachel('Miete je m²', `${n(CR.miete, 2)} €`, ST ? `erlaubt, Markt ${n(ST.miete.qm_70, 2)} €` : 'bei neuer Vermietung', '', basis + '/miete') : ST ? kachel('Marktmiete je m²', `${n(ST.miete.qm_70, 2)} €`, EST || `${n(ST.miete.von, 2)} bis ${n(ST.miete.bis, 2)} €`, '', basis + '/miete') : ''}${leer >= 0 ? kachel('Leerstand', einh(w.makro[leer])(w.makro[leer].werte.at(-1)), mText(w.makro[leer]), '', `#immo/k/${encodeURIComponent(s)}/${w.makro[leer].i ?? leer}`) : ''}${(G?.lage_score ?? w?.lage_score) != null ? kachel('Lage', `${n(G?.lage_score ?? w.lage_score)} / 100`, G?.wohnlage ? `Wohnlage ${G.wohnlage}` : 'je höher, desto besser', '', '', !G?.lage_score && w?.lage_teile ? Object.entries(w.lage_teile).map(([a, b]) => [a, b == null ? '–' : n(b)]) : null) : ''}</div>
      <div class="module">${G_ > 1 ? modul(basis + '/stadtteile', 'karte', 'Stadtteile', `${n(G_)} zum Durchklicken`) : ''}${mo || CR ? modul(basis + '/miete', 'folio', 'Mietmarkt', mo ? `Nachfrage ${n(mo.nachfragewert)} / 100` : 'Übliche Mieten') : ''}${modul(basis + '/preise', 'prozent', 'Kaufpreise', CR ? `${eur(CR.preis)} je m²` : `${eur(j[2])} je m²`)}${w ? modul(basis + '/standort', 'ort', 'Standort', einwohner ? `${n(einwohner.werte.at(-1))} Einwohner` : 'Zahlen und Risiken') : ''}${modul(basis + '/inserate', 'stern', 'Inserate', n(l.length))}</div>
      ${G?.kurz ? html`<details class="feld klapp"><summary>Kurz erklärt</summary><div class="text ktext"><p>${G.kurz}</p></div></details>` : ''}`];
  },
  k(rest) {
    const [s, nr] = rest.split('/'), key = decodeURIComponent(s), w = wissen(key), m = w?.makro?.[+nr]; if (!m) return null; const f = einh(m), V = kennzahlen().find(k => k.k === m.k);
    const st = stichtage(m), hoch = st && Math.max(...st.map(x => x[1])); if (m.werte.length > 1 && !st) FELD.makro = { ...makroChart(m, FARBEN[0], FARBEN[6]), H: 220 };
    const p = V && !w.stadtteil ? V.w.findIndex(([o]) => o === w.ort) + 1 : 0;
    return [m.k, html`<div class="feld"><p class="gross num">${f(m.werte.at(-1))}</p><p class="leise">${w.stadtteil || w.ort}, ${mText(m)}${m.hinweis && ib(m.hinweis, m.k)}</p></div>${st ? html`<div class="feld vert">${st.map(([j, v]) => html`<div><span>Zensus ${j}</span><i><u data-farbe="${FARBEN[0]}" data-breite="${100 * v / hoch}"></u></i><b class="num">${f(v)}</b></div>`)}</div>` : m.werte.length > 1 ? html`<div class="feld" data-kv="makro"></div>` : ''}
      ${p && V.w.length > 1 ? html`<h2>Im Vergleich: Platz ${p} von ${V.w.length}</h2>${balken(V.w.slice(0, 15), V.f, o => '#immo/o/' + encodeURIComponent(o))}` : ''}<p class="leise klein">Quelle: ${link(m.url) ? html`<a href="${m.url}" target="_blank" rel="noopener noreferrer">${m.quelle || 'öffnen'}</a>` : m.quelle || 'nicht genannt'}</p>`];
  },
  anfragen() {
    const A = (D.anfragen || []).map((a, i) => ({ ...a, i })), G = STAND.map(s => [s, A.filter(a => a.status === s)]).filter(([, l]) => l.length), schon = new Set(A.map(a => a.inserat_id)), name = a => { const i = inserate().find(i => i.id === a.inserat_id); return i ? `${wo(i)}, ${n(i.flaeche)} m²` : a.betreff };
    return ['Anfragen', html`${G.map(([s, l]) => html`<h2>${s}</h2><div class="feld zlf">${l.map(a => zeile(`#immo/a/${a.i}`, 'brief', name(a), `${ARTEN[a.art]?.[0] || 'Anfrage'}${a.verschickt_am ? ` · ${dat(a.verschickt_am)}` : ''}`, ''))}</div>`)}
      <h2>${A.length ? 'Weitere Kandidaten' : 'Vorschläge'}${ib('Das sind die besten geprüften Objekte ohne Anfrage. Tippe eines an und wähle „Anfrage“. Dann öffnet sich ein fertiger Entwurf, den du anpassen und kopieren kannst. Verschickt wird nichts von selbst.', 'Vorschläge')}</h2>${inserate().filter(i => !ungeprueft(i) && !i.sonder && !schon.has(i.id) && i.status !== 'reserviert').slice(0, 6).map(objekt)}`];
  },
  a(nr) {
    const a = D.anfragen?.[+nr]; if (!a) return null; const i = inserate().find(i => i.id === a.inserat_id);
    nach(() => textKnoepfe(() => a.text, a.betreff));
    return [ARTEN[a.art]?.[0] || 'Anfrage', html`<p class="leise">${a.status}${a.verschickt_am ? `, verschickt am ${dat(a.verschickt_am)}` : ''}${a.nachfassen_am && a.status === 'Verschickt' ? `, nachfassen am ${dat(a.nachfassen_am)}` : ''}</p><div class="feld text"><b>${a.betreff}</b><p class="brief">${a.text}</p></div>${schreibKnoepfe(i)}${i ? html`<h2>Objekt</h2>${objekt(i)}` : ''}<p class="leise klein">Status und Text änderst du am PC.</p>`];
  },
  e(nr) {
    const i = inserate()[+nr]; if (!i) return null; const e = entwuerfe[i.nr] ??= { art: 'erst', wahl: vorwahl('erst', i), text: null }, neu = () => entwurf(e.art, i, e.wahl, { gebot: i.gebot?.[0], absender: D.absender || {} }), t = neu(); e.text ??= t.text;
    nach(() => {
      const f = $('textarea'), h = () => { f.style.height = 'auto'; f.style.height = f.scrollHeight + 4 + 'px' }; h(); f.oninput = () => { e.text = f.value; h() };
      $('[data-f=art]').onchange = x => { e.art = x.target.value; e.wahl = vorwahl(e.art, i); e.text = null; zeig(1) };
      $$('[data-fr]').forEach(b => b.onclick = () => { const k = b.dataset.fr; e.wahl = e.wahl.includes(k) ? e.wahl.filter(x => x !== k) : [...e.wahl, k]; e.text = null; zeig(1) });
      textKnoepfe(() => f.value, t.betreff);
    });
    return ['Anfrage entwerfen', html`<p class="leise">${wo(i)}, ${n(i.flaeche)} m², ${eur(i.preis)}${ib(`Du verschickst selbst über das Portal. Entwürfe vom Handy werden nicht gespeichert, am PC schon.${D.absender?.name ? '' : ' Deinen Namen trägst du am PC unter Anfragen ein.'}`, 'So funktioniert es')}</p>${aus('art', Object.entries(ARTEN).map(([k, [l]]) => [k, l]), e.art, 'Art der Nachricht')}${e.art === 'absage' ? '' : html`<div class="chips um">${FRAGEN.map(([k, l]) => html`<button data-fr="${k}" class="${e.wahl.includes(k) ? 'an' : ''}" aria-pressed="${e.wahl.includes(k)}">${l}</button>`)}</div>`}
      <div class="feld gitter"><b>${t.betreff}</b><textarea aria-label="Text">${e.text}</textarea></div>${schreibKnoepfe(i)}${e.art === 'preis' ? html`<p class="leise klein">Prüfe den Betrag, bevor du ihn nennst.${ib('gebot')}</p>` : ''}`];
  },
  p(nr) {
    const p = D.projekte[+nr]; if (!p) return null; const S = ['Prüfung', 'Anfrage', 'Besichtigung', 'Finanzierung', 'gekauft'], j = S.indexOf(p.status);
    return [p.name, html`<div class="feld"><p class="gross num">${eur(p.preis)}</p><p class="leise">Kaufpreis im Modell${p.flaeche ? `, ${n(p.flaeche)} m² in ${p.ort}` : ''}</p></div>${extern(p.url, 'Inserat öffnen', 'knopf haupt')}
      <h2>Stand</h2><div class="feld weg">${S.map((s, i) => html`<div class="${i < j ? 'fertig' : i === j ? 'jetzt' : ''}"><i></i><span>${s}</span><small>${p.schritte?.[s] ? dat(p.schritte[s]) : !i && p.seit ? dat(p.seit) : i === j ? 'aktuell' : ''}</small></div>`)}</div>
      ${p.irr !== undefined ? html`<h2>Kennzahlen${ib('cf')}</h2><div class="feld">${liste([['Cap Rate', html`<b>${pct(p.cap)}</b>`], ['Cashflow im Monat', paar(p.cf_monat_vor, p.cf_monat, eur)], ['Cash-on-Cash Yield', paar(p.coc_vor, p.coc, pct)], ['IRR', paar(p.irr_vor, p.irr, pct)], ['Equity', eur(p.equity)], ['Kredit', eur(p.kredit)]])}</div>` : ''}`];
  },
};
const chipsNach = f => nach(() => chipsAn(f));
const kopiere = async (t, text) => { try { await navigator.clipboard.writeText(t); meldung(text) } catch { meldung('Kopieren ist hier nicht erlaubt. Markiere den Text von Hand.') } };
const schreibKnoepfe = i => html`<div class="knoepfe"><button class="haupt" data-ko>${ic('kopie')}Text kopieren</button>${navigator.share ? html`<button data-te>${ic('raus')}Teilen</button>` : html`<button data-be>${ic('kopie')}Betreff kopieren</button>`}</div>${i && extern(i.url, 'Inserat öffnen')}`;
const textKnoepfe = (text, betreff) => { const k = (s, f) => { const b = $(s); if (b) b.onclick = f }; k('[data-ko]', () => kopiere(text(), 'Text kopiert')); k('[data-be]', () => kopiere(betreff, 'Betreff kopiert')); k('[data-te]', () => navigator.share({ title: betreff, text: text() }).catch(() => { })) };

// ---------- Portfolio ----------
const UI = { Kauf: ['plus', -1], Verkauf: ['minus', 1], Einzahlung: ['rein', 1], Auszahlung: ['raus', -1], Zins: ['steigt', 1], 'Ausschüttung': ['stern', 1], 'Gebühr': ['blatt', -1], Steuer: ['blatt', -1], Steuererstattung: ['zurueck', 1] };
const uName = a => ({ Einlieferung: 'Depotumzug, Eingang', Auslieferung: 'Depotumzug, Ausgang' }[a] || a), stk = v => n(v, v % 1 ? 3 : 0);
const uBetrag = u => { const z = UI[u.a]?.[1] || 0; return u.b ? html`<b class="${z > 0 ? 'gut' : ''}">${z > 0 ? '+' : z < 0 ? '−' : ''}${eur(Math.abs(u.b), 2)}</b>` : '–' };
const uZeile = (u, nr, ohne) => zeile(`#folio/t/${nr}`, UI[u.a]?.[0] || 'blatt', uName(u.a), `${ohne ? '' : D.folio.produkte[u.p].name + ' · '}${dat(u.d)}`, uBetrag(u), u.s ? `${stk(u.s)} Stück` : '');
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const uListe = (l, ohne) => { const je = new Map(); l.forEach(x => { const k = x[0].d.slice(0, 7); je.has(k) ? je.get(k).push(x) : je.set(k, [x]) }); return [...je].map(([k, z]) => html`<h3>${MONATE[+k.slice(5) - 1]} ${k.slice(0, 4)}</h3><div class="feld zlf">${z.map(([u, i]) => uZeile(u, i, ohne))}</div>`) };
const gw = v => eur(v), g2 = v => eur(v, 2), ga = v => n(v), pa = v => pct(v, 0);
const UF = { p: '', a: '' };
// Rendite nach wählbarer Formel. Die Wahl gilt überall im Portfolio und bleibt auf dem Handy gespeichert
const FORM = () => FORMELN[localStorage.formel] ? localStorage.formel : 'geld';
const rendKachel = (k, nr) => { const w = formelWert(k, FORM()), [l, z] = FORMELN[FORM()]; return html`<button class="kachel rend" data-rend="${nr}"><span>Rendite, ${l.toLowerCase()}${ibz}</span><b class="num ${ton(w)}">${w == null ? '–' : plus(w, pct)}</b><small>${w == null ? 'andere Formel wählen' : `${z}, antippen für andere Formeln`}</small></button>` };
function renditeBlatt(nr) {
  const x = nr === '' ? D.folio.gesamt : D.folio.produkte[+nr], k = x?.kenn; if (!k) return; const f = FORM();
  blattAuf(nr === '' ? 'Rendite des Portfolios' : `Rendite: ${x.name}`, html`<div class="formeln">${Object.entries(FORMELN).map(([q, [l, z]]) => { const w = formelWert(k, q); return html`<button data-fo="${q}" class="${q === f ? 'an' : ''}" aria-pressed="${q === f}"><span>${l}<small>${z}</small></span><b class="num ${ton(w)}">${w == null ? '–' : plus(w, pct)}</b></button>` })}</div><h3>${METHODE[f][0]}</h3>${new Roh(methodikHtml(f, formelZahlen(k, f), SCALABLE))}`);
  $$('[data-fo]').forEach(b => b.onclick = () => { localStorage.formel = b.dataset.fo; zeig(1); renditeBlatt(nr) });
}
const produktMenue = (nr, e) => { const x = D.folio.produkte[nr]; faecher(x.name, [{ l: 'Analyse', h: 'Kurs, Wert und Entwicklung', i: 'steigt', fn: () => geh('#folio/p/' + nr) }, { l: 'Rendite', h: 'Formel wählen und nachrechnen', i: 'prozent', fn: () => renditeBlatt(String(nr)) }, { l: 'Transaktionen', h: `${n(D.folio.umsaetze.filter(u => u.p === nr).length)} Einträge`, i: 'blatt', fn: () => { UF.p = nr; UF.a = ''; geh('#folio/alle') } }, { l: 'Methodik', h: 'Wert und Gewinn', i: 'rechnen', fn: () => methodik('gewinn', [['Heutiger Wert', eur(x.wertjetzt)], ['Gewinn', eur(x.gewinnjetzt)]]) }], e) };
const folio = {
  start() {
    const f = D.folio; if (!f) return html`<p class="leise">Noch keine aktuellen Daten.</p>`;
    const p = f.produkte.map((x, i) => ({ ...x, i })), da = p.filter(x => x.wertjetzt > 0).sort((a, b) => b.wertjetzt - a.wertjetzt), s = da.reduce((a, x) => a + x.wertjetzt, 0), g = p.reduce((a, x) => a + x.gewinnjetzt, 0), g0 = f.gesamt, entw = p.filter(x => x.entw);
    FELD.gesamt = { tage: f.tage, H: 230, modi: [{ k: 'wert', l: 'Wert', fmt: gw, achse: ga, neutral: 1, reihen: [{ name: 'Wert', farbe: FARBEN[0], werte: g0.wert, flaeche: 1 }, { name: 'Eingezahlt', farbe: '#a2a1ab', werte: g0.ein, strich: 1 }] }, { k: 'gewinn', l: 'Gewinn', fmt: gw, achse: ga, null0: 1, ton: 1, reihen: [{ name: 'Gewinn', farbe: FARBEN[0], werte: g0.gewinn }] }, { k: 'entw', l: 'Entwicklung', fmt: pct, achse: pa, relativ: 1, null0: 1, hinweis: 'Ein- und Auszahlungen verändern diese Kurve nicht.', reihen: [{ name: 'Portfolio', farbe: FARBEN[0], werte: g0.entw }] }, ...(entw.length > 1 ? [{ k: 'vergl', l: 'Vergleich', fmt: pct, achse: pa, relativ: 1, null0: 1, reihen: entw.map(x => ({ name: x.name, farbe: FARBEN[x.i % 8], werte: x.entw })) }] : [])] };
    nach(() => $$('[data-pf]').forEach(e => { const x = p[+e.dataset.pf]; e.innerHTML = funken(x.entw || x.wert, FARBEN[x.i % 8], 100, 34) }));
    return html`<div class="kacheln">${methKachel('wert', 'Gesamtwert', eur(s), `${da.length} Positionen`)}${methKachel('gewinn', 'Gewinn', plus(g, gw), 'seit Beginn', ton(g))}${rendKachel(f.gesamt.kenn, '')}</div><div class="feld" data-kv="gesamt"></div>
      <h2>Produkte</h2><div class="anteile">${da.map(x => html`<a href="#folio/p/${x.i}" aria-label="${x.name}, ${pct(x.wertjetzt / s, 0)}" data-farbe="${FARBEN[x.i % 8]}" data-wachs="${x.wertjetzt}"></a>`)}</div>
      ${da.map(x => html`<a class="prod" data-pm="${x.i}" href="#folio/p/${x.i}"><i data-farbe="${FARBEN[x.i % 8]}"></i><div><b>${x.name}</b><small>${x.klasse} · ${pct(x.wertjetzt / s, 0)}</small></div><div class="fu" data-pf="${x.i}"></div><div class="rechts num"><b>${eur(x.wertjetzt)}</b><small class="${ton(formelWert(x.kenn, FORM()))}">${formelWert(x.kenn, FORM()) == null ? plus(x.gewinnjetzt, gw) : plus(formelWert(x.kenn, FORM()), pct)}</small></div>${ic('rechts')}</a>`)}
      ${p.some(x => !(x.wertjetzt > 0)) ? html`<h2>Verkauft</h2><div class="feld zlf">${p.filter(x => !(x.wertjetzt > 0)).map(x => zeile(`#folio/p/${x.i}`, 'folio', x.name, x.klasse, html`<b class="${ton(x.gewinnjetzt)}">${plus(x.gewinnjetzt, gw)}</b>`))}</div>` : ''}
      <div class="reihe"><h2>Transaktionen</h2><a class="knopf kl" href="#folio/alle">Alle ${n(f.umsaetze.length)}</a></div><div class="feld zlf">${f.umsaetze.slice(0, 5).map((u, i) => uZeile(u, i))}</div>`;
  },
  p(nr) {
    const f = D.folio, x = f?.produkte[+nr]; if (!x) return null; const c = FARBEN[nr % 8], u = f.umsaetze.map((u, i) => [u, i]).filter(([u]) => u.p === +nr), schnitt = x.stueck > 0 && x.einstand ? x.einstand / x.stueck : null, sum = a => u.filter(([u]) => u.a === a).reduce((s, [u]) => s + u.b, 0);
    const naechster = d => { let b = -1; f.tage.forEach((t, i) => { if (t >= d && b < 0) b = i }); return b };
    FELD.produkt = { tage: f.tage, H: 230, modi: !x.kurse ? [{ k: 'wert', l: 'Kontostand', fmt: gw, achse: ga, neutral: 1, reihen: [{ name: 'Kontostand', farbe: c, werte: x.wert }] }] : [{ k: 'kurs', l: 'Kurs', fmt: g2, achse: v => n(v, v < 20 ? 1 : 0), reihen: [{ name: 'Kurs', farbe: c, werte: x.kurse }], marken: u.filter(([u]) => ['Kauf', 'Verkauf'].includes(u.a)).map(([u]) => ({ i: naechster(u.d), art: u.a, text: `${u.a} ${stk(u.s)} Stück` })).filter(m => m.i >= 0), hinweis: 'Kreise zeigen deine Käufe (+) und Verkäufe (–).' }, { k: 'wert', l: 'Wert', fmt: gw, achse: ga, neutral: 1, reihen: [{ name: 'Wert', farbe: c, werte: x.wert, flaeche: 1 }, { name: 'Eingesetzt', farbe: '#a2a1ab', werte: x.ein, strich: 1 }] }, { k: 'gewinn', l: 'Gewinn', fmt: gw, achse: ga, null0: 1, ton: 1, reihen: [{ name: 'Gewinn', farbe: c, werte: x.gewinn }] }, { k: 'entw', l: 'Entwicklung', fmt: pct, achse: pa, relativ: 1, null0: 1, reihen: [{ name: 'Entwicklung', farbe: c, werte: x.entw }] }] };
    return [x.name, html`<div class="kacheln">${kachel(x.kurse ? 'Wert' : 'Kontostand', eur(x.wertjetzt), x.stueck ? `${stk(x.stueck)} Stück` : x.klasse)}${methKachel('gewinn', 'Gewinn', plus(x.gewinnjetzt, gw), 'seit Beginn', ton(x.gewinnjetzt))}${rendKachel(x.kenn, nr)}${x.kurs && kachel('Kurs', eur(x.kurs, 2), dat(x.kursdatum))}${schnitt && kachel('Kaufkurs im Schnitt', eur(schnitt, 2), x.kurs ? `heute ${plus(x.kurs / schnitt - 1, pct)}` : '')}</div><div class="feld" data-kv="produkt"></div>
      <h2>Auf einen Blick</h2><div class="feld">${liste([['Anlageklasse', x.klasse], ['Anbieter', x.anbieter], ['Laufende Kosten (TER)', x.ter != null && n(x.ter, 2) + ' %'], ['Zielanteil', x.zielquote && n(x.zielquote) + ' %'], ['Gekauft gesamt', sum('Kauf') ? eur(sum('Kauf')) : null], ['Verkauft gesamt', sum('Verkauf') ? eur(sum('Verkauf')) : null], ['Eingezahlt', sum('Einzahlung') ? eur(sum('Einzahlung')) : null], ['Ausgezahlt', sum('Auszahlung') ? eur(sum('Auszahlung')) : null], ['Zinsen', sum('Zins') ? eur(sum('Zins'), 2) : null]])}</div><h2>Transaktionen</h2>${u.length ? uListe(u, 1) : html`<p class="leise">Keine.</p>`}`];
  },
  alle() {
    const f = D.folio; if (!f) return null; const l = f.umsaetze.map((u, i) => [u, i]).filter(([u]) => (UF.p === '' || u.p === +UF.p) && (!UF.a || u.a === UF.a)), w = (k, o, a) => html`<select data-uf="${k}" aria-label="${a}">${o.map(([v, t]) => html`<option value="${v}" ${String(UF[k]) === String(v) ? new Roh('selected') : ''}>${t}</option>`)}</select>`;
    nach(() => $$('[data-uf]').forEach(s => s.onchange = () => { UF[s.dataset.uf] = s.value; zeig(1) }));
    return ['Transaktionen', html`<div class="filter">${w('p', [['', 'Alle Produkte'], ...f.produkte.map((x, i) => [i, x.name])], 'Produkt')}${w('a', [['', 'Alle Arten'], ...[...new Set(f.umsaetze.map(u => u.a))].map(a => [a, uName(a)])], 'Art')}</div>${uListe(l)}`];
  },
  t(nr) {
    const u = D.folio?.umsaetze[+nr]; if (!u) return null; const x = D.folio.produkte[u.p], h = u.a === 'Kauf' && u.s && x.kurs ? u.s * x.kurs : null;
    return [uName(u.a), html`<div class="feld gk"><i class="zi">${ic(UI[u.a]?.[0] || 'blatt')}</i><div><p class="gross num">${uBetrag(u)}</p><p class="leise">${dat(u.d)}${u.t ? `, ${u.t} Uhr` : ''}</p></div></div>${h != null ? html`<div class="kacheln">${kachel('Heute wert', eur(h), `Kurs vom ${dat(x.kursdatum)}`)}${kachel('Seit dem Kauf', plus(h / u.b - 1, pct), plus(h - u.b, gw), ton(h - u.b))}</div>` : ''}
      <div class="feld">${liste([['Produkt', x.name], ['Stückzahl', u.s && stk(u.s)], ['Kurs', u.s && eur(u.k || u.b / u.s, 4)], ['Betrag', eur(Math.abs(u.b || 0), 2)], ['Gebühr', u.g != null && eur(u.g, 2)], ['Steuer', u.st != null && eur(u.st, 2)]])}</div><a class="knopf" href="#folio/p/${u.p}">${ic('folio')}Zum Produkt</a>`];
  },
};

// ---------- To-dos ----------
const aIcon = a => /freistell/i.test(a.titel) ? 'schild' : /nachfassen|antwort|verschicken/i.test(a.titel) ? 'brief' : /bescheinigung|ablegen|beleg/i.test(a.titel) ? 'ordner' : a.bereich === 'Steuern' ? 'blatt' : a.bereich === 'Immobilien' ? 'haus' : a.bereich === 'Portfolio' ? 'folio' : 'check';
const frist = d => { if (!d) return ['', '']; const t = Math.round((Date.parse(d + 'T12:00') - Date.now()) / 864e5); return t < 0 ? [`seit ${n(-t)} Tagen fällig`, 'schlecht'] : t === 0 ? ['heute', 'warn'] : t < 60 ? [`in ${n(t)} ${t === 1 ? 'Tag' : 'Tagen'}`, t < 15 ? 'warn' : ''] : [`in ${n(t / 30.4)} Monaten`, ''] };
const quellen = t => String(t).split(/(https:\/\/[^\s)]+)/).map((s, i) => i % 2 ? html`<a href="${s}" target="_blank" rel="noopener noreferrer">${s.replace(/^https:\/\/(www\.)?/, '').split('/')[0]}</a>` : s);
let TB = ''; // gewählter Bereich
const todos = {
  start() {
    const A = (D.todos || []).map((a, i) => ({ ...a, i })), B = ['Immobilien', 'Portfolio', 'Steuern'], rest = A.filter(a => !B.includes(a.bereich)); nach(() => $$('[data-tb]').forEach(b => b.onclick = () => { TB = TB === b.dataset.tb ? '' : b.dataset.tb; zeig(1) }));
    return html`<div class="kacheln drei">${B.map(b => html`<button class="kachel ${TB === b ? 'an' : ''}" data-tb="${b}" aria-pressed="${TB === b}"><span>${b}</span><b class="num">${n(A.filter(a => a.bereich === b).length)}</b><small>offen</small></button>`)}</div>${[...B.map(b => [b, A.filter(a => a.bereich === b)]), ['Weitere', rest]].filter(([b, l]) => l.length && (!TB || b === TB)).map(([b, l]) => html`<h2>${b}</h2><div class="feld zlf">${l.map(a => { const [t, k] = frist(a.faellig); return zeile(`#todos/a/${a.i}`, aIcon(a), a.titel, a.faellig ? dat(a.faellig) : 'ohne festen Termin', html`<span class="klein ${k}">${t}</span>`) })}</div>`)}${A.length ? '' : html`<div class="feld leer"><i class="zi">${ic('check')}</i><b class="mittel">Alles erledigt</b><p class="leise">Neue Punkte entstehen von selbst, sobald ein Projekt, eine Anfrage oder eine Anlage etwas von dir braucht.</p></div>`}`;
  },
  a(nr) {
    const a = D.todos?.[+nr]; if (!a) return null; const [t, k] = frist(a.faellig);
    return [a.bereich, html`<div class="feld gk"><i class="zi">${ic(aIcon(a))}</i><div><b class="mittel">${a.titel}</b><p class="${k || 'leise'}">${a.faellig ? `${dat(a.faellig)}, ${t}` : 'Ohne festen Termin'}</p></div></div>${a.notiz ? html`<h2>Was zu tun ist</h2><div class="feld text">${String(a.notiz).split(/\n+/).map(s => html`<p>${quellen(s)}</p>`)}</div>` : ''}<p class="leise klein">Als erledigt markierst du Punkte am PC.</p>`];
  },
};

// ---------- Market Insights ----------
const NF = { t: '', mehr: 6 }, GF = { g: '' }, GW = {};
let NE = [], neFuer = null;
const neuigkeiten = () => { if (neFuer !== D) { neFuer = D; NE = (D.news || []).map((x, nr) => ({ ...x, nr, thema: thema(x.thema) })) } return NE };
const platz = nr => nr ? html`<i class="platz">${nr}</i>` : '';
const meldungKarte = (x, nr) => html`<a class="meld ${nr ? 'top_' : ''}" href="#insights/n/${x.nr}"><i class="zi">${new Roh(themaBild(x.thema))}${platz(nr)}</i><div><small>${x.thema} · ${dat(x.datum)}</small><b>${x.titel}</b></div>${ic('rechts')}</a>`;
const wichtigste = l => html`<div class="melds">${l.map((x, i) => meldungKarte(x, i + 1))}</div>`;
const LANG = [['3M', 92], ['1J', 366], ['5J', 1827], ['Max', 1e6]];
const insights = {
  start() {
    const R = (D.reihen || []).map((r, i) => ({ ...r, i })), G = [...new Set(R.map(r => r.gruppe))], g = G.includes(GF.g) ? GF.g : G[0], l = R.filter(r => r.gruppe === g), z = (D.bauzinsen || []).filter(z => z.ltv === 80), N = neuigkeiten(), farbe = r => FARBEN[Math.max(0, l.findIndex(x => x.i === r.i)) % 8];
    if (l.length) FELD.markt = { ...gruppenChart(g, l, farbe), H: 240, zeiten: LANG, wahl: GW[g] ??= { zeit: '5J' } };
    chipsNach((_, w) => GF.g = w); nach(() => $$('[data-rf]').forEach(e => { const r = R[+e.dataset.rf]; e.innerHTML = funken(kurzWerte(r, 60), farbe(r), 90, 30) }));
    return html`${N.length ? html`<div class="reihe"><h2>Top 3 News</h2><a class="knopf kl" href="#insights/news">Alle ${n(N.length)}</a></div>${wichtigste(newsFolge(N).top)}` : ''}
      ${G.length ? html`<h2>Charts</h2>${G.length > 1 ? chips('g', G.map(g => [g, g]), g) : ''}<div class="feld" data-kv="markt"></div><div class="feld zlf">${l.map(r => { const s = seitJahr(r); return html`<a class="ortk" href="#insights/r/${r.i}"><div><b>${r.kurz}</b><small>${s ? `1 Jahr: ${s.text}` : zeitpunkt(r)(r.tage.at(-1))}</small></div><div class="fu" data-rf="${r.i}"></div><div class="rechts num"><b>${rf(r)(r.werte.at(-1))}</b></div>${ic('rechts')}</a>` })}</div>` : ''}
      ${z.length ? html`<h2>Bauzinsen heute${ib('bauzins', '', [['Stand', dat(z[0].datum)], ['Beleihung', '80 %']])}</h2><div class="zinsen">${z.map(z => html`<a href="#insights/z"><small>${z.jahre} Jahre</small><b class="num">${n(z.wert, 2)} %</b></a>`)}</div>` : ''}`;
  },
  news() {
    const N = neuigkeiten(), T = [...new Set(N.map(x => x.thema))], l = N.filter(x => !NF.t || x.thema === NF.t), { top, rest } = newsFolge(l); chipsNach((_, v) => { NF.t = v; NF.mehr = 6 }); nach(() => { const m = $('[data-mehr]'); if (m) m.onclick = () => { NF.mehr += 6; zeig(1) } });
    return ['News', html`${T.length > 1 ? chips('t', [['', 'Alle'], ...T.map(t => [t, t])], T.includes(NF.t) ? NF.t : '') : ''}${top.length ? html`<h2>Das Wichtigste</h2>${wichtigste(top)}` : ''}${rest.length ? html`<h2>Weitere Meldungen</h2>${rest.slice(0, NF.mehr).map(x => meldungKarte(x))}${rest.length > NF.mehr ? html`<button data-mehr>Weitere ${n(Math.min(6, rest.length - NF.mehr))} anzeigen</button>` : ''}` : ''}${l.length ? '' : html`<p class="leise">Noch keine Meldungen.</p>`}`];
  },
  n(nr) {
    const N = neuigkeiten(), x = N[+nr]; if (!x) return null; const F = newsFolge(N), A = [...F.top, ...F.rest], i = A.indexOf(x), V = newsVerlauf(x, N), r = newsReihe(x, D.reihen); if (r) FELD.news = { ...reihenChart(r, FARBEN[0]), H: 210, zeiten: LANG, wahl: { zeit: '5J' } };
    nach(() => $$('[data-nw]').forEach(b => b.onclick = e => { e.preventDefault(); history.replaceState(history.state, '', b.getAttribute('href')); zeig() }));
    const O = (x.orte || []).filter(o => D.markt?.orte.some(m => m.ort === o));
    return [x.thema, html`<div class="feld gk"><i class="zi">${new Roh(themaBild(x.thema))}</i><div><p class="leise klein">${x.quelle} · ${dat(x.datum)}</p><b class="mittel">${x.titel}</b></div></div><div class="feld text">${String(x.zusammenfassung || '').split(/\n+/).map(t => html`<p>${t}</p>`)}</div>${x.bedeutung && html`<h2>Was das für dich heißt</h2><div class="feld text akzent"><p>${x.bedeutung}</p></div>`}${extern(x.url, `Originalquelle: ${x.quelle}`, 'knopf haupt')}${O.length ? html`<h2>Betroffene Orte</h2><div class="chips um">${O.map(o => html`<a class="knopf kl" href="#immo/o/${encodeURIComponent(o)}">${o}</a>`)}</div>` : ''}${V.length > 1 || r ? html`<h2>So hat es sich entwickelt</h2>` : ''}${r ? html`<div class="feld" data-kv="news"></div><p class="leise klein">${r.name}. Quelle: ${r.quelle}. ${einheitText(r) ? einheitText(r) + '. ' : ''}Die Werte können von denen in der Meldung abweichen.</p>` : ''}${V.length > 1 ? html`<div class="nverl">${V.map(y => y === x ? html`<div class="an"><small>${dat(y.datum)}</small><b>${y.titel}</b></div>` : html`<a data-nw href="#insights/n/${y.nr}"><small>${dat(y.datum)}</small><b>${y.titel}</b></a>`)}</div>` : ''}<div class="zwei">${A[i - 1] ? html`<a class="knopf" data-nw href="#insights/n/${A[i - 1].nr}">Vorige</a>` : html`<span></span>`}${A[i + 1] ? html`<a class="knopf" data-nw href="#insights/n/${A[i + 1].nr}">Nächste${ic('rechts')}</a>` : ''}</div>`];
  },
  r(nr) {
    const r = D.reihen?.[+nr]; if (!r) return null; const f = rf(r), s = seitJahr(r);
    FELD.reihe = { ...reihenChart(r, FARBEN[0]), H: 260, zeiten: LANG };
    return [r.kurz, html`<p class="leise">${einheitText(r) || r.name}</p><div class="feld" data-kv="reihe"></div><div class="kacheln"><button class="kachel" data-i="${r.text || r.name}" data-h="${r.name}"><span>Aktuell${ibz}</span><b class="num">${f(r.werte.at(-1))}</b><small>${zeitpunkt(r)(r.tage.at(-1))}</small></button>${s && html`<button class="kachel" data-i="Der letzte Wert im Vergleich zum Wert vor einem Jahr." data-h="Seit einem Jahr"><span>Seit einem Jahr${ibz}</span><b class="num ${r.einheit === '%' ? '' : ton(s.v)}">${s.text}</b></button>`}</div><p class="leise klein">Quelle: ${link(r.url) ? html`<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.quelle}</a>` : r.quelle}${r.nutzung ? `. ${r.nutzung}` : ''}</p>`];
  },
  z() {
    const z = D.bauzinsen || []; if (!z.length) return null;
    return ['Bauzinsen', html`${[...new Set(z.map(x => x.ltv))].map(b => html`<h2>${b} % Beleihung${ib('bauzins', '', [['Stand', dat(z.map(x => x.datum).sort().at(-1))], ['Beleihung', `${b} %`]])}</h2><div class="feld">${liste(z.filter(x => x.ltv === b).map(x => [`${x.jahre} Jahre fest`, html`<b>${n(x.wert, 2)} %</b>`]))}</div>`)}`];
  },
};

// ---------- Rahmen ----------
const SEITEN = { start: ['Start', 'start', start, 'Investment'], immo: ['Immobilien', 'haus', immo], folio: ['Portfolio', 'folio', folio], todos: ['To-dos', 'check', todos], insights: ['Insights', 'steigt', insights, 'Market Insights'] };
const REITER = { insights: [['', 'Märkte'], ['news', 'News']] };
// Reihenfolge beim Wischen
const FLACH = ['start', 'immo', 'folio', 'todos', 'insights', 'insights/news'];
const WAHL = {}, ORT = new Map(); let danach = [], letzte = '';
const nach = f => danach.push(f), geh = h => location.hash = h;
// Farben und Breiten per Skript, weil die Seite keine eingebetteten Stile erlaubt
const farben = () => { $$('[data-farbe]').forEach(e => e.style.background = e.dataset.farbe); $$('[data-breite]').forEach(e => { e.style.width = Math.max(2, e.dataset.breite) + '%'; if (e.dataset.links) e.style.marginLeft = e.dataset.links + '%' }); $$('[data-wachs]').forEach(e => e.style.flexGrow = e.dataset.wachs); $$('[data-rand_]').forEach(e => e.style.color = e.dataset.rand_); $$('[data-rand]').forEach(e => { e.style.borderColor = e.dataset.rand; if (!e.classList.contains('hohl')) e.style.background = e.dataset.rand }); ringe() };
function zeig(bleib) {
  if (!D) return;
  const [r0, art, ...rest] = location.hash.slice(1).split('/'), r = SEITEN[r0] ? r0 : 'start', S = SEITEN[r][2], hier = location.hash || '#start', y = scrollY;
  if (!bleib && letzte && letzte !== hier) ORT.set(letzte, y);
  danach = []; Object.keys(FELD).forEach(k => delete FELD[k]);
  const fn = art && Object.hasOwn(S, art) && art !== 'start' ? S[art] : null, d = fn && (D.markt || r !== 'immo') ? fn(rest.join('/')) : null; if (art && !d) return history.replaceState(null, '', '#' + r), zeig();
  if (!bleib) zuAlles(); const R = REITER[r], flach = R && (!art || R.some(([k]) => k === art)), reiter = flach ? html`<div class="chips reiter">${R.map(([k, l]) => html`<a href="#${r}${k ? '/' + k : ''}" class="${k === (art || '') ? 'an' : ''}">${l}</a>`)}</div>` : '';
  M.className = r === 'start' && !d ? 'einstieg' : '';
  setze(M, d && !flach ? html`<div class="kopf unter"><button data-zur aria-label="Zurück">${ic('zurueck')}</button><h1>${d[0]}</h1></div>${d[1]}` : html`${r === 'start' ? new Roh(stadt(560, 400, .5)) : ''}<div class="kopf"><h1>${SEITEN[r][3] || SEITEN[r][0]}</h1><p class="leise klein">Stand ${dat(D.stand)}, ${D.stand.slice(11, 16)} Uhr</p></div>${reiter}${D.hinweis && r === 'start' && html`<p class="hinweis">${D.hinweis}</p>`}${d ? d[1] : S.start()}`);
  farben();
  $$('[data-kv]').forEach(e => kurvenfeld(e, { ...FELD[e.dataset.kv], wahl: FELD[e.dataset.kv]?.wahl || (WAHL[e.dataset.kv + hier] ??= {}) }));
  danach.forEach(f => f());
  const an = $('.reiter .an'); if (an) an.parentElement.scrollLeft = an.offsetLeft - (an.parentElement.clientWidth - an.offsetWidth) / 2;
  const z = $('[data-zur]'); if (z) z.onclick = zur; const ol = $('[data-ol]'); if (ol) ol.onclick = () => zuListe({ ort: ol.dataset.ol });
  const ak = $('[data-ak]'); if (ak) { ak.onclick = () => aktualisieren(ak); $('[data-ab]').onclick = () => anmelden('Du bist abgemeldet.') }
  setze(N, html`${Object.entries(SEITEN).map(([k, [l, i]]) => html`<a href="#${k}" class="${k === r ? 'an' : ''}" ${k === r ? new Roh('aria-current="page"') : ''}>${ic(i)}${l}</a>`)}`); N.hidden = false;
  scrollTo(0, bleib ? y : zurueck ? ORT.get(hier) || 0 : 0); zurueck = false; letzte = hier;
}
let zurueck = false, vor = [];
const zur = () => { vor.push(location.hash); if (history.state?.tief) history.back(); else { zurueck = true; const r = location.hash.slice(1).split('/')[0]; history.replaceState(null, '', '#' + r); zeig() } };
addEventListener('popstate', () => { zurueck = !!history.state?.da });
addEventListener('hashchange', () => { if (!D) return; if (!history.state?.da) { history.replaceState({ da: 1, tief: 1 }, ''); vor = [] } zeig() });

// Wischen: zwischen den Ansichten hin und her, in einer Unterseite nach rechts zurück und nach links wieder vor.
// Charts, Karte und waagerechte Leisten behalten ihre eigenen Gesten, der Bildschirmrand gehört dem Handy.
const sanft = !matchMedia('(prefers-reduced-motion:reduce)').matches;
let w = null, wartet = false;
const nachbar = r => { const h = location.hash.slice(1) || 'start', i = FLACH.indexOf(h); if (i >= 0) return FLACH[i + r] ? { flach: FLACH[i + r] } : null; return r < 0 ? { zur: 1 } : vor.length ? { hin: vor.at(-1) } : null };
M.addEventListener('touchstart', e => { const t = e.touches[0]; w = !D || wartet || e.touches.length > 1 || t.clientX < 22 || t.clientX > innerWidth - 22 || e.target.closest('.kv-bild,.lk,textarea,select,input,.chips:not(.um)') ? null : { x: t.clientX, y: t.clientY, t: Date.now(), dx: 0, quer: null } }, { passive: true });
M.addEventListener('touchmove', e => {
  if (!w) return; if (e.touches.length > 1) { w = null; M.style.transform = ''; return }
  const dx = e.touches[0].clientX - w.x, dy = e.touches[0].clientY - w.y;
  if (w.quer == null) { if (Math.hypot(dx, dy) < 9) return; w.quer = Math.abs(dx) > Math.abs(dy) * 1.4; if (!w.quer) { w = null; return } }
  w.dx = dx; w.ziel = nachbar(dx < 0 ? 1 : -1); if (sanft) M.style.transform = `translateX(${w.ziel ? dx : dx * .22}px)`;
}, { passive: true });
const wischEnde = async ab => {
  if (!w) return; const { dx, ziel, t, quer } = w; w = null; if (!quer) return;
  const los = !ab && ziel && (Math.abs(dx) > innerWidth * .28 || Math.abs(dx) > 45 && Date.now() - t < 260), r = dx < 0 ? -1 : 1, fahr = (v, b, ms) => sanft ? Promise.race([new Promise(f => setTimeout(f, ms + 30)), M.animate([{ transform: v }, { transform: b }], { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.catch(() => { })]) : 0;
  if (!los) { M.style.transform = ''; return fahr(`translateX(${ziel ? dx : dx * .22}px)`, 'none', 160) }
  wartet = true; await fahr(`translateX(${dx}px)`, `translateX(${r * innerWidth}px)`, 120); M.style.transform = '';
  if (!D) { wartet = false; return }
  if (ziel.flach) { history.replaceState(history.state, '', '#' + ziel.flach); zeig() }
  else if (ziel.zur) { const fertig = new Promise(f => setTimeout(f, 90)); zur(); await fertig }
  else { const rest = vor.slice(0, -1); location.hash = ziel.hin; await new Promise(f => setTimeout(f, 60)); vor = rest }
  await fahr(`translateX(${-r * innerWidth * .4}px)`, 'none', 190); wartet = false;
};
M.addEventListener('touchend', () => wischEnde()); M.addEventListener('touchcancel', () => wischEnde(1));

// Zum Schutz der Daten: nach zwei Minuten im Hintergrund oder fünf Minuten ohne Berührung abmelden
const VORBEI = 'Du wurdest zum Schutz deiner Daten automatisch abgemeldet.';
let ruhe = Date.now(); addEventListener('pointerdown', () => ruhe = Date.now()); addEventListener('scroll', () => ruhe = Date.now(), { passive: true }); addEventListener('input', () => ruhe = Date.now());
setInterval(() => { if (D && Date.now() - ruhe > 300000) anmelden(VORBEI) }, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) weg = Date.now(); else if (D && Date.now() - weg > 120000) anmelden(VORBEI) });
if (!LOKAL && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
anmelden();
