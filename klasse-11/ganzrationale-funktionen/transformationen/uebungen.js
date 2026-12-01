/* Seite "Transformationen ganzrationaler Funktionen"
   Eine Transformation ist { a, b, d, e } für g(x) = a · f(b · (x − d)) + e.
   In den Aufgaben kommt b nie zusammen mit d vor, und nie alle Transformationen auf einmal. */
"use strict";

const ZWEI_STUFEN = 3;

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const dez = (r) => ratDezimalText(r);
const zahl = (v) => ratDezimalText(rat(Math.round(v * 1000), 1000));
const punktText = (x, y) => `(${zahl(x)} | ${zahl(y)})`;
const artName = { H: "Hochpunkt", T: "Tiefpunkt" };

/* Ausgangsfunktionen mit Extrempunkten [x, y, Art] und Standardsymmetrie */
const GRUND = [
  { t: "x^3-3x", ext: [[-1, 2, "H"], [1, -2, "T"]], sym: "punkt" },
  { t: "-x^3+3x", ext: [[-1, -2, "T"], [1, 2, "H"]], sym: "punkt" },
  { t: "x^3-3x^2", ext: [[0, 0, "H"], [2, -4, "T"]], sym: null },
  { t: "x^3-6x^2+9x", ext: [[1, 4, "H"], [3, 0, "T"]], sym: null },
  { t: "x^4-2x^2+1", ext: [[-1, 0, "T"], [0, 1, "H"], [1, 0, "T"]], sym: "achse" },
  { t: "-x^4+2x^2", ext: [[-1, 1, "H"], [0, 0, "T"], [1, 1, "H"]], sym: "achse" }
].map((f) => ({ ...f, p: polyLesen(f.t) }));

// p(q(x)): für x das Polynom q einsetzen
const eingesetzt = (p, q) => p.reduce((s, c, i) => polyPlus(s, polyZahl(polyHoch(q, i), c)), [rat(0)]);
// p(x − d)
const verschoben = (p, d) => eingesetzt(p, [ratMinus(d), rat(1)]);
const innen = (t) => [ratMinus(ratMal(t.b, t.d)), t.b];
const gPoly = (f, t) => polyPlus(polyZahl(eingesetzt(f.p, innen(t)), t.a), [t.e]);
// Extrempunkte von g: (x : b + d | a · y + e), bei a < 0 wechselt die Art
const gExtrema = (f, t) => f.ext.map(([x, y, art]) => ({ x: x / ratWert(t.b) + ratWert(t.d), y: ratWert(t.a) * y + ratWert(t.e), art: ratWert(t.a) < 0 ? (art === "H" ? "T" : "H") : art }));

/* g als Ausdruck mit f, z. B. "−2 · f(x + 1) − 3" */
function fAusdruck(t, name = "g") {
  const a = t.a, betrag = dez(rat(Math.abs(a.z), a.n));
  const vorn = a.z < 0 ? "−" : "";
  const faktor = betrag === "1" ? "" : `${betrag} · `;
  const bText = t.b.z === t.b.n ? "" : t.b.z === -t.b.n ? "−" : dez(t.b);
  const innen = t.d.z === 0 ? `${bText}x` : `x ${t.d.z > 0 ? "−" : "+"} ${dez(rat(Math.abs(t.d.z), t.d.n))}`;
  const hinten = t.e.z === 0 ? "" : ` ${t.e.z > 0 ? "+" : "−"} ${dez(rat(Math.abs(t.e.z), t.e.n))}`;
  return `${name ? name + "(x) = " : ""}${vorn}${faktor}f(${innen})${hinten}`;
}
const fEingabe = (t) => fAusdruck(t, "").replace(/−/g, "-").replace(/ · /g, "").replace(/\s/g, "");

/* Liest "f(x-2)+1", "-2f(x+1)-3", "f(2x)+1", "f(-x)", "0,5*f(x)" oder "3+f(x-1)".
   Innen ist auch "2x-2" erlaubt (= 2(x − 1)). Liefert { a, b, d, e } oder null. */
