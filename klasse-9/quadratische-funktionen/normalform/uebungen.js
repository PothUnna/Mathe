/* Seite "Normalform und quadratische Ergänzung" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const vorzeichen = () => wahl([-1, 1]);
const kennung = (...r) => r.map(ratText).join(";");
const dez = (r) => ratDezimalText(r);
// " + 3" oder " − 3", nichts bei 0
const rest = (c) => (c.z ? ` ${c.z < 0 ? "−" : "+"} ${dez(rat(Math.abs(c.z), c.n))}` : "");

function termFeldMit(platzhalter) {
  const feld = el("input", { type: "text", class: "term-feld", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Term", placeholder: platzhalter });
  return { feld, element: el("div", { class: "term-eingabe" }, "f(x) =", feld), leer: () => feld.value.trim() === "" };
}

/* Zufällige Parabel in Scheitelpunktform je Stufe
   1: a = 1, d ganz   2: a = 1, d halb (ungerade Zahl vor dem x)   3: a ganz ≠ 1 */
function zufallsScheitel(stufe) {
  if (stufe === 1) return { a: rat(1), d: rat(zufall(1, 5) * vorzeichen()), e: rat(zufall(-9, 9)) };
  if (stufe === 2) {
    // Zahl ohne x ganzzahlig wählen, e ergibt sich daraus (z. B. x² − 3x + 1 → e = −1,25)
    const d = rat(2 * zufall(0, 3) + 1, 2 * vorzeichen());
    return { a: rat(1), d, e: ratPlus(rat(zufall(-6, 6)), ratMinus(ratMal(d, d))) };
  }
  return { a: wahl([rat(2), rat(-1), rat(3), rat(-2)]), d: rat(zufall(1, 4) * vorzeichen()), e: rat(zufall(-9, 9)) };
}

/* Tipp für die quadratische Ergänzung (Normalform → Scheitelpunktform) */
function ergaenzungTipp(gD, gE, a, d, e) {
  const { b, c } = zuNormal(a, d, e);
  if (!ratGleich(gD, d)) {
    if (ratGleich(gD, ratMinus(d))) return "Prüfe das Vorzeichen in der Klammer: Bei + … x steht in der Klammer ein Plus, der Scheitelpunkt liegt dann links.";
    return a.z === 1 && a.n === 1 ? `Halbiere die Zahl vor dem x: Die Hälfte von ${dez(b)} ist ${dez(ratMal(b, rat(1, 2)))}.`
      : "Klammere zuerst a aus. Halbiere dann die Zahl vor dem x in der Klammer.";
  }
  const h = ratMal(d, d);
  if (ratGleich(gE, ratPlus(c, ratMal(a, h)))) return "Du hast die Ergänzung addiert statt abgezogen. Addiere und subtrahiere sie, damit der Wert gleich bleibt.";
  if (ratGleich(gE, c)) return "Du hast die Ergänzung nicht wieder abgezogen.";
  if (!(a.z === 1 && a.n === 1) && ratGleich(gE, ratPlus(c, ratMinus(h)))) return "Die abgezogene Zahl steht in der Klammer. Sie wird beim Auflösen auch mit a multipliziert.";
  return `Die Klammer stimmt. Rechne die Zahl dahinter nach: ${dez(c)} minus ${a.z === 1 && a.n === 1 ? "" : "a · "}${dez(h)}.`;
}

/* Übung 1: Scheitelpunktform → Normalform. Stufe 1: a = 1. Stufe 2: mit Faktor a.
   Stufe 3: Kommazahlen in der Klammer oder a als Bruch. */
