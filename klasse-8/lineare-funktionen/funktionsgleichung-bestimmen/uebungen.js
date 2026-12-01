/* Seite "Funktionsgleichung bestimmen" */
"use strict";

const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const vorzeichen = () => wahl([-1, 1]);
const kennung = (m, b) => `${ratText(m)};${ratText(b)}`;
const punktText = (name, x, y) => `${name}(${ratText(x)} | ${ratText(y)})`;
const eingesetzt = (r) => (r.z < 0 ? `(${ratText(r)})` : ratText(r));
const ratDurch = (a, b) => rat(a.z * b.n, a.n * b.z);

// Steigung je Stufe: 1 ganz und positiv, 2 ganz, 3 Bruch
function steigung(stufe) {
  if (stufe === 1) return rat(zufall(1, 4));
  if (stufe === 2) return rat(zufall(1, 4) * vorzeichen());
  let z, n;
  do { n = zufall(2, 4); z = zufall(1, 5); } while (ggt(z, n) !== 1);
  return rat(z * vorzeichen(), n);
}
// x-Wert passend zur Steigung, damit y ganzzahlig bleibt
function xWert(m, stufe, ausser = []) {
  let x;
  do { x = m.n * zufall(stufe === 1 ? 1 : -3, stufe === 1 ? 5 : 4); } while (x === 0 || ausser.includes(x) || Math.abs(x) > 9);
  return rat(x);
}
const yWert = (m, b, x) => ratPlus(ratMal(m, x), b);

function zeile(...inhalt) { return el("span", {}, ...inhalt); }
const ergebnis = (m, b) => ["Richtig! ", termBild(m, b)];

// Kleines Koordinatensystem für die Lösung, wenn alles hineinpasst
function loesungsbild(m, b, punkte) {
  if (punkte.some(([x, y]) => Math.abs(ratWert(x)) > 6 || Math.abs(ratWert(y)) > 6)) return [];
  const k = koordinatensystem(6, "Graph mit den gegebenen Punkten");
  k.gerade(ratWert(m), ratWert(b), "g1");
  punkte.forEach(([x, y]) => k.punkt(ratWert(x), ratWert(y)));
  return [k.bild];
}

/* Prüft b, wenn m und P(x | y) bekannt sind */
function bPruefen(e, m, b, x, y) {
  if (!e) return { art: "offen", text: "Trage für b eine Zahl ein." };
  if (ratGleich(e, b)) return null;
  if (ratGleich(e, ratPlus(y, ratMal(m, x)))) return { art: "falsch", text: "Prüfe das Vorzeichen beim Umstellen: Von beiden Seiten wird m · x abgezogen." };
  if (ratGleich(e, ratPlus(ratMal(m, x), ratMinus(y)))) return { art: "falsch", text: "Du hast b mit dem falschen Vorzeichen. Rechne y − m · x." };
  if (ratGleich(e, ratPlus(x, ratMinus(ratMal(m, y))))) return { art: "falsch", text: "Du hast x und y vertauscht. Die erste Koordinate ist x." };
  return { art: "falsch", text: `Setze ein: ${ratText(y)} = ${ratText(m)} · ${eingesetzt(x)} + b. Löse dann nach b auf.` };
}

/* Übung 1: m und ein Punkt. Stufe 1: positive Zahlen. Stufe 2: auch negative. Stufe 3: Brüche. */
uebung("mpunkt", (stufe) => {
  const m = steigung(stufe), b = rat(zufall(stufe === 1 ? 0 : -6, 6));
  const x = xWert(m, stufe), y = yWert(m, b, x);
  const eb = ratEingabe("b");
  return {
    schluessel: kennung(m, b) + ratText(x),
    inhalt: [
      absatz("Bestimme b und damit die Funktionsgleichung."),
      el("p", { class: "term-gross angaben" }, el("span", {}, "m = ", ratBild(m)), el("span", {}, punktText("P", x, y))),
      el("div", { class: "werte" }, zeile("b =", eb.element))
    ],
    pruefe() {
      const fehler = bPruefen(eb.lesen(), m, b, x, y);
      return fehler || { art: "richtig", text: ergebnis(m, b) };
    },
    loese() {
      eb.setzen(b);
      return [`${ratText(y)} = ${ratText(m)} · ${eingesetzt(x)} + b, also b = ${ratText(y)} − ${eingesetzt(ratMal(m, x))} = ${ratText(b)}. `, termBild(m, b),
        ...loesungsbild(m, b, [[x, y]])];
    }
  };
}, DREI_STUFEN);

