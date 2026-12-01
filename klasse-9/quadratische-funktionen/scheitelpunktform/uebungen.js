/* Seite "Scheitelpunktform" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const vorzeichen = () => wahl([-1, 1]);
const ratDurch = (p, q) => rat(p.z * q.n, p.n * q.z);
const kennung = (a, d, e) => [a, d, e].map(ratText).join(";");
const fWert = (a, d, e, x) => ratPlus(ratMal(a, ratMal(ratPlus(x, ratMinus(d)), ratPlus(x, ratMinus(d)))), e);

/* Vergleicht a, d, e und gibt einen passenden Tipp */
function termTipp(e, a, d, eW, graph = false) {
  if (!ratGleich(e.d, d)) {
    if (ratGleich(e.d, ratMinus(d))) return "Prüfe das Vorzeichen in der Klammer: Liegt S rechts von der y-Achse, steht in der Klammer ein Minus.";
    return graph ? "Lies zuerst den Scheitelpunkt ab. Seine x-Koordinate ist d." : "Prüfe d, die Verschiebung nach rechts oder links.";
  }
  if (!ratGleich(e.e, eW)) return ratGleich(e.e, ratMinus(eW)) ? "Prüfe das Vorzeichen von e." : "Prüfe e: Das ist die y-Koordinate des Scheitelpunkts.";
  if (ratGleich(e.a, ratMinus(a))) return "Der Scheitelpunkt stimmt. Ist die Parabel nach oben oder nach unten geöffnet?";
  return "Der Scheitelpunkt stimmt. Prüfe a: Gehe vom Scheitelpunkt 1 nach rechts. Wie weit geht es nach oben oder unten?";
}

/* ---------- Ausprobieren ---------- */
(function ausprobieren() {
  const ort = document.getElementById("ausprobieren");
  const k = koordinatensystem(6, "Parabel zu den eingestellten Werten");
  const regler = (name, min, max, schritt, wert) => el("input", { type: "range", min, max, step: schritt, value: wert, "aria-label": name });
  const ra = regler("a", -3, 3, 0.5, 1), rd = regler("d", -4, 4, 1, 2), re = regler("e", -4, 4, 1, -1);
  const [oa, od, oe] = [el("output"), el("output"), el("output")];
  const term = el("p", { class: "term-gross" }), scheitel = el("p", { class: "einleitung", style: "text-align:center" });
  function zeigen() {
    let a = rat(Math.round(Number(ra.value) * 2), 2);
    if (a.z === 0) a = rat(1, 2);
    const d = rat(Number(rd.value)), e = rat(Number(re.value));
    oa.textContent = ratDezimalText(a); od.textContent = ratText(d); oe.textContent = ratText(e);
    term.replaceChildren(scheitelTerm(a, d, e));
    scheitel.textContent = `Scheitelpunkt S(${ratText(d)} | ${ratText(e)})`;
    k.leeren();
    k.parabel(ratWert(a), "g1", "", d.z, e.z);
    k.punkt(d.z, e.z);
  }
  [ra, rd, re].forEach((r) => r.addEventListener("input", zeigen));
  ort.append(el("div", { class: "regler" }, "a", ra, oa, "d", rd, od, "e", re, oe), term, scheitel, k.bild);
  zeigen();
})();

/* ---------- Zufallswerte ---------- */
const A_GANZ = [rat(2), rat(-2), rat(-1), rat(3)];
const A_BRUCH = [rat(1, 2), rat(-1, 2), rat(1, 4), rat(3, 2)];
// Scheitelpunkt so, dass S und die Nachbarpunkte im Bild liegen
function scheitelImBild(a, schritt = 1) {
  const h = ratWert(ratMal(a, rat(schritt * schritt)));
  let d, e;
  do { d = zufall(-4, 4); e = zufall(-4, 4); } while (Math.abs(d) + schritt > 6 || Math.abs(e + h) > 6);
  return [rat(d), rat(e)];
}

