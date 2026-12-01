/* Seite "Randverhalten" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const dez = (r) => ratDezimalText(r);
const UNENDLICH = [{ wert: 1, text: "+∞", name: "plus unendlich" }, { wert: -1, text: "−∞", name: "minus unendlich" }];
const richtungText = (m) => `von links ${m.minus > 0 ? "oben" : "unten"} nach rechts ${m.plus > 0 ? "oben" : "unten"}`;
// Randverhalten: Vorzeichen von f(x) für x → +∞ und x → −∞
function muster(p) {
  const a = Math.sign(ratWert(polyLeit(p))), n = polyGrad(p);
  return { plus: a, minus: n % 2 ? -a : a };
}
const gleichesMuster = (m, q) => m.plus === q.plus && m.minus === q.minus;

/* Zufälliger Term. art: "sortiert", "gemischt" (Leitterm nicht vorn) oder "produkt".
   Liefert { p (Polynom), teile (zur Anzeige), grad, a } */
function zufallsTerm(art) {
  if (art === "produkt") {
    const faktoren = [];
    const anzahl = zufall(2, 3);
    for (let i = 0; i < anzahl; i++) {
      const sorte = wahl(["x", "plus", "plus", "zwei", "minus"]);
      const c = zufall(1, 4) * wahl([1, -1]);
      const lin = { x: [rat(0), rat(1)], plus: [rat(c), rat(1)], zwei: [rat(c), rat(2)], minus: [rat(Math.abs(c)), rat(-1)] }[sorte];
      if (faktoren.some((f) => polyGleich(f.p, lin))) continue;
      faktoren.push({ p: lin, k: wahl([1, 1, 2]) });
    }
    faktoren.sort((f, g) => (f.p[0].z === 0 ? -1 : 0) - (g.p[0].z === 0 ? -1 : 0));
    const a = rat(wahl([1, 1, 1, -1, 2, -2, 3]));
    const p = faktoren.reduce((q, f) => polyMal(q, polyHoch(f.p, f.k)), [a]);
    return { p, teile: produktTeile(a, faktoren), grad: polyGrad(p), a: polyLeit(p) };
  }
  const n = zufall(2, 6);
  const a = wahl([rat(1), rat(-1), rat(2), rat(-2), rat(3), rat(-3), rat(1, 2), rat(-1, 2), rat(-4), rat(5)]);
  const exps = mischen([0, 1, 2, 3, 4, 5].filter((e) => e < n)).slice(0, zufall(1, Math.min(3, n)));
  let glieder = [{ k: a, n }, ...exps.map((e) => ({ k: rat(zufall(1, 6) * wahl([1, -1])), n: e }))];
  // Bei "gemischt" steht der Leitterm nicht vorn, damit man nicht einfach den ersten Summanden nimmt
  if (art === "gemischt") {
    glieder = mischen(glieder);
    if (glieder[0].n === n) glieder.push(glieder.shift());
  } else glieder.sort((g, h) => h.n - g.n);
  const p = glieder.reduce((q, g) => polyPlus(q, polyZahl(polyHoch([rat(0), rat(1)], g.n), g.k)), [rat(0)]);
  return { p, teile: gliederTeile(glieder), grad: n, a };
}
const artFuer = (stufe) => (stufe === 1 ? "sortiert" : stufe === 2 ? "gemischt" : "produkt");

