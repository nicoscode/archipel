// Archipel – Logikrätsel im Leuchtturm (Denkstufen 1 bis 5)
{
const R = window.ARCH, { rnd, pick, shuffle } = R.util;
const num = (prompt, answer, explain, extra) => Object.assign({ kind: 'num', prompt, answer: String(answer), explain }, extra || {});
const mc = (prompt, options, answer, explain, extra) => Object.assign({ kind: 'mc', prompt, options, answer, explain }, extra || {});
const seqCtx = a => a.join(',  ') + ',  ?';

// 1. Zahlenfolgen
function folge(L) {
  const t = rnd(0, 2); let a = [], ex = '';
  if (L === 1) { const s = rnd(1, 20), k = rnd(2, 9) * (t === 2 && s > 40 ? -1 : 1); for (let i = 0; i < 6; i++) a.push(s + i * k); ex = `Jede Zahl ist um ${Math.abs(k)} ${k > 0 ? 'größer' : 'kleiner'}.`; }
  else if (L === 2) {
    if (t === 0) { const s = rnd(1, 5); for (let i = 0; i < 6; i++) a.push(s * 2 ** i); ex = 'Jede Zahl wird verdoppelt.'; }
    else { let v = rnd(1, 10); for (let i = 0; i < 6; i++) { a.push(v); v += i + 1; } ex = 'Der Abstand wächst jedes Mal um 1: +1, +2, +3, …'; }
  } else if (L === 3) {
    if (t === 0) { const p = rnd(3, 9), q = rnd(1, p - 1); let v = rnd(5, 20); for (let i = 0; i < 6; i++) { a.push(v); v += i % 2 ? -q : p; } ex = `Abwechselnd +${p} und −${q}.`; }
    else if (t === 1) { const o = rnd(1, 4); for (let i = o; i < o + 6; i++) a.push(i * i); ex = 'Quadratzahlen: 1·1, 2·2, 3·3, …'; }
    else { let v = rnd(1, 4); for (let i = 0; i < 6; i++) { a.push(v); v = v * 2 + 1; } ex = 'Jede Zahl mal 2, dann plus 1.'; }
  } else if (L === 4) {
    if (t === 0) { const x = rnd(1, 9), y = rnd(20, 40), dx = rnd(2, 5), dy = rnd(1, 4); for (let i = 0; i < 6; i++) a.push(i % 2 ? y - dy * ((i - 1) / 2) : x + dx * (i / 2)); ex = `Zwei Folgen ineinander: jede zweite Zahl steigt um ${dx}, die anderen fallen um ${dy}.`; }
    else if (t === 1) { let p = rnd(1, 3), q = rnd(2, 5); a = [p, q]; while (a.length < 6) a.push(a[a.length - 1] + a[a.length - 2]); ex = 'Jede Zahl ist die Summe der beiden davor.'; }
    else { let v = rnd(2, 6), d = 1; for (let i = 0; i < 6; i++) { a.push(v); v += d; d *= 2; } ex = 'Die Abstände verdoppeln sich: +1, +2, +4, +8, …'; }
  } else {
    if (t === 0) { const o = rnd(1, 4); for (let i = o; i < o + 6; i++) a.push(i * i + 1); ex = 'Quadratzahl plus 1: 2, 5, 10, 17, …'; }
    else if (t === 1) { const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]; const o = rnd(0, 5); a = P.slice(o, o + 6); ex = 'Primzahlen: Sie sind nur durch 1 und sich selbst teilbar.'; }
    else { let v = rnd(2, 5); const k = rnd(2, 3); for (let i = 0; i < 6; i++) { a.push(v); v = i % 2 ? v * k : v + k; } ex = `Abwechselnd plus ${k} und mal ${k}.`; }
  }
  const ans = a.pop();
  return num('Welche Zahl kommt als Nächstes?', ans, `${ex} Also: ${ans}.`, { ctx: seqCtx(a), kindName: 'Zahlenfolge' });
}

