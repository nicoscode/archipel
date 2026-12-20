// Archipel – zwölf weitere Themen (drei pro Insel): Generatoren, Merkkarten, Fragmente. Lädt nach data.js.
{
const R = window.ARCH;
const { rnd, pick, shuffle, fmt } = R.util;
const num = (prompt, answer, explain, extra) => Object.assign({ kind: 'num', prompt, answer: String(answer), explain }, extra || {});
const mc = (prompt, options, answer, explain, extra) => Object.assign({ kind: 'mc', prompt, options, answer, explain }, extra || {});
// Antwort plus bis zu n verschiedene Ablenker, gemischt
const opts = (answer, wrong, n = 3) => shuffle([answer, ...shuffle([...new Set(wrong.map(String))].filter(x => x !== String(answer))).slice(0, n)]);
// Wissensfragen [Frage, Antwort, Optionen, Stufe, Erklärung]
const quiz = (list, d, hint) => { const it = pick(list.filter(x => x[3] <= d && (d < 3 || x[3] >= 2))); return mc(it[0], shuffle(it[2]), it[1], it[4], { say: it[0], hint: it[5] || hint }); };
const G = {};

// ================= Mathematik =================
const fr = (a, b) => `${a}/${b}`;
const ggt = (a, b) => b ? ggt(b, a % b) : a;
const bar = (n, k) => `<svg class="fbar" viewBox="0 0 ${n * 30} 34" role="img" aria-label="${n} gleiche Teile, ${k} davon gefärbt">${Array.from({ length: n }, (_, i) => `<rect x="${i * 30 + 1}" y="1" width="28" height="32" rx="4" fill="${i < k ? '#4aa8ec' : '#fff'}" stroke="#173239" stroke-width="2"/>`).join('')}</svg>`;
G.brueche = d => {
  const t = rnd(0, d === 3 ? 3 : 2);
  if (d === 1) {
    if (t === 0) { const n = pick([3, 4, 5, 6, 8, 10]), k = rnd(1, n - 1); return mc('Welcher Anteil ist gefärbt?', opts(fr(k, n), [fr(n, k), fr(k, n - k), fr(n - k, n), fr(k + 1, n)]), fr(k, n), `Das Ganze hat ${n} gleiche Teile, ${k} davon sind gefärbt: ${fr(k, n)}.`, { ctx: bar(n, k), ctxHtml: true, hint: 'Unten steht, in wie viele Teile das Ganze geteilt ist. Oben steht, wie viele davon gefärbt sind.' }); }
    if (t === 1) { const n = pick([2, 3, 4, 5, 6, 8, 10, 12]), nm = { 2: 'Halbe', 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 8: 'Achtel', 10: 'Zehntel', 12: 'Zwölftel' }[n]; return num(`Wie viele ${nm} sind ein Ganzes?`, n, `Ein Ganzes besteht aus ${n} ${nm}n: ${fr(n, n)} = 1.`, { hint: 'Der Nenner sagt, in wie viele gleiche Teile das Ganze geteilt ist.' }); }
    const n = pick([2, 3, 4, 5, 10]), k = rnd(2, 10), a = n * k, nm = { 2: 'die Hälfte', 3: 'ein Drittel', 4: 'ein Viertel', 5: 'ein Fünftel', 10: 'ein Zehntel' }[n];
    return num(`Wie viel ist ${nm} von ${a}?`, k, `${nm[0].toUpperCase() + nm.slice(1)} von ${a} heißt: ${a} : ${n} = ${k}.`, { hint: `Teile ${a} in ${n} gleiche Teile.` });
  }
  if (d === 2) {
    if (t === 0) { const n = pick([3, 4, 5, 6, 8, 10]), z = rnd(2, n - 1), k = rnd(2, 9), a = n * k; return num(`Wie viel sind ${fr(z, n)} von ${a}?`, z * k, `Erst durch den Nenner: ${a} : ${n} = ${k}. Dann mal den Zähler: ${k} · ${z} = ${z * k}.`, { hint: `Erst ${a} durch ${n} teilen, dann mal ${z}.` }); }
    if (t === 1) {
      if (rnd(0, 1)) { const n = pick([5, 6, 7, 8, 9, 10, 12]); let a = rnd(1, n - 1), b = rnd(1, n - 1); if (a === b) b = a === 1 ? 2 : a - 1; const g = Math.max(a, b); return mc('Welcher Bruch ist größer?', shuffle([fr(a, n), fr(b, n)]), fr(g, n), `Gleicher Nenner, also gleich große Teile. Mehr Teile sind mehr: ${fr(g, n)}.`, { hint: 'Beide Brüche haben gleich große Teile. Wer hat mehr davon?' }); }
      const z = rnd(1, 3); let a = rnd(z + 1, 10), b = rnd(z + 1, 12); if (a === b) b = a + 1; const g = Math.min(a, b);
      return mc('Welcher Bruch ist größer?', shuffle([fr(z, a), fr(z, b)]), fr(z, g), `Gleicher Zähler: Je weniger Teile das Ganze hat, desto größer ist jedes Teil. ${fr(z, g)} ist größer.`, { hint: 'Stell dir eine Pizza vor: Ist ein Stück größer, wenn du sie in wenige oder in viele Stücke teilst?' });
    }
    const n = pick([5, 6, 7, 8, 9, 10, 12]), a = rnd(1, n - 2), b = rnd(1, n - 1 - a);
    return mc(`${fr(a, n)} + ${fr(b, n)} = ?`, opts(fr(a + b, n), [fr(a + b, n + n), fr(a + b + 1, n), fr(Math.abs(a - b) || n - 1, n), fr(a * b, n)]), fr(a + b, n), `Bei gleichem Nenner addiert man nur die Zähler: ${a} + ${b} = ${a + b}. Der Nenner bleibt ${n}.`, { hint: 'Der Nenner bleibt gleich. Nur die Zähler werden addiert.' });
  }
  if (t === 0) { const [z, n] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6]]), f = rnd(2, 5); return num(`Erweitere: ${fr(z, n)} = ?/${n * f}`, z * f, `Der Nenner wurde mit ${f} malgenommen, also auch der Zähler: ${z} · ${f} = ${z * f}.`, { hint: `Womit wurde ${n} malgenommen, um ${n * f} zu bekommen? Nimm den Zähler mit derselben Zahl mal.` }); }
  if (t === 1) {
    const [z, n] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8]]), f = rnd(2, 4), Z = z * f, N = n * f;
    return mc(`Kürze so weit wie möglich: ${fr(Z, N)}`, opts(fr(z, n), [fr(Z / ggt(Z, 2) | 0, N / ggt(Z, 2) | 0), fr(z + 1, n), fr(z, n + 1), fr(n, z), fr(Z - 1, N - 1)].filter(x => x !== fr(Z, N))), fr(z, n), `Teile Zähler und Nenner durch ${f}: ${Z} : ${f} = ${z}, ${N} : ${f} = ${n}. Weiter kürzen geht nicht.`, { hint: 'Such die größte Zahl, durch die sich Zähler und Nenner beide teilen lassen.' });
  }
  if (t === 2) {
    const n = pick([4, 5, 8, 10]), z = rnd(1, n - 1), k = rnd(2, 8), a = n * k, sentence = pick([`Von ${a} Kindern kommen ${fr(z, n)} mit dem Rad.`, `Von ${a} Schafen sind ${fr(z, n)} schwarz.`, `Von ${a} Büchern im Regal sind ${fr(z, n)} Krimis.`, `Von ${a} Äpfeln im Korb sind ${fr(z, n)} rot.`]);
    return num(`${sentence} Wie viele sind das?`, z * k, `${a} : ${n} = ${k}, dann ${k} · ${z} = ${z * k}.`, { hint: `${fr(1, n)} von ${a} ist ${a} : ${n}. Und ${fr(z, n)} ist ${z}-mal so viel.` });
  }
  const n = pick([3, 4, 5, 6, 8, 10]), z = rnd(1, n - 1);
  return mc(`1 − ${fr(z, n)} = ?`, opts(fr(n - z, n), [fr(z, n), fr(n - z - 1 || n - 1, n), fr(1, n), fr(n - z, n - 1)]), fr(n - z, n), `Ein Ganzes sind ${fr(n, n)}. ${n} − ${z} = ${n - z}, also ${fr(n - z, n)}.`, { hint: `Schreib die 1 als ${fr(n, n)}.` });
};

const KOERPER3 = [['ein Würfel', 8, 12, 6, 1], ['ein Quader', 8, 12, 6, 1], ['eine quadratische Pyramide', 5, 8, 5, 2], ['ein dreiseitiges Prisma', 6, 9, 5, 3]];
const FORMEN = [
  ['Welche Form hat vier gleich lange Seiten und vier rechte Winkel?', 'Quadrat', ['Quadrat', 'Rechteck', 'Raute', 'Trapez'], 1, 'Ein Quadrat hat vier gleich lange Seiten und vier rechte Winkel.'],
  ['Welche Form hat vier rechte Winkel, aber nur je zwei gleich lange Seiten?', 'Rechteck', ['Quadrat', 'Rechteck', 'Raute', 'Dreieck'], 1, 'Beim Rechteck sind gegenüberliegende Seiten gleich lang, alle Winkel sind rechte Winkel.'],
  ['Welche Form hat keine Ecken?', 'Kreis', ['Kreis', 'Dreieck', 'Quadrat', 'Sechseck'], 1, 'Der Kreis hat keine Ecken und keine geraden Seiten.'],
  ['Wie viele Ecken hat ein Sechseck?', '6', ['4', '5', '6', '8'], 1, 'Sechseck: sechs Ecken und sechs Seiten.'],
  ['Welcher Körper kann rollen und hat zwei Kreise als Flächen?', 'Zylinder', ['Zylinder', 'Kugel', 'Kegel', 'Würfel'], 2, 'Der Zylinder hat oben und unten je einen Kreis und dazwischen eine gewölbte Fläche.'],
  ['Welcher Körper hat nur eine Fläche und keine Ecke?', 'Kugel', ['Kugel', 'Zylinder', 'Kegel', 'Würfel'], 2, 'Die Kugel besteht aus einer einzigen gewölbten Fläche.'],
  ['Welcher Körper hat eine Spitze und einen Kreis als Grundfläche?', 'Kegel', ['Kegel', 'Pyramide', 'Zylinder', 'Kugel'], 2, 'Der Kegel hat einen Kreis als Grundfläche und eine Spitze.'],
  ['Wie viele Symmetrieachsen hat ein Quadrat?', '4', ['1', '2', '4', '8'], 3, 'Zwei Achsen durch die Seitenmitten und zwei durch die Ecken: 4.'],
  ['Wie viele Symmetrieachsen hat ein Rechteck, das kein Quadrat ist?', '2', ['0', '1', '2', '4'], 3, 'Nur die beiden Achsen durch die Seitenmitten. Durch die Ecken passt es nicht.'],
  ['Welcher Buchstabe hat eine senkrechte Symmetrieachse?', 'A', ['A', 'F', 'R', 'G'], 2, 'Das A sieht links und rechts gleich aus.'],
  ['Wie nennt man zwei Geraden, die sich nie schneiden?', 'parallel', ['parallel', 'senkrecht', 'schief', 'gekreuzt'], 2, 'Parallele Geraden haben überall den gleichen Abstand.'],
  ['Wie nennt man zwei Geraden, die sich im rechten Winkel schneiden?', 'senkrecht zueinander', ['senkrecht zueinander', 'parallel', 'gleich lang', 'gespiegelt'], 2, 'Schneiden sich zwei Geraden im rechten Winkel, stehen sie senkrecht zueinander.']
];
const WINKEL = a => a < 90 ? 'spitzer Winkel' : a === 90 ? 'rechter Winkel' : a < 180 ? 'stumpfer Winkel' : 'gestreckter Winkel';
G.geometrie = d => {
  const t = rnd(0, 3);
  if (t === 0 && d < 3) { const [n, e, k, f] = pick(KOERPER3.filter(x => x[4] <= d + 1)), [w, v] = pick([['Ecken', e], ['Kanten', k], ['Flächen', f]]); return num(`Wie viele ${w} hat ${n}?`, v, `${n[0].toUpperCase() + n.slice(1)} hat ${e} Ecken, ${k} Kanten und ${f} Flächen.`, { hint: 'Stell dir den Körper vor und zähle Seite für Seite: oben, unten, rundherum.' }); }
  if (t === 1) {
    if (d === 1) { const a = rnd(2, 12), b = rnd(2, 12); return num(`Ein Rechteck ist ${a} cm lang und ${b} cm breit. Wie lang ist sein Umfang in cm?`, 2 * (a + b), `Umfang = alle Seiten zusammen: ${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} cm.`, { hint: 'Der Umfang ist der Weg einmal ganz außen herum: alle vier Seiten zusammen.' }); }
    if (d === 2) { const a = rnd(3, 12), b = rnd(2, 9); return num(`Ein Rechteck ist ${a} cm lang und ${b} cm breit. Wie groß ist seine Fläche in cm²?`, a * b, `Fläche = Länge mal Breite: ${a} · ${b} = ${a * b} cm².`, { hint: 'Wie viele Kästchen von 1 cm² passen hinein? Länge mal Breite.' }); }
    const a = rnd(4, 9), b = rnd(3, 8), c = rnd(2, a - 1), e = rnd(1, 4);
    return num(`Ein Beet besteht aus zwei Rechtecken: ${a} m × ${b} m und ${c} m × ${e} m. Wie groß ist es insgesamt in m²?`, a * b + c * e, `${a} · ${b} = ${a * b} m² und ${c} · ${e} = ${c * e} m². Zusammen ${a * b + c * e} m².`, { hint: 'Rechne die Fläche jedes Rechtecks einzeln und zähle dann zusammen.' });
  }
  if (t === 2) {
    if (d === 1) { const s = rnd(2, 15); return num(`Ein Quadrat hat eine Seitenlänge von ${s} cm. Wie lang ist sein Umfang in cm?`, 4 * s, `Vier gleich lange Seiten: 4 · ${s} = ${4 * s} cm.`, { hint: 'Ein Quadrat hat vier gleich lange Seiten.' }); }
    if (d === 2) { const a = pick([15, 30, 45, 60, 80, 90, 90, 100, 120, 135, 150, 170, 180]); return mc(`Ein Winkel ist ${a}° groß. Was für ein Winkel ist das?`, ['spitzer Winkel', 'rechter Winkel', 'stumpfer Winkel', 'gestreckter Winkel'], WINKEL(a), `Kleiner als 90° ist spitz, genau 90° ist recht, zwischen 90° und 180° stumpf, genau 180° gestreckt. ${a}° ist ein ${WINKEL(a)}.`, { hint: 'Vergleiche mit der Ecke eines Blatts Papier: Das sind genau 90°.' }); }
    if (rnd(0, 1)) { const a = rnd(3, 12), b = rnd(3, 12); return num(`Ein Rechteck hat eine Fläche von ${a * b} cm². Eine Seite ist ${a} cm lang. Wie lang ist die andere Seite in cm?`, b, `Fläche = Länge · Breite, also ${a * b} : ${a} = ${b} cm.`, { hint: `Welche Zahl mal ${a} ergibt ${a * b}?` }); }
    const a = rnd(5, 15), b = rnd(2, a - 1); return num(`Ein Rechteck hat einen Umfang von ${2 * (a + b)} cm. Eine Seite ist ${a} cm lang. Wie lang ist die andere Seite in cm?`, b, `Eine Länge und eine Breite sind der halbe Umfang: ${a + b} cm. ${a + b} − ${a} = ${b} cm.`, { hint: 'Teile den Umfang durch 2. Das ist eine lange plus eine kurze Seite.' });
  }
  if (d === 3 && t === 0) { const [big, small, f] = pick([['m²', 'dm²', 100], ['dm²', 'cm²', 100], ['cm²', 'mm²', 100]]), a = rnd(2, 9); return num(`${a} ${big} = ? ${small}`, a * f, `Bei Flächen ist der Schritt 100: 1 ${big} = 100 ${small}. Also ${a * 100} ${small}.`, { hint: 'Ein Quadrat mit 1 dm Seite hat 10 · 10 = 100 Kästchen von 1 cm². Bei Flächen ist der Schritt immer 100.' }); }
  return quiz(FORMEN, d, 'Stell dir die Form vor oder zeichne sie kurz auf.');
};

