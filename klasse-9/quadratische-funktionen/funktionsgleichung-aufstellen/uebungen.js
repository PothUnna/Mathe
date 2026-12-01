/* Seite "Funktionsgleichungen aufstellen" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const vorzeichen = () => wahl([-1, 1]);
const dez = (r) => ratDezimalText(r);
const ratDurch = (p, q) => rat(p.z * q.n, p.n * q.z);
const punktText = (name, x, y) => `${name}(${dez(x)} | ${dez(y)})`;
const kennung = (f) => [f.a, f.b, f.c].map(ratText).join(";");

// Funktion in Normalform oder Scheitelpunktform lesen, Ergebnis immer als { a, b, c }
function funktionLesen(text) {
  const n = normalLesen(text);
  if (n) return n;
  const s = scheitelLesen(text);
  return s ? zuNormal(s.a, s.d, s.e) : null;
}
const wert = (f, x) => ratPlus(ratPlus(ratMal(f.a, ratMal(x, x)), ratMal(f.b, x)), f.c);
const gleich = (f, g) => ratGleich(f.a, g.a) && ratGleich(f.b, g.b) && ratGleich(f.c, g.c);

function eingabeFeld() {
  const feld = el("input", { type: "text", class: "term-feld", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Funktionsterm" });
  return { feld, element: el("div", { class: "term-eingabe" }, "f(x) =", feld) };
}

/* Gemeinsame Prüfung: richtig, wenn gleiche Funktion. Sonst zuerst besondere Tipps,
   dann der erste gegebene Punkt, durch den die eingegebene Funktion nicht geht. */
function funktionPruefen(feld, ziel, punkte, tipps = () => null, nurNormal = false) {
  const text = feld.value;
  if (!text.trim()) return { art: "offen", text: "Trage eine Funktion ein, zum Beispiel 2(x-1)^2+3." };
  const g = nurNormal ? normalLesen(text) : funktionLesen(text);
  if (!g) {
    return { art: "offen", text: nurNormal && scheitelLesen(text) ? "Gib die Funktion in Normalform an, also ohne Klammern."
      : "Diesen Term verstehe ich nicht. Schreibe ihn zum Beispiel so: 2(x-1)^2+3 oder x^2-4x+7." };
  }
  if (gleich(g, ziel)) return { art: "richtig", text: "Richtig!" };
  const besonders = tipps(g);
  if (besonders) return { art: "falsch", text: besonders };
  const p = punkte.find(([, x, y]) => !ratGleich(wert(g, x), y));
  if (p) return { art: "falsch", text: `Probe: Deine Funktion geht nicht durch ${punktText(...p)}. Bei x = ${dez(p[1])} ergibt sie ${dez(wert(g, p[1]))}.` };
  return { art: "falsch", text: "Deine Funktion geht durch die gegebenen Punkte, ist aber nicht die gesuchte. Prüfe die übrigen Angaben." };
}

