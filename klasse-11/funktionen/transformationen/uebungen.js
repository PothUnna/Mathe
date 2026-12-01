/* Seite "Transformationen" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const dez = (r) => ratDezimalText(r);
const vorzeichen = () => wahl([-1, 1]);
// Grundfunktionen f(x) = xⁿ, n = −1 und −2 sind Hyperbeln
const GRUND = [2, 3, -1, -2];
const grundName = (n) => (n === 2 ? "x²" : n === 3 ? "x³" : n === -1 ? "1/x" : "1/x²");
const fTerm = (n) => potenzTerm(rat(1), n, { alsBruch: true });
const gTerm = (t, name = "g") => potenzTerm(t.a, t.n, { name, c: t.c, d: t.d, alsBruch: true });
const gWert = (t, x) => ratWert(t.a) * (x - ratWert(t.c)) ** t.n + ratWert(t.d);
const gleicheT = (p, q) => p.n === q.n && ratGleich(p.a, q.a) && ratGleich(p.c, q.c) && ratGleich(p.d, q.d);
const kennung = (t) => [t.n, ...[t.a, t.c, t.d].map(ratText)].join(";");

// Term als Eingabetext, z. B. "2(x-1)^3+4" oder "-1/(x+2)^2+3"
function eingabeText(t) {
  const betrag = dez(rat(Math.abs(t.a.z), t.a.n)), minus = t.a.z < 0 ? "-" : "";
  const basis = t.c.z ? `(x${t.c.z > 0 ? "-" : "+"}${dez(rat(Math.abs(t.c.z), t.c.n))})` : "x";
  const hinten = t.d.z ? `${t.d.z > 0 ? "+" : "-"}${dez(rat(Math.abs(t.d.z), t.d.n))}` : "";
  if (t.n < 0) return `${minus}${betrag}/${basis}${t.n === -1 ? "" : "^" + -t.n}${hinten}`;
  return `${minus}${betrag === "1" ? "" : betrag}${basis}^${t.n}${hinten}`;
}

/* Liest "2(x-1)^3+4", "-1/(x+2)^2+3", "x^3-2", "0,5(x+1)^2" oder "3/x". Liefert { a, c, d, n } oder null. */
function transformLesen(text) {
  let t = text.toLowerCase().replace(/[−–]/g, "-").replace(/[\s*·]/g, "").replace(/²/g, "^2").replace(/³/g, "^3").replace(/^(g\(x\)|f\(x\)|y)=/, "");
  t = t.replace(/^([+-]?)\(([\d.,/]+)\)/, "$1$2");
  const zahl = "\\d+(?:[.,]\\d+)?(?:/\\d+)?";
  const koeff = (s) => (s === "" || s === "+" ? rat(1) : s === "-" ? rat(-1) : ratLesen(s));
  let m, a, c = rat(0), d = rat(0), n;
  if ((m = new RegExp(`^([+-]?(?:${zahl})?)\\(x([+-]${zahl})\\)\\^(-?\\d)([+-]${zahl})?$`).exec(t))) {
    a = koeff(m[1]); c = ratMinus(ratLesen(m[2])); n = Number(m[3]); d = m[4] ? ratLesen(m[4]) : rat(0);
  } else if ((m = new RegExp(`^([+-]?(?:${zahl})?)x\\^(-?\\d)([+-]${zahl})?$`).exec(t))) {
    a = koeff(m[1]); n = Number(m[2]); d = m[3] ? ratLesen(m[3]) : rat(0);
  } else if ((m = new RegExp(`^([+-]?\\d+(?:[.,]\\d+)?)/\\(x([+-]${zahl})\\)(?:\\^(\\d))?([+-]${zahl})?$`).exec(t))) {
    a = koeff(m[1]); c = ratMinus(ratLesen(m[2])); n = -Number(m[3] || 1); d = m[4] ? ratLesen(m[4]) : rat(0);
  } else if ((m = new RegExp(`^([+-]?\\d+(?:[.,]\\d+)?)/x(?:\\^(\\d))?([+-]${zahl})?$`).exec(t))) {
    a = koeff(m[1]); n = -Number(m[2] || 1); d = m[3] ? ratLesen(m[3]) : rat(0);
  } else return null;
  if (!a || !c || !d || a.z === 0 || n === 0) return null;
  return { a, c, d, n };
}

