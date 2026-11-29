/* Übungen zu "Dezimalschreibweise" */
"use strict";

const ZWEI_STUFEN = 3;        // nach 3 richtigen Lösungen Stufe 2
const DREI_STUFEN = [3, 6];   // nach 3 Stufe 2, nach 6 Stufe 3

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const gleichung = (...inhalt) => el("div", { class: "gleichung" }, ...inhalt);
const gross = (t) => el("strong", { class: "dezimal-gross" }, t);
const gleichGross = (a, b) => a.z * b.n === b.z * a.n;
const gekuerzt = ({ z, n }) => ({ z: z / ggt(z, n), n: n / ggt(z, n) });
const NENNER_ZU = { 1: 10, 2: 100, 3: 1000 };

/* Zufällige Dezimalzahl { z, k }: einer = Bereich der Einer, k = Nachkommastellen.
   Die letzte Ziffer ist nie 0. Manchmal stehen Nullen dazwischen (wie 2,05). */
function zufallsDezimal(einerMin, einerMax, k, nullen = false) {
  let rest;
  do {
    rest = zufall(1, 10 ** k - 1);
  } while (rest % 10 === 0 || (nullen && k > 1 && Math.random() < 0.4 && String(rest).padStart(k, "0").indexOf("0") < 0));
  if (nullen && k > 1 && Math.random() < 0.3) rest = zufall(1, 9);   // z. B. 0,07 oder 2,005
  return { z: zufall(einerMin, einerMax) * 10 ** k + rest, k };
}
const alsBruch = (d) => ({ z: d.z, n: 10 ** d.k });

/* Prüft eine eingetippte Dezimalzahl gegen den Bruch b und erkennt typische Fehler. */
function dezimalPruefen(feld, b, tipp) {
  const e = dezimalLesen(feld.value);
  if (!e) return { art: "offen", text: "Trage eine Dezimalzahl ein, zum Beispiel 0,25." };
  if (gleichGross(e, b)) return { art: "richtig", text: "Richtig!" };
  for (const faktor of [10, 100, 0.1, 0.01]) {
    if (Math.abs(e.z / e.n - (b.z / b.n) * faktor) < 1e-9) {
      return { art: "falsch", text: "Die Ziffern stimmen, aber nicht die Stelle. Wie viele Stellen nach dem Komma brauchst du?" };
    }
  }
  const g = Math.floor(b.z / b.n);
  if (b.n % 10 && feld.value.replace(/\s/g, "").replace(".", ",") === `${b.z % b.n === 0 ? b.z / b.n : b.z},${b.n}`) {
    return { art: "falsch", text: "Der Nenner gehört nicht hinter das Komma. Erweitere zuerst auf den Nenner 10, 100 oder 1000." };
  }
  if (Math.floor(e.z / e.n) !== g) return { art: "falsch", text: `Vor dem Komma stehen die Ganzen. Das sind hier ${g}.` };
  return { art: "falsch", text: tipp };
}

/* Übung 1: Stellenwerttafel. Stufe 1: kleiner als 1. Stufe 2: mit Zehnern und Einern, auch Nullen.
   Stufe 3: bis Tausendstel. */
const SPALTEN = { Z: ["Z", "Zehner", 1], E: ["E", "Einer", 0], z: ["z", "Zehntel", -1], h: ["h", "Hundertstel", -2], t: ["t", "Tausendstel", -3] };