/* Übung 1: Aus einer Beschreibung. Stufe 1: nur verschoben. Stufe 2: auch gestreckt, gestaucht oder gespiegelt. */
uebung("beschreibung", (stufe) => {
  const a = stufe === 1 ? rat(1) : wahl([rat(2), rat(3), rat(1, 2), rat(1, 4), rat(-1), rat(-2), rat(-1, 2)]);
  let d, e;
  do { d = rat(zufall(-5, 5)); e = rat(zufall(-6, 6)); } while (d.z === 0 && e.z === 0);
  const betrag = rat(Math.abs(a.z), a.n);
  const teile = [];
  if (betrag.z !== betrag.n) teile.push(`mit dem Faktor ${dez(betrag)} ${ratWert(betrag) > 1 ? "gestreckt" : "gestaucht"}`);
  if (a.z < 0) teile.push("an der x-Achse gespiegelt");
  const schieben = [];
  if (d.z) schieben.push(`um ${Math.abs(d.z)} nach ${d.z > 0 ? "rechts" : "links"}`);
  if (e.z) schieben.push(`um ${Math.abs(e.z)} nach ${e.z > 0 ? "oben" : "unten"}`);
  const satz = `Die Normalparabel wird ${teile.length ? teile.join(" und ") + " und dann " : ""}${schieben.join(" und ")} verschoben.`;
  const ziel = zuNormal(a, d, e);
  const t = eingabeFeld();
  return {
    schluessel: kennung(ziel),
    inhalt: [absatz(satz), absatz("Gib die Funktionsgleichung an."), t.element],
    pruefe: () => funktionPruefen(t.feld, ziel, [], (g) => {
      const s = zuScheitel(g.a, g.b, g.c);
      if (g.a.z === 0) return "Das ist keine Parabel. Es fehlt das x².";
      if (!ratGleich(s.d, d)) return ratGleich(s.d, ratMinus(d)) ? "Prüfe die Klammer: Nach rechts verschieben heißt (x − …)², nach links (x + …)²." : "Prüfe die Verschiebung nach rechts oder links.";
      if (!ratGleich(s.e, e)) return ratGleich(s.e, ratMinus(e)) ? "Prüfe das Vorzeichen von e: Nach oben heißt + …, nach unten − …." : "Prüfe die Verschiebung nach oben oder unten.";
      if (ratGleich(g.a, ratMinus(a))) return a.z < 0 ? "Gespiegelt an der x-Achse heißt: a ist negativ." : "Die Parabel ist nicht gespiegelt, a ist also positiv.";
      return "Die Verschiebung stimmt. Prüfe den Faktor a: gestreckt heißt a größer als 1, gestaucht heißt a zwischen 0 und 1.";
    }),
    loese() {
      t.feld.value = scheitelText(a, d, e).replace("f(x) = ", "").replace("²", "^2").replace("·", "");
      return [`a = ${dez(a)}, d = ${dez(d)}, e = ${dez(e)}: `, scheitelTerm(a, d, e)];
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Scheitelpunkt und Punkt. Stufe 1: a ganzzahlig. Stufe 2: a als Bruch.
   Stufe 3: Ergebnis in Normalform. */
uebung("scheitelpunkt", (stufe) => {
  const a = stufe === 2 ? wahl([rat(1, 2), rat(-1, 2), rat(1, 4), rat(3, 2), rat(-1, 4)]) : wahl([rat(2), rat(-1), rat(3), rat(-2), rat(1)]);
  const d = rat(zufall(-4, 4)), e = rat(zufall(-6, 6));
  const schritt = a.n === 1 ? wahl([-2, -1, 1, 2, 3]) : 2 * wahl([-2, -1, 1, 2]);
  const px = ratPlus(d, rat(schritt)), ziel = zuNormal(a, d, e), py = wert(ziel, px);
  const t = eingabeFeld();
  return {
    schluessel: kennung(ziel) + schritt,
    inhalt: [absatz("Eine Parabel hat den Scheitelpunkt S und geht durch den Punkt P. Bestimme die Funktionsgleichung.", stufe === 3 ? " Gib sie in Normalform an." : ""),
      el("p", { class: "term-gross angaben" }, el("span", {}, punktText("S", d, e)), el("span", {}, punktText("P", px, py))), t.element],
    pruefe: () => funktionPruefen(t.feld, ziel, [["S", d, e], ["P", px, py]], (g) => {
      const s = zuScheitel(g.a, g.b, g.c);
      if (g.a.z && ratGleich(s.d, ratMinus(d)) && !ratGleich(d, rat(0))) return "Prüfe das Vorzeichen in der Klammer: S(d | e) gehört zu (x − d)².";
      if (g.a.z && ratGleich(s.d, d) && ratGleich(s.e, e) && ratGleich(g.a, ratDurch(ratPlus(py, ratMinus(e)), ratPlus(px, ratMinus(d))))) {
        return "Der Scheitelpunkt stimmt. Beim Einsetzen von P musst du (x − d) quadrieren.";
      }
      if (g.a.z && ratGleich(s.d, d) && ratGleich(s.e, e)) return "Der Scheitelpunkt stimmt. Setze P ein und löse nach a auf.";
      return null;
    }, stufe === 3),
    loese() {
      t.feld.value = stufe === 3 ? normalText(ziel.a, ziel.b, ziel.c).replace("²", "^2") : scheitelText(a, d, e).replace("f(x) = ", "").replace("²", "^2").replace("·", "");
      const k = ratPlus(px, ratMinus(d));
      return [`${dez(py)} = a · ${k.z < 0 ? `(${dez(k)})` : dez(k)}² ${e.z < 0 ? "−" : "+"} ${dez(rat(Math.abs(e.z), e.n))}, also a = ${dez(a)}. `, scheitelTerm(a, d, e),
        ...(stufe === 3 ? [" = ", normalText(ziel.a, ziel.b, ziel.c)] : [])];
    }
  };
}, DREI_STUFEN);

/* Übung 3: Durch Punkte. Stufe 1: Normalparabel, ein Punkt auf der y-Achse.
   Stufe 2: Normalparabel, zwei beliebige Punkte. Stufe 3: f(x) = ax² + bx + c durch drei Punkte, einer auf der y-Achse. */
uebung("zweipunkte", (stufe) => {
  const ziel = { a: stufe === 3 ? wahl([rat(2), rat(-1), rat(-2), rat(3)]) : rat(1), b: rat(zufall(-6, 6)), c: rat(zufall(-6, 6)) };
  let xs;
  do {
    xs = stufe === 1 ? [0, zufall(-3, 3)] : stufe === 2 ? mischen([-3, -2, -1, 1, 2, 3, 4]).slice(0, 2) : [0, ...mischen([-2, -1, 1, 2, 3]).slice(0, 2)];
  } while (new Set(xs).size < xs.length);
  xs.sort((p, q) => p - q);
  const namen = ["P", "Q", "R"];
  const punkte = xs.map((x, i) => [namen[i], rat(x), wert(ziel, rat(x))]);
  const t = eingabeFeld();
  return {
    schluessel: kennung(ziel) + xs.join(),
    inhalt: [absatz(stufe < 3 ? "Eine verschobene Normalparabel f(x) = x² + px + q geht durch die Punkte. Bestimme die Funktionsgleichung."
      : "Die Parabel f(x) = ax² + bx + c geht durch die drei Punkte. Bestimme die Funktionsgleichung."),
    el("p", { class: "term-gross angaben" }, ...punkte.map((p) => el("span", {}, punktText(...p)))), t.element],
    pruefe: () => funktionPruefen(t.feld, ziel, punkte, (g) => {
      if (stufe < 3 && !ratGleich(g.a, rat(1))) return "Bei einer Normalparabel steht vor dem x² die Zahl 1.";
      const aufY = punkte.find(([, x]) => x.z === 0);
      if (aufY && !ratGleich(g.c, aufY[2])) return `Der Punkt ${punktText(...aufY)} liegt auf der y-Achse. Daraus kannst du ${stufe < 3 ? "q" : "c"} direkt ablesen.`;
      return null;
    }),
    loese() {
      t.feld.value = normalText(ziel.a, ziel.b, ziel.c).replace("²", "^2");
      const gl = punkte.map(([n, x, y]) => `${n}: ${stufe < 3 ? "" : "a · "}${x.z < 0 ? `(${dez(x)})` : dez(x)}² + ${stufe < 3 ? "p" : "b"} · ${x.z < 0 ? `(${dez(x)})` : dez(x)} + ${stufe < 3 ? "q" : "c"} = ${dez(y)}`);
      return [`${gl.join(";  ")}. Lösung des Gleichungssystems: `, normalTerm(ziel.a, ziel.b, ziel.c)];
    }
  };
}, DREI_STUFEN);

/* Übung 4: Aus den Nullstellen. Stufe 1: Normalparabel. Stufe 2: mit Faktor a. */
uebung("nullstellen", (stufe) => {
  const a = stufe === 1 ? rat(1) : wahl([rat(2), rat(-1), rat(-2), rat(1, 2), rat(-1, 2), rat(3)]);
  let x1, x2;
  do { x1 = zufall(-6, 4); x2 = x1 + 2 * zufall(1, 4); } while (x2 > 6);
  const d = rat((x1 + x2) / 2), e = ratMinus(ratMal(a, rat(((x2 - x1) / 2) ** 2)));
  const ziel = zuNormal(a, d, e);
  const t = eingabeFeld();
  return {
    schluessel: kennung(ziel),
    inhalt: [
      absatz(...(stufe === 1 ? ["Eine verschobene Normalparabel"] : ["Eine Parabel mit a = ", ratBild(a)]),
        ` hat die Nullstellen x = ${dez(rat(x1))} und x = ${dez(rat(x2))}. Bestimme die Funktionsgleichung.`),
      t.element],
    pruefe: () => funktionPruefen(t.feld, ziel, [["N₁", rat(x1), rat(0)], ["N₂", rat(x2), rat(0)]], (g) => {
      if (!ratGleich(g.a, a)) return stufe === 1 ? "Bei einer Normalparabel steht vor dem x² die Zahl 1." : `Der Faktor a = ${dez(a)} ist gegeben.`;
      const s = zuScheitel(g.a, g.b, g.c);
      if (!ratGleich(s.d, d)) return "Der Scheitelpunkt liegt genau in der Mitte zwischen den Nullstellen.";
      return "Die x-Koordinate des Scheitelpunkts stimmt. Setze eine Nullstelle ein, um e zu berechnen.";
    }),
    loese() {
      t.feld.value = scheitelText(a, d, e).replace("f(x) = ", "").replace("²", "^2").replace("·", "");
      return [`Mitte: d = (${dez(rat(x1))} + ${x2 < 0 ? `(${dez(rat(x2))})` : x2}) : 2 = ${dez(d)}. Nullstelle einsetzen: 0 = ${dez(a)} · (${dez(rat(x1))} − ${d.z < 0 ? `(${dez(d)})` : dez(d)})² + e, also e = ${dez(e)}. `, scheitelTerm(a, d, e)];
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: Textaufgaben. Stufe 1: Ursprung in der Mitte, Scheitelpunkt auf der y-Achse.
   Stufe 2: Ursprung am Rand. */
const TEXTE = [
  (stufe) => { const halb = wahl([2, 4, 5]), h = wahl([2, 3, 4, 5, 6, 8]); const d = stufe === 1 ? 0 : halb;
    return { a: rat(-h, halb * halb), d: rat(d), e: rat(h), punkte: [["S", rat(d), rat(h)], ["Fußpunkt", rat(d + halb), rat(0)]],
      text: `Ein Torbogen hat die Form einer Parabel. Er ist am Boden ${2 * halb} m breit und ${h} m hoch. ${stufe === 1 ? "Lege den Ursprung in die Mitte am Boden." : "Lege den Ursprung an den linken Fußpunkt."} x ist die waagerechte Strecke in m, f(x) die Höhe in m.` }; },
  (stufe) => { const halb = wahl([10, 20, 25]), h = wahl([2, 3, 4]), oben = h + wahl([4, 6, 8, 10]); const d = stufe === 1 ? 0 : halb;
    return { a: rat(oben - h, halb * halb), d: rat(d), e: rat(h), punkte: [["tiefster Punkt", rat(d), rat(h)], ["Pfeiler", rat(d + halb), rat(oben)]],
      text: `Das Seil einer Hängebrücke hängt zwischen zwei Pfeilern, die ${2 * halb} m auseinander stehen. An den Pfeilern ist das Seil ${oben} m über der Fahrbahn, in der Mitte nur ${h} m. ${stufe === 1 ? "Lege den Ursprung auf die Fahrbahn genau in die Mitte." : "Lege den Ursprung auf die Fahrbahn am linken Pfeiler."} x ist die Strecke in m, f(x) die Höhe in m.` }; },
  (stufe) => { const xs = wahl([2, 4, 5]), ys = wahl([3, 4, 5, 6]), y0 = wahl([1, 2]);
    return { a: rat(y0 - ys, xs * xs), d: rat(xs), e: rat(ys), punkte: [["höchster Punkt", rat(xs), rat(ys)], ["Abwurf", rat(0), rat(y0)]],
      text: `Ein Ball wird aus ${y0} m Höhe geworfen und fliegt auf einer Parabelbahn. Nach ${xs} m Weite erreicht er seine größte Höhe von ${ys} m. Der Ursprung liegt am Boden unter dem Abwurfpunkt. x ist die Weite in m, f(x) die Höhe in m.` }; },
  (stufe) => { const w = wahl([2, 4]), h = wahl([1, 2, 3]);
    return { a: rat(-h, w * w), d: rat(w), e: rat(h), punkte: [["höchster Punkt", rat(w), rat(h)], ["Austritt", rat(0), rat(0)]],
      text: `Der Wasserstrahl eines Springbrunnens tritt am Boden aus und trifft ${2 * w} m weiter wieder auf den Boden. Er ist höchstens ${h} m hoch. Der Ursprung liegt an der Austrittsstelle. x ist die Weite in m, f(x) die Höhe in m.` }; }
];

uebung("text", (stufe) => {
  const vorlage = stufe === 1 ? wahl(TEXTE.slice(0, 2)) : wahl(TEXTE);
  const { a, d, e, punkte, text } = vorlage(stufe);
  const ziel = zuNormal(a, d, e);
  const t = eingabeFeld();
  return {
    schluessel: kennung(ziel),
    inhalt: [absatz(text), absatz(el("strong", {}, "Bestimme die Funktionsgleichung.")), t.element],
    pruefe: () => funktionPruefen(t.feld, ziel, punkte, (g) => {
      const s = g.a.z ? zuScheitel(g.a, g.b, g.c) : null;
      if (s && !(ratGleich(s.d, d) && ratGleich(s.e, e))) return `Bestimme zuerst den Scheitelpunkt. Wo liegt der ${a.z < 0 ? "höchste" : "tiefste"} Punkt im Koordinatensystem?`;
      return null;
    }),
    loese() {
      t.feld.value = scheitelText(a, d, e).replace("f(x) = ", "").replace("²", "^2").replace("·", "");
      return [`Scheitelpunkt S(${dez(d)} | ${dez(e)}) und Punkt (${dez(punkte[1][1])} | ${dez(punkte[1][2])}) ergeben a = ${dez(a)}: `, scheitelTerm(a, d, e)];
    }
  };
}, ZWEI_STUFEN);