// Zeichnet f gestrichelt und g; bei Hyperbeln auch die Asymptoten
function zeichne(k, t, mitAsymptoten = false) {
  k.kurve((x) => x ** t.n, "normal");
  if (mitAsymptoten && t.n < 0) {
    k.ebene.append(svg("path", { class: "asymptote", d: `M${k.X(ratWert(t.c))} ${k.Y(k.max + 0.5)} V${k.Y(-k.max - 0.5)}` }),
      svg("path", { class: "asymptote", d: `M${k.X(-k.max - 0.5)} ${k.Y(ratWert(t.d))} H${k.X(k.max + 0.5)}` }));
  }
  k.kurve((x) => gWert(t, x), "g1");
}

/* Erklärgraphen: <div class="transformiert" data-f="3" data-a="2" data-c="1" data-d="-1"></div> */
document.querySelectorAll(".transformiert").forEach((ort) => {
  const t = { n: Number(ort.dataset.f), a: ratLesen(ort.dataset.a || "1"), c: ratLesen(ort.dataset.c || "0"), d: ratLesen(ort.dataset.d || "0") };
  const k = koordinatensystem(4, "Graph von f gestrichelt und von g");
  zeichne(k, t, true);
  ort.append(k.bild, el("p", { class: "legende" }, el("span", { class: "grau" }, "- - f(x) = ", grundName(t.n)), el("span", { class: "g1" }, "— ", gTerm(t))));
});

/* ---------- Ausprobieren ---------- */
(function ausprobieren() {
  const ort = document.getElementById("ausprobieren");
  const k = koordinatensystem(5, "Graph von f gestrichelt und von g");
  const auswahl = wahlKnoepfe(GRUND.map((n) => ({ wert: n, text: `f(x) = ${grundName(n)}` })));
  const regler = (name, min, max, schritt, wert) => el("input", { type: "range", min, max, step: schritt, value: wert, "aria-label": name });
  const ra = regler("a", -3, 3, 0.5, 1), rc = regler("c", -4, 4, 1, 1), rd = regler("d", -4, 4, 1, 1);
  const [oa, oc, od] = [el("output"), el("output"), el("output")];
  const term = el("p", { class: "term-gross" });
  function zeigen() {
    let a = rat(Math.round(Number(ra.value) * 2), 2);
    if (a.z === 0) a = rat(1, 2);
    const t = { n: auswahl.wert() ?? 3, a, c: rat(Number(rc.value)), d: rat(Number(rd.value)) };
    oa.textContent = dez(a); oc.textContent = dez(t.c); od.textContent = dez(t.d);
    term.replaceChildren(gTerm(t));
    k.leeren();
    zeichne(k, t, true);
  }
  auswahl.setzen(3);
  auswahl.element.addEventListener("click", zeigen);
  [ra, rc, rd].forEach((r) => r.addEventListener("input", zeigen));
  ort.append(el("div", { class: "zeilen" }, auswahl.element), el("div", { class: "regler" }, "a", ra, oa, "c", rc, oc, "d", rd, od), term, k.bild);
  zeigen();
})();

/* Zufällige Transformation. mitA: auch Streckung/Spiegelung */
function zufallsT(mitA, n = wahl(GRUND)) {
  const a = mitA ? wahl([rat(2), rat(-1), rat(-2), rat(1, 2), rat(3), rat(-1, 2)]) : rat(1);
  let c, d;
  do { c = rat(zufall(-3, 3)); d = rat(zufall(-3, 3)); } while (c.z === 0 && d.z === 0);
  return { n, a, c, d };
}

