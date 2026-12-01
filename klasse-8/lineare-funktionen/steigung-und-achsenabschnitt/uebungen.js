/* Seite "Lineare Funktionen" */
"use strict";

const ZWEI_STUFEN = 3;           // nach 3 richtigen Lösungen Stufe 2
const DREI_STUFEN = [3, 6];
const VIER_STUFEN = [3, 6, 9];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const fett = (t) => el("strong", {}, t);

/* ---------- Ausprobieren mit Reglern ---------- */
(function ausprobieren() {
  const ort = document.getElementById("ausprobieren");
  const k = koordinatensystem(6, "Graph zu den eingestellten Werten von m und b");
  const regler = (name, min, max, schritt, wert) => el("input",
    { type: "range", min, max, step: schritt, value: wert, "aria-label": name });
  const rm = regler("Steigung m", -3, 3, 0.5, 1), rb = regler("y-Achsenabschnitt b", -5, 5, 1, 1);
  const om = el("output"), ob = el("output");
  const term = el("p", { class: "term-gross" });
  function zeigen() {
    const m = rat(Math.round(Number(rm.value) * 2), 2), b = rat(Number(rb.value));
    om.replaceChildren(ratBild(m));
    ob.replaceChildren(ratBild(b));
    term.replaceChildren(termBild(m, b));
    k.leeren();
    k.dreieck(0, b.z, m.n, m.z, m.z !== 0);
    k.gerade(ratWert(m), b.z, "g1");
    k.punkt(0, b.z);
  }
  rm.addEventListener("input", zeigen);
  rb.addEventListener("input", zeigen);
  ort.append(el("div", { class: "regler" }, "m", rm, om, "b", rb, ob), term, k.bild);
  zeigen();
})();

/* ---------- Zufällige Funktionen ---------- */
const vorzeichen = () => wahl([-1, 1]);
const ganzeSteigung = () => rat(zufall(1, 3) * vorzeichen());
function bruchSteigung() {
  let z, n;
  do { n = zufall(2, 4); z = zufall(1, 5); } while (ggt(z, n) !== 1);
  return rat(z * vorzeichen(), n);
}
// b so, dass das Steigungsdreieck ab der y-Achse in den Ausschnitt passt
function passendesB(m, ohneNull = false) {
  let b;
  do { b = zufall(-4, 4); } while (Math.abs(b + m.z) > 6 || (ohneNull && b === 0));
  return rat(b);
}
const kennung = (m, b) => `${ratText(m)};${ratText(b)}`;

function graph(m, b, klasse = "g1") {
  const k = koordinatensystem(6, "Graph einer linearen Funktion");
  k.gerade(ratWert(m), ratWert(b), klasse);
  return k;
}
// Dreieck ab der y-Achse
const dreieckAb = (k, m, b) => k.dreieck(0, b.z, m.n, m.z);

// Prüft eine Steigung und erkennt typische Fehler
function steigungPruefen(e, m) {
  if (!e) return { art: "offen", text: "Trage für m eine Zahl ein." };
  if (ratGleich(e, m)) return { art: "richtig", text: "Richtig!" };
  if (ratGleich(e, ratMinus(m))) {
    return { art: "falsch", text: m.z > 0 ? "Prüfe das Vorzeichen: Die Gerade steigt von links nach rechts." : "Prüfe das Vorzeichen: Die Gerade fällt von links nach rechts." };
  }
  if (m.z && Math.abs(e.z) * Math.abs(m.z) === e.n * m.n) {
    return { art: "falsch", text: "Du hast vermutlich Zähler und Nenner vertauscht: Schritte nach oben oder unten geteilt durch Schritte nach rechts." };
  }
  return { art: "falsch", text: "Zeichne in Gedanken ein Steigungsdreieck: Wie viele Schritte nach rechts, wie viele nach oben oder unten?" };
}

/* Übung 1: m und b bestimmen. Stufe 1: mit Steigungsdreieck, m ganzzahlig.
   Stufe 2: ohne Dreieck, m ganzzahlig. Stufe 3: ohne Dreieck, m als Bruch. */