// 2. Was passt nicht?
const ODD = [
  [['Apfel', 'Birne', 'Kirsche', 'Karotte'], 'Karotte', 'Karotte ist ein Gemüse, die anderen sind Obst.', 1],
  [['Montag', 'Juli', 'Freitag', 'Sonntag'], 'Juli', 'Juli ist ein Monat, die anderen sind Wochentage.', 1],
  [['Tulpe', 'Rose', 'Eiche', 'Nelke'], 'Eiche', 'Die Eiche ist ein Baum, die anderen sind Blumen.', 1],
  [['Adler', 'Spatz', 'Fledermaus', 'Amsel'], 'Fledermaus', 'Die Fledermaus ist ein Säugetier, die anderen sind Vögel.', 2],
  [['Kreis', 'Dreieck', 'Würfel', 'Quadrat'], 'Würfel', 'Der Würfel ist ein Körper, die anderen sind flache Figuren.', 2],
  [['Gitarre', 'Geige', 'Trommel', 'Harfe'], 'Trommel', 'Die Trommel hat keine Saiten.', 2],
  [['Kupfer', 'Eisen', 'Gold', 'Glas'], 'Glas', 'Glas ist kein Metall.', 2],
  [['Rhein', 'Elbe', 'Bodensee', 'Donau'], 'Bodensee', 'Der Bodensee ist ein See, die anderen sind Flüsse.', 3],
  [['laufen', 'springen', 'schnell', 'schwimmen'], 'schnell', '»schnell« ist ein Adjektiv, die anderen sind Verben.', 3],
  [['Merkur', 'Mond', 'Mars', 'Venus'], 'Mond', 'Der Mond ist kein Planet, sondern ein Trabant der Erde.', 3],
  [['Hammer', 'Säge', 'Zange', 'Nagel'], 'Nagel', 'Der Nagel ist kein Werkzeug, mit den anderen arbeitet man.', 3],
  [['Pinguin', 'Strauß', 'Kiwi', 'Möwe'], 'Möwe', 'Die Möwe kann fliegen, die anderen Vögel nicht.', 4],
  [['Gramm', 'Meter', 'Kilogramm', 'Tonne'], 'Meter', 'Meter misst Längen, die anderen messen Gewicht.', 4],
  [['Wal', 'Hai', 'Delfin', 'Robbe'], 'Hai', 'Der Hai ist ein Fisch, die anderen sind Säugetiere.', 4],
  [['Ozean', 'Meer', 'Wüste', 'See'], 'Wüste', 'In einer Wüste gibt es kaum Wasser.', 2]
];
function nichtPasst(L) {
  if (L >= 2 && rnd(0, 1)) {
    const sets = [
      [[2, 4, 6, 9, 10], 9, '9 ist ungerade, die anderen sind gerade.', 2],
      [[3, 6, 9, 12, 14], 14, '14 ist nicht durch 3 teilbar.', 3],
      [[5, 10, 20, 40, 60], 60, 'Die Zahlen verdoppeln sich – nach 40 käme 80.', 3],
      [[1, 4, 9, 16, 20], 20, '20 ist keine Quadratzahl.', 4],
      [[11, 13, 17, 21, 23], 21, '21 = 3 · 7 ist keine Primzahl.', 5],
      [[12, 18, 24, 32, 36], 32, '32 ist nicht durch 6 teilbar.', 4],
      [[7, 14, 21, 26, 35], 26, '26 ist nicht durch 7 teilbar.', 3]
    ].filter(x => x[3] <= L);
    const [a, odd, ex] = pick(sets);
    return mc('Welche Zahl passt nicht dazu?', shuffle(a.map(String)), String(odd), ex, { kindName: 'Was passt nicht?' });
  }
  const [a, odd, ex] = pick(ODD.filter(x => x[3] <= L));
  return mc('Was passt nicht dazu?', shuffle(a), odd, ex, { kindName: 'Was passt nicht?' });
}