const NAMEN = ['Lena', 'Ben', 'Mia', 'Elias', 'Sofia', 'Noah', 'Emma', 'Paul', 'Lina', 'Jonas', 'Ida', 'Malik', 'Aylin', 'Theo', 'Nele', 'Finn'];
const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const SACH = {
  1: [
    () => { const n = pick(NAMEN), a = rnd(30, 95), b = rnd(8, a - 6); return [`${n} hat ${a} € gespart und kauft ein Spiel für ${b} €. Wie viel Euro hat ${n} danach noch?`, a - b, `${a} − ${b} = ${a - b} €.`, 'Geld geht weg, also minus.']; },
    () => { const p = pick([6, 10, 12]), k = rnd(3, 9); return [`In eine Packung passen ${p} Eier. Wie viele Eier sind in ${k} Packungen?`, p * k, `${k} · ${p} = ${p * k} Eier.`, 'Mehrere gleiche Packungen: mal rechnen.']; },
    () => { const g = rnd(3, 6), k = rnd(4, 8); return [`${g * k} Kinder sollen gleich große Gruppen bilden, je ${g} Kinder in einer Gruppe. Wie viele Gruppen gibt es?`, k, `${g * k} : ${g} = ${k} Gruppen.`, 'Gleichmäßig aufteilen: geteilt rechnen.']; },
    () => { const a = rnd(120, 480), b = rnd(40, 300); return [`Auf einer Insel leben ${a} Möwen. Im Frühjahr kommen ${b} dazu. Wie viele Möwen sind es dann?`, a + b, `${a} + ${b} = ${a + b} Möwen.`, 'Es kommen welche dazu: plus.']; },
    () => { const st = pick([12, 15, 18, 20, 24]), t = rnd(3, 7); return [`Ein Leuchtturm hat ${t} Stockwerke. Bis zum nächsten Stockwerk sind es jeweils ${st} Stufen. Wie viele Stufen sind es bis ganz oben?`, t * st, `${t} · ${st} = ${t * st} Stufen.`, 'Jedes Stockwerk hat gleich viele Stufen: mal rechnen.']; }
  ],
  2: [
    () => { const n = pick(NAMEN), a = rnd(3, 9), pa = rnd(2, 6), b = rnd(2, 5), pb = rnd(3, 9), g = a * pa + b * pb < 50 ? 50 : 100; return [`${n} kauft ${a} Hefte zu je ${pa} € und ${b} Stifte zu je ${pb} €. ${n} bezahlt mit einem ${g}-€-Schein. Wie viel Euro bekommt ${n} zurück?`, g - a * pa - b * pb, `Hefte: ${a} · ${pa} = ${a * pa} €. Stifte: ${b} · ${pb} = ${b * pb} €. Zusammen ${a * pa + b * pb} €. Rückgeld: ${g} − ${a * pa + b * pb} = ${g - a * pa - b * pb} €.`, 'Rechne erst, was alles zusammen kostet. Dann zieh es vom Schein ab.']; },
    () => { const a = rnd(18, 40), e = rnd(3, 12), x = rnd(4, 15); return [`In einem Bus sitzen ${a} Fahrgäste. An der Haltestelle steigen ${x} aus und ${e} ein. Wie viele Fahrgäste sitzen jetzt im Bus?`, a - x + e, `${a} − ${x} = ${a - x}, dann + ${e} = ${a - x + e}.`, 'Erst die Aussteigenden abziehen, dann die Einsteigenden dazuzählen.']; },
    () => { const s = rnd(8, 16) * 60 + pick([0, 15, 30, 45]), dauer = rnd(4, 10) * 10 + pick([0, 5]); return [`Ein Film beginnt um ${hm(s)} Uhr und endet um ${hm(s + dauer)} Uhr. Wie viele Minuten dauert er?`, dauer, `Von ${hm(s)} bis ${hm(s + dauer)} sind es ${dauer} Minuten.`, 'Rechne erst bis zur nächsten vollen Stunde, dann weiter.']; },
    () => { const k = rnd(20, 28), p = rnd(6, 15), bus = rnd(80, 200); return [`${k} Kinder fahren ins Museum. Der Eintritt kostet ${p} € pro Kind, der Bus kostet zusammen ${bus} €. Wie viel kostet der Ausflug insgesamt?`, k * p + bus, `Eintritt: ${k} · ${p} = ${k * p} €. Dazu der Bus: ${k * p} + ${bus} = ${k * p + bus} €.`, 'Erst den Eintritt für alle Kinder, dann den Bus dazu.']; },
    () => { const w = rnd(3, 6), t = rnd(15, 45); return [`Ada liest jeden Tag ${t} Seiten. Wie viele Seiten liest sie in ${w} Wochen?`, w * 7 * t, `${w} Wochen = ${w * 7} Tage. ${w * 7} · ${t} = ${w * 7 * t} Seiten.`, 'Wie viele Tage hat eine Woche?']; }
  ],
  3: [
    () => { const k = rnd(17, 39), p = pick([4, 5, 6]), r = Math.ceil(k / p); if (k % p === 0) return [`${k + 1} Kinder fahren mit Autos zum Turnier. In jedes Auto passen ${p} Kinder. Wie viele Autos braucht man mindestens?`, Math.ceil((k + 1) / p), `${k + 1} : ${p} = ${Math.floor((k + 1) / p)} Rest ${(k + 1) % p}. Für die übrigen Kinder braucht man noch ein Auto: ${Math.ceil((k + 1) / p)}.`, 'Bleibt ein Rest, braucht auch er noch ein Auto.']; return [`${k} Kinder fahren mit Autos zum Turnier. In jedes Auto passen ${p} Kinder. Wie viele Autos braucht man mindestens?`, r, `${k} : ${p} = ${Math.floor(k / p)} Rest ${k % p}. Für die übrigen Kinder braucht man noch ein Auto: ${r}.`, 'Bleibt ein Rest, braucht auch er noch ein Auto.']; },
    () => { const e = rnd(2, 4), n = 6, ge = e * n - rnd(2, 5); return [`Ein Saft kostet einzeln ${e} €. Ein Sechserpack kostet ${ge} €. Wie viel Euro spart man mit dem Sechserpack?`, e * n - ge, `Sechs einzelne kosten ${n} · ${e} = ${e * n} €. ${e * n} − ${ge} = ${e * n - ge} €.`, 'Rechne aus, was sechs einzelne Säfte kosten.']; },
    () => { const n = pick(NAMEN), alt = rnd(8, 11), st = rnd(2, 9), b = rnd(3, 8), k = rnd(6, 12); return [`${n} ist ${alt} Jahre alt, wohnt im ${st}. Stock und hat ${b * k} Murmeln. ${n} verteilt sie gerecht auf ${b} Beutel. Wie viele Murmeln kommen in einen Beutel?`, k, `Alter und Stockwerk brauchst du nicht. ${b * k} : ${b} = ${k} Murmeln.`, 'Achtung: Nicht jede Zahl in der Geschichte brauchst du.']; },
    () => { const v = pick([12, 14, 16, 18]), h = rnd(2, 4); return [`Eine Radfahrerin schafft ${v} km in einer Stunde. Wie viele Kilometer fährt sie in ${h} Stunden und 30 Minuten?`, v * h + v / 2, `${h} Stunden: ${h} · ${v} = ${v * h} km. Eine halbe Stunde: ${v} : 2 = ${v / 2} km. Zusammen ${v * h + v / 2} km.`, '30 Minuten sind eine halbe Stunde. Dann schafft sie die Hälfte.']; },
    () => { const n = pick(NAMEN), t = rnd(3, 6), a = rnd(15, 40), b = rnd(1, 3) * 10; return [`${n} hat ${t} Fünfer-Packungen Sticker und ${a} einzelne. ${n} verschenkt ${b} Sticker. Wie viele bleiben übrig?`, t * 5 + a - b, `${t} · 5 = ${t * 5}, plus ${a} = ${t * 5 + a}. Minus ${b}: ${t * 5 + a - b}.`, 'Erst alle Sticker zusammenzählen, dann die verschenkten abziehen.']; },
    () => { const s = rnd(7, 9) * 60 + pick([10, 25, 40]), w = rnd(25, 45), p = rnd(6, 8) * 45; return [`Die Schule beginnt um ${hm(s)} Uhr. Es gibt ${p / 45} Stunden zu je 45 Minuten und insgesamt ${w} Minuten Pause. Wie viele Minuten nach Schulbeginn ist Schluss?`, p + w, `${p / 45} · 45 = ${p} Minuten Unterricht, plus ${w} Minuten Pause: ${p + w} Minuten.`, 'Die Uhrzeit brauchst du hier nicht. Zähle Unterricht und Pausen zusammen.']; }
  ]
};
G.sachaufgaben = d => {
  const [text, a, ex, hint] = pick(SACH[d])();
  return num('Lies genau und rechne:', a, ex, { ctx: text, ctxClass: 'long', say: text, hint });
};

// ================= Deutsch =================
// Satzglieder [Satz mit *Teil*, Rolle, Stufe]
const SG = [
  ['*Der Hund* bellt laut.', 'Subjekt', 1], ['*Meine Schwester* liest ein Buch.', 'Subjekt', 1], ['Am Morgen singt *ein Vogel*.', 'Subjekt', 1], ['*Wir* bauen eine Burg.', 'Subjekt', 1], ['*Die alte Brücke* knarrt.', 'Subjekt', 1], ['Gestern regnete *es* den ganzen Tag.', 'Subjekt', 2], ['Im Hafen liegen *drei Schiffe*.', 'Subjekt', 2],
  ['Der Hund *bellt* laut.', 'Prädikat', 1], ['Meine Schwester *liest* ein Buch.', 'Prädikat', 1], ['Die Kinder *spielen* im Hof.', 'Prädikat', 1], ['Ada *zeichnet* eine Karte.', 'Prädikat', 1], ['Der Wind *weht* kräftig.', 'Prädikat', 1], ['Wir *haben* das Spiel *gewonnen*.', 'Prädikat', 2], ['Morgen *wird* es *schneien*.', 'Prädikat', 2],
  ['Lina malt *ein Bild*.', 'Akkusativobjekt', 2], ['Der Koch rührt *die Suppe*.', 'Akkusativobjekt', 2], ['Ich suche *meinen Schlüssel*.', 'Akkusativobjekt', 2], ['Paul trägt *einen Rucksack*.', 'Akkusativobjekt', 2], ['Die Katze fängt *eine Maus*.', 'Akkusativobjekt', 2], ['Wir besuchen *unsere Tante*.', 'Akkusativobjekt', 2],
  ['Ben hilft *seinem Opa*.', 'Dativobjekt', 2], ['Das Fahrrad gehört *meiner Freundin*.', 'Dativobjekt', 2], ['Ich danke *dir*.', 'Dativobjekt', 2], ['Mia schenkt *ihrem Bruder* ein Buch.', 'Dativobjekt', 3], ['Der Lehrer erklärt *den Kindern* die Aufgabe.', 'Dativobjekt', 3], ['Ada zeigt *dem Kind* den Weg.', 'Dativobjekt', 3],
  ['Mia schenkt ihrem Bruder *ein Buch*.', 'Akkusativobjekt', 3], ['Der Lehrer erklärt den Kindern *die Aufgabe*.', 'Akkusativobjekt', 3],
  ['Wir treffen uns *im Park*.', 'Ortsangabe', 3], ['Die Katze schläft *auf dem Sofa*.', 'Ortsangabe', 3], ['*Im Archiv* stehen alte Bücher.', 'Ortsangabe', 3], ['Das Schiff ankert *vor der Insel*.', 'Ortsangabe', 3],
  ['*Am Montag* schreiben wir einen Test.', 'Zeitangabe', 3], ['Der Zug fährt *um acht Uhr* ab.', 'Zeitangabe', 3], ['*Im Winter* frieren die Seen zu.', 'Zeitangabe', 3], ['Wir spielen *nach der Schule* Fußball.', 'Zeitangabe', 3],
['*Die Sonne* scheint hell.', 'Subjekt', 1], ['*Mein Opa* repariert das Dach.', 'Subjekt', 1], ['*Das Kind* lacht.', 'Subjekt', 1], ['*Die Möwen* kreischen laut.', 'Subjekt', 1], ['*Ihr* spielt Karten.', 'Subjekt', 1], ['*Der Wind* heult.', 'Subjekt', 1], ['*Unsere Katze* jagt eine Fliege.', 'Subjekt', 1], ['*Lea* singt im Chor.', 'Subjekt', 1], ['*Ein Schiff* fährt über das Meer.', 'Subjekt', 1], ['Heute kocht *Papa*.', 'Subjekt', 2],
  ['Die Sonne *scheint* hell.', 'Prädikat', 1], ['Mein Opa *repariert* das Dach.', 'Prädikat', 1], ['Das Kind *lacht*.', 'Prädikat', 1], ['Die Möwen *kreischen* laut.', 'Prädikat', 1], ['Ihr *spielt* Karten.', 'Prädikat', 1], ['Der Wind *heult*.', 'Prädikat', 1], ['Unsere Katze *jagt* eine Fliege.', 'Prädikat', 1], ['Lea *singt* im Chor.', 'Prädikat', 1], ['Wir *wandern* zum See.', 'Prädikat', 1], ['Ein Schiff *fährt* über das Meer.', 'Prädikat', 1],
  ['*Der Bäcker* backt Brötchen.', 'Subjekt', 1], ['*Die Glocke* läutet.', 'Subjekt', 1], ['*Mein Bruder* spielt Fußball.', 'Subjekt', 1], ['*Du* malst schön.', 'Subjekt', 1], ['*Der Mond* leuchtet.', 'Subjekt', 1], ['*Die Kinder* rufen laut.', 'Subjekt', 1], ['*Ada* öffnet das Tor.', 'Subjekt', 1], ['*Das Feuer* knistert.', 'Subjekt', 1],
  ['Der Bäcker *backt* Brötchen.', 'Prädikat', 1], ['Die Glocke *läutet*.', 'Prädikat', 1], ['Mein Bruder *spielt* Fußball.', 'Prädikat', 1], ['Du *malst* schön.', 'Prädikat', 1], ['Der Mond *leuchtet*.', 'Prädikat', 1], ['Die Kinder *rufen* laut.', 'Prädikat', 1], ['Ada *öffnet* das Tor.', 'Prädikat', 1], ['Das Feuer *knistert*.', 'Prädikat', 1],
  ['Lina isst *einen Apfel*.', 'Akkusativobjekt', 2], ['Wir bauen *ein Baumhaus*.', 'Akkusativobjekt', 2], ['Der Hund sucht *seinen Knochen*.', 'Akkusativobjekt', 2], ['Ich male *ein Pferd*.', 'Akkusativobjekt', 2], ['Papa repariert *das Fahrrad*.', 'Akkusativobjekt', 2], ['Sie hört *Musik*.', 'Akkusativobjekt', 2], ['Ada findet *eine alte Karte*.', 'Akkusativobjekt', 2], ['Der Wind treibt *das Boot*.', 'Akkusativobjekt', 2],
  ['Ich helfe *meiner Oma*.', 'Dativobjekt', 2], ['Das Buch gehört *dem Lehrer*.', 'Dativobjekt', 2], ['Wir danken *der Ärztin*.', 'Dativobjekt', 2], ['Der Ball gehört *mir*.', 'Dativobjekt', 2], ['Sie winkt *ihrem Freund*.', 'Dativobjekt', 2], ['Er gratuliert *seiner Schwester*.', 'Dativobjekt', 2], ['Die Jacke passt *dem Kind* nicht.', 'Dativobjekt', 2],
  ['*Am Abend* lesen wir.', 'Zeitangabe', 3], ['Wir fahren *im Sommer* ans Meer.', 'Zeitangabe', 3], ['*Morgen* kommt Oma.', 'Zeitangabe', 3], ['Ich stehe *um sieben Uhr* auf.', 'Zeitangabe', 3], ['*Nach der Schule* spielen wir.', 'Zeitangabe', 3], ['Der Laden öffnet *am Montag*.', 'Zeitangabe', 3], ['*Gestern* schneite es.', 'Zeitangabe', 3],
  ['Die Katze schläft *auf dem Sofa*.', 'Ortsangabe', 3], ['Wir spielen *im Garten*.', 'Ortsangabe', 3], ['*Im Archiv* ist es still.', 'Ortsangabe', 3], ['Der Schlüssel liegt *unter der Matte*.', 'Ortsangabe', 3], ['Oma wohnt *in Hamburg*.', 'Ortsangabe', 3], ['*Am Hafen* warten die Möwen.', 'Ortsangabe', 3], ['Die Vögel sitzen *auf dem Dach*.', 'Ortsangabe', 3],
  ['Lea leiht *ihrer Freundin* einen Stift.', 'Dativobjekt', 3], ['Der Kapitän zeigt *den Kindern* das Schiff.', 'Dativobjekt', 3], ['Opa erzählt *uns* eine Geschichte.', 'Dativobjekt', 3], ['Lea leiht ihrer Freundin *einen Stift*.', 'Akkusativobjekt', 3], ['Der Kapitän zeigt den Kindern *das Schiff*.', 'Akkusativobjekt', 3],
  ['*Der Kapitän* steuert das Schiff.', 'Subjekt', 1], ['*Die Sonne* wärmt den Sand.', 'Subjekt', 1], ['*Oma* strickt einen Schal.', 'Subjekt', 1], ['*Wir* singen ein Lied.', 'Subjekt', 1], ['*Der Zug* fährt ab.', 'Subjekt', 1], ['*Die Blätter* fallen.', 'Subjekt', 1], ['*Ich* lese gern.', 'Subjekt', 1], ['*Das Baby* schläft.', 'Subjekt', 1], ['*Die Eule* ruft.', 'Subjekt', 1], ['*Tim* trinkt Wasser.', 'Subjekt', 1],
  ['Der Kapitän *steuert* das Schiff.', 'Prädikat', 1], ['Die Sonne *wärmt* den Sand.', 'Prädikat', 1], ['Oma *strickt* einen Schal.', 'Prädikat', 1], ['Wir *singen* ein Lied.', 'Prädikat', 1], ['Der Zug *fährt* ab.', 'Prädikat', 1], ['Die Blätter *fallen*.', 'Prädikat', 1], ['Ich *lese* gern.', 'Prädikat', 1], ['Das Baby *schläft*.', 'Prädikat', 1], ['Die Eule *ruft*.', 'Prädikat', 1], ['Tim *trinkt* Wasser.', 'Prädikat', 1]
];
const SG_HELP = { Subjekt: 'Das Subjekt findest du mit »Wer oder was?«.', 'Prädikat': 'Das Prädikat sagt, was geschieht. Es ist das Verb, manchmal in zwei Teilen.', Akkusativobjekt: 'Das Akkusativobjekt findest du mit »Wen oder was?«.', Dativobjekt: 'Das Dativobjekt findest du mit »Wem?«.', Ortsangabe: 'Eine Ortsangabe antwortet auf »Wo?«.', Zeitangabe: 'Eine Zeitangabe antwortet auf »Wann?«.' };
const SG_Q = [['Mit welcher Frage findest du das Subjekt?', 'Wer oder was?'], ['Mit welcher Frage findest du das Akkusativobjekt?', 'Wen oder was?'], ['Mit welcher Frage findest du das Dativobjekt?', 'Wem?'], ['Mit welcher Frage findest du eine Zeitangabe?', 'Wann?'], ['Mit welcher Frage findest du eine Ortsangabe?', 'Wo?']];
const ART_SG = { Subjekt: 'das', 'Prädikat': 'das', Akkusativobjekt: 'das', Dativobjekt: 'das', Ortsangabe: 'eine', Zeitangabe: 'eine' };
G.satzglieder = d => {
  if (d >= 2 && rnd(0, 4) === 0) { const [q, a] = pick(SG_Q.slice(0, d === 2 ? 3 : 5)); return mc(q, opts(a, SG_Q.map(x => x[1])), a, `Mit »${a}« fragst du danach.`, { hint: 'Satzglieder findet man mit Fragen: Wer oder was? Wen oder was? Wem? Wo? Wann?' }); }
  const it = pick(d === 3 && rnd(0, 1) ? SG.filter(x => x[2] === 3) : SG.filter(x => x[2] <= d));
  const o = d === 1 ? ['Subjekt', 'Prädikat'] : d === 2 ? ['Subjekt', 'Prädikat', 'Akkusativobjekt', 'Dativobjekt'] : ['Subjekt', 'Prädikat', 'Akkusativobjekt', 'Dativobjekt', 'Ortsangabe', 'Zeitangabe'];
  const part = it[0].match(/\*(.+?)\*/g).map(x => x.slice(1, -1)).join(' … ');
  return mc('Welches Satzglied ist markiert?', o, it[1], `»${part}« ist ${ART_SG[it[1]]} ${it[1]}. ${SG_HELP[it[1]]}`, { ctx: it[0].replace(/\*(.+?)\*/g, '<mark>$1</mark>'), ctxHtml: true, say: it[0].replace(/\*/g, ''), hint: d === 1 ? 'Frag »Wer oder was?« – das ist das Subjekt. Das Verb ist das Prädikat.' : 'Frag nach dem markierten Teil: Wer oder was? Wen oder was? Wem? Wo? Wann? Oder ist es das Verb?' });
};