uebung("bestimmen", (stufe) => {
  const m = stufe === 3 ? bruchSteigung() : ganzeSteigung();
  const b = passendesB(m);
  const k = graph(m, b);
  if (stufe === 1) {
    // Manchmal ist das Dreieck größer als nötig.
    const faktor = Math.abs(b.z + 2 * m.z) <= 6 ? wahl([1, 2]) : 1;
    k.dreieck(0, b.z, faktor, faktor * m.z, false);
  }
  const em = ratEingabe("m", stufe === 3), eb = ratEingabe("b");
  const nullstelle = b.z ? rat(-b.z * m.n, m.z) : null;
  return {
    schluessel: kennung(m, b),
    inhalt: [
      absatz("Bestimme den y-Achsenabschnitt b und die Steigung m.", stufe === 3 ? " Gib m als Bruch an." : ""),
      k.bild,
      el("div", { class: "werte" }, el("span", {}, "b =", eb.element), el("span", {}, "m =", em.element))
    ],
    pruefe() {
      const wb = eb.lesen(), wm = em.lesen();
      if (!wb || !wm) return { art: "offen", text: "Trage für b und für m Zahlen ein." };
      const bStimmt = ratGleich(wb, b), mStimmt = ratGleich(wm, m);
      if (bStimmt && mStimmt) return { art: "richtig", text: ["Richtig! ", termBild(m, b)] };
      if (ratGleich(wb, m) && ratGleich(wm, b)) return { art: "falsch", text: "Du hast m und b vertauscht." };
      if (bStimmt) return { art: "falsch", text: "b stimmt. " + steigungPruefen(wm, m).text };
      const anfang = mStimmt ? "m stimmt. " : "Beide Werte stimmen noch nicht. Beginne mit b: ";
      if (b.z && ratGleich(wb, ratMinus(b))) return { art: "falsch", text: anfang + "Prüfe das Vorzeichen von b." };
      if (nullstelle && ratGleich(wb, nullstelle)) return { art: "falsch", text: anfang + "Du hast den Schnittpunkt mit der x-Achse abgelesen. Für b brauchst du die y-Achse." };
      return { art: "falsch", text: anfang + "Schau, wo die Gerade die y-Achse (senkrechte Achse) schneidet." };
    },
    loese() {
      eb.setzen(b);
      em.setzen(m);
      k.punkt(0, b.z);
      if (stufe > 1) dreieckAb(k, m, b);
      return ["b = ", ratBild(b), " und m = ", ratBild(m), `: ${m.n} nach rechts, ${Math.abs(m.z)} nach ${m.z > 0 ? "oben" : "unten"}.`];
    }
  };
}, DREI_STUFEN);

/* Übung 2: Zeichnen. Stufe 1: Punkt auf der y-Achse ist gegeben. Stufe 2: ganze Steigung.
   Stufe 3: Bruch als Steigung. Stufe 4: besondere Formen. */
