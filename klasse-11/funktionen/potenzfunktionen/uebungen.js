/* Seite "Potenzfunktionen mit natürlichen Exponenten" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const dez = (r) => ratDezimalText(r);
const hochText = (n) => String(n).split("").map((z) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[z]).join("");
const potenz = (x, n) => { let p = rat(1); for (let i = 0; i < n; i++) p = ratMal(p, x); return p; };
const fWert = (a, n, x) => ratMal(a, potenz(x, n));
const klammer = (r) => (r.z < 0 ? `(${dez(r)})` : dez(r));
const UNENDLICH = [{ wert: 1, text: "+∞", name: "plus unendlich" }, { wert: -1, text: "−∞", name: "minus unendlich" }];
// Richtung für x → +∞ und x → −∞
const richtung = (a, n) => ({ plus: Math.sign(ratWert(a)), minus: Math.sign(ratWert(a)) * (n % 2 ? -1 : 1) });

/* ---------- Ausprobieren ---------- */
(function ausprobieren() {
  const ort = document.getElementById("ausprobieren");
  const k = koordinatensystem(3, "Graph der eingestellten Potenzfunktion");
  const rn = el("input", { type: "range", min: 1, max: 6, step: 1, value: 3, "aria-label": "Exponent n" });
  const ra = el("input", { type: "range", min: -2, max: 2, step: 0.5, value: 1, "aria-label": "Faktor a" });
  const on = el("output"), oa = el("output"), term = el("p", { class: "term-gross" }), info = el("p", { class: "einleitung", style: "text-align:center" });
  function zeigen() {
    const n = Number(rn.value);
    let a = rat(Math.round(Number(ra.value) * 2), 2);
    if (a.z === 0) a = rat(1, 2);
    on.textContent = n; oa.textContent = dez(a);
    term.replaceChildren(potenzTerm(a, n));
    const r = richtung(a, n), pfeil = (s) => (s > 0 ? "oben" : "unten");
    info.textContent = `${n % 2 ? "punktsymmetrisch zum Ursprung" : "achsensymmetrisch zur y-Achse"}, von links ${pfeil(r.minus)} nach rechts ${pfeil(r.plus)}`;
    k.leeren();
    k.kurve((x) => ratWert(a) * x ** n, "g1");
  }
  rn.addEventListener("input", zeigen); ra.addEventListener("input", zeigen);
  ort.append(el("div", { class: "regler" }, "n", rn, on, "a", ra, oa), term, info, k.bild);
  zeigen();
})();

/* Übung 1: Wertetabelle. Stufe 1: x² und x³. Stufe 2: x⁴ und x⁵. Stufe 3: mit Faktor a. */
uebung("tabelle", (stufe) => {
  const n = stufe === 1 ? wahl([2, 3]) : stufe === 2 ? wahl([4, 5]) : wahl([2, 3, 4]);
  const a = stufe === 3 ? wahl([rat(-1), rat(2), rat(1, 2), rat(-1, 2), rat(3)]) : rat(1);
  const xs = (n <= 3 ? [-3, -2, -1, 0, 1, 2, 3] : [-2, -1, 0, 1, 2]).map((v) => rat(v));
  const felder = xs.map((x) => ratEingabe(`f(${dez(x)})`));
  return {
    schluessel: `${dez(a)};${n}`,
    inhalt: [absatz("Fülle die Wertetabelle aus."), el("p", { class: "term-gross" }, potenzTerm(a, n)),
      el("div", { class: "tabelle" }, el("table", { class: "wertetabelle" },
        el("tr", {}, el("th", { scope: "row" }, "x"), ...xs.map((x) => el("td", {}, dez(x)))),
        el("tr", {}, el("th", { scope: "row" }, "f(x)"), ...felder.map((f) => el("td", {}, f.element)))))],
    pruefe() {
      const w = felder.map((f) => f.lesen());
      if (w.some((v) => !v)) return { art: "offen", text: "Fülle alle Felder mit Zahlen aus." };
      const i = xs.findIndex((x, j) => !ratGleich(w[j], fWert(a, n, x)));
      if (i < 0) return { art: "richtig", text: "Richtig!" };
      const x = xs[i], e = w[i], richtig = fWert(a, n, x);
      const anzahl = xs.filter((v, j) => ratGleich(w[j], fWert(a, n, v))).length;
      let tipp = `Rechne ${klammer(x)}${hochText(n)} = ${new Array(n).fill(klammer(x)).join(" · ")}${a.z === a.n ? "" : ", dann mal a"}.`;
      if (ratGleich(e, ratMinus(richtig)) && x.z < 0) tipp = n % 2 ? "Bei ungerader Hochzahl bleibt das Minus erhalten." : "Bei gerader Hochzahl wird aus Minus Plus.";
      else if (ratGleich(e, ratMal(a, ratMal(x, rat(n))))) tipp = `${klammer(x)}${hochText(n)} heißt ${klammer(x)} mal sich selbst, ${n}-mal. Nicht ${n} · ${klammer(x)}.`;
      return { art: "falsch", text: `${anzahl} von ${xs.length} Werten stimmen. Prüfe f(${dez(x)}): ${tipp}` };
    },
    loese() {
      felder.forEach((f, j) => { f.element.querySelector("input").value = dez(fWert(a, n, xs[j])); });
      return [`Zum Beispiel f(−2) = ${a.z === a.n ? "" : dez(a) + " · "}(−2)${hochText(n)} = ${dez(fWert(a, n, rat(-2)))}`];
    }
  };
}, DREI_STUFEN);