// Rechtschreibung [richtig, falsch…, Regel, Stufe]
const RS_RULE = {
  ie: 'Nach einem lang gesprochenen i schreibt man meist ie.', i: 'Hier wird das i kurz gesprochen oder das Wort stammt aus einer anderen Sprache. Solche Wörter muss man sich merken.',
  dop: 'Nach einem kurz gesprochenen Vokal folgt oft ein doppelter Konsonant.', einf: 'Nach einem lang gesprochenen Vokal steht nur ein Konsonant.',
  ss: 'Nach einem kurzen Vokal schreibt man ss.', sz: 'Nach einem langen Vokal oder nach au, ei, eu schreibt man ß.',
  aus: 'Verlängere das Wort, dann hörst du den Buchstaben am Ende: Hunde → Hund, Berge → Berg.', ae: 'Gibt es ein verwandtes Wort mit a oder au, schreibt man ä oder äu: Baum → Bäume.',
  h: 'Hier zeigt ein stummes h, dass der Vokal lang ist. Solche Wörter muss man sich merken.', gross: 'Steht ein Verb oder Adjektiv als Nomen (das Lesen, beim Spielen, etwas Schönes), schreibt man es groß.'
};
const RS = [
  ['Biene', 'Bine', 'ie', 1], ['Spiegel', 'Spigel', 'ie', 1], ['fliegen', 'fligen', 'ie', 1], ['Wiese', 'Wihse', 'ie', 1], ['Brief', 'Brif', 'ie', 1], ['Tier', 'Tihr', 'ie', 1], ['Papier', 'Papir', 'ie', 2], ['schief', 'schif', 'ie', 2], ['niemand', 'nimand', 'ie', 2], ['Riese', 'Rihse', 'ie', 1],
  ['Kino', 'Kieno', 'i', 2], ['Igel', 'Iegel', 'i', 2], ['Tiger', 'Tieger', 'i', 2], ['Krokodil', 'Krokodiel', 'i', 3], ['Maschine', 'Maschiene', 'ie', 3], ['Benzin', 'Benzien', 'i', 3], ['Gardine', 'Gardiene', 'ie', 3],
  ['Sonne', 'Sone', 'dop', 1], ['Mutter', 'Muter', 'dop', 1], ['Schiff', 'Schif', 'dop', 1], ['Himmel', 'Himel', 'dop', 1], ['Puppe', 'Pupe', 'dop', 1], ['Wasser', 'Waser', 'dop', 1], ['kommen', 'komen', 'dop', 1], ['Teller', 'Teler', 'dop', 1], ['Brille', 'Brile', 'dop', 1], ['Gewitter', 'Gewiter', 'dop', 2], ['schwimmen', 'schwimen', 'dop', 1], ['Kette', 'Kete', 'dop', 1],
  ['Hose', 'Hosse', 'einf', 1], ['Blume', 'Blumme', 'einf', 1], ['Brot', 'Brott', 'einf', 1], ['Name', 'Namme', 'einf', 1], ['Hut', 'Hutt', 'einf', 1], ['Rabe', 'Rabbe', 'einf', 2], ['Schule', 'Schulle', 'einf', 1],
  ['Fluss', 'Fluß', 'ss', 2], ['Kuss', 'Kuß', 'ss', 2], ['Schloss', 'Schloß', 'ss', 2], ['Nuss', 'Nuß', 'ss', 2], ['müssen', 'müßen', 'ss', 2], ['Wasser', 'Waßer', 'ss', 2], ['Klasse', 'Klaße', 'ss', 2],
  ['Straße', 'Strasse', 'sz', 2], ['Fuß', 'Fuss', 'sz', 2], ['groß', 'gross', 'sz', 2], ['weiß', 'weiss', 'sz', 2], ['Gruß', 'Gruss', 'sz', 2], ['heiß', 'heiss', 'sz', 2], ['draußen', 'drausen', 'sz', 3], ['süß', 'süss', 'sz', 2], ['Strauß', 'Strauss', 'sz', 3],
  ['Hund', 'Hunt', 'aus', 1], ['Wald', 'Walt', 'aus', 1], ['Kind', 'Kint', 'aus', 1], ['Bild', 'Bilt', 'aus', 1], ['Zug', 'Zuk', 'aus', 1], ['Berg', 'Berk', 'aus', 1], ['Korb', 'Korp', 'aus', 2], ['Dieb', 'Diep', 'aus', 2], ['Hand', 'Hant', 'aus', 1], ['Geld', 'Gelt', 'aus', 2], ['Weg', 'Wek', 'aus', 2], ['gelb', 'gelp', 'aus', 2], ['Burg', 'Burk', 'aus', 2], ['Pferd', 'Pfert', 'aus', 2],
  ['Bäume', 'Beume', 'ae', 2], ['Häuser', 'Heuser', 'ae', 2], ['Hände', 'Hende', 'ae', 2], ['Äpfel', 'Epfel', 'ae', 2], ['Gläser', 'Gleser', 'ae', 2], ['Mäuse', 'Meuse', 'ae', 2], ['Träume', 'Treume', 'ae', 2], ['Zäune', 'Zeune', 'ae', 3], ['läuft', 'leuft', 'ae', 3], ['fährt', 'fehrt', 'ae', 3],
  ['Zahl', 'Zal', 'h', 2], ['Fahrrad', 'Farrad', 'h', 2], ['Sohn', 'Son', 'h', 2], ['Stuhl', 'Stul', 'h', 2], ['wohnen', 'wonen', 'h', 2], ['fehlen', 'felen', 'h', 3], ['Zahn', 'Zan', 'h', 2], ['Uhr', 'Uhhr', 'h', 2],
  ['beim Spielen', 'beim spielen', 'gross', 3], ['das Lesen', 'das lesen', 'gross', 3], ['etwas Schönes', 'etwas schönes', 'gross', 3], ['nichts Neues', 'nichts neues', 'gross', 3], ['zum Schwimmen', 'zum schwimmen', 'gross', 3], ['viel Gutes', 'viel gutes', 'gross', 3], ['am Abend', 'am abend', 'gross', 3],
  ['Ziege', 'Zige', 'ie', 1], ['Lied', 'Lid', 'ie', 1], ['spielen', 'spilen', 'ie', 1], ['Dieb', 'Dib', 'ie', 2], ['frieren', 'friren', 'ie', 2], ['Knie', 'Kni', 'ie', 1], ['ziehen', 'zihen', 'ie', 2], ['Fieber', 'Fiber', 'ie', 2],
  ['Bild', 'Biehld', 'i', 1], ['Pilot', 'Piehlot', 'i', 3], ['Musik', 'Musiek', 'i', 2], ['Klima', 'Kliema', 'i', 3],
  ['Tasse', 'Tase', 'dop', 1], ['Mappe', 'Mape', 'dop', 1], ['Kette', 'Kete', 'dop', 1], ['Ball', 'Bal', 'dop', 1], ['Koffer', 'Kofer', 'dop', 1], ['rennen', 'renen', 'dop', 1], ['Wolle', 'Wole', 'dop', 2], ['Zimmer', 'Zimer', 'dop', 1], ['Treppe', 'Trepe', 'dop', 2], ['Pfanne', 'Pfane', 'dop', 2], ['bitten', 'biten', 'dop', 2], ['Mitte', 'Mite', 'dop', 2],
  ['Nase', 'Nasse', 'einf', 1], ['Tor', 'Torr', 'einf', 1], ['Hof', 'Hoff', 'einf', 1], ['Wagen', 'Waggen', 'einf', 2], ['Bote', 'Botte', 'einf', 2], ['Kino', 'Kinno', 'einf', 2], ['Rose', 'Rosse', 'einf', 1], ['Tomate', 'Tomatte', 'einf', 2],
  ['Tasse', 'Taße', 'ss', 2], ['besser', 'beßer', 'ss', 2], ['Schlüssel', 'Schlüßel', 'ss', 2], ['essen', 'eßen', 'ss', 2], ['Pass', 'Paß', 'ss', 3], ['vergessen', 'vergeßen', 'ss', 3], ['Messer', 'Meßer', 'ss', 2], ['Kissen', 'Kißen', 'ss', 3],
  ['Spaß', 'Spass', 'sz', 2], ['Soße', 'Sosse', 'sz', 3], ['außen', 'aussen', 'sz', 3], ['fließen', 'fliessen', 'sz', 3], ['Grüße', 'Grüsse', 'sz', 3], ['stoßen', 'stossen', 'sz', 3], ['beißen', 'beissen', 'sz', 3], ['Maß', 'Mass', 'sz', 3],
  ['Rad', 'Rat', 'aus', 2], ['Kleid', 'Kleit', 'aus', 2], ['Pferd', 'Pfert', 'aus', 2], ['Zwerg', 'Zwerk', 'aus', 2], ['Staub', 'Staup', 'aus', 3], ['Sieb', 'Siep', 'aus', 3], ['rund', 'runt', 'aus', 2], ['klug', 'kluk', 'aus', 3],
  ['Blätter', 'Bletter', 'ae', 2], ['Räder', 'Reder', 'ae', 2], ['Bäuche', 'Beuche', 'ae', 3], ['Läufer', 'Leufer', 'ae', 3], ['Gärten', 'Gerten', 'ae', 2], ['Wände', 'Wende', 'ae', 3], ['kräftig', 'kreftig', 'ae', 3], ['Sträuße', 'Streuße', 'ae', 3],
  ['Kohle', 'Kole', 'h', 2], ['Huhn', 'Hun', 'h', 2], ['Bahn', 'Ban', 'h', 2], ['Ohr', 'Or', 'h', 2], ['Mehl', 'Mel', 'h', 3], ['Lehrer', 'Lerer', 'h', 3], ['Fehler', 'Feler', 'h', 3], ['kühl', 'kül', 'h', 3],
  ['beim Lesen', 'beim lesen', 'gross', 3], ['das Laufen', 'das laufen', 'gross', 3], ['etwas Süßes', 'etwas süßes', 'gross', 3], ['alles Gute', 'alles gute', 'gross', 3], ['zum Malen', 'zum malen', 'gross', 3], ['vom Rennen', 'vom rennen', 'gross', 3], ['wenig Neues', 'wenig neues', 'gross', 3], ['das Schöne', 'das schöne', 'gross', 3]
];
G.rechtschreibung = d => {
  const it = pick(d === 3 && rnd(0, 1) ? RS.filter(x => x[3] === 3) : RS.filter(x => x[3] <= d));
  return mc('Welche Schreibweise ist richtig?', shuffle([it[0], it[1]]), it[0], `Richtig ist »${it[0]}«. ${RS_RULE[it[2]]}`, { hint: it[2] === 'aus' ? 'Verlängere das Wort: Was hörst du dann?' : it[2] === 'ae' ? 'Gibt es ein verwandtes Wort mit a oder au?' : it[2] === 'gross' ? 'Kann man »das«, »beim« oder »etwas« davorsetzen? Dann ist es ein Nomen.' : 'Sprich das Wort langsam: Ist der Vokal lang oder kurz?' });
};