// 3. Analogien
const ANA = [
  ['Kopf', 'Mütze', 'Hand', 'Handschuh', 1], ['Auge', 'sehen', 'Ohr', 'hören', 1], ['heiß', 'kalt', 'hell', 'dunkel', 1], ['Hund', 'bellen', 'Katze', 'miauen', 1],
  ['Vogel', 'Nest', 'Biene', 'Bienenstock', 2], ['Kapitän', 'Schiff', 'Pilot', 'Flugzeug', 2], ['Buch', 'lesen', 'Lied', 'singen', 2], ['Lehrer', 'Schule', 'Ärztin', 'Krankenhaus', 2],
  ['Raupe', 'Schmetterling', 'Kaulquappe', 'Frosch', 3], ['Maler', 'Pinsel', 'Schriftstellerin', 'Stift', 3], ['Minute', 'Stunde', 'Tag', 'Woche', 3], ['Wasser', 'Durst', 'Essen', 'Hunger', 3],
  ['Winter', 'Schnee', 'Herbst', 'Laub', 4], ['Fisch', 'Kiemen', 'Mensch', 'Lunge', 4], ['Samen', 'Baum', 'Ei', 'Huhn', 4], ['Wolle', 'Schaf', 'Milch', 'Kuh', 4]
];
function analogie(L) {
  if (L >= 3 && rnd(0, 1)) {
    // Zwei Beispielpaare, damit genau eine Regel passt (ein Paar allein wäre mehrdeutig: 10 → 20 ist »+10« oder »mal 2«)
    const t = rnd(0, L >= 4 ? 2 : 1), three = (lo, hi) => { const s = new Set(); while (s.size < 3) s.add(rnd(lo, hi)); return [...s]; };
    let f, xs, ex;
    if (t === 0) { const k = rnd(2, 5); f = x => x * k; xs = three(2, 9); ex = `Die zweite Zahl ist immer das ${k}-Fache der ersten.`; }
    else if (t === 1) { const k = rnd(3, 12); f = x => x + k; xs = three(2, 40); ex = `Die zweite Zahl ist immer um ${k} größer.`; }
    else { f = x => x * x; xs = three(2, 11); ex = 'Die zweite Zahl ist die erste mal sich selbst.'; }
    const [a, a2, c] = xs;
    return num(`Aus ${a} wird ${f(a)}, aus ${a2} wird ${f(a2)}. Was wird nach derselben Regel aus ${c}?`, f(c), `${ex} ${c} → ${f(c)}.`, { kindName: 'Analogie' });
  }
  const it = pick(ANA.filter(x => x[4] <= L)), dis = shuffle(ANA.filter(x => x !== it).map(x => x[3])).slice(0, 3);
  return mc(`${it[0]} verhält sich zu ${it[1]} wie ${it[2]} zu …`, shuffle([it[3], ...dis]), it[3], `${it[0]} und ${it[1]} gehören so zusammen wie ${it[2]} und ${it[3]}.`, { kindName: 'Analogie' });
}

// 4. Reihenfolge-Logik
const NAMES = ['Ada', 'Ben', 'Cleo', 'Dani', 'Emil'];
function reihenfolge(L) {
  const n = L <= 2 ? 3 : L <= 4 ? 4 : 5; const order = shuffle(NAMES.slice(0, n)); // order[0] = am größten
  const [adj, adjK, sup, supK] = pick([['größer', 'kleiner', 'größte', 'kleinste'], ['schneller', 'langsamer', 'schnellste', 'langsamste'], ['älter', 'jünger', 'älteste', 'jüngste']]);
  const st = [];
  for (let i = 0; i < n - 1; i++) st.push(rnd(0, 1) ? `${order[i]} ist ${adj} als ${order[i + 1]}.` : `${order[i + 1]} ist ${adjK} als ${order[i]}.`);
  let q, a;
  if (L >= 4 && rnd(0, 1)) { q = `Wer ist am zweit${sup.replace(/e$/, 'en')}?`; a = order[1]; }
  else if (rnd(0, 1)) { q = `Wer ist am ${sup.replace(/e$/, 'en')}?`; a = order[0]; }
  else { q = `Wer ist am ${supK.replace(/e$/, 'en')}?`; a = order[n - 1]; }
  return mc(q, shuffle(order.slice()), a, `Reihenfolge: ${order.join(' > ')} (${adj} nach links).`, { ctx: shuffle(st).join(' '), kindName: 'Logik' });
}

// 5. Rückwärts denken
function rueckwaerts(L) {
  const steps = L <= 1 ? 1 : L <= 3 ? 2 : 3; let x = rnd(2, 15), v = x; const txt = [], undo = [];
  for (let i = 0; i < steps; i++) {
    const op = pick(L >= 3 ? ['+', '−', '·2', '·3', ':2'] : ['+', '−', '·2']);
    if (op === '+') { const k = rnd(3, 20); v += k; txt.push(`addiere ${k}`); undo.unshift(`− ${k}`); }
    else if (op === '−' && v > 4) { const k = rnd(1, v - 1); v -= k; txt.push(`ziehe ${k} ab`); undo.unshift(`+ ${k}`); }
    else if (op === ':2' && v % 2 === 0) { v /= 2; txt.push('halbiere das Ergebnis'); undo.unshift('· 2'); }
    else if (op === '·3') { v *= 3; txt.push('verdreifache sie'); undo.unshift(': 3'); }
    else { v *= 2; txt.push('verdopple sie'); undo.unshift(': 2'); }
  }
  return num(`Ich denke mir eine Zahl. Ich ${txt.join(', dann ')}. Heraus kommt ${v}. Welche Zahl habe ich gedacht?`, x, `Rechne rückwärts von ${v}: ${undo.join(', dann ')}. Das ergibt ${x}.`, { kindName: 'Rückwärts denken' });
}

