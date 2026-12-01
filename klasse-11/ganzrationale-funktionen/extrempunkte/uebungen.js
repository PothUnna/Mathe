/* Seite "Extrempunkte: lokal und global" */
"use strict";

const ZWEI_STUFEN = 3;

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const zahl = (v) => ratDezimalText(rat(Math.round(v * 1000), 1000));
const punktText = (x, y) => `(${zahl(x)} | ${zahl(y)})`;
const artName = { H: "Hochpunkt", T: "Tiefpunkt" };

/* Graphen, deren Extrempunkte auf Gitterpunkten liegen.
   Jede Funktion: { f, extrema: [{ x, y, art }], grad, leit (Vorzeichen des höchsten Koeffizienten), schluessel } */
// Grad 3: s · h/2 · (u³ − 3u) + e mit u = (x − c)/w. Extrempunkte bei u = −1 und u = 1.
function kubisch(nurW1 = false) {
  for (;;) {
    const w = nurW1 ? 1 : wahl([1, 1, 2]), h = zufall(1, 3), s = wahl([1, -1]), c = zufall(-2, 2), e = zufall(-2, 2);
    const extrema = [[-1, e + s * h], [1, e - s * h]].map(([u, y]) => ({ x: c + w * u, y }));
    if (extrema.some((p) => Math.abs(p.x) > 4 || Math.abs(p.y) > 4)) continue;
    extrema[0].art = s > 0 ? "H" : "T"; extrema[1].art = s > 0 ? "T" : "H";
    const f = (x) => { const u = (x - c) / w; return s * h / 2 * (u ** 3 - 3 * u) + e; };
    return { f, extrema, grad: 3, leit: s, schluessel: `3;${w};${h};${s};${c};${e}` };
  }
}
// Grad 4, symmetrisch: s · h · (u⁴ − 2u²) + e. Extrempunkte bei u = −1, 0, 1.
function quartisch(nurW1 = false) {
  for (;;) {
    const w = nurW1 ? 1 : wahl([1, 2]), h = zufall(1, nurW1 ? 3 : 4), s = wahl([1, -1]), c = zufall(-1, 1), e = zufall(-2, 3) * s;
    const extrema = [-1, 0, 1].map((u) => ({ x: c + w * u, y: u ? e - s * h : e, art: (u === 0) === (s > 0) ? "H" : "T" }));
    if (extrema.some((p) => Math.abs(p.x) > 4 || Math.abs(p.y) > 4)) continue;
    const f = (x) => { const u = (x - c) / w; return s * h * (u ** 4 - 2 * u ** 2) + e; };
    return { f, extrema, grad: 4, leit: s, schluessel: `4;${w};${h};${s};${c};${e}` };
  }
}
// Grad 4, unsymmetrisch: s/8 · (3u⁴ − 4u³ − 12u²) + e, Extrempunkte bei u = −1, 0, 2. m = −1 spiegelt an x = c.
function schief() {
  for (;;) {
    const w = wahl([1.5, 2]), s = wahl([1, -1]), m = wahl([1, -1]), c = wahl([-1, -0.5, 0, 0.5, 1]), e = zufall(0, 3) * s;
    const g = (u) => (3 * u ** 4 - 4 * u ** 3 - 12 * u ** 2) / 8;
    const extrema = [-1, 0, 2].map((u) => ({ x: c + m * w * u, y: s * g(u) + e, art: (u === 0) === (s > 0) ? "H" : "T" }));
    if (extrema.some((p) => Math.abs(p.x) > 4.2 || Math.abs(p.y) > 4.3)) continue;
    extrema.sort((p, q) => p.x - q.x);
    const f = (x) => s * g((x - c) / (m * w)) + e;
    return { f, extrema, grad: 4, leit: s, schluessel: `s;${w};${s};${m};${c};${e}` };
  }
}
// Der Graph soll das Bild an beiden Seiten verlassen, damit man das Randverhalten sieht.
const verlaesst = (g) => [-5.2, 5.2].every((x) => Math.abs(g.f(x)) > 5.5);
function mitRand(erzeuge) { for (;;) { const g = erzeuge(); if (verlaesst(g)) return g; } }

