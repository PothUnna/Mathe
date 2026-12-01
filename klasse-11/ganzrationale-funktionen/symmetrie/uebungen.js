/* Seite "Standardsymmetrie" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zahl = (v) => ratDezimalText(rat(Math.round(v * 1000), 1000));
const punktText = (x, y) => `(${zahl(x)} | ${zahl(y)})`;
const X = [rat(0), rat(1)];
const potenz = (n, k = rat(1)) => polyZahl(polyHoch(X, n), k);
const summe = (...ps) => ps.reduce(polyPlus, [rat(0)]);

const SYM = [
  { wert: "achse", text: "achsensymmetrisch zur y-Achse" },
  { wert: "punkt", text: "punktsymmetrisch zum Ursprung" },
  { wert: "keine", text: "keine Standardsymmetrie" }
];
const symText = (s) => SYM.find((o) => o.wert === s).text;
// Symmetrie aus den Koeffizienten: nur gerade, nur ungerade oder gemischt
function symmetrie(p) {
  const q = polyKurz(p);
  if (q.every((c, i) => i % 2 === 0 || c.z === 0)) return "achse";
  if (q.every((c, i) => i % 2 === 1 || c.z === 0)) return "punkt";
  return "keine";
}
const koeff = () => rat(zufall(1, 5) * wahl([1, -1]));

/* Zufälliger Term mit gewünschter Symmetrie. art: "sortiert", "falle" (gemischte Reihenfolge, Zahl ohne x) oder "produkt" */
function symTerm(ziel, art) {
  for (;;) {
    let p, teile;
    if (art === "produkt") {
      const c = zufall(1, 4);
      const E = () => wahl([summe(potenz(2), [rat(c * wahl([1, -1]))]), summe(potenz(4), [rat(-c)])]);
      const S = [rat(c), rat(1)], S2 = [rat(-c), rat(1)];
      const kombis = {
        achse: [[E(), E()], [X, X, E()], [S, S2], [S, S2, E()]],
        punkt: [[X, E()], [X, S, S2], [X, E(), E()], [X, X, X, E()]],
        keine: [[S, E()], [S, S], [X, S], [X, X, S2], [S, S, X]]
      }[ziel];
      const faktoren = wahl(kombis);
      const a = rat(wahl([1, 1, 2, -1, -3]));
      p = faktoren.reduce(polyMal, [a]);
      // Anzeige: Zahl, dann x^k, dann die Klammern; gleiche Klammern als Potenz
      const anzahlX = faktoren.filter((q) => polyGleich(q, X)).length;
      teile = [a.z < 0 ? "−" : "", ...(Math.abs(a.z) === 1 ? [] : [String(Math.abs(a.z))])];
      if (anzahlX) teile.push("x", ...(anzahlX > 1 ? [{ hoch: anzahlX }] : []));
      const gruppen = [];
      faktoren.filter((q) => !polyGleich(q, X)).forEach((q) => {
        const g = gruppen.find((h) => polyGleich(h.q, q));
        if (g) g.k++; else gruppen.push({ q, k: 1 });
      });
      gruppen.forEach((g) => teile.push("(", ...polyTeile(g.q), ")", ...(g.k > 1 ? [{ hoch: g.k }] : [])));
    } else {
      const gerade = mischen([0, 2, 4, 6]), ungerade = mischen([1, 3, 5]);
      let exps;
      if (ziel === "achse") exps = gerade.slice(0, zufall(2, 3));
      else if (ziel === "punkt") exps = ungerade.slice(0, zufall(2, 3));
      else exps = [...ungerade.slice(0, zufall(1, 2)), ...gerade.slice(0, zufall(1, 2))];
      // Falle: ungerade Exponenten mit einer Zahl ohne x
      if (art === "falle" && ziel === "keine" && Math.random() < 0.6) exps = [...ungerade.slice(0, zufall(1, 2)), 0];
      const glieder = exps.map((n) => ({ k: koeff(), n }));
      const g2 = art === "falle" ? mischen(glieder) : glieder.sort((g, h) => h.n - g.n);
      teile = gliederTeile(g2);
      p = g2.reduce((q, g) => polyPlus(q, potenz(g.n, g.k)), [rat(0)]);
    }
    if (polyGrad(p) >= 1 && symmetrie(p) === ziel && polyGlieder(p).length >= 2) return { p, teile };
  }
}

