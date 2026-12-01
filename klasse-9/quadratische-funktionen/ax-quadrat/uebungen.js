/* Seite "Funktionen der Form f(x) = ax²" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const quadrat = (x) => ratMal(x, x);
const fWert = (a, x) => ratMal(a, quadrat(x));
const ratDurch = (p, q) => rat(p.z * q.n, p.n * q.z);
const zahl = (r) => ratDezimalText(r);
const klammer = (r) => (r.z < 0 ? `(${ratText(r)})` : ratText(r));

/* f(x) = ax² als Anzeige, a als Bruch oder Dezimalzahl */
function quadTerm(a, name = "f", dezimal = false) {
  const betrag = rat(Math.abs(a.z), a.n);
  const teile = [`${name}(x) = `];
  if (a.z < 0) teile.push("−");
  if (!(betrag.z === 1 && betrag.n === 1)) teile.push(betrag.n === 1 || dezimal ? ratDezimalText(betrag) : bruch(betrag.z, betrag.n));
  teile.push("x²");
  return el("span", { class: "term" }, ...teile);
}

/* ---------- Ausprobieren ---------- */
(function ausprobieren() {
  const ort = document.getElementById("ausprobieren");
  const k = koordinatensystem(6, "Parabel zum eingestellten Wert von a, dazu die Normalparabel");
  const regler = el("input", { type: "range", min: -3, max: 3, step: 0.25, value: 2, "aria-label": "Faktor a" });
  const ausgabe = el("output");
  const term = el("p", { class: "term-gross" });
  const art = el("p", { class: "einleitung", style: "text-align:center" });
  function zeigen() {
    const a = rat(Math.round(Number(regler.value) * 4), 4);
    ausgabe.textContent = ratDezimalText(a);
    term.replaceChildren(quadTerm(a, "f", true));
    const betrag = Math.abs(ratWert(a));
    art.textContent = a.z === 0 ? "Bei a = 0 ist es keine Parabel mehr, sondern die x-Achse."
      : `${a.z > 0 ? "nach oben" : "nach unten"} geöffnet, ${betrag > 1 ? "gestreckt (enger)" : betrag < 1 ? "gestaucht (weiter)" : "so weit wie die Normalparabel"}`;
    k.leeren();
    k.parabel(1, "normal");
    if (a.z) k.parabel(ratWert(a), "g1"); else k.gerade(0, 0, "g1");
  }
  regler.addEventListener("input", zeigen);
  ort.append(el("div", { class: "regler" }, "a", regler, ausgabe), term, art, k.bild);
  zeigen();
})();

/* ---------- Zufallswerte ---------- */
const GANZ = [rat(2), rat(-2), rat(3), rat(-3), rat(-1)];
const BRUCH = [rat(1, 2), rat(-1, 2), rat(1, 4), rat(3, 2), rat(-1, 4), rat(1, 3)];

// Prüft einen Funktionswert und erkennt typische Fehler
function wertTipp(e, a, x) {
  const richtig = fWert(a, x);
  if (ratGleich(e, ratMinus(richtig)) && x.z < 0 && a.z > 0) return `Ein Quadrat ist nie negativ: ${klammer(x)}² = ${ratText(quadrat(x))}.`;
  if (ratGleich(e, ratMinus(richtig))) return "Prüfe das Vorzeichen. Rechne zuerst x², dann mal a.";
  if (ratGleich(e, ratMal(a, ratMal(x, rat(2))))) return "x² heißt x · x, nicht 2 · x.";
  if (ratGleich(e, quadrat(ratMal(a, x)))) return "Quadriere nur x, nicht a · x. Rechne zuerst x², dann mal a.";
  return `Rechne zuerst x² = ${klammer(x)}², dann mal a.`;
}

/* Übung 1: Wertetabelle. Stufe 1: Normalparabel. Stufe 2: ganze Zahlen für a.
   Stufe 3: Brüche für a. */