// Globale Extrempunkte auf ganz ℝ: nur bei geradem Grad, und nur die tiefsten Tiefpunkte (bzw. höchsten Hochpunkte)
function globalMarkieren(g) {
  g.extrema.forEach((p) => { p.global = false; });
  if (g.grad % 2) return g;
  const art = g.leit > 0 ? "T" : "H";
  const kandidaten = g.extrema.filter((p) => p.art === art);
  const best = art === "T" ? Math.min(...kandidaten.map((p) => p.y)) : Math.max(...kandidaten.map((p) => p.y));
  kandidaten.forEach((p) => { p.global = Math.abs(p.y - best) < 1e-9; });
  return g;
}

/* Übung 1: Extrempunkte antippen. Stufe 1: Grad 3. Stufe 2: Grad 4. */
uebung("ablesen", (stufe) => {
  const g = mitRand(stufe === 1 ? kubisch : quartisch);
  const art = wahl(["H", "T", "alle"]);
  const gesucht = g.extrema.filter((p) => art === "alle" || p.art === art);
  const flaeche = punkteFlaeche({ max: 5, anzahl: 3, zeichnen: (k) => k.kurve(g.f, "g1") });
  const welche = { H: "alle Hochpunkte", T: "alle Tiefpunkte", alle: "alle Extrempunkte" }[art];
  const liste = () => gesucht.map((p) => `${artName[p.art]} ${punktText(p.x, p.y)}`).join(", ");
  return {
    schluessel: g.schluessel + art,
    inhalt: [absatz(`Tippe ${welche} des Graphen an. Tippst du einen gesetzten Punkt noch einmal an, verschwindet er.`), flaeche.bild],
    pruefe() {
      const punkte = flaeche.punkte();
      if (!punkte.length) return { art: "offen", text: "Tippe mindestens einen Punkt an." };
      const extremum = (q) => g.extrema.find((p) => p.x === q[0] && p.y === q[1]);
      const fremd = punkte.find((q) => !extremum(q));
      if (fremd) {
        const aufGraph = Math.abs(g.f(fremd[0]) - fremd[1]) < 1e-9;
        return { art: "falsch", text: aufGraph
          ? `${punktText(...fremd)} liegt auf dem Graphen, ist aber kein Extrempunkt. Dort steigt oder fällt der Graph auf beiden Seiten weiter.`
          : `${punktText(...fremd)} liegt nicht auf dem Graphen. Tippe genau auf den höchsten oder tiefsten Punkt eines Bogens.` };
      }
      if (punkte.some((q) => !gesucht.includes(extremum(q)))) {
        return { art: "falsch", text: art === "H"
          ? "Mindestens ein Punkt ist ein Tiefpunkt. Ein Hochpunkt liegt höher als die Punkte links und rechts daneben."
          : "Mindestens ein Punkt ist ein Hochpunkt. Ein Tiefpunkt liegt tiefer als die Punkte links und rechts daneben." };
      }
      if (punkte.length < gesucht.length) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens ein Punkt." };
      return { art: "richtig", text: `Richtig! ${liste()}` };
    },
    loese() {
      flaeche.setzen(gesucht.map((p) => [p.x, p.y]));
      return [liste()];
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Lokal oder global? Aussagen zu den benannten Extrempunkten.
   Stufe 1: Grad 3 und symmetrische Graphen 4. Grades. Stufe 2: auch unsymmetrische Graphen 4. Grades. */
// Aussagen zu den Extrempunkten. Es ist immer mindestens eine richtige und eine falsche dabei.
function globalAussagen(g) {
  for (;;) {
    const aussagen = [];
    g.extrema.forEach((p) => {
      const art = wahl(["H", "T"]);
      aussagen.push([`${p.name} ist ein ${artName[art]}.`, p.art === art]);
      aussagen.push(wahl([
        [`${p.name} ist ein globaler ${artName[p.art]}.`, p.global],
        [`${p.name} ist ein lokaler, aber kein globaler ${artName[p.art]}.`, !p.global]]));
    });
    const hatGlobal = (art) => g.extrema.some((p) => p.art === art && p.global);
    const art = wahl(["H", "T"]);
    aussagen.push(wahl([[`Der Graph hat einen globalen ${artName[art]}.`, hatGlobal(art)], [`Der Graph hat keinen globalen ${artName[art]}.`, !hatGlobal(art)]]));
    if (aussagen.some((a) => a[1]) && aussagen.some((a) => !a[1])) return mischen(aussagen);
  }
}
uebung("global", (stufe) => {
  const g = globalMarkieren(mitRand(stufe === 1 ? wahl([kubisch, quartisch]) : wahl([schief, schief, kubisch, quartisch])));
  const namen = ["A", "B", "C"];
  const k = koordinatensystem(5, "Graph mit benannten Extrempunkten");
  k.kurve(g.f, "g1");
  g.extrema.forEach((p, i) => { p.name = namen[i]; benannterPunkt(k, p.x, p.y, p.name, p.art === "H"); });
  const aussagen = globalAussagen(g);
  const karten = auswahlKarten(aussagen.map(([t, w]) => ({ inhalt: [t], richtig: w })), "aussagen");
  return {
    schluessel: g.schluessel,
    inhalt: [absatz("Wähle alle Aussagen, die stimmen. Der Graph läuft außerhalb des Bildes so weiter, wie er das Bild verlässt."), k.bild, karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Aussage aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Aussage stimmt nicht. Global heißt: höher bzw. tiefer als alle Punkte des ganzen Graphen, auch außerhalb des Bildes." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Aussage." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      const globale = g.extrema.filter((p) => p.global);
      return [globale.length
        ? `Global ist nur ${globale.map((p) => `${p.name} (${artName[p.art]})`).join(" und ")}. Der Graph geht auf beiden Seiten nach ${g.leit > 0 ? "oben" : "unten"}.`
        : "Kein Extrempunkt ist global: Der Graph geht auf einer Seite immer weiter nach oben, auf der anderen immer weiter nach unten."];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: Größter und kleinster Wert auf einem Intervall.
   Stufe 1: Beide liegen an Extrempunkten im Inneren. Stufe 2: Mindestens einer liegt am Rand. */
// Stufe 1: Grenzen wie −1,5 (der Rand ist dann nie so hoch wie ein Extrempunkt). Stufe 2: ganze Grenzen.
function intervallAufgabe(stufe) {
  for (;;) {
    const g = wahl([kubisch, quartisch])(true);
    const moeglich = [];
    const grenzen = [];
    for (let x = -4; x <= 4; x++) grenzen.push(stufe === 1 ? x + 0.5 : x);
    for (const a of grenzen) {
      for (const b of grenzen.filter((x) => x >= a + 2 && x <= 4)) {
        const innen = g.extrema.filter((p) => p.x > a && p.x < b);
        if (!innen.length) continue;
        // Zwischen den Extrempunkten ist der Graph steigend oder fallend, also reichen diese Kandidaten.
        const kandidaten = [{ x: a, y: g.f(a), rand: true }, ...innen, { x: b, y: g.f(b), rand: true }];
        if (kandidaten.some((p) => Math.abs(p.y) > 4.5)) continue;
        const max = Math.max(...kandidaten.map((p) => p.y)), min = Math.min(...kandidaten.map((p) => p.y));
        const nurRand = (w) => kandidaten.some((p) => p.rand && p.y === w) && !innen.some((p) => p.y === w);
        const passt = stufe === 1 ? !kandidaten.some((p) => p.rand && (p.y === max || p.y === min)) : nurRand(max) || nurRand(min);
        if (passt) moeglich.push({ a, b, max, min, kandidaten });
      }
    }
    if (moeglich.length) return { g, ...wahl(moeglich) };
  }
}
uebung("intervall", (stufe) => {
  const { g, a, b, max, min, kandidaten } = intervallAufgabe(stufe);
  const k = koordinatensystem(5, `Graph auf dem Intervall von ${zahl(a)} bis ${zahl(b)}`);
  k.kurve(g.f, "normal");
  k.kurve((x) => (x >= a - 1e-9 && x <= b + 1e-9 ? g.f(x) : NaN), "g1");
  [a, b].forEach((x) => k.punkt(x, g.f(x), "rand"));
  const felder = [ratEingabe("größter Wert"), ratEingabe("Stelle des größten Werts"), ratEingabe("kleinster Wert"), ratEingabe("Stelle des kleinsten Werts")];
  const stellen = (w) => kandidaten.filter((p) => p.y === w).map((p) => p.x);
  const intervall = `[${zahl(a)}; ${zahl(b)}]`;
  return {
    schluessel: `${g.schluessel};${a};${b}`,
    inhalt: [absatz(`Bestimme auf dem Intervall ${intervall} den größten und den kleinsten Funktionswert und an welcher Stelle sie angenommen werden.`), k.bild,
      el("div", { class: "werte" }, zeile("größter Wert:", felder[0].element), zeile("bei x =", felder[1].element)),
      el("div", { class: "werte" }, zeile("kleinster Wert:", felder[2].element), zeile("bei x =", felder[3].element))],
    pruefe() {
      const w = felder.map((f) => f.lesen());
      if (w.some((v) => !v)) return { art: "offen", text: "Fülle alle vier Felder mit Zahlen aus." };
      const pruefen = ([wert, stelle], soll, wort) => {
        if (Math.abs(ratWert(wert) - soll) > 1e-9) {
          const randWert = [a, b].map(g.f).find((y) => Math.abs(ratWert(wert) - y) < 1e-9);
          const extremWert = g.extrema.some((p) => Math.abs(p.y - ratWert(wert)) < 1e-9);
          if (extremWert && !randWert) return `Prüfe den ${wort} Wert: Vergleiche auch mit den Funktionswerten an den Rändern x = ${zahl(a)} und x = ${zahl(b)}.`;
          return `Prüfe den ${wort} Wert: Suche den ${wort === "größten" ? "höchsten" : "tiefsten"} Punkt des durchgezogenen Graphstücks. Seine y-Koordinate ist der gesuchte Wert.`;
        }
        if (!stellen(soll).some((x) => Math.abs(ratWert(stelle) - x) < 1e-9)) return `Der ${wort === "größten" ? "größte" : "kleinste"} Wert stimmt. Prüfe die Stelle: Das ist die x-Koordinate des Punktes.`;
        return null;
      };
      const fehler = pruefen([w[0], w[1]], max, "größten") || pruefen([w[2], w[3]], min, "kleinsten");
      if (fehler) return { art: "falsch", text: fehler };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      [max, stellen(max)[0], min, stellen(min)[0]].forEach((v, i) => felder[i].setzen(rat(Math.round(v * 1000), 1000)));
      const ort = (w) => stellen(w).map((x) => `x = ${zahl(x)}${x === a || x === b ? " (Rand)" : ""}`).join(" und ");
      return [`Ränder: f(${zahl(a)}) = ${zahl(g.f(a))} und f(${zahl(b)}) = ${zahl(g.f(b))}. Größter Wert ${zahl(max)} bei ${ort(max)}, kleinster Wert ${zahl(min)} bei ${ort(min)}.`];
    }
  };
}, ZWEI_STUFEN);