function fLesen(text) {
  const t = text.toLowerCase().replace(/[−–]/g, "-").replace(/[\s*·]/g, "").replace(/^g\(x\)=/, "");
  const z = "\\d+(?:[.,]\\d+)?";
  const f = `f\\(([+-]?(?:${z})?)x([+-]${z})?\\)`;
  let m = new RegExp(`^([+-]?(?:${z})?)${f}([+-]${z})?$`).exec(t);
  let aText, bText, cText, eText;
  if (m) [, aText, bText, cText, eText] = m;
  else {
    m = new RegExp(`^([+-]?${z})([+-](?:${z})?)${f}$`).exec(t);
    if (!m) return null;
    [, eText, aText, bText, cText] = m;
  }
  const zahl = (s) => (s === "" || s === "+" ? rat(1) : s === "-" ? rat(-1) : ratLesen(s));
  const a = zahl(aText), b = zahl(bText), c = cText ? ratLesen(cText) : rat(0), e = eText ? ratLesen(eText) : rat(0);
  if (!a || !b || !c || !e || a.z === 0 || b.z === 0) return null;
  // b · x + c = b · (x − d) mit d = −c : b
  return { a, b, d: ratMinus(ratMal(c, rat(b.n, b.z))), e };
}

/* Zufällige Transformation. Stufe 1: nur verschieben (eine oder beide Richtungen).
   Stufe 2: Strecken und Spiegeln, einzeln oder mit einer oder zwei Verschiebungen, aber b nie mit d.
   Die Extrempunkte von g sollen im Bild liegen. */
const ARTEN = { 1: [["d"], ["e"], ["d", "e"], ["d", "e"]], 2: [["a"], ["b"], ["a", "d"], ["a", "e"], ["b", "e"], ["a", "d", "e"]] };
function zufallsAufgabe(stufe) {
  for (;;) {
    const f = wahl(GRUND), arten = wahl(ARTEN[stufe]);
    const t = { a: rat(1), b: rat(1), d: rat(0), e: rat(0) };
    if (arten.includes("a")) t.a = wahl([rat(-1), rat(-1), rat(2), rat(-2), rat(1, 2)]);
    if (arten.includes("b")) t.b = wahl([rat(-1), rat(-1), rat(2), rat(1, 2)]);
    if (arten.includes("d")) t.d = rat(zufall(1, 3) * wahl([1, -1]));
    if (arten.includes("e")) t.e = rat(zufall(1, 3) * wahl([1, -1]));
    const g = gPoly(f, t);
    // f(−x) kann bei symmetrischem f nichts ändern, dann taugt die Aufgabe nicht
    if (polyGleich(g, f.p)) continue;
    const ext = gExtrema(f, t);
    if (ext.every((p) => Math.abs(p.x) <= 4 && Math.abs(p.y) <= 4.5) && f.ext.every(([x, y]) => Math.abs(y) <= 4.5)) {
      return { f, t, g, ext };
    }
  }
}
// Koordinatensystem mit f gestrichelt und g farbig, Extrempunkte markiert
function bildFG(f, t, mitG = true) {
  const k = koordinatensystem(5, mitG ? "Graph von f gestrichelt und Graph von g" : "Graph von f");
  k.kurve((x) => polyWert(f.p, x), mitG ? "normal" : "g1");
  f.ext.forEach(([x, y]) => k.punkt(x, y, mitG ? "rand" : ""));
  if (mitG) {
    const g = gPoly(f, t);
    k.kurve((x) => polyWert(g, x), "g1");
    gExtrema(f, t).forEach((p) => k.punkt(p.x, p.y));
  }
  return k.bild;
}
const legende = () => el("p", { class: "legende" }, el("span", { class: "grau" }, "- - f"), el("span", { class: "g1" }, "— g"));