// Die vier Fälle [Satz mit *Teil*, Fall, Stufe]
const FAELLE = ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ'];
const FALL_Q = { Nominativ: 'Wer oder was?', Genitiv: 'Wessen?', Dativ: 'Wem?', Akkusativ: 'Wen oder was?' };
const FALL = [
  ['*Der Hund* schläft.', 'Nominativ', 1], ['*Die Lehrerin* lacht.', 'Nominativ', 1], ['*Das Schiff* legt an.', 'Nominativ', 1], ['*Mein Freund* kommt heute.', 'Nominativ', 1],
  ['Ich sehe *den Hund*.', 'Akkusativ', 1], ['Wir bauen *ein Floß*.', 'Akkusativ', 1], ['Lea kauft *einen Apfel*.', 'Akkusativ', 1], ['Ich rufe *meinen Bruder*.', 'Akkusativ', 1], ['Ada öffnet *die Tür*.', 'Akkusativ', 2],
  ['Ich helfe *dem Mann*.', 'Dativ', 2], ['Das Buch gehört *der Lehrerin*.', 'Dativ', 2], ['Wir winken *den Kindern*.', 'Dativ', 2], ['Er gibt *dem Hund* Wasser.', 'Dativ', 2], ['Ich antworte *meiner Mutter*.', 'Dativ', 2],
  ['Das ist das Auto *des Nachbarn*.', 'Genitiv', 2], ['Die Farbe *des Himmels* ist grau.', 'Genitiv', 2], ['Das Dach *des Hauses* ist rot.', 'Genitiv', 3], ['Der Schlüssel *der Wächterin* ist verschwunden.', 'Genitiv', 3],
  ['Er gibt dem Hund *das Wasser*.', 'Akkusativ', 3], ['Sie schenkt *ihrer Oma* Blumen.', 'Dativ', 3], ['Sie schenkt ihrer Oma *Blumen*.', 'Akkusativ', 3], ['*Die Kinder* des Dorfes spielen.', 'Nominativ', 3], ['Die Kinder *des Dorfes* spielen.', 'Genitiv', 3],
['*Die Katze* miaut.', 'Nominativ', 1], ['*Der Zug* kommt.', 'Nominativ', 1], ['*Meine Oma* backt Brot.', 'Nominativ', 1], ['*Ein Vogel* singt.', 'Nominativ', 1], ['Ich esse *einen Apfel*.', 'Akkusativ', 1],
  ['Sie liest *ein Buch*.', 'Akkusativ', 1], ['Wir sehen *den Leuchtturm*.', 'Akkusativ', 1], ['Er malt *einen Drachen*.', 'Akkusativ', 1], ['Ich höre *die Möwen*.', 'Akkusativ', 1], ['Tom sucht *seinen Ball*.', 'Akkusativ', 1],
  ['*Der Wind* weht.', 'Nominativ', 1], ['*Meine Tante* lacht.', 'Nominativ', 1], ['*Das Pferd* wiehert.', 'Nominativ', 1], ['*Die Möwe* fliegt.', 'Nominativ', 1], ['Ich trinke *einen Saft*.', 'Akkusativ', 1], ['Wir besuchen *den Zoo*.', 'Akkusativ', 1], ['Sie streichelt *die Katze*.', 'Akkusativ', 1], ['Er wirft *den Ball*.', 'Akkusativ', 1],
  ['Ich gebe *dem Pferd* einen Apfel.', 'Dativ', 2], ['Wir helfen *der Nachbarin*.', 'Dativ', 2], ['Das gehört *dem Kapitän*.', 'Dativ', 2], ['Sie dankt *ihrer Lehrerin*.', 'Dativ', 2], ['Er antwortet *dem Kind*.', 'Dativ', 2], ['Ich schreibe *meinem Opa*.', 'Dativ', 2], ['Wir folgen *dem Weg*.', 'Dativ', 2], ['Sie vertraut *ihrem Bruder*.', 'Dativ', 2],
  ['Ada liest *das Buch*.', 'Akkusativ', 2], ['Wir sehen *einen Regenbogen*.', 'Akkusativ', 2], ['*Der Leuchtturm* blinkt.', 'Nominativ', 2], ['*Ein Sturm* zieht auf.', 'Nominativ', 2],
  ['Die Farbe *des Himmels* ändert sich.', 'Genitiv', 3], ['Der Hut *des Kapitäns* ist blau.', 'Genitiv', 3], ['Die Tür *des Archivs* knarrt.', 'Genitiv', 3], ['Das Ende *des Films* war spannend.', 'Genitiv', 3], ['Der Schwanz *der Katze* zuckt.', 'Genitiv', 3], ['Die Blätter *des Baumes* fallen.', 'Genitiv', 3], ['Das Licht *des Mondes* ist hell.', 'Genitiv', 3], ['Der Name *meiner Freundin* ist Ida.', 'Genitiv', 3]
];
// Artikel einsetzen [Satz, Lösung, Optionen, Fall]
const FALL_ART = [
  ['Ich gebe ___ Hund einen Knochen.', 'dem', ['der', 'dem', 'den', 'des'], 'Dativ'], ['Ich sehe ___ Baum im Garten.', 'den', ['der', 'dem', 'den', 'des'], 'Akkusativ'], ['___ Baum ist sehr alt.', 'Der', ['Der', 'Dem', 'Den', 'Des'], 'Nominativ'],
  ['Das ist die Mütze ___ Jungen.', 'des', ['der', 'dem', 'den', 'des'], 'Genitiv'], ['Wir helfen ___ Frau.', 'der', ['die', 'der', 'den', 'das'], 'Dativ'], ['Ich kenne ___ Frau.', 'die', ['die', 'der', 'den', 'dem'], 'Akkusativ'],
  ['Er schreibt ___ Freund einen Brief.', 'einem', ['ein', 'einem', 'einen', 'eines'], 'Dativ'], ['Sie hat ___ Hund.', 'einen', ['ein', 'einem', 'einen', 'eines'], 'Akkusativ'], ['Das Fell ___ Katze glänzt.', 'der', ['die', 'der', 'den', 'das'], 'Genitiv'],
  ['Ich danke ___ Kind.', 'dem', ['das', 'dem', 'den', 'des'], 'Dativ'], ['Wir besuchen ___ Museum.', 'das', ['das', 'dem', 'den', 'des'], 'Akkusativ'], ['Mit ___ Rad fahre ich zur Schule.', 'dem', ['das', 'dem', 'den', 'des'], 'Dativ'],
  ['Ich helfe ___ Mann.', 'dem', ['der', 'dem', 'den', 'des'], 'Dativ'], ['___ Hund bellt laut.', 'Der', ['Der', 'Dem', 'Den', 'Des'], 'Nominativ'], ['Ich rufe ___ Hund.', 'den', ['der', 'dem', 'den', 'des'], 'Akkusativ'], ['Das Fell ___ Hundes ist weich.', 'des', ['der', 'dem', 'den', 'des'], 'Genitiv'],
  ['Wir gehen mit ___ Oma spazieren.', 'der', ['die', 'der', 'den', 'das'], 'Dativ'], ['Das Auto ___ Lehrerin ist rot.', 'der', ['die', 'der', 'den', 'das'], 'Genitiv'], ['Ich sehe ___ Schiff.', 'das', ['das', 'dem', 'den', 'des'], 'Akkusativ'], ['Der Mast ___ Schiffes ist hoch.', 'des', ['das', 'dem', 'den', 'des'], 'Genitiv'],
  ['Er gibt ___ Katze Milch.', 'der', ['die', 'der', 'den', 'das'], 'Dativ'], ['Sie kauft ___ Fahrrad.', 'ein', ['ein', 'einem', 'einen', 'eines'], 'Akkusativ'], ['Er spielt mit ___ Freund.', 'seinem', ['sein', 'seinem', 'seinen', 'seines'], 'Dativ'], ['Ich suche ___ Schlüssel.', 'meinen', ['mein', 'meinem', 'meinen', 'meines'], 'Akkusativ']
];
G.faelle = d => {
  if (d === 1 && rnd(0, 2) === 0 || d === 2 && rnd(0, 3) === 0) { const f = pick(FAELLE); return rnd(0, 1) ? mc(`Mit welcher Frage findest du den ${f}?`, shuffle(Object.values(FALL_Q)), FALL_Q[f], `${f}: ${FALL_Q[f]}`, { hint: 'Nominativ: Wer oder was? Genitiv: Wessen? Dativ: Wem? Akkusativ: Wen oder was?' }) : mc(`Nach welchem Fall fragst du mit »${FALL_Q[f]}«?`, FAELLE, f, `»${FALL_Q[f]}« fragt nach dem ${f}.`, { hint: 'Nominativ: Wer oder was? Genitiv: Wessen? Dativ: Wem? Akkusativ: Wen oder was?' }); }
  if (d === 3 && rnd(0, 1)) { const [s, a, o, f] = pick(FALL_ART); return mc('Welcher Artikel passt?', o, a, `Hier steht der ${f} (${FALL_Q[f]}): »${s.replace('___', a)}«`, { ctx: s.replace('___', '<span class="gap">___</span>'), ctxHtml: true, say: s.replace('___', '…'), hint: 'Frag nach dem Nomen: Wer oder was? Wessen? Wem? Wen oder was? Der Fall bestimmt den Artikel.' }); }
  const it = pick(FALL.filter(x => x[2] <= d)), o = d === 1 ? ['Nominativ', 'Akkusativ'] : FAELLE, w = it[0].match(/\*(.+?)\*/)[1];
  return mc('In welchem Fall steht der markierte Teil?', o, it[1], `Frage: ${FALL_Q[it[1]]} – ${w}. Das ist der ${it[1]}.`, { ctx: it[0], say: it[0].replace(/\*/g, ''), hint: d === 1 ? '»Wer oder was?« fragt nach dem Nominativ, »Wen oder was?« nach dem Akkusativ.' : 'Stell die Fragen: Wer oder was? Wessen? Wem? Wen oder was?' });
};

// ================= Englisch =================
// [Satz, Lösung, Optionen, Stufe, Erklärung]
const TOBE = [
  ['I ___ ten years old.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«: I am.'], ['She ___ my best friend.', 'is', ['am', 'is', 'are'], 1, 'Mit he, she, it heißt es »is«.'], ['We ___ in the garden.', 'are', ['am', 'is', 'are'], 1, 'Mit we, you, they heißt es »are«.'],
  ['The cat ___ black.', 'is', ['am', 'is', 'are'], 1, '»The cat« ist »it«, also »is«.'], ['You ___ very tall.', 'are', ['am', 'is', 'are'], 1, 'Mit you heißt es »are«.'], ['My parents ___ at work.', 'are', ['am', 'is', 'are'], 1, '»My parents« sind »they«, also »are«.'],
  ['It ___ cold today.', 'is', ['am', 'is', 'are'], 1, 'Mit it heißt es »is«.'], ['Tom and Lisa ___ twins.', 'are', ['am', 'is', 'are'], 1, 'Zwei Personen sind »they«, also »are«.'], ['The book ___ on the table.', 'is', ['am', 'is', 'are'], 1, '»The book« ist »it«, also »is«.'],
  ['I ___ got a brother.', 'have', ['have', 'has'], 2, 'Mit I heißt es »have got«.'], ['She ___ got green eyes.', 'has', ['have', 'has'], 2, 'Mit he, she, it heißt es »has got«.'], ['We ___ got a dog.', 'have', ['have', 'has'], 2, 'Mit we heißt es »have got«.'],
  ['My uncle ___ got a boat.', 'has', ['have', 'has'], 2, '»My uncle« ist »he«, also »has got«.'], ['They ___ got a big house.', 'have', ['have', 'has'], 2, 'Mit they heißt es »have got«.'],
  ['He ___ hungry. He has just eaten.', "isn't", ["isn't", "aren't", "am not"], 2, "Verneinung mit he: »isn't«."], ['We ___ tired.', "aren't", ["isn't", "aren't"], 2, "Verneinung mit we: »aren't«."],
  ['___ you ready?', 'Are', ['Am', 'Is', 'Are'], 2, 'Fragen mit you beginnen mit »Are«.'], ['___ your sister at home?', 'Is', ['Am', 'Is', 'Are'], 2, '»Your sister« ist »she«, also »Is«.'], ['___ I late?', 'Am', ['Am', 'Is', 'Are'], 3, 'Fragen mit I beginnen mit »Am«.'],
  ['Have you got a pet? – Yes, I ___.', 'have', ['have', 'has', 'am'], 3, 'Kurzantwort: Yes, I have.'], ['Has she got a bike? – No, she ___.', "hasn't", ["hasn't", "haven't", "isn't"], 3, "Kurzantwort mit she: No, she hasn't."],
  ['Is he your cousin? – Yes, he ___.', 'is', ['is', 'has', 'does'], 3, 'Kurzantwort: Yes, he is.'], ['Are they from London? – No, they ___.', "aren't", ["aren't", "isn't", "haven't"], 3, "Kurzantwort mit they: No, they aren't."],
  ['___ he got a sister?', 'Has', ['Have', 'Has', 'Is'], 3, 'Frage mit he: Has he got …?'], ['___ your friends got a computer?', 'Have', ['Have', 'Has', 'Are'], 3, '»Your friends« sind »they«: Have they got …?'],
['He ___ my brother.', 'is', ['am', 'is', 'are'], 1, 'Mit he heißt es »is«.'], ['They ___ at the beach.', 'are', ['am', 'is', 'are'], 1, 'Mit they heißt es »are«.'], ['I ___ hungry.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«.'], ['The dogs ___ in the garden.', 'are', ['am', 'is', 'are'], 1, '»The dogs« sind »they«, also »are«.'],
  ['My name ___ Ben.', 'is', ['am', 'is', 'are'], 1, '»My name« ist »it«, also »is«.'], ['We ___ friends.', 'are', ['am', 'is', 'are'], 1, 'Mit we heißt es »are«.'], ['The sky ___ blue.', 'is', ['am', 'is', 'are'], 1, '»The sky« ist »it«, also »is«.'], ['I ___ in class five.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«.'],
  ['Grandma ___ seventy.', 'is', ['am', 'is', 'are'], 1, '»Grandma« ist »she«, also »is«.'], ['The apples ___ red.', 'are', ['am', 'is', 'are'], 1, '»The apples« sind »they«, also »are«.'], ['I ___ from Germany.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«.'], ['This ___ my bike.', 'is', ['am', 'is', 'are'], 1, '»This« ist »it«, also »is«.'],
  ['The children ___ happy.', 'are', ['am', 'is', 'are'], 1, '»The children« sind »they«, also »are«.'], ['It ___ late.', 'is', ['am', 'is', 'are'], 1, 'Mit it heißt es »is«.'], ['I ___ tired today.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«.'], ['You and I ___ a team.', 'are', ['am', 'is', 'are'], 1, '»You and I« sind »we«, also »are«.'],
  ['Paul ___ got a red cap.', 'has', ['have', 'has'], 2, '»Paul« ist »he«, also »has got«.'], ['You ___ got nice shoes.', 'have', ['have', 'has'], 2, 'Mit you heißt es »have got«.'], ['The cat ___ got green eyes.', 'has', ['have', 'has'], 2, '»The cat« ist »it«, also »has got«.'], ['My friends ___ got bikes.', 'have', ['have', 'has'], 2, '»My friends« sind »they«, also »have got«.'],
  ['It ___ got four legs.', 'has', ['have', 'has'], 2, 'Mit it heißt es »has got«.'], ["I ___ hungry. I've just had lunch.", 'am not', ['am not', "isn't", "aren't"], 2, 'Verneinung mit I: »am not«.'], ["They ___ at home. They are at school.", "aren't", ["isn't", "aren't"], 2, "Verneinung mit they: »aren't«."],
  ["She ___ got a dog. She has got a cat.", "hasn't", ["hasn't", "haven't"], 2, "Verneinung mit she: »hasn't got«."], ["We ___ got a car.", "haven't", ["hasn't", "haven't"], 2, "Verneinung mit we: »haven't got«."],
  ['Are you hungry? – Yes, I ___.', 'am', ['am', 'is', 'are'], 3, 'Kurzantwort mit I: Yes, I am.'], ['Is it cold? – No, it ___.', "isn't", ["isn't", "aren't", "hasn't"], 3, "Kurzantwort mit it: No, it isn't."], ['Have they got a dog? – Yes, they ___.', 'have', ['have', 'has', 'are'], 3, 'Kurzantwort: Yes, they have.'],
  ['___ it your book?', 'Is', ['Am', 'Is', 'Are'], 3, 'Frage mit it: Is it …?'], ['___ we late?', 'Are', ['Am', 'Is', 'Are'], 3, 'Frage mit we: Are we …?'], ['___ your dad got a car?', 'Has', ['Have', 'Has', 'Is'], 3, '»Your dad« ist »he«: Has he got …?'], ['___ you got a pen?', 'Have', ['Have', 'Has', 'Are'], 3, 'Frage mit you: Have you got …?'], ['Is Tom your friend? – No, he ___.', "isn't", ["isn't", "aren't", "hasn't"], 3, "Kurzantwort mit he: No, he isn't."],
  ['My cat ___ black.', 'is', ['am', 'is', 'are'], 1, '»My cat« ist »it«, also »is«.'], ['I ___ eleven years old.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«.'], ['You ___ my best friend.', 'are', ['am', 'is', 'are'], 1, 'Mit you heißt es »are«.'], ['The books ___ on the shelf.', 'are', ['am', 'is', 'are'], 1, '»The books« sind »they«, also »are«.'],
  ['She ___ a doctor.', 'is', ['am', 'is', 'are'], 1, 'Mit she heißt es »is«.'], ['Ben and Tom ___ brothers.', 'are', ['am', 'is', 'are'], 1, '»Ben and Tom« sind »they«, also »are«.'], ['The weather ___ nice.', 'is', ['am', 'is', 'are'], 1, '»The weather« ist »it«, also »is«.'], ['I ___ at home.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«.'],
  ['We ___ got a garden.', 'have', ['have', 'has'], 2, 'Mit we heißt es »have got«.'], ['My sister ___ got long hair.', 'has', ['have', 'has'], 2, '»My sister« ist »she«, also »has got«.'], ['I ___ got a cold.', 'have', ['have', 'has'], 2, 'Mit I heißt es »have got«.'], ['The house ___ got a red door.', 'has', ['have', 'has'], 2, '»The house« ist »it«, also »has got«.'], ['They ___ got two cats.', 'have', ['have', 'has'], 2, 'Mit they heißt es »have got«.'],
  ["He ___ at school today. He's ill.", "isn't", ["isn't", "aren't"], 2, "Verneinung mit he: »isn't«."], ["We ___ late. We are early!", "aren't", ["isn't", "aren't"], 2, "Verneinung mit we: »aren't«."], ["My dad ___ got a beard.", "hasn't", ["hasn't", "haven't"], 2, "Verneinung mit he: »hasn't got«."], ["I ___ got a sister.", "haven't", ["hasn't", "haven't"], 2, "Verneinung mit I: »haven't got«."],
  ['___ she your teacher?', 'Is', ['Am', 'Is', 'Are'], 3, 'Frage mit she: Is she …?'], ['___ I right?', 'Am', ['Am', 'Is', 'Are'], 3, 'Frage mit I: Am I …?'], ['___ they at the park?', 'Are', ['Am', 'Is', 'Are'], 3, 'Frage mit they: Are they …?'], ['___ he got a bike?', 'Has', ['Have', 'Has', 'Is'], 3, 'Frage mit he: Has he got …?'], ['___ we got time?', 'Have', ['Have', 'Has', 'Are'], 3, 'Frage mit we: Have we got …?'],
  ['Are you ready? – Yes, we ___.', 'are', ['am', 'is', 'are'], 3, 'Kurzantwort mit we: Yes, we are.'], ["Is she at home? – No, she ___.", "isn't", ["isn't", "aren't", "hasn't"], 3, "Kurzantwort mit she: No, she isn't."], ["Has it got wings? – Yes, it ___.", 'has', ['has', 'have', 'is'], 3, 'Kurzantwort mit it: Yes, it has.'], ["Have you got a pet? – No, I ___.", "haven't", ["haven't", "hasn't", "am not"], 3, "Kurzantwort mit I: No, I haven't."],
  ['The film ___ long.', 'is', ['am', 'is', 'are'], 1, '»The film« ist »it«, also »is«.'], ['My parents ___ at work.', 'are', ['am', 'is', 'are'], 1, '»My parents« sind »they«, also »are«.'], ['I ___ happy.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«.'], ['The water ___ cold.', 'is', ['am', 'is', 'are'], 1, '»The water« ist »it«, also »is«.'],
  ['We ___ in the garden.', 'are', ['am', 'is', 'are'], 1, 'Mit we heißt es »are«.'], ['Tom ___ ten.', 'is', ['am', 'is', 'are'], 1, '»Tom« ist »he«, also »is«.'], ['The cats ___ hungry.', 'are', ['am', 'is', 'are'], 1, '»The cats« sind »they«, also »are«.'], ['I ___ your friend.', 'am', ['am', 'is', 'are'], 1, 'Mit I heißt es »am«.']
];
G.tobe = d => {
  const [s, a, o, , ex] = pick(TOBE.filter(x => x[3] <= d && (d < 3 || x[3] >= 2)));
  return mc('Welche Form passt?', o, a, ex, { ctx: s.replace('___', '<span class="gap">___</span>'), ctxHtml: true, say: s.replace('___', a), sayLang: 'en-GB', sayAfter: true, hint: 'Wer ist gemeint? I → am / have. He, she, it → is / has. We, you, they → are / have.' });
};

