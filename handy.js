// Handy-Ansicht: lädt den verschlüsselten Stand, entschlüsselt ihn auf dem Gerät und zeigt ihn an. Nur lesen.
// Gespeichert werden auf dem Handy nur Quelle, Lesezugang und der verschlüsselte Stand. Passwort, Schlüssel und Klartext bleiben im Arbeitsspeicher.
import { kurvenfeld, funken } from './kurve.js';
import { stadt, motiv, thema, wolke } from './bild.js';
import { karte } from './landkarte.js';
import { rf, kurzWerte, einheitText, zeitpunkt, seitJahr, gruppenChart, reihenChart, einh, mText, makroGruppen, makroChart, ortsKennzahlen, newsFolge, newsVerlauf, newsReihe } from './reihen.js';
import { ARTEN, STAND, FRAGEN, vorwahl, entwurf } from './anfrage.js';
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
async function oeffne(k, p) { try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(p.iv) }, k.k, bytes(p.daten)))) } catch { throw Error('Das Passwort stimmt nicht.') } }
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
function anmelden(text, art = 'leise') {
  D = K = null; N.hidden = true; $('#toast')?.remove(); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (!LOKAL && !localStorage.quelle) return einrichten();
  M.className = 'sperre';
  setze(M, html`<img class="logo" src="logo-192.png" alt=""><h1>Investment</h1>${text && html`<p class="${art}" role="alert">${text}</p>`}<form><label>Passwort<input name="p" type="password" autocomplete="current-password" required></label><button class="haupt">Anmelden</button></form>${LOKAL ? '' : html`<button data-neu>Zugang neu einrichten</button>`}`);
  $('form').onsubmit = async e => {
    e.preventDefault(); const w = e.target.p.value, b = $('button', e.target); b.disabled = true; b.textContent = 'Wird geöffnet …';
    try { const { t, hinweis } = await hole(), p = JSON.parse(t), k = await schluessel(w, p); D = { ...await oeffne(k, p), hinweis }; K = k; M.className = ''; ruhe = Date.now(); vor = []; zeig() } catch (x) { anmelden(x.message, 'schlecht') }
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
const kachel = (l, v, t, k = '', z) => z ? html`<a class="kachel" href="${z}"><span>${l}</span><b class="num ${k}">${v}</b>${t && html`<small>${t}</small>`}</a>` : html`<div class="kachel"><span>${l}</span><b class="num ${k}">${v}</b>${t && html`<small>${t}</small>`}</div>`;
const liste = z => html`<dl>${z.filter(x => x && x[1] != null && x[1] !== false).map(([a, b]) => html`<dt>${a}</dt><dd>${b}</dd>`)}</dl>`;
const zeile = (z, i, a, b, c, d) => html`<a class="zl" href="${z}"><i class="zi">${ic(i)}</i><span><b>${a}</b><small>${b}</small></span><span class="rechts num">${c}${d && html`<small>${d}</small>`}</span>${ic('rechts')}</a>`;
const modul = (z, i, l, t) => html`<a class="modul" href="${z}">${ic(i)}<b>${l}</b><small>${t}</small></a>`;
const aus = (k, o, w, l) => html`<select data-f="${k}" aria-label="${l}">${o.map(([v, t]) => html`<option value="${v}" ${String(w) === String(v) ? new Roh('selected') : ''}>${t}</option>`)}</select>`;
const chips = (k, o, w) => html`<div class="chips">${o.map(([v, t]) => html`<button data-chip="${k}" data-v="${v}" class="${v === w ? 'an' : ''}" aria-pressed="${v === w}">${t}</button>`)}</div>`;
const chipsAn = f => $$('[data-chip]').forEach(b => b.onclick = () => { f(b.dataset.chip, b.dataset.v); zeig(1) });
const FELD = {}; // Charts der sichtbaren Seite, je Name eine Funktion
const NAH = { ziel: ['Ziel erreicht', '#53c556'], nah: ['bis 15 % Abschlag', '#b98cff'], mittel: ['15 bis 30 %', '#fbb315'], fern: ['über 30 %', '#8b8a94'], sonder: ['Sonderfall', '#338ced'], offen: ['Angaben fehlen', '#55555e'] };
const nah = i => i.sonder ? 'sonder' : i.cf == null ? 'offen' : i.abstand == null || i.abstand > 30 ? 'fern' : i.abstand <= 0 ? 'ziel' : i.abstand <= 15 ? 'nah' : 'mittel';
const nahText = i => i.sonder ? 'Sonderfall' : i.cf == null ? 'Angaben fehlen' : i.abstand == null ? 'über 80 % Abschlag nötig' : i.abstand <= 0 ? 'Cashflow-Ziel erreicht' : `${n(i.abstand)} % Abschlag nötig`;
let IN = [], fuer = null;
const inserate = () => { if (fuer !== D) { fuer = D; const m = D.markt; IN = m ? m.inserate.map((z, nr) => Object.assign(Object.fromEntries(m.felder.map((f, j) => [f, z[j]])), { nr })) : [] } return IN };
const wo = i => i.stadtteil && i.stadtteil !== i.ort ? `${i.ort}, ${i.stadtteil}` : i.ort;
const mitte = l => { const s = l.filter(x => x != null && isFinite(x)).sort((a, b) => a - b), m = s.length >> 1; return s.length ? s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 : null };
const note = (v, gr = '') => html`<span class="note ${gr}" data-ring="${v ?? 0}" aria-label="${v == null ? 'Ohne Note' : `Note ${v} von 100`}"><b class="num">${v ?? '–'}</b></span>`;
const extern = (u, t, k = 'knopf') => link(u) && html`<a class="${k}" href="${u}" target="_blank" rel="noopener noreferrer">${ic('link')}${t}</a>`;
const objekt = i => html`<article class="ins"><a href="#immo/i/${i.nr}"><div class="oben">${note(i.rang)}<div><b>${wo(i)}</b><small>${n(i.flaeche)} m²${i.zimmer ? `, ${n(i.zimmer, i.zimmer % 1 ? 1 : 0)} Zimmer` : ''}${i.miete ? '' : ', Miete geschätzt'}</small></div><b class="num">${eur(i.preis)}</b></div><div class="ab"><i data-farbe="${NAH[nah(i)][1]}"></i><span>${nahText(i)}</span><span class="num leise">${i.cf == null ? '' : `${eur(i.cf)} im Monat`}</span></div></a><div class="tun">${link(i.url) && extern(i.url, 'Inserat', '')}<a href="#immo/e/${i.nr}">${ic('brief')}Anfragen</a></div></article>`;
const ringe = () => $$('[data-ring]').forEach(e => { const v = +e.dataset.ring; e.style.background = `conic-gradient(${v >= 65 ? '#53c556' : v >= 45 ? '#9a55ff' : '#8b8a94'} ${v * 3.6}deg, #2a2a30 0)` });

// ---------- Einstieg ----------
const start = {
  start() {
    const m = D.markt, T = D.todos || [], f = D.folio, wert = f ? f.produkte.reduce((a, x) => a + Math.max(0, x.wertjetzt || 0), 0) : null, z = (D.bauzinsen || []).find(z => z.jahre === 10 && z.ltv === 80), i = inserate()[0], N = newsFolge(neuigkeiten()).top, a = T.find(a => a.faellig) || T[0];
    return html`<div class="module">${modul('#immo', 'haus', 'Immobilien', m ? `${n(m.gesamt)} Inserate, ${n(m.je.ziel || 0)} am Ziel` : 'Inserate und Märkte')}${modul('#folio', 'folio', 'Portfolio', wert ? eur(wert) : 'Alle Anlagen')}${modul('#todos', 'check', 'To-dos', T.length ? `${n(T.length)} offen` : 'Alles erledigt')}${modul('#insights', 'steigt', 'Market Insights', z ? `Bauzins ${n(z.wert, 2)} %` : 'Charts und News')}</div>
      ${i?.rang != null || N.length || a ? html`<h2>Im Blick</h2><div class="feld zlf">${i?.rang != null && zeile(`#immo/i/${i.nr}`, 'stern', `Beste Note: ${wo(i)}`, `${n(i.flaeche)} m², ${nahText(i)}`, eur(i.preis))}${a && zeile('#todos', aIcon(a), a.titel, a.faellig ? `${a.bereich} · ${dat(a.faellig)}` : a.bereich, '')}${N[0] && zeile(`#insights/n/${N[0].nr}`, 'news', N[0].titel, `${N[0].quelle} · ${dat(N[0].datum)}`, '')}</div>` : ''}
      <div class="knoepfe"><button data-ak>${ic('neu')}Aktualisieren</button><button data-ab>${ic('aus')}Abmelden</button></div><a class="klein mittig" href="#start/symbol">Symbol auf dem Startbildschirm erneuern</a>`;
  },
  symbol() {
    const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0;
    nach(() => { const b = $('[data-mit]'); if (b) b.onclick = () => { const q = JSON.parse(localStorage.quelle || '{}'); kopiere(`${q.repo} ${q.token}`, 'Einrichtung kopiert') } });
    const S = apple ? ['Tippe unten auf „Einrichtung kopieren“.', 'Öffne die Adresse dieser App in Safari.', 'Tippe auf Teilen und dann auf „Zum Home-Bildschirm“. Jetzt liegt das neue Symbol neben dem alten.', 'Öffne das neue Symbol, füge die Einrichtung in das erste Feld ein und melde dich an.', 'Lösche das alte Symbol erst, wenn das neue funktioniert.'] : ['Öffne die App einmal und schließe sie wieder. Chrome bietet das neue Symbol meist nach ein bis zwei Tagen an, dann tippst du auf „Aktualisieren“.', 'Schneller geht es so: Öffne die Adresse dieser App in Chrome.', 'Entferne das alte Symbol. Fragt das Handy, ob auch Daten gelöscht werden sollen, wähle das nicht aus.', 'Tippe in Chrome im Menü auf „Zum Startbildschirm hinzufügen“.', 'Fragt die App nach der Einrichtung, fügst du die kopierte Zeile in das erste Feld ein. Kopiere sie dafür vorher unten.'];
    return ['Symbol erneuern', html`<div class="feld gk"><img class="logo" src="logo-192.png" alt="Neues Symbol"><p>So sieht das neue Symbol aus. ${apple ? 'Das iPhone tauscht es nicht von selbst aus.' : 'Chrome tauscht es mit etwas Verzögerung aus.'}</p></div><div class="feld weg nr">${S.map((s, i) => html`<div class="fertig"><i>${i + 1}</i><span>${s}</span></div>`)}</div>${LOKAL ? '' : html`<button class="haupt" data-mit>${ic('kopie')}Einrichtung kopieren</button><p class="leise klein">Kopiert wird der Lesezugang dieser App. Er öffnet nur die verschlüsselte Datei, dein Passwort ist nicht dabei. Füge ihn nirgends sonst ein.</p>`}`];
  },
};

// ---------- Immobilien ----------
const LF = { nah: '', ort: '', sort: 'rang', bis: 25 }, SF = { w: 'preis', alle: 0 }, KF = { w: 'alle' };
const gefiltert = () => { const s = { rang: i => i.nr, abstand: i => i.sonder ? 102 : i.abstand ?? 101, preis: i => i.preis, qm: i => i.preis / i.flaeche, cf: i => -(i.cf ?? -1e6) }[LF.sort]; return inserate().filter(i => (!LF.nah || nah(i) === LF.nah) && (!LF.ort || i.ort === LF.ort)).sort((a, b) => s(a) - s(b)) };
const OW = { preis: ['Preis je m²', 2, v => eur(v)], rendite: ['Bruttorendite', 3, v => n(v, 1) + ' %'], abstand: ['Abstand zum Ziel', 4, v => n(v) + ' %'], zahl: ['Inserate', 1, v => n(v)], zeit: ['Tage am Markt', 5, v => n(v)], senkung: ['Preissenkungen', 6, v => n(v)] };
const wissen = k => D.wissen?.[k], mk = (o, k) => wissen(o)?.makro?.find(m => m.k === k);
const ortKarte = o => html`<a class="ortk" href="#immo/o/${encodeURIComponent(o.ort)}"><div><b>${o.ort}</b><small>${n(o.zahl)} ${o.zahl === 1 ? 'Inserat' : 'Inserate'}${mk(o.ort, 'Einwohner') ? `, ${n(mk(o.ort, 'Einwohner').werte.at(-1))} Einwohner` : ''}</small></div><div class="fu" data-fu="${o.ort}"></div><div class="rechts num"><b>${eur(o.jetzt[2])}</b><small>je m²</small></div>${ic('rechts')}</a>`;
const ortFunken = () => $$('[data-fu]').forEach(e => { const o = D.markt.orte.find(o => o.ort === e.dataset.fu); if (o.verlauf.length > 1) e.innerHTML = funken(o.verlauf.map(v => v[2]), FARBEN[0], 80, 30) });
const projektZeile = (p, i) => zeile(`#immo/p/${i}`, 'rechnen', p.name, `${p.ort || ''} · ${p.status}`, eur(p.preis));
const zuListe = (f = {}) => { Object.assign(LF, { nah: '', ort: '', sort: 'rang', bis: 25 }, f); geh('#immo/liste') };
const balken = (l, f, ziel) => { const hoch = Math.max(...l.map(x => Math.abs(x[1])), 1e-9); return html`<div class="feld vert orte">${l.map(([k, v]) => html`<a href="${ziel(k)}"><span>${k}</span><i><u data-farbe="${v < 0 ? '#e76624' : FARBEN[0]}" data-breite="${100 * Math.abs(v) / hoch}"></u></i><b class="num">${f(v)}</b></a>`)}</div>` };
// Alle Kennzahlen, nach denen sich Orte vergleichen lassen: eigene Messung, Lage und Makrodaten
const kennzahlen = () => {
  const K = Object.entries(OW).slice(0, 5).map(([k, [l, s, f]]) => ({ k, l, f, w: D.markt.orte.map(o => [o.ort, s === 1 ? o.zahl : o.jetzt[s]]) }));
  return [...K.map(k => ({ ...k, w: k.w.filter(([, v]) => v != null).sort((a, b) => k.k === 'abstand' ? a[1] - b[1] : b[1] - a[1]) })).filter(k => k.w.length), ...ortsKennzahlen(D.wissen)];
};
const entwuerfe = {};
const immo = {
  start() {
    const m = D.markt; if (!m) return html`<p class="leise">Die Marktbeobachtung erscheint nach der nächsten Übertragung vom PC.</p>`;
    const A = (D.anfragen || []).filter(a => a.status !== 'Erledigt');
    nach(() => $$('[data-n]').forEach(b => b.onclick = () => zuListe({ nah: b.dataset.n })));
    return html`${m.baut && html`<p class="hinweis">Der Bestand wird noch aufgebaut. Zahlen je Ort sind bis dahin unvollständig.</p>`}
      <div class="kacheln">${kachel('Bruttorendite', pct(m.mitte.brutto), 'mittlerer Wert')}${kachel('Inserate', n(m.gesamt), `in ${n(m.orte.filter(o => o.zahl).length)} Orten`)}${kachel('Preis je m²', eur(m.mitte.qm), `mittlerer Preis ${eur(m.mitte.preis)}`)}${kachel('Cashflow im Monat', eur(m.mitte.cf), 'nach Steuern, mittlerer Wert', ton(m.mitte.cf))}</div>
      <div class="module">${modul('#immo/karte', 'karte', 'Karte', 'Alle Inserate auf einen Blick')}${modul('#immo/stat', 'steigt', 'Statistiken', `${n(m.orte.length)} Orte im Vergleich`)}${modul('#immo/liste', 'stern', 'Objekte', 'Nach Note sortiert')}${modul('#immo/anfragen', 'brief', 'Anfragen', A.length ? `${n(A.length)} laufen` : 'Entwurf in Sekunden')}</div>
      ${D.projekte.length ? html`<h2>Projekte</h2><div class="feld zlf">${D.projekte.map(projektZeile)}</div>` : ''}
      <div class="reihe"><h2>Beste Objekte</h2><a class="knopf kl" href="#immo/liste">Alle ansehen</a></div>${inserate().slice(0, 3).map(objekt)}
      <h2>Abstand zum Ziel</h2><p class="leise klein">So viel müsste der Preis sinken, damit der Cashflow nach Steuern nicht negativ ist. Antippen zeigt die Inserate.</p>
      <div class="feld vert">${Object.entries(NAH).filter(([k]) => m.je[k]).map(([k, [l, c]]) => html`<button data-n="${k}"><span>${l}</span><i><u data-farbe="${c}" data-breite="${100 * m.je[k] / Math.max(...Object.values(m.je))}"></u></i><b class="num">${n(m.je[k])}</b></button>`)}</div>`;
  },
  karte() {
    const alle = inserate().filter(i => i.lat), l = alle.filter(i => KF.w === 'alle' || (KF.w === 'nah' ? ['ziel', 'nah'].includes(nah(i)) : i.rang >= 60));
    chipsNach((_, v) => KF.w = v);
    nach(() => {
      const el = $('.lk'), blatt = $('.lkb'), vorn = new Set(l.filter(i => !i.sonder).slice(0, 30).map(i => i.nr)), je = {}; l.forEach(i => (je[i.ort] ??= []).push(i));
      const orte = Object.entries(je).map(([ort, x]) => ({ ort, lat: mitte(x.map(i => i.lat)), lon: mitte(x.map(i => i.lon)) })), zu = () => { blatt.hidden = true; blatt.innerHTML = '' };
      if (!l.length) return;
      karte(el, { objekte: l.map((i, r) => ({ ...i, id: i.nr, art: 'inserat', name: wo(i), farbe: NAH[nah(i)][1], gross: vorn.has(i.nr), top: r < 6, score: i.rang, schild: `${n(i.preis / 1000)} T€` })), orte, region: orte.map(o => [o.lat, o.lon]),
        auf: o => { setze(blatt, html`<button data-x aria-label="Schließen">${ic('x')}</button>${objekt(inserate()[o.id])}`); blatt.hidden = false; farben(); $('[data-x]', blatt).onclick = zu } });
      el.addEventListener('pointerdown', e => { if (!e.target.closest('.knoten,button,a')) zu() });
    });
    return ['Karte', html`${chips('k', [['alle', `Alle ${n(alle.length)}`], ['nah', 'Nah am Ziel'], ['note', 'Note ab 60']], KF.w)}<div class="lkf">${l.length ? '' : html`<p class="leise">Keine Inserate mit dieser Auswahl.</p>`}<div class="lk"></div><div class="lkb" hidden></div></div><div class="leg">${Object.values(NAH).slice(0, 4).map(([t, c]) => html`<span><i data-farbe="${c}"></i>${t}</span>`)}</div><p class="leise klein">Portale nennen selten die Adresse. Die Punkte liegen rund um die Mitte des Orts oder Stadtteils.</p>`];
  },
  stat() {
    const m = D.markt, K = kennzahlen(), k = K.find(k => k.k === SF.w) || K[0], O = [...m.orte].sort((a, b) => b.zahl - a.zahl), W = m.orte.filter(o => o.jetzt[2] && o.jetzt[3] && o.zahl > 2);
    nach(() => { ortFunken(); $('[data-f=w]').onchange = e => { SF.w = e.target.value; SF.alle = 0; zeig(1) }; $$('[data-alle]').forEach(b => b.onclick = () => { SF[b.dataset.alle] ^= 1; zeig(1) }); $$('[data-w]').forEach(c => c.onclick = () => geh('#immo/o/' + encodeURIComponent(c.dataset.w))) });
    return ['Statistiken', html`<div class="feld gitter"><b class="mittel">Orte im Vergleich</b>${aus('w', K.map(k => [k.k, k.l]), k.k, 'Kennzahl')}</div>${balken(SF.alle ? k.w : k.w.slice(0, 10), k.f, o => '#immo/o/' + encodeURIComponent(o))}${k.w.length > 10 ? html`<button data-alle="alle">${SF.alle ? 'Weniger anzeigen' : `Alle ${k.w.length} Orte`}</button>` : ''}
      ${W.length > 3 ? html`<h2>Preis und Rendite</h2><p class="leise klein">Rechts teurer, oben mehr Rendite. Je größer der Punkt, desto mehr Inserate. Antippen öffnet den Ort.</p><div class="feld eng">${new Roh(wolke(W.map(o => ({ x: o.jetzt[2], y: o.jetzt[3], g: o.zahl, name: o.ort, farbe: FARBEN[0] })), { W: 360, H: 300, fx: v => n(v), fy: v => n(v, 1) + ' %', tx: 'Preis je m² in €', ty: 'Bruttorendite' }))}</div>` : ''}
      <h2>Alle Orte</h2><div class="feld zlf">${(SF.orte ? O : O.slice(0, 12)).map(ortKarte)}</div>${O.length > 12 ? html`<button data-alle="orte">${SF.orte ? 'Weniger anzeigen' : `Alle ${O.length} Orte`}</button>` : ''}`];
  },
  liste() {
    const l = gefiltert(), orte = [...new Set(inserate().map(i => i.ort))].sort((a, b) => a.localeCompare(b, 'de'));
    nach(() => { $$('[data-f]').forEach(s => s.onchange = () => { LF[s.dataset.f] = s.value; LF.bis = 25; zeig(1) }); const m = $('[data-mehr]'); if (m) m.onclick = () => { LF.bis += 40; zeig(1) } });
    return ['Objekte', html`<div class="filter">${aus('nah', [['', 'Jeder Abstand'], ...Object.entries(NAH).map(([k, [t]]) => [k, t])], LF.nah, 'Abstand')}${aus('ort', [['', 'Alle Orte'], ...orte.map(o => [o, o])], LF.ort, 'Ort')}${aus('sort', [['rang', 'Beste Note zuerst'], ['abstand', 'Nächste am Ziel zuerst'], ['preis', 'Günstigste zuerst'], ['qm', 'Niedrigster Preis je m²'], ['cf', 'Höchster Cashflow']], LF.sort, 'Sortierung')}</div>
      <p class="leise klein">${n(l.length)} Inserate${D.markt.gesamt > IN.length ? `. Hier sind die ${n(IN.length)} besten von ${n(D.markt.gesamt)} dabei. Alle stehen am PC` : ''}. Die Note verbindet Zahlen, Lage und Verlässlichkeit der Angaben. Kleine abgelegene Orte kommen nicht nach oben.</p>${l.slice(0, LF.bis).map(objekt)}${l.length ? '' : html`<p class="leise">Kein Inserat passt zum Filter.</p>`}${l.length > LF.bis ? html`<button data-mehr>Weitere anzeigen</button>` : ''}`];
  },
  i(nr) {
    const i = inserate()[+nr]; if (!i) return null; const h = i.hinweis != null && D.markt.hinweise[i.hinweis], g = i.gebot;
    return [wo(i), html`<p>${i.titel}</p><div class="feld gk"><div class="fl"><p class="gross num">${eur(i.preis)}</p><p class="leise">${n(i.flaeche)} m² · ${eur(i.preis / i.flaeche)} je m²</p></div>${note(i.rang, 'gr')}</div>
      <div class="knoepfe">${extern(i.url, 'Inserat')}<a class="knopf haupt" href="#immo/e/${i.nr}">${ic('brief')}Anfragen</a></div>
      ${i.teile && html`<h2>Note${i.info?.[0] === 'vorlaeufig' ? ', vorläufig' : ''}</h2><div class="feld vert lang">${Object.entries(i.teile).map(([k, v]) => html`<div><span>${{ Wirtschaftlichkeit: 'Zahlen' }[k] || k}</span><i><u data-farbe="${FARBEN[0]}" data-breite="${v ?? 0}"></u></i><b class="num">${v ?? '–'}</b></div>`)}</div>`}${i.gruende?.length ? html`<ul class="feld gruende">${i.gruende.map(t => html`<li>${t}</li>`)}</ul>` : ''}
      <h2>Zum Inseratspreis</h2><div class="feld">${liste([['Cashflow im Monat', paar(i.cf_vor, i.cf, eur)], ['Cash-on-Cash Yield', paar(i.coc_vor, i.coc, pct)], ['IRR', paar(i.irr_vor, i.irr, pct)], ['Cap Rate', pct(i.cap)], ['Bruttorendite', i.brutto && pct(i.brutto)], ['Equity', eur(i.equity)]])}<p class="leise klein">Jeweils vor / nach Steuern.</p></div>
      ${g?.[0] ? html`<h2>Möglicher Angebotspreis</h2><div class="feld">${liste([['Preis', html`<b>${eur(g[0])}</b>`], ['Nachlass zum Inserat', pct(g[1])], ['Einschätzung', g[2]], ['Cashflow im Monat', paar(g[3], g[4], eur)]])}</div>` : ''}
      <h2>Eckdaten</h2><div class="feld">${liste([['Zimmer', i.zimmer && n(i.zimmer, i.zimmer % 1 ? 1 : 0)], ['Baujahr', i.baujahr], ['Kaltmiete', i.miete ? eur(i.miete) : 'nicht genannt, geschätzt'], ['Anbieter', i.anbieter], ['Online seit', i.seit && dat(i.seit)], ['Status', i.status]])}${h && html`<p class="leise klein">${h}</p>`}</div><a class="knopf" href="#immo/o/${encodeURIComponent(i.ort)}">${ic('ort')}Markt in ${i.ort}</a>`];
  },
  o(roh) {
    const [ort, teil] = decodeURIComponent(roh).split('|'), o = D.markt.orte.find(o => o.ort === ort), eigen = !teil || wissen(`${ort}|${teil}`), w = wissen(teil && eigen ? `${ort}|${teil}` : ort); if (!o && !w) return null;
    const l = inserate().filter(i => i.ort === ort && (!teil || i.stadtteil === teil)), f = l.filter(i => !i.sonder), j = teil || !o ? ['', l.length, mitte(f.map(i => i.preis / i.flaeche)), (v => v && v * 100)(mitte(f.filter(i => i.miete).map(i => i.brutto))), mitte(f.map(i => i.abstand)), null, null, 0] : o.jetzt, v = !teil && o?.verlauf || [];
    if (v.length) FELD.ort = { tage: v.map(v => v[0]), H: 210, modi: Object.entries(OW).map(([k, [t, s, f]]) => ({ k, l: t, fmt: f, neutral: 1, reihen: [{ name: t, farbe: FARBEN[0], werte: v.map(v => v[s]) }] })) };
    const T = teil ? [] : [...new Set([...inserate().filter(i => i.ort === ort && i.stadtteil && i.stadtteil !== ort).map(i => i.stadtteil), ...Object.values(D.wissen || {}).filter(x => x.ort === ort && x.stadtteil).map(x => x.stadtteil)])].map(t => { const x = inserate().filter(i => i.ort === ort && i.stadtteil === t); return { t, x, w: wissen(`${ort}|${t}`) } }).sort((a, b) => b.x.length - a.x.length);
    const s = teil && eigen ? `${ort}|${teil}` : ort;
    return [teil ? `${teil}, ${ort}` : ort, html`${eigen ? w?.kurz && html`<p>${w.kurz}</p>` : html`<p class="hinweis">Für diesen Stadtteil gibt es keine eigenen Standortdaten. Lage, Kennzahlen und Einschätzung gelten für ganz ${ort}.</p>`}<div class="kacheln">${w?.lage_score != null && kachel('Lage', `${n(w.lage_score)} / 100`, 'je höher, desto besser')}${kachel('Inserate', n(l.length), j[7] ? `${n(j[7])} neu` : '')}${kachel('Preis je m²', eur(j[2]), 'mittlerer Wert')}${kachel('Bruttorendite', j[3] == null ? '–' : n(j[3], 1) + ' %', j[3] == null ? 'keine Miete genannt' : 'mit genannter Miete')}${kachel('Abstand zum Ziel', j[4] == null ? '–' : n(j[4]) + ' %', 'nötiger Abschlag')}${j[5] != null && kachel('Tage am Markt', n(j[5]), 'mittlerer Wert')}</div>
      ${makroGruppen(w?.makro).map(([g, l]) => html`<h2>${g}</h2><div class="kacheln">${l.map(m => kachel(m.k, einh(m)(m.werte.at(-1)), mText(m), '', `#immo/k/${encodeURIComponent(s)}/${m.i}`))}</div>`)}
      ${w?.text && html`<h2>Einschätzung</h2><div class="feld text">${String(w.text).split(/\n+/).map(t => html`<p>${t}</p>`)}${w.lage_grund && html`<p class="leise klein">${w.lage_grund}</p>`}</div>`}
      ${w?.treiber?.length ? html`<h2>Was für den Ort spricht</h2><ul class="feld gruende plus">${w.treiber.map(t => html`<li>${t}</li>`)}</ul>` : ''}${w?.risiken?.length ? html`<h2>Risiken</h2><ul class="feld gruende minus">${w.risiken.map(t => html`<li>${t}</li>`)}</ul>` : ''}
      ${v.length ? html`<h2>Verlauf der Inserate</h2><div class="feld" data-kv="ort"></div>` : teil ? '' : html`<p class="leise klein">Der Verlauf der Inserate erscheint, sobald eine zweite Messung vorliegt.</p>`}
      ${T.length ? html`<h2>Stadtteile</h2><div class="feld zlf">${T.map(({ t, x, w }) => zeile(`#immo/o/${encodeURIComponent(`${ort}|${t}`)}`, 'ort', t, `${n(x.length)} ${x.length === 1 ? 'Inserat' : 'Inserate'}${w?.lage_score != null ? `, Lage ${n(w.lage_score)}` : ''}`, x.length ? eur(mitte(x.map(i => i.preis / i.flaeche))) : '', x.length ? 'je m²' : ''))}</div>` : ''}
      ${neuigkeiten().some(x => x.orte?.includes(ort)) ? html`<h2>Meldungen</h2>${neuigkeiten().filter(x => x.orte?.includes(ort)).slice(0, 4).map(x => meldungKarte(x))}` : ''}
      ${l.length ? html`<h2>Beste Objekte</h2>${l.slice(0, 5).map(objekt)}${l.length > 5 && !teil ? html`<button data-ol="${ort}">Alle ${n(l.length)} Inserate</button>` : l.slice(5, 40).map(objekt)}` : ''}
      ${w?.quellen?.length ? html`<h2>Quellen</h2><div class="feld text klein">${w.quellen.map(q => html`<p>${link(q.url) ? html`<a href="${q.url}" target="_blank" rel="noopener noreferrer">${q.name || q.url}</a>` : q.name}</p>`)}</div>` : ''}`];
  },
  k(rest) {
    const [s, nr] = rest.split('/'), key = decodeURIComponent(s), w = wissen(key), m = w?.makro?.[+nr]; if (!m) return null; const f = einh(m), V = kennzahlen().find(k => k.k === m.k);
    if (m.werte.length > 1) FELD.makro = { ...makroChart(m, FARBEN[0], FARBEN[6]), H: 220 };
    const p = V && !w.stadtteil ? V.w.findIndex(([o]) => o === w.ort) + 1 : 0;
    return [m.k, html`<div class="feld"><p class="gross num">${f(m.werte.at(-1))}</p><p class="leise">${w.stadtteil || w.ort}, ${mText(m)}</p></div>${m.werte.length > 1 ? html`<div class="feld" data-kv="makro"></div>` : ''}${m.hinweis && html`<p class="leise klein">${m.hinweis}</p>`}
      ${p && V.w.length > 1 ? html`<h2>Im Vergleich: Platz ${p} von ${V.w.length}</h2>${balken(V.w.slice(0, 15), V.f, o => '#immo/o/' + encodeURIComponent(o))}` : ''}<p class="leise klein">Quelle: ${link(m.url) ? html`<a href="${m.url}" target="_blank" rel="noopener noreferrer">${m.quelle || 'öffnen'}</a>` : m.quelle || 'nicht genannt'}</p>`];
  },
  anfragen() {
    const A = (D.anfragen || []).map((a, i) => ({ ...a, i })), G = STAND.map(s => [s, A.filter(a => a.status === s)]).filter(([, l]) => l.length), schon = new Set(A.map(a => a.inserat_id)), name = a => { const i = inserate().find(i => i.id === a.inserat_id); return i ? `${wo(i)}, ${n(i.flaeche)} m²` : a.betreff };
    return ['Anfragen', html`${G.map(([s, l]) => html`<h2>${s}</h2><div class="feld zlf">${l.map(a => zeile(`#immo/a/${a.i}`, 'brief', name(a), `${ARTEN[a.art]?.[0] || 'Anfrage'}${a.verschickt_am ? ` · ${dat(a.verschickt_am)}` : ''}`, ''))}</div>`)}
      <h2>${A.length ? 'Weitere Kandidaten' : 'Vorschläge'}</h2><p class="leise klein">Die besten Objekte ohne Anfrage. „Anfragen“ öffnet einen fertigen Entwurf, den du anpassen und kopieren kannst. Verschickt wird nichts von selbst.</p>${inserate().filter(i => !i.sonder && !schon.has(i.id) && i.status !== 'reserviert').slice(0, 6).map(objekt)}`];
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
    return ['Anfrage entwerfen', html`<p class="leise">${wo(i)}, ${n(i.flaeche)} m², ${eur(i.preis)}</p>${aus('art', Object.entries(ARTEN).map(([k, [l]]) => [k, l]), e.art, 'Art der Nachricht')}${e.art === 'absage' ? '' : html`<div class="chips um">${FRAGEN.map(([k, l]) => html`<button data-fr="${k}" class="${e.wahl.includes(k) ? 'an' : ''}" aria-pressed="${e.wahl.includes(k)}">${l}</button>`)}</div>`}
      <div class="feld gitter"><b>${t.betreff}</b><textarea aria-label="Text">${e.text}</textarea></div>${schreibKnoepfe(i)}<p class="leise klein">${e.art === 'preis' ? 'Der Betrag ist der höchste Preis in deinem Rahmen. Prüfe ihn, bevor du ihn nennst. ' : ''}Du verschickst selbst über das Portal. Entwürfe vom Handy werden nicht gespeichert, am PC schon.${D.absender?.name ? '' : ' Deinen Namen trägst du am PC unter Anfragen ein.'}</p>`];
  },
  p(nr) {
    const p = D.projekte[+nr]; if (!p) return null; const S = ['Prüfung', 'Anfrage', 'Besichtigung', 'Finanzierung', 'gekauft'], j = S.indexOf(p.status);
    return [p.name, html`<div class="feld"><p class="gross num">${eur(p.preis)}</p><p class="leise">Kaufpreis im Modell${p.flaeche ? `, ${n(p.flaeche)} m² in ${p.ort}` : ''}</p></div>${extern(p.url, 'Inserat öffnen', 'knopf haupt')}
      <h2>Stand</h2><div class="feld weg">${S.map((s, i) => html`<div class="${i < j ? 'fertig' : i === j ? 'jetzt' : ''}"><i></i><span>${s}</span><small>${p.schritte?.[s] ? dat(p.schritte[s]) : !i && p.seit ? dat(p.seit) : i === j ? 'aktuell' : ''}</small></div>`)}</div>
      ${p.irr !== undefined ? html`<h2>Kennzahlen</h2><div class="feld">${liste([['Cashflow im Monat', paar(p.cf_monat_vor, p.cf_monat, eur)], ['Cash-on-Cash Yield', paar(p.coc_vor, p.coc, pct)], ['IRR', paar(p.irr_vor, p.irr, pct)], ['Cap Rate', pct(p.cap)], ['Equity', eur(p.equity)], ['Kredit', eur(p.kredit)]])}<p class="leise klein">Jeweils vor / nach Steuern.</p></div>` : ''}`];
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

// ---------- To-dos ----------
const aIcon = a => /freistell/i.test(a.titel) ? 'schild' : /nachfassen|antwort|verschicken/i.test(a.titel) ? 'brief' : /bescheinigung|ablegen|beleg/i.test(a.titel) ? 'ordner' : a.bereich === 'Steuern' ? 'blatt' : a.bereich === 'Immobilien' ? 'haus' : a.bereich === 'Portfolio' ? 'folio' : 'check';
const frist = d => { if (!d) return ['', '']; const t = Math.round((Date.parse(d + 'T12:00') - Date.now()) / 864e5); return t < 0 ? [`seit ${n(-t)} Tagen fällig`, 'schlecht'] : t === 0 ? ['heute', 'warn'] : t < 60 ? [`in ${n(t)} ${t === 1 ? 'Tag' : 'Tagen'}`, t < 15 ? 'warn' : ''] : [`in ${n(t / 30.4)} Monaten`, ''] };
const quellen = t => String(t).split(/(https:\/\/[^\s)]+)/).map((s, i) => i % 2 ? html`<a href="${s}" target="_blank" rel="noopener noreferrer">${s.replace(/^https:\/\/(www\.)?/, '').split('/')[0]}</a>` : s);
const todos = {
  start() {
    const A = (D.todos || []).map((a, i) => ({ ...a, i })), B = ['Immobilien', 'Portfolio', 'Steuern'], rest = A.filter(a => !B.includes(a.bereich));
    return html`<div class="kacheln drei">${B.map(b => kachel(b, n(A.filter(a => a.bereich === b).length), 'offen'))}</div>${[...B.map(b => [b, A.filter(a => a.bereich === b)]), ['Weitere', rest]].filter(([, l]) => l.length).map(([b, l]) => html`<h2>${b}</h2><div class="feld zlf">${l.map(a => { const [t, k] = frist(a.faellig); return zeile(`#todos/a/${a.i}`, aIcon(a), a.titel, a.faellig ? dat(a.faellig) : 'ohne festen Termin', html`<span class="klein ${k}">${t}</span>`) })}</div>`)}${A.length ? '' : html`<div class="feld leer"><i class="zi">${ic('check')}</i><b class="mittel">Alles erledigt</b><p class="leise">Neue Punkte entstehen von selbst, sobald ein Projekt, eine Anfrage oder eine Anlage etwas von dir braucht.</p></div>`}`;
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
const meldungKarte = (x, nr) => html`<a class="meld" href="#insights/n/${x.nr}"><div class="mb">${platz(nr)}${new Roh(motiv(x.thema, x.titel))}</div><div><small>${x.thema} · ${dat(x.datum)}</small><b>${x.titel}</b></div></a>`;
const meldungGross = (x, nr) => html`<a class="meld gross_" href="#insights/n/${x.nr}"><div class="mb">${platz(nr)}${new Roh(motiv(x.thema, x.titel))}<em>${x.thema}</em></div><div><small>${x.quelle} · ${dat(x.datum)}</small><b>${x.titel}</b><p>${x.zusammenfassung}</p></div></a>`;
const wichtigste = l => l.map((x, i) => i ? meldungKarte(x, i + 1) : meldungGross(x, 1));
const LANG = [['3M', 92], ['1J', 366], ['5J', 1827], ['Max', 1e6]];
const insights = {
  start() {
    const R = (D.reihen || []).map((r, i) => ({ ...r, i })), G = [...new Set(R.map(r => r.gruppe))], g = G.includes(GF.g) ? GF.g : G[0], l = R.filter(r => r.gruppe === g), z = (D.bauzinsen || []).filter(z => z.ltv === 80), N = neuigkeiten(), farbe = r => FARBEN[Math.max(0, l.findIndex(x => x.i === r.i)) % 8];
    if (l.length) FELD.markt = { ...gruppenChart(g, l, farbe), H: 240, zeiten: LANG, wahl: GW[g] ??= { zeit: '5J' } };
    chipsNach((_, w) => GF.g = w); nach(() => $$('[data-rf]').forEach(e => { const r = R[+e.dataset.rf]; e.innerHTML = funken(kurzWerte(r, 60), farbe(r), 90, 30) }));
    return html`${N.length ? html`<div class="reihe"><h2>Top 3 News</h2><a class="knopf kl" href="#insights/news">Alle ${n(N.length)}</a></div>${wichtigste(newsFolge(N).top)}` : ''}
      ${G.length ? html`<h2>Charts</h2>${G.length > 1 ? chips('g', G.map(g => [g, g]), g) : ''}<div class="feld" data-kv="markt"></div><div class="feld zlf">${l.map(r => { const s = seitJahr(r); return html`<a class="ortk" href="#insights/r/${r.i}"><div><b>${r.kurz}</b><small>${s ? `1 Jahr: ${s.text}` : zeitpunkt(r)(r.tage.at(-1))}</small></div><div class="fu" data-rf="${r.i}"></div><div class="rechts num"><b>${rf(r)(r.werte.at(-1))}</b></div>${ic('rechts')}</a>` })}</div>` : ''}
      ${z.length ? html`<h2>Bauzinsen heute</h2><div class="zinsen">${z.map(z => html`<a href="#insights/z"><small>${z.jahre} Jahre</small><b class="num">${n(z.wert, 2)} %</b></a>`)}</div><p class="leise klein">Effektivzins bei 80 % Beleihung, Stand ${dat(z[0].datum)}. Antippen zeigt andere Beleihungen.</p>` : ''}`;
  },
  news() {
    const N = neuigkeiten(), T = [...new Set(N.map(x => x.thema))], l = N.filter(x => !NF.t || x.thema === NF.t), { top, rest } = newsFolge(l); chipsNach((_, v) => { NF.t = v; NF.mehr = 6 }); nach(() => { const m = $('[data-mehr]'); if (m) m.onclick = () => { NF.mehr += 6; zeig(1) } });
    return ['News', html`${T.length > 1 ? chips('t', [['', 'Alle'], ...T.map(t => [t, t])], T.includes(NF.t) ? NF.t : '') : ''}${top.length ? html`<h2>Das Wichtigste</h2>${wichtigste(top)}` : ''}${rest.length ? html`<h2>Weitere Meldungen</h2>${rest.slice(0, NF.mehr).map(x => meldungKarte(x))}${rest.length > NF.mehr ? html`<button data-mehr>Weitere ${n(Math.min(6, rest.length - NF.mehr))} anzeigen</button>` : ''}` : ''}${l.length ? '' : html`<p class="leise">Noch keine Meldungen.</p>`}`];
  },
  n(nr) {
    const N = neuigkeiten(), x = N[+nr]; if (!x) return null; const F = newsFolge(N), A = [...F.top, ...F.rest], i = A.indexOf(x), V = newsVerlauf(x, N), r = newsReihe(x, D.reihen); if (r) FELD.news = { ...reihenChart(r, FARBEN[0]), H: 210, zeiten: LANG, wahl: { zeit: '5J' } };
    nach(() => $$('[data-nw]').forEach(b => b.onclick = e => { e.preventDefault(); history.replaceState(history.state, '', b.getAttribute('href')); zeig() }));
    const O = (x.orte || []).filter(o => D.markt?.orte.some(m => m.ort === o));
    return [x.thema, html`<div class="mb hoch">${new Roh(motiv(x.thema, x.titel))}</div><p class="leise klein">${x.quelle} · ${dat(x.datum)}</p><b class="mittel">${x.titel}</b><div class="feld text">${String(x.zusammenfassung || '').split(/\n+/).map(t => html`<p>${t}</p>`)}</div>${x.bedeutung && html`<h2>Was das für dich heißt</h2><div class="feld text akzent"><p>${x.bedeutung}</p></div>`}${extern(x.url, `Originalquelle: ${x.quelle}`, 'knopf haupt')}${O.length ? html`<h2>Betroffene Orte</h2><div class="chips um">${O.map(o => html`<a class="knopf kl" href="#immo/o/${encodeURIComponent(o)}">${o}</a>`)}</div>` : ''}${V.length > 1 || r ? html`<h2>So hat es sich entwickelt</h2>` : ''}${r ? html`<div class="feld" data-kv="news"></div><p class="leise klein">${r.name}. Quelle: ${r.quelle}. ${einheitText(r) ? einheitText(r) + '. ' : ''}Die Werte können von denen in der Meldung abweichen.</p>` : ''}${V.length > 1 ? html`<div class="nverl">${V.map(y => y === x ? html`<div class="an"><small>${dat(y.datum)}</small><b>${y.titel}</b></div>` : html`<a data-nw href="#insights/n/${y.nr}"><small>${dat(y.datum)}</small><b>${y.titel}</b></a>`)}</div>` : ''}<div class="zwei">${A[i - 1] ? html`<a class="knopf" data-nw href="#insights/n/${A[i - 1].nr}">Vorige</a>` : html`<span></span>`}${A[i + 1] ? html`<a class="knopf" data-nw href="#insights/n/${A[i + 1].nr}">Nächste${ic('rechts')}</a>` : ''}</div>`];
  },
  r(nr) {
    const r = D.reihen?.[+nr]; if (!r) return null; const f = rf(r), s = seitJahr(r);
    FELD.reihe = { ...reihenChart(r, FARBEN[0]), H: 260, zeiten: LANG };
    return [r.kurz, html`<p class="leise">${einheitText(r) || r.name}</p><div class="feld" data-kv="reihe"></div><div class="kacheln">${kachel('Aktuell', f(r.werte.at(-1)), zeitpunkt(r)(r.tage.at(-1)))}${s && kachel('Seit einem Jahr', s.text, '', r.einheit === '%' ? '' : ton(s.v))}</div>${r.text && html`<div class="feld text"><p>${r.text}</p></div>`}<p class="leise klein">Quelle: ${link(r.url) ? html`<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.quelle}</a>` : r.quelle}${r.nutzung ? `. ${r.nutzung}` : ''}</p>`];
  },
  z() {
    const z = D.bauzinsen || []; if (!z.length) return null;
    return ['Bauzinsen', html`${[...new Set(z.map(x => x.ltv))].map(b => html`<h2>${b} % Beleihung</h2><div class="feld">${liste(z.filter(x => x.ltv === b).map(x => [`${x.jahre} Jahre fest`, html`<b>${n(x.wert, 2)} %</b>`]))}</div>`)}<p class="leise klein">Effektivzins, Stand ${dat(z.map(x => x.datum).sort().at(-1))}. Beleihung heißt: Kredit im Verhältnis zum Kaufpreis.</p>`];
  },
};

// ---------- Rahmen ----------
const SEITEN = { start: ['Start', 'start', start, 'Investment'], immo: ['Immobilien', 'haus', immo], folio: ['Portfolio', 'folio', folio], todos: ['To-dos', 'check', todos], insights: ['Insights', 'steigt', insights, 'Market Insights'] };
const REITER = { immo: [['', 'Übersicht'], ['karte', 'Karte'], ['stat', 'Statistiken'], ['liste', 'Objekte'], ['anfragen', 'Anfragen']], insights: [['', 'Märkte'], ['news', 'News']] };
// Reihenfolge beim Wischen
const FLACH = ['start', 'immo', 'immo/karte', 'immo/stat', 'immo/liste', 'immo/anfragen', 'folio', 'todos', 'insights', 'insights/news'];
const WAHL = {}, ORT = new Map(); let danach = [], letzte = '';
const nach = f => danach.push(f), geh = h => location.hash = h;
// Farben und Breiten per Skript, weil die Seite keine eingebetteten Stile erlaubt
const farben = () => { $$('[data-farbe]').forEach(e => e.style.background = e.dataset.farbe); $$('[data-breite]').forEach(e => e.style.width = Math.max(2, e.dataset.breite) + '%'); $$('[data-wachs]').forEach(e => e.style.flexGrow = e.dataset.wachs); ringe() };
function zeig(bleib) {
  if (!D) return;
  const [r0, art, ...rest] = location.hash.slice(1).split('/'), r = SEITEN[r0] ? r0 : 'start', S = SEITEN[r][2], hier = location.hash || '#start', y = scrollY;
  if (!bleib && letzte && letzte !== hier) ORT.set(letzte, y);
  danach = []; Object.keys(FELD).forEach(k => delete FELD[k]);
  const fn = art && Object.hasOwn(S, art) && art !== 'start' ? S[art] : null, d = fn && (D.markt || r !== 'immo') ? fn(rest.join('/')) : null; if (art && !d) return history.replaceState(null, '', '#' + r), zeig();
  const R = REITER[r], flach = R && (!art || R.some(([k]) => k === art)), reiter = flach ? html`<div class="chips reiter">${R.map(([k, l]) => html`<a href="#${r}${k ? '/' + k : ''}" class="${k === (art || '') ? 'an' : ''}">${l}</a>`)}</div>` : '';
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