/* Übung 2: b und ein Punkt. Stufe 1: positive Zahlen. Stufe 2: auch negative. Stufe 3: Brüche. */
uebung("bpunkt", (stufe) => {
  const m = steigung(stufe), b = rat(zufall(stufe === 1 ? 0 : -6, 6));
  const x = xWert(m, stufe), y = yWert(m, b, x);
  const em = ratEingabe("m");
  return {
    schluessel: kennung(m, b) + ratText(x),
    inhalt: [
      absatz("Bestimme m und damit die Funktionsgleichung.", stufe === 3 ? " Gib m als gekürzten Bruch an, z. B. −2/3." : ""),
      el("p", { class: "term-gross angaben" }, el("span", {}, "b = ", ratBild(b)), el("span", {}, punktText("P", x, y))),
      el("div", { class: "werte" }, zeile("m =", em.element))
    ],
    pruefe() {
      const e = em.lesen();
      if (!e) return { art: "offen", text: "Trage für m eine Zahl ein." };
      if (ratGleich(e, m)) return { art: "richtig", text: ergebnis(m, b) };
      if (ratGleich(e, ratDurch(y, x))) return { art: "falsch", text: "Du hast b vergessen. Ziehe zuerst b von y ab, teile dann durch x." };
      if (ratGleich(e, ratDurch(ratPlus(y, b), x))) return { art: "falsch", text: "Prüfe das Vorzeichen: Von beiden Seiten wird b abgezogen." };
      if (ratGleich(e, ratMinus(m))) return { art: "falsch", text: "Prüfe das Vorzeichen von m." };
      if (e.z && ratGleich(ratDurch(rat(1), e), m)) return { art: "falsch", text: "Du hast vertauscht: Teile y − b durch x, nicht umgekehrt." };
      return { art: "falsch", text: `Setze ein: ${ratText(y)} = m · ${eingesetzt(x)} ${b.z < 0 ? "−" : "+"} ${ratText(rat(Math.abs(b.z)))}. Löse dann nach m auf.` };
    },
    loese() {
      em.setzen(m);
      return [`${ratText(y)} = m · ${eingesetzt(x)} ${b.z < 0 ? "−" : "+"} ${Math.abs(b.z)}, also m = (${ratText(y)} − ${eingesetzt(b)}) : ${eingesetzt(x)} = ${ratText(m)}. `, termBild(m, b),
        ...loesungsbild(m, b, [[x, y]])];
    }
  };
}, DREI_STUFEN);

/* Übung 3: zwei Punkte. Stufe 1: positive Zahlen. Stufe 2: auch negative. Stufe 3: Brüche. */
uebung("zweipunkte", (stufe) => {
  const m = steigung(stufe), b = rat(zufall(stufe === 1 ? 0 : -6, 6));
  const x1 = xWert(m, stufe), x2 = xWert(m, stufe, [x1.z]);
  const [p, q] = [[x1, yWert(m, b, x1)], [x2, yWert(m, b, x2)]].sort((a, c) => ratWert(a[0]) - ratWert(c[0]));
  const em = ratEingabe("m"), eb = ratEingabe("b");
  const dy = ratPlus(q[1], ratMinus(p[1])), dx = ratPlus(q[0], ratMinus(p[0]));
  return {
    schluessel: kennung(m, b) + ratText(x1) + ratText(x2),
    inhalt: [
      absatz("Bestimme m und b.", stufe === 3 ? " Gib m als Bruch an, z. B. 3/4." : ""),
      el("p", { class: "term-gross angaben" }, el("span", {}, punktText("P", ...p)), el("span", {}, punktText("Q", ...q))),
      el("div", { class: "werte" }, zeile("m =", em.element), zeile("b =", eb.element))
    ],
    pruefe() {
      const wm = em.lesen(), wb = eb.lesen();
      if (!wm || !wb) return { art: "offen", text: "Trage für m und für b Zahlen ein." };
      if (!ratGleich(wm, m)) {
        if (ratGleich(wm, ratMinus(m))) return { art: "falsch", text: "Prüfe das Vorzeichen von m. Rechne oben und unten in derselben Reihenfolge: zuerst Q, dann P." };
        if (wm.z && ratGleich(ratDurch(rat(1), wm), m)) return { art: "falsch", text: "Du hast Zähler und Nenner vertauscht. Oben steht der Unterschied der y-Werte." };
        return { art: "falsch", text: `Berechne zuerst m: Unterschied der y-Werte geteilt durch Unterschied der x-Werte.` };
      }
      const fehler = bPruefen(wb, m, b, ...p);
      return fehler ? { ...fehler, text: "m stimmt. " + fehler.text } : { art: "richtig", text: ergebnis(m, b) };
    },
    loese() {
      em.setzen(m);
      eb.setzen(b);
      return ["m = ", bruch(`${ratText(q[1])} − ${eingesetzt(p[1])}`, `${ratText(q[0])} − ${eingesetzt(p[0])}`), " = ",
        bruch(ratText(dy), ratText(dx)), ` = ${ratText(m)}. Dann ${ratText(p[1])} = ${ratText(m)} · ${eingesetzt(p[0])} + b, also b = ${ratText(b)}. `,
        termBild(m, b), ...loesungsbild(m, b, [p, q])];
    }
  };
}, DREI_STUFEN);