const QW = [['what', 'was'], ['where', 'wo'], ['who', 'wer'], ['when', 'wann'], ['why', 'warum'], ['how', 'wie'], ['which', 'welche'], ['whose', 'wessen'],
  ['how many', 'wie viele'], ['how old', 'wie alt']
];
const QS = [
  ['___ is your name? – My name is Ella.', 'What', 2], ['___ do you live? – In Hamburg.', 'Where', 2], ['___ is that girl? – That is my sister.', 'Who', 2], ['___ is your birthday? – In May.', 'When', 2], ['___ are you sad? – Because I lost my cap.', 'Why', 2], ['___ are you? – I am fine, thanks.', 'How', 2],
  ['___ is the cat? – Under the bed.', 'Where', 2], ['___ do you get up? – At seven.', 'When', 2], ['___ colour is your bike? – Blue.', 'What', 2], ['___ is your teacher? – Mr Brown.', 'Who', 2],
  ['___ old are you? – I am eleven.', 'How', 3], ['___ bag is this? – It is Tom\'s.', 'Whose', 3], ['___ many cats have you got? – Two.', 'How', 3], ['___ much is the ice cream? – One pound.', 'How', 3], ['___ one do you want, the red or the blue one?', 'Which', 3], ['___ do you go to school? – By bus.', 'How', 3], ['___ time is it? – Half past four.', 'What', 3],
  ['___ is your favourite colour? – Green.', 'What', 2], ['___ are my shoes? – Next to the door.', 'Where', 2], ['___ is your best friend? – Mia.', 'Who', 2], ['___ does the film start? – At eight.', 'When', 2], ['___ are you laughing? – Because the joke is funny.', 'Why', 2], ['___ is the weather today? – Sunny.', 'How', 2],
  ['___ do you have for lunch? – Pasta.', 'What', 2], ['___ is the station? – Behind the park.', 'Where', 2], ['___ lives in that house? – My uncle.', 'Who', 2], ['___ do we go home? – After lunch.', 'When', 2], ['___ is he late? – Because he missed the bus.', 'Why', 2], ['___ do you feel? – Tired.', 'How', 2],
  ['___ shoes are these? – They are Lea\'s.', 'Whose', 3], ['___ book do you like better, this one or that one?', 'Which', 3], ['___ long is the river? – Very long.', 'How', 3], ['___ often do you swim? – Twice a week.', 'How', 3], ['___ jacket is on the chair? – It\'s mine.', 'Whose', 3], ['___ way is the beach, left or right?', 'Which', 3], ['___ time is it? – It\'s three o\'clock.', 'What', 3], ['___ far is the school? – Two kilometres.', 'How', 3]
];
G.fragen = d => {
  if (d === 1) { const [en, de] = pick(QW); return rnd(0, 1) ? mc(`Was heißt »${de}« auf Englisch?`, opts(en, QW.map(x => x[0])), en, `${de} = ${en}`, { say: en, sayLang: 'en-GB', sayAfter: true, hint: 'Alle englischen Fragewörter außer »how« beginnen mit »wh«.' }) : mc(`Was bedeutet »${en}«?`, opts(de, QW.slice(0, 6).map(x => x[1])), de, `${en} = ${de}`, { say: en, sayLang: 'en-GB', hint: 'Lies die Frage laut. Wonach fragt das Wort: Ort, Zeit, Person, Grund?' }); }
  const [s, a] = pick(d === 3 && rnd(0, 1) ? QS.filter(x => x[2] === 3) : QS.filter(x => x[2] <= d));
  return mc('Welches Fragewort passt?', opts(a, ['What', 'Where', 'Who', 'When', 'Why', 'How', 'Which', 'Whose']), a, `Die Antwort verrät es: »${s.replace('___', a)}«`, { ctx: s.replace('___', '<span class="gap">___</span>'), ctxHtml: true, say: s.replace('___', a), sayLang: 'en-GB', sayAfter: true, hint: 'Schau auf die Antwort: Ein Ort → where, eine Zeit → when, eine Person → who, ein Grund → why, »wie« → how.' });
};

const PROG = [
  ['Look! The baby ___.', 'is sleeping', ['is sleeping', 'are sleeping', 'sleeping'], 1, 'Mit he, she, it: is + -ing.'], ['I ___ a book right now.', 'am reading', ['am reading', 'is reading', 'reading'], 1, 'Mit I: am + -ing.'], ['We ___ football at the moment.', 'are playing', ['are playing', 'is playing', 'playing'], 1, 'Mit we: are + -ing.'],
  ['Listen! Tom ___ the guitar.', 'is playing', ['is playing', 'are playing', 'play'], 1, 'Tom ist »he«: is playing.'], ['The children ___ in the pool now.', 'are swimming', ['are swimming', 'is swimming', 'swimming'], 1, 'The children = they: are swimming.'], ['It ___ outside.', 'is raining', ['is raining', 'are raining', 'raining'], 1, 'It: is raining.'],
  ['My parents ___ dinner.', 'are cooking', ['are cooking', 'is cooking', 'cooking'], 1, 'My parents = they: are cooking.'],
  ['Every Sunday we ___ Grandma.', 'visit', ['visit', 'are visiting'], 3, '»Every Sunday« heißt: immer wieder. Dann nimmt man das simple present.'], ['Look! Grandma ___ us.', 'is visiting', ['visits', 'is visiting'], 3, '»Look!« zeigt: Es passiert gerade. Also present progressive.'],
  ['She usually ___ to school.', 'walks', ['walks', 'is walking'], 3, '»usually« heißt meistens: simple present.'], ['Be quiet! The baby ___.', 'is sleeping', ['sleeps', 'is sleeping'], 3, '»Be quiet!« zeigt: genau jetzt. Present progressive.'],
  ['I often ___ comics.', 'read', ['read', 'am reading'], 3, '»often« heißt oft: simple present.'], ['Right now he ___ his homework.', 'is doing', ['does', 'is doing'], 3, '»Right now« heißt genau jetzt: present progressive.'], ['They never ___ fish.', 'eat', ['eat', 'are eating'], 3, '»never« beschreibt eine Gewohnheit: simple present.'],
['She ___ a letter now.', 'is writing', ['is writing', 'are writing', 'writing'], 1, 'Mit she: is + -ing.'], ['I ___ my homework at the moment.', 'am doing', ['am doing', 'is doing', 'doing'], 1, 'Mit I: am + -ing.'], ['They ___ TV right now.', 'are watching', ['are watching', 'is watching', 'watching'], 1, 'Mit they: are + -ing.'],
  ['Look! The dog ___ the ball.', 'is chasing', ['is chasing', 'are chasing', 'chasing'], 1, '»The dog« ist »it«: is + -ing.'], ['Listen! The birds ___.', 'are singing', ['are singing', 'is singing', 'singing'], 1, '»The birds« sind »they«: are + -ing.'], ['Mum ___ on the phone.', 'is talking', ['is talking', 'are talking', 'talking'], 1, '»Mum« ist »she«: is + -ing.'],
  ['We ___ for the bus.', 'are waiting', ['are waiting', 'is waiting', 'waiting'], 1, 'Mit we: are + -ing.'], ['The sun ___ today.', 'is shining', ['is shining', 'are shining', 'shining'], 1, '»The sun« ist »it«: is + -ing.'], ['My friends ___ in the lake.', 'are swimming', ['are swimming', 'is swimming', 'swimming'], 1, '»My friends« sind »they«: are + -ing.'],
  ['He ___ his bike now.', 'is riding', ['is riding', 'are riding', 'riding'], 1, 'Mit he: is + -ing.'], ['You ___ too fast!', 'are running', ['are running', 'is running', 'running'], 1, 'Mit you: are + -ing.'], ['Grandpa ___ in the garden.', 'is working', ['is working', 'are working', 'working'], 1, '»Grandpa« ist »he«: is + -ing.'],
  ['I ___ a cake.', 'am making', ['am making', 'is making', 'making'], 1, 'Mit I: am + -ing.'], ['The girls ___ a song.', 'are singing', ['are singing', 'is singing', 'singing'], 1, '»The girls« sind »they«: are + -ing.'], ['Ben ___ a sandwich.', 'is eating', ['is eating', 'are eating', 'eating'], 1, '»Ben« ist »he«: is + -ing.'],
  ['Every morning I ___ my teeth.', 'brush', ['brush', 'am brushing'], 3, '»Every morning« heißt: immer wieder. Dann simple present.'], ['Look! The baby ___.', 'is sleeping', ['sleeps', 'is sleeping'], 3, '»Look!« zeigt: Es passiert gerade. Present progressive.'], ['My dad usually ___ to work.', 'cycles', ['cycles', 'is cycling'], 3, '»usually« heißt: normalerweise. Simple present.'],
  ['Be quiet! Mum ___ on the phone.', 'is talking', ['talks', 'is talking'], 3, '»Be quiet!« zeigt: Es passiert jetzt. Present progressive.'], ['We never ___ fish.', 'eat', ['eat', 'are eating'], 3, '»never« beschreibt eine Gewohnheit. Simple present.'], ['Right now they ___ a film.', 'are watching', ['watch', 'are watching'], 3, '»Right now« heißt: gerade jetzt. Present progressive.'],
  ['She often ___ books.', 'reads', ['reads', 'is reading'], 3, '»often« beschreibt eine Gewohnheit. Simple present.'], ['Listen! Someone ___ at the door.', 'is knocking', ['knocks', 'is knocking'], 3, '»Listen!« zeigt: Es passiert gerade. Present progressive.'], ['On Fridays we ___ football.', 'play', ['play', 'are playing'], 3, '»On Fridays« heißt: jeden Freitag. Simple present.'],
  ['At the moment I ___ a letter.', 'am writing', ['write', 'am writing'], 3, '»At the moment« heißt: gerade. Present progressive.'], ['Tom always ___ his bike to school.', 'rides', ['rides', 'is riding'], 3, '»always« beschreibt eine Gewohnheit. Simple present.'], ['Look! It ___.', 'is snowing', ['snows', 'is snowing'], 3, '»Look!« zeigt: Es passiert gerade. Present progressive.'],
  ['They ___ in the sea.', 'are swimming', ['are swimming', 'is swimming', 'swimming'], 1, 'Mit they: are + -ing.'], ['I ___ a book.', 'am reading', ['am reading', 'is reading', 'reading'], 1, 'Mit I: am + -ing.'], ['The cat ___ milk.', 'is drinking', ['is drinking', 'are drinking', 'drinking'], 1, '»The cat« ist »it«: is + -ing.'],
  ['We ___ a sandcastle.', 'are building', ['are building', 'is building', 'building'], 1, 'Mit we: are + -ing.'], ['Dad ___ the car.', 'is washing', ['is washing', 'are washing', 'washing'], 1, '»Dad« ist »he«: is + -ing.'], ['The boys ___ football.', 'are playing', ['are playing', 'is playing', 'playing'], 1, '»The boys« sind »they«: are + -ing.'],
  ['She ___ her room.', 'is cleaning', ['is cleaning', 'are cleaning', 'cleaning'], 1, 'Mit she: is + -ing.'], ['I ___ to music.', 'am listening', ['am listening', 'is listening', 'listening'], 1, 'Mit I: am + -ing.'], ['You ___ very well today.', 'are singing', ['are singing', 'is singing', 'singing'], 1, 'Mit you: are + -ing.'],
  ['It ___ outside.', 'is raining', ['is raining', 'are raining', 'raining'], 1, 'Mit it: is + -ing.'], ['The children ___ pictures.', 'are drawing', ['are drawing', 'is drawing', 'drawing'], 1, '»The children« sind »they«: are + -ing.'], ['Grandma ___ a cake.', 'is baking', ['is baking', 'are baking', 'baking'], 1, '»Grandma« ist »she«: is + -ing.'],
  ['We ___ a game.', 'are playing', ['are playing', 'is playing', 'playing'], 1, 'Mit we: are + -ing.'], ['Lisa ___ her grandma.', 'is calling', ['is calling', 'are calling', 'calling'], 1, '»Lisa« ist »she«: is + -ing.'], ['The ducks ___ on the lake.', 'are swimming', ['are swimming', 'is swimming', 'swimming'], 1, '»The ducks« sind »they«: are + -ing.']
];
const ING = [['swim', 'swimming', ['swiming', 'swimeing']], ['run', 'running', ['runing', 'runeing']], ['sit', 'sitting', ['siting', 'siteing']], ['make', 'making', ['makeing', 'makking']], ['write', 'writing', ['writeing', 'writting']], ['dance', 'dancing', ['danceing', 'dancting']], ['play', 'playing', ['plaing', 'playying']], ['read', 'reading', ['readding', 'reeding']], ['ride', 'riding', ['rideing', 'ridding']], ['get', 'getting', ['geting', 'geeting']], ['stop', 'stopping', ['stoping', 'stopeing']], ['come', 'coming', ['comeing', 'comming']], ['lie', 'lying', ['lieing', 'liing']],
  ['take', 'taking', ['takeing', 'takking']], ['shop', 'shopping', ['shoping', 'shopeing']], ['jump', 'jumping', ['jumpping', 'jumpeing']], ['have', 'having', ['haveing', 'havving']], ['begin', 'beginning', ['begining', 'begineing']], ['cut', 'cutting', ['cuting', 'cuteing']],
  ['live', 'living', ['liveing', 'livving']], ['sing', 'singing', ['singging', 'singeing']], ['hit', 'hitting', ['hiting', 'hiteing']], ['give', 'giving', ['giveing', 'givving']], ['die', 'dying', ['dieing', 'diing']], ['clap', 'clapping', ['claping', 'clapeing']],
  ['walk', 'walking', ['walkking', 'walkeing']], ['plan', 'planning', ['planing', 'planeing']], ['use', 'using', ['useing', 'ussing']], ['eat', 'eating', ['eatting', 'eateing']], ['study', 'studying', ['studing', 'studiing']],
  ['stay', 'staying', ['staing', 'stayying']], ['help', 'helping', ['helpping', 'helpeing']], ['smile', 'smiling', ['smileing', 'smilling']], ['drive', 'driving', ['driveing', 'drivving']], ['put', 'putting', ['puting', 'puteing']], ['swim', 'swimming', ['swiming', 'swimmeing']],
  ['tie', 'tying', ['tieing', 'tiing']], ['wait', 'waiting', ['waitting', 'waiteing']], ['hope', 'hoping', ['hopeing', 'hopping']], ['travel', 'travelling', ['traveling', 'travelleing']], ['skate', 'skating', ['skateing', 'skatting']], ['drop', 'dropping', ['droping', 'dropeing']]
];
G.progressive = d => {
  if (d === 2 || d === 3 && rnd(0, 2) === 0) { const [v, a, w] = pick(ING); return mc(`Wie heißt die -ing-Form von »${v}«?`, shuffle([a, ...w]), a, v.endsWith('e') && !v.endsWith('ie') ? `Das stumme e fällt weg: ${v} → ${a}.` : v.endsWith('ie') ? `Aus -ie wird -y: ${v} → ${a}.` : a.length - v.length === 4 ? `Nach kurzem betontem Vokal wird der letzte Buchstabe verdoppelt: ${v} → ${a}.` : `Einfach -ing anhängen: ${v} → ${a}.`, { say: a, sayLang: 'en-GB', sayAfter: true, hint: 'Endet das Wort auf ein stummes e, fällt es weg. Nach kurzem Vokal und einem Konsonanten wird verdoppelt: run → running.' }); }
  const [s, a, o, , ex] = pick(PROG.filter(x => d === 3 ? x[3] === 3 || rnd(0, 2) === 0 : x[3] === 1));
  return mc('Welche Form passt?', o, a, ex, { ctx: s.replace('___', '<span class="gap">___</span>'), ctxHtml: true, say: s.replace('___', a), sayLang: 'en-GB', sayAfter: true, hint: d === 3 ? 'Achte auf Signalwörter: now, Look!, Listen! → gerade (am/is/are + -ing). every, usually, often, never → immer wieder (simple present).' : 'Present progressive: am, is oder are plus Verb mit -ing. I → am, he/she/it → is, we/you/they → are.' });
};