uebung("innormal", (stufe) => {
  let p;
  if (stufe === 1) p = { a: rat(1), d: rat(zufall(1, 6) * vorzeichen()), e: rat(zufall(-9, 9)) };
  else if (stufe === 2) p = { a: wahl([rat(2), rat(-1), rat(3), rat(-2)]), d: rat(zufall(1, 4) * vorzeichen()), e: rat(zufall(-9, 9)) };
  else p = wahl([() => ({ a: rat(1), d: rat(2 * zufall(0, 3) + 1, 2 * vorzeichen()), e: rat(zufall(-5, 5)) }),
    () => ({ a: wahl([rat(1, 2), rat(-1, 2)]), d: rat(2 * zufall(1, 3) * vorzeichen()), e: rat(zufall(-5, 5)) })])();
  const { a, d, e } = p;
  const n = zuNormal(a, d, e);
  const t = termFeldMit("x^2 + …");
  return {
    schluessel: kennung(a, d, e),
    inhalt: [absatz("Schreibe in Normalform, also ohne Klammern."), el("p", { class: "term-gross" }, scheitelTerm(a, d, e)), t.element],
    pruefe() {
      if (t.leer()) return { art: "offen", text: "Trage einen Term ein, zum Beispiel x^2-6x+5." };
      const g = normalLesen(t.feld.value);
      if (!g) return { art: "offen", text: "Schreibe den Term ohne Klammern, zum Beispiel x^2-6x+5." };
      if (ratGleich(g.a, n.a) && ratGleich(g.b, n.b) && ratGleich(g.c, n.c)) return { art: "richtig", text: ["Richtig! ", normalTerm(n.a, n.b, n.c)] };
      if (!ratGleich(g.a, a)) return { art: "falsch", text: "Prüfe die Zahl vor dem x². Sie ist dieselbe wie der Faktor vor der Klammer." };
      if (g.b.z === 0) return { art: "falsch", text: "Das mittlere Glied fehlt. Nach der binomischen Formel gilt (x − d)² = x² − 2dx + d²." };
      if (ratGleich(g.b, ratMinus(n.b))) return { art: "falsch", text: "Prüfe das Vorzeichen des Glieds mit x." };
      if (ratGleich(g.b, ratMal(rat(-2), d))) return { art: "falsch", text: "Multipliziere a mit allen Gliedern aus der Klammer, also auch mit dem Glied mit x." };
      if (!ratGleich(g.b, n.b)) return { art: "falsch", text: "Prüfe das Glied mit x: Es ist 2 · d · x, bei einem Faktor vor der Klammer noch mal a." };
      if (ratGleich(g.c, ratPlus(ratMal(d, d), e)) && !ratGleich(a, rat(1))) return { art: "falsch", text: "Multipliziere a auch mit d², bevor du e addierst." };
      if (ratGleich(g.c, ratMal(a, ratMal(d, d)))) return { art: "falsch", text: "Du hast e vergessen. Addiere am Ende noch e." };
      return { art: "falsch", text: "Die ersten Glieder stimmen. Rechne die Zahl ohne x nach: a · d² + e." };
    },
    loese() {
      t.feld.value = normalText(n.a, n.b, n.c).replace("²", "^2");
      const bin = `x² ${d.z > 0 ? "−" : "+"} ${dez(rat(Math.abs(2 * d.z), d.n))}x + ${dez(ratMal(d, d))}`;
      const links = scheitelTerm(a, d, e);
      links.firstChild.textContent = "";
      return [links, " = ", ...(ratGleich(a, rat(1)) ? [bin] : [ratBild(a), ` · (${bin})`]),
        e.z ? ` ${e.z > 0 ? "+" : "−"} ${dez(rat(Math.abs(e.z), e.n))}` : "", " = ", normalText(n.a, n.b, n.c)];
    }
  };
}, DREI_STUFEN);

/* Übung 2: Normalform → Scheitelpunktform. Stufe 1: gerade Zahl vor dem x.
   Stufe 2: ungerade Zahl vor dem x. Stufe 3: mit Faktor a. */