/* Übung 1: Grad und Leitkoeffizient. Stufe 1: sortiert. Stufe 2: Leitterm nicht vorn. Stufe 3: Produkt. */
uebung("leitterm", (stufe) => {
  const t = zufallsTerm(artFuer(stufe));
  const n = ratEingabe("Grad"), a = ratEingabe("Leitkoeffizient");
  return {
    schluessel: teileText(t.teile),
    inhalt: [absatz("Bestimme den Grad und den Leitkoeffizienten."), el("p", { class: "term-gross" }, teileBild(t.teile)),
      el("div", { class: "werte" }, zeile("Grad:", n.element), zeile("Leitkoeffizient:", a.element))],
    pruefe() {
      const en = n.lesen(), ea = a.lesen();
      if (!en || !ea) return { art: "offen", text: "Trage in beide Felder eine Zahl ein." };
      const nOk = ratGleich(en, rat(t.grad)), aOk = ratGleich(ea, t.a);
      if (nOk && aOk) return { art: "richtig", text: `Richtig! Der Leitterm ist ${teileText(gliederTeile([{ k: t.a, n: t.grad }]))}.` };
      if (!nOk) {
        if (stufe === 3) return { art: "falsch", text: "Prüfe den Grad: Zähle, wie viele x beim Ausmultiplizieren höchstens zusammenkommen. Ein Quadrat an der Klammer zählt doppelt." };
        return { art: "falsch", text: "Prüfe den Grad: Er ist der höchste Exponent von x, egal an welcher Stelle der Summand steht." };
      }
      if (ratGleich(ea, ratMinus(t.a))) return { art: "falsch", text: "Der Grad stimmt. Prüfe das Vorzeichen des Leitkoeffizienten." };
      if (stufe === 3) return { art: "falsch", text: "Der Grad stimmt. Multipliziere die Zahl vorn mit den Zahlen vor den x in den Klammern. Eine Klammer mit Quadrat zählt doppelt." };
      return { art: "falsch", text: "Der Grad stimmt. Der Leitkoeffizient ist die Zahl vor der höchsten Potenz." };
    },
    loese() {
      n.setzen(rat(t.grad)); a.setzen(t.a);
      return [`Leitterm ${teileText(gliederTeile([{ k: t.a, n: t.grad }]))}: Grad ${t.grad}, Leitkoeffizient ${dez(t.a)}.`];
    }
  };
}, DREI_STUFEN);