uebung("tabelle", (stufe) => {
  // ohne Drittel, sonst entstehen periodische Dezimalzahlen
  const a = stufe === 1 ? rat(1) : wahl(stufe === 2 ? GANZ : BRUCH.filter((r) => r.n !== 3));
  const xs = (a.n === 2 || a.n === 4 ? [-4, -2, -1, 0, 1, 3] : [-3, -2, -1, 0, 1, 2]).map((x) => rat(x));
  const auswahl = mischen(xs).slice(0, 5).sort((p, q) => ratWert(p) - ratWert(q));
  const felder = auswahl.map((x) => ratEingabe(`f(${ratText(x)})`));
  return {
    schluessel: ratText(a),
    inhalt: [absatz("Fülle die Wertetabelle aus.", stufe === 3 ? " Ergebnisse mit Komma oder als Bruch." : ""),
      el("p", { class: "term-gross" }, quadTerm(a)),
      el("div", { class: "tabelle" }, el("table", { class: "wertetabelle" },
        el("tr", {}, el("th", { scope: "row" }, "x"), ...auswahl.map((x) => el("td", {}, ratText(x)))),
        el("tr", {}, el("th", { scope: "row" }, "f(x)"), ...felder.map((f) => el("td", {}, f.element)))))],
    pruefe() {
      const werte = felder.map((f) => f.lesen());
      if (werte.some((w) => !w)) return { art: "offen", text: "Fülle alle Felder mit Zahlen aus." };
      const falsch = auswahl.findIndex((x, i) => !ratGleich(werte[i], fWert(a, x)));
      if (falsch < 0) return { art: "richtig", text: "Richtig!" };
      const anzahl = auswahl.filter((x, i) => ratGleich(werte[i], fWert(a, x))).length;
      return { art: "falsch", text: `${anzahl} von ${auswahl.length} Werten stimmen. Prüfe f(${ratText(auswahl[falsch])}): ` + wertTipp(werte[falsch], a, auswahl[falsch]) };
    },
    loese() {
      felder.forEach((f, i) => f.element.querySelector("input").value = zahl(fWert(a, auswahl[i])));
      const x = auswahl.find((v) => v.z < 0) || auswahl[0];
      return [`Zum Beispiel f(${ratText(x)}) = ${ratText(a)} · ${klammer(x)}² = ${ratText(a)} · ${ratText(quadrat(x))} = ${zahl(fWert(a, x))}`];
    }
  };
}, DREI_STUFEN);

