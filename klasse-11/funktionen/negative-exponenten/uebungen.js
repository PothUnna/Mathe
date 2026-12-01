/* Seite "Potenzfunktionen mit negativen Exponenten" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const dez = (r) => ratDezimalText(r);
const hoch = (n) => el("sup", {}, String(n).replace("-", "−"));
const potenz = (x, n) => { let p = rat(1); for (let i = 0; i < Math.abs(n); i++) p = ratMal(p, x); return n < 0 ? rat(p.n, p.z) : p; };
const fWert = (a, n, x) => ratMal(a, potenz(x, n));
const klammer = (r) => (r.z < 0 || r.n > 1 ? `(${dez(r)})` : dez(r));
// Bruch mit beliebigen Elementen oben und unten
const bruchAus = (oben, unten) => el("span", { class: "bruch" }, el("span", {}, ...[].concat(oben)), el("span", {}, ...[].concat(unten)));
const term = (...teile) => el("span", { class: "term" }, ...teile);
const vorzeichenA = () => wahl([rat(2), rat(3), rat(-1), rat(-2), rat(1, 2)]);
const ZIELE = [{ wert: 1, text: "+∞", name: "plus unendlich" }, { wert: -1, text: "−∞", name: "minus unendlich" }, { wert: 0, text: "0", name: "null" }];

/* Übung 1: Schreibweisen. Stufe 1: a = 1. Stufe 2: mit Faktor a. */
uebung("schreibweisen", (stufe) => {
  const n = zufall(1, 4), a = stufe === 1 ? rat(1) : wahl([rat(2), rat(3), rat(5)]);
  const A = dez(a), eins = a.z === a.n;
  // Kandidaten: Anzeige und Funktion zum Vergleichen
  const kandidaten = [
    { k: "potenz", bild: () => term(...(eins ? [] : [A]), "x", hoch(-n)), f: (x) => ratWert(a) * x ** -n },
    { k: "bruch", bild: () => term(bruchAus(eins ? "1" : A, ["x", ...(n > 1 ? [hoch(n)] : [])])), f: (x) => ratWert(a) / x ** n },
    { k: "kehrwert", bild: () => term(...(eins ? [] : [A, " · "]), "(", bruchAus("1", "x"), ")", hoch(n)), f: (x) => ratWert(a) * (1 / x) ** n },
    { k: "minus", bild: () => term("−", ...(eins ? [] : [A]), "x", ...(n > 1 ? [hoch(n)] : [])), f: (x) => -ratWert(a) * x ** n },
    { k: "positiv", bild: () => term(...(eins ? [] : [A]), "x", ...(n > 1 ? [hoch(n)] : [])), f: (x) => ratWert(a) * x ** n },
    { k: "minushoch", bild: () => term("−", ...(eins ? [] : [A]), "x", hoch(-n)), f: (x) => -ratWert(a) * x ** -n },
    { k: "anderesn", bild: () => term(...(eins ? [] : [A]), "x", hoch(-(n + 1))), f: (x) => ratWert(a) * x ** -(n + 1) },
    ...(eins ? [] : [{ k: "nenner", bild: () => term(bruchAus("1", [A, "x", ...(n > 1 ? [hoch(n)] : [])])), f: (x) => 1 / (ratWert(a) * x ** n) }])
  ];
  const ziel = (x) => ratWert(a) * x ** -n;
  const gleich = (f) => [2, 3, -2, 0.5].every((x) => Math.abs(f(x) - ziel(x)) < 1e-9);
  const zeige = wahl(["potenz", "bruch"]);
  const angezeigt = kandidaten.find((c) => c.k === zeige);
  const anzeige = angezeigt.bild();
  anzeige.prepend("f(x) = ");
  const karten = auswahlKarten(mischen(kandidaten.filter((c) => c !== angezeigt)).slice(0, 6)
    .map((c) => ({ inhalt: [c.bild()], richtig: gleich(c.f) })), "brueche");
  return {
    schluessel: `${A};${n}`,
    inhalt: [absatz("Wähle alle Terme, die gleich ", anzeige, " sind."), karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens einen Term aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens ein ausgewählter Term passt nicht. Denk daran: x⁻ⁿ = 1/xⁿ, und der Faktor a bleibt im Zähler." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens ein Term." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      return ["x", hoch(-n), " = ", bruchAus("1", ["x", ...(n > 1 ? [hoch(n)] : [])]), eins ? "" : `, der Faktor ${A} bleibt im Zähler.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Funktionswerte. Stufe 1: positive x. Stufe 2: negative x und Faktor a. Stufe 3: x als Bruch. */
uebung("werte", (stufe) => {
  const n = zufall(1, 3);
  const a = stufe === 1 ? rat(1) : vorzeichenA();
  const x = stufe === 1 ? rat(wahl([2, 4, 5, 10])) : stufe === 2 ? rat(wahl([-2, -4, -5, 2, 10, -10])) : wahl([rat(1, 2), rat(-1, 2), rat(1, 3), rat(1, 5), rat(-1, 3)]);
  const y = fWert(a, -n, x);
  const feld = ratEingabe(`f(${dez(x)})`);
  return {
    schluessel: `${dez(a)};${n};${dez(x)}`,
    inhalt: [absatz("Berechne den Funktionswert."), el("p", { class: "term-gross" }, potenzTerm(a, -n)),
      el("div", { class: "werte" }, zeile(`f(${x.n > 1 ? ratText(x) : dez(x)}) =`, feld.element))],
    pruefe() {
      const e = feld.lesen();
      if (!e) return { art: "offen", text: "Trage eine Zahl ein, zum Beispiel 0,25 oder 1/4." };
      if (ratGleich(e, y)) return { art: "richtig", text: "Richtig!" };
      if (ratGleich(e, fWert(a, n, x))) return { art: "falsch", text: "Du hast mit positivem Exponenten gerechnet. x⁻ⁿ bedeutet 1 geteilt durch xⁿ." };
      if (ratGleich(e, ratMinus(fWert(a, n, x)))) return { art: "falsch", text: "Ein negativer Exponent macht das Ergebnis nicht negativ. x⁻ⁿ = 1/xⁿ." };
      if (ratGleich(e, ratMinus(y))) return { art: "falsch", text: `Prüfe das Vorzeichen: ${klammer(x)}${"¹²³"[n - 1]} ist ${ratWert(potenz(x, n)) < 0 ? "negativ" : "positiv"}${a.z < 0 ? ", und a ist negativ" : ""}.` };
      return { art: "falsch", text: `Rechne zuerst ${klammer(x)}${"¹²³"[n - 1]}, nimm davon den Kehrwert${a.z === a.n ? "" : " und multipliziere mit a"}.` };
    },
    loese() {
      feld.element.querySelector("input").value = dez(y);
      return [`${klammer(x)}${"¹²³"[n - 1]} = ${ratText(potenz(x, n))}, Kehrwert ${ratText(potenz(x, -n))}${a.z === a.n ? "" : `, mal ${dez(a)}`}: f(${ratText(x)}) = ${dez(y)}`];
    }
  };
}, DREI_STUFEN);

/* Übung 3: Eigenschaften. Stufe 1: a = 1. Stufe 2: mit Faktor a. */
const QUADRANTEN = [[1, 3], [1, 2], [3, 4], [2, 4]];
uebung("eigenschaften", (stufe) => {
  const n = zufall(1, 4), a = stufe === 1 ? rat(1) : vorzeichenA();
  const rechts = a.z > 0 ? 1 : 4, links = a.z * (n % 2 ? -1 : 1) > 0 ? 2 : 3;
  const q = wahl(QUADRANTEN);
  const aussagen = [
    ["für x = 0 nicht definiert", true],
    ["punktsymmetrisch zum Ursprung", n % 2 === 1], ["achsensymmetrisch zur y-Achse", n % 2 === 0],
    [`geht durch (1 | ${dez(a)})`, true],
    ["die x-Achse ist waagerechte Asymptote", true],
    [wahl(["hat eine Nullstelle", "schneidet die y-Achse"]), false],
    [`Äste im ${q[0]}. und ${q[1]}. Quadranten`, q.includes(rechts) && q.includes(links)]
  ];
  const karten = auswahlKarten(aussagen.map(([t, w]) => ({ inhalt: [t], richtig: w })), "aussagen");
  return {
    schluessel: `${dez(a)};${n}`,
    inhalt: [absatz("Wähle alle Aussagen, die auf den Graphen zutreffen."), el("p", { class: "term-gross" }, potenzTerm(a, -n)), karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Aussage aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Aussage passt nicht. Ist der Exponent gerade oder ungerade? Ist a positiv oder negativ?" };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Aussage." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      return [`Exponent −${n}: ${n % 2 ? "ungerade" : "gerade"}. Rechter Ast im ${rechts}. Quadranten, linker Ast im ${links}. Quadranten.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Zuordnen. Stufe 1: deutlich verschieden. Stufe 2: ähnlich. */
uebung("zuordnen", (stufe) => {
  const namen = ["A", "B", "C"];
  const gruppen = stufe === 1 ? [[[1, -1], [1, -2], [-1, -1]], [[1, -2], [-1, -2], [1, -1]], [[-1, -1], [1, -2], [-1, -2]]]
    : [[[1, -1], [2, -1], [0.5, -1]], [[1, -2], [1, -4], [-1, -2]], [[1, -1], [1, -3], [-1, -3]], [[2, -2], [0.5, -2], [-1, -1]]];
  const liste = mischen(wahl(gruppen)).map(([a, n]) => ({ a: rat(a * 2, 2), n }));
  const k = koordinatensystem(3, "Drei Graphen A, B und C");
  const stellen = [2.6, 1.6, 0.7];
  liste.forEach((f, i) => k.kurve((x) => ratWert(f.a) * x ** f.n, `g${i + 1}`, namen[i], stellen[i]));
  const reihenfolge = mischen([0, 1, 2]);
  const felder = reihenfolge.map(() => wahlKnoepfe(namen.map((t) => ({ wert: t, text: t }))));
  return {
    schluessel: liste.map((f) => `${dez(f.a)};${f.n}`).join(),
    inhalt: [absatz("Welcher Graph gehört zu welchem Term?"), k.bild,
      el("div", { class: "zeilen" }, ...reihenfolge.map((i, z) => el("div", { class: "vergleichszeile" }, potenzTerm(liste[i].a, liste[i].n), felder[z].element)))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile einen Buchstaben." };
      const falsch = reihenfolge.find((i, z) => felder[z].wert() !== namen[i]);
      if (falsch === undefined) return { art: "richtig", text: "Richtig!" };
      const f = liste[falsch];
      return { art: "falsch", text: ["Prüfe ", potenzTerm(f.a, f.n), ": In welchen Quadranten liegen die Äste? Durch welchen Punkt geht der Graph bei x = 1?"] };
    },
    loese() {
      felder.forEach((f, z) => f.setzen(namen[reihenfolge[z]]));
      return liste.flatMap((f, i) => [`${i ? ", " : ""}${namen[i]}: `, potenzTerm(f.a, f.n)]);
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: Verhalten. Stufe 1: a = 1. Stufe 2: mit Faktor a. */
uebung("verhalten", (stufe) => {
  const n = zufall(1, 4), a = stufe === 1 ? rat(1) : vorzeichenA();
  const s = Math.sign(a.z);
  const soll = [0, 0, s, s * (n % 2 ? -1 : 1)];
  const texte = ["x → +∞", "x → −∞", "x → 0 von rechts (x > 0)", "x → 0 von links (x < 0)"];
  const felder = texte.map(() => wahlKnoepfe(ZIELE));
  return {
    schluessel: `${dez(a)};${n}`,
    nurErsterVersuch: true,
    inhalt: [absatz("Wogegen geht f(x)? Für die nächste Stufe zählt nur der erste Versuch."), el("p", { class: "term-gross" }, potenzTerm(a, -n)),
      el("div", { class: "zeilen" }, ...texte.map((t, i) => el("div", { class: "vergleichszeile" }, `Für ${t}:`, felder[i].element)))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile eine Antwort." };
      const falsch = felder.findIndex((f, i) => f.wert() !== soll[i]);
      if (falsch < 0) return { art: "richtig", text: "Richtig!" };
      if (falsch < 2) return { art: "falsch", text: "Prüfe x → ±∞: 1 geteilt durch eine sehr große Zahl ist fast 0." };
      return { art: "falsch", text: `Prüfe x → 0: 1 geteilt durch eine sehr kleine Zahl wird sehr groß. Welches Vorzeichen hat xⁿ für ${falsch === 2 ? "positive" : "negative"} x${a.z < 0 ? ", und a ist negativ" : ""}?` };
    },
    loese() {
      felder.forEach((f, i) => f.setzen(soll[i]));
      return [`Für x → ±∞ geht f(x) → 0 (Asymptote x-Achse). An der Polstelle x = 0: von rechts ${s > 0 ? "+∞" : "−∞"}, von links ${soll[3] > 0 ? "+∞" : "−∞"}.`];
    }
  };
}, ZWEI_STUFEN);