// ================= Sachunterricht =================
const KQ = [
  ['Welches Organ pumpt das Blut durch den Körper?', 'Herz', ['Herz', 'Lunge', 'Magen', 'Leber'], 1, 'Das Herz ist ein Muskel und pumpt ohne Pause.'],
  ['Mit welchem Organ atmen wir?', 'Lunge', ['Lunge', 'Herz', 'Magen', 'Niere'], 1, 'In der Lunge kommt Sauerstoff aus der Luft ins Blut.'],
  ['Welches Organ steuert den ganzen Körper?', 'Gehirn', ['Gehirn', 'Herz', 'Magen', 'Lunge'], 1, 'Das Gehirn empfängt Nachrichten über die Nerven und schickt Befehle zurück.'],
  ['Wie viele Sinne zählt man meistens?', '5', ['3', '4', '5', '7'], 1, 'Sehen, Hören, Riechen, Schmecken, Tasten.'],
  ['Mit welchem Sinnesorgan riechen wir?', 'Nase', ['Nase', 'Zunge', 'Ohr', 'Haut'], 1, 'Die Nase riecht – und hilft auch beim Schmecken.'],
  ['Wohin gelangt das Essen, nachdem wir es geschluckt haben?', 'in den Magen', ['in den Magen', 'in die Lunge', 'ins Herz', 'in die Niere'], 1, 'Durch die Speiseröhre rutscht es in den Magen.'],
  ['Wie oft am Tag sollte man die Zähne putzen?', 'zweimal', ['einmal pro Woche', 'einmal', 'zweimal', 'zehnmal'], 1, 'Morgens und abends, jeweils etwa zwei Minuten.'],
  ['Wovon sollte man am wenigsten essen?', 'Süßigkeiten', ['Süßigkeiten', 'Gemüse', 'Obst', 'Vollkornbrot'], 1, 'Süßigkeiten stehen ganz oben in der Ernährungspyramide: wenig davon.'],
  ['Welches Lebensmittel hat besonders viel Vitamin C?', 'Orange', ['Orange', 'Butter', 'Nudeln', 'Zucker'], 1, 'Zitrusfrüchte, Paprika und Kiwis haben viel Vitamin C.'],
  ['Was schützt das Gehirn?', 'der Schädel', ['der Schädel', 'die Rippen', 'das Becken', 'die Wirbelsäule'], 2, 'Der Schädel ist eine feste Knochenkapsel um das Gehirn.'],
  ['Was schützt Herz und Lunge?', 'der Brustkorb', ['der Brustkorb', 'der Schädel', 'das Becken', 'die Kniescheibe'], 2, 'Die Rippen bilden zusammen den Brustkorb.'],
  ['Wie heißt eine bewegliche Verbindung zwischen zwei Knochen?', 'Gelenk', ['Gelenk', 'Sehne', 'Muskel', 'Nerv'], 2, 'Knie, Ellbogen und Schulter sind Gelenke.'],
  ['Wie viele Milchzähne hat ein Kind?', '20', ['16', '20', '28', '32'], 2, 'Das Milchgebiss hat 20 Zähne, das Erwachsenengebiss bis zu 32.'],
  ['Wo kann man den Puls gut fühlen?', 'am Handgelenk', ['am Handgelenk', 'am Ellbogen', 'an der Nase', 'am Knie'], 2, 'Am Handgelenk und am Hals liegen Adern dicht unter der Haut.'],
  ['Wovon sollte man am meisten zu sich nehmen?', 'Wasser', ['Wasser', 'Fleisch', 'Käse', 'Kuchen'], 2, 'Getränke wie Wasser bilden die Basis der Ernährungspyramide.'],
  ['Welche Röhre führt vom Mund zum Magen?', 'Speiseröhre', ['Speiseröhre', 'Luftröhre', 'Ader', 'Darm'], 2, 'Die Speiseröhre transportiert das Essen in den Magen.'],
  ['Was passiert mit der Pupille im Dunkeln?', 'Sie wird größer.', ['Sie wird größer.', 'Sie wird kleiner.', 'Sie bleibt gleich.', 'Sie verschwindet.'], 3, 'Eine große Pupille lässt mehr Licht ins Auge.'],
  ['Welches ist das größte Organ des Menschen?', 'die Haut', ['die Haut', 'das Herz', 'die Leber', 'das Gehirn'], 3, 'Die Haut bedeckt den ganzen Körper – bei Erwachsenen fast zwei Quadratmeter.'],
  ['Welcher ist der längste Knochen?', 'Oberschenkelknochen', ['Oberschenkelknochen', 'Schienbein', 'Oberarmknochen', 'Rippe'], 3, 'Der Oberschenkelknochen ist der längste und stärkste Knochen.'],
  ['Wie viele Knochen hat ein Erwachsener ungefähr?', '206', ['106', '206', '306', '506'], 3, 'Etwa 206. Babys haben mehr, manche wachsen später zusammen.'],
  ['Was verbindet Muskeln mit Knochen?', 'Sehnen', ['Sehnen', 'Nerven', 'Adern', 'Gelenke'], 3, 'Sehnen sind feste Bänder zwischen Muskel und Knochen.'],
  ['Wo nimmt der Körper die meisten Nährstoffe aus der Nahrung auf?', 'im Dünndarm', ['im Dünndarm', 'im Mund', 'in der Speiseröhre', 'in der Lunge'], 3, 'Der Dünndarm ist mehrere Meter lang und nimmt die Nährstoffe ins Blut auf.'],
  ['Wo sitzt der Gleichgewichtssinn?', 'im Ohr', ['im Ohr', 'in der Nase', 'im Fuß', 'im Bauch'], 3, 'Im Innenohr gibt es kleine Bogengänge für das Gleichgewicht.'],
  ['Wie viel Blut hat ein Erwachsener ungefähr?', 'etwa 5 Liter', ['etwa 1 Liter', 'etwa 5 Liter', 'etwa 20 Liter', 'etwa 50 Liter'], 3, 'Ein Erwachsener hat ungefähr fünf bis sechs Liter Blut.'],
['Mit welchem Sinnesorgan hören wir?', 'Ohr', ['Ohr', 'Auge', 'Nase', 'Zunge'], 1, 'Die Ohren fangen Schall auf.'],
  ['Mit welchem Sinnesorgan schmecken wir?', 'Zunge', ['Zunge', 'Ohr', 'Haut', 'Auge'], 1, 'Auf der Zunge sitzen die Geschmacksknospen.'],
  ['Womit spüren wir Wärme und Kälte?', 'mit der Haut', ['mit der Haut', 'mit den Ohren', 'mit den Augen', 'mit der Nase'], 1, 'In der Haut sitzen viele Fühler für Wärme, Kälte, Druck und Schmerz.'],
  ['Wo sitzt das Herz?', 'im Brustkorb', ['im Brustkorb', 'im Bauch', 'im Kopf', 'im Bein'], 1, 'Das Herz liegt im Brustkorb, etwas links von der Mitte.'],
  ['Wie viele Stunden Schlaf brauchen Kinder ungefähr?', '9 bis 11 Stunden', ['3 bis 4 Stunden', '5 bis 6 Stunden', '9 bis 11 Stunden', '15 bis 16 Stunden'], 1, 'Kinder in deinem Alter brauchen etwa neun bis elf Stunden Schlaf.'],
  ['Was solltest du vor dem Essen tun?', 'Hände waschen', ['Hände waschen', 'Zähne putzen', 'Haare kämmen', 'Schuhe ausziehen'], 1, 'Beim Händewaschen spülst du Krankheitserreger weg.'],
  ['Was passiert mit dem Herzschlag, wenn du rennst?', 'Er wird schneller.', ['Er wird schneller.', 'Er wird langsamer.', 'Er hört auf.', 'Er bleibt gleich.'], 1, 'Die Muskeln brauchen mehr Sauerstoff, also pumpt das Herz schneller.'],
  ['Woraus besteht das Skelett?', 'aus Knochen', ['aus Knochen', 'aus Muskeln', 'aus Haut', 'aus Blut'], 1, 'Das Skelett ist das Gerüst aus Knochen, das den Körper stützt.'],
  ['Wie viele Zähne hat ein Erwachsener normalerweise?', '32', ['20', '24', '32', '40'], 2, 'Erwachsene haben 32 Zähne, Kinder im Milchgebiss 20.'],
  ['Wie viele Milchzähne haben Kinder?', '20', ['10', '20', '28', '32'], 2, 'Das Milchgebiss hat 20 Zähne.'],
  ['Was transportiert das Blut im Körper?', 'Sauerstoff und Nährstoffe', ['Sauerstoff und Nährstoffe', 'nur Wasser', 'Luft', 'Knochen'], 2, 'Das Blut bringt Sauerstoff und Nährstoffe zu allen Zellen.'],
  ['Welches Organ reinigt das Blut und bildet Urin?', 'die Nieren', ['die Nieren', 'die Lunge', 'der Magen', 'das Herz'], 2, 'Die Nieren filtern das Blut; daraus entsteht Urin.'],
  ['Was passiert beim Einatmen mit dem Brustkorb?', 'Er hebt und weitet sich.', ['Er hebt und weitet sich.', 'Er wird kleiner.', 'Er bleibt ganz still.', 'Er dreht sich.'], 2, 'Beim Einatmen wird der Brustkorb weiter, Luft strömt in die Lunge.'],
  ['Welches Gas atmen wir aus?', 'Kohlendioxid', ['Kohlendioxid', 'Sauerstoff', 'Helium', 'Wasserstoff'], 2, 'Wir atmen Sauerstoff ein und Kohlendioxid aus.'],
  ['Warum sollte man sich nach dem Sport dehnen und trinken?', 'Muskeln und Körper erholen sich besser.', ['Muskeln und Körper erholen sich besser.', 'Damit man schneller müde wird.', 'Damit die Knochen wachsen.', 'Das ist egal.'], 2, 'Trinken ersetzt das verschwitzte Wasser, Dehnen lockert die Muskeln.'],
  ['Wie heißt die bunte Scheibe im Auge?', 'Iris', ['Iris', 'Linse', 'Netzhaut', 'Lid'], 3, 'Die Iris gibt dem Auge seine Farbe und regelt die Pupille.'],
  ['Wo wird das Essen im Mund zuerst zerkleinert?', 'von den Zähnen', ['von den Zähnen', 'von der Zunge allein', 'im Magen', 'in der Speiseröhre'], 1, 'Die Zähne zerkleinern, der Speichel macht den Bissen weich.'],
  ['Welche Nahrungsmittel geben viel Energie zum Spielen?', 'Brot, Nudeln, Kartoffeln', ['Brot, Nudeln, Kartoffeln', 'nur Süßigkeiten', 'nur Wasser', 'Salz'], 1, 'Kohlenhydrate wie Brot und Nudeln geben lange Energie.'],
  ['Warum putzen wir uns die Zähne?', 'gegen Karies', ['gegen Karies', 'damit sie wachsen', 'damit sie länger werden', 'gegen Schnupfen'], 1, 'Zähneputzen entfernt Beläge, in denen Bakterien Karies verursachen.'],
  ['Was zeigt Fieber meistens an?', 'Der Körper wehrt sich gegen Krankheitserreger.', ['Der Körper wehrt sich gegen Krankheitserreger.', 'Man hat zu viel gegessen.', 'Man ist gewachsen.', 'Man hat zu wenig geschlafen.'], 3, 'Mit höherer Temperatur kämpft das Abwehrsystem gegen Erreger.'],
  ['Wie heißt die Röhre, durch die die Luft in die Lunge kommt?', 'Luftröhre', ['Luftröhre', 'Speiseröhre', 'Ader', 'Darm'], 2, 'Die Luftröhre führt die Atemluft zur Lunge.'],
  ['Was schützt uns vor zu viel Sonne?', 'Sonnencreme und Kleidung', ['Sonnencreme und Kleidung', 'kaltes Wasser trinken', 'schnell laufen', 'die Augen schließen'], 1, 'Sonnencreme, Mütze und Kleidung schützen die Haut vor Sonnenbrand.'],
  ['Was steuert alle Bewegungen und Gedanken?', 'das Gehirn', ['das Gehirn', 'das Herz', 'der Magen', 'die Lunge'], 1, 'Das Gehirn ist die Steuerzentrale des Körpers.'],
  ['Wie viele Finger hat ein Mensch insgesamt an beiden Händen?', '10', ['8', '10', '12', '20'], 1, 'An jeder Hand fünf Finger, zusammen zehn.'],
  ['Womit sehen wir?', 'mit den Augen', ['mit den Augen', 'mit den Ohren', 'mit der Nase', 'mit der Zunge'], 1, 'Die Augen sind unser Sehorgan.'],
  ['Womit riechen wir?', 'mit der Nase', ['mit der Nase', 'mit den Ohren', 'mit den Augen', 'mit der Haut'], 1, 'In der Nase sitzen die Riechzellen.'],
  ['Was pumpt das Blut durch den Körper?', 'das Herz', ['das Herz', 'die Lunge', 'der Magen', 'das Gehirn'], 1, 'Das Herz ist ein Muskel, der ständig pumpt.'],
  ['Womit atmen wir die Luft ein?', 'mit der Lunge', ['mit der Lunge', 'mit dem Magen', 'mit dem Herzen', 'mit der Leber'], 1, 'Die Luft gelangt durch Nase und Luftröhre in die Lunge.'],
  ['Was brauchen Muskeln, um stark zu werden?', 'Bewegung und gutes Essen', ['Bewegung und gutes Essen', 'viel Fernsehen', 'nur Schlaf', 'Süßigkeiten'], 1, 'Muskeln wachsen durch Bewegung und Eiweiß aus der Nahrung.'],
  ['Wohin gelangt das Essen nach dem Schlucken?', 'durch die Speiseröhre in den Magen', ['durch die Speiseröhre in den Magen', 'in die Lunge', 'ins Herz', 'in den Kopf'], 1, 'Die Speiseröhre führt vom Mund zum Magen.'],
  ['Wie oft sollte man am Tag Zähne putzen?', 'mindestens zweimal', ['einmal pro Woche', 'einmal im Monat', 'mindestens zweimal', 'gar nicht'], 1, 'Morgens und abends Zähneputzen schützt vor Karies.']
];
const ORGANE = [['Magen', 'Verdauung', 1], ['Darm', 'Verdauung', 1], ['Speiseröhre', 'Verdauung', 2], ['Lunge', 'Atmung', 1], ['Luftröhre', 'Atmung', 2], ['Herz', 'Blutkreislauf', 1], ['Adern', 'Blutkreislauf', 1], ['Muskeln', 'Bewegung', 1], ['Knochen', 'Bewegung', 1], ['Gelenke', 'Bewegung', 2], ['Gehirn', 'Nervensystem', 2], ['Nerven', 'Nervensystem', 2], ['Rückenmark', 'Nervensystem', 3], ['Zwerchfell', 'Atmung', 3],
  ['Leber', 'Verdauung', 3], ['Mund', 'Verdauung', 1], ['Nase', 'Atmung', 1], ['Blut', 'Blutkreislauf', 1], ['Sehnen', 'Bewegung', 3], ['Wirbelsäule', 'Bewegung', 2], ['Augen und Ohren', 'Nervensystem', 3], ['Bronchien', 'Atmung', 3], ['Venen', 'Blutkreislauf', 3]
];
G.koerper = d => {
  if (rnd(0, 2) === 0) { const [o, s] = pick(ORGANE.filter(x => x[2] <= d)); return mc(`Wozu gehört: ${o}?`, ['Verdauung', 'Atmung', 'Blutkreislauf', 'Bewegung', 'Nervensystem'], s, `${o}: ${s}.`, { say: `Wozu gehört ${o}?`, hint: 'Überlege, was dieses Körperteil macht: Essen verarbeiten, Luft holen, Blut bewegen, sich bewegen oder Nachrichten leiten?' }); }
  return quiz(KQ, d, 'Denk an deinen eigenen Körper: Wo spürst du das?');
};