uebung("tafel", (stufe) => {
  const d = stufe === 1 ? zufallsDezimal(0, 0, wahl([1, 2])) : stufe === 2 ? zufallsDezimal(0, 25, 2, true) : zufallsDezimal(0, 25, 3, true);
  const spalten = stufe === 1 ? ["E", "z", "h"] : stufe === 2 ? ["Z", "E", "z", "h"] : ["Z", "E", "z", "h", "t"];
  const felder = spalten.map((s) => { const f = zahlFeld(SPALTEN[s][1]); f.setAttribute("maxlength", "1"); return f; });
  const ziffer = (s) => Math.floor(d.z / 10 ** (d.k + SPALTEN[s][2])) % 10;
  const eingabe = bruchEingabe();
  const b = alsBruch(d);
  const tafel = el("div", { class: "tabelle" }, el("table", { class: "stellenwerte" },
    el("tr", {}, ...spalten.map((s) => el("th", { scope: "col", class: s === "z" ? "komma" : "" }, s, el("span", {}, SPALTEN[s][1])))),
    el("tr", {}, ...spalten.map((s, i) => el("td", { class: s === "z" ? "komma" : "" }, felder[i])))));
  return {
    schluessel: d.z + "/" + d.k,
    inhalt: [
      absatz("Trage ", gross(dezimalText(d.z, d.k)), " in die Stellenwerttafel ein. Schreibe die Zahl dann als Bruch."),
      tafel,
      gleichung(gross(dezimalText(d.z, d.k)), "=", eingabe.element)
    ],
    pruefe() {
      const werte = felder.map((f) => f.value.trim());
      if (werte.every((w) => w === "")) return { art: "offen", text: "Trage die Ziffern in die Stellenwerttafel ein." };
      if (werte.some((w) => w !== "" && !/^\d$/.test(w))) return { art: "offen", text: "In jedes Feld der Tafel gehört höchstens eine Ziffer." };
      // Leere Felder gelten als 0. Vorne darf frei bleiben, hinten auch.
      const falsch = spalten.filter((s, i) => Number(werte[i] || 0) !== ziffer(s));
      if (falsch.length) {
        const eingetragen = (i) => Number(werte[i] || 0);
        const verschoben = [-1, 1].some((r) => spalten.every((s, i) => eingetragen(i) === (spalten[i + r] ? ziffer(spalten[i + r]) : 0)));
        if (verschoben) return { art: "falsch", text: "Die Ziffern sind um eine Stelle verschoben. Die Einer stehen direkt vor dem Komma." };
        return { art: "falsch", text: `Prüfe die Spalte „${SPALTEN[falsch[0]][1]}“. Die erste Stelle nach dem Komma sind die Zehntel.` };
      }
      const stelle = { 1: "Zehnteln", 2: "Hundertsteln", 3: "Tausendsteln" }[d.k];
      return bruchPruefen(eingabe, b.z, b.n, () => `Die Tafel stimmt. Die letzte Ziffer steht bei den ${stelle}. Der Nenner ist also ${b.n}.`);
    },
    loese() {
      felder.forEach((f, i) => { const s = spalten[i]; f.value = SPALTEN[s][2] >= 0 && ziffer(s) === 0 && d.z < 10 ** (d.k + SPALTEN[s][2]) && s !== "E" ? "" : ziffer(s); });
      eingabe.setzen(b.z, b.n);
      const g = Math.floor(b.z / b.n);
      return [dezimalText(d.z, d.k), " = ", ...(g ? [gemischt(g, b.z % b.n, b.n), " = "] : []), bruch(b.z, b.n)];
    }
  };
}, DREI_STUFEN);

/* Übung 2: Dezimalzahl → Bruch. Stufe 1: kleiner als 1. Stufe 2: größer als 1, unechter Bruch oder gemischte Zahl.
   Stufe 3: vollständig kürzen. */