/* Übung 2: Eigenschaften. Stufe 1: am Term. Stufe 2: am Graphen mit Normalparabel zum Vergleich. */
uebung("eigenschaften", (stufe) => {
  const a = wahl([...GANZ, ...BRUCH, rat(1), rat(-1)]);
  const betrag = Math.abs(ratWert(a));
  const aussagen = [
    ["nach oben geöffnet", a.z > 0], ["nach unten geöffnet", a.z < 0],
    ["gestreckt (enger als die Normalparabel)", betrag > 1], ["gestaucht (weiter als die Normalparabel)", betrag < 1],
    ["genauso weit wie die Normalparabel", betrag === 1],
    wahl([["Scheitelpunkt S(0 | 0)", true], [`Scheitelpunkt S(0 | ${ratText(a)})`, false]])
  ];
  const karten = auswahlKarten(aussagen.map(([t, r]) => ({ inhalt: [t], richtig: r })), "aussagen");
  let bild;
  if (stufe === 2) {
    const k = koordinatensystem(6, "Parabel und Normalparabel");
    k.parabel(1, "normal");
    k.parabel(ratWert(a), "g1");
    bild = k.bild;
  }
  return {
    schluessel: ratText(a),
    inhalt: [absatz("Wähle alle Eigenschaften, die zur Parabel passen.", stufe === 2 ? " Die gestrichelte Linie ist die Normalparabel." : ""),
      stufe === 1 ? el("p", { class: "term-gross" }, quadTerm(a)) : bild, karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Eigenschaft aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Eigenschaft passt nicht. Achte auf das Vorzeichen von a und darauf, ob a ohne Vorzeichen größer oder kleiner als 1 ist." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Eigenschaft." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      return [quadTerm(a), `: a ist ${a.z > 0 ? "positiv" : "negativ"} und ohne Vorzeichen ${betrag > 1 ? "größer als 1" : betrag < 1 ? "kleiner als 1" : "gleich 1"}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: a ablesen. Stufe 1: ganze Zahlen. Stufe 2: Brüche, Punkt bei x = 2 hilft. */
uebung("ablesen", (stufe) => {
  const a = wahl(stufe === 1 ? [...GANZ, rat(1)] : [rat(1, 2), rat(-1, 2), rat(1, 4), rat(-1, 4), rat(3, 2), rat(-3, 2), rat(3, 4)]);
  const k = koordinatensystem(6, "Parabel der Form f(x) = ax²");
  k.parabel(ratWert(a), "g1");
  const feld = ratEingabe("a");
  const stelle = stufe === 1 ? rat(1) : rat(2);
  return {
    schluessel: ratText(a),
    inhalt: [absatz("Bestimme a.", stufe === 2 ? " Tipp: Lies einen Punkt ab, der genau auf dem Gitter liegt." : ""), k.bild,
      el("div", { class: "werte" }, zeile("a =", feld.element))],
    pruefe() {
      const e = feld.lesen();
      if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
      if (ratGleich(e, a)) return { art: "richtig", text: ["Richtig! ", quadTerm(a)] };
      if (ratGleich(e, ratMinus(a))) return { art: "falsch", text: "Prüfe das Vorzeichen: Ist die Parabel nach oben oder nach unten geöffnet?" };
      if (ratGleich(e, fWert(a, rat(2)))) return { art: "falsch", text: "Das ist f(2). Bei x = 2 gilt f(2) = a · 4. Teile also noch durch 4." };
      return { art: "falsch", text: stufe === 1 ? "Gehe von x = 1 senkrecht zur Parabel. Der y-Wert dort ist a." : "Lies f(2) ab. Wegen f(2) = a · 2² = a · 4 ist a = f(2) : 4." };
    },
    loese() {
      feld.setzen(a);
      k.punkt(ratWert(stelle), ratWert(fWert(a, stelle)));
      return stufe === 1 ? [`f(1) = ${ratText(a)}, also a = ${ratText(a)}.`]
        : [`f(2) = ${ratText(fWert(a, rat(2)))} und f(2) = a · 4, also a = ${ratText(fWert(a, rat(2)))} : 4 = `, ratBild(a), "."];
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Zuordnen. Stufe 1: deutlich verschiedene Parabeln. Stufe 2: leicht verwechselbare. */
uebung("zuordnen", (stufe) => {
  const namen = ["A", "B", "C"];
  const werte = stufe === 1 ? mischen(wahl([[rat(2), rat(1, 2), rat(-1)], [rat(-2), rat(1), rat(1, 4)], [rat(3), rat(-1, 2), rat(1)]]))
    : mischen(wahl([[rat(2), rat(1, 2), rat(-2)], [rat(-1, 2), rat(-2), rat(1, 2)], [rat(3), rat(2), rat(1, 3)], [rat(-1), rat(-3), rat(-1, 3)]]));
  const k = koordinatensystem(6, "Drei Parabeln A, B und C");
  werte.forEach((a, i) => k.parabel(ratWert(a), `g${i + 1}`, namen[i]));
  const reihenfolge = mischen([0, 1, 2]);
  const felder = reihenfolge.map(() => wahlKnoepfe(namen.map((t) => ({ wert: t, text: t }))));
  return {
    schluessel: werte.map(ratText).join(),
    inhalt: [absatz("Welche Parabel gehört zu welchem Term?"), k.bild,
      el("div", { class: "zeilen" }, ...reihenfolge.map((i, z) => el("div", { class: "vergleichszeile" }, quadTerm(werte[i]), felder[z].element)))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile einen Buchstaben." };
      const falsch = reihenfolge.find((i, z) => felder[z].wert() !== namen[i]);
      if (falsch === undefined) return { art: "richtig", text: "Richtig!" };
      return { art: "falsch", text: ["Prüfe ", quadTerm(werte[falsch]), ": Nach oben oder unten geöffnet? Enger oder weiter als die Normalparabel?"] };
    },
    loese() {
      felder.forEach((f, z) => f.setzen(namen[reihenfolge[z]]));
      return werte.flatMap((a, i) => [`${i ? ", " : ""}${namen[i]}: `, quadTerm(a)]);
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: Punktprobe und a bestimmen. Stufe 1: Punktprobe, ganze Zahlen. Stufe 2: Punktprobe mit Brüchen.
   Stufe 3: a bestimmen, sodass der Punkt auf der Parabel liegt. */
uebung("punkt", (stufe) => {
  const a = wahl(stufe === 2 ? BRUCH : [...GANZ, rat(1)]);
  let x;
  do { x = rat(zufall(-4, 4) * (a.n === 3 ? 3 : 1)); } while (x.z === 0 || Math.abs(x.z) > 6);
  if (a.n > 1 && a.n !== 3) x = rat(a.n * wahl([-2, -1, 1, 2]));
  const y = fWert(a, x);
  if (stufe === 3) {
    const ziel = wahl([...GANZ, ...BRUCH, rat(1)]);
    // Bei Brüchen ein Vielfaches des Nenners, damit y ganzzahlig ist
    const px = rat((ziel.n > 1 ? ziel.n * zufall(1, 2) : zufall(1, 4)) * vorzeichen()), py = fWert(ziel, px);
    const feld = ratEingabe("a");
    return {
      schluessel: ratText(ziel) + ratText(px),
      inhalt: [absatz("Bestimme a so, dass der Punkt auf der Parabel f(x) = ax² liegt."),
        el("p", { class: "term-gross" }, `P(${ratText(px)} | ${ratText(py)})`), el("div", { class: "werte" }, zeile("a =", feld.element))],
      pruefe() {
        const e = feld.lesen();
        if (!e) return { art: "offen", text: "Trage eine Zahl ein. Brüche mit Schrägstrich, z. B. 1/2." };
        if (ratGleich(e, ziel)) return { art: "richtig", text: ["Richtig! ", quadTerm(ziel)] };
        if (ratGleich(e, ratDurch(py, px))) return { art: "falsch", text: "Du hast nur durch x geteilt. Teile durch x²." };
        if (ratGleich(e, ratMinus(ziel))) return { art: "falsch", text: "Prüfe das Vorzeichen: x² ist immer positiv, also hat a dasselbe Vorzeichen wie y." };
        return { art: "falsch", text: `Setze ein: ${ratText(py)} = a · ${klammer(px)}². Rechne x² aus und teile dann.` };
      },
      loese() {
        feld.setzen(ziel);
        return [`${ratText(py)} = a · ${klammer(px)}² = a · ${ratText(quadrat(px))}, also a = ${ratText(py)} : ${ratText(quadrat(px))} = `, ratBild(ziel), "."];
      }
    };
  }
  const liegt = Math.random() < 0.5;
  // Falscher Punkt: typische Verwechslungen wie negatives Quadrat oder verdoppelt
  const py = liegt ? y : wahl([ratMinus(y), ratMal(a, ratMal(x, rat(2))), ratPlus(y, rat(wahl([-2, -1, 1, 2])))].filter((v) => !ratGleich(v, y)));
  const feld = ratEingabe(`f(${ratText(x)})`);
  const antwort = wahlKnoepfe([{ wert: true, text: "liegt auf der Parabel" }, { wert: false, text: "liegt nicht auf der Parabel" }]);
  return {
    schluessel: ratText(a) + ratText(x),
    inhalt: [absatz("Mache die Punktprobe."), el("p", { class: "term-gross angaben" }, zeile(quadTerm(a)), zeile(`P(${ratText(x)} | ${ratText(py)})`)),
      el("div", { class: "werte" }, zeile(`f(${ratText(x)}) =`, feld.element)),
      el("div", { class: "zeilen" }, el("div", { class: "vergleichszeile" }, "P", antwort.element))],
    pruefe() {
      const e = feld.lesen();
      if (!e || antwort.wert() === null) return { art: "offen", text: "Berechne den Funktionswert und wähle eine Antwort." };
      if (!ratGleich(e, y)) return { art: "falsch", text: "Der Funktionswert stimmt noch nicht. " + wertTipp(e, a, x) };
      if (antwort.wert() !== liegt) return { art: "falsch", text: `Der Funktionswert stimmt. Vergleiche ihn mit der y-Koordinate von P: ${ratText(py)}.` };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      feld.element.querySelector("input").value = zahl(y);
      antwort.setzen(liegt);
      return [`f(${ratText(x)}) = ${ratText(a)} · ${klammer(x)}² = ${zahl(y)}. ${liegt ? "Das ist die y-Koordinate von P, also liegt P auf der Parabel." : `P hat aber die y-Koordinate ${ratText(py)}, also liegt P nicht auf der Parabel.`}`];
    }
  };
}, DREI_STUFEN);

function vorzeichen() { return wahl([-1, 1]); }