/* Übung 1: Symmetrie am Term. Stufe 1: sortiert. Stufe 2: gemischte Reihenfolge, Zahlen ohne x. Stufe 3: Produkte. */
uebung("erkennen", (stufe) => {
  const ziel = wahl(["achse", "punkt", "keine"]);
  const t = symTerm(ziel, stufe === 1 ? "sortiert" : stufe === 2 ? "falle" : "produkt");
  const knoepfe = wahlKnoepfe(SYM);
  knoepfe.element.classList.add("terme");
  return {
    schluessel: teileText(t.teile),
    nurErsterVersuch: true,
    inhalt: [absatz("Welche Symmetrie hat der Graph? Für die nächste Stufe zählt nur der erste Versuch."), el("p", { class: "term-gross" }, teileBild(t.teile)), knoepfe.element],
    pruefe() {
      const w = knoepfe.wert();
      if (w === null) return { art: "offen", text: "Wähle eine Antwort." };
      if (w === ziel) return { art: "richtig", text: stufe === 3 ? ["Richtig! Ausmultipliziert: ", polyBild(t.p)] : "Richtig!" };
      if (stufe === 3) return { art: "falsch", text: "Multipliziere zuerst aus. Welche Exponenten kommen dann vor?" };
      return { art: "falsch", text: "Schau dir jeden Exponenten an. Denk daran: Eine Zahl ohne x hat den Exponenten 0, also einen geraden." };
    },
    loese() {
      knoepfe.setzen(ziel);
      return [...(stufe === 3 ? ["Ausmultipliziert: ", polyBild(t.p), ". "] : []), `Der Graph ist ${symText(ziel)}.`];
    }
  };
}, DREI_STUFEN);