/* Übung 4: Textaufgaben. Stufe 1: m und b stehen im Text. Stufe 2: b und ein Punkt.
   Stufe 3: zwei Punkte. Geldbeträge mit Komma. */
// Zahl mit Komma, ohne überflüssige Nullen
const zahl = (r) => ratDezimalText(r);
const euro = (r) => {
  const t = ratDezimalText(r);
  return /,\d$/.test(t) ? t + "0" : t;
};

const TEXTE = {
  1: [
    () => { const b = rat(zufall(6, 9) * 5, 2), m = rat(zufall(3, 5) * 5, 10);
      return { m, b, text: `Ein Taxi kostet eine Grundgebühr von ${euro(b)} € und ${euro(m)} € pro gefahrenem Kilometer.`, x: "gefahrene Kilometer", f: "Preis in €" }; },
    () => { const b = rat(zufall(5, 15)), m = rat(zufall(1, 4), 10);
      return { m, b, text: `Ein Handyvertrag kostet ${b.z} € im Monat und zusätzlich ${euro(m)} € pro Minute Telefonieren.`, x: "telefonierte Minuten", f: "Kosten in €" }; },
    () => { const b = rat(zufall(18, 30)), m = rat(-zufall(2, 6), 2);
      return { m, b, text: `Eine Kerze ist ${b.z} cm hoch. Sie wird pro Stunde ${zahl(ratMinus(m))} cm kürzer.`, x: "Zeit in Stunden", f: "Höhe in cm" }; },
    () => { const b = rat(zufall(20, 60)), m = rat(zufall(5, 15));
      return { m, b, text: `In einem Becken sind ${b.z} Liter Wasser. Es fließen jede Minute ${m.z} Liter dazu.`, x: "Zeit in Minuten", f: "Wassermenge in Liter" }; }
  ],
  2: [
    () => { const b = rat(zufall(18, 30)), m = rat(-zufall(1, 3)), x = rat(zufall(3, 6));
      return { m, b, text: `Eine Kerze ist zu Beginn ${b.z} cm hoch. Nach ${x.z} Stunden ist sie noch ${yWert(m, b, x).z} cm hoch. Sie brennt gleichmäßig ab.`, x: "Zeit in Stunden", f: "Höhe in cm" }; },
    () => { const b = rat(zufall(3, 6)), m = rat(zufall(2, 4)), x = rat(zufall(2, 6));
      return { m, b, text: `Ein Fahrradverleih verlangt eine feste Gebühr von ${b.z} € und einen festen Preis pro Stunde. Für ${x.z} Stunden zahlt man ${yWert(m, b, x).z} €.`, x: "Stunden", f: "Preis in €" }; },
    () => { const b = rat(zufall(40, 60)), m = rat(-zufall(2, 5)), x = rat(zufall(3, 8));
      return { m, b, text: `Ein Tank enthält am Anfang ${b.z} Liter. Es fließt gleichmäßig Wasser ab. Nach ${x.z} Minuten sind noch ${yWert(m, b, x).z} Liter im Tank.`, x: "Zeit in Minuten", f: "Wassermenge in Liter" }; }
  ],
  3: [
    () => { const b = rat(zufall(5, 8) * 5, 10), m = rat(zufall(15, 25), 10), x1 = zufall(2, 5), x2 = x1 + zufall(2, 4);
      return { m, b, text: `Bei einem Taxi kosten ${x1} km ${euro(yWert(m, b, rat(x1)))} € und ${x2} km ${euro(yWert(m, b, rat(x2)))} €. Der Preis setzt sich aus einer Grundgebühr und einem Preis pro Kilometer zusammen.`, x: "gefahrene Kilometer", f: "Preis in €" }; },
    () => { const b = rat(zufall(25, 35)), m = rat(-zufall(1, 4), 2), x1 = 2 * zufall(1, 3), x2 = x1 + 2 * zufall(1, 3);
      return { m, b, text: `Eine Kerze brennt gleichmäßig ab. Nach ${x1} Stunden ist sie ${zahl(yWert(m, b, rat(x1)))} cm hoch, nach ${x2} Stunden noch ${zahl(yWert(m, b, rat(x2)))} cm.`, x: "Zeit in Stunden", f: "Höhe in cm" }; },
    () => { const b = rat(zufall(5, 12)), m = rat(zufall(2, 5)), x1 = zufall(2, 4), x2 = x1 + zufall(2, 5);
      return { m, b, text: `Ein Schwimmbecken wird gleichmäßig gefüllt. Nach ${x1} Minuten sind ${yWert(m, b, rat(x1)).z} Liter darin, nach ${x2} Minuten ${yWert(m, b, rat(x2)).z} Liter.`, x: "Zeit in Minuten", f: "Wassermenge in Liter" }; }
  ]
};