/* Übung 1: Scheitelpunkt ablesen. Stufe 1: a = 1. Stufe 2: mit Faktor a. */
uebung("scheitel", (stufe) => {
  const a = stufe === 1 ? rat(1) : wahl([...A_GANZ, ...A_BRUCH]);
  const d = rat(zufall(-6, 6)), e = rat(zufall(-6, 6));
  const ex = ratEingabe("x-Koordinate"), ey = ratEingabe("y-Koordinate");
  return {
    schluessel: kennung(a, d, e),
    inhalt: [absatz("Gib den Scheitelpunkt an."), el("p", { class: "term-gross" }, scheitelTerm(a, d, e)),
      el("div", { class: "werte" }, zeile("S(", ex.element, "|", ey.element, ")"))],
    pruefe() {
      const x = ex.lesen(), y = ey.lesen();
      if (!x || !y) return { art: "offen", text: "Trage beide Koordinaten ein." };
      if (ratGleich(x, d) && ratGleich(y, e)) return { art: "richtig", text: "Richtig!" };
      if (ratGleich(x, e) && ratGleich(y, d) && !ratGleich(d, e)) return { art: "falsch", text: "Du hast x und y vertauscht. Die Zahl aus der Klammer gehört zur x-Koordinate." };
      if (!ratGleich(x, d)) {
        if (ratGleich(x, ratMinus(d))) return { art: "falsch", text: "Prüfe das Vorzeichen der x-Koordinate: (x − 3)² gehört zu x = 3, (x + 3)² zu x = −3." };
        if (ratGleich(x, a) && !ratGleich(a, d)) return { art: "falsch", text: "a ist der Faktor vor der Klammer. Er hat mit dem Scheitelpunkt nichts zu tun." };
        return { art: "falsch", text: "Die x-Koordinate steht in der Klammer. Für welches x wird die Klammer 0?" };
      }
      return { art: "falsch", text: "x stimmt. Die y-Koordinate ist die Zahl am Ende, mit Vorzeichen. Fehlt sie, ist sie 0." };
    },
    loese() {
      ex.setzen(d); ey.setzen(e);
      return [`S(${ratText(d)} | ${ratText(e)}). Die Klammer wird 0 bei x = ${ratText(d)}, am Ende steht ${ratText(e)}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Parabel zeichnen mit drei Punkten. Stufe 1: a = 1. Stufe 2: mit Faktor a. */
uebung("zeichnen", (stufe) => {
  const a = stufe === 1 ? rat(1) : wahl([rat(-1), rat(2), rat(-2), rat(1, 2), rat(-1, 2)]);
  const schritt = a.n === 2 ? 2 : 1;
  const [d, e] = scheitelImBild(a, schritt);
  const flaeche = punkteFlaeche({
    anzahl: 3,
    zeichnen: parabelDurchPunkte
  });
  const liegt = ([x, y]) => ratGleich(rat(y), fWert(a, d, e, rat(x)));
  return {
    schluessel: kennung(a, d, e),
    inhalt: [absatz("Zeichne die Parabel zu ", scheitelTerm(a, d, e), ". Tippe den Scheitelpunkt und zwei weitere Punkte der Parabel an. Antippen eines Punktes entfernt ihn wieder."), flaeche.bild],
    pruefe() {
      const p = flaeche.punkte();
      if (p.length < 3) return { art: "offen", text: `Setze noch ${3 - p.length} ${p.length === 2 ? "Punkt" : "Punkte"}.` };
      if (!p.some((q) => q[0] === d.z && q[1] === e.z)) {
        const falsch = p.find((q) => q[0] === -d.z && q[1] === e.z);
        return { art: "falsch", text: falsch ? "Prüfe die x-Koordinate des Scheitelpunkts: Minus in der Klammer bedeutet nach rechts." : "Setze den Scheitelpunkt S(d | e). Lies ihn am Term ab." };
      }
      const falsch = p.find((q) => !liegt(q));
      if (falsch) return { art: "falsch", text: `Der Scheitelpunkt stimmt. Der Punkt (${falsch[0]} | ${falsch[1]}) liegt aber nicht auf der Parabel. Gehe vom Scheitelpunkt ${schritt} nach rechts oder links und dann ${ratText(rat(Math.abs(ratMal(a, rat(schritt * schritt)).z), ratMal(a, rat(schritt * schritt)).n))} nach ${a.z > 0 ? "oben" : "unten"}.` };
      if (new Set(p.map((q) => q[0])).size < 3) return { art: "falsch", text: "Zwei Punkte liegen übereinander. Wähle drei verschiedene x-Werte." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      flaeche.setzen([[d.z, e.z], [d.z - schritt, ratWert(fWert(a, d, e, rat(d.z - schritt)))], [d.z + schritt, ratWert(fWert(a, d, e, rat(d.z + schritt)))]]);
      const h = ratMal(a, rat(schritt * schritt));
      return [`Scheitelpunkt S(${ratText(d)} | ${ratText(e)}). Von dort ${schritt} nach rechts oder links, dann ${betragText(h)} nach ${h.z > 0 ? "oben" : "unten"}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: Term am Graphen ablesen. Stufe 1: Normalparabel verschoben. Stufe 2: a = −1.
   Stufe 3: gestreckt oder gestaucht. */
uebung("ablesen", (stufe) => {
  const a = stufe === 1 ? rat(1) : stufe === 2 ? rat(-1) : wahl([rat(2), rat(-2), rat(1, 2), rat(-1, 2)]);
  const schritt = a.n === 2 ? 2 : 1;
  const [d, e] = scheitelImBild(a, schritt);
  const k = koordinatensystem(6, "Verschobene Parabel");
  k.parabel(ratWert(a), "g1", "", d.z, e.z);
  const feld = termFeld();
  return {
    schluessel: kennung(a, d, e),
    inhalt: [absatz("Gib den Term in Scheitelpunktform an, zum Beispiel 2(x-1)^2+3."), k.bild, feld.element],
    pruefe() {
      if (feld.leer()) return { art: "offen", text: "Trage einen Term ein." };
      const t = feld.lesen();
      if (!t) return { art: "offen", text: "Diesen Term verstehe ich nicht. Schreibe ihn so: a(x-d)^2+e, zum Beispiel -(x+2)^2+1." };
      if (ratGleich(t.a, a) && ratGleich(t.d, d) && ratGleich(t.e, e)) return { art: "richtig", text: ["Richtig! ", scheitelTerm(a, d, e)] };
      return { art: "falsch", text: termTipp(t, a, d, e, true) };
    },
    loese() {
      feld.setzen(a, d, e);
      k.punkt(d.z, e.z);
      return [`S(${ratText(d)} | ${ratText(e)}) und a = ${ratText(a)}: `, scheitelTerm(a, d, e)];
    }
  };
}, DREI_STUFEN);

/* Übung 4: Zuordnen. Stufe 1: verschiedene Scheitelpunkte. Stufe 2: leicht verwechselbare Vorzeichen. */
uebung("zuordnen", (stufe) => {
  const namen = ["A", "B", "C"];
  let liste;
  if (stufe === 1) {
    const s = mischen([[-3, 1], [2, -2], [0, 3], [3, 2], [-2, -3], [1, 0]]).slice(0, 3);
    liste = s.map(([d, e]) => ({ a: rat(1), d: rat(d), e: rat(e) }));
  } else {
    const d = zufall(1, 3), e = zufall(1, 3);
    liste = mischen([[1, d, e], [1, -d, e], [1, d, -e], [-1, d, e], [1, e, d]].filter(([, x, y], i, l) => l.findIndex(([, p, q]) => p === x && q === y) === i))
      .slice(0, 3).map(([a, x, y]) => ({ a: rat(a), d: rat(x), e: rat(y) }));
  }
  const k = koordinatensystem(6, "Drei Parabeln A, B und C");
  liste.forEach((p, i) => { k.parabel(ratWert(p.a), `g${i + 1}`, namen[i], p.d.z, p.e.z); });
  const reihenfolge = mischen([0, 1, 2]);
  const felder = reihenfolge.map(() => wahlKnoepfe(namen.map((t) => ({ wert: t, text: t }))));
  return {
    schluessel: liste.map((p) => kennung(p.a, p.d, p.e)).join(),
    inhalt: [absatz("Welche Parabel gehört zu welchem Term?"), k.bild,
      el("div", { class: "zeilen" }, ...reihenfolge.map((i, z) => el("div", { class: "vergleichszeile" }, scheitelTerm(liste[i].a, liste[i].d, liste[i].e), felder[z].element)))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile einen Buchstaben." };
      const falsch = reihenfolge.find((i, z) => felder[z].wert() !== namen[i]);
      if (falsch === undefined) return { art: "richtig", text: "Richtig!" };
      const p = liste[falsch];
      return { art: "falsch", text: ["Prüfe ", scheitelTerm(p.a, p.d, p.e), ": Wo liegt der Scheitelpunkt? Nach oben oder unten geöffnet?"] };
    },
    loese() {
      felder.forEach((f, z) => f.setzen(namen[reihenfolge[z]]));
      return liste.flatMap((p, i) => [`${i ? ", " : ""}${namen[i]}: S(${ratText(p.d)} | ${ratText(p.e)})`]);
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: Term aufstellen. Stufe 1: S und a gegeben. Stufe 2: S und ein Punkt, a ganzzahlig.
   Stufe 3: S und ein Punkt, a als Bruch. */
uebung("aufstellen", (stufe) => {
  const a = stufe === 3 ? wahl(A_BRUCH.concat([rat(-1, 4), rat(2, 3)])) : wahl([...A_GANZ, rat(1)]);
  const d = rat(zufall(-4, 4)), e = rat(zufall(-6, 6));
  // Punkt mit ganzen Koordinaten: Abstand zu d als Vielfaches des Nenners
  const schritt = a.n === 1 ? wahl([-2, -1, 1, 2]) : (a.n === 3 ? 3 : 2) * vorzeichen();
  const px = ratPlus(d, rat(schritt)), py = fWert(a, d, e, px);
  const feld = termFeld();
  const angabe = stufe === 1 ? [`S(${ratText(d)} | ${ratText(e)})`, ["a = ", ratBild(a)]] : [`S(${ratText(d)} | ${ratText(e)})`, `P(${ratText(px)} | ${ratText(py)})`];
  return {
    schluessel: kennung(a, d, e) + ratText(px),
    inhalt: [absatz(stufe === 1 ? "Stelle den Term in Scheitelpunktform auf." : "Die Parabel hat den Scheitelpunkt S und geht durch P. Bestimme a und stelle den Term auf.", " Schreibe ² als ^2."),
      el("p", { class: "term-gross angaben" }, ...angabe.map((x) => zeile(...[].concat(x)))), feld.element],
    pruefe() {
      if (feld.leer()) return { art: "offen", text: "Trage einen Term ein, zum Beispiel 2(x-1)^2+3." };
      const t = feld.lesen();
      if (!t) return { art: "offen", text: "Diesen Term verstehe ich nicht. Schreibe ihn so: a(x-d)^2+e, zum Beispiel -(x+2)^2+1." };
      if (ratGleich(t.a, a) && ratGleich(t.d, d) && ratGleich(t.e, e)) return { art: "richtig", text: ["Richtig! ", scheitelTerm(a, d, e)] };
      if (stufe > 1 && ratGleich(t.d, d) && ratGleich(t.e, e)) {
        const dx = ratPlus(px, ratMinus(d));
        if (ratGleich(t.a, ratDurch(ratPlus(py, ratMinus(e)), dx))) return { art: "falsch", text: "Du hast (x − d) nicht quadriert. Setze P ein: y = a · (x − d)² + e." };
        return { art: "falsch", text: `Der Scheitelpunkt stimmt. Setze P ein: ${ratText(py)} = a · (${ratText(px)} − ${ratText(d).replace(/^−/, "(−") + (d.z < 0 ? ")" : "")})² ${e.z < 0 ? "−" : "+"} ${betragText(e)}. Löse nach a auf.` };
      }
      return { art: "falsch", text: termTipp(t, a, d, e) };
    },
    loese() {
      feld.setzen(a, d, e);
      if (stufe === 1) return [scheitelTerm(a, d, e)];
      const dx = ratPlus(px, ratMinus(d));
      return [`${ratText(py)} = a · ${ratText(dx).replace(/^−(.*)$/, "(−$1)")}² ${e.z < 0 ? "−" : "+"} ${betragText(e)}, also a · ${ratText(ratMal(dx, dx))} = ${ratText(ratPlus(py, ratMinus(e)))} und a = `, ratBild(a), ". ", scheitelTerm(a, d, e)];
    }
  };
}, DREI_STUFEN);