/* Übung 2: f(−x) aufschreiben und entscheiden. Stufe 1: zwei Summanden. Stufe 2: drei Summanden. */
uebung("nachweis", (stufe) => {
  const ziel = wahl(["achse", "punkt", "keine"]);
  let t;
  do t = symTerm(ziel, "sortiert"); while (polyGlieder(t.p).length !== stufe + 1 && !(stufe === 2 && polyGlieder(t.p).length > 2));
  const soll = polyMinusX(t.p);
  const feld = textFeld("f(−x)", "term-feld");
  const knoepfe = wahlKnoepfe(SYM);
  knoepfe.element.classList.add("terme");
  return {
    schluessel: polyText(t.p),
    inhalt: [absatz("Schreibe f(−x) vereinfacht auf und entscheide dann über die Symmetrie."), el("p", { class: "term-gross" }, polyBild(t.p)),
      el("div", { class: "term-eingabe" }, "f(−x) =", feld), knoepfe.element],
    pruefe() {
      const e = polyLesen(feld.value);
      if (!feld.value.trim()) return { art: "offen", text: "Schreibe zuerst f(−x) auf." };
      if (!e) return { art: "offen", text: "Diesen Term kann ich nicht lesen. Schreibe zum Beispiel -x^3+2x." };
      if (!polyGleich(e, soll)) {
        if (polyGleich(e, t.p) && ziel !== "achse") return { art: "falsch", text: "Das ist f(x). Setze −x in Klammern ein: (−x)³ = −x³, aber (−x)² = x²." };
        if (polyGleich(e, polyZahl(t.p, rat(-1)))) return { art: "falsch", text: "Das ist −f(x). Bei geraden Exponenten bleibt das Vorzeichen erhalten: (−x)² = x²." };
        return { art: "falsch", text: "f(−x) stimmt noch nicht. Ersetze jedes x durch (−x) und vereinfache Potenz für Potenz." };
      }
      if (knoepfe.wert() === null) return { art: "offen", text: "f(−x) stimmt. Wähle jetzt noch die Symmetrie." };
      if (knoepfe.wert() !== ziel) return { art: "falsch", text: "f(−x) stimmt. Vergleiche es mit f(x) und mit −f(x)." };
      return { art: "richtig", text: `Richtig! ${ziel === "achse" ? "f(−x) = f(x)" : ziel === "punkt" ? "f(−x) = −f(x)" : "f(−x) ist weder f(x) noch −f(x)"}.` };
    },
    loese() {
      feld.value = teileEingabe(polyTeile(soll));
      knoepfe.setzen(ziel);
      return ["f(−x) = ", polyBild(soll, ""), `. ${ziel === "achse" ? "Das ist f(x)" : ziel === "punkt" ? "Das ist −f(x)" : "Das ist weder f(x) noch −f(x)"}, also ${symText(ziel)}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: Punkte spiegeln. Der Graph ist nur rechts der y-Achse gezeichnet.
   Stufe 1: achsensymmetrisch. Stufe 2: punktsymmetrisch. */
function spiegelFunktion(art) {
  for (;;) {
    const p = art === "achse"
      ? polyPlus(polyZahl(summe(potenz(4), potenz(2, rat(wahl([-9, -5, -1, 3])))), rat(wahl([1, -1]), 4)), [rat(zufall(-3, 3))])
        // ganzzahlige Werte bei (x⁴ + bx²)/4 mit b = −9, −5, −1 oder 3
    : summe(potenz(3, wahl([rat(1, 2), rat(-1, 2), rat(1, 4), rat(-1, 4), rat(1), rat(-1)])), potenz(1, rat(zufall(-6, 6), 2)));
    const gitter = [1, 2, 3, 4].map((x) => [x, polyWert(p, x)]).filter(([, y]) => Number.isInteger(y) && Math.abs(y) <= 4 && y !== 0);
    if (gitter.length >= 2 && symmetrie(p) === art) return { p, punkte: mischen(gitter).slice(0, 2).sort((a, b) => a[0] - b[0]) };
  }
}
uebung("spiegeln", (stufe) => {
  const art = stufe === 1 ? "achse" : "punkt";
  const { p, punkte } = spiegelFunktion(art);
  const bild = (q) => (art === "achse" ? [-q[0], q[1]] : [-q[0], -q[1]]);
  const soll = punkte.map(bild);
  const flaeche = punkteFlaeche({ max: 5, anzahl: 2, zeichnen: (k) => {
    k.kurve((x) => (x >= 0 ? polyWert(p, x) : NaN), "g1");
    punkte.forEach(([x, y], i) => benannterPunkt(k, x, y, ["P", "Q"][i], y >= 0, "gegeben"));
  } });
  return {
    schluessel: polyText(p),
    inhalt: [absatz(`Der Graph von f ist ${symText(art)}. Gezeichnet ist nur der Teil rechts der y-Achse. Tippe die beiden Punkte an, die durch die Symmetrie zu P und Q gehören.`), flaeche.bild],
    pruefe() {
      const e = flaeche.punkte();
      if (e.length < 2) return { art: "offen", text: "Tippe zwei Punkte an." };
      const fehlt = soll.filter((q) => !e.some((r) => r[0] === q[0] && r[1] === q[1]));
      if (!fehlt.length) return { art: "richtig", text: `Richtig! ${soll.map((q) => punktText(...q)).join(" und ")}` };
      const nurX = e.some((r) => punkte.some((q) => r[0] === -q[0] && r[1] === q[1]));
      if (art === "punkt" && nurX) return { art: "falsch", text: "Du hast an der y-Achse gespiegelt. Bei Punktsymmetrie zum Ursprung ändern beide Koordinaten ihr Vorzeichen." };
      const nurY = e.some((r) => punkte.some((q) => r[0] === q[0] && r[1] === -q[1]));
      if (nurY) return { art: "falsch", text: "Du hast an der x-Achse gespiegelt. Der gesuchte Punkt liegt links der y-Achse." };
      return { art: "falsch", text: art === "achse" ? "Bei Achsensymmetrie zur y-Achse bleibt die y-Koordinate gleich, die x-Koordinate ändert ihr Vorzeichen." : "Prüfe deine Punkte. Der Ursprung muss genau in der Mitte zwischen P und seinem Bildpunkt liegen." };
    },
    loese() {
      flaeche.setzen(soll);
      return [`P${punktText(...punkte[0])} → ${punktText(...soll[0])}, Q${punktText(...punkte[1])} → ${punktText(...soll[1])}`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Symmetrie am Graphen. Stufe 1: deutlich. Stufe 2: Graphen, die fast symmetrisch aussehen. */
function graphFunktion(ziel, stufe) {
  for (;;) {
    const a = wahl([rat(1, 4), rat(-1, 4), rat(1, 2), rat(-1, 2)]);
    const achse = () => summe(potenz(4, a), potenz(2, rat(zufall(-3, 3))), [rat(zufall(-2, 2))]);
    const punkt = () => summe(potenz(3, a), potenz(1, rat(zufall(-3, 3))));
    let p;
    if (ziel === "achse") p = achse();
    else if (ziel === "punkt") p = punkt();
    else if (stufe === 1) p = summe(potenz(3, a), potenz(2, rat(zufall(1, 2) * wahl([1, -1]))), potenz(1, rat(zufall(-2, 2))), [rat(zufall(-2, 2))]);
    // fast symmetrisch: ein kleiner Summand der „falschen“ Sorte
    else p = wahl([() => summe(achse(), potenz(1, wahl([rat(1), rat(-1)]))), () => summe(punkt(), [rat(wahl([1, -1, 2, -2]))])])();
    const sichtbar = [-1.5, -0.5, 0.5, 1.5].every((x) => Math.abs(polyWert(p, x)) < 4.5) && [-5.2, 5.2].every((x) => Math.abs(polyWert(p, x)) > 5.5);
    if (sichtbar && symmetrie(p) === ziel && polyGlieder(p).length >= 2) return p;
  }
}
uebung("graph", (stufe) => {
  const ziel = wahl(["achse", "punkt", "keine"]);
  const p = graphFunktion(ziel, stufe);
  const k = koordinatensystem(5, "Graph einer ganzrationalen Funktion");
  k.kurve((x) => polyWert(p, x), "g1");
  const knoepfe = wahlKnoepfe(SYM);
  knoepfe.element.classList.add("terme");
  return {
    schluessel: polyText(p),
    nurErsterVersuch: true,
    inhalt: [absatz("Welche Symmetrie hat der Graph? Achte genau auf die Gitterpunkte. Für die nächste Stufe zählt nur der erste Versuch."), k.bild, knoepfe.element],
    pruefe() {
      const w = knoepfe.wert();
      if (w === null) return { art: "offen", text: "Wähle eine Antwort." };
      if (w === ziel) return { art: "richtig", text: ["Richtig! ", polyBild(p)] };
      if (w === "punkt") return { art: "falsch", text: "Prüfe: Geht der Graph durch den Ursprung? Liegt zu jedem Punkt (x | y) auch (−x | −y) auf dem Graphen?" };
      if (w === "achse") return { art: "falsch", text: "Prüfe: Liegt zu jedem Punkt (x | y) auch (−x | y) auf dem Graphen? Vergleiche zum Beispiel x = 1 und x = −1." };
      return { art: "falsch", text: "Vergleiche die Funktionswerte bei x = 1 und x = −1 sowie bei x = 2 und x = −2." };
    },
    loese() {
      knoepfe.setzen(ziel);
      return [polyBild(p), `: ${symText(ziel)}. f(1) = ${zahl(polyWert(p, 1))} und f(−1) = ${zahl(polyWert(p, -1))}.`];
    }
  };
}, ZWEI_STUFEN);