uebung("text", (stufe) => {
  const vorlage = wahl(TEXTE[stufe]);
  const { m, b, text, x, f } = vorlage();
  const eingabe = termEingabe();
  return {
    schluessel: vorlage,
    inhalt: [
      absatz(text),
      absatz(`Stelle die Funktionsgleichung auf. Dabei ist x: ${x}, f(x): ${f}.`),
      eingabe.element
    ],
    pruefe() {
      if (eingabe.leer()) return { art: "offen", text: "Trage einen Term ein, zum Beispiel 0,5x + 3." };
      const e = eingabe.lesen();
      if (!e) return { art: "offen", text: "Diesen Term verstehe ich nicht. Schreibe ihn so wie 0,5x + 3." };
      const mStimmt = ratGleich(e.m, m), bStimmt = ratGleich(e.b, b);
      if (mStimmt && bStimmt) return { art: "richtig", text: ["Richtig! f(x) = ", termText(m, b)] };
      if (ratGleich(e.m, b) && ratGleich(e.b, m)) return { art: "falsch", text: "Du hast m und b vertauscht. Was ändert sich pro Einheit (m)? Was ist der Startwert bei x = 0 (b)?" };
      if (bStimmt && ratGleich(e.m, ratMinus(m))) return { art: "falsch", text: "Prüfe das Vorzeichen von m: Wird es mehr oder weniger?" };
      if (bStimmt) return { art: "falsch", text: stufe === 1 ? "b stimmt. m ist die Änderung pro Einheit." : "b stimmt. Berechne m aus den Angaben." };
      if (mStimmt) return { art: "falsch", text: stufe === 3 ? "m stimmt. Setze einen Punkt ein, um b zu berechnen." : "m stimmt. b ist der Wert am Anfang, also bei x = 0." };
      return { art: "falsch", text: stufe === 1 ? "b ist der Startwert bei x = 0, m die Änderung pro Einheit."
        : stufe === 2 ? "b ist der Wert am Anfang. Setze dann den Punkt ein, um m zu berechnen."
          : "Schreibe die beiden Angaben als Punkte (x | y). Berechne damit zuerst m, dann b." };
    },
    loese() {
      eingabe.setzen(m, b);
      return [`m = ${ratDezimalText(m)} und b = ${ratDezimalText(b)}, also f(x) = ${termText(m, b)}`];
    }
  };
}, DREI_STUFEN);