const NQ = [
  ['Womit nimmt eine Pflanze Wasser aus dem Boden auf?', 'mit den Wurzeln', ['mit den Wurzeln', 'mit den Blättern', 'mit der Blüte', 'mit den Samen'], 1, 'Die Wurzeln halten die Pflanze fest und saugen Wasser und Nährstoffe auf.'],
  ['Wer bestäubt viele Blüten?', 'Bienen und andere Insekten', ['Bienen und andere Insekten', 'Regenwürmer', 'Fische', 'Maulwürfe'], 1, 'Insekten tragen Blütenstaub von Blüte zu Blüte.'],
  ['Bei wie viel Grad gefriert Wasser?', '0 °C', ['0 °C', '10 °C', '50 °C', '100 °C'], 1, 'Bei 0 °C wird Wasser zu Eis.'],
  ['Bei wie viel Grad kocht Wasser?', '100 °C', ['0 °C', '37 °C', '100 °C', '200 °C'], 1, 'Bei 100 °C kocht Wasser und wird zu Wasserdampf.'],
  ['Was wird aus Wasser, wenn es verdunstet?', 'Wasserdampf', ['Wasserdampf', 'Eis', 'Salz', 'Schnee'], 1, 'Verdunstetes Wasser steigt als unsichtbarer Wasserdampf auf.'],
  ['Wie nennt man ein Tier, das nur Pflanzen frisst?', 'Pflanzenfresser', ['Pflanzenfresser', 'Fleischfresser', 'Allesfresser', 'Zersetzer'], 1, 'Reh, Hase und Kuh fressen nur Pflanzen.'],
  ['Gras → Hase → ? Wer frisst in dieser Nahrungskette den Hasen?', 'Fuchs', ['Fuchs', 'Schnecke', 'Reh', 'Biene'], 1, 'Der Fuchs jagt Hasen.'],
  ['Welches Gas geben Pflanzen an die Luft ab?', 'Sauerstoff', ['Sauerstoff', 'Kohlendioxid', 'Rauch', 'Helium'], 2, 'Pflanzen geben Sauerstoff ab, den wir zum Atmen brauchen.'],
  ['Wo stellt eine Pflanze mit Sonnenlicht ihre Nahrung her?', 'in den Blättern', ['in den Blättern', 'in den Wurzeln', 'in der Erde', 'in den Samen'], 2, 'Das grüne Blattgrün nutzt Sonnenlicht, um Nahrung herzustellen.'],
  ['Woraus entwickelt sich die Frucht mit den Samen?', 'aus der Blüte', ['aus der Blüte', 'aus der Wurzel', 'aus dem Stängel', 'aus dem Blatt'], 2, 'Nach der Bestäubung wächst aus der Blüte die Frucht.'],
  ['Wer steht am Anfang jeder Nahrungskette?', 'eine Pflanze', ['eine Pflanze', 'ein Raubtier', 'ein Pilz', 'der Mensch'], 2, 'Pflanzen bauen ihre Nahrung selbst aus Sonnenlicht.'],
  ['Woran erkennt man das Alter eines gefällten Baumes?', 'an den Jahresringen', ['an den Jahresringen', 'an der Höhe', 'an den Blättern', 'an der Rinde'], 2, 'Jedes Jahr wächst ein neuer Ring.'],
  ['Was bildet sich, wenn Wasserdampf aufsteigt und abkühlt?', 'Wolken', ['Wolken', 'Wind', 'Sand', 'Blitze'], 2, 'Abgekühlter Wasserdampf wird zu feinen Tröpfchen: Wolken.'],
  ['Welche Pflanze blüht schon im Vorfrühling, oft noch im Schnee?', 'Schneeglöckchen', ['Schneeglöckchen', 'Sonnenblume', 'Rose', 'Kürbis'], 2, 'Schneeglöckchen sind Frühblüher.'],
  ['Welches Tier hält einen echten Winterschlaf?', 'Igel', ['Igel', 'Reh', 'Fuchs', 'Amsel'], 2, 'Der Igel schläft den ganzen Winter, sein Herz schlägt dann sehr langsam.'],
  ['Welcher Vogel zieht im Winter in den Süden?', 'Storch', ['Storch', 'Spatz', 'Amsel', 'Meise'], 2, 'Störche fliegen bis nach Afrika.'],
  ['Wie heißt der Vorgang, bei dem Pflanzen mit Licht Nahrung herstellen?', 'Fotosynthese', ['Fotosynthese', 'Verdunstung', 'Bestäubung', 'Keimung'], 3, 'Bei der Fotosynthese entsteht aus Wasser, Kohlendioxid und Licht Zucker und Sauerstoff.'],
  ['Welches Gas nehmen Pflanzen aus der Luft auf?', 'Kohlendioxid', ['Kohlendioxid', 'Sauerstoff', 'Stickstoff', 'Helium'], 3, 'Pflanzen nehmen Kohlendioxid auf und geben Sauerstoff ab.'],
  ['Wie nennt man es, wenn Wasserdampf wieder zu Wasser wird?', 'Kondensieren', ['Kondensieren', 'Verdunsten', 'Schmelzen', 'Gefrieren'], 3, 'Am kalten Spiegel kondensiert der Dampf zu Tropfen.'],
  ['Welcher Nadelbaum verliert im Herbst seine Nadeln?', 'Lärche', ['Lärche', 'Fichte', 'Tanne', 'Kiefer'], 3, 'Die Lärche ist der einzige heimische Nadelbaum, der im Herbst kahl wird.'],
  ['Welche Waldschicht liegt direkt über der Krautschicht?', 'Strauchschicht', ['Strauchschicht', 'Moosschicht', 'Baumschicht', 'Wurzelschicht'], 3, 'Von unten: Wurzel-, Moos-, Kraut-, Strauch-, Baumschicht.'],
  ['Wer zersetzt Laub zu neuer Erde?', 'Regenwürmer', ['Regenwürmer', 'Eichhörnchen', 'Spechte', 'Rehe'], 3, 'Regenwürmer, Asseln und Pilze machen aus Laub fruchtbaren Boden.'],
  ['Warum kann das Schneeglöckchen so früh blühen?', 'Seine Zwiebel speichert Nährstoffe.', ['Seine Zwiebel speichert Nährstoffe.', 'Es braucht kein Wasser.', 'Es wächst nur nachts.', 'Es hat keine Wurzeln.'], 3, 'Die Zwiebel ist ein Vorrat aus dem letzten Jahr.'],
  ['Was braucht ein Samen zum Keimen?', 'Wasser und Wärme', ['Wasser und Wärme', 'nur Dunkelheit', 'Salz', 'Eis'], 1, 'Mit Wasser und Wärme beginnt ein Samen zu keimen.'],
  ['Welches Tier baut Dämme in Flüssen?', 'der Biber', ['der Biber', 'der Fuchs', 'der Igel', 'das Reh'], 1, 'Biber fällen Bäume und stauen damit Bäche.'],
  ['Was machen Igel im Winter?', 'Sie halten Winterschlaf.', ['Sie halten Winterschlaf.', 'Sie fliegen nach Süden.', 'Sie wechseln die Farbe.', 'Sie bauen Dämme.'], 1, 'Igel schlafen den Winter über in einem Nest aus Laub.'],
  ['Wohin fliegen viele Zugvögel im Herbst?', 'in den warmen Süden', ['in den warmen Süden', 'an den Nordpol', 'auf den Mond', 'nirgendwohin'], 1, 'Störche und Schwalben fliegen im Herbst nach Afrika.'],
  ['Woraus entsteht ein Schmetterling?', 'aus einer Raupe', ['aus einer Raupe', 'aus einer Kaulquappe', 'aus einer Blüte', 'aus einem Samen'], 1, 'Ei, Raupe, Puppe, Schmetterling.'],
  ['Woraus wird ein Frosch?', 'aus einer Kaulquappe', ['aus einer Kaulquappe', 'aus einer Raupe', 'aus einer Puppe', 'aus einem Samen'], 1, 'Aus dem Laich schlüpfen Kaulquappen, die zu Fröschen werden.'],
  ['Was frisst ein Regenwurm?', 'abgestorbene Blätter', ['abgestorbene Blätter', 'Insekten', 'Mäuse', 'Steine'], 2, 'Regenwürmer fressen Pflanzenreste und machen daraus fruchtbare Erde.'],
  ['Wie nennt man Tiere ohne Wirbelsäule, zum Beispiel Insekten?', 'Wirbellose', ['Wirbellose', 'Säugetiere', 'Reptilien', 'Amphibien'], 2, 'Insekten, Spinnen und Würmer haben keine Wirbelsäule.'],
  ['Wie viele Beine hat ein Insekt?', '6', ['4', '6', '8', '10'], 2, 'Insekten haben sechs Beine, Spinnen acht.'],
  ['Wie viele Beine hat eine Spinne?', '8', ['4', '6', '8', '10'], 2, 'Spinnen haben acht Beine und sind keine Insekten.'],
  ['Was passiert mit Wasser bei 0 Grad Celsius?', 'Es gefriert zu Eis.', ['Es gefriert zu Eis.', 'Es kocht.', 'Es verdunstet sofort.', 'Es wird zu Salz.'], 2, 'Bei 0 °C gefriert Wasser.'],
  ['Bei wie viel Grad Celsius kocht Wasser?', '100', ['50', '80', '100', '200'], 2, 'Auf Meereshöhe kocht Wasser bei 100 °C.'],
  ['Wie nennt man es, wenn Wasser zu Dampf wird?', 'Verdunsten', ['Verdunsten', 'Gefrieren', 'Schmelzen', 'Keimen'], 2, 'Wasser verdunstet und steigt als Dampf auf.'],
  ['Woraus entstehen Wolken?', 'aus winzigen Wassertröpfchen', ['aus winzigen Wassertröpfchen', 'aus Rauch', 'aus Staub allein', 'aus Watte'], 2, 'Wasserdampf kühlt ab und bildet Tröpfchen – das sind Wolken.'],
  ['Wie nennt man den Kreislauf von Verdunsten, Wolken und Regen?', 'Wasserkreislauf', ['Wasserkreislauf', 'Blutkreislauf', 'Jahreskreis', 'Nahrungskette'], 3, 'Wasser verdunstet, bildet Wolken, regnet ab und fließt zurück ins Meer.'],
  ['Wie nennt man die Reihe »Gras → Hase → Fuchs«?', 'Nahrungskette', ['Nahrungskette', 'Wasserkreislauf', 'Stammbaum', 'Jahreszeit'], 3, 'Jedes Glied wird vom nächsten gefressen.'],
  ['Warum verlieren Laubbäume im Herbst ihre Blätter?', 'um im Winter Wasser zu sparen', ['um im Winter Wasser zu sparen', 'weil sie krank sind', 'weil der Wind sie abreißt', 'damit Vögel nisten können'], 3, 'Über die Blätter würde zu viel Wasser verloren gehen, wenn der Boden gefroren ist.'],
  ['Welche Schicht im Wald liegt ganz unten?', 'die Moosschicht', ['die Moosschicht', 'die Krautschicht', 'die Strauchschicht', 'die Baumschicht'], 3, 'Von unten: Moos, Kräuter, Sträucher, Bäume.'],
  ['Was ist ein Pilz?', 'weder Tier noch Pflanze', ['weder Tier noch Pflanze', 'eine Pflanze', 'ein Tier', 'ein Stein'], 3, 'Pilze bilden ein eigenes Reich: Sie haben kein Blattgrün.'],
  ['Welcher Stoff macht Blätter grün?', 'Blattgrün (Chlorophyll)', ['Blattgrün (Chlorophyll)', 'Zucker', 'Wasser', 'Sauerstoff'], 3, 'Das Blattgrün fängt das Sonnenlicht ein.']
];
const BAEUME = [['Eiche', 'Laubbaum'], ['Buche', 'Laubbaum'], ['Esche', 'Laubbaum'], ['Birke', 'Laubbaum'], ['Linde', 'Laubbaum'], ['Kastanie', 'Laubbaum'], ['Fichte', 'Nadelbaum'], ['Kiefer', 'Nadelbaum'], ['Tanne', 'Nadelbaum'], ['Lärche', 'Nadelbaum'], ['Eibe', 'Nadelbaum'],
  ['Ahorn', 'Laubbaum'], ['Pappel', 'Laubbaum'], ['Weide', 'Laubbaum'], ['Erle', 'Laubbaum'], ['Douglasie', 'Nadelbaum'], ['Zeder', 'Nadelbaum']
];
const FRESSER = [['das Reh', 'Pflanzenfresser', 1], ['der Hase', 'Pflanzenfresser', 1], ['die Kuh', 'Pflanzenfresser', 1], ['der Wolf', 'Fleischfresser', 1], ['die Eule', 'Fleischfresser', 1], ['der Luchs', 'Fleischfresser', 2], ['das Wildschwein', 'Allesfresser', 2], ['der Braunbär', 'Allesfresser', 2], ['der Dachs', 'Allesfresser', 3], ['die Raupe', 'Pflanzenfresser', 2], ['der Marienkäfer', 'Fleischfresser', 3], ['die Spinne', 'Fleischfresser', 2], ['der Mensch', 'Allesfresser', 2],
  ['der Fuchs', 'Allesfresser', 3], ['die Ziege', 'Pflanzenfresser', 1], ['das Pferd', 'Pflanzenfresser', 1], ['der Adler', 'Fleischfresser', 1], ['der Hai', 'Fleischfresser', 1], ['das Eichhörnchen', 'Allesfresser', 3], ['der Igel', 'Fleischfresser', 3], ['die Schnecke', 'Pflanzenfresser', 2], ['der Biber', 'Pflanzenfresser', 2], ['der Löwe', 'Fleischfresser', 1], ['die Amsel', 'Allesfresser', 3], ['der Elefant', 'Pflanzenfresser', 1], ['das Schwein', 'Allesfresser', 2], ['der Frosch', 'Fleischfresser', 2]
];
G.natur = d => {
  const t = rnd(0, 3);
  if (t === 0) { const [b, k] = pick(BAEUME); return mc(`Ist die ${b} ein Laubbaum oder ein Nadelbaum?`, ['Laubbaum', 'Nadelbaum'], k, `Die ${b} ist ein ${k}.${b === 'Lärche' ? ' Sie wirft als einziger Nadelbaum im Herbst ihre Nadeln ab.' : ''}`, { say: `Ist die ${b} ein Laubbaum oder ein Nadelbaum?`, hint: 'Hat der Baum breite Blätter oder schmale Nadeln?' }); }
  if (t === 1) { const [a, k] = pick(FRESSER.filter(x => x[2] <= d)); const A = a[0].toUpperCase() + a.slice(1); return mc(`${A}: Pflanzenfresser, Fleischfresser oder Allesfresser?`, ['Pflanzenfresser', 'Fleischfresser', 'Allesfresser'], k, `${A} ist ein ${k}.`, { say: `${A}: Pflanzenfresser, Fleischfresser oder Allesfresser?`, hint: 'Frisst das Tier nur Pflanzen, nur andere Tiere oder beides?' }); }
  return quiz(NQ, d, 'Denk an einen Spaziergang im Wald oder an einen Topf mit Wasser auf dem Herd.');
};

const LAENDER = [['Bayern', 'München', 1], ['Berlin', 'Berlin', 1], ['Hamburg', 'Hamburg', 1], ['Bremen', 'Bremen', 1], ['Sachsen', 'Dresden', 1], ['Baden-Württemberg', 'Stuttgart', 1], ['Niedersachsen', 'Hannover', 1], ['Schleswig-Holstein', 'Kiel', 2], ['Hessen', 'Wiesbaden', 2], ['Nordrhein-Westfalen', 'Düsseldorf', 2], ['Thüringen', 'Erfurt', 2], ['Brandenburg', 'Potsdam', 2], ['Rheinland-Pfalz', 'Mainz', 3], ['Saarland', 'Saarbrücken', 3], ['Sachsen-Anhalt', 'Magdeburg', 3], ['Mecklenburg-Vorpommern', 'Schwerin', 3]];
const NACHBARN = ['Dänemark', 'Polen', 'Tschechien', 'Österreich', 'Schweiz', 'Frankreich', 'Luxemburg', 'Belgien', 'Niederlande'];
const DQ = [
  ['Wie viele Bundesländer hat Deutschland?', '16', ['12', '14', '16', '20'], 1, 'Deutschland hat 16 Bundesländer.'],
  ['Wie heißt die Hauptstadt Deutschlands?', 'Berlin', ['Berlin', 'Bonn', 'Hamburg', 'München'], 1, 'Berlin ist Hauptstadt und zugleich ein Bundesland.'],
  ['Wie heißt der höchste Berg Deutschlands?', 'Zugspitze', ['Zugspitze', 'Brocken', 'Feldberg', 'Watzmann'], 1, 'Die Zugspitze liegt in Bayern an der Grenze zu Österreich.'],
  ['An welche Meere grenzt Deutschland?', 'Nordsee und Ostsee', ['Nordsee und Ostsee', 'Mittelmeer', 'Atlantik und Pazifik', 'Schwarzes Meer'], 1, 'Im Norden liegen Nordsee und Ostsee.'],
  ['Welcher Fluss hat den längsten Lauf durch Deutschland?', 'Rhein', ['Rhein', 'Elbe', 'Main', 'Spree'], 2, 'Der Rhein fließt rund 865 Kilometer durch Deutschland.'],
  ['In welches Meer fließt die Elbe?', 'Nordsee', ['Nordsee', 'Ostsee', 'Mittelmeer', 'Schwarzes Meer'], 2, 'Die Elbe mündet bei Cuxhaven in die Nordsee.'],
  ['Welches Bundesland ist das größte?', 'Bayern', ['Bayern', 'Niedersachsen', 'Hessen', 'Sachsen'], 2, 'Bayern ist flächenmäßig das größte Bundesland.'],
  ['Welcher See liegt an der Grenze zu Österreich und der Schweiz?', 'Bodensee', ['Bodensee', 'Müritz', 'Chiemsee', 'Steinhuder Meer'], 2, 'Der Bodensee ist der größte See am Rand Deutschlands.'],
  ['In welchem Meer liegt die Insel Rügen?', 'Ostsee', ['Ostsee', 'Nordsee', 'Bodensee', 'Mittelmeer'], 2, 'Rügen ist Deutschlands größte Insel und liegt in der Ostsee.'],
  ['Welches Bundesland liegt ganz im Norden?', 'Schleswig-Holstein', ['Schleswig-Holstein', 'Bayern', 'Hessen', 'Saarland'], 2, 'Schleswig-Holstein grenzt an Dänemark.'],
  ['Welche drei Bundesländer sind Stadtstaaten?', 'Berlin, Hamburg, Bremen', ['Berlin, Hamburg, Bremen', 'Berlin, München, Köln', 'Hamburg, Kiel, Hannover', 'Bremen, Dresden, Mainz'], 3, 'Berlin, Hamburg und Bremen sind Stadt und Land zugleich.'],
  ['Welches ist das kleinste Bundesland?', 'Bremen', ['Bremen', 'Saarland', 'Berlin', 'Hamburg'], 3, 'Bremen (mit Bremerhaven) ist das kleinste Bundesland.'],
  ['Wie viele Nachbarländer hat Deutschland?', '9', ['5', '7', '9', '12'], 3, 'Dänemark, Polen, Tschechien, Österreich, Schweiz, Frankreich, Luxemburg, Belgien, Niederlande.'],
  ['In welches Meer fließt die Donau?', 'Schwarzes Meer', ['Schwarzes Meer', 'Nordsee', 'Ostsee', 'Mittelmeer'], 3, 'Die Donau fließt nach Osten bis ins Schwarze Meer.'],
  ['Wie hoch ist die Zugspitze ungefähr?', '2 962 m', ['962 m', '2 962 m', '4 810 m', '8 848 m'], 3, 'Die Zugspitze ist 2 962 Meter hoch.'],
  ['Durch welche Hauptstadt fließt die Spree?', 'Berlin', ['Berlin', 'Dresden', 'München', 'Hamburg'], 3, 'Die Spree fließt mitten durch Berlin.'],
  ['Wie heißen die Farben der deutschen Flagge?', 'Schwarz, Rot, Gold', ['Schwarz, Rot, Gold', 'Rot, Weiß, Blau', 'Blau, Gelb', 'Grün, Weiß, Rot'], 1, 'Die Flagge ist schwarz-rot-gold.'],
  ['Welcher Fluss fließt durch Hamburg?', 'Elbe', ['Elbe', 'Rhein', 'Donau', 'Main'], 1, 'Hamburg liegt an der Elbe.'],
  ['Welcher Fluss fließt durch Köln?', 'Rhein', ['Rhein', 'Elbe', 'Donau', 'Spree'], 1, 'Köln liegt am Rhein; dort steht auch der Kölner Dom.'],
  ['Welches Gebirge liegt ganz im Süden Deutschlands?', 'die Alpen', ['die Alpen', 'der Harz', 'die Rhön', 'der Schwarzwald'], 1, 'Die Alpen liegen an der Grenze zu Österreich.'],
  ['Welches Land liegt nördlich von Deutschland?', 'Dänemark', ['Dänemark', 'Polen', 'Frankreich', 'Österreich'], 1, 'Dänemark ist der einzige nördliche Nachbar.'],
  ['Welches Land liegt östlich von Deutschland?', 'Polen', ['Polen', 'Frankreich', 'Belgien', 'Niederlande'], 2, 'Im Osten grenzt Deutschland an Polen und Tschechien.'],
  ['Welches Land liegt westlich von Deutschland?', 'Frankreich', ['Frankreich', 'Polen', 'Österreich', 'Tschechien'], 2, 'Im Westen liegen Frankreich, Luxemburg, Belgien und die Niederlande.'],
  ['Wie heißt der höchste Berg im Harz?', 'Brocken', ['Brocken', 'Zugspitze', 'Feldberg', 'Wasserkuppe'], 3, 'Der Brocken ist 1 141 Meter hoch.'],
  ['Welche Inseln liegen vor der Nordseeküste?', 'die Friesischen Inseln', ['die Friesischen Inseln', 'die Kanaren', 'die Balearen', 'die Azoren'], 2, 'Zum Beispiel Sylt, Föhr, Norderney und Borkum.'],
  ['Wie heißt das Wattgebiet an der Nordsee, das bei Ebbe trockenfällt?', 'Wattenmeer', ['Wattenmeer', 'Bodensee', 'Schwarzwald', 'Lüneburger Heide'], 2, 'Das Wattenmeer ist ein Nationalpark und Weltnaturerbe.'],
  ['In welchem Bundesland liegt der Schwarzwald?', 'Baden-Württemberg', ['Baden-Württemberg', 'Bayern', 'Hessen', 'Sachsen'], 3, 'Der Schwarzwald liegt im Südwesten.'],
  ['Welcher Fluss fließt durch Frankfurt?', 'Main', ['Main', 'Rhein', 'Elbe', 'Weser'], 3, 'Frankfurt am Main heißt nach seinem Fluss.'],
  ['Durch welche Stadt fließt die Isar?', 'München', ['München', 'Köln', 'Berlin', 'Hamburg'], 3, 'Die Isar fließt durch München.'],
  ['Welches Bundesland liegt ganz im Osten?', 'Sachsen', ['Sachsen', 'Saarland', 'Bremen', 'Hessen'], 3, 'Sachsen grenzt an Polen und Tschechien.'],
  ['Wie heißt die Gegend mit vielen Seen in Mecklenburg-Vorpommern?', 'Mecklenburgische Seenplatte', ['Mecklenburgische Seenplatte', 'Allgäu', 'Eifel', 'Spreewald'], 3, 'Dort liegt auch die Müritz, der größte See ganz in Deutschland.']
];
G.deutschland = d => {
  const t = rnd(0, 3), pool = LAENDER.filter(x => x[2] <= Math.max(d, 2));
  if (t === 0) { const [l, h] = pick(pool.filter(x => x[0] !== x[1])); return mc(`Wie heißt die Hauptstadt von ${l}?`, opts(h, [...LAENDER.map(x => x[1]), 'Frankfurt', 'Köln', 'Nürnberg', 'Leipzig']), h, `${l}: Hauptstadt ${h}.${h === 'Wiesbaden' ? ' Nicht Frankfurt, auch wenn das größer ist.' : h === 'Düsseldorf' ? ' Nicht Köln, auch wenn das größer ist.' : ''}`, { say: `Wie heißt die Hauptstadt von ${l}?`, hint: 'Vorsicht: Die größte Stadt eines Landes ist nicht immer die Hauptstadt.' }); }
  if (t === 1 && d >= 2) { const [l, h] = pick(pool.filter(x => x[0] !== x[1])); return mc(`${h} ist die Hauptstadt von …`, opts(l, LAENDER.map(x => x[0])), l, `${h} ist die Hauptstadt von ${l}.`, { say: `${h} ist die Hauptstadt von welchem Bundesland?`, hint: 'Stell dir die Deutschlandkarte vor: Wo liegt die Stadt ungefähr?' }); }
  if (t === 2 && d >= 2) { const no = pick(['Italien', 'Spanien', 'Ungarn', 'Schweden', 'Norwegen', 'Slowakei']); return mc('Welches Land ist kein Nachbar Deutschlands?', shuffle([no, ...shuffle(NACHBARN).slice(0, 3)]), no, `${no} grenzt nicht an Deutschland. Die Nachbarn sind: ${NACHBARN.join(', ')}.`, { hint: 'Geh im Kopf einmal um Deutschland herum: Norden, Osten, Süden, Westen.' }); }
  return quiz(DQ, d, 'Stell dir die Deutschlandkarte vor: Meere im Norden, Alpen im Süden.');
};