uebung("zeichnen", (stufe) => {
  let m, b, umgestellt = false;
  if (stufe <= 2) { m = ganzeSteigung(); b = passendesB(m, true); }
  else if (stufe === 3) { m = bruchSteigung(); b = passendesB(m, true); }
  else {
    const art = zufall(1, 3);
    m = art === 1 ? rat(0) : wahl([ganzeSteigung, bruchSteigung])();
    b = art === 2 ? rat(0) : passendesB(m, true);
    umgestellt = art === 3;
  }
  const flaeche = zeichenFlaeche({ fest: stufe === 1 ? [0, b.z] : null });
  return {
    schluessel: kennung(m, b),
    inhalt: [
      absatz("Zeichne den Graphen zu ", termBild(m, b, umgestellt), ". ", stufe === 1
        ? "Der Punkt auf der y-Achse ist schon markiert. Tippe einen zweiten Punkt an."
        : "Tippe zwei Punkte an. Du kannst sie danach noch verschieben."),
      flaeche.bild
    ],
    pruefe() {
      const p = flaeche.punkte();
      if (p.length < 2) return { art: "offen", text: stufe === 1 ? "Tippe noch einen zweiten Punkt an." : "Tippe zwei Punkte an, dann entsteht die Gerade." };
      const [[x1, y1], [x2, y2]] = p;
      if (x1 === x2) return { art: "falsch", text: "Eine senkrechte Gerade ist kein Graph einer linearen Funktion. Gehe vom ersten Punkt auch nach rechts." };
      const mm = rat(y2 - y1, x2 - x1);
      const bb = rat(y1 * mm.n - mm.z * x1, mm.n);
      const bStimmt = ratGleich(bb, b);
      if (ratGleich(mm, m) && bStimmt) return { art: "richtig", text: "Richtig!" };
      if (ratGleich(mm, m)) return { art: "falsch", text: `Die Steigung stimmt. Die Gerade muss die y-Achse aber bei ${ratText(b)} schneiden.` };
      const anfang = bStimmt ? "Der y-Achsenabschnitt stimmt. " : "";
      if (m.z === 0) return { art: "falsch", text: anfang + "Hier kommt kein x vor, also ist m = 0. Die Gerade steigt und fällt nicht." };
      if (ratGleich(mm, ratMinus(m))) return { art: "falsch", text: anfang + (m.z > 0 ? "m ist positiv, die Gerade muss steigen." : "m ist negativ, die Gerade muss fallen.") };
      if (mm.z && Math.abs(mm.z * m.z) === mm.n * m.n) return { art: "falsch", text: anfang + "Du hast bei der Steigung die Richtungen vertauscht. Der Nenner geht nach rechts, der Zähler nach oben oder unten." };
      if (bStimmt) return { art: "falsch", text: anfang + (m.n === 1 ? "Gehe von dort 1 nach rechts. Wie weit musst du dann nach oben oder unten?" : `Gehe von dort ${m.n} nach rechts. Wie weit musst du dann nach oben oder unten?`) };
      return { art: "falsch", text: "Beginne mit dem y-Achsenabschnitt b auf der y-Achse. Zeichne von dort ein Steigungsdreieck." };
    },
    loese() {
      flaeche.setzen([[0, b.z], m.z === 0 ? [3, b.z] : [m.n, b.z + m.z]]);
      if (m.z) flaeche.dreieck(0, b.z, m.n, m.z);
      return m.z === 0 ? [`Die Gerade verläuft parallel zur x-Achse durch (0 | ${ratText(b)}).`]
        : [`Beginne bei (0 | ${ratText(b)}). Gehe ${m.n} nach rechts und ${Math.abs(m.z)} nach ${m.z > 0 ? "oben" : "unten"}.`];
    }
  };
}, VIER_STUFEN);

/* Übung 3: Term ablesen. Stufe 1: ganze positive Steigung. Stufe 2: auch negative.
   Stufe 3: Steigungen, die sich als Dezimalzahl schreiben lassen. */
function dezimalSteigung() {
  let z, n;
  do { n = wahl([2, 2, 4, 5]); z = zufall(1, 5); } while (ggt(z, n) !== 1);
  return rat(z * vorzeichen(), n);
}