/* Übung 1: Transformation am Graphen ablesen und als g(x) = a · f(x − d) + e aufschreiben. */
uebung("ablesen", (stufe) => {
  const { f, t, g } = zufallsAufgabe(stufe);
  const feld = textFeld("g(x)", "term-feld");
  return {
    schluessel: f.t + fEingabe(t),
    inhalt: [absatz(`Der Graph von g entsteht aus dem Graphen von f. Schreibe g mit Hilfe von f auf.${stufe === 2 ? " Der Graph kann auch gestreckt oder gespiegelt sein, in y- oder in x-Richtung." : ""}`),
      bildFG(f, t), legende(), el("div", { class: "term-eingabe" }, "g(x) =", feld)],
    pruefe() {
      if (!feld.value.trim()) return { art: "offen", text: "Schreibe g mit f auf, zum Beispiel f(x-2)+1." };
      const e = fLesen(feld.value);
      if (!e) return { art: "offen", text: "Das kann ich nicht lesen. Schreibe zum Beispiel f(x-2)+1 oder -2f(x+1)-3." };
      if (polyGleich(gPoly(f, e), g)) return { art: "richtig", text: `Richtig! ${fAusdruck(t)}` };
      if (!ratGleich(e.d, t.d)) {
        if (ratGleich(e.d, ratMinus(t.d))) return { art: "falsch", text: "Prüfe die Richtung in der Klammer: f(x − 2) bedeutet 2 nach rechts, f(x + 2) bedeutet 2 nach links." };
        return { art: "falsch", text: "Prüfe die Verschiebung nach rechts oder links. Um wie viel liegt ein Extrempunkt von g rechts oder links vom entsprechenden Punkt von f?" };
      }
      if (!ratGleich(e.b, t.b)) return { art: "falsch", text: "Vergleiche die Abstände in x-Richtung: Liegen die Extrempunkte von g enger zusammen, weiter auseinander oder ist der Graph an der y-Achse gespiegelt? Das steht als Zahl vor dem x in der Klammer." };
      if (!ratGleich(e.a, t.a)) return { art: "falsch", text: "Die Verschiebung nach rechts oder links stimmt. Ist der Graph gespiegelt oder gestreckt? Vergleiche den Höhenunterschied zwischen Hoch- und Tiefpunkt bei f und bei g." };
      return { art: "falsch", text: "Prüfe die Verschiebung nach oben oder unten. Vergleiche die Höhe eines Extrempunkts von f mit dem entsprechenden Punkt von g." };
    },
    loese() {
      feld.value = fEingabe(t);
      return [fAusdruck(t)];
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Term von g in x aufstellen, ohne auszumultiplizieren. */
function eingesetztTeile(f, t) {
  const bText = t.b.z === -t.b.n ? "−" : dez(t.b);
  const basis = t.d.z !== 0 ? `(x ${t.d.z > 0 ? "−" : "+"} ${dez(rat(Math.abs(t.d.z), t.d.n))})` : t.b.z !== t.b.n ? `(${bText}x)` : "x";
  let teile = polyTeile(f.p).map((s) => (s === "x" ? basis : s));
  const betrag = dez(rat(Math.abs(t.a.z), t.a.n));
  if (t.a.z !== t.a.n) teile = [t.a.z < 0 ? "−" : "", betrag === "1" ? "" : betrag, "[", ...teile, "]"];
  if (t.e.z) teile.push(` ${t.e.z > 0 ? "+" : "−"} ${dez(rat(Math.abs(t.e.z), t.e.n))}`);
  return teile;
}
uebung("aufstellen", (stufe) => {
  const { f, t, g } = zufallsAufgabe(stufe);
  const feld = textFeld("Term", "term-feld");
  return {
    schluessel: f.t + fEingabe(t),
    inhalt: [absatz("Gib den Term von g in x an. Ausmultiplizieren musst du nicht."),
      el("div", { class: "angaben term-gross" }, polyBild(f.p), el("span", { class: "term" }, fAusdruck(t))),
      el("div", { class: "term-eingabe" }, "g(x) =", feld)],
    pruefe() {
      if (!feld.value.trim()) return { art: "offen", text: "Gib einen Term ein." };
      const e = polyLesen(feld.value);
      if (!e) return { art: "offen", text: "Diesen Term kann ich nicht lesen. Schreibe zum Beispiel (x-2)^3-3(x-2)+1." };
      if (polyGleich(e, g)) return { art: "richtig", text: ["Richtig! ", teileBild(eingesetztTeile(f, t), "g")] };
      const mit = (u) => polyGleich(e, gPoly(f, { ...t, ...u }));
      if (t.d.z && mit({ d: ratMinus(t.d) })) return { art: "falsch", text: `Bei ${fAusdruck(t, "")} setzt du (x ${t.d.z > 0 ? "−" : "+"} ${dez(rat(Math.abs(t.d.z), t.d.n))}) ein, das Vorzeichen bleibt wie in der Klammer.` };
      if (t.e.z && mit({ e: rat(0) })) return { art: "falsch", text: "Die Klammer stimmt. Hast du die Verschiebung nach oben oder unten vergessen?" };
      if (t.d.z && mit({ d: rat(0) })) return { art: "falsch", text: "Du hast die Verschiebung in der Klammer vergessen. Ersetze jedes x in f durch die Klammer." };
      if (t.b.z !== t.b.n && mit({ b: rat(1) })) return { art: "falsch", text: "Du hast die Zahl vor dem x in der Klammer vergessen. Setze für x überall die ganze Klammer ein, zum Beispiel (2x)." };
      if (t.a.z !== t.a.n && mit({ a: rat(1) })) return { art: "falsch", text: "Der Faktor vor f gehört zum ganzen Term von f. Setze eckige oder runde Klammern um den eingesetzten Term." };
      return { art: "falsch", text: "Ersetze jedes x im Term von f durch den Ausdruck aus f(…), mit Klammern. Multipliziere dann das Ganze mit dem Faktor vor f und addiere die Zahl dahinter." };
    },
    loese() {
      feld.value = teileEingabe(eingesetztTeile(f, t)).replace(/\[/g, "(").replace(/\]/g, ")");
      return [teileBild(eingesetztTeile(f, t), "g")];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: Wohin wandert ein Extrempunkt? Stufe 2: auch mit Spiegelung, dann die Art angeben. */
uebung("punkt", (stufe) => {
  const { f, t, ext } = zufallsAufgabe(stufe);
  const i = zufall(0, f.ext.length - 1);
  const [px, py, art] = f.ext[i], soll = ext[i];
  const fx = ratEingabe("x-Koordinate"), fy = ratEingabe("y-Koordinate");
  const artWahl = wahlKnoepfe([{ wert: "H", text: "Hochpunkt" }, { wert: "T", text: "Tiefpunkt" }]);
  return {
    schluessel: f.t + fEingabe(t) + i,
    inhalt: [absatz(`f hat den ${artName[art]} ${punktText(px, py)}. Welcher Extrempunkt von g entsteht daraus?`),
      el("div", { class: "angaben term-gross" }, polyBild(f.p), el("span", { class: "term" }, fAusdruck(t))),
      el("div", { class: "werte" }, zeile("Punkt (", fx.element, "|", fy.element, ")")),
      ...(stufe === 2 ? [el("div", { class: "vergleichszeile" }, "Er ist ein", artWahl.element)] : [])],
    pruefe() {
      const x = fx.lesen(), y = fy.lesen();
      if (!x || !y) return { art: "offen", text: "Trage beide Koordinaten ein." };
      if (stufe === 2 && artWahl.wert() === null) return { art: "offen", text: "Wähle noch, ob es ein Hoch- oder Tiefpunkt ist." };
      if (Math.abs(ratWert(x) - soll.x) > 1e-9) {
        if (Math.abs(ratWert(x) - (px - ratWert(t.d))) < 1e-9 && t.d.z) return { art: "falsch", text: "Prüfe die x-Koordinate: f(x − 2) verschiebt nach rechts, also wird 2 addiert." };
        if (Math.abs(ratWert(x) - px * ratWert(t.b)) < 1e-9 && t.b.z !== t.b.n) return { art: "falsch", text: "Prüfe die x-Koordinate: Bei f(b · x) wird die x-Koordinate durch b geteilt, nicht mit b multipliziert." };
        return { art: "falsch", text: "Prüfe die x-Koordinate: Sie ändert sich nur durch das, was in der Klammer bei f steht." };
      }
      if (Math.abs(ratWert(y) - soll.y) > 1e-9) return { art: "falsch", text: "Die x-Koordinate stimmt. Für die y-Koordinate rechnest du Faktor vor f mal alte y-Koordinate plus die Zahl hinten." };
      if (stufe === 2 && artWahl.wert() !== soll.art) return { art: "falsch", text: "Die Koordinaten stimmen. Wird der Graph an der x-Achse gespiegelt? Dann wird aus einem Hochpunkt ein Tiefpunkt." };
      return { art: "richtig", text: `Richtig! ${artName[soll.art]} ${punktText(soll.x, soll.y)}` };
    },
    loese() {
      fx.setzen(rat(Math.round(soll.x * 4), 4)); fy.setzen(rat(Math.round(soll.y * 2), 2));
      artWahl.setzen(soll.art);
      const xRechnung = t.b.z !== t.b.n ? `${zahl(px)} : ${zahl(ratWert(t.b))}` : `${zahl(px)} + ${zahl(ratWert(t.d))}`;
      return [`x: ${xRechnung} = ${zahl(soll.x)}, y: ${zahl(ratWert(t.a))} · ${zahl(py)} + ${zahl(ratWert(t.e))} = ${zahl(soll.y)}. ${artName[soll.art]} ${punktText(soll.x, soll.y)}`.replace(/\+ −/g, "− ").replace(/· −(\d[\d,]*)/g, "· (−$1)")];
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Aussagen über g. Die Wahrheit wird am Term von g geprüft. */
const nurGerade = (p) => polyKurz(p).every((c, i) => i % 2 === 0 || c.z === 0);
const nurUngerade = (p) => polyKurz(p).every((c, i) => i % 2 === 1 || c.z === 0);
const achseBei = (g, m) => nurGerade(verschoben(g, ratMinus(m)));
const punktBei = (g, m, n) => nurUngerade(polyPlus(verschoben(g, ratMinus(m)), [ratMinus(n)]));
const richtungText = (plus, minus) => `von links ${minus > 0 ? "oben" : "unten"} nach rechts ${plus > 0 ? "oben" : "unten"}`;
function aussagen(f, t, g, ext) {
  const liste = [];
  // Randverhalten
  const a = Math.sign(ratWert(polyLeit(g))), n = polyGrad(g);
  const plus = a, minus = n % 2 ? -a : a;
  liste.push(wahl([[`Der Graph von g verläuft ${richtungText(plus, minus)}.`, true], [`Der Graph von g verläuft ${richtungText(-plus, -minus)}.`, false]]));
  // Extrempunkt
  const p = wahl(ext), q = f.ext[ext.indexOf(p)];
  const varianten = [[p.x, p.y, p.art]];
  if (t.d.z) varianten.push([q[0] - ratWert(t.d), p.y, p.art]);
  if (t.b.z !== t.b.n && q[0] !== 0) varianten.push([q[0] * ratWert(t.b), p.y, p.art]);
  if (ratWert(t.a) < 0) varianten.push([p.x, p.y, q[2]]);
  if (t.e.z) varianten.push([p.x, ratWert(t.a) * q[1] - ratWert(t.e), p.art]);
  const [vx, vy, vart] = wahl(varianten);
  liste.push([`g hat einen ${artName[vart]} bei ${punktText(vx, vy)}.`, ext.some((e) => e.x === vx && e.y === vy && e.art === vart)]);
  // Nullstelle: ganzzahlige Nullstellen von f verschoben (stimmt nur ohne Verschiebung nach oben)
  const nullF = []; for (let x = -4; x <= 4; x++) if (polyRat(f.p, rat(x)).z === 0) nullF.push(x);
  if (nullF.length) {
    const z = wahl(nullF), x0 = wahl([z / ratWert(t.b) + ratWert(t.d), z / ratWert(t.b) + ratWert(t.d), z * ratWert(t.b) - ratWert(t.d)]);
    liste.push([`g hat die Nullstelle x = ${zahl(x0)}.`, polyRat(g, rat(x0)).z === 0]);
  }
  // Symmetrie
  const m = t.d, nn = t.e;
  const sym = [
    ["Der Graph von g ist achsensymmetrisch zur y-Achse.", nurGerade(g)],
    ["Der Graph von g ist punktsymmetrisch zum Ursprung.", nurUngerade(g)],
    [`Der Graph von g ist symmetrisch zur Geraden x = ${dez(m)}.`, achseBei(g, m)],
    [`Der Graph von g ist punktsymmetrisch zum Punkt ${punktText(ratWert(m), ratWert(nn))}.`, punktBei(g, m, nn)]
  ];
  liste.push(wahl(sym.slice(0, 2)));
  if (m.z || nn.z) liste.push(wahl(sym.slice(2)));
  return liste;
}
uebung("eigenschaften", (stufe) => {
  let aufgabe, liste;
  do {
    aufgabe = zufallsAufgabe(stufe);
    liste = aussagen(aufgabe.f, aufgabe.t, aufgabe.g, aufgabe.ext);
  } while (!liste.some((s) => s[1]) || !liste.some((s) => !s[1]) || new Set(liste.map((s) => s[0])).size < liste.length);
  const { f, t } = aufgabe;
  const k = koordinatensystem(5, "Graph von f");
  k.kurve((x) => polyWert(f.p, x), "g1");
  f.ext.forEach(([x, y, art]) => benannterPunkt(k, x, y, art, art === "H"));
  const karten = auswahlKarten(mischen(liste).map(([text, w]) => ({ inhalt: [text], richtig: w })), "aussagen");
  return {
    schluessel: f.t + fEingabe(t),
    inhalt: [absatz("Gegeben ist der Graph von f. Wähle alle Aussagen über g, die stimmen."),
      el("div", { class: "angaben term-gross" }, polyBild(f.p), el("span", { class: "term" }, fAusdruck(t))), k.bild, karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Aussage aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Aussage stimmt nicht. Überlege für jede Eigenschaft, wie die Verschiebung, Streckung oder Spiegelung sie verändert." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Aussage." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      const xTeil = t.b.z !== t.b.n ? `x : ${zahl(ratWert(t.b))}` : `x + ${zahl(ratWert(t.d))}`;
      return [`Jeder Punkt (x | y) von f wandert nach (${xTeil} | ${zahl(ratWert(t.a))} · y + ${zahl(ratWert(t.e))}).`.replace(/\+ −/g, "− ")];
    }
  };
}, ZWEI_STUFEN);