uebung("inscheitel", (stufe) => {
  const { a, d, e } = zufallsScheitel(stufe);
  const n = zuNormal(a, d, e);
  const t = termFeldMit("(x … )^2 …");
  return {
    schluessel: kennung(a, d, e),
    inhalt: [absatz("Schreibe mit quadratischer Ergänzung in Scheitelpunktform."), el("p", { class: "term-gross" }, normalTerm(n.a, n.b, n.c)), t.element],
    pruefe() {
      if (t.leer()) return { art: "offen", text: "Trage einen Term ein, zum Beispiel (x-3)^2-4." };
      const g = scheitelLesen(t.feld.value);
      if (!g) return { art: "offen", text: "Schreibe in Scheitelpunktform: a(x-d)^2+e, zum Beispiel 2(x+1,5)^2-3." };
      if (ratGleich(g.a, a) && ratGleich(g.d, d) && ratGleich(g.e, e)) return { art: "richtig", text: ["Richtig! ", scheitelTerm(a, d, e)] };
      if (!ratGleich(g.a, a)) return { art: "falsch", text: "Der Faktor vor der Klammer ist die Zahl vor dem x²." };
      return { art: "falsch", text: ergaenzungTipp(g.d, g.e, a, d, e) };
    },
    loese() {
      t.feld.value = scheitelText(a, d, e).replace("f(x) = ", "").replace("²", "^2").replace("·", "");
      const halb = ratMal(n.b, rat(1, 2));
      const h = ratMal(d, d);
      if (ratGleich(a, rat(1))) {
        return [`Hälfte von ${dez(n.b)} ist ${dez(halb)}, zum Quadrat ${dez(h)}. ${normalText(n.a, n.b, n.c)} = x² ${n.b.z < 0 ? "−" : "+"} ${dez(rat(Math.abs(n.b.z), n.b.n))}x + ${dez(h)} − ${dez(h)}${rest(n.c)} = `, scheitelTerm(a, d, e)];
      }
      const innen = ratMal(n.b, rat(a.n, a.z));
      return [`${normalText(n.a, n.b, n.c)} = ${a.z === -1 && a.n === 1 ? "−" : ratText(a)}(x² ${innen.z < 0 ? "−" : "+"} ${dez(rat(Math.abs(innen.z), innen.n))}x + ${dez(h)} − ${dez(h)})${rest(n.c)} = `, scheitelTerm(a, d, e)];
    }
  };
}, DREI_STUFEN);

/* Übung 3: Scheitelpunkt aus der Normalform. Stufen wie Übung 2. */
uebung("scheitelpunkt", (stufe) => {
  const { a, d, e } = zufallsScheitel(stufe);
  const n = zuNormal(a, d, e);
  const ex = ratEingabe("x-Koordinate"), ey = ratEingabe("y-Koordinate");
  return {
    schluessel: kennung(a, d, e),
    inhalt: [absatz("Bestimme den Scheitelpunkt.", stufe > 1 ? " Kommazahlen schreibst du mit Komma." : ""), el("p", { class: "term-gross" }, normalTerm(n.a, n.b, n.c)),
      el("div", { class: "werte" }, zeile("S(", ex.element, "|", ey.element, ")"))],
    pruefe() {
      const x = ex.lesen(), y = ey.lesen();
      if (!x || !y) return { art: "offen", text: "Trage beide Koordinaten ein." };
      if (ratGleich(x, d) && ratGleich(y, e)) return { art: "richtig", text: "Richtig!" };
      if (ratGleich(x, d)) return { art: "falsch", text: `x stimmt. ${ergaenzungTipp(d, y, a, d, e)} Zur Kontrolle kannst du x = ${dez(d)} in f einsetzen.` };
      return { art: "falsch", text: ergaenzungTipp(x, y, a, d, e) };
    },
    loese() {
      ex.element.querySelector("input").value = dez(d);
      ey.element.querySelector("input").value = dez(e);
      return [normalText(n.a, n.b, n.c), " = ", scheitelTerm(a, d, e), `, also S(${dez(d)} | ${dez(e)}).`];
    }
  };
}, DREI_STUFEN);