// 6. Figuren-Matrix (wie in Intelligenztests)
const SH = ['kreis', 'quadrat', 'dreieck', 'raute'];
const FI = ['none', '#173239', '#9fb6bc'];
function fig(s, n, f, size = 76) {
  const out = []; const w = size / n;
  for (let i = 0; i < n; i++) {
    const cx = w * (i + 0.5), cy = size / 2, r = Math.min(w * 0.36, size * 0.3);
    const st = `fill="${f}" stroke="#173239" stroke-width="3"`;
    if (s === 'kreis') out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" ${st}/>`);
    else if (s === 'quadrat') out.push(`<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" ${st}/>`);
    else if (s === 'dreieck') out.push(`<path d="M${cx} ${cy - r}L${cx + r} ${cy + r * 0.85}L${cx - r} ${cy + r * 0.85}Z" ${st}/>`);
    else out.push(`<path d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z" ${st}/>`);
  }
  return out.join('');
}
const tile = (s, n, f) => `<svg viewBox="0 0 76 76" width="76" height="76" aria-hidden="true">${fig(s, n, f)}</svg>`;
function matrix(L) {
  const modes = [
    ['col', 'const', 'const'], ['col', 'row', 'const'], ['latin1', 'col', 'const'], ['latin1', 'row', 'latin2'], ['latin1', 'latin2', 'col']
  ][L - 1];
  const val = (m, r, c) => m === 'const' ? 0 : m === 'row' ? r : m === 'col' ? c : m === 'latin1' ? (r + c) % 3 : (2 * r + c) % 3;
  const shapes = shuffle(SH).slice(0, 3), fills = shuffle(FI), base = rnd(0, 2);
  const cell = (r, c) => [shapes[val(modes[0], r, c)], 1 + val(modes[1], r, c), fills[(val(modes[2], r, c) + base) % 3]];
  const g = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.push(r === 2 && c === 2 ? '<div class="mx-q">?</div>' : `<div class="mx-c">${tile(...cell(r, c))}</div>`);
  const ans = cell(2, 2), key = a => a.join('|');
  const cand = [ans, [shapes.find(x => x !== ans[0]), ans[1], ans[2]], [ans[0], ans[1] === 3 ? 2 : ans[1] + 1, ans[2]], [ans[0], ans[1], fills.find(x => x !== ans[2])], [shapes.find(x => x !== ans[0] && x !== cell(2, 1)[0]) || shapes[0], ans[1] === 1 ? 2 : 1, ans[2]]];
  const seen = new Set(), opts = [];
  for (const c of cand) if (!seen.has(key(c)) && opts.length < 4) { seen.add(key(c)); opts.push(tile(...c)); }
  const rule = { col: 'ändert sich von Spalte zu Spalte', row: 'ändert sich von Zeile zu Zeile', latin1: 'kommt in jeder Zeile und Spalte genau einmal vor', latin2: 'kommt in jeder Zeile und Spalte genau einmal vor', const: 'bleibt gleich' };
  return mc('Welches Feld gehört an die Stelle mit dem Fragezeichen?', shuffle(opts), tile(...ans),
    `Form: ${rule[modes[0]]}. Anzahl: ${rule[modes[1]]}. Füllung: ${rule[modes[2]]}.`, { ctx: `<div class="mx">${g.join('')}</div>`, ctxHtml: true, optHtml: true, kindName: 'Figuren-Matrix' });
}

// 7. Zahlenmauer und Waage (L2+)
function waage(L) {
  const a = rnd(2, 6), b = rnd(2, 4);
  if (L <= 2) { const k = rnd(2, 4); return num(`Auf einer Waage gleichen ${k} Würfel genau 1 Kugel aus. Wie viele Würfel wiegen so viel wie ${a} Kugeln?`, a * k, `1 Kugel = ${k} Würfel, also ${a} Kugeln = ${a} · ${k} = ${a * k} Würfel.`, { kindName: 'Waage' }); }
  const k1 = rnd(2, 3), k2 = rnd(2, 4);
  return num(`1 Kugel wiegt so viel wie ${k1} Würfel. 1 Würfel wiegt so viel wie ${k2} Murmeln. Wie viele Murmeln wiegen so viel wie ${b} Kugeln?`, b * k1 * k2, `${b} Kugeln = ${b * k1} Würfel = ${b * k1} · ${k2} = ${b * k1 * k2} Murmeln.`, { kindName: 'Waage' });
}

const TYPES = [[folge, 1], [nichtPasst, 1], [analogie, 1], [reihenfolge, 1], [rueckwaerts, 1], [matrix, 1], [waage, 2]];
R.RIDDLE = {
  name: 'Leuchtturm-Rätsel',
  floors: ['Erdgeschoss', 'Wendeltreppe', 'Kartenraum', 'Laternenraum', 'Turmspitze'],
  gen(L) { const f = pick(TYPES.filter(t => t[1] <= L))[0]; return f(L); }
};
}
