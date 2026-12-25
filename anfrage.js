// Entwürfe für Anfragen aus Vorlagen und den Angaben im Inserat. Läuft ohne Netz und ohne KI, verschickt wird nichts.
export const ARTEN = {
  erst: ['Erste Anfrage', 'Interesse zeigen und fehlende Angaben erfragen'], unterlagen: ['Unterlagen anfordern', 'Protokolle, Abrechnungen und Verträge'], termin: ['Besichtigung', 'Termine vorschlagen lassen'],
  preis: ['Preis verhandeln', 'Angebot unter Vorbehalt nennen'], nachfassen: ['Nachfassen', 'Freundlich an die Anfrage erinnern'], absage: ['Absagen', 'Kurz und höflich beenden'],
};
export const STAND = ['Entwurf', 'Verschickt', 'Antwort da', 'Besichtigung', 'Erledigt'];
// Bausteine: Schlüssel, Beschriftung, Text im Schreiben, wann vorausgewählt
export const FRAGEN = [
  ['miete', 'Mietvertrag und Kaltmiete', 'die aktuelle Nettokaltmiete, den Mietbeginn und die letzte Mieterhöhung', i => !i.miete && i.vermietet !== 0],
  ['hausgeld', 'Hausgeld', 'die Höhe des Hausgelds, getrennt nach umlagefähigen und nicht umlagefähigen Kosten', i => i.hausgeld == null],
  ['ruecklage', 'Erhaltungsrücklage', 'den Stand der Erhaltungsrücklage', () => true],
  ['umlage', 'Sonderumlagen', 'beschlossene oder geplante Sanierungen und Sonderumlagen', () => true],
  ['protokolle', 'Protokolle der WEG', 'die Protokolle der letzten drei Eigentümerversammlungen', () => false],
  ['abrechnung', 'Wirtschaftsplan und Abrechnung', 'den aktuellen Wirtschaftsplan und die letzte Jahresabrechnung', () => false],
  ['teilung', 'Teilungserklärung', 'die Teilungserklärung mit Aufteilungsplan', () => false],
  ['grundbuch', 'Grundbuchauszug', 'einen aktuellen Grundbuchauszug', () => false],
  ['energie', 'Energieausweis und Heizung', 'den Energieausweis sowie Art und Baujahr der Heizung', () => false],
  ['baujahr', 'Baujahr und Zustand', 'das Baujahr und die letzten Modernisierungen', i => !i.baujahr],
  ['grund', 'Grund des Verkaufs', 'den Grund für den Verkauf', () => false],
];
const VOR = { erst: null, unterlagen: ['miete', 'hausgeld', 'ruecklage', 'umlage', 'protokolle', 'abrechnung', 'teilung', 'grundbuch', 'energie'], termin: [], preis: [], nachfassen: [], absage: [] };
export const vorwahl = (art, i) => VOR[art] || FRAGEN.filter(([, , , f]) => f(i)).map(f => f[0]);
const z = (v, d = 0) => new Intl.NumberFormat('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);

/* i: {ort, flaeche, zimmer, preis, miete, hausgeld, baujahr, vermietet, titel, nummer, anbieter}
   wahl: Schlüssel aus FRAGEN, gebot: Betrag für „Preis verhandeln“, absender: {name, telefon, email} */
export function entwurf(art, i, wahl, { gebot, absender = {} } = {}) {
  const was = `${i.zimmer ? `${z(i.zimmer, i.zimmer % 1 ? 1 : 0)}-Zimmer-Wohnung` : 'Wohnung'} in ${i.ort}`, daten = [i.flaeche && `${z(i.flaeche)} m²`, i.preis && `Kaufpreis ${z(i.preis)} €`].filter(Boolean).join(', '), objekt = `die ${was}${daten ? ` (${daten})` : ''}`;
  const punkte = FRAGEN.filter(f => wahl.includes(f[0])).map(f => `- ${f[2]}`), bitte = t => punkte.length ? `\n\n${t}\n${punkte.join('\n')}` : '';
  const T = {
    erst: [`Anfrage: ${was}`, `ich interessiere mich für ${objekt} als Kapitalanlage. Ist die Wohnung noch verfügbar?${bitte('Damit ich das Angebot prüfen kann, bitte ich um folgende Angaben, soweit vorhanden:')}\n\nWenn die Zahlen passen, würde ich mir die Wohnung gern ansehen.`],
    unterlagen: [`Unterlagen: ${was}`, `vielen Dank für die Informationen über ${objekt}.${bitte('Für die weitere Prüfung und die Finanzierung brauche ich noch:')}\n\nGern auch nach und nach, sobald Sie die Unterlagen haben.`],
    termin: [`Besichtigung: ${was}`, `ich würde mir ${objekt} gern ansehen. Wann wäre eine Besichtigung möglich? Bitte nennen Sie mir zwei oder drei Termine.${bitte('Vorab würden mir diese Angaben helfen:')}`],
    preis: [`Kaufpreis: ${was}`, `nach Prüfung der Zahlen bin ich weiterhin an ${objekt.replace(/ \(.*\)$/, '')} interessiert. Bei der heutigen Miete und den aktuellen Zinsen trägt sich die Wohnung für mich nur zu einem Kaufpreis von etwa ${gebot ? `${z(gebot)} €` : '[Betrag]'}. Das ist noch kein verbindliches Angebot. Besichtigung, Unterlagen und die Zusage der Bank stehen noch aus.\n\nKönnen Sie sich eine Einigung in dieser Größenordnung vorstellen?${bitte('Außerdem fehlen mir noch:')}`],
    nachfassen: [`Rückfrage: ${was}`, `vor einigen Tagen habe ich wegen ${objekt.replace(/^die/, 'der')} angefragt und noch keine Antwort erhalten. Ist die Wohnung noch verfügbar? Ich bin weiterhin interessiert.${bitte('Offen sind für mich noch:')}`],
    absage: [`Absage: ${was}`, `vielen Dank für Ihre Zeit. Nach Prüfung der Unterlagen habe ich mich gegen ${objekt.replace(/ \(.*\)$/, '')} entschieden.\n\nWenn Sie künftig ähnliche vermietete Wohnungen in der Region anbieten, freue ich mich über eine Nachricht.`],
  }[art];
  const gruss = [absender.name || '[Dein Name]', absender.telefon, absender.email].filter(Boolean).join('\n');
  return { betreff: T[0] + (i.nummer ? `, Objekt ${i.nummer}` : ''), text: `Guten Tag,\n\n${T[1]}\n\nMit freundlichen Grüßen\n${gruss}` };
}
