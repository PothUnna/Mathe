/* Seite "Nullstellen mit der Linearfaktorzerlegung" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const dez = (r) => ratDezimalText(r);
const X = [rat(0), rat(1)];
const listeText = (zahlen) => zahlen.map(dez).join("; ");
const sortiert = (zahlen) => zahlen.slice().sort((a, b) => ratWert(a) - ratWert(b));
const nullstellenFeld = () => textFeld("Nullstellen", "term-feld");

/* Vergleicht eingegebene Nullstellen mit den richtigen. Doppelte Angaben stören nicht.
   tipps: { fehlt, zuviel, vorzeichen } liefern passende Hinweise. */
function nullstellenPruefen(text, soll, tipps = {}) {
  if (!text.trim()) return { art: "offen", text: "Trage die Nullstellen ein." };
  const e = zahlenLesen(text);
  if (!e) return { art: "offen", text: "Das kann ich nicht lesen. Trenne mehrere Zahlen mit Semikolon, zum Beispiel -2; 0; 3." };
  const drin = (r, liste) => liste.some((s) => ratGleich(s, r));
  const fremd = e.filter((r) => !drin(r, soll)), fehlt = soll.filter((s) => !drin(s, e));
  if (!fremd.length && !fehlt.length) return null;
  if (fremd.some((r) => drin(ratMinus(r), soll))) return { art: "falsch", text: tipps.vorzeichen || "Prüfe die Vorzeichen: (x + 3) wird 0 für x = −3." };
  if (fremd.length && tipps.zuviel) return { art: "falsch", text: tipps.zuviel(fremd) };
  if (fremd.length) return { art: "falsch", text: `${dez(fremd[0])} ist keine Nullstelle. Setze zur Probe ein.` };
  if (tipps.fehlt) return { art: "falsch", text: tipps.fehlt(fehlt) };
  return { art: "falsch", text: `Bisher stimmt alles, aber es fehlt noch ${fehlt.length === 1 ? "eine Nullstelle" : "mehr als eine Nullstelle"}.` };
}

/* Linearfaktoren als { p: [c₀, c₁], k, null: Nullstelle } */
const faktor = (c0, c1, k = 1) => ({ p: [rat(c0), rat(c1)], k, null: rat(-c0, c1) });
function zufallsFaktoren(stufe) {
  for (;;) {
    const faktoren = [];
    const anzahl = stufe === 1 ? zufall(2, 3) : zufall(2, 3);
    if (Math.random() < 0.5) faktoren.push(faktor(0, 1, stufe === 1 ? 1 : wahl([1, 2])));
    while (faktoren.length < anzahl) {
      const c = zufall(1, 5) * wahl([1, -1]);
      const f = stufe === 1 ? faktor(c, 1) : wahl([faktor(c, 1, wahl([1, 2])), faktor(wahl([-1, 1, -3, 3]), 2), faktor(Math.abs(c), -1), faktor(c, 1)]);
      if (!faktoren.some((g) => ratGleich(g.null, f.null))) faktoren.push(f);
    }
    if (faktoren.reduce((s, f) => s + f.k, 0) <= 5) return faktoren;
  }
}
const produktPoly = (a, faktoren) => faktoren.reduce((q, f) => polyMal(q, polyHoch(f.p, f.k)), [a]);