uebung("inbruch", (stufe) => {
  let d;
  if (stufe === 3) {
    // muss sich kürzen lassen
    do { d = zufallsDezimal(0, 2, wahl([1, 2, 2, 3])); } while (ggt(d.z, 10 ** d.k) === 1);
  } else d = zufallsDezimal(stufe === 1 ? 0 : 1, stufe === 1 ? 0 : 9, wahl([1, 2, 2, 3]), true);
  const b = alsBruch(d), ziel = gekuerzt(b);
  // Unter 1 genügt ein Bruch, sonst auch gemischte Zahl
  const misch = gemischtEingabe(), einfach = bruchEingabe();
  const eingabe = stufe === 1
    ? { element: einfach.element, lesen: () => { const e = einfach.lesen(); return e && { g: 0, ...e }; }, setzen: (g, z, n) => einfach.setzen(z, n) }
    : misch;
  return {
    schluessel: d.z + "/" + d.k,
    inhalt: [
      absatz("Schreibe als Bruch.", stufe === 1 ? "" : stufe === 2
        ? " Du kannst einen unechten Bruch oder eine gemischte Zahl eintragen." : " Kürze vollständig. Du kannst auch eine gemischte Zahl eintragen."),
      gleichung(gross(dezimalText(d.z, d.k)), "=", eingabe.element)
    ],
    pruefe() {
      const e = eingabe.lesen();
      if (!e) return { art: "offen", text: "Trage einen Bruch ein." };
      if (e.n === 0) return { art: "offen", text: "Der Nenner darf nicht 0 sein." };
      const wert = { z: e.g * e.n + e.z, n: e.n };
      if (gleichGross(wert, b)) {
        if (stufe === 3 && e.z && ggt(e.z, e.n) > 1) return { art: "offen", zaehlt: true, text: "Der Wert stimmt. Kürze noch vollständig." };
        return { art: "richtig", text: "Richtig!" };
      }
      if (e.n === 10 ** d.k / 10 || e.n === 10 ** d.k * 10) return { art: "falsch", text: `${d.k === 1 ? "Eine Stelle" : d.k === 2 ? "Zwei Stellen" : "Drei Stellen"} nach dem Komma: Wie viele Nullen hat der Nenner?` };
      if (Math.floor(wert.z / wert.n) !== Math.floor(b.z / b.n)) return { art: "falsch", text: "Achte auf die Ganzen vor dem Komma." };
      return { art: "falsch", text: "So viele Stellen nach dem Komma, so viele Nullen im Nenner." };
    },
    loese() {
      const g = Math.floor(ziel.z / ziel.n), rest = ziel.z % ziel.n;
      eingabe.setzen(g || "", rest, ziel.n);
      const schritte = [dezimalText(d.z, d.k), " = ", bruch(b.z, b.n)];
      if (ziel.n !== b.n) schritte.push(" = ", bruch(ziel.z, ziel.n));
      if (g) schritte.push(" = ", gemischt(g, rest, ziel.n));
      return schritte;
    }
  };
}, DREI_STUFEN);

/* Übung 3: Bruch → Dezimalzahl. Stufe 1: Nenner 10, 100, 1000. Stufe 2: erst erweitern.
   Stufe 3: auch kürzen, unechte Brüche und gemischte Zahlen. */
function erweiterbar(nenner) {
  const n = wahl(nenner);
  let z;
  do { z = zufall(1, n - 1); } while (ggt(z, n) !== 1);
  return { z, n };
}

uebung("indezimal", (stufe) => {
  let b, anzeige;
  if (stufe === 1) {
    const n = wahl([10, 100, 100, 1000]);
    let z;
    do { z = zufall(1, n - 1); } while (z % 10 === 0);
    b = { z, n };
  } else if (stufe === 2) b = erweiterbar([2, 4, 5, 20, 25, 50, 8]);
  else {
    const grund = erweiterbar([2, 4, 5, 20, 25]);
    const art = zufall(1, 3);
    if (art === 1) { const k = wahl([3, 6, 7]); b = { z: grund.z * k, n: grund.n * k }; }
    else { const g = zufall(1, 4); b = { z: g * grund.n + grund.z, n: grund.n }; if (art === 3) anzeige = gemischt(g, grund.z, grund.n); }
  }
  anzeige = anzeige || bruch(b.z, b.n);
  const feld = dezimalFeld("Dezimalzahl");
  const g = gekuerzt(b);
  const ziel = [10, 100, 1000].find((n) => n % g.n === 0);
  return {
    schluessel: `${b.z}/${b.n}`,
    inhalt: [absatz("Schreibe als Dezimalzahl."), gleichung(anzeige, "=", feld)],
    pruefe: () => dezimalPruefen(feld, b, stufe === 1 ? "Wie viele Nullen hat der Nenner? So viele Stellen brauchst du nach dem Komma."
      : `Erweitere ${stufe === 3 ? "oder kürze " : ""}zuerst auf den Nenner 10, 100 oder 1000.`),
    loese() {
      const zz = (g.z * ziel) / g.n, k = Math.log10(ziel);
      feld.value = dezimalText(zz, k);
      const schritte = [anzeige.cloneNode(true), " = "];
      if (anzeige.matches(".gemischt")) schritte.push(bruch(b.z, b.n), " = ");
      if (g.n !== b.n) schritte.push(bruch(g.z, g.n), " = ");
      if (ziel !== g.n) schritte.push(bruch(zz, ziel), " = ");
      return [...schritte, dezimalText(zz, k)];
    }
  };
}, DREI_STUFEN);