/* Übung 2: Eigenschaften. Stufe 1: f(x) = xⁿ. Stufe 2: mit Faktor a. */
uebung("eigenschaften", (stufe) => {
  const n = zufall(2, 7), a = stufe === 1 ? rat(1) : wahl([rat(-1), rat(2), rat(-2), rat(1, 2)]);
  const r = richtung(a, n), gerade = n % 2 === 0;
  const aussagen = [
    ["achsensymmetrisch zur y-Achse", gerade], ["punktsymmetrisch zum Ursprung", !gerade],
    [`geht durch (1 | ${dez(a)})`, true],
    wahl([[`geht durch (−1 | ${dez(fWert(a, n, rat(-1)))})`, true], [`geht durch (−1 | ${dez(ratMinus(fWert(a, n, rat(-1))))})`, false]]),
    ["für x → ∞ gilt f(x) → ∞", r.plus > 0], ["für x → −∞ gilt f(x) → ∞", r.minus > 0],
    ["die Funktionswerte sind nie negativ", gerade && a.z > 0]
  ];
  const karten = auswahlKarten(aussagen.map(([t, w]) => ({ inhalt: [t], richtig: w })), "aussagen");
  return {
    schluessel: `${dez(a)};${n}`,
    inhalt: [absatz("Wähle alle Aussagen, die auf den Graphen zutreffen."), el("p", { class: "term-gross" }, potenzTerm(a, n)), karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Aussage aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Aussage passt nicht. Ist die Hochzahl gerade oder ungerade? Ist a positiv oder negativ?" };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Aussage." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      return [`n = ${n} ist ${gerade ? "gerade" : "ungerade"}, a = ${dez(a)} ist ${a.z > 0 ? "positiv" : "negativ"}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: Zuordnen. Stufe 1: deutlich verschieden. Stufe 2: ähnliche Graphen. */
uebung("zuordnen", (stufe) => {
  const namen = ["A", "B", "C"];
  const gruppen = stufe === 1
    ? [[[1, 2], [1, 3], [-1, 2]], [[1, 3], [1, 4], [-1, 3]], [[1, 1], [1, 2], [-1, 4]], [[2, 2], [1, 3], [-1, 1]]]
    : [[[1, 2], [1, 4], [1, 6]], [[1, 3], [1, 5], [-1, 3]], [[0.5, 2], [2, 2], [1, 4]], [[1, 3], [-1, 3], [-0.5, 3]]];
  const liste = mischen(wahl(gruppen)).map(([a, n]) => ({ a: rat(a * 2, 2), n }));
  const k = koordinatensystem(3, "Drei Graphen A, B und C");
  // Beschriftungen an verschiedenen Stellen, damit sie sich nicht überdecken
  const stellen = [1.15, 1.45, 0.8];
  liste.forEach((f, i) => k.kurve((x) => ratWert(f.a) * x ** f.n, `g${i + 1}`, namen[i], stellen[i]));
  const reihenfolge = mischen([0, 1, 2]);
  const felder = reihenfolge.map(() => wahlKnoepfe(namen.map((t) => ({ wert: t, text: t }))));
  return {
    schluessel: liste.map((f) => `${dez(f.a)};${f.n}`).join(),
    inhalt: [absatz("Welcher Graph gehört zu welchem Term?"), k.bild,
      el("div", { class: "zeilen" }, ...reihenfolge.map((i, z) => el("div", { class: "vergleichszeile" }, potenzTerm(liste[i].a, liste[i].n), felder[z].element)))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile einen Buchstaben." };
      const falsch = reihenfolge.find((i, z) => felder[z].wert() !== namen[i]);
      if (falsch === undefined) return { art: "richtig", text: "Richtig!" };
      const f = liste[falsch];
      return { art: "falsch", text: ["Prüfe ", potenzTerm(f.a, f.n), ": Symmetrie? Durch welchen Punkt bei x = 1? Flach oder steil?"] };
    },
    loese() {
      felder.forEach((f, z) => f.setzen(namen[reihenfolge[z]]));
      return liste.flatMap((f, i) => [`${i ? ", " : ""}${namen[i]}: `, potenzTerm(f.a, f.n)]);
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Verhalten im Unendlichen. Stufe 1: f(x) = xⁿ. Stufe 2: mit Faktor a, auch negativ. */
uebung("unendlich", (stufe) => {
  const n = zufall(2, 9), a = stufe === 1 ? rat(1) : wahl([rat(-1), rat(-3), rat(2), rat(1, 2), rat(-1, 2), rat(4)]);
  const r = richtung(a, n);
  const plus = wahlKnoepfe(UNENDLICH), minus = wahlKnoepfe(UNENDLICH);
  return {
    schluessel: `${dez(a)};${n}`,
    nurErsterVersuch: true,
    inhalt: [absatz("Wie verhält sich der Graph im Unendlichen? Für die nächste Stufe zählt nur der erste Versuch."), el("p", { class: "term-gross" }, potenzTerm(a, n)),
      el("div", { class: "zeilen" },
        el("div", { class: "vergleichszeile" }, "Für x → +∞ geht f(x) gegen", plus.element),
        el("div", { class: "vergleichszeile" }, "Für x → −∞ geht f(x) gegen", minus.element))],
    pruefe() {
      if (plus.wert() === null || minus.wert() === null) return { art: "offen", text: "Wähle in beiden Zeilen eine Antwort." };
      if (plus.wert() === r.plus && minus.wert() === r.minus) return { art: "richtig", text: "Richtig!" };
      if (plus.wert() !== r.plus) return { art: "falsch", text: "Prüfe x → +∞: Für große positive x ist xⁿ groß und positiv. Was macht das Vorzeichen von a daraus?" };
      return { art: "falsch", text: `Prüfe x → −∞: Die Hochzahl ${n} ist ${n % 2 ? "ungerade" : "gerade"}. Was passiert mit dem Vorzeichen einer negativen Zahl?` };
    },
    loese() {
      plus.setzen(r.plus); minus.setzen(r.minus);
      return [`n = ${n} ist ${n % 2 ? "ungerade" : "gerade"} und a ist ${a.z > 0 ? "positiv" : "negativ"}: von links ${r.minus > 0 ? "oben" : "unten"} nach rechts ${r.plus > 0 ? "oben" : "unten"}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 5: a oder n bestimmen. Stufe 1: a gesucht. Stufe 2: n gesucht. */
uebung("bestimmen", (stufe) => {
  const n = stufe === 1 ? zufall(2, 4) : zufall(2, 6);
  const a = stufe === 1 ? wahl([rat(2), rat(3), rat(-1), rat(1, 2), rat(-1, 2), rat(1, 4)]) : wahl([rat(1), rat(1), rat(2), rat(-1)]);
  const x = stufe === 1 ? rat(wahl([2, -2, 3])) : rat(2);
  const y = fWert(a, n, x);
  const feld = ratEingabe(stufe === 1 ? "a" : "n");
  return {
    schluessel: `${dez(a)};${n};${dez(x)}`,
    inhalt: [absatz(...(stufe === 1 ? ["Der Graph von f(x) = a · x", el("sup", {}, String(n)), " geht durch den Punkt P. Bestimme a."]
      : ["Der Graph von ", potenzTerm(a, "n"), " geht durch den Punkt P. Bestimme die natürliche Zahl n."])),
    el("p", { class: "term-gross" }, `P(${dez(x)} | ${dez(y)})`), el("div", { class: "werte" }, zeile(stufe === 1 ? "a =" : "n =", feld.element))],
    pruefe() {
      const e = feld.lesen();
      if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
      if (stufe === 1) {
        if (ratGleich(e, a)) return { art: "richtig", text: ["Richtig! ", potenzTerm(a, n)] };
        if (ratGleich(e, ratMinus(a))) return { art: "falsch", text: `Prüfe das Vorzeichen: ${klammer(x)}${hochText(n)} = ${dez(potenz(x, n))}.` };
        return { art: "falsch", text: `Setze ein: ${dez(y)} = a · ${klammer(x)}${hochText(n)}. Rechne die Potenz aus und teile.` };
      }
      if (ratGleich(e, rat(n))) return { art: "richtig", text: ["Richtig! ", potenzTerm(a, n)] };
      return { art: "falsch", text: `Setze ein: ${dez(y)} = ${a.z === a.n ? "" : dez(a) + " · "}2ⁿ. Wie oft musst du 2 mit sich selbst multiplizieren?` };
    },
    loese() {
      feld.element.querySelector("input").value = stufe === 1 ? dez(a) : n;
      return stufe === 1 ? [`${dez(y)} = a · ${dez(potenz(x, n))}, also a = ${dez(a)}.`]
        : [`${dez(y)} = ${a.z === a.n ? "" : dez(a) + " · "}2ⁿ, und 2${hochText(n)} = ${dez(potenz(rat(2), n))}, also n = ${n}.`];
    }
  };
}, ZWEI_STUFEN);
