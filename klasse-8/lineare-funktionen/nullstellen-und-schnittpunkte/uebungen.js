/* Seite "Nullstellen und Schnittpunkte" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const vorzeichen = () => wahl([-1, 1]);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const ratDurch = (a, b) => rat(a.z * b.n, a.n * b.z);
const ratMinusAus = (a, b) => ratPlus(a, ratMinus(b));
const kennung = (...r) => r.map(ratText).join(";");
const gross = (...inhalt) => el("p", { class: "term-gross angaben" }, ...inhalt.map((i) => zeile(...[].concat(i))));
// Lösung von m · x + b = a
const loesen = (m, b, a) => ratDurch(ratMinusAus(a, b), m);
const funktion = (name, m, b, umgestellt) => {
  const t = termBild(m, b, umgestellt);
  t.firstChild.textContent = `${name}(x) = `;
  return t;
};

/* Zahlen, die auf dem Gitter gut ablesbar sind */
const STEIGUNGEN = [rat(1), rat(-1), rat(2), rat(-2), rat(3), rat(-3), rat(1, 2), rat(-1, 2)];
// Gerade durch den Gitterpunkt (x | y) mit Steigung m, b ganzzahlig und im Bild
function geradeDurch(x, y, auswahl = STEIGUNGEN) {
  const moeglich = auswahl.filter((m) => {
    const b = ratMinusAus(rat(y), ratMal(m, rat(x)));
    return b.n === 1 && Math.abs(b.z) <= 6;
  });
  if (!moeglich.length) return null;
  const m = wahl(moeglich);
  return { m, b: ratMinusAus(rat(y), ratMal(m, rat(x))) };
}

function graph(geraden, extra = (k) => k) {
  const k = koordinatensystem(6, "Koordinatensystem mit Graphen");
  geraden.forEach((g, i) => k.gerade(ratWert(g.m), ratWert(g.b), g.klasse || `g${i + 1}`, g.name || ""));
  extra(k);
  return k;
}