/* Übung 4: Ablesen. Stufe 1: Zehntel zwischen 0 und 1. Stufe 2: Zehntel bis 3.
   Stufe 3: Halbe, Viertel und Fünftel. */
uebung("ablesen", (stufe) => {
  const n = stufe === 3 ? wahl([2, 4, 5]) : 10;
  const max = stufe === 1 ? 1 : n === 10 ? 2 : 3;
  let z;
  do { z = zufall(1, max * n - 1); } while (z % n === 0 || (stufe === 2 && z < n));
  const strahl = zahlenstrahl({ max, n, pfeile: [{ stelle: z }] });
  const feld = dezimalFeld("Dezimalzahl");
  const b = { z, n };
  return {
    schluessel: `${z}/${n}`,
    inhalt: [absatz("Welche Dezimalzahl zeigt der Pfeil?"), strahl.bild, gleichung(feld)],
    pruefe: () => dezimalPruefen(feld, b, n === 10
      ? "Zähle die Zehntelschritte von der letzten ganzen Zahl bis zum Pfeil."
      : `Zwischen 0 und 1 sind ${n} Abschnitte. Lies einen Bruch ab und wandle ihn in eine Dezimalzahl um.`),
    loese() {
      const g = gekuerzt(b), ziel = [10, 100].find((x) => x % g.n === 0);
      feld.value = dezimalText((g.z * ziel) / g.n, Math.log10(ziel));
      return n === 10 ? [`Der Pfeil zeigt auf ${feld.value}.`]
        : ["Der Pfeil zeigt auf ", bruch(z, n), ` = ${feld.value}.`];
    }
  };
}, DREI_STUFEN);

/* Übung 5: Zuordnen, Brüche und Dezimalzahlen gemischt.
   Stufe 1: 0 bis 1 in Zehnteln. Stufe 2: 0 bis 1 in Zwanzigsteln (Halbe, Viertel, Fünftel).
   Stufe 3: 0 bis 2 in Zehnteln, auch gemischte Zahlen. Stufe 4: 0 bis 1/2 in Schritten von 0,05. */
const ZAHLENSTRAEHLE = [
  { n: 10, abschnitte: 10, werte: [1, 2, 3, 4, 5, 6, 7, 8, 9], tipp: "Ein Abschnitt ist ein Zehntel, also 0,1." },
  { n: 20, abschnitte: 20, werte: [2, 4, 5, 6, 8, 10, 12, 14, 15, 16, 18], tipp: "Ein Abschnitt ist hier ein Zwanzigstel, also 0,05. Wandle alle Zahlen in Dezimalzahlen um." },
  { n: 10, abschnitte: 20, werte: [2, 3, 5, 7, 8, 11, 12, 13, 15, 16, 17, 19], tipp: "Ein Abschnitt ist ein Zehntel, also 0,1. Zahlen größer als 1 liegen rechts von der 1." },
  { n: 20, abschnitte: 10, werte: [1, 2, 3, 4, 5, 6, 7, 8, 9], marken: [{ stelle: 0, text: "0" }, { stelle: 10, text: "1/2" }],
    tipp: "Der Strahl endet bei einem Halben, also bei 0,5. Er hat 10 Abschnitte, also ist ein Abschnitt 0,05." }
];