uebung("ablesen", (stufe) => {
  const m = stufe === 1 ? rat(zufall(1, 3)) : stufe === 2 ? ganzeSteigung() : dezimalSteigung();
  const b = passendesB(m);
  const k = graph(m, b);
  const eingabe = termEingabe();
  return {
    schluessel: kennung(m, b),
    inhalt: [absatz("Lies den Term der linearen Funktion ab.", stufe === 3 ? " Schreibe die Steigung als Dezimalzahl." : ""), k.bild, eingabe.element],
    pruefe() {
      if (eingabe.leer()) return { art: "offen", text: "Trage einen Term ein, zum Beispiel 4x − 7." };
      const e = eingabe.lesen();
      if (!e) return { art: "offen", text: "Diesen Term verstehe ich nicht. Schreibe ihn so wie 4x − 7 oder 1,5x + 2." };
      const mStimmt = ratGleich(e.m, m), bStimmt = ratGleich(e.b, b);
      if (mStimmt && bStimmt) return { art: "richtig", text: ["Richtig! f(x) = ", termText(m, b)] };
      if (ratGleich(e.m, b) && ratGleich(e.b, m)) return { art: "falsch", text: "Du hast m und b vertauscht. Die Steigung steht vor dem x." };
      if (mStimmt) return { art: "falsch", text: "Die Steigung stimmt. Prüfe, wo die Gerade die y-Achse schneidet." };
      if (e.m.z === 0) return { art: "falsch", text: "In deinem Term fehlt das x. Die Steigung steht vor dem x." };
      const anfang = bStimmt ? "Der y-Achsenabschnitt stimmt. " : "Beide Zahlen stimmen noch nicht. Beginne mit dem Schnittpunkt mit der y-Achse. Zur Steigung: ";
      return { art: "falsch", text: anfang + steigungPruefen(e.m, m).text };
    },
    loese() {
      eingabe.setzen(m, b);
      k.punkt(0, b.z);
      dreieckAb(k, m, b);
      return ["b = ", ratBild(b), " und m = ", ratBild(m), ...(m.n > 1 ? [` = ${ratDezimalText(m)}`] : []), `, also f(x) = ${termText(m, b)}`];
    }
  };
}, DREI_STUFEN);