/* Übung 1: Nullstellen ablesen. Stufe 1: (x ± c) und x. Stufe 2: auch (2x ± 1), (c − x) und Quadrate. */
uebung("ablesen", (stufe) => {
  const faktoren = zufallsFaktoren(stufe);
  const a = rat(wahl([1, 1, 2, -1, -2, 3]) * (stufe === 2 && Math.random() < 0.3 ? 0.5 : 1) * 2, 2);
  const teile = produktTeile(a, faktoren);
  const soll = faktoren.map((f) => f.null);
  const feld = nullstellenFeld();
  return {
    schluessel: teileText(teile),
    inhalt: [absatz("Gib alle Nullstellen an."), el("p", { class: "term-gross" }, teileBild(teile)), el("div", { class: "term-eingabe" }, "x =", feld)],
    pruefe() {
      const f = nullstellenPruefen(feld.value, soll, {
        zuviel: (fremd) => (ratGleich(fremd[0], a) ? "Die Zahl vor den Klammern liefert keine Nullstelle, sie ist nie 0." :
          faktoren.some((g) => g.p[1].z === 2 && ratGleich(fremd[0], ratMinus(g.p[0]))) ? "Bei (2x − 1) musst du die Gleichung 2x − 1 = 0 lösen." : `${dez(fremd[0])} ist keine Nullstelle. Setze jeden Faktor gleich 0.`),
        fehlt: (fehlt) => (fehlt.some((r) => r.z === 0) ? "Auch der Faktor x allein kann 0 werden." : "Bisher stimmt alles, aber es fehlt noch eine Nullstelle. Jeder Faktor liefert eine.")
      });
      return f || { art: "richtig", text: `Richtig! Nullstellen: ${listeText(sortiert(soll))}` };
    },
    loese() {
      feld.value = listeText(sortiert(soll));
      return faktoren.map((f, i) => `${i ? ", " : ""}${teileText(produktTeile(rat(1), [{ p: f.p, k: 1 }]))} = 0 ergibt x = ${dez(f.null)}`);
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Nullstellen berechnen.
   Stufe 1: xᵏ ausklammern, Rest linear. Stufe 2: Rest x² − c (binomische Formel) oder ohne Lösung. Stufe 3: Rest mit pq-Formel. */
function berechnenAufgabe(stufe) {
  for (;;) {
    const k = wahl([1, 1, 2]), a = rat(wahl([1, 1, 1, 2, -1, 3]));
    const xk = polyHoch(X, k);
    let rest, soll, zerlegt;
    if (stufe === 1) {
      const c = zufall(1, 5) * wahl([1, -1]);
      rest = [rat(-c), rat(1)]; soll = [rat(0), rat(c)];
      zerlegt = [{ p: X, k }, { p: rest, k: 1 }];
    } else if (stufe === 2) {
      const c = zufall(1, 5);
      if (Math.random() < 0.2) { rest = [rat(c * c), rat(0), rat(1)]; soll = [rat(0)]; zerlegt = null; }
      else { rest = [rat(-c * c), rat(0), rat(1)]; soll = [rat(0), rat(c), rat(-c)]; zerlegt = [{ p: X, k }, { p: [rat(-c), rat(1)], k: 1 }, { p: [rat(c), rat(1)], k: 1 }]; }
    } else {
      const u = zufall(-5, 5), v = zufall(-5, 5);
      if (u === v || u === 0 || v === 0 || u + v === 0) continue;
      rest = polyMal([rat(-u), rat(1)], [rat(-v), rat(1)]); soll = [rat(0), rat(u), rat(v)];
      zerlegt = [{ p: X, k }, { p: [rat(-u), rat(1)], k: 1 }, { p: [rat(-v), rat(1)], k: 1 }];
    }
    const p = polyMal(polyZahl(xk, a), rest);
    if (polyGrad(p) <= 5) return { p, soll, k, a, rest, zerlegt };
  }
}
uebung("berechnen", (stufe) => {
  const { p, soll, k, a, rest, zerlegt } = berechnenAufgabe(stufe);
  const feld = nullstellenFeld();
  const ausgeklammert = () => teileText([...produktTeile(a, [{ p: X, k }]), "(", ...polyTeile(rest), ")"]);
  return {
    schluessel: polyText(p),
    inhalt: [absatz("Berechne alle Nullstellen."), el("p", { class: "term-gross" }, polyBild(p)), el("div", { class: "term-eingabe" }, "x =", feld)],
    pruefe() {
      const f = nullstellenPruefen(feld.value, soll, {
        fehlt: (fehlt) => (fehlt.some((r) => r.z === 0) ? "Vergiss die Nullstelle x = 0 nicht. Sie steckt im ausgeklammerten Faktor."
          : stufe === 2 ? "Es fehlt noch eine Nullstelle. Denk daran: x² = 9 hat zwei Lösungen." : "Es fehlt noch eine Nullstelle. Löse die Klammer vollständig, zum Beispiel mit der pq-Formel."),
        zuviel: (fremd) => (soll.length === 1 && stufe === 2 ? "Prüfe die Klammer: Kann x² plus eine positive Zahl 0 werden?" :
          `${dez(fremd[0])} ist keine Nullstelle. Klammere zuerst x${k > 1 ? "²" : ""} aus und setze dann jeden Faktor gleich 0.`)
      });
      return f || { art: "richtig", text: `Richtig! ${zerlegt ? "f(x) = " + teileText(produktTeile(a, zerlegt)) : ausgeklammert()}` };
    },
    loese() {
      feld.value = listeText(sortiert(soll));
      return [`f(x) = ${ausgeklammert()}`, zerlegt ? ` = ${teileText(produktTeile(a, zerlegt))}` : `. Die Klammer wird nie 0.`, `. Nullstellen: ${listeText(sortiert(soll))}`];
    }
  };
}, DREI_STUFEN);

/* Übung 3: Schneiden oder berühren?
   Stufe 1: am Term für jede Nullstelle entscheiden. Stufe 2: zum Graphen den passenden Term wählen. */
const ART = [{ wert: 1, text: "schneidet" }, { wert: 2, text: "berührt" }];
function vielfachFaktoren() {
  for (;;) {
    const nullstellen = mischen([-3, -2, -1, 0, 1, 2, 3]).slice(0, zufall(2, 3)).sort((p, q) => p - q);
    const faktoren = nullstellen.map((n) => faktor(-n, 1, wahl([1, 2])));
    const grad = faktoren.reduce((s, f) => s + f.k, 0);
    if (faktoren.some((f) => f.k === 2) && faktoren.some((f) => f.k === 1) && grad <= 5) return faktoren;
  }
}
uebung("vielfachheit", (stufe) => {
  let faktoren = vielfachFaktoren();
  if (stufe === 1) {
    const a = rat(wahl([1, 2, -1, -2]));
    const teile = produktTeile(a, faktoren);
    const zeilen = faktoren.map(() => wahlKnoepfe(ART));
    return {
      schluessel: teileText(teile),
      nurErsterVersuch: true,
      inhalt: [absatz("Schneidet der Graph die x-Achse an der Nullstelle oder berührt er sie nur? Für die nächste Stufe zählt nur der erste Versuch."),
        el("p", { class: "term-gross" }, teileBild(teile)),
        el("div", { class: "zeilen" }, ...faktoren.map((f, i) => el("div", { class: "vergleichszeile" }, `Bei x = ${dez(f.null)}:`, zeilen[i].element)))],
      pruefe() {
        if (zeilen.some((z) => z.wert() === null)) return { art: "offen", text: "Entscheide für jede Nullstelle." };
        const i = faktoren.findIndex((f, j) => zeilen[j].wert() !== f.k);
        if (i < 0) return { art: "richtig", text: "Richtig!" };
        return { art: "falsch", text: `Prüfe x = ${dez(faktoren[i].null)}: Kommt der passende Faktor einfach oder als Quadrat vor?` };
      },
      loese() {
        zeilen.forEach((z, i) => z.setzen(faktoren[i].k));
        return faktoren.map((f, i) => `${i ? ", " : ""}x = ${dez(f.null)}: ${f.k === 2 ? "doppelt, berührt" : "einfach, schneidet"}`);
      }
    };
  }
  // Stufe 2: Graph und drei Terme
  let a, p;
  for (let versuch = 0; ; versuch++) {
    if (versuch % 40 === 39) faktoren = vielfachFaktoren();
    a = rat(wahl([1, -1, 2, -2]), wahl([2, 4, 8]));
    p = produktPoly(a, faktoren);
    // Die Bögen zwischen den Nullstellen sollen gut sichtbar, aber nicht zu hoch sein
    const zwischen = faktoren.slice(1).map((f, i) => Math.max(...[0.25, 0.5, 0.75].map((t) => Math.abs(polyWert(p, ratWert(faktoren[i].null) + t * (ratWert(f.null) - ratWert(faktoren[i].null)))))));
    if (zwischen.every((h) => h >= 0.6 && h <= 4.5)) break;
  }
  const getauscht = faktoren.map((f) => ({ ...f, k: 3 - f.k }));
  // Ablenkung: eine Nullstelle mit falschem Vorzeichen (oder verschoben, falls es die Zahl schon gibt)
  const i0 = zufall(0, faktoren.length - 1), alt = ratWert(faktoren[i0].null);
  const neu = [-alt, alt + 1, alt - 1, alt + 2].find((n) => n !== alt && Math.abs(n) <= 4 && !faktoren.some((f) => ratWert(f.null) === n));
  const falsch2 = faktoren.map((f, i) => (i === i0 ? faktor(-neu, 1, f.k) : f));
  const kandidaten = mischen([{ f: faktoren, richtig: true }, { f: getauscht }, { f: falsch2 }]);
  const k = koordinatensystem(5, "Graph einer ganzrationalen Funktion");
  k.kurve((x) => polyWert(p, x), "g1");
  const knoepfe = wahlKnoepfe(kandidaten.map((c, i) => ({ wert: i, text: teileBild(produktTeile(a, c.f)), name: teileText(produktTeile(a, c.f)) })));
  knoepfe.element.classList.add("terme");
  const richtig = kandidaten.findIndex((c) => c.richtig);
  return {
    schluessel: teileText(produktTeile(a, faktoren)),
    nurErsterVersuch: true,
    inhalt: [absatz("Welcher Term gehört zum Graphen? Achte darauf, wo der Graph die x-Achse schneidet und wo er sie nur berührt. Für die nächste Stufe zählt nur der erste Versuch."), k.bild, knoepfe.element],
    pruefe() {
      const w = knoepfe.wert();
      if (w === null) return { art: "offen", text: "Wähle einen Term." };
      if (w === richtig) return { art: "richtig", text: "Richtig!" };
      if (kandidaten[w].f === getauscht) return { art: "falsch", text: "Die Nullstellen passen. Prüfe, wo der Graph die x-Achse berührt: Dort muss der Faktor quadratisch sein." };
      return { art: "falsch", text: "Lies die Nullstellen am Graphen ab und vergleiche sie mit den Klammern. Achte auf das Vorzeichen." };
    },
    loese() {
      knoepfe.setzen(richtig);
      return [teileBild(produktTeile(a, faktoren)), ": ", faktoren.map((f) => `x = ${dez(f.null)} ${f.k === 2 ? "berührt" : "schneidet"}`).join(", ")];
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Funktionsterm aufstellen.
   Stufe 1: Grad und einfache Nullstellen, a beliebig. Stufe 2: mit doppelter Nullstelle. Stufe 3: aus dem Graphen mit f(0). */
uebung("aufstellen", (stufe) => {
  let faktoren, a, p;
  for (;;) {
    const nullstellen = mischen([-4, -3, -2, -1, 1, 2, 3, 4, ...(stufe === 3 ? [] : [0])]).slice(0, stufe === 1 ? 3 : 2).sort((x, y) => x - y);
    faktoren = nullstellen.map((n) => faktor(-n, 1));
    if (stufe > 1) wahl(faktoren).k = 2;
    a = stufe === 3 ? rat(wahl([1, -1, 1, -1, 2, -2]), wahl([1, 2, 4])) : rat(1);
    p = produktPoly(a, faktoren);
    if (stufe < 3) break;
    const f0 = polyWert(p, 0);
    const bogen = faktoren.slice(1).every((f, i) => { const h = Math.abs(polyWert(p, (ratWert(f.null) + ratWert(faktoren[i].null)) / 2)); return h >= 0.6 && h <= 4.5; });
    if (Number.isInteger(f0) && Math.abs(f0) <= 4 && f0 !== 0 && bogen && [-5, 5].some((x) => Math.abs(polyWert(p, x)) > 3)) break;
  }
  const grad = faktoren.reduce((s, f) => s + f.k, 0);
  const feld = textFeld("Term", "term-feld");
  const beschreibung = faktoren.map((f) => `${dez(f.null)}${f.k === 2 ? " (doppelt, der Graph berührt die x-Achse)" : ""}`).join(", ");
  let inhalt;
  if (stufe < 3) inhalt = [absatz(`Gib eine ganzrationale Funktion vom Grad ${grad} an, die genau diese Nullstellen hat: ${beschreibung}.`)];
  else {
    const k = koordinatensystem(5, "Graph einer ganzrationalen Funktion");
    k.kurve((x) => polyWert(p, x), "g1");
    faktoren.forEach((f) => k.punkt(ratWert(f.null), 0));
    k.punkt(0, polyWert(p, 0));
    inhalt = [absatz(`Der Graph gehört zu einer Funktion vom Grad ${grad}. Alle Nullstellen und der Schnittpunkt mit der y-Achse sind markiert. Bestimme den Funktionsterm.`), k.bild];
  }
  return {
    schluessel: teileText(produktTeile(a, faktoren)) + stufe,
    inhalt: [...inhalt, el("div", { class: "term-eingabe" }, "f(x) =", feld)],
    pruefe() {
      if (!feld.value.trim()) return { art: "offen", text: "Gib einen Term ein." };
      const e = polyLesen(feld.value);
      if (!e) return { art: "offen", text: "Diesen Term kann ich nicht lesen. Schreibe zum Beispiel 2x(x-1)(x+3)^2." };
      if (polyGrad(e) !== grad) return { art: "falsch", text: `Dein Term hat den Grad ${polyGrad(e) < 0 ? 0 : polyGrad(e)}, gesucht ist Grad ${grad}. Zähle die Linearfaktoren, ein Quadrat zählt doppelt.` };
      const passt = polyGleich(e, produktPoly(polyLeit(e), faktoren));
      if (!passt) {
        const falsch = faktoren.find((f) => polyRat(e, f.null).z !== 0);
        if (falsch) return { art: "falsch", text: `Setze x = ${dez(falsch.null)} ein: Das Ergebnis ist nicht 0. Welcher Linearfaktor gehört zu dieser Nullstelle?` };
        return { art: "falsch", text: "Die Nullstellen stimmen, aber nicht ihre Vielfachheit. Wo der Graph berührt, braucht der Faktor ein Quadrat." };
      }
      if (stufe === 3 && !polyGleich(e, p)) return { art: "falsch", text: `Die Nullstellen stimmen. Bestimme noch a: Setze x = 0 ein, es muss f(0) = ${dez(polyRat(p, rat(0)))} herauskommen.` };
      return { art: "richtig", text: ["Richtig! ", stufe < 3 && !ratGleich(polyLeit(e), rat(1)) ? "Jeder Faktor a ≠ 0 vor den Klammern passt hier. " : "", teileBild(produktTeile(a, faktoren))] };
    },
    loese() {
      feld.value = teileEingabe(produktTeile(a, faktoren));
      return stufe < 3 ? ["Zum Beispiel ", teileBild(produktTeile(a, faktoren)), ". Jede Zahl a ≠ 0 davor passt auch."]
        : [`Ansatz mit a: f(0) = ${dez(polyRat(p, rat(0)))} ergibt a = ${dez(a)}. `, teileBild(produktTeile(a, faktoren))];
    }
  };
}, DREI_STUFEN);

/* Übung 5: Graph und Term zuordnen.
   Jeder falsche Term unterscheidet sich vom richtigen in Nullstellen, Vielfachheit oder Randverhalten,
   also in etwas, das man am Graphen sieht. Symmetrische Graphen kommen auch vor.
   Stufe 1: drei Terme. Stufe 2: vier oder fünf Terme mit feineren Unterschieden. */
// Kennung eines Terms: Nullstellen mit Vielfachheit und Vorzeichen von a
const kennungVon = (t) => t.faktoren.map((f) => `${dez(f.null)}:${f.k}`).sort().join() + (t.a.z > 0 ? "+" : "-");
const mitFaktoren = (nullstellen) => nullstellen.slice().sort((p, q) => p.x - q.x).map((n) => faktor(-n.x, 1, n.k));
function zuordnenGraph() {
  for (;;) {
    let nullstellen;
    if (Math.random() < 0.4) {
      // symmetrisch: ±c mit gleicher Vielfachheit, eventuell 0 dazu
      const c = zufall(1, 3), k = wahl([1, 1, 2]);
      nullstellen = [{ x: -c, k }, { x: c, k }];
      if (Math.random() < 0.6) nullstellen.push({ x: 0, k: wahl([1, 2]) });
    } else {
      nullstellen = mischen([-3, -2, -1, 0, 1, 2, 3]).slice(0, zufall(2, 3)).map((x) => ({ x, k: wahl([1, 1, 2]) }));
    }
    const grad = nullstellen.reduce((s, n) => s + n.k, 0);
    if (grad < 3 || grad > 5) continue;
    const faktoren = mitFaktoren(nullstellen);
    const a = rat(wahl([1, -1]), wahl([1, 2, 4, 8]));
    const p = produktPoly(a, faktoren);
    // Bögen gut sichtbar, Randverhalten im Bild zu erkennen
    const bogen = faktoren.slice(1).every((f, i) => {
      const h = Math.max(...[0.25, 0.5, 0.75].map((t) => Math.abs(polyWert(p, ratWert(faktoren[i].null) + t * (ratWert(f.null) - ratWert(faktoren[i].null))))));
      return h >= 0.6 && h <= 4.5;
    });
    const rand = [-5, 5].every((x) => Math.abs(polyWert(p, x)) >= 3);
    if (bogen && rand) return { nullstellen, faktoren, a, p };
  }
}
function ablenkungen(t, anzahl, fein) {
  const arten = [];
  const ns = t.nullstellen;
  // Randverhalten umgedreht (Graph an der x-Achse gespiegelt)
  arten.push(() => ({ nullstellen: ns, a: ratMinus(t.a) }));
  // eine Nullstelle an anderer Stelle (zerstört auch eine Symmetrie)
  arten.push(() => {
    const i = zufall(0, ns.length - 1);
    const frei = [-3, -2, -1, 0, 1, 2, 3, 4, -4].filter((x) => !ns.some((n) => n.x === x));
    const neu = ns[i].x !== 0 && !ns.some((n) => n.x === -ns[i].x) ? -ns[i].x : wahl(frei);
    return { nullstellen: ns.map((n, j) => (j === i ? { x: neu, k: n.k } : n)), a: t.a };
  });
  if (fein) {
    // Vielfachheit einer Nullstelle geändert: schneiden statt berühren oder umgekehrt
    arten.push(() => { const i = zufall(0, ns.length - 1); return { nullstellen: ns.map((n, j) => (j === i ? { x: n.x, k: 3 - n.k } : n)), a: t.a }; });
    // eine Nullstelle zusätzlich oder weniger
    arten.push(() => {
      const frei = [-3, -2, -1, 0, 1, 2, 3].filter((x) => !ns.some((n) => n.x === x));
      if (ns.length > 2 && Math.random() < 0.5) { const i = zufall(0, ns.length - 1); return { nullstellen: ns.filter((n, j) => j !== i), a: t.a }; }
      return { nullstellen: [...ns, { x: wahl(frei), k: 1 }], a: t.a };
    });
    // Vorzeichen in den Klammern vertauscht (alle Nullstellen gespiegelt)
    arten.push(() => ({ nullstellen: ns.map((n) => ({ x: -n.x, k: n.k })), a: t.a }));
  }
  const schon = new Set([kennungVon(t)]), liste = [];
  for (let versuch = 0; liste.length < anzahl && versuch < 200; versuch++) {
    const d = wahl(arten)();
    const kandidat = { ...d, faktoren: mitFaktoren(d.nullstellen) };
    const grad = d.nullstellen.reduce((s, n) => s + n.k, 0);
    if (grad < 2 || grad > 6 || schon.has(kennungVon(kandidat))) continue;
    schon.add(kennungVon(kandidat));
    liste.push(kandidat);
  }
  return liste;
}
uebung("zuordnen", (stufe) => {
  let t, falsche;
  do {
    t = zuordnenGraph();
    falsche = ablenkungen(t, stufe === 1 ? 2 : zufall(3, 4), stufe === 2);
  } while (falsche.length < (stufe === 1 ? 2 : 3));
  const terme = mischen([t, ...falsche]);
  const k = koordinatensystem(5, "Graph einer ganzrationalen Funktion");
  k.kurve((x) => polyWert(t.p, x), "g1");
  const text = (u) => teileText(produktTeile(u.a, u.faktoren));
  const knoepfe = wahlKnoepfe(terme.map((u, i) => ({ wert: i, text: teileBild(produktTeile(u.a, u.faktoren)), name: text(u) })));
  knoepfe.element.classList.add("terme");
  const richtig = terme.indexOf(t);
  const nullText = (u) => u.nullstellen.map((n) => n.x).sort((p, q) => p - q).join();
  return {
    schluessel: text(t),
    nurErsterVersuch: true,
    inhalt: [absatz("Welcher Term gehört zum Graphen? Achte auf die Nullstellen, auf Schneiden und Berühren, auf das Randverhalten und auf Symmetrie. Für die nächste Stufe zählt nur der erste Versuch."), k.bild, knoepfe.element],
    pruefe() {
      const w = knoepfe.wert();
      if (w === null) return { art: "offen", text: "Wähle einen Term." };
      if (w === richtig) return { art: "richtig", text: "Richtig!" };
      const u = terme[w];
      if (nullText(u) !== nullText(t)) return { art: "falsch", text: "Die Nullstellen passen nicht. Lies ab, wo der Graph die x-Achse trifft, und vergleiche mit den Klammern. Achte auf das Vorzeichen." };
      if (kennungVon({ ...u, a: t.a }) !== kennungVon(t)) return { art: "falsch", text: "Die Nullstellen stimmen. Prüfe, wo der Graph die x-Achse nur berührt: Dort gehört ein Quadrat an die Klammer." };
      return { art: "falsch", text: "Nullstellen und Vielfachheiten stimmen. Prüfe das Randverhalten: Woher kommt der Graph links, wohin geht er rechts? Das hängt vom Vorzeichen vor den Klammern ab." };
    },
    loese() {
      knoepfe.setzen(richtig);
      const m = Math.sign(ratWert(t.a));
      const grad = t.nullstellen.reduce((s, n) => s + n.k, 0);
      return [teileBild(produktTeile(t.a, t.faktoren)), `: ${t.faktoren.map((f) => `x = ${dez(f.null)} ${f.k === 2 ? "berührt" : "schneidet"}`).join(", ")}; Grad ${grad}, von links ${(grad % 2 ? -m : m) > 0 ? "oben" : "unten"} nach rechts ${m > 0 ? "oben" : "unten"}.`];
    }
  };
}, ZWEI_STUFEN);