uebung("zuordnen", (stufe) => {
  const buchstaben = ["A", "B", "C", "D"];
  const art = ZAHLENSTRAEHLE[stufe - 1];
  const stellen = mischen(art.werte).slice(0, 4);
  const vonLinks = [...stellen].sort((a, b) => a - b);
  // Etwa die Hälfte als Dezimalzahl, der Rest als Bruch oder gemischte Zahl
  const alsDezimal = mischen([true, true, false, false]);
  const zeige = (s, i) => {
    const b = gekuerzt({ z: s, n: art.n });
    if (!alsDezimal[i]) return b.z > b.n ? gemischt(Math.floor(b.z / b.n), b.z % b.n, b.n) : bruch(b.z, b.n);
    const ziel = [10, 100].find((x) => x % b.n === 0);
    return el("strong", { class: "dezimal-gross" }, dezimalText((b.z * ziel) / b.n, Math.log10(ziel)));
  };
  const felder = stellen.map(() => wahlKnoepfe(buchstaben.map((t) => ({ wert: t, text: t }))));
  const strahl = zahlenstrahl({ max: art.abschnitte / art.n, n: art.n, abschnitte: art.abschnitte, marken: art.marken,
    pfeile: vonLinks.map((s, i) => ({ stelle: s, text: buchstaben[i] })) });
  const loesung = (s) => buchstaben[vonLinks.indexOf(s)];
  return {
    schluessel: stellen.slice().sort().join(),
    inhalt: [absatz("Welcher Pfeil gehört zu welcher Zahl?", stufe === 4 ? " Achtung: Der Strahl endet nicht bei 1." : ""), strahl.bild,
      el("div", { class: "zeilen" }, ...stellen.map((s, i) => el("div", { class: "vergleichszeile" }, zeige(s, i), felder[i].element)))],
    pruefe() {
      if (felder.some((f) => f.wert() === null)) return { art: "offen", text: "Wähle in jeder Zeile einen Buchstaben." };
      const anzahl = felder.filter((f, i) => f.wert() === loesung(stellen[i])).length;
      if (anzahl === 4) return { art: "richtig", text: "Richtig!" };
      return { art: "falsch", text: `${anzahl} von 4 Zeilen ${anzahl === 1 ? "stimmt" : "stimmen"}. ${art.tipp}` };
    },
    loese() {
      felder.forEach((f, i) => f.setzen(loesung(stellen[i])));
      return vonLinks.flatMap((s, i) => {
        const b = gekuerzt({ z: s, n: art.n }), ziel = [10, 100].find((x) => x % b.n === 0);
        return [`${i ? ", " : ""}${buchstaben[i]}: ${dezimalText((b.z * ziel) / b.n, Math.log10(ziel))}`];
      });
    }
  };
}, [3, 6, 9]);

/* Übung 6: Prozent. Stufe 1: Dezimalzahl → Prozent. Stufe 2: Prozent → Dezimalzahl.
   Stufe 3: gemischt, auch über 100 % und mit einer Nachkommastelle. */
uebung("prozent", (stufe) => {
  const richtung = stufe === 1 ? "inProzent" : stufe === 2 ? "inDezimal" : wahl(["inProzent", "inDezimal"]);
  let p;
  if (stufe < 3) p = wahl([zufall(1, 99), zufall(1, 9) * 10, zufall(1, 9)]);
  else p = wahl([zufall(101, 250), zufall(1, 9) * 10 + 100, zufall(1, 99)]);
  const d = { z: p, k: 2 };
  // Dezimalzahl ohne Nullen am Ende
  const text = dezimalText(p % 10 ? p : p / 10, p % 10 ? 2 : 1).replace(/,0$/, "");
  const feld = richtung === "inProzent" ? zahlFeld("Prozentzahl") : dezimalFeld("Dezimalzahl");
  if (richtung === "inProzent") feld.setAttribute("inputmode", "decimal");
  return {
    schluessel: richtung + p,
    inhalt: [
      absatz(richtung === "inProzent" ? "Schreibe in Prozent." : "Schreibe als Dezimalzahl."),
      richtung === "inProzent" ? gleichung(gross(text), "=", el("span", { class: "zahl-eingabe", style: "margin:0" }, feld, "%"))
        : gleichung(gross(`${p} %`), "=", feld)
    ],
    pruefe() {
      if (richtung === "inDezimal") return dezimalPruefen(feld, { z: p, n: 100 }, "Prozent bedeutet Hundertstel. Schreibe zuerst einen Bruch mit dem Nenner 100.");
      const e = dezimalLesen(feld.value);
      if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
      if (e.z * 1 === p * e.n) return { art: "richtig", text: "Richtig!" };
      if (Math.abs(e.z / e.n - p / 10) < 1e-9 || Math.abs(e.z / e.n - p / 100) < 1e-9) {
        return { art: "falsch", text: "Prozent bedeutet Hundertstel. Wie viele Hundertstel sind es? Hänge wenn nötig eine Null an." };
      }
      return { art: "falsch", text: "Schreibe die Dezimalzahl zuerst als Bruch mit dem Nenner 100." };
    },
    loese() {
      feld.value = richtung === "inProzent" ? p : text;
      return [text, " = ", bruch(p, 100), ` = ${p} %`];
    }
  };
}, DREI_STUFEN);