/* Übung 2: Randverhalten mit ±∞. Stufe 1: sortiert. Stufe 2: gemischt oder Produkt. */
uebung("verhalten", (stufe) => {
  const t = zufallsTerm(stufe === 1 ? "sortiert" : wahl(["gemischt", "produkt"]));
  const m = muster(t.p);
  const plus = wahlKnoepfe(UNENDLICH), minus = wahlKnoepfe(UNENDLICH);
  return {
    schluessel: teileText(t.teile),
    nurErsterVersuch: true,
    inhalt: [absatz("Wie verhält sich f(x) für x → ∞ und für x → −∞? Für die nächste Stufe zählt nur der erste Versuch."),
      el("p", { class: "term-gross" }, teileBild(t.teile)),
      el("div", { class: "zeilen" },
        el("div", { class: "vergleichszeile" }, "Für x → ∞ geht f(x) gegen", plus.element),
        el("div", { class: "vergleichszeile" }, "Für x → −∞ geht f(x) gegen", minus.element))],
    pruefe() {
      if (plus.wert() === null || minus.wert() === null) return { art: "offen", text: "Wähle in beiden Zeilen eine Antwort." };
      if (plus.wert() === m.plus && minus.wert() === m.minus) return { art: "richtig", text: `Richtig! Der Graph verläuft ${richtungText(m)}.` };
      if (plus.wert() === -m.plus && minus.wert() === -m.minus) return { art: "falsch", text: "Beide Richtungen sind vertauscht. Welches Vorzeichen hat der Leitkoeffizient?" };
      return { art: "falsch", text: "Eine Richtung stimmt nicht. Bestimme zuerst den Leitterm. Ist sein Exponent gerade oder ungerade?" };
    },
    loese() {
      plus.setzen(m.plus); minus.setzen(m.minus);
      return [`Leitterm ${teileText(gliederTeile([{ k: t.a, n: t.grad }]))}: Der Graph verläuft ${richtungText(m)}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: Welcher Term passt zum Graphen?
   Stufe 1: Die Terme unterscheiden sich im Randverhalten. Stufe 2: Zwei haben dasselbe Randverhalten, dann hilft f(0). */
function graphTerm(muss) {
  for (;;) {
    const n = muss ? (muss.plus === muss.minus ? 4 : 3) : wahl([3, 4]);
    const wurzeln = mischen([-3, -2, -1, 0, 1, 2, 3]).slice(0, n - zufall(0, 1));
    let a = rat(1, n === 3 ? wahl([2, 4]) : wahl([4, 8]));
    let p = polyFaktoren(a, wurzeln.map((x) => ({ x: rat(x), k: 1 })));
    if (polyGrad(p) < n) p = polyMal(p, [rat(zufall(1, 3) * wahl([1, -1])), rat(1)]);
    if (muss && muster(p).plus !== muss.plus) p = polyZahl(p, rat(-1));
    if (!muss && Math.random() < 0.5) p = polyZahl(p, rat(-1));
    p = polyPlus(p, [rat(zufall(-2, 2))]);
    const m = muster(p);
    const ok = [-5.2, 5.2].every((x) => Math.abs(polyWert(p, x)) > 5.5) && Math.abs(polyWert(p, 0)) <= 4
      && polyKurz(p).every((c) => dez(c).replace("−", "").length <= 4) && polyGlieder(p).length >= 2;
    if (ok && (!muss || gleichesMuster(m, muss))) return p;
  }
}
const ALLE_MUSTER = [{ plus: 1, minus: 1 }, { plus: -1, minus: -1 }, { plus: 1, minus: -1 }, { plus: -1, minus: 1 }];
uebung("graph", (stufe) => {
  const p = graphTerm(null), m = muster(p);
  const andere = mischen(ALLE_MUSTER.filter((q) => !gleichesMuster(q, m)));
  const falsche = (stufe === 1 ? andere : andere.slice(0, 2)).map((q) => graphTerm(q));
  if (stufe === 2) {
    // gleiches Randverhalten, aber anderer Schnittpunkt mit der y-Achse
    const d = wahl([-3, -2, 2, 3]);
    falsche.push(polyPlus(p, [rat(polyWert(p, 0) + d > 4.5 || polyWert(p, 0) + d < -4.5 ? -d : d)]));
  }
  const terme = mischen([p, ...falsche]);
  const k = koordinatensystem(5, "Graph einer ganzrationalen Funktion");
  k.kurve((x) => polyWert(p, x), "g1");
  const knoepfe = wahlKnoepfe(terme.map((q, i) => ({ wert: i, text: polyBild(q), name: polyText(q) })));
  knoepfe.element.classList.add("terme");
  const richtig = terme.indexOf(p);
  return {
    schluessel: polyText(p),
    nurErsterVersuch: true,
    inhalt: [absatz("Welcher Term gehört zum Graphen? Für die nächste Stufe zählt nur der erste Versuch."), k.bild, knoepfe.element],
    pruefe() {
      const w = knoepfe.wert();
      if (w === null) return { art: "offen", text: "Wähle einen Term." };
      if (w === richtig) return { art: "richtig", text: "Richtig!" };
      if (gleichesMuster(muster(terme[w]), m)) return { art: "falsch", text: "Das Randverhalten passt. Vergleiche nun, wo der Graph die y-Achse schneidet: Das ist f(0)." };
      return { art: "falsch", text: "Das Randverhalten passt nicht. Woher kommt der Graph links, wohin geht er rechts?" };
    },
    loese() {
      knoepfe.setzen(richtig);
      return [`Der Graph verläuft ${richtungText(m)} und schneidet die y-Achse bei ${dez(polyRat(p, rat(0)))}: `, polyBild(p)];
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Alle Terme mit vorgegebenem Randverhalten wählen. Stufe 1: sortiert. Stufe 2: gemischt und Produkte. */
uebung("finden", (stufe) => {
  const ziel = wahl(ALLE_MUSTER);
  const terme = [];
  while (terme.length < 6) {
    const t = zufallsTerm(stufe === 1 ? "sortiert" : wahl(["gemischt", "produkt"]));
    if (terme.some((s) => polyGleich(s.p, t.p))) continue;
    const passt = gleichesMuster(muster(t.p), ziel);
    const anzahl = terme.filter((s) => s.passt).length;
    if (passt ? anzahl >= 3 : terme.length - anzahl >= 4) continue;
    terme.push({ ...t, passt });
  }
  const karten = auswahlKarten(mischen(terme).map((t) => ({ inhalt: [teileBild(t.teile)], richtig: t.passt })), "aussagen");
  return {
    schluessel: terme.map((t) => teileText(t.teile)).join(),
    inhalt: [absatz(`Wähle alle Funktionen, deren Graph ${richtungText(ziel)} verläuft.`), karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Funktion aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Funktion passt nicht. Bestimme bei jeder den Leitterm." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Funktion." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      return [`Gesucht: ${ziel.plus === ziel.minus ? "gerader" : "ungerader"} Grad und Leitkoeffizient ${ziel.plus > 0 ? "positiv" : "negativ"}.`];
    }
  };
}, ZWEI_STUFEN);