/* Übung 4: Zuordnen. Stufe 1: deutlich verschieden. Stufe 2: verwechselbare Vorzeichen. */
uebung("zuordnen", (stufe) => {
  const namen = ["A", "B", "C"];
  let liste;
  if (stufe === 1) {
    liste = mischen([[1, 2], [-3, 1], [4, -5], [-1, -3], [3, 0], [0, 4]]).slice(0, 3).map(([d, e]) => ({ a: rat(1), d: rat(d), e: rat(e) }));
  } else {
    const d = zufall(1, 4), e = zufall(1, 6);
    liste = mischen([[d, e], [-d, e], [d, -e], [-d, -e]]).slice(0, 3).map(([x, y]) => ({ a: rat(1), d: rat(x), e: rat(y) }));
  }
  const zeilen = mischen([0, 1, 2]);
  const felder = zeilen.map(() => wahlKnoepfe(namen.map((t) => ({ wert: t, text: t }))));
  return {
    schluessel: liste.map((p) => kennung(p.a, p.d, p.e)).join(),
    inhalt: [absatz("Welche Normalform gehört zu welcher Scheitelpunktform?"),
      el("div", { class: "zeilen" }, ...liste.map((p, i) => el("p", { class: "term-gross", style: "text-align:left" }, `${namen[i]}: `, scheitelTerm(p.a, p.d, p.e)))),
      el("div", { class: "zeilen" }, ...zeilen.map((i, z) => { const n = zuNormal(liste[i].a, liste[i].d, liste[i].e); return el("div", { class: "vergleichszeile" }, normalTerm(n.a, n.b, n.c), felder[z].element); }))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile einen Buchstaben." };
      if (zeilen.every((i, z) => felder[z].wert() === namen[i])) return { art: "richtig", text: "Richtig!" };
      return { art: "falsch", text: "Rechne die Scheitelpunktformen aus. Achte auf das Vorzeichen vor dem x: Bei (x − d)² steht −2dx, bei (x + d)² steht +2dx." };
    },
    loese() {
      felder.forEach((f, z) => f.setzen(namen[zeilen[z]]));
      return liste.flatMap((p, i) => { const n = zuNormal(p.a, p.d, p.e); return [`${i ? ", " : ""}${namen[i]}: ${normalText(n.a, n.b, n.c)}`]; });
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: Parabel zeichnen. Stufe 1: a = 1. Stufe 2: a = −1 oder 2. */
uebung("zeichnen", (stufe) => {
  const a = stufe === 1 ? rat(1) : wahl([rat(-1), rat(2), rat(-2)]);
  const h = ratWert(a);
  let d, e;
  do { d = zufall(-4, 4); e = zufall(-4, 4); } while (Math.abs(e + h) > 6 || d === 0);
  const D = rat(d), E = rat(e), n = zuNormal(a, D, E);
  const flaeche = punkteFlaeche({ anzahl: 3, zeichnen: parabelDurchPunkte });
  const liegt = ([x, y]) => Math.abs(h * (x - d) ** 2 + e - y) < 1e-9;
  return {
    schluessel: kennung(a, D, E),
    inhalt: [absatz("Zeichne die Parabel zu ", normalTerm(n.a, n.b, n.c), ". Bestimme zuerst den Scheitelpunkt. Tippe dann den Scheitelpunkt und zwei weitere Punkte an."), flaeche.bild],
    pruefe() {
      const p = flaeche.punkte();
      if (p.length < 3) return { art: "offen", text: `Setze noch ${3 - p.length} ${p.length === 2 ? "Punkt" : "Punkte"}.` };
      if (!p.some((q) => q[0] === d && q[1] === e)) return { art: "falsch", text: "Der Scheitelpunkt fehlt oder stimmt nicht. Bestimme ihn mit quadratischer Ergänzung." };
      const falsch = p.find((q) => !liegt(q));
      if (falsch) return { art: "falsch", text: `Der Scheitelpunkt stimmt. Der Punkt (${falsch[0]} | ${falsch[1]}) liegt nicht auf der Parabel. Gehe vom Scheitelpunkt 1 nach rechts oder links und ${Math.abs(h)} nach ${h > 0 ? "oben" : "unten"}.` };
      if (new Set(p.map((q) => q[0])).size < 3) return { art: "falsch", text: "Zwei Punkte liegen übereinander. Wähle drei verschiedene x-Werte." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      flaeche.setzen([[d, e], [d - 1, e + h], [d + 1, e + h]]);
      return [normalText(n.a, n.b, n.c), " = ", scheitelTerm(a, D, E), `, also S(${d} | ${e}).`];
    }
  };
}, ZWEI_STUFEN);