/* Übung 4: Zuordnen. Stufe 1: entweder m oder b ist bei allen gleich. Stufe 2: gemischt. */
uebung("zuordnen", (stufe) => {
  const namen = ["A", "B", "C"];
  let funktionen;
  if (stufe === 1) {
    if (Math.random() < 0.5) {
      const m = wahl([rat(1), rat(-1), rat(1, 2), rat(-1, 2), rat(2)]);
      funktionen = mischen([-3, -1, 1, 3]).slice(0, 3).map((b) => ({ m, b: rat(b) }));
    } else {
      const b = rat(zufall(-2, 2));
      funktionen = mischen([rat(2), rat(1, 2), rat(-1), rat(-3), rat(1)]).slice(0, 3).map((m) => ({ m, b }));
    }
  } else {
    // Verwechslungsgefahr: Vorzeichen von m oder b, vertauschte Zahlen
    const z = zufall(1, 3), b = wahl([1, 2, 3].filter((x) => x !== z));
    funktionen = mischen([[z, b], [-z, b], [z, -b], [b, z], [-z, -b]]).slice(0, 3).map(([m, c]) => ({ m: rat(m), b: rat(c) }));
  }
  const k = koordinatensystem(6, "Drei Geraden A, B und C");
  funktionen.forEach((f, i) => k.gerade(ratWert(f.m), f.b.z, `g${i + 1}`, namen[i]));
  const reihenfolge = mischen([0, 1, 2]);
  const felder = reihenfolge.map(() => wahlKnoepfe(namen.map((t) => ({ wert: t, text: t }))));
  return {
    schluessel: funktionen.map((f) => kennung(f.m, f.b)).join(),
    inhalt: [absatz("Welche Gerade gehört zu welchem Term?"), k.bild,
      el("div", { class: "zeilen" }, ...reihenfolge.map((i, zeile) =>
        el("div", { class: "vergleichszeile" }, termBild(funktionen[i].m, funktionen[i].b), felder[zeile].element)))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile einen Buchstaben." };
      const falsch = reihenfolge.find((i, zeile) => felder[zeile].wert() !== namen[i]);
      if (falsch === undefined) return { art: "richtig", text: "Richtig!" };
      const f = funktionen[falsch];
      return { art: "falsch", text: ["Prüfe ", termBild(f.m, f.b), `: Wo schneidet die Gerade die y-Achse? Muss sie steigen oder fallen?`] };
    },
    loese() {
      felder.forEach((feld, zeile) => feld.setzen(namen[reihenfolge[zeile]]));
      return funktionen.flatMap((f, i) => [`${i ? ", " : ""}${namen[i]}: `, termBild(f.m, f.b)]);
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: Aussagen. Stufe 1: am Graphen. Stufe 2: am Term. */
uebung("aussagen", (stufe) => {
  const m = wahl([ganzeSteigung, bruchSteigung])();
  const b = passendesB(m, true);
  const umgestellt = Math.random() < 0.5;
  const k = graph(m, b);
  const steigt = m.z > 0;
  const anderesM = m.n === 1 ? (Math.abs(m.z) === 1 ? rat(3 * m.z) : rat(Math.sign(m.z), Math.abs(m.z))) : rat(Math.sign(m.z) * m.n, Math.abs(m.z));
  const aussagen = [
    wahl([true, false]) ? ["Die Gerade steigt.", steigt] : ["Die Gerade fällt.", !steigt],
    wahl([[`Die Gerade schneidet die y-Achse bei ${ratText(b)}.`, true], [`Die Gerade schneidet die y-Achse bei ${ratText(ratMinus(b))}.`, false]]),
    wahl([["Die Steigung ist ", m, true], ["Die Steigung ist ", ratMinus(m), false], ["Die Steigung ist ", anderesM, false]]),
    wahl([[`Geht man ${m.n} nach rechts, geht es ${Math.abs(m.z)} nach ${steigt ? "oben" : "unten"}.`, true],
      [`Geht man ${m.n} nach rechts, geht es ${Math.abs(m.z)} nach ${steigt ? "unten" : "oben"}.`, false]]),
    wahl([[`Der Punkt (${m.n} | ${ratText(rat(b.z + m.z))}) liegt auf der Geraden.`, true],
      [`Der Punkt (${m.n} | ${ratText(rat(b.z - m.z))}) liegt auf der Geraden.`, false]])
  ].map((a) => (a.length === 3 ? { inhalt: [a[0], ratBild(a[1]), "."], richtig: a[2] } : { inhalt: [a[0]], richtig: a[1] }));
  // Mindestens eine Aussage muss stimmen.
  if (!aussagen.some((a) => a.richtig)) aussagen[1] = { inhalt: [`Die Gerade schneidet die y-Achse bei ${ratText(b)}.`], richtig: true };
  const karten = auswahlKarten(mischen(aussagen), "aussagen");
  return {
    schluessel: kennung(m, b),
    inhalt: [absatz("Wähle alle ", fett("richtigen"), " Aussagen."),
      stufe === 1 ? k.bild : el("p", { class: "term-gross" }, termBild(m, b, umgestellt)), karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Aussage aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Aussage ist falsch. Bestimme zuerst m und b und achte auf die Vorzeichen." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Aussage." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      return [termBild(m, b), ": m = ", ratBild(m), " und b = ", ratBild(b)];
    }
  };
}, ZWEI_STUFEN);

/* ---------- Funktionswerte und Punktprobe ---------- */
// Zahl im Term mit Klammern, wenn sie negativ ist: 3 · (−2)
const eingesetzt = (r) => (r.z < 0 ? `(${ratText(r)})` : ratText(r));
// m · x + b als Text, z. B. "−1 · x + 3"
const mxb = (m, b) => `${ratText(m)} · x ${b.z < 0 ? "−" : "+"} ${ratText(rat(Math.abs(b.z), b.n))}`;
const punktText = (x, y) => `(${ratText(x)} | ${ratText(y)})`;
// Zufällige x-Stelle: bei Brüchen als Steigung ein Vielfaches des Nenners, damit es aufgeht
function stelle(m, negativ) {
  let x;
  do { x = m.n * zufall(negativ ? -4 : 1, 4); } while (x === 0 || Math.abs(x) > 8);
  return rat(x);
}
// Typische Fehler beim Einsetzen erkennen
function funktionswertTipp(e, m, b, x) {
  const ohneVorzeichen = fVon(m, b, rat(Math.abs(x.z), x.n));
  if (x.z < 0 && ratGleich(e, ohneVorzeichen)) return `Achte auf das Vorzeichen von x. Setze x in Klammern ein: ${ratText(m)} · ${eingesetzt(x)}.`;
  if (ratGleich(e, ratMal(m, x))) return "Du hast b vergessen. Addiere am Ende noch b.";
  if (ratGleich(e, ratPlus(m, ratPlus(x, b)))) return "Zwischen m und x steht ein Malpunkt: m · x + b.";
  return `Setze x = ${ratText(x)} ein: ${ratText(m)} · ${eingesetzt(x)} ${b.z < 0 ? "−" : "+"} ${ratText(rat(Math.abs(b.z), b.n))}. Rechne Punkt vor Strich.`;
}
const rechenweg = (m, b, x) => `f(${ratText(x)}) = ${m.z === 0 ? "" : `${ratText(m)} · ${eingesetzt(x)} `}${b.z < 0 ? "−" : "+"} ${ratText(rat(Math.abs(b.z), b.n))} = ${ratText(fVon(m, b, x))}`;

/* Übung 6: Funktionswerte. Stufe 1: positive Zahlen. Stufe 2: auch negative Zahlen.
   Stufe 3: Wertetabelle, auch Brüche als Steigung. */
uebung("funktionswerte", (stufe) => {
  const m = stufe === 1 ? rat(zufall(1, 5)) : stufe === 2 ? rat(zufall(1, 5) * vorzeichen()) : wahl([ganzeSteigung, bruchSteigung])();
  const b = rat(stufe === 1 ? zufall(1, 9) : zufall(-9, 9) || 4);
  if (stufe < 3) {
    const x = stufe === 1 ? rat(zufall(1, 9)) : stelle(m, true);
    const feld = ratEingabe(`f(${ratText(x)})`);
    return {
      schluessel: kennung(m, b) + ratText(x),
      inhalt: [absatz("Berechne den Funktionswert."), el("p", { class: "term-gross" }, termBild(m, b)),
        el("div", { class: "werte" }, el("span", {}, `f(${ratText(x)}) =`, feld.element))],
      pruefe() {
        const e = feld.lesen();
        if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
        if (ratGleich(e, fVon(m, b, x))) return { art: "richtig", text: "Richtig!" };
        return { art: "falsch", text: funktionswertTipp(e, m, b, x) };
      },
      loese() { feld.setzen(fVon(m, b, x)); return [rechenweg(m, b, x)]; }
    };
  }
  // Wertetabelle mit vier Stellen
  let xs;
  do { xs = [stelle(m, true), stelle(m, true), stelle(m, true), rat(0)]; } while (new Set(xs.map(ratText)).size < 4);
  xs.sort((p, q) => ratWert(p) - ratWert(q));
  const felder = xs.map((x) => ratEingabe(`f(${ratText(x)})`));
  return {
    schluessel: kennung(m, b),
    inhalt: [absatz("Fülle die Wertetabelle aus."), el("p", { class: "term-gross" }, termBild(m, b)),
      el("div", { class: "tabelle" }, el("table", { class: "wertetabelle" },
        el("tr", {}, el("th", { scope: "row" }, "x"), ...xs.map((x) => el("td", {}, ratText(x)))),
        el("tr", {}, el("th", { scope: "row" }, "f(x)"), ...felder.map((f) => el("td", {}, f.element)))))],
    pruefe() {
      const werte = felder.map((f) => f.lesen());
      if (werte.some((w) => !w)) return { art: "offen", text: "Fülle alle Felder mit Zahlen aus." };
      const falsch = xs.findIndex((x, i) => !ratGleich(werte[i], fVon(m, b, x)));
      if (falsch < 0) return { art: "richtig", text: "Richtig!" };
      const anzahl = xs.filter((x, i) => ratGleich(werte[i], fVon(m, b, x))).length;
      return { art: "falsch", text: `${anzahl} von 4 Werten stimmen. Prüfe f(${ratText(xs[falsch])}): ` + funktionswertTipp(werte[falsch], m, b, xs[falsch]) };
    },
    loese() {
      felder.forEach((f, i) => f.setzen(fVon(m, b, xs[i])));
      return xs.flatMap((x, i) => [i ? " ;  " : "", rechenweg(m, b, x)]);
    }
  };
}, DREI_STUFEN);

/* Übung 7: Punktprobe. Stufe 1: ganze Zahlen. Stufe 2: auch Brüche als Steigung.
   Stufe 3: fehlende Koordinate bestimmen. */
uebung("punktprobe", (stufe) => {
  const m = stufe === 2 ? wahl([ganzeSteigung, bruchSteigung])() : rat(zufall(1, 4) * vorzeichen());
  const b = rat(zufall(-6, 6) || 2);
  const x = stelle(m, true);
  const y = fVon(m, b, x);
  const umgestellt = Math.random() < 0.3;
  if (stufe === 3) {
    const fehltY = Math.random() < 0.5;
    const feld = ratEingabe(fehltY ? "y-Koordinate" : "x-Koordinate");
    return {
      schluessel: kennung(m, b) + ratText(x),
      inhalt: [
        absatz("Ergänze die fehlende Koordinate so, dass der Punkt auf dem Graphen liegt."),
        el("p", { class: "term-gross" }, termBild(m, b, umgestellt)),
        el("div", { class: "werte" }, el("span", {}, "P(", ...(fehltY ? [ratText(x), " |", feld.element] : [feld.element, "| ", ratText(y)]), ")"))
      ],
      pruefe() {
        const e = feld.lesen();
        if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
        if (fehltY ? ratGleich(e, y) : ratGleich(e, x)) return { art: "richtig", text: "Richtig!" };
        if (fehltY) return { art: "falsch", text: funktionswertTipp(e, m, b, x) };
        if (ratGleich(fVon(m, b, e), y)) return { art: "richtig", text: "Richtig!" };
        return { art: "falsch", text: `Setze ${ratText(y)} für f(x) ein: ${ratText(y)} = ${mxb(m, b)}. Löse diese Gleichung nach x auf.` };
      },
      loese() {
        feld.setzen(fehltY ? y : x);
        return fehltY ? [rechenweg(m, b, x), `, also P${punktText(x, y)}.`]
          : [`${ratText(y)} = ${mxb(m, b)} ergibt x = ${ratText(x)}. Probe: ${rechenweg(m, b, x)}.`];
      }
    };
  }
  // Etwa die Hälfte der Punkte liegt nicht auf dem Graphen.
  const liegt = Math.random() < 0.5;
  const py = liegt ? y : ratPlus(y, rat(wahl([-3, -2, -1, 1, 2, 3])));
  const feld = ratEingabe(`f(${ratText(x)})`);
  const antwort = wahlKnoepfe([{ wert: true, text: "liegt auf dem Graphen" }, { wert: false, text: "liegt nicht auf dem Graphen" }]);
  return {
    schluessel: kennung(m, b) + ratText(x),
    inhalt: [
      absatz("Mache die Punktprobe. Berechne den Funktionswert und entscheide."),
      el("p", { class: "term-gross" }, termBild(m, b, umgestellt)),
      el("p", { class: "term-gross punkt-zeile" }, "Punkt P", punktText(x, py)),
      el("div", { class: "werte" }, el("span", {}, `f(${ratText(x)}) =`, feld.element)),
      el("div", { class: "zeilen" }, el("div", { class: "vergleichszeile" }, "P", antwort.element))
    ],
    pruefe() {
      const e = feld.lesen();
      if (!e || antwort.wert() === null) return { art: "offen", text: "Berechne den Funktionswert und wähle eine Antwort." };
      if (!ratGleich(e, y)) {
        if (ratGleich(e, fVon(m, b, py))) return { art: "falsch", text: "Du hast die y-Koordinate eingesetzt. Setze die x-Koordinate ein." };
        return { art: "falsch", text: "Der Funktionswert stimmt noch nicht. " + funktionswertTipp(e, m, b, x) };
      }
      if (antwort.wert() !== liegt) return { art: "falsch", text: `Der Funktionswert stimmt. Vergleiche ihn mit der y-Koordinate von P: ${ratText(py)}.` };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      feld.setzen(y);
      antwort.setzen(liegt);
      return [rechenweg(m, b, x), liegt ? `. Das ist die y-Koordinate von P, also liegt P auf dem Graphen.`
        : `. P hat aber die y-Koordinate ${ratText(py)}, also liegt P nicht auf dem Graphen.`];
    }
  };
}, DREI_STUFEN);