/* Übung 1: Am Term erkennen. Stufe 1: nur Verschiebungen. Stufe 2: auch Streckung und Spiegelung. */
uebung("erkennen", (stufe) => {
  const t = zufallsT(stufe === 2);
  const betrag = Math.abs(ratWert(t.a));
  const aussagen = [];
  const richtung = (wert, plus, minus) => (wert > 0 ? plus : minus);
  if (t.c.z) aussagen.push([`um ${Math.abs(t.c.z)} nach ${richtung(t.c.z, "rechts", "links")} verschoben`, true], [`um ${Math.abs(t.c.z)} nach ${richtung(t.c.z, "links", "rechts")} verschoben`, false]);
  else aussagen.push([`um ${zufall(1, 3)} nach ${wahl(["rechts", "links"])} verschoben`, false]);
  if (t.d.z) aussagen.push([`um ${Math.abs(t.d.z)} nach ${richtung(t.d.z, "oben", "unten")} verschoben`, true], [`um ${Math.abs(t.d.z)} nach ${richtung(t.d.z, "unten", "oben")} verschoben`, false]);
  else aussagen.push([`um ${zufall(1, 3)} nach ${wahl(["oben", "unten"])} verschoben`, false]);
  aussagen.push(["an der x-Achse gespiegelt", t.a.z < 0]);
  aussagen.push([wahl(["in y-Richtung gestreckt", "in y-Richtung gestaucht"]), null]);
  const letzte = aussagen[aussagen.length - 1];
  letzte[1] = letzte[0].endsWith("gestreckt") ? betrag > 1 : betrag < 1;
  const karten = auswahlKarten(mischen(aussagen).map(([text, w]) => ({ inhalt: [text], richtig: w })), "aussagen");
  return {
    schluessel: kennung(t),
    inhalt: [absatz("Wie entsteht der Graph von g aus dem Graphen von f? Wähle alle richtigen Aussagen."),
      el("p", { class: "term-gross angaben" }, zeile(fTerm(t.n)), zeile(gTerm(t))), karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Aussage aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Aussage passt nicht. Denk daran: (x − c) verschiebt nach rechts, (x + c) nach links." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Aussage." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      return [`a = ${dez(t.a)}, c = ${dez(t.c)}, d = ${dez(t.d)}`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Am Graphen ablesen. Stufe 1: nur c und d, mit Hilfslinien bei Hyperbeln.
   Stufe 2: auch a. */
uebung("ablesen", (stufe) => {
  const t = zufallsT(stufe === 2);
  if (stufe === 2) t.a = wahl([rat(2), rat(-1), rat(-2), rat(1, 2), rat(-1, 2)]);
  const k = koordinatensystem(5, "Graph von f gestrichelt und von g");
  zeichne(k, t, stufe === 1);
  const ea = ratEingabe("a"), ec = ratEingabe("c"), ed = ratEingabe("d");
  return {
    schluessel: kennung(t),
    inhalt: [absatz(`Der gestrichelte Graph gehört zu f(x) = ${grundName(t.n)}. Der Graph von g entsteht daraus. Bestimme die Parameter in g(x) = a · f(x − c) + d.`),
      k.bild, el("div", { class: "werte" }, ...(stufe === 2 ? [zeile("a =", ea.element)] : []), zeile("c =", ec.element), zeile("d =", ed.element))],
    pruefe() {
      const a = stufe === 2 ? ea.lesen() : rat(1), c = ec.lesen(), d = ed.lesen();
      if (!a || !c || !d) return { art: "offen", text: "Trage in alle Felder Zahlen ein." };
      if (!ratGleich(c, t.c)) return { art: "falsch", text: ratGleich(c, ratMinus(t.c)) ? "Prüfe das Vorzeichen von c: Nach rechts verschoben heißt c positiv." : (t.n < 0 ? "Wo liegt die senkrechte Asymptote von g? Dorthin ist die y-Achse gewandert." : "Wo liegt der besondere Punkt (Scheitel oder Wendepunkt) von g? Wie weit ist er nach rechts oder links gewandert?") };
      if (!ratGleich(d, t.d)) return { art: "falsch", text: t.n < 0 ? "c stimmt. Wo liegt die waagerechte Asymptote von g?" : "c stimmt. Wie weit ist der besondere Punkt nach oben oder unten gewandert?" };
      if (!ratGleich(a, t.a)) return { art: "falsch", text: ratGleich(a, ratMinus(t.a)) ? "c und d stimmen. Ist der Graph an der x-Achse gespiegelt?" : "c und d stimmen. Gehe vom verschobenen Punkt 1 nach rechts und vergleiche mit f: Wie weit geht es nach oben oder unten?" };
      return { art: "richtig", text: ["Richtig! ", gTerm(t)] };
    },
    loese() {
      ea.setzen(t.a); ec.setzen(t.c); ed.setzen(t.d);
      return [gTerm(t)];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: Term aufstellen. Stufe 1: nur Verschiebungen. Stufe 2: auch Streckung und Spiegelung. */
uebung("aufstellen", (stufe) => {
  const t = zufallsT(stufe === 2);
  const betrag = rat(Math.abs(t.a.z), t.a.n);
  const teile = [];
  if (betrag.z !== betrag.n) teile.push(`in y-Richtung mit dem Faktor ${dez(betrag)} ${ratWert(betrag) > 1 ? "gestreckt" : "gestaucht"}`);
  if (t.a.z < 0) teile.push("an der x-Achse gespiegelt");
  const schieben = [];
  if (t.c.z) schieben.push(`um ${Math.abs(t.c.z)} nach ${t.c.z > 0 ? "rechts" : "links"}`);
  if (t.d.z) schieben.push(`um ${Math.abs(t.d.z)} nach ${t.d.z > 0 ? "oben" : "unten"}`);
  const satz = `Der Graph von f(x) = ${grundName(t.n)} wird ${teile.length ? teile.join(" und ") + " und dann " : ""}${schieben.join(" und ")} verschoben.`;
  const feld = el("input", { type: "text", class: "term-feld", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Term von g" });
  return {
    schluessel: kennung(t),
    inhalt: [absatz(satz), absatz("Gib den Term von g an."), el("div", { class: "term-eingabe" }, "g(x) =", feld)],
    pruefe() {
      if (!feld.value.trim()) return { art: "offen", text: "Trage einen Term ein, zum Beispiel 2(x-1)^3+4 oder -1/(x+2)+3." };
      const e = transformLesen(feld.value);
      if (!e) return { art: "offen", text: "Diesen Term verstehe ich nicht. Schreibe zum Beispiel 2(x-1)^3+4 oder -1/(x+2)^2+3." };
      if (gleicheT(e, t)) return { art: "richtig", text: ["Richtig! ", gTerm(t)] };
      if (e.n !== t.n) return { art: "falsch", text: `Die Grundfunktion ist f(x) = ${grundName(t.n)}. Prüfe die Hochzahl.` };
      if (!ratGleich(e.c, t.c)) return { art: "falsch", text: ratGleich(e.c, ratMinus(t.c)) ? "Prüfe die Klammer: Nach rechts heißt (x − …), nach links (x + …)." : "Prüfe die Verschiebung nach rechts oder links." };
      if (!ratGleich(e.d, t.d)) return { art: "falsch", text: "Prüfe die Verschiebung nach oben oder unten." };
      return { art: "falsch", text: ratGleich(e.a, ratMinus(t.a)) ? "Die Verschiebungen stimmen. Prüfe das Vorzeichen von a." : "Die Verschiebungen stimmen. Prüfe den Faktor a." };
    },
    loese() {
      feld.value = eingabeText(t);
      return [gTerm(t)];
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Punkt wandert. Stufe 1: nur Verschiebungen. Stufe 2: auch Streckung und Spiegelung. */
uebung("punkt", (stufe) => {
  const t = zufallsT(stufe === 2);
  const px = wahl(t.n < 0 ? [1, -1, 2] : [1, -1, 2, 0]);
  const P = { x: rat(px), y: t.n > 0 ? rat(px ** t.n) : rat(1, px ** -t.n) };
  const Q = { x: ratPlus(P.x, t.c), y: ratPlus(ratMal(t.a, P.y), t.d) };
  const ex = ratEingabe("x-Koordinate"), ey = ratEingabe("y-Koordinate");
  return {
    schluessel: kennung(t) + px,
    inhalt: [absatz(`Der Punkt P(${dez(P.x)} | ${dez(P.y)}) liegt auf dem Graphen von f(x) = ${grundName(t.n)}. Wohin wandert er beim Übergang zu g?`),
      el("p", { class: "term-gross" }, gTerm(t)), el("div", { class: "werte" }, zeile("Q(", ex.element, "|", ey.element, ")"))],
    pruefe() {
      const x = ex.lesen(), y = ey.lesen();
      if (!x || !y) return { art: "offen", text: "Trage beide Koordinaten ein." };
      if (ratGleich(x, Q.x) && ratGleich(y, Q.y)) return { art: "richtig", text: "Richtig!" };
      if (!ratGleich(x, Q.x)) return { art: "falsch", text: ratGleich(x, ratPlus(P.x, ratMinus(t.c))) ? "Prüfe die Richtung: (x − c) verschiebt um c nach rechts, also wird c zur x-Koordinate addiert." : "Die x-Koordinate ändert sich nur durch die Verschiebung nach rechts oder links." };
      if (ratGleich(y, ratMal(t.a, ratPlus(P.y, t.d)))) return { art: "falsch", text: "x stimmt. Rechne zuerst mal a, dann + d." };
      return { art: "falsch", text: "x stimmt. Für y: Multipliziere die y-Koordinate mit a und addiere dann d." };
    },
    loese() {
      ex.setzen(Q.x); ey.setzen(Q.y);
      return [`x: ${dez(P.x)} + ${t.c.z < 0 ? `(${dez(t.c)})` : dez(t.c)} = ${dez(Q.x)}, y: ${dez(t.a)} · ${P.y.z < 0 ? `(${dez(P.y)})` : dez(P.y)} + ${t.d.z < 0 ? `(${dez(t.d)})` : dez(t.d)} = ${dez(Q.y)}. Also Q(${dez(Q.x)} | ${dez(Q.y)}).`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: Zuordnen. Stufe 1: verschiedene Grundfunktionen. Stufe 2: gleiche Grundfunktion, verwechselbare Vorzeichen. */
uebung("zuordnen", (stufe) => {
  const namen = ["A", "B", "C"];
  let liste;
  if (stufe === 1) liste = mischen(GRUND).slice(0, 3).map((n) => zufallsT(false, n));
  else {
    const n = wahl(GRUND), c = zufall(1, 3), d = zufall(1, 3);
    liste = mischen([[c, d], [-c, d], [c, -d], [-c, -d]]).slice(0, 3).map(([x, y]) => ({ n, a: rat(1), c: rat(x), d: rat(y) }));
  }
  const k = koordinatensystem(5, "Drei Graphen A, B und C");
  liste.forEach((t, i) => k.kurve((x) => gWert(t, x), `g${i + 1}`, namen[i], ratWert(t.c) + (t.n < 0 ? 1.2 : 1.3)));
  const reihenfolge = mischen([0, 1, 2]);
  const felder = reihenfolge.map(() => wahlKnoepfe(namen.map((x) => ({ wert: x, text: x }))));
  return {
    schluessel: liste.map(kennung).join(),
    inhalt: [absatz("Welcher Graph gehört zu welchem Term?"), k.bild,
      el("div", { class: "zeilen" }, ...reihenfolge.map((i, z) => el("div", { class: "vergleichszeile" }, gTerm(liste[i]), felder[z].element)))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile einen Buchstaben." };
      const falsch = reihenfolge.find((i, z) => felder[z].wert() !== namen[i]);
      if (falsch === undefined) return { art: "richtig", text: "Richtig!" };
      return { art: "falsch", text: ["Prüfe ", gTerm(liste[falsch]), ": Wohin sind der besondere Punkt oder die Asymptoten gewandert?"] };
    },
    loese() {
      felder.forEach((f, z) => f.setzen(namen[reihenfolge[z]]));
      return liste.flatMap((t, i) => [`${i ? ", " : ""}${namen[i]}: `, gTerm(t)]);
    }
  };
}, ZWEI_STUFEN);