/* Übung 1: Nullstellen ablesen. Stufe 1: ganze Zahlen. Stufe 2: halbe Zahlen wie 1,5. */
uebung("nullablesen", (stufe) => {
  let x0, g;
  do {
    x0 = stufe === 1 ? rat(zufall(-5, 5)) : rat(2 * zufall(-4, 3) + 1, 2);
    g = geradeDurch(ratWert(x0), 0, stufe === 1 ? STEIGUNGEN : [rat(2), rat(-2)]);
  } while (!g || (stufe === 1 && x0.z === 0));
  const k = graph([g]);
  const feld = ratEingabe("Nullstelle");
  return {
    schluessel: kennung(g.m, g.b),
    inhalt: [absatz("Lies die Nullstelle ab.", stufe === 2 ? " Sie liegt genau zwischen zwei Gitterlinien. Schreibe sie mit Komma." : ""),
      k.bild, el("div", { class: "werte" }, zeile("x =", feld.element))],
    pruefe() {
      const e = feld.lesen();
      if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
      if (ratGleich(e, x0)) return { art: "richtig", text: `Richtig! Die Nullstelle ist x = ${ratDezimalText(x0)}.` };
      if (ratGleich(e, g.b)) return { art: "falsch", text: "Das ist der Schnittpunkt mit der y-Achse. Die Nullstelle liegt auf der x-Achse." };
      if (ratGleich(e, ratMinus(x0))) return { art: "falsch", text: "Prüfe das Vorzeichen: Liegt die Stelle links oder rechts von 0?" };
      return { art: "falsch", text: "Suche die Stelle, an der die Gerade die x-Achse (waagerechte Achse) schneidet." };
    },
    loese() {
      feld.setzen(x0);
      k.punkt(ratWert(x0), 0);
      return [`Die Gerade schneidet die x-Achse bei x = ${ratDezimalText(x0)}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Nullstellen berechnen. Stufe 1: ganze Ergebnisse. Stufe 2: auch Brüche als Ergebnis.
   Stufe 3: Brüche als Steigung, auch Terme wie 4 − 2x. */
uebung("nullrechnen", (stufe) => {
  let m, b, x0;
  if (stufe === 1) { m = rat(zufall(2, 5)); x0 = rat(zufall(1, 6) * vorzeichen()); b = ratMinus(ratMal(m, x0)); }
  else {
    do {
      m = stufe === 2 ? rat(zufall(1, 5) * vorzeichen()) : wahl([rat(1, 2), rat(-1, 2), rat(2, 3), rat(-2, 3), rat(3, 4), rat(-1, 3)]);
      b = rat(zufall(1, 9) * vorzeichen());
      x0 = loesen(m, b, rat(0));
    } while (stufe === 2 && x0.n === 1 && Math.random() < 0.6);
  }
  const umgestellt = stufe === 3 && Math.random() < 0.4;
  const feld = ratEingabe("Nullstelle");
  return {
    schluessel: kennung(m, b),
    inhalt: [absatz("Berechne die Nullstelle."), el("p", { class: "term-gross" }, termBild(m, b, umgestellt)),
      el("div", { class: "werte" }, zeile("x =", feld.element))],
    pruefe() {
      const e = feld.lesen();
      if (!e) return { art: "offen", text: "Trage eine Zahl ein. Geht es nicht auf, schreibe einen Bruch wie 2/3." };
      if (ratGleich(e, x0)) return { art: "richtig", text: "Richtig!" };
      if (ratGleich(e, b)) return { art: "falsch", text: "Das ist der y-Achsenabschnitt. Setze den Term gleich 0 und löse nach x auf." };
      if (ratGleich(e, ratMinus(x0))) return { art: "falsch", text: "Prüfe das Vorzeichen. Beim Umstellen wird aus + b ein − b auf der anderen Seite." };
      if (ratGleich(e, ratMinus(b))) return { art: "falsch", text: "Du hast b auf die andere Seite gebracht. Jetzt musst du noch durch m teilen." };
      if (e.z && ratGleich(ratDurch(rat(1), e), x0)) return { art: "falsch", text: "Du hast vermutlich andersherum geteilt. Teile durch die Zahl vor dem x." };
      return { art: "falsch", text: `Setze den Term gleich 0: ${termText(m, b)} = 0. Bringe b auf die andere Seite und teile durch m.` };
    },
    loese() {
      feld.setzen(x0);
      return [`${termText(m, b)} = 0  |  ${b.z < 0 ? "+" : "−"} ${ratDezimalText(rat(Math.abs(b.z), b.n))}. Dann ${ratDezimalText(m)}x = ${ratDezimalText(ratMinus(b))}  |  : ${m.z < 0 ? `(${ratText(m)})` : ratText(m)}. Also x = `, ratBild(x0)];
    }
  };
}, DREI_STUFEN);

/* Übung 3: f(x) = a. Stufe 1: am Graphen. Stufe 2: rechnerisch, ganze Ergebnisse.
   Stufe 3: rechnerisch, auch Brüche. */
uebung("wert", (stufe) => {
  let m, b, x, a;
  if (stufe === 1) {
    let g;
    do { x = zufall(-4, 4); a = zufall(-5, 5); g = geradeDurch(x, a); } while (!g || a === 0 || g.m.z === 0);
    ({ m, b } = g); x = rat(x); a = rat(a);
  } else if (stufe === 2) {
    m = rat(zufall(2, 5) * vorzeichen()); b = rat(zufall(-9, 9)); x = rat(zufall(-6, 6) || 3); a = ratPlus(ratMal(m, x), b);
  } else {
    m = wahl([rat(1, 2), rat(-1, 2), rat(3, 2), rat(2, 3), rat(-3, 4), rat(zufall(2, 5) * vorzeichen())]);
    b = rat(zufall(-9, 9)); a = rat(zufall(-9, 9)); x = loesen(m, b, a);
  }
  const k = stufe === 1 ? graph([{ m, b }, { m: rat(0), b: a, klasse: "g2 hilfslinie", name: `y = ${ratText(a)}` }]) : null;
  const feld = ratEingabe("x");
  return {
    schluessel: kennung(m, b, a),
    inhalt: [
      absatz(`Für welches x ist f(x) = ${ratText(a)}?`, stufe === 1 ? " Die waagerechte Hilfslinie hilft dir." : ""),
      stufe === 1 ? k.bild : el("p", { class: "term-gross" }, termBild(m, b)),
      el("div", { class: "werte" }, zeile("x =", feld.element))
    ],
    pruefe() {
      const e = feld.lesen();
      if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
      if (ratGleich(e, x)) return { art: "richtig", text: "Richtig!" };
      if (ratGleich(e, ratPlus(ratMal(m, a), b))) return { art: "falsch", text: `Du hast ${ratText(a)} für x eingesetzt. Gesucht ist das x, für das ${ratText(a)} herauskommt.` };
      if (stufe === 1) {
        if (ratGleich(e, a)) return { art: "falsch", text: "Das ist der y-Wert. Gesucht ist die x-Koordinate des Schnittpunkts mit der Hilfslinie." };
        return { art: "falsch", text: "Suche den Punkt, an dem die Gerade die Hilfslinie schneidet. Lies dort x ab." };
      }
      if (ratGleich(e, ratDurch(a, m))) return { art: "falsch", text: "Du hast b vergessen. Bringe zuerst b auf die andere Seite." };
      if (ratGleich(e, ratDurch(ratPlus(a, b), m))) return { art: "falsch", text: "Prüfe das Vorzeichen, wenn du b auf die andere Seite bringst." };
      return { art: "falsch", text: `Löse die Gleichung ${termText(m, b)} = ${ratText(a)} nach x auf.` };
    },
    loese() {
      feld.setzen(x);
      if (k) k.punkt(ratWert(x), ratWert(a));
      return [`${termText(m, b)} = ${ratText(a)} ergibt x = `, ratBild(x), `. Probe: f(${ratText(x)}) = ${ratText(a)}.`];
    }
  };
}, DREI_STUFEN);

/* Schnittpunkt-Felder S( x | y ) */
function schnittEingabe() {
  const ex = ratEingabe("x-Koordinate"), ey = ratEingabe("y-Koordinate");
  return {
    element: el("div", { class: "werte" }, zeile("S(", ex.element, "|", ey.element, ")")),
    lesen: () => [ex.lesen(), ey.lesen()],
    setzen(x, y) { ex.setzen(x); ey.setzen(y); }
  };
}
function schnittPruefen([ex, ey], x, y, tippX) {
  if (!ex || !ey) return { art: "offen", text: "Trage beide Koordinaten ein." };
  if (ratGleich(ex, x) && ratGleich(ey, y)) return null;
  if (ratGleich(ex, y) && ratGleich(ey, x)) return { art: "falsch", text: "Du hast x und y vertauscht. Zuerst kommt die x-Koordinate." };
  if (ratGleich(ex, x)) return { art: "falsch", text: ratGleich(ey, rat(0)) ? "x stimmt. Der Schnittpunkt liegt nicht auf der x-Achse: Setze x ein, um y zu berechnen." : "x stimmt. Prüfe y: Setze x in f(x) oder g(x) ein." };
  return { art: "falsch", text: tippX };
}
// Zwei Geraden mit ganzzahligem Schnittpunkt im Bild
function zweiGeraden() {
  for (;;) {
    const x = zufall(-4, 4), y = zufall(-4, 4);
    const f = geradeDurch(x, y), g = geradeDurch(x, y);
    if (f && g && !ratGleich(f.m, g.m)) return { f, g, x: rat(x), y: rat(y) };
  }
}

/* Übung 4: Schnittpunkt zeichnerisch. Stufe 1: beide Graphen gezeichnet.
   Stufe 2: g selbst zeichnen, dann ablesen. */
uebung("schnittzeichnen", (stufe) => {
  const { f, g, x, y } = zweiGeraden();
  const s = schnittEingabe();
  if (stufe === 1) {
    const k = graph([{ ...f, name: "f" }, { ...g, name: "g" }]);
    return {
      schluessel: kennung(f.m, f.b, g.m, g.b),
      inhalt: [absatz("Lies den Schnittpunkt der Graphen von f und g ab."), k.bild, s.element],
      pruefe() {
        return schnittPruefen(s.lesen(), x, y, "Suche den Punkt, an dem sich die beiden Geraden kreuzen.") || { art: "richtig", text: "Richtig!" };
      },
      loese() { s.setzen(x, y); k.punkt(ratWert(x), ratWert(y)); return [`S(${ratText(x)} | ${ratText(y)})`]; }
    };
  }
  const flaeche = zeichenFlaeche({ geraden: [{ m: ratWert(f.m), b: ratWert(f.b), klasse: "g2", name: "f" }] });
  return {
    schluessel: kennung(f.m, f.b, g.m, g.b),
    inhalt: [
      absatz("Der Graph von ", funktion("f", f.m, f.b), " ist schon gezeichnet. Zeichne den Graphen von ", funktion("g", g.m, g.b),
        " mit zwei Punkten. Lies dann den Schnittpunkt ab."),
      flaeche.bild, s.element
    ],
    pruefe() {
      const p = flaeche.punkte();
      if (p.length < 2) return { art: "offen", text: "Zeichne zuerst den Graphen von g: Tippe zwei Punkte an." };
      const [[x1, y1], [x2, y2]] = p;
      const passt = x1 !== x2 && ratGleich(rat(y2 - y1, x2 - x1), g.m) && ratGleich(rat(y1), ratPlus(ratMal(g.m, rat(x1)), g.b));
      if (!passt) return { art: "falsch", text: "Der Graph von g stimmt noch nicht. Beginne bei b auf der y-Achse und zeichne ein Steigungsdreieck." };
      return schnittPruefen(s.lesen(), x, y, "Dein Graph von g stimmt. Lies den Punkt ab, an dem sich die beiden Geraden kreuzen.") || { art: "richtig", text: "Richtig!" };
    },
    loese() {
      flaeche.setzen([[0, g.b.z], [g.m.n, g.b.z + g.m.z]]);
      s.setzen(x, y);
      return [`Graph von g durch (0 | ${ratText(g.b)}) mit Steigung ${ratText(g.m)}. Schnittpunkt: S(${ratText(x)} | ${ratText(y)})`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: Schnittpunkt berechnen. Stufe 1: ganze Zahlen. Stufe 2: auch Terme wie 5 − x.
   Stufe 3: Brüche als Ergebnis, manchmal parallele Geraden. */
uebung("schnittrechnen", (stufe) => {
  let f, g, x, y, parallel = false;
  if (stufe < 3) {
    x = rat(zufall(-5, 5)); y = rat(zufall(-8, 8));
    const m1 = rat(zufall(1, 4) * (stufe === 1 ? 1 : vorzeichen()));
    let m2;
    do { m2 = rat(zufall(-4, 4)); } while (ratGleich(m1, m2) || (stufe === 1 && m2.z === 0));
    f = { m: m1, b: ratMinusAus(y, ratMal(m1, x)) };
    g = { m: m2, b: ratMinusAus(y, ratMal(m2, x)) };
  } else {
    const m1 = rat(zufall(1, 5) * vorzeichen());
    parallel = Math.random() < 0.25;
    let m2;
    do { m2 = rat(zufall(-5, 5)); } while (!parallel && ratGleich(m1, m2));
    if (parallel) m2 = m1;
    let b1, b2;
    do { b1 = rat(zufall(-9, 9)); b2 = rat(zufall(-9, 9)); } while (ratGleich(b1, b2));
    f = { m: m1, b: b1 }; g = { m: m2, b: b2 };
    if (!parallel) { x = ratDurch(ratMinusAus(b2, b1), ratMinusAus(m1, m2)); y = ratPlus(ratMal(m1, x), b1); }
  }
  const umgestellt = stufe > 1 && Math.random() < 0.4;
  const s = schnittEingabe();
  const keiner = el("button", { type: "button", "aria-pressed": "false" }, "Es gibt keinen Schnittpunkt.");
  keiner.addEventListener("click", () => keiner.setAttribute("aria-pressed", String(keiner.getAttribute("aria-pressed") !== "true")));
  const gewaehlt = () => keiner.getAttribute("aria-pressed") === "true";
  return {
    schluessel: kennung(f.m, f.b, g.m, g.b),
    inhalt: [
      absatz("Berechne den Schnittpunkt der Graphen."),
      gross(funktion("f", f.m, f.b), funktion("g", g.m, g.b, umgestellt)),
      s.element,
      ...(stufe === 3 ? [el("div", { class: "art" }, keiner)] : [])
    ],
    pruefe() {
      if (gewaehlt()) {
        return parallel ? { art: "richtig", text: "Richtig! Die Steigungen sind gleich, die Geraden sind parallel." }
          : { art: "falsch", text: "Die Steigungen sind verschieden. Dann schneiden sich die Geraden immer." };
      }
      if (parallel) {
        const [ex, ey] = s.lesen();
        if (!ex && !ey) return { art: "offen", text: "Trage den Schnittpunkt ein oder wähle „Es gibt keinen Schnittpunkt“." };
        return { art: "falsch", text: "Vergleiche die Steigungen der beiden Funktionen. Was bedeutet das für die Geraden?" };
      }
      const [ex] = s.lesen();
      const tipp = ex && ratGleich(ex, ratMinus(x)) ? "Prüfe das Vorzeichen beim Umstellen."
        : "Setze die Terme gleich: f(x) = g(x). Bringe alle x auf eine Seite und die Zahlen auf die andere.";
      return schnittPruefen(s.lesen(), x, y, tipp) || { art: "richtig", text: "Richtig!" };
    },
    loese() {
      if (parallel) { keiner.setAttribute("aria-pressed", "true"); return [`Beide Geraden haben die Steigung ${ratText(f.m)}. Sie sind parallel und schneiden sich nicht.`]; }
      s.setzen(x, y);
      return [`${termText(f.m, f.b)} = ${termText(g.m, g.b)} ergibt x = `, ratBild(x), `. Dann f(${ratText(x)}) = `, ratBild(y), `. Also S(${ratText(x)} | ${ratText(y)}).`];
    }
  };
}, DREI_STUFEN);

/* Übung 6: Textaufgaben. Stufe 1: Funktion gegeben. Stufe 2: Funktion selbst aufstellen.
   Stufe 3: zwei Funktionen vergleichen. */
const zahl = (r) => ratDezimalText(r);
const euro = (r) => { const t = ratDezimalText(r); return /,\d$/.test(t) ? t + "0" : t; };
const termAnzeige = (name, m, b) => `${name}(x) = ${termText(m, b)}`;

const TEXTE = {
  1: [
    () => { const r = rat(zufall(2, 4), 2), x = rat(zufall(8, 16)), h = ratMal(r, x);
      return { loesung: x, einheit: "Stunden", frage: "Nach wie vielen Stunden ist die Kerze abgebrannt?",
        text: `Die Höhe einer Kerze in cm nach x Stunden: ${termAnzeige("f", ratMinus(r), h)}.`, tipp: "Abgebrannt heißt: Die Höhe ist 0. Löse f(x) = 0." }; },
    () => { const m = rat(zufall(15, 25), 10), b = rat(zufall(6, 9), 2), x = rat(zufall(5, 15)), a = ratPlus(ratMal(m, x), b);
      return { loesung: x, einheit: "km", frage: `Wie viele Kilometer kann man für ${euro(a)} € fahren?`,
        text: `Der Preis einer Taxifahrt in € für x Kilometer: ${termAnzeige("f", m, b)}.`, tipp: `Löse f(x) = ${zahl(a)}.` }; },
    () => { const m = rat(-zufall(1, 4), 2), x = rat(zufall(10, 30)), b = ratMal(ratMinus(m), x);
      return { loesung: x, einheit: "Tage", frage: "Nach wie vielen Tagen ist das Guthaben aufgebraucht?",
        text: `Das Guthaben einer Prepaidkarte in € nach x Tagen: ${termAnzeige("f", m, b)}.`, tipp: "Aufgebraucht heißt: Das Guthaben ist 0. Löse f(x) = 0." }; }
  ],
  2: [
    () => { const r = rat(zufall(1, 3)), x = rat(zufall(6, 12)), h = ratMal(r, x);
      return { loesung: x, einheit: "Stunden", frage: "Nach wie vielen Stunden ist die Kerze abgebrannt?",
        text: `Eine Kerze ist ${zahl(h)} cm hoch. Sie wird jede Stunde ${zahl(r)} cm kürzer.`, tipp: "Stelle zuerst die Funktion auf: Was ist der Startwert b bei x = 0? Was ändert sich pro Einheit (m)? Löse dann f(x) = 0.", rechnung: `f(x) = −${zahl(r)}x + ${zahl(h)}. Löse dann f(x) = 0.` }; },
    () => { const b = rat(zufall(3, 5)), m = rat(zufall(15, 25), 10), x = rat(zufall(4, 12)), a = ratPlus(ratMal(m, x), b);
      return { loesung: x, einheit: "km", frage: `Wie weit kann man für ${euro(a)} € fahren?`,
        text: `Ein Taxi kostet ${b.z} € Grundgebühr und ${euro(m)} € pro Kilometer.`, tipp: "Stelle zuerst die Funktion auf: Was ist der Startwert b bei x = 0? Was ändert sich pro Einheit (m)? Setze die Funktion dann gleich dem gesuchten Wert und löse nach x auf.", rechnung: `f(x) = ${zahl(m)}x + ${zahl(b)}. Löse dann f(x) = ${zahl(a)}.` }; },
    () => { const b = rat(zufall(2, 6) * 10), m = rat(zufall(2, 5) * 5), x = rat(zufall(6, 20)), a = ratPlus(ratMal(m, x), b);
      return { loesung: x, einheit: "Minuten", frage: `Nach wie vielen Minuten sind ${a.z} Liter im Becken?`,
        text: `In einem Becken sind ${b.z} Liter Wasser. Jede Minute fließen ${m.z} Liter dazu.`, tipp: "Stelle zuerst die Funktion auf: Was ist der Startwert b bei x = 0? Was ändert sich pro Einheit (m)? Setze die Funktion dann gleich dem gesuchten Wert und löse nach x auf.", rechnung: `f(x) = ${m.z}x + ${b.z}. Löse dann f(x) = ${a.z}.` }; }
  ],
  3: [
    () => { const pa = rat(zufall(1, 3), 10), pb = ratPlus(pa, rat(zufall(1, 3), 10)), x = rat(zufall(2, 8) * 10), g = ratMal(ratMinusAus(pb, pa), x);
      return { loesung: x, wert: ratMal(pb, x), einheit: "Minuten", wertEinheit: "€",
        frage: "Bei wie vielen Minuten kosten beide Tarife gleich viel? Wie viel kosten sie dann?",
        text: `Tarif A kostet ${euro(g)} € im Monat und ${euro(pa)} € pro Minute. Tarif B kostet nur ${euro(pb)} € pro Minute.`,
        tipp: "Stelle für beide eine Funktion auf: Startwert b und Änderung pro Einheit m. Setze die beiden Terme gleich und löse nach x auf.", rechnung: `f(x) = ${zahl(pa)}x + ${zahl(g)} und g(x) = ${zahl(pb)}x. Löse f(x) = g(x).` }; },
    () => { let ha, ra, hb, rb, x;
      do { x = zufall(2, 8); ra = zufall(2, 4); rb = ra - zufall(1, ra - 1); hb = zufall(8, 20); ha = hb + (ra - rb) * x; } while (ha - ra * x <= 0);
      return { loesung: rat(x), wert: rat(ha - ra * x), einheit: "Stunden", wertEinheit: "cm",
        frage: "Nach wie vielen Stunden sind beide Kerzen gleich hoch? Wie hoch sind sie dann?",
        text: `Kerze A ist ${ha} cm hoch und wird pro Stunde ${ra} cm kürzer. Kerze B ist ${hb} cm hoch und wird pro Stunde ${rb} cm kürzer.`,
        tipp: "Stelle für beide eine Funktion auf: Startwert b und Änderung pro Einheit m. Setze die beiden Terme gleich und löse nach x auf.", rechnung: `f(x) = −${ra}x + ${ha} und g(x) = −${rb}x + ${hb}. Löse f(x) = g(x).` }; },
    () => { const ga = rat(zufall(2, 4) * 5), pa = rat(zufall(4, 8)), x = rat(zufall(2, 6)), d = rat(zufall(1, 4), 2);
      const pb = ratMinusAus(pa, d), gb = ratPlus(ga, ratMal(d, x));
      return { loesung: x, wert: ratPlus(ratMal(pa, x), ga), einheit: "Besuche", wertEinheit: "€",
        frage: "Bei wie vielen Besuchen im Monat kosten beide gleich viel? Wie viel kosten sie dann?",
        text: `Fitnessstudio A: ${ga.z} € im Monat und ${euro(pa)} € pro Besuch. Fitnessstudio B: ${gb.z} € im Monat und ${euro(pb)} € pro Besuch.`,
        tipp: "Stelle für beide eine Funktion auf: Startwert b und Änderung pro Einheit m. Setze die beiden Terme gleich und löse nach x auf.", rechnung: `f(x) = ${zahl(pa)}x + ${ga.z} und g(x) = ${zahl(pb)}x + ${gb.z}. Löse f(x) = g(x).` }; }
  ]
};

uebung("text", (stufe) => {
  const vorlage = wahl(TEXTE[stufe]);
  const a = vorlage();
  const ex = ratEingabe(a.einheit), ew = ratEingabe(a.wertEinheit || "Wert");
  return {
    schluessel: vorlage,
    inhalt: [absatz(a.text), absatz(el("strong", {}, a.frage)),
      el("div", { class: "werte" }, zeile(ex.element, a.einheit), ...(a.wert ? [zeile(ew.element, a.wertEinheit)] : []))],
    pruefe() {
      const e = ex.lesen(), w = a.wert ? ew.lesen() : true;
      if (!e || !w) return { art: "offen", text: a.wert ? "Trage beide Zahlen ein." : "Trage eine Zahl ein." };
      if (!ratGleich(e, a.loesung)) return { art: "falsch", text: a.tipp };
      if (a.wert && !ratGleich(w, a.wert)) return { art: "falsch", text: `${zahl(a.loesung)} ${a.einheit} stimmt. Setze diesen Wert in eine der beiden Funktionen ein.` };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      // als Dezimalzahl eintragen, nicht als Bruch
      ex.element.querySelector("input").value = zahl(a.loesung);
      if (a.wert) ew.element.querySelector("input").value = zahl(a.wert);
      return [`${a.rechnung || a.tipp} Ergebnis: ${zahl(a.loesung)} ${a.einheit}${a.wert ? `, dann ${a.wertEinheit === "€" ? euro(a.wert) : zahl(a.wert)} ${a.wertEinheit}` : ""}.`];
    }
  };
}, DREI_STUFEN);