// ================= Themen, Merkkarten, Fragmente =================
Object.assign(R.TOPICS, {
  brueche:      { island: 'quarz', name: 'Brüche', grade: 'Klasse 4–5', blurb: 'Anteile erkennen, vergleichen und berechnen', gen: G.brueche },
  geometrie:    { island: 'quarz', name: 'Flächen und Formen', grade: 'Klasse 4–5', blurb: 'Umfang, Fläche, Körper und Winkel', gen: G.geometrie },
  sachaufgaben: { island: 'quarz', name: 'Rechengeschichten', grade: 'Klasse 4', blurb: 'Genau lesen, Rechenweg finden, lösen', gen: G.sachaufgaben },
  satzglieder:  { island: 'tinte', name: 'Satzglieder', grade: 'Klasse 4–5', blurb: 'Subjekt, Prädikat, Objekte und Angaben', gen: G.satzglieder },
  rechtschreibung: { island: 'tinte', name: 'Rechtschreibung', grade: 'Klasse 4', blurb: 'ie, Doppelkonsonant, ss oder ß, verlängern', gen: G.rechtschreibung },
  faelle:       { island: 'tinte', name: 'Die vier Fälle', grade: 'Klasse 5', blurb: 'Nominativ, Genitiv, Dativ, Akkusativ', gen: G.faelle },
  tobe:         { island: 'wind', name: 'be und have got', grade: 'Klasse 4–5', blurb: 'I am, she is – I have got, he has got', gen: G.tobe },
  fragen:       { island: 'wind', name: 'Fragewörter', grade: 'Klasse 4–5', blurb: 'what, where, who, when, why, how', gen: G.fragen },
  progressive:  { island: 'wind', name: 'Present progressive', grade: 'Klasse 5', blurb: 'Was gerade passiert: I am reading', gen: G.progressive },
  koerper:      { island: 'wurzel', name: 'Der Körper', grade: 'Klasse 4', blurb: 'Organe, Sinne, Knochen, Ernährung', gen: G.koerper },
  natur:        { island: 'wurzel', name: 'Pflanzen und Wasser', grade: 'Klasse 4–5', blurb: 'Pflanzenteile, Wald, Nahrungsketten, Wasser', gen: G.natur },
  deutschland:  { island: 'wurzel', name: 'Deutschland', grade: 'Klasse 4', blurb: 'Bundesländer, Hauptstädte, Flüsse, Nachbarn', gen: G.deutschland }
});
R.ISLANDS.quarz.topics.push('brueche', 'geometrie', 'sachaufgaben');
R.ISLANDS.tinte.topics.push('satzglieder', 'rechtschreibung', 'faelle');
R.ISLANDS.wind.topics.push('tobe', 'fragen', 'progressive');
R.ISLANDS.wurzel.topics.push('koerper', 'natur', 'deutschland');
R.TOPIC_ORDER.push('brueche', 'geometrie', 'sachaufgaben', 'satzglieder', 'rechtschreibung', 'faelle', 'tobe', 'fragen', 'progressive', 'koerper', 'natur', 'deutschland');

Object.assign(R.CARDS, {
  brueche: ['Ein Bruch beschreibt einen Teil von einem Ganzen. Der Nenner (unten) sagt, in wie viele gleiche Teile das Ganze geteilt ist. Der Zähler (oben) sagt, wie viele Teile gemeint sind. Bei gleichem Nenner rechnet man nur mit den Zählern.',
    ['3/4: Das Ganze hat 4 Teile, 3 davon sind gemeint.', '3/4 von 20: erst 20 : 4 = 5, dann 5 · 3 = 15', '2/7 + 3/7 = 5/7 · 6/8 = 3/4 (gekürzt durch 2)']],
  geometrie: ['Der Umfang ist der Weg einmal außen herum: alle Seiten zusammen. Die Fläche sagt, wie viele Einheitsquadrate hineinpassen: beim Rechteck Länge mal Breite. Ein rechter Winkel hat 90°, kleiner ist spitz, größer stumpf.',
    ['Rechteck 5 cm × 3 cm: Umfang 5 + 3 + 5 + 3 = 16 cm', 'Fläche 5 cm · 3 cm = 15 cm²', 'Würfel: 8 Ecken, 12 Kanten, 6 Flächen']],
  sachaufgaben: ['Lies die Geschichte zweimal. Frag dich: Was ist gesucht? Welche Zahlen brauche ich – und welche nicht? Dann schreib den Rechenweg in Schritten auf und prüfe am Ende, ob die Antwort zur Frage passt.',
    ['Gesucht: Rückgeld → erst alles zusammenrechnen, dann abziehen', '27 Kinder, 4 pro Auto: 27 : 4 = 6 Rest 3 → 7 Autos', 'Das Alter eines Kindes hilft beim Murmeln-Teilen nicht.']],
  satzglieder: ['Satzglieder sind Teile des Satzes, die man gemeinsam umstellen kann. Das Subjekt findest du mit »Wer oder was?«, das Prädikat ist das Verb. Objekte findest du mit »Wen oder was?« (Akkusativ) und »Wem?« (Dativ). Angaben antworten auf »Wo?« oder »Wann?«.',
    ['Der Hund (Subjekt) bellt (Prädikat).', 'Mia schenkt ihrem Bruder (Wem?) ein Buch (Wen oder was?).', 'Am Montag (Wann?) spielen wir im Park (Wo?).']],
  rechtschreibung: ['Hör genau hin: Nach einem langen i steht meist ie, nach einem kurzen Vokal oft ein doppelter Konsonant. Nach kurzem Vokal ss, nach langem Vokal ß. Am Wortende hilft Verlängern: Hund – Hunde. Und ä oder äu schreibt man, wenn es ein verwandtes Wort mit a oder au gibt.',
    ['Biene (langes i) – Kinder (kurzes i)', 'Fluss (kurz) – Fuß (lang)', 'Berg → Berge · Bäume ← Baum']],
  faelle: ['Jedes Nomen steht in einem von vier Fällen. Du findest ihn mit einer Frage: Nominativ – Wer oder was? Genitiv – Wessen? Dativ – Wem? Akkusativ – Wen oder was? Der Fall verändert den Artikel.',
    ['Der Hund schläft. (Wer?) – Nominativ', 'Ich helfe dem Hund. (Wem?) – Dativ', 'Ich sehe den Hund. (Wen?) – Akkusativ · das Fell des Hundes (Wessen?) – Genitiv']],
  tobe: ['»to be« heißt sein: I am, he/she/it is, we/you/they are. »have got« heißt haben: I/we/you/they have got, he/she/it has got. Verneinung: isn\'t, aren\'t, haven\'t got, hasn\'t got.',
    ['I am eleven. She is my sister. They are at school.', 'I have got a cat. He has got a bike.', 'Are you ready? – Yes, I am. Has she got a pet? – No, she hasn\'t.']],
  fragen: ['Englische Fragewörter beginnen fast alle mit wh: what (was), where (wo), who (wer), when (wann), why (warum), which (welche), whose (wessen). Dazu how (wie): how old, how many, how much.',
    ['Where do you live? – In Berlin.', 'Why are you late? – Because the bus was late.', 'How old are you? – I am ten.']],
  progressive: ['Was genau jetzt passiert, sagt man mit dem present progressive: am, is oder are plus Verb mit -ing. Signalwörter sind now, right now, at the moment, Look!, Listen! Was immer wieder passiert, steht im simple present.',
    ['I am reading. She is swimming. They are playing.', 'make → making · run → running · lie → lying', 'Every day I walk to school. – Today I am going by bus.']],
  koerper: ['Herz und Adern bilden den Blutkreislauf, Lunge und Luftröhre die Atmung, Mund, Magen und Darm die Verdauung. Knochen, Muskeln und Gelenke sorgen für Bewegung. Das Gehirn steuert alles über die Nerven.',
    ['Das Herz pumpt Blut, die Lunge holt Sauerstoff.', 'Schädel schützt das Gehirn, der Brustkorb Herz und Lunge.', 'Viel trinken, viel Obst und Gemüse, wenig Süßes.']],
  natur: ['Pflanzen nehmen mit den Wurzeln Wasser auf und stellen in den Blättern mit Sonnenlicht ihre Nahrung her. Dabei geben sie Sauerstoff ab. Jede Nahrungskette beginnt mit einer Pflanze. Wasser gefriert bei 0 °C und kocht bei 100 °C.',
    ['Gras → Hase → Fuchs', 'Wasser verdunstet, steigt auf, bildet Wolken und regnet wieder ab.', 'Eiche und Buche: Laubbäume · Fichte und Kiefer: Nadelbäume']],
  deutschland: ['Deutschland hat 16 Bundesländer, die Hauptstadt ist Berlin. Im Norden liegen Nordsee und Ostsee, im Süden die Alpen mit der Zugspitze. Die größten Flüsse sind Rhein, Elbe und Donau. Deutschland hat neun Nachbarländer.',
    ['Bayern – München · Hessen – Wiesbaden · Nordrhein-Westfalen – Düsseldorf', 'Stadtstaaten: Berlin, Hamburg, Bremen', 'Die Elbe fließt in die Nordsee, die Donau ins Schwarze Meer.']]
});

Object.assign(R.FRAGMENTS, {
  brueche: { title: 'Der geteilte Anker', text: 'Im Außenposten liegt ein Anker, der in acht gleiche Stücke zerbrochen ist. Drei fehlen. Jemand hat mit Kreide daneben geschrieben: »5/8 halten noch.« Ada sagt, ein Anker, der nur zur Hälfte hält, ist gefährlicher als gar keiner – weil man ihm noch vertraut.' },
  geometrie: { title: 'Der Grundriss', text: 'Hinter einer Schublade klemmt ein Grundriss des Außenpostens. Alle Räume sind sauber vermessen, Umfang und Fläche stehen daneben. Nur ein Raum hat keine Zahlen. Er ist so gezeichnet, als hätte er gar keine Wände.' },
  sachaufgaben: { title: 'Eine Rechnung ohne Frage', text: 'Auf einem Zettel steht eine lange Rechnung: Vorräte, Tage, Personen. Das Ergebnis ist doppelt unterstrichen: 41 Tage. Darunter, kleiner: »Reicht, wenn niemand Neues kommt.« Der Zettel ist älter als du.' },
  satzglieder: { title: 'Der Satz ohne Subjekt', text: 'Im Tintenarchiv hängt ein Schild mit nur zwei Wörtern: »… wartet hier.« Wer wartet, steht nicht da. Die Stelle davor ist nicht verwischt, sondern ordentlich ausgeschabt, als hätte jemand den Namen mit Absicht entfernt.' },
  rechtschreibung: { title: 'Fehler in der Handschrift', text: 'In einem alten Kassenbuch des Archivs schreibt jemand immer »Schwunt« statt »Schwund«. Auf der letzten Seite plötzlich richtig, mit einem harten d. Daneben: »Jetzt weiß ich, wie es am Ende klingt.«' },
  faelle: { title: 'Wessen Schlüssel?', text: 'Ein Messingschlüssel mit eingravierter Schrift: »Der Schlüssel der …« Der Rest ist abgefeilt. Ada nimmt ihn in die Hand, länger als nötig, und legt ihn dann wortlos zurück in die Kiste.' },
  tobe: { title: 'I am still here', text: 'Am Mast eines gesunkenen Bootes im Windhafen ist ein Satz eingeritzt: »I am still here. We are not gone.« Die Buchstaben sind frisch. Das Boot liegt seit Jahren auf Grund.' },
  fragen: { title: 'Sechs Fragen', text: 'Auf der Rückseite einer Frachtliste stehen sechs Fragen untereinander: Who? Where? When? Why? How? What? Nur hinter einer steht eine Antwort. Hinter »Where?« hat jemand geschrieben: »Below.«' },
  progressive: { title: 'Was gerade geschieht', text: 'Das Funkgerät im Windhafen sendet nachts einen kurzen Satz, immer derselbe: »The fog is moving. The fog is moving.« Ada hat es ausgeschaltet. Am Morgen war es wieder an.' },
  koerper: { title: 'Ein Herzschlag im Holz', text: 'Wer im Wurzelwald die Hand auf die Rinde des ältesten Baumes legt, spürt etwas wie einen Puls. Langsam, ungefähr einmal pro Minute. Die alten Listen nennen den Baum »das Herz der Insel«.' },
  natur: { title: 'Kein Laub im Herbst', text: 'Im Wurzelwald fallen die Blätter nicht mehr. Sie werden grau und bleiben hängen. Ada sagt, der Wald hört auf, sich zu erneuern, sobald der Schwund in der Nähe ist. Es sieht aus, als würde er die Luft anhalten.' },
  deutschland: { title: 'Die Karte von unten', text: 'In Adas Kiste liegt neben dem Globus eine Karte mit sechzehn Ländern und vielen Flüssen. Am Rand steht in ihrer Schrift: »Von dort sind wir gekommen. Dorthin führt kein Weg mehr zurück – nur noch das, was wir gelernt haben.«' }
});
}
