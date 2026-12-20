// Archipel MVP – Daten: Echos, Schwund, Themen, Aufgaben, Level, Geschichte
{
const R = window.ARCH = window.ARCH || {};

// ---------- Hilfen ----------
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
R.util = { rnd, pick, shuffle, fmt };

// ---------- Familien ----------
R.FAMILIES = {
  prismen: { name: 'Prismen', island: 'quarz', color: '#4aa8ec' },
  glyphen: { name: 'Glyphen', island: 'tinte', color: '#9b6cf2' },
  nomaden: { name: 'Nomaden', island: 'wind', color: '#eaa22a' },
  wurzler: { name: 'Wurzler', island: 'wurzel', color: '#45b065' }
};

// ---------- Echos (Sprite-Index im Bogen: Zeile*6+Spalte) ----------
// role: sammler, schuetze, kette, durchschlag, nahkampf, wall, bremser, stopp, stoss, heiler
// face: Blickrichtung im Bild (L, R, F) – Echos sollen nach rechts schauen
R.ECHOS = {
  myzel:     { name: 'Myzel', evo: 'Myzelnetz', fam: 'wurzler', sprite: 9, face: 'F', role: 'sammler', cost: 50, cd: 7.5, hp: 300, amount: 25, period: 10, desc: 'Erzeugt regelmäßig Energie.' },
  vektor:    { name: 'Vektor', evo: 'Matrix', fam: 'prismen', sprite: 5, face: 'F', role: 'schuetze', cost: 100, cd: 7.5, hp: 300, dmg: 20, rate: 1.4, desc: 'Schießt Kristallsplitter die Bahn entlang.' },
  volt:      { name: 'Volt', evo: 'Kaskade', fam: 'prismen', sprite: 4, face: 'L', role: 'kette', cost: 175, cd: 10, hp: 300, dmg: 16, rate: 1.7, desc: 'Blitz trifft die eigene und beide Nachbarbahnen.' },
  trigon:    { name: 'Trigon', evo: 'Polygon', fam: 'prismen', sprite: 23, face: 'L', role: 'schuetze', cost: 175, cd: 10, hp: 350, dmg: 45, rate: 2.6, pierceArmor: true, desc: 'Schwere Hornschüsse, durchschlagen jeden Panzer.' },
  rubin:     { name: 'Rubin', evo: 'Karfunkel', fam: 'prismen', sprite: 11, face: 'F', role: 'nahkampf', cost: 125, cd: 10, hp: 450, dmg: 60, rate: 1.2, reach: 1.4, pierceArmor: true, desc: 'Kneift alles, was direkt vor ihm steht. Panzer helfen nicht.' },
  kobalt:    { name: 'Kobalt', evo: 'Titan', fam: 'prismen', sprite: 20, face: 'F', role: 'wall', cost: 75, cd: 20, hp: 1500, armor: 0.5, roots: true, desc: 'Gepanzerte Mauer, hält doppelt so viel aus und lässt keine Tunnler durch.' },
  sepia:     { name: 'Sepia', evo: 'Tusche', fam: 'glyphen', sprite: 22, face: 'F', role: 'schuetze', cost: 125, cd: 7.5, hp: 300, dmg: 12, rate: 1.5, slow: 3, desc: 'Tintenwolken halbieren das Tempo der Gegner.' },
  zaesur:    { name: 'Zäsur', evo: 'Fermate', fam: 'glyphen', sprite: 13, face: 'R', role: 'stopp', cost: 150, cd: 12, hp: 300, dmg: 10, rate: 7, stun: 1.6, range: 6, desc: 'Setzt eine Pause: Alles auf ihrer Bahn erstarrt kurz.' },
  schnoerkel:{ name: 'Schnörkel', evo: 'Arabeske', fam: 'glyphen', sprite: 19, face: 'L', role: 'wall', cost: 75, cd: 20, hp: 900, sticky: true, desc: 'Klebrige Mauer: Wer an ihr nagt, wird langsam.' },
  zephyr:    { name: 'Zephyr', evo: 'Mistral', fam: 'nomaden', sprite: 15, face: 'R', role: 'schuetze', cost: 125, cd: 7.5, hp: 300, dmg: 18, rate: 1.4, air: true, desc: 'Windböen treffen auch fliegende Gegner.' },
  passat:    { name: 'Passat', evo: 'Jetstream', fam: 'nomaden', sprite: 18, face: 'R', role: 'schuetze', cost: 150, cd: 7.5, hp: 250, dmg: 12, rate: 0.7, air: true, desc: 'Sehr schnelle Schüsse, trifft auch Flieger.' },
  sirocco:   { name: 'Sirocco', evo: 'Samum', fam: 'nomaden', sprite: 17, face: 'L', role: 'stoss', cost: 125, cd: 12, hp: 300, dmg: 10, rate: 6, push: 1.3, range: 5, air: true, desc: 'Ein Windstoß wirft den vordersten Gegner zurück.' },
  kumulus:   { name: 'Kumulus', evo: 'Nimbus', fam: 'nomaden', sprite: 12, face: 'F', role: 'wall', cost: 100, cd: 20, hp: 1000, blocksAir: true, desc: 'Wolkenmauer, die auch Flieger aufhält.' },
  brandung:  { name: 'Brandung', evo: 'Gezeit', fam: 'nomaden', sprite: 8, face: 'R', role: 'durchschlag', cost: 200, cd: 12, hp: 300, dmg: 30, rate: 2.4, desc: 'Eine Welle, die alle Gegner der Bahn trifft.' },
  borke:     { name: 'Borke', evo: 'Urborke', fam: 'wurzler', sprite: 6, face: 'F', role: 'wall', cost: 50, cd: 20, hp: 1200, roots: true, desc: 'Moosbewachsene Mauer mit tiefen Wurzeln. Hält auch Tunnler auf.' },
  lotus:     { name: 'Lotus', evo: 'Großlotus', fam: 'wurzler', sprite: 16, face: 'F', role: 'heiler', cost: 100, cd: 12, hp: 300, heal: 40, rate: 3, desc: 'Heilt alle Echos rundherum.' },
  hain:      { name: 'Hain', evo: 'Kirschhain', fam: 'wurzler', sprite: 21, face: 'L', role: 'sammler', cost: 100, cd: 10, hp: 350, amount: 40, period: 11, desc: 'Erzeugt viel Energie auf einmal.' },
  orchis:    { name: 'Orchis', evo: 'Orchidea', fam: 'wurzler', sprite: 7, face: 'F', role: 'nahkampf', cost: 100, cd: 10, hp: 350, dmg: 40, rate: 0.9, reach: 1.3, desc: 'Blitzschnelle Fangarme für den Nahkampf.' },
  sproessling:{ name: 'Sprössling', evo: 'Schössling', fam: 'wurzler', sprite: 2, face: 'L', role: 'sammler', cost: 25, cd: 7.5, hp: 200, amount: 15, period: 10, desc: 'Billiger, kleiner Energiesammler.' }
};
// Dritte Form und Geschichte jedes Echos
const EXTRA = {
  myzel: ['Weltgeflecht', 'Myzel wuchs zuerst unter dem Außenposten, in der feuchten Dunkelheit zwischen den Steinen. Seine Fäden reichen weiter, als man denkt – manche sagen, bis zu jeder Insel. Wo Myzel lebt, kehrt Energie zurück.'],
  vektor: ['Fraktal', 'Vektor war das erste Echo, das Ada je erweckt hat. Es zeigt immer in eine Richtung und weicht nie davon ab. Ada sagt, es habe ihr beigebracht, dass jede Rechnung ein Ziel braucht.'],
  volt: ['Sturmkristall', 'Volt entstand bei einem Gewitter über den Quarzklippen, als ein Blitz in einen Kristall schlug. Seitdem zählt er die Sekunden zwischen Blitz und Donner – und liegt nie daneben.'],
  trigon: ['Polyeder', 'Trigon trägt drei Hörner, und keines ist zufällig gewachsen: Sie stehen in genau gleichen Winkeln zueinander. Wer ihn ärgert, lernt Geometrie auf die harte Art.'],
  rubin: ['Rubinkönig', 'Rubin bewacht seit Jahrhunderten die tiefste Kristallhöhle der Quarzklippen. Er vertraut nur langsam. Aber wer seine Zangen auf seiner Seite hat, muss keinen Koloss fürchten.'],
  kobalt: ['Monolith', 'Kobalts Panzer besteht aus Schichten, eine für jedes Jahr, in dem er die Klippen bewacht hat. Er spricht nie. Er steht einfach da, und das genügt.'],
  sepia: ['Kalligraphia', 'Sepia lebt in den Tintenfässern des Archivs und schreibt mit ihrem Licht Wörter in die Dunkelheit. Naht der Schwund, zieht sie eine Wolke aus Tinte hinter sich her, in der alles langsamer wird.'],
  zaesur: ['Stille', 'Zäsur ist das Echo der Pause – des Moments zwischen zwei Sätzen, in dem man Luft holt. Sie bewegt sich lautlos durch die Regale. Wo sie auftaucht, hält selbst der Schwund kurz inne.'],
  schnoerkel: ['Initiale', 'Schnörkel kriecht seit jeher über die Seiten alter Handschriften und verziert jeden Anfangsbuchstaben. Auf seinem Haus funkeln Sterne – angeblich eines für jedes Wort, das er je gelesen hat.'],
  zephyr: ['Orkan', 'Zephyr war früher ein Wal im Nebelmeer, bis er lernte, auf dem Wind zu reiten. Er bringt Nachrichten zwischen den Inseln, in allen Sprachen, die je im Windhafen gesprochen wurden.'],
  passat: ['Monsun', 'Passat fliegt die alte Handelsroute zwischen den Inseln, Tag für Tag, ohne müde zu werden. Er kennt jedes Schiff, das je im Windhafen angelegt hat – und vermisst sie alle.'],
  sirocco: ['Wüstensturm', 'Sirocco kam als Letzter über das Meer, auf einem warmen, trockenen Wind aus dem Süden. Woher genau, verrät er nicht. Aber wenn er bläst, weicht alles zurück.'],
  kumulus: ['Gewitterturm', 'Kumulus schläft fast immer – auf einer Wolke, die er selbst ist. Doch wer versucht, über ihn hinwegzufliegen, weckt ihn. Das hat noch kein Aschfalter zweimal versucht.'],
  brandung: ['Springflut', 'Brandung stammt aus der Zeit, als das Nebelmeer noch aus Wasser bestand. Er erinnert sich an Wellen, Strand und Salz und trägt diese Erinnerung als Welle durch jede Bahn.'],
  borke: ['Weltenbaum', 'Borke ist älter als der Außenposten. Auf seinen Schultern wachsen Moos und kleine Blumen, und er bewegt sich so selten, dass Vögel in ihm nisten. Seine Wurzeln reichen tiefer, als jeder Tunnler gräbt.'],
  lotus: ['Lotusthron', 'Lotus sitzt am stillsten Teich des Wurzelwaldes und hört zu. Die Blüte auf seinem Kopf öffnet sich nur, wenn in seiner Nähe jemand Hilfe braucht.'],
  hain: ['Ewighain', 'Hain ist kein einzelnes Wesen, sagen die alten Hüter, sondern der Wald selbst, der für eine Weile Gestalt angenommen hat. Wo Hain hintritt, blühen die Kirschbäume – auch im Winter.'],
  orchis: ['Blütenkönigin', 'Orchis sieht aus wie eine Blüte, und genau das ist ihr Trick. Sie wartet geduldig zwischen den Blumen, bis der Schwund nah genug ist. Dann ist sie schneller als jeder Blick.'],
  sproessling: ['Jungbaum', 'Sprössling ist das jüngste aller Echos und erst vor Kurzem erwacht – genau wie du. Er stolpert noch oft, aber er gibt nie auf. Ada sagt, er erinnert sie an jemanden.']
};
for (const k in EXTRA) { R.ECHOS[k].evo2 = EXTRA[k][0]; R.ECHOS[k].story = EXTRA[k][1]; }
R.formName = (id, ev) => [R.ECHOS[id].name, R.ECHOS[id].evo, R.ECHOS[id].evo2][ev | 0];
R.ECHO_ORDER = ['myzel','vektor','volt','trigon','rubin','kobalt','sepia','zaesur','schnoerkel','zephyr','passat','sirocco','kumulus','brandung','borke','lotus','hain','orchis','sproessling'];
R.ROLE_NAMES = { sammler: 'Sammler', schuetze: 'Schütze', kette: 'Kettenblitz', durchschlag: 'Durchschlag', nahkampf: 'Nahkampf', wall: 'Mauer', bremser: 'Bremser', stopp: 'Störer', stoss: 'Windstoß', heiler: 'Heiler', moerser: 'Werfer', falle: 'Falle', takt: 'Taktgeber' };

// ---------- Schwund ----------
// gs: Feld im gemalten Bogen assets/gegner.webp (4 × 3), alle blicken nach links
// g2: Feld im Bogen assets/gegner2.webp (4 × 3) für die neueren Gegner; fehlt das Bild, wird gs mit css umgefärbt
R.ENEMIES = {
  schleier:   { name: 'Schleier', gs: 0, sprite: 1, face: 'F', hp: 120, speed: 0.22, dps: 25, size: 0.85, desc: 'Langsam und schwach, kommt in Schwärmen.' },
  hetzer:     { name: 'Hetzer', gs: 1, sprite: 0, face: 'R', hp: 90, speed: 0.46, dps: 20, size: 0.85, desc: 'Schnell, aber zerbrechlich.' },
  koloss:     { name: 'Koloss', gs: 2, sprite: 14, face: 'R', hp: 460, speed: 0.14, dps: 50, armor: 0.5, size: 1.05, desc: 'Gepanzert: normale Treffer richten nur halben Schaden an.' },
  aschfalter: { name: 'Aschfalter', gs: 3, sprite: 3, face: 'F', hp: 100, speed: 0.3, dps: 20, fly: true, size: 0.8, desc: 'Fliegt über Echos hinweg. Treffen können ihn nur Echos mit »Trifft auch Flieger« – die meisten davon sind Nomaden.' },
  waechter:   { name: 'Der Ziffernlose', gs: 4, sprite: 10, face: 'L', hp: 2000, speed: 0.085, dps: 80, armor: 0.3, boss: true, size: 1.7, desc: 'Wächter der Quarzklippen. Solange er lebt, verschwindet die Energieanzeige.' },
  tunnler:    { name: 'Tunnler', gs: 5, sprite: 20, face: 'F', hp: 150, speed: 0.3, dps: 30, tunnel: true, size: 0.85, desc: 'Gräbt sich unter dem ersten Echo hindurch. Nur Mauern mit tiefen Wurzeln halten ihn auf, zum Beispiel Borke und Kobalt.' },
  trugbild:   { name: 'Trugbild', gs: 6, sprite: 7, face: 'F', hp: 170, speed: 0.2, dps: 15, confuse: true, size: 0.9, desc: 'Verwirrt das nächste Echo vor sich, das dann kurz nichts tut. Glyphen bremsen und stoppen es.' },
  sturmsegler: { name: 'Sturmsegler', gs: 7, sprite: 18, face: 'R', hp: 110, speed: 0.5, dps: 20, fly: true, size: 0.8, desc: 'Fliegt schnell über Echos hinweg. Treffen können ihn nur Echos mit »Trifft auch Flieger«, aufhalten nur eine Wolkenmauer.' },
  strudler:   { name: 'Strudler', gs: 8, sprite: 15, face: 'F', hp: 200, speed: 0.24, dps: 30, drift: true, size: 0.9, desc: 'Wechselt einmal mitten auf dem Feld in eine Nachbarbahn. Sichere auch die Bahnen daneben.' },
  flaute:     { name: 'Die Flaute', gs: 9, sprite: 12, face: 'F', hp: 3000, speed: 0.075, dps: 90, armor: 0.3, boss: true, calm: true, size: 1.7, desc: 'Wächterin des Windhafens. Solange sie lebt, steht der Wind still: Sammler erzeugen nur halb so viel Energie, und vom Himmel fällt keine.' },
  // neue Arten: vorhandene Bilder in anderer Färbung (css für Kampf und Vorschau, tint als Ersatz für ältere Browser)
  schildtraeger: { name: 'Schildträger', gs: 0, g2: 0, css: 'hue-rotate(-75deg) saturate(1.4)', tint: '#3b7fd9', glow: 'rgba(90,170,255,0.8)', hp: 150, speed: 0.2, dps: 25, shield: 260, size: 0.9, desc: 'Ein Schild fängt die ersten Treffer ab. Werfer und Fallen treffen am Schild vorbei.' },
  springer:   { name: 'Springer', gs: 1, g2: 1, css: 'hue-rotate(-150deg) saturate(1.4)', tint: '#3aa86a', glow: 'rgba(90,220,140,0.75)', hp: 130, speed: 0.4, dps: 20, leap: true, size: 0.85, desc: 'Springt einmal über das erste Echo in seinem Weg. Nur über Mauern kommt er nicht.' },
  teiler:     { name: 'Teiler', gs: 8, g2: 2, css: 'hue-rotate(45deg) saturate(1.5)', tint: '#d24f9a', glow: 'rgba(255,100,190,0.75)', hp: 220, speed: 0.2, dps: 25, split: 'splitter', size: 0.9, desc: 'Zerfällt beim Besiegen in zwei kleine Splitter.' },
  splitter:   { name: 'Splitter', gs: 8, g2: 3, css: 'hue-rotate(45deg) saturate(1.5)', tint: '#d24f9a', glow: 'rgba(255,100,190,0.75)', hp: 70, speed: 0.34, dps: 15, size: 0.55, desc: 'Klein und flink. Entsteht, wenn ein Teiler zerfällt.' },
  nebelmutter: { name: 'Nebelmutter', gs: 6, g2: 4, css: 'hue-rotate(-110deg) saturate(1.2) brightness(1.1)', tint: '#2fa3a0', glow: 'rgba(120,230,220,0.75)', hp: 230, speed: 0.17, dps: 15, mend: 45, size: 0.95, desc: 'Heilt alle Gegner in ihrer Nähe. Besiege sie zuerst.' },
  speier:     { name: 'Speier', gs: 5, g2: 5, css: 'hue-rotate(95deg) saturate(1.6)', tint: '#d9822b', glow: 'rgba(255,160,70,0.75)', hp: 170, speed: 0.24, dps: 20, spit: 45, size: 0.85, desc: 'Bleibt auf Abstand und spuckt auf das erste Echo vor sich. Eine Mauer davor schützt die anderen.' },
  brecher:    { name: 'Brecher', gs: 2, g2: 6, css: 'hue-rotate(70deg) saturate(1.6)', tint: '#c9423a', glow: 'rgba(255,90,70,0.75)', hp: 380, speed: 0.34, dps: 40, charge: true, size: 0.95, desc: 'Rennt bis zum ersten Echo, dann wird er langsam. An Mauern richtet er dreifachen Schaden an.' },
  phantom:    { name: 'Phantom', gs: 6, g2: 7, css: 'saturate(0.25) brightness(1.7)', tint: '#e8eef5', glow: 'rgba(220,235,255,0.85)', hp: 150, speed: 0.3, dps: 20, phase: true, size: 0.9, desc: 'Wird immer wieder unsichtbar. Dann treffen es nur Kettenblitz, Durchschlag, Werfer und Fallen.' },
  // Wurzelwald (Region 4)
  moderling:  { name: 'Moderling', gs: 0, g2: 8, css: 'sepia(0.5) hue-rotate(40deg) saturate(1.3) brightness(0.9)', tint: '#7a6a3a', glow: 'rgba(170,200,90,0.7)', hp: 100, speed: 0.26, dps: 18, rot: 8, size: 0.75, desc: 'Kommt im Schwarm. Wo er vergeht, bleibt 8 Sekunden ein Moderfleck: Dort kannst du kein Echo setzen.' },
  dornkriecher: { name: 'Dornkriecher', gs: 5, g2: 9, css: 'sepia(0.6) hue-rotate(-20deg) saturate(1.4)', tint: '#8a5a2a', glow: 'rgba(230,150,70,0.7)', hp: 280, speed: 0.16, dps: 25, thorns: 25, size: 0.9, desc: 'Sein Rücken ist voller Dornen. Nahkampf-Echos stechen sich bei jedem Schlag. Besser: Schützen von hinten.' },
  sporenflieger: { name: 'Sporenflieger', gs: 3, g2: 10, css: 'hue-rotate(-160deg) saturate(1.2)', tint: '#5aa04a', glow: 'rgba(150,230,120,0.75)', hp: 120, speed: 0.28, dps: 15, fly: true, spore: true, size: 0.8, desc: 'Fliegt über Echos hinweg und lässt Sporen fallen. Ein Echo darunter arbeitet dann 3 Sekunden lang halb so schnell.' },
  welke:      { name: 'Die Welke', gs: 10, g2: 11, css: 'sepia(0.7) hue-rotate(30deg) saturate(0.9)', tint: '#8b7a55', glow: 'rgba(200,170,110,0.8)', hp: 3200, speed: 0.07, dps: 95, armor: 0.3, boss: true, wilt: true, size: 1.7, desc: 'Wächterin des Wurzelwalds. Solange sie lebt, welkt der Wald: Alle 20 Sekunden setzen Sammler und Heiler kurz aus.' },
  tilgerin:   { name: 'Die Tilgerin', gs: 10, sprite: 22, face: 'F', hp: 2600, speed: 0.08, dps: 90, armor: 0.3, boss: true, forget: true, size: 1.7, desc: 'Wächterin des Tintenarchivs. Sie löscht immer wieder eines deiner Echos aus dem Gedächtnis: Es muss neu aufladen.' }
};
R.REGIONS = [
  { id: 1, name: 'Quarzklippen', act: 'Akt 1: Ankunft' },
  { id: 2, name: 'Tintenarchiv', act: 'Akt 2: Spuren' },
  { id: 3, name: 'Windhafen', act: 'Akt 3: Windstille' },
  { id: 4, name: 'Wurzelwald', act: 'Akt 4: Wurzeln' }
];

// ---------- Inseln und Themen ----------
R.ISLANDS = {
  quarz:  { name: 'Quarzklippen', subject: 'Mathematik', fam: 'prismen', topics: ['zahlen', 'rechnen', 'groessen'], rare: 'rubin' },
  tinte:  { name: 'Tintenarchiv', subject: 'Deutsch', fam: 'glyphen', topics: ['wortarten', 'dass', 'zeitformen'], rare: 'brandung' },
  wind:   { name: 'Windhafen', subject: 'Englisch', fam: 'nomaden', topics: ['words', 'present', 'uhrzeit'], rare: 'sirocco' },
  wurzel: { name: 'Wurzelwald', subject: 'Sachunterricht', fam: 'wurzler', topics: ['tiere', 'kompass', 'erde'], rare: 'hain' }
};
R.ISLAND_ORDER = ['quarz', 'tinte', 'wind', 'wurzel'];

// Meilenstein-Echos
R.MILESTONES = [
  { echo: 'sproessling', text: '3 Expeditionen abgeschlossen', test: s => s.stats.expeditions >= 3 }
];
R.STARTERS = ['myzel', 'vektor'];

// ---------- Zahlwörter ----------
const ONES = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
const TEENS = ['zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
function u100(n, fin) {
  if (n === 0) return '';
  if (n < 10) return (fin && n === 1) ? 'eins' : ONES[n];
  if (n < 20) return TEENS[n - 10];
  const u = n % 10, t = Math.floor(n / 10);
  return (u ? ONES[u] + 'und' : '') + TENS[t];
}
function u1000(n, fin) { const h = Math.floor(n / 100), r = n % 100; return (h ? ONES[h] + 'hundert' : '') + u100(r, fin); }
function words(n) { const th = Math.floor(n / 1000), r = n % 1000; return (th ? u1000(th, false) + 'tausend' : '') + u1000(r, true); }
R.util.words = words;

const PLACES = [['Einer', 1], ['Zehner', 10], ['Hunderter', 100], ['Tausender', 1000], ['Zehntausender', 10000], ['Hunderttausender', 100000]];

// Frage-Objekt: { kind:'mc'|'num', prompt, ctx?, options?, answer, explain, say?, sayLang?, listen? }
function num(prompt, answer, explain, extra) { return Object.assign({ kind: 'num', prompt, answer: String(answer), explain }, extra || {}); }
function mc(prompt, options, answer, explain, extra) { return Object.assign({ kind: 'mc', prompt, options, answer, explain }, extra || {}); }

const G = {};

// Mathe 1: Große Zahlen
G.zahlen = d => {
  const t = rnd(0, 2);
  if (d === 1) {
    if (t === 0) {
      const a = rnd(10000, 99999); let b = a + pick([-1, 1]) * pick([10, 100, 1000, 900, 90]);
      if (b < 10000 || b > 99999 || b === a) b = a + 100;
      return mc('Welche Zahl ist größer?', shuffle([fmt(a), fmt(b)]), fmt(Math.max(a, b)), `Vergleiche von links nach rechts Stelle für Stelle. ${fmt(Math.max(a, b))} ist größer.`, { hint: 'Beide Zahlen haben gleich viele Stellen. Vergleiche von links, bis eine Ziffer verschieden ist.' });
    }
    if (t === 1) {
      const n = rnd(10000, 99999), p = rnd(0, 4), [pn, pv] = PLACES[p];
      const dgt = Math.floor(n / pv) % 10;
      return num(`Welche Ziffer steht in ${fmt(n)} an der ${pn}stelle?`, dgt, `Von rechts: Einer, Zehner, Hunderter, Tausender, Zehntausender. An der ${pn}stelle steht die ${dgt}.`, { hint: 'Zähle von rechts: Einer, Zehner, Hunderter, Tausender, Zehntausender.' });
    }
    const ds = [rnd(1, 9), rnd(0, 9), rnd(0, 9), rnd(0, 9), rnd(0, 9)];
    const n = ds.reduce((s, x) => s * 10 + x, 0);
    const parts = [['ZT', ds[0]], ['T', ds[1]], ['H', ds[2]], ['Z', ds[3]], ['E', ds[4]]].filter(x => x[1] > 0).map(x => `${x[1]} ${x[0]}`).join(' · ');
    return num(`Schreibe als Zahl: ${parts}`, n, `ZT = Zehntausender, T = Tausender, H = Hunderter, Z = Zehner, E = Einer. Fehlt eine Stelle, steht dort eine 0: ${fmt(n)}.`, { hint: 'Die Zahl hat fünf Stellen. Fehlt eine Angabe, schreibst du an dieser Stelle eine 0.' });
  }
  if (d === 2) {
    if (t === 0) {
      const n = rnd(100000, 999999); const r = Math.round(n / 1000) * 1000; const h = Math.floor(n / 100) % 10;
      return num(`Runde ${fmt(n)} auf Tausender.`, r, `Entscheidend ist die Hunderterstelle: ${h}. ${h >= 5 ? 'Bei 5 oder mehr wird aufgerundet' : 'Bei weniger als 5 wird abgerundet'}: ${fmt(r)}.`, { hint: 'Schau auf die Hunderterstelle. Ab 5 wird aufgerundet, sonst abgerundet. Hinten stehen dann drei Nullen.' });
    }
    if (t === 1) {
      const base = pick([10000, 100000, 50000, 200000, 70000, 400000, 600000, 30000]);
      const nach = rnd(0, 1) === 1;
      const q = nach ? base - 1 : base;
      const a = nach ? base : base - 1;
      return num(`Welche Zahl kommt direkt ${nach ? 'nach' : 'vor'} ${fmt(q)}?`, a, `${nach ? 'Nachfolger: plus 1' : 'Vorgänger: minus 1'}. ${fmt(q)} ${nach ? '+' : '−'} 1 = ${fmt(a)}.`, { hint: nach ? 'Die Zahl direkt danach ist um 1 größer.' : 'Die Zahl direkt davor ist um 1 kleiner. Achte auf die vielen Neunen.' });
    }
    const a = rnd(100000, 999999); const set = new Set([a]);
    while (set.size < 3) { const sw = String(a).split(''); const i = rnd(1, 5), j = rnd(1, 5); [sw[i], sw[j]] = [sw[j], sw[i]]; const v = Number(sw.join('')); if (v !== a) set.add(v); else set.add(a + rnd(1, 9) * 1000); }
    const arr = [...set]; const mx = Math.max(...arr);
    return mc('Welche Zahl ist am größten?', shuffle(arr.map(fmt)), fmt(mx), `Alle Zahlen sind sechsstellig. Vergleiche von links: ${fmt(mx)} ist am größten.`, { hint: 'Vergleiche von links, Stelle für Stelle. Die erste verschiedene Ziffer entscheidet.' });
  }
  if (t === 0) {
    const n = rnd(20000, 999999); const w = words(n);
    return num('Schreibe als Zahl:', n, `${w} = ${fmt(n)}`, { ctx: w, ctxClass: 'long', hint: 'Alles vor »tausend« sind die Tausender, der Rest danach die letzten drei Stellen.' });
  }
  if (t === 1) {
    const n = rnd(100000, 989999); const r = Math.round(n / 10000) * 10000; const dgt = Math.floor(n / 1000) % 10;
    return num(`Runde ${fmt(n)} auf Zehntausender.`, r, `Entscheidend ist die Tausenderstelle: ${dgt}. ${dgt >= 5 ? 'Also aufrunden' : 'Also abrunden'}: ${fmt(r)}.`, { hint: 'Schau auf die Tausenderstelle. Ab 5 wird aufgerundet. Hinten stehen dann vier Nullen.' });
  }
  const n = rnd(100000, 999999); const k = Math.floor(n / 1000);
  return num(`Wie viele Tausender hat die Zahl ${fmt(n)} insgesamt?`, k, `Alles links von der Hunderterstelle zählt: ${fmt(n)} hat ${fmt(k)} Tausender.`, { hint: 'Lass die letzten drei Ziffern weg. Was übrig bleibt, ist die Zahl der Tausender.' });
};

// Mathe 2: Schriftlich rechnen
G.rechnen = d => {
  const t = rnd(0, 1);
  if (d === 1) {
    if (t === 0) { const a = rnd(1200, 8999), b = rnd(150, 999); return num(`${fmt(a)} + ${fmt(b)} = ?`, a + b, `Schreibe die Zahlen stellengerecht untereinander und addiere von rechts. Übertrag nicht vergessen: ${fmt(a + b)}.`, { hint: 'Einer unter Einer, Zehner unter Zehner. Hast du den Übertrag mitgezählt?' }); }
    const a = rnd(2000, 9999), b = rnd(150, 1999); return num(`${fmt(a)} − ${fmt(b)} = ?`, a - b, `Stellengerecht untereinander, von rechts subtrahieren, beim Entbündeln aufpassen: ${fmt(a - b)}. Probe: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}.`, { hint: `Mach die Probe: Dein Ergebnis plus ${fmt(b)} muss ${fmt(a)} ergeben.` });
  }
  if (d === 2) {
    if (t === 0) { const a = rnd(120, 989), b = rnd(3, 9); return num(`${a} · ${b} = ?`, a * b, `Von rechts multiplizieren, Übertrag merken: ${a} · ${b} = ${fmt(a * b)}.`, { hint: `Zerlege: ${a - a % 100} · ${b} und ${a % 100} · ${b}, dann addieren.` }); }
    const q = rnd(102, 999), b = rnd(3, 9), a = q * b; return num(`${fmt(a)} : ${b} = ?`, q, `Probe: ${q} · ${b} = ${fmt(a)}.`, { hint: `Mach die Probe: Dein Ergebnis mal ${b} muss ${fmt(a)} ergeben.` });
  }
  if (t === 0) { const a = rnd(120, 899), b = rnd(12, 48), t1 = a * (b - b % 10), t2 = a * (b % 10); return num(`${a} · ${b} = ?`, a * b, `Zerlege: ${a} · ${b - b % 10} = ${fmt(t1)} und ${a} · ${b % 10} = ${fmt(t2)}. Zusammen: ${fmt(a * b)}.`, { hint: `Zerlege ${b} in ${b - b % 10} und ${b % 10}. Rechne beide Teile und addiere.` }); }
  const q = rnd(1021, 1999), b = rnd(3, 6), a = q * b; return num(`${fmt(a)} : ${b} = ?`, q, `Probe: ${fmt(q)} · ${b} = ${fmt(a)}.`, { hint: `Teile Stelle für Stelle von links. Probe: Ergebnis mal ${b} = ${fmt(a)}.` });
};

// Deutsch 1: Wortarten  [Satz mit *Wort*, Wortart, Stufe]
const WORTARTEN = [
  ['Der *Hund* schläft im Garten.', 'Nomen', 1], ['Meine *Freundin* wohnt am Fluss.', 'Nomen', 1], ['Im *Wald* ist es still.', 'Nomen', 1],
  ['Das alte *Fahrrad* quietscht.', 'Nomen', 1], ['Die *Brücke* führt über den Fluss.', 'Nomen', 1], ['Lena hat viel *Mut*.', 'Nomen', 2],
  ['Tom hat eine gute *Idee*.', 'Nomen', 2], ['Die *Freude* war riesig.', 'Nomen', 2], ['Der Junge *läuft* zum Bus.', 'Verb', 1],
  ['Wir *schwimmen* im See.', 'Verb', 1], ['Mia *schreibt* einen Brief.', 'Verb', 1], ['Die Kinder *bauen* eine Hütte.', 'Verb', 1],
  ['Opa *liest* die Zeitung.', 'Verb', 1], ['Alle *lachten* über den Witz.', 'Verb', 2], ['Morgen *besuchen* wir Oma.', 'Verb', 2],
  ['Der *kleine* Hund bellt.', 'Adjektiv', 1], ['Sie trägt eine *rote* Jacke.', 'Adjektiv', 1], ['Das Wasser ist *kalt*.', 'Adjektiv', 1],
  ['Der Zug ist *schnell*.', 'Adjektiv', 1], ['Ein *dunkler* Wald liegt vor uns.', 'Adjektiv', 2], ['Der Ritter war sehr *mutig*.', 'Adjektiv', 2],
  ['Nach dem Spiel waren alle *glücklich*.', 'Adjektiv', 2], ['*Sie* spielt Geige.', 'Pronomen', 3], ['Kommst *du* mit?', 'Pronomen', 3],
  ['Gestern haben *wir* gewonnen.', 'Pronomen', 3], ['Paul ruft *mich* an.', 'Pronomen', 3], ['Das Buch gehört *ihr*.', 'Pronomen', 3],
  ['*Die* Katze miaut.', 'Artikel', 3], ['Ich esse *einen* Apfel.', 'Artikel', 3], ['Auf dem Tisch liegt *ein* Stift.', 'Artikel', 3], ['*Das* Fenster ist offen.', 'Artikel', 3],
['Der *Regen* prasselt aufs Dach.', 'Nomen', 1], ['Am *Ufer* liegt ein Boot.', 'Nomen', 1], ['Wir sahen einen *Fuchs*.', 'Nomen', 1], ['Die *Wolken* ziehen schnell.', 'Nomen', 1], ['Die *Angst* verschwand langsam.', 'Nomen', 2], ['Ihre *Geduld* war zu Ende.', 'Nomen', 2], ['Er hatte große *Sorgen*.', 'Nomen', 2], ['Das *Lachen* der Kinder war laut.', 'Nomen', 3], ['Beim *Schwimmen* friere ich.', 'Nomen', 3],
  ['Die Katze *springt* auf den Tisch.', 'Verb', 1], ['Wir *fahren* ans Meer.', 'Verb', 1], ['Das Baby *weint*.', 'Verb', 1], ['Die Sonne *scheint* hell.', 'Verb', 1], ['Du *träumst* oft.', 'Verb', 2], ['Gestern *regnete* es.', 'Verb', 2], ['Wir *dachten* lange nach.', 'Verb', 2], ['Der Hund *gräbt* ein Loch.', 'Verb', 2],
  ['Der Tee ist *heiß*.', 'Adjektiv', 1], ['Das *grüne* Blatt fällt.', 'Adjektiv', 1], ['Der Berg ist *hoch*.', 'Adjektiv', 1], ['Ein *leiser* Wind wehte.', 'Adjektiv', 2], ['Die Aufgabe war *schwierig*.', 'Adjektiv', 2], ['Wir hörten ein *seltsames* Geräusch.', 'Adjektiv', 2], ['Er läuft *schneller* als ich.', 'Adjektiv', 3], ['Sie ist am *klügsten*.', 'Adjektiv', 3],
  ['Ich gebe *ihm* das Buch.', 'Pronomen', 3], ['*Es* regnet schon wieder.', 'Pronomen', 3], ['Habt *ihr* Hunger?', 'Pronomen', 3], ['Wir sehen *euch* morgen.', 'Pronomen', 3], ['Hilfst du *uns*?', 'Pronomen', 3],
  ['Wir sehen *eine* Möwe.', 'Artikel', 3], ['*Der* Wind ist kalt.', 'Artikel', 3], ['Er wohnt in *einem* Turm.', 'Artikel', 3], ['Gib mir bitte *die* Karte.', 'Artikel', 3],
  ['Der *Zug* hat Verspätung.', 'Nomen', 1], ['Auf dem *Tisch* steht eine Vase.', 'Nomen', 1], ['Die *Katze* schnurrt.', 'Nomen', 1], ['Wir fahren mit dem *Boot*.', 'Nomen', 1], ['Der *Apfel* ist reif.', 'Nomen', 1], ['Mein *Opa* erzählt Geschichten.', 'Nomen', 1], ['Am *Strand* liegen Muscheln.', 'Nomen', 1], ['Die *Lampe* flackert.', 'Nomen', 1],
  ['Nach dem Streit kam die *Versöhnung*.', 'Nomen', 2], ['Sie spürte große *Angst*.', 'Nomen', 2], ['Die *Stille* im Wald war schön.', 'Nomen', 2], ['Er hatte keine *Zeit*.', 'Nomen', 2], ['Das *Glück* war auf unserer Seite.', 'Nomen', 2], ['Die *Wärme* der Sonne tut gut.', 'Nomen', 2], ['Ihre *Neugier* war groß.', 'Nomen', 2], ['Das *Lesen* macht mir Spaß.', 'Nomen', 3], ['Beim *Schwimmen* wurde mir kalt.', 'Nomen', 3],
  ['Der Vogel *singt* im Baum.', 'Verb', 1], ['Papa *kocht* Nudeln.', 'Verb', 1], ['Die Kinder *rennen* über die Wiese.', 'Verb', 1], ['Ich *trinke* Tee.', 'Verb', 1], ['Lisa *malt* ein Schiff.', 'Verb', 1], ['Wir *wandern* auf den Berg.', 'Verb', 1], ['Der Hund *frisst* sein Futter.', 'Verb', 1], ['Du *spielst* Gitarre.', 'Verb', 1],
  ['Gestern *regnete* es stark.', 'Verb', 2], ['Der Ball *flog* über den Zaun.', 'Verb', 2], ['Sie *dachte* an ihre Freundin.', 'Verb', 2], ['Die Sonne *scheint* hell.', 'Verb', 2], ['Morgen *fahren* wir ans Meer.', 'Verb', 2], ['Ben *vergaß* seinen Schlüssel.', 'Verb', 2], ['Die Blumen *blühen* im Mai.', 'Verb', 2], ['Er *schrieb* einen langen Brief.', 'Verb', 2],
  ['Das ist ein *hoher* Turm.', 'Adjektiv', 1], ['Die Suppe ist *heiß*.', 'Adjektiv', 1], ['Ich habe einen *neuen* Ball.', 'Adjektiv', 1], ['Der Fluss ist *breit*.', 'Adjektiv', 1], ['Wir sehen einen *bunten* Vogel.', 'Adjektiv', 1], ['Die Straße ist *nass*.', 'Adjektiv', 1], ['Das *weiche* Kissen liegt auf dem Bett.', 'Adjektiv', 1], ['Der Kaffee ist *bitter*.', 'Adjektiv', 1],
  ['Sie ist *mutig*.', 'Adjektiv', 2], ['Das war ein *lustiger* Tag.', 'Adjektiv', 2], ['Der Weg ist *gefährlich*.', 'Adjektiv', 2], ['Der Elefant ist *schwerer* als das Pferd.', 'Adjektiv', 2], ['Er rennt am *schnellsten*.', 'Adjektiv', 2], ['Die Aufgabe war *schwierig*.', 'Adjektiv', 2], ['Opa ist *freundlich*.', 'Adjektiv', 2],
  ['Ich helfe *dir*.', 'Pronomen', 3], ['*Er* fährt mit dem Rad.', 'Pronomen', 3], ['Gib *mir* bitte das Salz.', 'Pronomen', 3], ['Wir besuchen *euch* morgen.', 'Pronomen', 3], ['*Ihr* seid spät dran.', 'Pronomen', 3], ['Hast du *ihn* gesehen?', 'Pronomen', 3], ['Das Buch gehört *uns*.', 'Pronomen', 3], ['*Es* schneit seit Stunden.', 'Pronomen', 3],
  ['*Die* Sonne geht unter.', 'Artikel', 3], ['Ich esse *einen* Apfel.', 'Artikel', 3], ['*Das* Pferd galoppiert.', 'Artikel', 3], ['Sie hat *eine* Idee.', 'Artikel', 3], ['Wir sehen *den* Leuchtturm.', 'Artikel', 3], ['Er gibt *dem* Hund Wasser.', 'Artikel', 3], ['*Ein* Schiff legt an.', 'Artikel', 3], ['Ich höre *die* Glocken.', 'Artikel', 3]
];
const WA_HELP = { Nomen: 'Nomen benennen Dinge, Lebewesen oder Gefühle und werden großgeschrieben. Man kann einen Artikel davorsetzen.', Verb: 'Verben sagen, was jemand tut oder was geschieht. Man kann sie in verschiedene Zeitformen setzen.', Adjektiv: 'Adjektive beschreiben, wie etwas ist. Man kann sie oft steigern: klein, kleiner, am kleinsten.', Pronomen: 'Pronomen stehen für ein Nomen: ich, du, er, sie, es, wir, ihr, mich, dir …', Artikel: 'Artikel begleiten ein Nomen: der, die, das, ein, eine, einen …' };
G.wortarten = d => {
  const pool = WORTARTEN.filter(x => x[2] <= d && (d === 3 || x[2] < 3));
  const [s, cls] = pick(pool);
  const opts = d === 3 ? ['Nomen', 'Verb', 'Adjektiv', 'Pronomen', 'Artikel'] : ['Nomen', 'Verb', 'Adjektiv'];
  const word = s.match(/\*(.+?)\*/)[1];
  return mc('Welche Wortart ist das markierte Wort?', opts, cls, `»${word}« ist ein ${cls === 'Pronomen' ? 'Pronomen' : cls}. ${WA_HELP[cls]}`, { ctx: s, say: s.replace(/\*/g, ''), hint: d === 3 ? 'Steht das Wort für ein Nomen (er, sie, wir …)? Oder begleitet es ein Nomen (der, ein …)? Sonst: Kann man »der/die/das« davorsetzen? Sagt es, was jemand tut?' : 'Frag dich: Kann man »der/die/das« davorsetzen? Sagt es, was jemand tut? Oder beschreibt es, wie etwas ist?' });
};

// Deutsch 2: das oder dass  [Satz, Lösung, Stufe]
const DASS = [
  ['Ich weiß, ___ du recht hast.', 'dass', 1], ['___ Buch liegt auf dem Tisch.', 'das', 1], ['Mama sagt, ___ wir gleich essen.', 'dass', 1],
  ['Siehst du ___ Pferd dort hinten?', 'das', 1], ['Ich freue mich, ___ du kommst.', 'dass', 1], ['Wem gehört ___ Fahrrad?', 'das', 1],
  ['Er hofft, ___ es morgen nicht regnet.', 'dass', 1], ['___ war ein toller Tag!', 'das', 1], ['Gib mir bitte ___ Heft.', 'das', 1],
  ['Das ist das Haus, ___ mein Opa gebaut hat.', 'das', 2], ['Das Spiel, ___ wir gestern gespielt haben, war spannend.', 'das', 2],
  ['Das Kind, ___ dort spielt, ist meine Schwester.', 'das', 2], ['Kennst du das Lied, ___ im Radio läuft?', 'das', 2],
  ['Das Bild, ___ an der Wand hängt, ist alt.', 'das', 2], ['Es ist wichtig, ___ alle mithelfen.', 'dass', 2],
  ['Hoffentlich weißt du, ___ ich dich mag.', 'dass', 2], ['Wir merken, ___ der Winter kommt.', 'dass', 2],
  ['Sie erzählt, ___ sie einen Hund bekommt.', 'dass', 2], ['Es ist schade, ___ die Ferien vorbei sind.', 'dass', 2],
  ['Ich glaube nicht, ___ das stimmt.', 'dass', 3], ['Ich wusste nicht, ___ du Geige spielst.', 'dass', 3], ['___ glaube ich dir nicht.', 'das', 3],
['Ich hoffe, ___ du bald kommst.', 'dass', 1], ['___ Wetter ist heute schön.', 'das', 1], ['Glaubst du, ___ es schneit?', 'dass', 1], ['Wo ist ___ Seil?', 'das', 1], ['Sie sagt, ___ sie müde ist.', 'dass', 1], ['Ich finde ___ Spiel toll.', 'das', 1], ['Er merkt, ___ etwas fehlt.', 'dass', 1], ['___ Boot schaukelt im Wind.', 'das', 1],
  ['Das Schiff, ___ im Hafen liegt, ist alt.', 'das', 2], ['Das Lied, ___ du singst, kenne ich.', 'das', 2], ['Es freut mich, ___ du gewonnen hast.', 'dass', 2], ['Ich wünsche mir, ___ die Sonne scheint.', 'dass', 2], ['Das Mädchen, ___ neben mir sitzt, heißt Ida.', 'das', 2], ['Das Fenster, ___ offen ist, klappert.', 'das', 2], ['Wir wussten, ___ der Weg weit ist.', 'dass', 2], ['Das Licht, ___ im Turm brennt, ist hell.', 'das', 2],
  ['___ du kommst, freut mich sehr.', 'dass', 3], ['Ada sagt, ___ das Archiv gefährlich ist.', 'dass', 3], ['___ hast du gut gemacht!', 'das', 3], ['Er hat versprochen, ___ er hilft.', 'dass', 3], ['Ist ___ dein Ernst?', 'das', 3], ['Weißt du, ___ das Spiel ausfällt?', 'dass', 3], ['Das Buch, ___ ich gerade lese, ist spannend.', 'das', 3],
['Ich sehe, ___ du lachst.', 'dass', 1], ['Hol bitte ___ Brot.', 'das', 1], ['Sie hofft, ___ er anruft.', 'dass', 1], ['___ Pferd galoppiert.', 'das', 1], ['Er sagt, ___ er Hunger hat.', 'dass', 1], ['Wo steht ___ Glas?', 'das', 1],
  ['Ich glaube, ___ es klappt.', 'dass', 1], ['Nimm ___ Heft mit.', 'das', 1], ['Wir hören, ___ es donnert.', 'dass', 1], ['___ Haus ist alt.', 'das', 1], ['Mama meint, ___ wir losmüssen.', 'dass', 1], ['Gefällt dir ___ Bild?', 'das', 1],
  ['Siehst du ___ Schiff dort hinten?', 'das', 1], ['Es freut mich, ___ du da bist.', 'dass', 1], ['___ Brot ist frisch.', 'das', 1], ['Ich merke, ___ ich müde bin.', 'dass', 1], ['Wem gehört ___ Fahrrad?', 'das', 1], ['Papa sagt, ___ es Pizza gibt.', 'dass', 1], ['___ Wetter ist schön.', 'das', 1], ['Ich weiß, ___ du das kannst.', 'dass', 1],
  ['Das Lied, ___ wir singen, ist alt.', 'das', 2], ['Das Bild, ___ an der Wand hängt, hat Oma gemalt.', 'das', 2], ['Es ist wichtig, ___ du pünktlich bist.', 'dass', 2], ['Das Zelt, ___ wir aufgebaut haben, ist undicht.', 'das', 2], ['Wir hoffen, ___ morgen die Sonne scheint.', 'dass', 2], ['Das Boot, ___ im Hafen liegt, ist neu.', 'das', 2],
  ['Hast du gehört, ___ Tim umzieht?', 'dass', 2], ['Das Pferd, ___ so schnell läuft, heißt Blitz.', 'das', 2], ['Er hat versprochen, ___ er hilft.', 'dass', 2], ['Das Spiel, ___ du mir geliehen hast, ist toll.', 'das', 2], ['Schade, ___ du nicht kommen kannst.', 'dass', 2], ['Ich finde, ___ das ungerecht ist.', 'dass', 2],
  ['Sie war so müde, ___ sie sofort einschlief.', 'dass', 3], ['___ du gewonnen hast, freut mich.', 'Dass', 3], ['___ habe ich nicht gewusst.', 'Das', 3], ['Es regnete so stark, ___ wir drinnen blieben.', 'dass', 3], ['Das Haus, ___ am Hang steht, gehört Ada.', 'das', 3], ['Ist es wahr, ___ das Archiv brennt?', 'dass', 3], ['___ war knapp!', 'Das', 3], ['Ich bin sicher, ___ das Rätsel lösbar ist.', 'dass', 3],
  ['Nimm ___ Glas vorsichtig.', 'das', 1], ['Ich sehe, ___ es schneit.', 'dass', 1], ['___ Licht ist an.', 'das', 1], ['Er weiß, ___ du kommst.', 'dass', 1], ['Wo liegt ___ Heft?', 'das', 1], ['Wir merken, ___ es spät ist.', 'dass', 1], ['___ Meer ist ruhig.', 'das', 1], ['Ich hoffe, ___ wir gewinnen.', 'dass', 1]
];
G.dass = d => {
  const pool = DASS.filter(x => x[2] <= d);
  const [s, a] = pick(pool);
  const start = s.startsWith('___');
  const cap = w => start ? w[0].toUpperCase() + w.slice(1) : w;
  const ex = a === 'das' ? 'Hier passt »dieses«, »jenes« oder »welches« hinein. Also schreibt man »das« mit einem s.' : 'Hier passt weder »dieses« noch »welches«. »dass« verbindet zwei Sätze, also mit Doppel-s.';
  return mc('Setze ein: das oder dass?', [cap('das'), cap('dass')], cap(a), ex, { ctx: s.replace('___', '<span class="gap">___</span>'), ctxHtml: true, say: s.replace('___', '…'), hint: 'Setz »dieses« oder »welches« ein. Passt eins davon, schreibt man »das«.' });
};

// Englisch 1: Wortschatz  [deutsch, englisch, Gruppe]
const WORDS = [
  ['Hund', 'dog', 'a'], ['Katze', 'cat', 'a'], ['Pferd', 'horse', 'a'], ['Vogel', 'bird', 'a'], ['Fisch', 'fish', 'a'], ['Maus', 'mouse', 'a'], ['Kuh', 'cow', 'a'], ['Schwein', 'pig', 'a'], ['Hase', 'rabbit', 'a'], ['Elefant', 'elephant', 'a'],
  ['Apfel', 'apple', 'f'], ['Brot', 'bread', 'f'], ['Milch', 'milk', 'f'], ['Käse', 'cheese', 'f'], ['Ei', 'egg', 'f'], ['Banane', 'banana', 'f'], ['Wasser', 'water', 'f'], ['Saft', 'juice', 'f'], ['Kuchen', 'cake', 'f'],
  ['Buch', 'book', 's'], ['Stift', 'pen', 's'], ['Lineal', 'ruler', 's'], ['Lehrerin', 'teacher', 's'], ['Schultasche', 'schoolbag', 's'], ['Schere', 'scissors', 's'], ['Klebstoff', 'glue', 's'], ['Tafel', 'board', 's'],
  ['Mutter', 'mother', 'p'], ['Vater', 'father', 'p'], ['Bruder', 'brother', 'p'], ['Schwester', 'sister', 'p'], ['Großmutter', 'grandmother', 'p'], ['Onkel', 'uncle', 'p'], ['Tante', 'aunt', 'p'],
  ['rot', 'red', 'c'], ['blau', 'blue', 'c'], ['grün', 'green', 'c'], ['gelb', 'yellow', 'c'], ['schwarz', 'black', 'c'], ['weiß', 'white', 'c'],
  ['Kopf', 'head', 'b'], ['Hand', 'hand', 'b'], ['Fuß', 'foot', 'b'], ['Auge', 'eye', 'b'], ['Nase', 'nose', 'b'], ['Ohr', 'ear', 'b'],
  ['Sonne', 'sun', 'w'], ['Regen', 'rain', 'w'], ['Schnee', 'snow', 'w'], ['Wolke', 'cloud', 'w'], ['Wind', 'wind', 'w'],
  ['schwimmen', 'swim', 'v'], ['lesen', 'read', 'v'], ['singen', 'sing', 'v'], ['tanzen', 'dance', 'v'], ['malen', 'paint', 'v'], ['laufen', 'run', 'v'], ['kochen', 'cook', 'v'], ['spielen', 'play', 'v'],
['Schaf', 'sheep', 'a'], ['Ente', 'duck', 'a'], ['Löwe', 'lion', 'a'], ['Affe', 'monkey', 'a'], ['Frosch', 'frog', 'a'], ['Bär', 'bear', 'a'],
  ['Kartoffel', 'potato', 'f'], ['Tomate', 'tomato', 'f'], ['Reis', 'rice', 'f'], ['Suppe', 'soup', 'f'], ['Honig', 'honey', 'f'], ['Erdbeere', 'strawberry', 'f'],
  ['Hose', 'trousers', 'k'], ['Jacke', 'jacket', 'k'], ['Hut', 'hat', 'k'], ['Schuh', 'shoe', 'k'], ['Kleid', 'dress', 'k'], ['Rock', 'skirt', 'k'], ['Hemd', 'shirt', 'k'], ['Socke', 'sock', 'k'], ['Pullover', 'jumper', 'k'],
  ['Küche', 'kitchen', 'h'], ['Badezimmer', 'bathroom', 'h'], ['Schlafzimmer', 'bedroom', 'h'], ['Tür', 'door', 'h'], ['Fenster', 'window', 'h'], ['Tisch', 'table', 'h'], ['Stuhl', 'chair', 'h'], ['Bett', 'bed', 'h'], ['Garten', 'garden', 'h'], ['Treppe', 'stairs', 'h'],
  ['Montag', 'Monday', 'd'], ['Dienstag', 'Tuesday', 'd'], ['Mittwoch', 'Wednesday', 'd'], ['Donnerstag', 'Thursday', 'd'], ['Freitag', 'Friday', 'd'], ['Samstag', 'Saturday', 'd'], ['Sonntag', 'Sunday', 'd'],
  ['Stadt', 'town', 'o'], ['Bahnhof', 'station', 'o'], ['Krankenhaus', 'hospital', 'o'], ['Laden', 'shop', 'o'], ['Strand', 'beach', 'o'], ['Bücherei', 'library', 'o'], ['Kino', 'cinema', 'o'], ['Brücke', 'bridge', 'o'],
  ['Mund', 'mouth', 'b'], ['Haare', 'hair', 'b'], ['Bein', 'leg', 'b'], ['Zahn', 'tooth', 'b'], ['Rücken', 'back', 'b'], ['Schulter', 'shoulder', 'b'],
  ['Nebel', 'fog', 'w'], ['Sturm', 'storm', 'w'], ['Gewitter', 'thunderstorm', 'w'], ['Himmel', 'sky', 'w'],
  ['schlafen', 'sleep', 'v'], ['trinken', 'drink', 'v'], ['schreiben', 'write', 'v'], ['springen', 'jump', 'v'], ['fliegen', 'fly', 'v'], ['hören', 'listen', 'v'], ['kaufen', 'buy', 'v'], ['helfen', 'help', 'v'],
  ['groß', 'big', 'j'], ['klein', 'small', 'j'], ['alt', 'old', 'j'], ['neu', 'new', 'j'], ['glücklich', 'happy', 'j'], ['traurig', 'sad', 'j'], ['schnell', 'fast', 'j'], ['langsam', 'slow', 'j'], ['heiß', 'hot', 'j'], ['kalt', 'cold', 'j'],
  ['Freund', 'friend', 'p'], ['Baby', 'baby', 'p'], ['Großvater', 'grandfather', 'p'], ['Cousine', 'cousin', 'p'],
  ['Heft', 'exercise book', 's'], ['Radiergummi', 'rubber', 's'], ['Klassenzimmer', 'classroom', 's'], ['Hausaufgaben', 'homework', 's'],
  ['Ziege', 'goat', 'a'], ['Wolf', 'wolf', 'a'], ['Fuchs', 'fox', 'a'], ['Schlange', 'snake', 'a'], ['Biene', 'bee', 'a'], ['Spinne', 'spider', 'a'], ['Eule', 'owl', 'a'], ['Schildkröte', 'tortoise', 'a'],
  ['gehen', 'go', 'v'], ['essen', 'eat', 'v'], ['sehen', 'see', 'v'], ['öffnen', 'open', 'v'], ['schließen', 'close', 'v'], ['lernen', 'learn', 'v'], ['sprechen', 'speak', 'v'], ['werfen', 'throw', 'v'], ['fangen', 'catch', 'v'], ['bauen', 'build', 'v'],
  ['Butter', 'butter', 'f'], ['Zucker', 'sugar', 'f'], ['Möhre', 'carrot', 'f'], ['Birne', 'pear', 'f'], ['Nudeln', 'pasta', 'f'], ['Fleisch', 'meat', 'f'], ['Salat', 'salad', 'f'], ['Kekse', 'biscuits', 'f'],
  ['Mathe', 'maths', 's'], ['Pause', 'break', 's'], ['Schüler', 'pupil', 's'], ['Wörterbuch', 'dictionary', 's'], ['Stundenplan', 'timetable', 's'], ['Spitzer', 'sharpener', 's'], ['Taschenrechner', 'calculator', 's'],
  ['Finger', 'finger', 'b'], ['Knie', 'knee', 'b'], ['Arm', 'arm', 'b'], ['Bauch', 'tummy', 'b'], ['Gesicht', 'face', 'b'], ['Hals', 'neck', 'b'], ['Zeh', 'toe', 'b'],
  ['Sohn', 'son', 'p'], ['Tochter', 'daughter', 'p'], ['Eltern', 'parents', 'p'], ['Nachbar', 'neighbour', 'p'], ['Zwillinge', 'twins', 'p'],
  ['Wohnzimmer', 'living room', 'h'], ['Dach', 'roof', 'h'], ['Wand', 'wall', 'h'], ['Boden', 'floor', 'h'], ['Schrank', 'cupboard', 'h'], ['Lampe', 'lamp', 'h'], ['Sofa', 'sofa', 'h'], ['Keller', 'cellar', 'h'],
  ['jung', 'young', 'j'], ['stark', 'strong', 'j'], ['müde', 'tired', 'j'], ['hungrig', 'hungry', 'j'], ['laut', 'loud', 'j'], ['leise', 'quiet', 'j'], ['schön', 'beautiful', 'j'], ['lustig', 'funny', 'j'],
  ['Eis', 'ice', 'w'], ['Regenbogen', 'rainbow', 'w'], ['Blitz', 'lightning', 'w'], ['Donner', 'thunder', 'w'], ['sonnig', 'sunny', 'w'], ['windig', 'windy', 'w'],
  ['Mantel', 'coat', 'k'], ['Mütze', 'cap', 'k'], ['Schal', 'scarf', 'k'], ['Handschuhe', 'gloves', 'k'], ['Stiefel', 'boots', 'k'], ['Gürtel', 'belt', 'k'],
  ['Schule', 'school', 'o'], ['Park', 'park', 'o'], ['Markt', 'market', 'o'], ['Kirche', 'church', 'o'], ['Bauernhof', 'farm', 'o'], ['Flughafen', 'airport', 'o'], ['Hafen', 'harbour', 'o'], ['Museum', 'museum', 'o'],
  ['Januar', 'January', 'd'], ['März', 'March', 'd'], ['Juli', 'July', 'd'], ['Oktober', 'October', 'd'], ['Dezember', 'December', 'd'], ['Wochenende', 'weekend', 'd'],
  ['orange', 'orange', 'c'], ['lila', 'purple', 'c'], ['rosa', 'pink', 'c'], ['braun', 'brown', 'c'], ['grau', 'grey', 'c']
];
G.words = (d, canSpeak) => {
  const w = pick(WORDS); const same = shuffle(WORDS.filter(x => x[2] === w[2] && x !== w)).slice(0, 3);
  if (d === 1) return mc(`Was heißt »${w[0]}« auf Englisch?`, shuffle([w, ...same].map(x => x[1])), w[1], `${w[0]} = ${w[1]}`, { say: w[1], sayLang: 'en-GB', sayAfter: true, hint: `Das englische Wort beginnt mit »${w[1][0]}«.` });
  if (d === 3 && canSpeak) return mc('Hör genau hin: Was bedeutet das Wort?', shuffle([w, ...same].map(x => x[0])), w[0], `${w[1]} = ${w[0]}`, { listen: w[1], say: w[1], sayLang: 'en-GB', hint: `Hör es dir noch einmal an. Das deutsche Wort beginnt mit »${w[0][0]}«.` });
  return mc(`Was bedeutet »${w[1]}«?`, shuffle([w, ...same].map(x => x[0])), w[0], `${w[1]} = ${w[0]}`, { say: w[1], sayLang: 'en-GB', hint: `Das deutsche Wort beginnt mit »${w[0][0]}«.` });
};

// Englisch 2: Simple present  [Satz, Lösung, Optionen, Stufe, Hinweis]
const PRESENT = [
  ['My sister ___ football.', 'plays', ['play', 'plays', 'playing'], 1, 'Bei he, she, it hängt man im simple present ein -s an: she plays.'],
  ['I ___ to school by bus.', 'go', ['go', 'goes', 'going'], 1, 'Bei I, you, we, they bleibt das Verb ohne -s: I go.'],
  ['We ___ pizza on Fridays.', 'eat', ['eat', 'eats', 'eating'], 1, 'Bei we bleibt das Verb ohne -s: we eat.'],
  ['The dog ___ in the garden.', 'sleeps', ['sleep', 'sleeps', 'sleeping'], 1, '»The dog« ist »it«, also mit -s: it sleeps.'],
  ['They ___ in a big house.', 'live', ['live', 'lives', 'living'], 1, 'Bei they bleibt das Verb ohne -s: they live.'],
  ['She ___ the piano.', 'plays', ['play', 'plays', 'playing'], 1, 'Bei she hängt man ein -s an: she plays.'],
  ['You ___ very fast.', 'run', ['run', 'runs', 'running'], 1, 'Bei you bleibt das Verb ohne -s: you run.'],
  ['It ___ a lot in April.', 'rains', ['rain', 'rains', 'raining'], 1, 'Bei it hängt man ein -s an: it rains.'],
  ['The children ___ songs.', 'sing', ['sing', 'sings', 'singing'], 1, '»The children« sind »they«, also ohne -s: they sing.'],
  ['Tom ___ his homework after lunch.', 'does', ['do', 'does', 'doing'], 2, 'Bei he wird aus do »does«.'],
  ['My dad ___ the dishes.', 'washes', ['wash', 'washes', 'washing'], 2, 'Endet ein Verb auf -sh, -ch, -s oder -x, hängt man -es an: he washes.'],
  ['Ben ___ TV every evening.', 'watches', ['watch', 'watches', 'watching'], 2, 'Nach -ch kommt -es: he watches.'],
  ['My mum ___ to work at eight.', 'goes', ['go', 'goes', 'going'], 2, 'Aus go wird bei she »goes«.'],
  ['Lisa ___ two cats.', 'has', ['have', 'has', 'having'], 2, 'Aus have wird bei he, she, it »has«.'],
  ['___ she like apples?', 'Does', ['Do', 'Does'], 3, 'Fragen mit he, she, it beginnen mit »Does«.'],
  ['___ you play tennis?', 'Do', ['Do', 'Does'], 3, 'Fragen mit I, you, we, they beginnen mit »Do«.'],
  ['He ___ like spiders.', "doesn't", ["don't", "doesn't"], 3, "Verneinung bei he, she, it: »doesn't«."],
  ['We ___ have a car.', "don't", ["don't", "doesn't"], 3, "Verneinung bei I, you, we, they: »don't«."],
  ['___ your brother read comics?', 'Does', ['Do', 'Does'], 3, '»Your brother« ist »he«, also »Does«.'],
  ['I ___ eat fish.', "don't", ["don't", "doesn't"], 3, "Bei I heißt die Verneinung »don't«."],
['My cat ___ milk.', 'likes', ['like', 'likes', 'liking'], 1, '»My cat« ist »it«, also mit -s: it likes.'], ['We ___ English at school.', 'learn', ['learn', 'learns', 'learning'], 1, 'Bei we bleibt das Verb ohne -s.'],
  ['He ___ a red bike.', 'rides', ['ride', 'rides', 'riding'], 1, 'Bei he hängt man ein -s an.'], ['You ___ good pictures.', 'draw', ['draw', 'draws', 'drawing'], 1, 'Bei you bleibt das Verb ohne -s.'],
  ['The sun ___ in the east.', 'rises', ['rise', 'rises', 'rising'], 1, '»The sun« ist »it«, also mit -s.'], ['Our teacher ___ us a story.', 'tells', ['tell', 'tells', 'telling'], 1, '»Our teacher« ist »he« oder »she«, also mit -s.'], ['They ___ in the park.', 'play', ['play', 'plays', 'playing'], 1, 'Bei they bleibt das Verb ohne -s.'],
  ['Anna ___ her teeth every morning.', 'brushes', ['brush', 'brushes', 'brushing'], 2, 'Nach -sh hängt man -es an: she brushes.'], ['My brother ___ his room on Saturdays.', 'tidies', ['tidy', 'tidies', 'tidys'], 2, 'Konsonant + y wird zu -ies: tidy → tidies.'],
  ['The bird ___ south in winter.', 'flies', ['fly', 'flies', 'flys'], 2, 'Konsonant + y wird zu -ies: fly → flies.'], ['He ___ old bikes.', 'fixes', ['fix', 'fixes', 'fixs'], 2, 'Nach -x hängt man -es an: he fixes.'], ['Mum ___ the radio in the morning.', 'switches on', ['switch on', 'switches on', 'switching on'], 2, 'Nach -ch kommt -es: she switches.'], ['The baby ___ a lot.', 'cries', ['cry', 'cries', 'crys'], 2, 'Konsonant + y wird zu -ies: cry → cries.'],
  ['___ they live in London?', 'Do', ['Do', 'Does'], 3, 'Fragen mit they beginnen mit »Do«.'], ['___ the shop open at eight?', 'Does', ['Do', 'Does'], 3, '»The shop« ist »it«, also »Does«.'], ['My parents ___ drink coffee.', "don't", ["don't", "doesn't"], 3, "»My parents« sind »they«, also »don't«."],
  ['The cat ___ like water.', "doesn't", ["don't", "doesn't"], 3, "»The cat« ist »it«, also »doesn't«."], ['Where ___ your grandma live?', 'does', ['do', 'does'], 3, '»Your grandma« ist »she«, also »does«.'], ['What ___ you want for lunch?', 'do', ['do', 'does'], 3, 'Mit you heißt es »do«.'],
  ["She doesn't ___ fish.", 'like', ['like', 'likes'], 3, "Nach doesn't steht das Verb ohne -s."], ['Does he ___ football?', 'play', ['play', 'plays'], 3, 'Nach does steht das Verb ohne -s.'],
['Tom ___ to music.', 'listens', ['listen', 'listens', 'listening'], 1, '»Tom« ist »he«, also mit -s.'], ['I ___ my bike to school.', 'ride', ['ride', 'rides', 'riding'], 1, 'Bei I bleibt das Verb ohne -s.'], ['She ___ apples.', 'loves', ['love', 'loves', 'loving'], 1, 'Bei she hängt man ein -s an.'],
  ['We ___ at seven.', 'get up', ['get up', 'gets up', 'getting up'], 1, 'Bei we bleibt das Verb ohne -s.'], ['The baby ___ a lot.', 'sleeps', ['sleep', 'sleeps', 'sleeping'], 1, '»The baby« ist »it«, also mit -s.'], ['You ___ very well.', 'sing', ['sing', 'sings', 'singing'], 1, 'Bei you bleibt das Verb ohne -s.'],
  ['Ben ___ in a band.', 'plays', ['play', 'plays', 'playing'], 1, '»Ben« ist »he«, also mit -s.'], ['They ___ near the sea.', 'live', ['live', 'lives', 'living'], 1, 'Bei they bleibt das Verb ohne -s.'], ['My aunt ___ a big car.', 'drives', ['drive', 'drives', 'driving'], 1, '»My aunt« ist »she«, also mit -s.'],
  ['I ___ comics.', 'read', ['read', 'reads', 'reading'], 1, 'Bei I bleibt das Verb ohne -s.'], ['The shop ___ at nine.', 'opens', ['open', 'opens', 'opening'], 1, '»The shop« ist »it«, also mit -s.'], ['Our cat ___ fish.', 'eats', ['eat', 'eats', 'eating'], 1, '»Our cat« ist »it«, also mit -s.'],
  ['My mum ___ the bus to work.', 'takes', ['take', 'takes', 'taking'], 1, '»My mum« ist »she«, also mit -s.'], ['We ___ football on Saturdays.', 'play', ['play', 'plays', 'playing'], 1, 'Bei we bleibt das Verb ohne -s.'], ['The dog ___ in the garden.', 'sleeps', ['sleep', 'sleeps', 'sleeping'], 1, '»The dog« ist »it«, also mit -s.'],
  ['I ___ milk every morning.', 'drink', ['drink', 'drinks', 'drinking'], 1, 'Bei I bleibt das Verb ohne -s.'], ['Sara ___ to school.', 'walks', ['walk', 'walks', 'walking'], 1, '»Sara« ist »she«, also mit -s.'], ['They ___ pizza.', 'like', ['like', 'likes', 'liking'], 1, 'Bei they bleibt das Verb ohne -s.'], ['He ___ the piano.', 'plays', ['play', 'plays', 'playing'], 1, 'Bei he hängt man ein -s an.'],
  ['The sun ___ in the east.', 'rises', ['rise', 'rises', 'rising'], 1, '»The sun« ist »it«, also mit -s.'], ['You ___ fast.', 'run', ['run', 'runs', 'running'], 1, 'Bei you bleibt das Verb ohne -s.'], ['My brother ___ comics.', 'collects', ['collect', 'collects', 'collecting'], 1, '»My brother« ist »he«, also mit -s.'],
  ['She ___ her teeth twice a day.', 'brushes', ['brush', 'brushes', 'brushing'], 2, 'Nach -sh kommt -es: she brushes.'], ['The baby ___ a lot.', 'cries', ['cry', 'cries', 'crying'], 2, 'Nach Konsonant + y wird aus y »ies«: cry → cries.'], ['He ___ to the shop.', 'goes', ['go', 'goes', 'going'], 2, 'Aus go wird bei he »goes«.'],
  ['Tom ___ his bike every day.', 'fixes', ['fix', 'fixes', 'fixing'], 2, 'Nach -x kommt -es: he fixes.'], ['My sister ___ English.', 'studies', ['study', 'studies', 'studying'], 2, 'Nach Konsonant + y: study → studies.'], ['Grandma ___ a cat.', 'has', ['have', 'has', 'having'], 2, 'Bei he, she, it heißt es »has«.'],
  ['The bird ___ in the tree.', 'flies', ['fly', 'flies', 'flying'], 2, 'Nach Konsonant + y: fly → flies.'], ['Lea ___ the window.', 'closes', ['close', 'closes', 'closing'], 2, 'Bei she hängt man ein -s an: closes.'], ['He ___ his friend.', 'misses', ['miss', 'misses', 'missing'], 2, 'Nach -ss kommt -es: misses.'], ['Dad ___ the car on Sundays.', 'washes', ['wash', 'washes', 'washing'], 2, 'Nach -sh kommt -es: washes.'],
  ['___ your brother play chess?', 'Does', ['Do', 'Does'], 3, 'Fragen mit he, she, it beginnen mit »Does«.'], ['___ they live in London?', 'Do', ['Do', 'Does'], 3, 'Fragen mit I, you, we, they beginnen mit »Do«.'], ['___ the shop open at nine?', 'Does', ['Do', 'Does'], 3, '»The shop« ist »it«: Does.'],
  ["We ___ like rainy days.", "don't", ["don't", "doesn't"], 3, "Verneinung bei we: »don't«."], ["My cat ___ eat fish.", "doesn't", ["don't", "doesn't"], 3, "»My cat« ist »it«: doesn't."], ["I ___ know the answer.", "don't", ["don't", "doesn't"], 3, "Verneinung bei I: »don't«."],
  ['Does she ___ football?', 'play', ['play', 'plays', 'playing'], 3, 'Nach »does« steht das Verb ohne -s.'], ["He doesn't ___ coffee.", 'drink', ['drink', 'drinks', 'drinking'], 3, "Nach »doesn't« steht das Verb ohne -s."], ['___ you speak German?', 'Do', ['Do', 'Does'], 3, 'Fragen mit you beginnen mit »Do«.'], ['Where ___ Paul live?', 'does', ['do', 'does'], 3, '»Paul« ist »he«: does.'],
  ['Mia ___ cats.', 'loves', ['love', 'loves', 'loving'], 1, '»Mia« ist »she«, also mit -s.'], ['We ___ in a big house.', 'live', ['live', 'lives', 'living'], 1, 'Bei we bleibt das Verb ohne -s.'], ['It ___ a lot in April.', 'rains', ['rain', 'rains', 'raining'], 1, 'Bei it hängt man ein -s an.'],
  ['I ___ to bed at nine.', 'go', ['go', 'goes', 'going'], 1, 'Bei I bleibt das Verb ohne -s.'], ['My friend ___ a dog.', 'wants', ['want', 'wants', 'wanting'], 1, '»My friend« ist »he« oder »she«, also mit -s.'], ['They ___ to school by bus.', 'go', ['go', 'goes', 'going'], 1, 'Bei they bleibt das Verb ohne -s.'],
  ['Our teacher ___ funny stories.', 'tells', ['tell', 'tells', 'telling'], 1, '»Our teacher« ist »he« oder »she«, also mit -s.'], ['You ___ good pictures.', 'paint', ['paint', 'paints', 'painting'], 1, 'Bei you bleibt das Verb ohne -s.']
];
G.present = d => {
  const [s, a, opts, lv, hint] = pick(PRESENT.filter(x => x[3] <= d));
  const o = d === 1 && opts.length === 3 ? opts.slice(0, 2) : opts;
  return mc('Welche Form passt?', o, a, hint, { ctx: s.replace('___', '<span class="gap">___</span>'), ctxHtml: true, say: s.replace('___', a), sayLang: 'en-GB', sayAfter: true, hint: lv === 3 ? 'Wer ist gemeint? Ersetze es durch he, she, it oder I, you, we, they. Bei he, she, it heißt es »does« oder »doesn\'t«.' : 'Wer ist gemeint? Ersetze es durch he, she, it oder I, you, we, they. Bei he, she, it braucht das Verb ein -s.' });
};

// Sachunterricht 1: Tiere ordnen  [Tier, Klasse, Stufe, Erklärung?]
const TIERE = [
  ['Hund', 'Säugetier', 1], ['Katze', 'Säugetier', 1], ['Kuh', 'Säugetier', 1], ['Amsel', 'Vogel', 1], ['Adler', 'Vogel', 1], ['Forelle', 'Fisch', 1], ['Hai', 'Fisch', 1, 'Haie atmen mit Kiemen – sie sind Fische.'],
  ['Frosch', 'Amphibie', 1, 'Frösche leben als Kaulquappen im Wasser und später auch an Land – typisch für Amphibien.'], ['Eidechse', 'Reptil', 1], ['Schlange', 'Reptil', 1],
  ['Krokodil', 'Reptil', 2, 'Krokodile haben eine Haut aus Hornschuppen und legen Eier mit fester Schale – Reptilien.'], ['Kröte', 'Amphibie', 2], ['Molch', 'Amphibie', 2], ['Karpfen', 'Fisch', 2], ['Eule', 'Vogel', 2], ['Pferd', 'Säugetier', 2],
  ['Schildkröte', 'Reptil', 2, 'Schildkröten sind Reptilien, auch die, die im Wasser leben.'], ['Hering', 'Fisch', 2], ['Igel', 'Säugetier', 2], ['Specht', 'Vogel', 2],
  ['Wal', 'Säugetier', 3, 'Wale atmen mit Lungen und säugen ihre Jungen – sie sind Säugetiere, keine Fische.'], ['Delfin', 'Säugetier', 3, 'Delfine atmen Luft und säugen ihre Jungen – Säugetiere.'],
  ['Fledermaus', 'Säugetier', 3, 'Fledermäuse fliegen, haben aber ein Fell und säugen ihre Jungen – Säugetiere.'], ['Pinguin', 'Vogel', 3, 'Pinguine können nicht fliegen, haben aber Federn und legen Eier – Vögel.'],
  ['Strauß', 'Vogel', 3, 'Der Strauß kann nicht fliegen, hat aber Federn und einen Schnabel – ein Vogel.'], ['Salamander', 'Amphibie', 3, 'Salamander haben eine feuchte Haut ohne Schuppen – Amphibien.'],
  ['Seepferdchen', 'Fisch', 3, 'Seepferdchen sehen seltsam aus, atmen aber mit Kiemen – Fische.'], ['Blindschleiche', 'Reptil', 3, 'Die Blindschleiche ist keine Schlange, sondern eine Echse ohne Beine – ein Reptil.'],
  ['Aal', 'Fisch', 3, 'Aale sehen aus wie Schlangen, atmen aber mit Kiemen – Fische.'],
['Schaf', 'Säugetier', 1], ['Maus', 'Säugetier', 1], ['Taube', 'Vogel', 1], ['Ente', 'Vogel', 1], ['Schwan', 'Vogel', 1], ['Lachs', 'Fisch', 1], ['Goldfisch', 'Fisch', 1],
  ['Kreuzotter', 'Reptil', 2, 'Die Kreuzotter ist eine Schlange mit trockener, schuppiger Haut – ein Reptil.'], ['Ringelnatter', 'Reptil', 2], ['Gecko', 'Reptil', 2], ['Laubfrosch', 'Amphibie', 2], ['Bergmolch', 'Amphibie', 2], ['Kolibri', 'Vogel', 2],
  ['Robbe', 'Säugetier', 2, 'Robben leben im Meer, atmen aber Luft und säugen ihre Jungen – Säugetiere.'], ['Maulwurf', 'Säugetier', 2], ['Biber', 'Säugetier', 2], ['Hecht', 'Fisch', 2],
  ['Unke', 'Amphibie', 3, 'Unken sind kleine Froschlurche mit feuchter Haut – Amphibien.'], ['Leguan', 'Reptil', 3, 'Leguane haben Hornschuppen und legen Eier – Reptilien.'], ['Schnabeltier', 'Säugetier', 3, 'Das Schnabeltier legt Eier, säugt seine Jungen aber und hat Fell – ein Säugetier.'],
  ['Rochen', 'Fisch', 3, 'Rochen sind flach, atmen aber mit Kiemen – Fische.'], ['Axolotl', 'Amphibie', 3, 'Der Axolotl bleibt sein Leben lang im Wasser, ist aber ein Lurch – eine Amphibie.'], ['Kiwi', 'Vogel', 3, 'Der Kiwi kann nicht fliegen, hat aber Federn und legt Eier – ein Vogel.'],
  ['Seekuh', 'Säugetier', 3, 'Seekühe leben im Wasser, atmen aber Luft und säugen ihre Jungen – Säugetiere.'], ['Kaiserpinguin', 'Vogel', 3, 'Pinguine haben Federn und legen Eier – Vögel, auch wenn sie schwimmen statt fliegen.'],
['Elefant', 'Säugetier', 1], ['Löwe', 'Säugetier', 1], ['Ziege', 'Säugetier', 1], ['Huhn', 'Vogel', 1], ['Möwe', 'Vogel', 1], ['Spatz', 'Vogel', 1], ['Thunfisch', 'Fisch', 1], ['Barsch', 'Fisch', 1],
  ['Grasfrosch', 'Amphibie', 1], ['Feuersalamander', 'Amphibie', 1], ['Zauneidechse', 'Reptil', 1], ['Kobra', 'Reptil', 1],
  ['Igel', 'Säugetier', 1], ['Fuchs', 'Säugetier', 1], ['Delfin', 'Säugetier', 2, 'Delfine atmen mit Lungen und säugen ihre Jungen – Säugetiere, keine Fische.'], ['Wal', 'Säugetier', 2, 'Wale tauchen zum Atmen auf und säugen ihre Jungen – sie sind Säugetiere.'], ['Fledermaus', 'Säugetier', 2, 'Fledermäuse fliegen, haben aber Fell und säugen ihre Jungen – Säugetiere.'], ['Eichhörnchen', 'Säugetier', 1], ['Maulwurf', 'Säugetier', 2], ['Robbe', 'Säugetier', 2],
  ['Storch', 'Vogel', 1], ['Pinguin', 'Vogel', 2, 'Pinguine können nicht fliegen, haben aber Federn und legen Eier – Vögel.'], ['Strauß', 'Vogel', 2, 'Der Strauß kann nicht fliegen, ist aber ein Vogel: Federn, Schnabel, Eier.'], ['Specht', 'Vogel', 2], ['Papagei', 'Vogel', 1], ['Kolibri', 'Vogel', 3],
  ['Lachs', 'Fisch', 1], ['Hering', 'Fisch', 2], ['Seepferdchen', 'Fisch', 3, 'Seepferdchen sehen ungewöhnlich aus, atmen aber mit Kiemen – Fische.'], ['Aal', 'Fisch', 3, 'Der Aal sieht aus wie eine Schlange, atmet aber mit Kiemen – ein Fisch.'], ['Hecht', 'Fisch', 2], ['Rochen', 'Fisch', 3],
  ['Schildkröte', 'Reptil', 1], ['Blindschleiche', 'Reptil', 3, 'Die Blindschleiche sieht aus wie eine Schlange, ist aber eine Echse ohne Beine – ein Reptil.'], ['Chamäleon', 'Reptil', 2], ['Gecko', 'Reptil', 2], ['Ringelnatter', 'Reptil', 2], ['Leguan', 'Reptil', 3],
  ['Laubfrosch', 'Amphibie', 2], ['Bergmolch', 'Amphibie', 3], ['Erdkröte', 'Amphibie', 2], ['Axolotl', 'Amphibie', 3, 'Der Axolotl lebt im Wasser, ist aber ein Schwanzlurch – eine Amphibie.'], ['Unke', 'Amphibie', 3],
  ['Taube', 'Vogel', 1], ['Wellensittich', 'Vogel', 1], ['Hamster', 'Säugetier', 1], ['Kaninchen', 'Säugetier', 1], ['Goldfisch', 'Fisch', 1], ['Kreuzotter', 'Reptil', 1]
];
const KL_HELP = { 'Säugetier': 'Säugetiere haben meist Fell und säugen ihre Jungen.', Vogel: 'Vögel haben Federn und einen Schnabel und legen Eier.', Fisch: 'Fische atmen mit Kiemen und haben meist Schuppen.', Reptil: 'Reptilien haben trockene Haut mit Hornschuppen.', Amphibie: 'Amphibien haben feuchte Haut und leben im Wasser und an Land.' };
G.tiere = d => {
  const pool = TIERE.filter(x => x[2] <= d);
  const it = pick(d === 3 && rnd(0, 2) > 0 ? TIERE.filter(x => x[2] === 3) : pool);
  return mc(`Zu welcher Tierklasse gehört: ${it[0]}?`, ['Säugetier', 'Vogel', 'Fisch', 'Reptil', 'Amphibie'], it[1], it[3] || `${it[0]}: ${it[1]}. ${KL_HELP[it[1]]}`, { say: `Zu welcher Tierklasse gehört ${it[0]}?`, hint: (it[3] ? 'Lass dich nicht vom Aussehen täuschen. ' : '') + 'Denk an Haut und Atmung: Fell, Federn, Schuppen oder feuchte Haut? Kiemen oder Lunge?' });
};

// Sachunterricht 2: Himmelsrichtungen
const DIRS = ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'];
const ADJ = ['nördlich', 'nordöstlich', 'östlich', 'südöstlich', 'südlich', 'südwestlich', 'westlich', 'nordwestlich'];
const PLACES2 = [['Der Leuchtturm', 'vom Hafen', 'Der Hafen', 'vom Leuchtturm'], ['Die Mühle', 'vom Dorf', 'Das Dorf', 'von der Mühle'], ['Der Turm', 'von der Brücke', 'Die Brücke', 'vom Turm'], ['Die Schule', 'vom Park', 'Der Park', 'von der Schule'], ['Der Wald', 'vom See', 'Der See', 'vom Wald'], ['Das Archiv', 'vom Hafen', 'Der Hafen', 'vom Archiv']];
function dirOpts(ans, all8) {
  const pool = all8 ? DIRS : ['Norden', 'Osten', 'Süden', 'Westen'];
  return shuffle([ans, ...shuffle(pool.filter(x => x !== ans)).slice(0, 3)]);
}
G.kompass = d => {
  const t = rnd(0, 2);
  if (d === 1) {
    if (t === 0) { const q = pick([['Die Sonne geht im ___ auf.', 'Osten'], ['Die Sonne geht im ___ unter.', 'Westen'], ['Mittags steht die Sonne bei uns im ___.', 'Süden']]); return mc(q[0].replace('___', '…'), dirOpts(q[1], false), q[1], 'Merksatz: Im Osten geht die Sonne auf, im Süden nimmt sie ihren Lauf, im Westen wird sie untergehn, im Norden ist sie nie zu sehn.', { hint: 'Denk an den Merksatz: »Im Osten geht die Sonne auf …«' }); }
    const i = pick([0, 2, 4, 6]); const a = DIRS[(i + 4) % 8];
    return mc(`Was liegt gegenüber von ${DIRS[i]}?`, dirOpts(a, false), a, `Gegenüber heißt: eine halbe Drehung. Gegenüber von ${DIRS[i]} liegt ${a}.`, { hint: 'Gegenüber heißt: eine halbe Drehung. Norden und Süden liegen sich gegenüber, Osten und Westen auch.' });
  }
  if (d === 2) {
    if (t === 2) { const i = rnd(0, 7); const a = DIRS[(i + 4) % 8]; return mc(`Was liegt gegenüber von ${DIRS[i]}?`, dirOpts(a, true), a, `Eine halbe Drehung: gegenüber von ${DIRS[i]} liegt ${a}.`, { hint: 'Bei Zwischenrichtungen dreht sich beides um: Aus Nord wird Süd, aus Ost wird West.' }); }
    const i = pick([0, 2, 4, 6]); const right = rnd(0, 1) === 1; const a = DIRS[(i + (right ? 2 : 6)) % 8];
    return mc(`Du schaust nach ${DIRS[i]} und drehst dich nach ${right ? 'rechts' : 'links'}. Wohin schaust du jetzt?`, dirOpts(a, false), a, `Eine Vierteldrehung nach ${right ? 'rechts geht im Uhrzeigersinn: N → O → S → W' : 'links geht gegen den Uhrzeigersinn: N → W → S → O'}. Du schaust nach ${a}.`, { hint: 'Stell dir eine Uhr vor: Rechts herum geht es Norden → Osten → Süden → Westen.' });
  }
  if (t === 0) {
    const i = rnd(0, 7); const p = pick(PLACES2); const a = ADJ[(i + 4) % 8];
    const other = p[2][0].toLowerCase() + p[2].slice(1);
    return mc(`${p[0]} liegt ${ADJ[i]} ${p[1]}. Wie liegt dann ${other} ${p[3]} aus gesehen?`, shuffle([a, ...shuffle(ADJ.filter(x => x !== a)).slice(0, 3)]), a, `Von der anderen Seite gesehen dreht sich die Richtung um: Aus ${ADJ[i]} wird ${a}.`, { hint: 'Wechsle den Standpunkt: Von der anderen Seite gesehen ist die Richtung genau umgekehrt.' });
  }
  const i = rnd(0, 7); const steps = pick([[2, 'rechts'], [6, 'links']]); const a = DIRS[(i + steps[0] + 4) % 8];
  return mc(`Du schaust nach ${DIRS[i]}, drehst dich nach ${steps[1]} und dann einmal ganz um. Wohin schaust du?`, dirOpts(a, true), a, `Nach ${steps[1]}: ${DIRS[(i + steps[0]) % 8]}. Dann umdrehen: ${a}.`, { hint: 'Erst die Vierteldrehung, dann die halbe Drehung. Mach es mit dem Finger auf dem Tisch nach.' });
};

// Mathe 3: Größen umrechnen
const UNITS = [['m', 'cm', 100], ['km', 'm', 1000], ['cm', 'mm', 10], ['kg', 'g', 1000], ['t', 'kg', 1000], ['h', 'min', 60], ['min', 's', 60], ['Tage', 'h', 24], ['€', 'ct', 100], ['l', 'ml', 1000], ['m', 'dm', 10], ['dm', 'cm', 10]];
const dec = x => String(x).replace('.', ',');
G.groessen = d => {
  const [big, small, f] = pick(d === 3 ? UNITS.filter(u => u[2] !== 60 && u[2] !== 24) : UNITS);
  const ex = `1 ${big} = ${fmt(f)} ${small}.`, hint = { hint: `Denk daran: ${ex}` };
  if (d === 1) {
    const a = rnd(2, 9);
    if (rnd(0, 1)) return num(`${a} ${big} = ? ${small}`, a * f, `${ex} Also ${a} ${big} = ${fmt(a * f)} ${small}.`, hint);
    return num(`${fmt(a * f)} ${small} = ? ${big}`, a, `${ex} Also ${fmt(a * f)} ${small} = ${a} ${big}.`, hint);
  }
  if (d === 2) { const a = rnd(1, 8), b = rnd(1, f - 1); return num(`${a} ${big} ${b} ${small} = ? ${small}`, a * f + b, `${ex} ${a} ${big} = ${fmt(a * f)} ${small}, dazu ${b} ${small}: ${fmt(a * f + b)} ${small}.`, hint); }
  const a = rnd(1, 9), frac = pick(f === 10 ? [0.5] : [0.5, 0.25, 0.75]); const v = a + frac;
  const show = x => big === '€' ? x.toFixed(2).replace('.', ',') : dec(x);
  return num(`${show(v)} ${big} = ? ${small}`, Math.round(v * f), `${ex} ${a} ${big} = ${fmt(a * f)} ${small} und ${show(frac)} ${big} = ${fmt(Math.round(frac * f))} ${small}. Zusammen: ${fmt(Math.round(v * f))} ${small}.`, { hint: `Denk daran: ${ex} Rechne den ganzen Teil und den Bruchteil einzeln.` });
};

// Deutsch 3: Zeitformen  [Satz, Zeitform, Stufe]
const ZEIT = [
  ['Ich spiele Fußball.', 'Präsens', 1], ['Der Hund bellt laut.', 'Präsens', 1], ['Wir lesen ein Buch.', 'Präsens', 1], ['Mia schwimmt im See.', 'Präsens', 1],
  ['Ich spielte Fußball.', 'Präteritum', 1], ['Der Hund bellte laut.', 'Präteritum', 1], ['Wir lasen ein Buch.', 'Präteritum', 2], ['Sie ging nach Hause.', 'Präteritum', 2], ['Tom schrieb einen Brief.', 'Präteritum', 2],
  ['Ich habe Fußball gespielt.', 'Perfekt', 1], ['Der Hund hat gebellt.', 'Perfekt', 1], ['Wir sind nach Hause gegangen.', 'Perfekt', 2], ['Sie hat ein Bild gemalt.', 'Perfekt', 1], ['Ben ist gerannt.', 'Perfekt', 2],
  ['Ich werde Fußball spielen.', 'Futur', 1], ['Morgen wird es regnen.', 'Futur', 1], ['Wir werden in die Ferien fahren.', 'Futur', 2],
  ['Ich hatte Fußball gespielt.', 'Plusquamperfekt', 3], ['Sie war schon gegangen.', 'Plusquamperfekt', 3], ['Wir hatten das Buch gelesen.', 'Plusquamperfekt', 3], ['Der Zug war abgefahren.', 'Plusquamperfekt', 3],
['Die Katze schläft.', 'Präsens', 1], ['Ihr lacht laut.', 'Präsens', 1], ['Ich bin müde.', 'Präsens', 2],
  ['Die Katze schlief.', 'Präteritum', 2], ['Ihr lachtet laut.', 'Präteritum', 2], ['Er kam spät nach Hause.', 'Präteritum', 2], ['Wir sangen ein Lied.', 'Präteritum', 2], ['Ich war müde.', 'Präteritum', 3], ['Sie hatte einen Hund.', 'Präteritum', 3],
  ['Die Katze hat geschlafen.', 'Perfekt', 1], ['Ihr habt laut gelacht.', 'Perfekt', 1], ['Wir haben ein Lied gesungen.', 'Perfekt', 1], ['Er ist spät gekommen.', 'Perfekt', 2], ['Das Eis ist geschmolzen.', 'Perfekt', 2],
  ['Die Katze wird schlafen.', 'Futur', 1], ['Ihr werdet lachen.', 'Futur', 1], ['Er wird bald kommen.', 'Futur', 2],
  ['Die Katze hatte geschlafen.', 'Plusquamperfekt', 3], ['Er war spät gekommen.', 'Plusquamperfekt', 3], ['Wir hatten ein Lied gesungen.', 'Plusquamperfekt', 3], ['Das Schiff war gesunken.', 'Plusquamperfekt', 3],
['Wir spielen im Hof.', 'Präsens', 1], ['Der Bus kommt.', 'Präsens', 1], ['Du malst ein Bild.', 'Präsens', 1], ['Wir spielten im Hof.', 'Präteritum', 1], ['Du maltest ein Bild.', 'Präteritum', 1], ['Sie kochte Suppe.', 'Präteritum', 1],
  ['Wir haben im Hof gespielt.', 'Perfekt', 1], ['Du hast ein Bild gemalt.', 'Perfekt', 1], ['Sie hat Suppe gekocht.', 'Perfekt', 1], ['Wir werden im Hof spielen.', 'Futur', 1], ['Du wirst ein Bild malen.', 'Futur', 1], ['Sie wird Suppe kochen.', 'Futur', 1],
  ['Die Katze schläft auf dem Sofa.', 'Präsens', 1], ['Ich trinke Kakao.', 'Präsens', 1], ['Die Kinder lachen.', 'Präsens', 1], ['Es regnet.', 'Präsens', 1], ['Die Katze schlief auf dem Sofa.', 'Präteritum', 1], ['Ich trank Kakao.', 'Präteritum', 2], ['Die Kinder lachten.', 'Präteritum', 1], ['Es regnete.', 'Präteritum', 1],
  ['Die Katze hat auf dem Sofa geschlafen.', 'Perfekt', 1], ['Ich habe Kakao getrunken.', 'Perfekt', 1], ['Die Kinder haben gelacht.', 'Perfekt', 1], ['Es hat geregnet.', 'Perfekt', 1], ['Die Katze wird auf dem Sofa schlafen.', 'Futur', 1], ['Es wird regnen.', 'Futur', 1], ['Die Kinder werden lachen.', 'Futur', 1],
  ['Wir fuhren ans Meer.', 'Präteritum', 2], ['Er sang ein Lied.', 'Präteritum', 2], ['Sie lief zum Bus.', 'Präteritum', 2], ['Wir sind ans Meer gefahren.', 'Perfekt', 2], ['Er hat ein Lied gesungen.', 'Perfekt', 2], ['Sie ist zum Bus gelaufen.', 'Perfekt', 2], ['Wir werden ans Meer fahren.', 'Futur', 2], ['Er wird ein Lied singen.', 'Futur', 2], ['Morgen schreiben wir eine Arbeit.', 'Präsens', 2],
  ['Wir hatten die Koffer gepackt.', 'Plusquamperfekt', 3], ['Sie hatte das Buch schon gelesen.', 'Plusquamperfekt', 3], ['Er war schon gegangen.', 'Plusquamperfekt', 3], ['Wir hatten den Weg vergessen.', 'Plusquamperfekt', 3], ['Der Zug war schon abgefahren.', 'Plusquamperfekt', 3], ['Es hatte die ganze Nacht geregnet.', 'Plusquamperfekt', 3], ['Ada hatte die Karte gezeichnet.', 'Plusquamperfekt', 3],
  ['Das Schiff ist im Hafen angekommen.', 'Perfekt', 3], ['Das Schiff kam im Hafen an.', 'Präteritum', 3], ['Das Schiff wird im Hafen ankommen.', 'Futur', 3], ['Das Schiff war im Hafen angekommen.', 'Plusquamperfekt', 3]
];
const ZT_HELP = { 'Präsens': 'Präsens ist die Gegenwart: Es passiert jetzt oder immer wieder.', 'Präteritum': 'Präteritum ist Vergangenheit in einem Wort: spielte, ging, las.', Perfekt: 'Perfekt bildet man mit »haben« oder »sein« und dem Partizip: hat gespielt, ist gegangen.', Futur: 'Futur ist die Zukunft: »werden« plus Grundform, zum Beispiel »wird regnen«.', Plusquamperfekt: 'Plusquamperfekt ist die Vorvergangenheit: »hatte« oder »war« plus Partizip.' };
G.zeitformen = d => {
  const pool = ZEIT.filter(x => x[2] <= d); const it = pick(d === 3 && rnd(0, 1) ? ZEIT.filter(x => x[2] === 3) : pool);
  const opts = d === 3 ? ['Präsens', 'Präteritum', 'Perfekt', 'Futur', 'Plusquamperfekt'] : ['Präsens', 'Präteritum', 'Perfekt', 'Futur'];
  return mc('In welcher Zeitform steht der Satz?', opts, it[1], ZT_HELP[it[1]], { ctx: it[0], say: it[0], hint: 'Such die Verben im Satz. »hat« oder »ist« plus Partizip: Perfekt. »wird«: Futur. »hatte« oder »war« plus Partizip: Plusquamperfekt. Nur ein Verb: jetzt oder früher?' });
};

// Englisch 3: Zahlen und Uhrzeit
const EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const enNum = n => n < 20 ? EN1[n] : n === 100 ? 'one hundred' : EN10[Math.floor(n / 10)] + (n % 10 ? '-' + EN1[n % 10] : '');
const enTime = (h, m) => { const nh = h % 12 + 1; if (m === 0) return `${EN1[h] === undefined ? h : enNum(h)} o'clock`; if (m === 30) return `half past ${enNum(h)}`; if (m === 15) return `quarter past ${enNum(h)}`; if (m === 45) return `quarter to ${enNum(nh)}`; return m < 30 ? `${enNum(m)} past ${enNum(h)}` : `${enNum(60 - m)} to ${enNum(nh)}`; };
const clock = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
G.uhrzeit = d => {
  if (d === 1) {
    const n = pick([rnd(11, 19), rnd(2, 9) * 10, rnd(21, 99)]); const set = new Set([n]);
    if (n >= 13 && n <= 19) set.add((n - 10) * 10); if (n % 10 === 0 && n >= 30 && n <= 90) set.add(n / 10 + 10);
    while (set.size < 4) set.add(rnd(11, 99));
    return mc(`Wie heißt ${n} auf Englisch?`, shuffle([...set].map(enNum)), enNum(n), `${n} = ${enNum(n)}. Achtung: -teen ist 13 bis 19, -ty sind die Zehner.`, { say: enNum(n), sayLang: 'en-GB', sayAfter: true, hint: '-teen steht für 13 bis 19, -ty für die Zehner 20, 30, 40 …' });
  }
  const h = rnd(1, 11), m = pick(d === 2 ? [0, 15, 30, 45] : [10, 20, 40, 50, 15, 45]);
  if (d === 2) {
    const right = enTime(h, m);
    const wrong = [enTime(h % 12 + 1, m), m === 30 ? `half past ${enNum(h % 12 + 1)}` : enTime(h, (m + 30) % 60), enTime(h, m === 15 ? 45 : m === 45 ? 15 : (m + 15) % 60)];
    const opts = shuffle([...new Set([right, ...wrong])]).slice(0, 4); if (!opts.includes(right)) opts[0] = right;
    return mc(`Wie sagt man ${clock(h, m)} auf Englisch?`, shuffle(opts), right, m === 30 ? `${clock(h, m)} = ${right}. Vorsicht: Deutsch »halb ${h % 12 + 1}«, Englisch »half past ${enNum(h)}«.` : `${clock(h, m)} = ${right}. »past« heißt nach, »to« heißt vor.`, { say: right, sayLang: 'en-GB', sayAfter: true, hint: '»past« heißt nach, »to« heißt vor. Vorsicht: »half past seven« ist halb acht.' });
  }
  const txt = enTime(h, m), right = clock(m > 30 ? h : h, m);
  const opts = shuffle([...new Set([right, clock(h % 12 + 1, m), clock(h, 60 - m), clock(h % 12 + 1, 60 - m)])]);
  return mc(`It's ${txt}. Wie spät ist es?`, opts, right, `${txt} = ${right}. »to« zählt bis zur nächsten vollen Stunde, »past« ab der letzten.`, { say: `It's ${txt}`, sayLang: 'en-GB', hint: '»past« zählt ab der letzten vollen Stunde, »to« bis zur nächsten.' });
};

// Sachunterricht 3: Kontinente und Ozeane
const KONT = ['Europa', 'Asien', 'Afrika', 'Nordamerika', 'Südamerika', 'Australien', 'Antarktika'];
const LAND = [['Ägypten', 'Afrika', 1], ['Brasilien', 'Südamerika', 1], ['China', 'Asien', 1], ['Kanada', 'Nordamerika', 1], ['Frankreich', 'Europa', 1], ['Indien', 'Asien', 1], ['Kenia', 'Afrika', 2], ['Mexiko', 'Nordamerika', 2], ['Argentinien', 'Südamerika', 2], ['Japan', 'Asien', 1], ['Norwegen', 'Europa', 1], ['Peru', 'Südamerika', 2], ['Nigeria', 'Afrika', 2], ['USA', 'Nordamerika', 1], ['Neuseeland', 'Australien', 3], ['Türkei', 'Asien', 3], ['Spanien', 'Europa', 1], ['Italien', 'Europa', 1], ['Griechenland', 'Europa', 1], ['Polen', 'Europa', 1], ['Island', 'Europa', 2], ['Südafrika', 'Afrika', 1], ['Marokko', 'Afrika', 2], ['Ghana', 'Afrika', 3], ['Chile', 'Südamerika', 2], ['Kolumbien', 'Südamerika', 3], ['Vietnam', 'Asien', 2], ['Thailand', 'Asien', 2], ['Indonesien', 'Asien', 3], ['Saudi-Arabien', 'Asien', 3], ['Kuba', 'Nordamerika', 3],
  ['Schweden', 'Europa', 1], ['Österreich', 'Europa', 1], ['Portugal', 'Europa', 1], ['Irland', 'Europa', 2], ['Ungarn', 'Europa', 2], ['Kroatien', 'Europa', 2], ['Finnland', 'Europa', 2],
  ['Äthiopien', 'Afrika', 2], ['Tansania', 'Afrika', 3], ['Algerien', 'Afrika', 3], ['Madagaskar', 'Afrika', 3], ['Senegal', 'Afrika', 3],
  ['Südkorea', 'Asien', 2], ['Pakistan', 'Asien', 3], ['Mongolei', 'Asien', 2], ['Philippinen', 'Asien', 3], ['Nepal', 'Asien', 3],
  ['Venezuela', 'Südamerika', 3], ['Bolivien', 'Südamerika', 3], ['Uruguay', 'Südamerika', 3], ['Jamaika', 'Nordamerika', 3], ['Guatemala', 'Nordamerika', 3], ['Papua-Neuguinea', 'Australien', 3]
];
const ERDE = [
  ['Welcher ist der größte Ozean der Erde?', 'Pazifik', ['Pazifik', 'Atlantik', 'Indischer Ozean', 'Arktischer Ozean'], 2, 'Der Pazifik ist größer als alle Kontinente zusammen.'],
  ['Welcher Ozean liegt zwischen Europa und Nordamerika?', 'Atlantik', ['Pazifik', 'Atlantik', 'Indischer Ozean', 'Arktischer Ozean'], 1, 'Der Atlantik trennt Europa und Afrika von Amerika.'],
  ['Welcher Ozean liegt zwischen Afrika und Australien?', 'Indischer Ozean', ['Pazifik', 'Atlantik', 'Indischer Ozean', 'Arktischer Ozean'], 2, 'Der Indische Ozean liegt südlich von Asien, zwischen Afrika und Australien.'],
  ['Welcher ist der größte Kontinent?', 'Asien', ['Asien', 'Afrika', 'Europa', 'Nordamerika'], 1, 'Asien ist der größte Kontinent, dort leben auch die meisten Menschen.'],
  ['Welcher Kontinent liegt am Südpol und ist fast ganz mit Eis bedeckt?', 'Antarktika', ['Antarktika', 'Arktis', 'Australien', 'Südamerika'], 1, 'Antarktika liegt am Südpol. Die Arktis am Nordpol ist dagegen vor allem gefrorenes Meer.'],
  ['Wie viele Kontinente zählt man meistens?', '7', ['5', '6', '7', '8'], 2, 'Meist zählt man sieben: Europa, Asien, Afrika, Nordamerika, Südamerika, Australien, Antarktika.'],
  ['Welcher Kontinent liegt südlich von Europa, nur durch das Mittelmeer getrennt?', 'Afrika', ['Afrika', 'Asien', 'Südamerika', 'Australien'], 1, 'Zwischen Europa und Afrika liegt das Mittelmeer.'],
  ['Welcher Kontinent ist zugleich ein einziges Land?', 'Australien', ['Australien', 'Antarktika', 'Europa', 'Afrika'], 3, 'Australien ist Kontinent und Staat zugleich. Antarktika gehört keinem Staat.'],
  ['Was teilt die Erde in eine Nord- und eine Südhalbkugel?', 'Der Äquator', ['Der Äquator', 'Der Nullmeridian', 'Der Polarkreis', 'Die Datumsgrenze'], 3, 'Der Äquator läuft einmal um die Mitte der Erde.'],
['Wie heißt der höchste Berg der Erde?', 'Mount Everest', ['Mount Everest', 'Zugspitze', 'Mont Blanc', 'Kilimandscharo'], 1, 'Der Mount Everest im Himalaya ist fast 8 850 Meter hoch.'],
  ['Auf welchem Kontinent liegt die Sahara?', 'Afrika', ['Afrika', 'Asien', 'Australien', 'Südamerika'], 1, 'Die Sahara liegt im Norden Afrikas.'],
  ['Wie lange braucht die Erde, um sich einmal um sich selbst zu drehen?', '24 Stunden', ['24 Stunden', 'eine Woche', 'einen Monat', 'ein Jahr'], 1, 'Eine Drehung dauert einen Tag: 24 Stunden.'],
  ['Wie lange braucht die Erde für eine Runde um die Sonne?', 'ein Jahr', ['einen Tag', 'einen Monat', 'ein Jahr', 'zehn Jahre'], 1, 'Einmal um die Sonne dauert etwa 365 Tage.'],
  ['Welches Meer liegt zwischen Europa und Afrika?', 'Mittelmeer', ['Mittelmeer', 'Ostsee', 'Nordsee', 'Rotes Meer'], 1, 'Das Mittelmeer trennt Südeuropa von Nordafrika.'],
  ['Warum gibt es Tag und Nacht?', 'Weil sich die Erde dreht.', ['Weil sich die Erde dreht.', 'Weil die Sonne nachts ausgeht.', 'Weil der Mond die Sonne verdeckt.', 'Weil Wolken das Licht schlucken.'], 2, 'Die Seite der Erde, die zur Sonne zeigt, hat Tag, die andere Nacht.'],
  ['Welcher Fluss gilt meist als der längste der Erde?', 'Nil', ['Nil', 'Rhein', 'Donau', 'Themse'], 2, 'Der Nil in Afrika ist über 6 600 Kilometer lang.'],
  ['Auf welchem Kontinent leben die meisten Menschen?', 'Asien', ['Asien', 'Europa', 'Afrika', 'Nordamerika'], 2, 'Mehr als die Hälfte aller Menschen lebt in Asien.'],
  ['Wie heißt das Meer rund um den Nordpol?', 'Arktischer Ozean', ['Arktischer Ozean', 'Indischer Ozean', 'Mittelmeer', 'Pazifik'], 2, 'Rund um den Nordpol liegt der Arktische Ozean, auch Nordpolarmeer genannt.'],
  ['Welcher ist der kleinste Kontinent?', 'Australien', ['Australien', 'Europa', 'Antarktika', 'Südamerika'], 2, 'Australien ist der kleinste Kontinent.'],
  ['Welche ist die größte heiße Wüste der Erde?', 'Sahara', ['Sahara', 'Gobi', 'Atacama', 'Kalahari'], 2, 'Die Sahara ist ungefähr so groß wie die USA.'],
  ['In welchem Gebirge liegt der Mount Everest?', 'Himalaya', ['Himalaya', 'Alpen', 'Anden', 'Pyrenäen'], 3, 'Der Himalaya liegt in Asien und hat die höchsten Berge der Welt.'],
  ['Welches Gebirge zieht sich an der Westküste Südamerikas entlang?', 'Anden', ['Anden', 'Alpen', 'Himalaya', 'Ural'], 3, 'Die Anden sind das längste Gebirge der Erde.'],
  ['Welche gedachte Linie teilt die Erde in Ost und West?', 'Der Nullmeridian', ['Der Nullmeridian', 'Der Äquator', 'Der Polarkreis', 'Der Wendekreis'], 3, 'Der Nullmeridian läuft durch Greenwich in London von Pol zu Pol.'],
  ['Welcher Kontinent ist der größte?', 'Asien', ['Asien', 'Afrika', 'Europa', 'Australien'], 1, 'Asien ist der größte Kontinent; dort leben auch die meisten Menschen.'],
  ['Welcher Kontinent liegt am Südpol?', 'Antarktika', ['Antarktika', 'Australien', 'Südamerika', 'Afrika'], 1, 'Antarktika ist fast ganz von Eis bedeckt.'],
  ['Auf welchem Kontinent liegt Deutschland?', 'Europa', ['Europa', 'Asien', 'Afrika', 'Nordamerika'], 1, 'Deutschland liegt mitten in Europa.'],
  ['Wie nennt man ein Modell der Erde als Kugel?', 'Globus', ['Globus', 'Atlas', 'Kompass', 'Lupe'], 1, 'Ein Globus zeigt die Erde als Kugel, ein Atlas ist ein Buch mit Karten.'],
  ['Was ist größer: ein Ozean oder ein See?', 'ein Ozean', ['ein Ozean', 'ein See', 'beide gleich', 'kommt auf das Wetter an'], 1, 'Ozeane sind die riesigen Meere zwischen den Kontinenten.'],
  ['Wie viel der Erdoberfläche ist ungefähr mit Wasser bedeckt?', 'etwa zwei Drittel', ['etwa ein Zehntel', 'etwa die Hälfte', 'etwa zwei Drittel', 'fast alles'], 2, 'Rund 70 von 100 Teilen der Erdoberfläche sind Wasser.'],
  ['Welcher ist der längste Fluss Afrikas?', 'Nil', ['Nil', 'Kongo', 'Niger', 'Amazonas'], 2, 'Der Nil fließt durch Ägypten ins Mittelmeer.'],
  ['Durch welchen Kontinent fließt der Amazonas?', 'Südamerika', ['Südamerika', 'Afrika', 'Asien', 'Australien'], 2, 'Der Amazonas fließt durch den größten Regenwald der Erde in Südamerika.'],
  ['Wie heißt die größte Wüste Afrikas?', 'Sahara', ['Sahara', 'Gobi', 'Atacama', 'Kalahari'], 2, 'Die Sahara liegt im Norden Afrikas.'],
  ['Welches Gebirge liegt in Südamerika?', 'Anden', ['Anden', 'Alpen', 'Himalaya', 'Rocky Mountains'], 2, 'Die Anden ziehen sich an der Westküste Südamerikas entlang.'],
  ['Wie lange braucht die Erde für eine Runde um die Sonne?', 'ein Jahr', ['einen Tag', 'einen Monat', 'ein Jahr', 'zehn Jahre'], 2, 'Ein Umlauf um die Sonne dauert etwa 365 Tage.'],
  ['Warum gibt es Tag und Nacht?', 'Die Erde dreht sich um sich selbst.', ['Die Erde dreht sich um sich selbst.', 'Die Sonne geht aus.', 'Der Mond verdeckt die Sonne.', 'Die Wolken werden dunkel.'], 2, 'In 24 Stunden dreht sich die Erde einmal: Die Seite zur Sonne hat Tag.'],
  ['Welcher Ozean ist der kälteste?', 'Arktischer Ozean', ['Pazifik', 'Atlantik', 'Indischer Ozean', 'Arktischer Ozean'], 2, 'Der Arktische Ozean liegt am Nordpol und ist oft zugefroren.'],
  ['Welcher Kontinent hat die meisten Länder?', 'Afrika', ['Afrika', 'Europa', 'Asien', 'Südamerika'], 3, 'Afrika hat über 50 Staaten.'],
  ['Wie heißt die Linie, an der man die Zeit auf der Erde zählt (0 Grad Länge)?', 'Nullmeridian', ['Nullmeridian', 'Äquator', 'Wendekreis', 'Polarkreis'], 3, 'Der Nullmeridian läuft durch Greenwich bei London.'],
  ['Welcher Fluss ist der längste Europas?', 'Wolga', ['Wolga', 'Donau', 'Rhein', 'Elbe'], 3, 'Die Wolga fließt durch Russland ins Kaspische Meer.'],
  ['In welcher Klimazone liegt der Regenwald?', 'in den Tropen', ['in den Tropen', 'in der Polarzone', 'in der gemäßigten Zone', 'in der Wüste'], 3, 'Tropischer Regenwald wächst nahe dem Äquator, wo es warm und feucht ist.'],
  ['Welcher Kontinent ist der kleinste?', 'Australien', ['Australien', 'Europa', 'Antarktika', 'Südamerika'], 3, 'Australien ist der kleinste Kontinent.'],
  ['Warum ist es am Äquator besonders warm?', 'Die Sonne steht dort sehr hoch.', ['Die Sonne steht dort sehr hoch.', 'Dort gibt es keine Wolken.', 'Dort ist die Erde näher an der Sonne.', 'Dort gibt es viele Vulkane.'], 3, 'Am Äquator fallen die Sonnenstrahlen fast senkrecht ein und wärmen stark.'],
  ['Welches Meer liegt zwischen Europa und Afrika?', 'Mittelmeer', ['Mittelmeer', 'Nordsee', 'Rotes Meer', 'Ostsee'], 3, 'Das Mittelmeer trennt Südeuropa von Nordafrika.']
];
G.erde = d => {
  if (rnd(0, 1)) { const it = pick(ERDE.filter(x => x[3] <= d)); return mc(it[0], it[2], it[1], it[4], { say: it[0], hint: 'Stell dir eine Weltkarte oder einen Globus vor.' }); }
  const [land, k] = pick(LAND.filter(x => x[2] <= d));
  return mc(`Auf welchem Kontinent liegt ${land}?`, shuffle([k, ...shuffle(KONT.filter(x => x !== k)).slice(0, 3)]), k, `${land} liegt in ${k}.`, { say: `Auf welchem Kontinent liegt ${land}?`, hint: 'Stell dir die Weltkarte vor. Liegt das Land eher oben, unten, links oder rechts von Europa?' });
};


// ---------- Weitere Aufgabenarten für die ersten Themen (jede vierte Aufgabe etwa) ----------
const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const roman = n => ROM.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const optsOf = (answer, wrong, n = 3) => shuffle([answer, ...shuffle([...new Set(wrong.map(String))].filter(x => x !== String(answer))).slice(0, n)]);
const mix = (base, extra) => (d, sp) => rnd(0, 3) === 0 ? extra(d, sp) : base(d, sp);
G.zahlen = mix(G.zahlen, d => {
  if (d === 1) {
    if (rnd(0, 1)) { const a = rnd(10, 90) * 1000, s = pick([1000, 10000]), b = a + 2 * s; return num(`Welche Zahl liegt genau in der Mitte zwischen ${fmt(a)} und ${fmt(b)}?`, a + s, `Der Abstand ist ${fmt(2 * s)}. Die Hälfte davon ist ${fmt(s)}: ${fmt(a)} + ${fmt(s)} = ${fmt(a + s)}.`, { hint: 'Wie weit liegen die beiden Zahlen auseinander? Geh die Hälfte davon weiter.' }); }
    const s = pick([100, 1000]), a = rnd(20, 90) * s; return num(`Setze die Reihe fort: ${fmt(a)}, ${fmt(a + s)}, ${fmt(a + 2 * s)}, …`, a + 3 * s, `Jedes Mal kommen ${fmt(s)} dazu: ${fmt(a + 3 * s)}.`, { hint: 'Um wie viel wächst die Zahl von einem Schritt zum nächsten?' });
  }
  if (d === 2) {
    if (rnd(0, 1)) { const a = rnd(100, 899) * 1000 + rnd(0, 999), s = pick([10000, 100000]), up = rnd(0, 1); if (!up && a < s) return num(`Welche Zahl ist um ${fmt(s)} größer als ${fmt(a)}?`, a + s, `${fmt(a)} + ${fmt(s)} = ${fmt(a + s)}. Nur eine Stelle ändert sich.`, { hint: 'Nur eine Stelle ändert sich. Welche?' }); return num(`Welche Zahl ist um ${fmt(s)} ${up ? 'größer' : 'kleiner'} als ${fmt(a)}?`, up ? a + s : a - s, `${fmt(a)} ${up ? '+' : '−'} ${fmt(s)} = ${fmt(up ? a + s : a - s)}. Nur eine Stelle ändert sich.`, { hint: 'Nur eine Stelle ändert sich. Welche?' }); }
    const [q, a, u] = pick([['Wie viele Tausender hat eine Million?', 1000, 'Tausender'], ['Wie viele Hunderttausender hat eine Million?', 10, 'Hunderttausender'], ['Wie viele Zehntausender hat eine Million?', 100, 'Zehntausender'], ['Wie viele Nullen hat eine Million?', 6, 'Nullen']]); return num(q, a, `Eine Million schreibt man 1 000 000. Sie hat ${fmt(a)} ${u}.`, { hint: 'Schreib eine Million auf: 1 000 000. Wie viele Nullen, wie viele Dreiergruppen?' });
  }
  if (rnd(0, 1)) { const n = rnd(4, 89); return num(`Welche Zahl ist das? (römische Zahl)`, n, `${roman(n)} = ${n}. I = 1, V = 5, X = 10, L = 50. Steht ein kleineres Zeichen vor einem größeren, wird abgezogen: IV = 4, IX = 9, XL = 40.`, { ctx: roman(n), hint: 'I = 1, V = 5, X = 10, L = 50. Steht ein kleines Zeichen vor einem großen, wird es abgezogen.' }); }
  const s = pick([25000, 50000, 125000]), a = rnd(1, 4) * s; return num(`Setze die Reihe fort: ${fmt(a)}, ${fmt(a + s)}, ${fmt(a + 2 * s)}, …`, a + 3 * s, `Jedes Mal kommen ${fmt(s)} dazu: ${fmt(a + 3 * s)}.`, { hint: 'Rechne die Differenz zweier Nachbarn aus.' });
});
G.rechnen = mix(G.rechnen, d => {
  if (d === 1) { const a = rnd(2, 9), b = rnd(2, 9), z = pick([10, 100]); return rnd(0, 1) ? num(`${fmt(a * z)} · ${b} = ?`, a * b * z, `${a} · ${b} = ${a * b}, dazu ${z === 10 ? 'eine Null' : 'zwei Nullen'}: ${fmt(a * b * z)}.`, { hint: `Rechne erst ${a} · ${b}, dann häng die Nullen an.` }) : num(`${fmt(a * b * z)} : ${b} = ?`, a * z, `${a * b} : ${b} = ${a}, dazu ${z === 10 ? 'eine Null' : 'zwei Nullen'}: ${fmt(a * z)}.`, { hint: `Rechne erst ${a * b} : ${b}, dann häng die Nullen an.` }); }
  if (d === 2) { const a = rnd(2, 20), b = rnd(2, 9), c = rnd(2, 9); return rnd(0, 1) ? num(`${a} + ${b} · ${c} = ?`, a + b * c, `Punkt vor Strich: erst ${b} · ${c} = ${b * c}, dann ${a} + ${b * c} = ${a + b * c}.`, { hint: 'Punktrechnung (mal, geteilt) kommt vor Strichrechnung (plus, minus).' }) : num(`(${a} + ${b}) · ${c} = ?`, (a + b) * c, `Klammern zuerst: ${a} + ${b} = ${a + b}, dann · ${c} = ${(a + b) * c}.`, { hint: 'Was in der Klammer steht, rechnest du zuerst.' }); }
  if (rnd(0, 1)) { const a = rnd(2, 9) * 100 + pick([-3, -2, -1, 1, 2, 3]), b = rnd(2, 9) * 10 + pick([-1, 1, 2]), ra = Math.round(a / 100) * 100, rb = Math.round(b / 10) * 10, e = ra * rb; return mc(`Überschlage: ${a} · ${b} ist ungefähr …`, shuffle([e, e * 10, e / 10, e * 2].map(fmt)), fmt(e), `Runde: ${a} ≈ ${ra}, ${b} ≈ ${rb}. ${ra} · ${rb} = ${fmt(e)}.`, { hint: `Runde ${a} auf Hunderter und ${b} auf Zehner, dann rechne.` }); }
  const k = pick([3, 9]), qs = n => String(n).split('').reduce((x, y) => x + +y, 0); let yes; do yes = rnd(100, 999); while (yes % k); const no = []; while (no.length < 3) { const v = rnd(100, 999); if (v % k && !no.includes(v)) no.push(v); }
  return mc(`Welche Zahl ist durch ${k} teilbar?`, shuffle([yes, ...no].map(String)), String(yes), `Quersumme von ${yes}: ${String(yes).split('').join(' + ')} = ${qs(yes)}. Die ist durch ${k} teilbar, also auch ${yes}.`, { hint: `Bilde die Quersumme: Ist sie durch ${k} teilbar, ist es die Zahl auch.` });
});
const LEN = [['1 km', 100000], ['900 m', 90000], ['1 m', 100], ['95 cm', 95], ['1 200 mm', 120], ['12 dm', 120], ['80 cm', 80], ['1,5 m', 150], ['140 cm', 140], ['2 m', 200], ['250 cm', 250], ['3 000 mm', 300]];
G.groessen = mix(G.groessen, d => {
  if (d === 1) { let o; do o = shuffle(LEN).slice(0, 3); while (new Set(o.map(x => x[1])).size < 3); const m = o.reduce((a, b) => b[1] > a[1] ? b : a); return mc('Was ist am längsten?', o.map(x => x[0]), m[0], `In Zentimeter: ${o.map(x => `${x[0]} = ${fmt(x[1])} cm`).join(', ')}. Am längsten: ${m[0]}.`, { hint: 'Rechne alles in dieselbe Einheit um, zum Beispiel in Zentimeter.' }); }
  if (d === 2) { const a = rnd(1, 4), b = rnd(1, 9) * 100, c = rnd(1, 9) * 50; return num(`${a} kg ${b} g + ${c} g = ? g`, a * 1000 + b + c, `${a} kg ${b} g = ${fmt(a * 1000 + b)} g. Dazu ${c} g: ${fmt(a * 1000 + b + c)} g.`, { hint: 'Rechne erst alles in Gramm um: 1 kg = 1 000 g.' }); }
  const s = rnd(7, 15) * 60 + pick([5, 15, 20, 35, 45, 50]), dur = rnd(70, 200); return num(`Von ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} Uhr bis ${Math.floor((s + dur) / 60)}:${String((s + dur) % 60).padStart(2, '0')} Uhr. Wie viele Minuten sind das?`, dur, `Bis zur nächsten vollen Stunde, dann die vollen Stunden, dann den Rest: zusammen ${dur} Minuten.`, { hint: 'Zähle erst bis zur nächsten vollen Stunde, dann in ganzen Stunden weiter.' });
});
const DXY = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
G.kompass = mix(G.kompass, d => {
  if (d === 1) { const it = pick([['Wohin zeigt die Nadel eines Kompasses?', 'Norden', ['Norden', 'Süden', 'Osten', 'Westen'], 'Die Kompassnadel zeigt nach Norden.'], ['Wo ist auf den meisten Landkarten Norden?', 'oben', ['oben', 'unten', 'links', 'rechts'], 'Landkarten sind fast immer so gedruckt, dass Norden oben ist.'], ['Wo ist auf einer Landkarte Osten, wenn Norden oben ist?', 'rechts', ['oben', 'unten', 'links', 'rechts'], 'Norden oben, Süden unten, Westen links, Osten rechts.'], ['Wo ist auf einer Landkarte Westen, wenn Norden oben ist?', 'links', ['oben', 'unten', 'links', 'rechts'], 'Norden oben, Süden unten, Westen links, Osten rechts.'], ['Wo ist auf einer Landkarte Süden, wenn Norden oben ist?', 'unten', ['oben', 'unten', 'links', 'rechts'], 'Norden oben, Süden unten, Westen links, Osten rechts.'],
    ['Wie viele Haupthimmelsrichtungen gibt es?', '4', ['2', '4', '6', '8'], 'Norden, Osten, Süden, Westen.'], ['Welche Richtung liegt zwischen Norden und Osten?', 'Nordosten', ['Nordosten', 'Nordwesten', 'Südosten', 'Südwesten'], 'Zwischen Norden und Osten liegt Nordosten.'], ['Welche Richtung liegt zwischen Süden und Westen?', 'Südwesten', ['Nordosten', 'Nordwesten', 'Südosten', 'Südwesten'], 'Zwischen Süden und Westen liegt Südwesten.'],
    ['Wofür steht das W auf dem Kompass?', 'Westen', ['Westen', 'Wasser', 'Wind', 'Weg'], 'N, O, S, W: Norden, Osten, Süden, Westen.'], ['Wofür steht das O auf dem Kompass?', 'Osten', ['Osten', 'Oben', 'Ozean', 'Ort'], 'N, O, S, W: Norden, Osten, Süden, Westen.'], ['Du schaust nach Norden. Was liegt hinter dir?', 'Süden', ['Norden', 'Osten', 'Süden', 'Westen'], 'Hinter dir liegt die Gegenrichtung: Süden.'], ['Du schaust nach Osten. Was liegt hinter dir?', 'Westen', ['Norden', 'Osten', 'Süden', 'Westen'], 'Hinter dir liegt die Gegenrichtung: Westen.'],
  ['Wo geht die Sonne auf?', 'im Osten', ['im Osten', 'im Westen', 'im Norden', 'im Süden'], 'Die Sonne geht im Osten auf.'], ['Wo geht die Sonne unter?', 'im Westen', ['im Osten', 'im Westen', 'im Norden', 'im Süden'], 'Die Sonne geht im Westen unter.'],
    ['Wo steht die Sonne bei uns mittags?', 'im Süden', ['im Norden', 'im Osten', 'im Süden', 'im Westen'], 'Mittags steht die Sonne bei uns im Süden.'], ['Wofür steht das N auf dem Kompass?', 'Norden', ['Norden', 'Nebel', 'Nacht', 'Nähe'], 'N, O, S, W: Norden, Osten, Süden, Westen.'],
    ['Wofür steht das S auf dem Kompass?', 'Süden', ['Süden', 'Sonne', 'See', 'Stadt'], 'N, O, S, W: Norden, Osten, Süden, Westen.'], ['Was ist die Gegenrichtung von Osten?', 'Westen', ['Norden', 'Osten', 'Süden', 'Westen'], 'Osten und Westen liegen sich gegenüber.'],
    ['Was ist die Gegenrichtung von Norden?', 'Süden', ['Norden', 'Osten', 'Süden', 'Westen'], 'Norden und Süden liegen sich gegenüber.'], ['Welche Richtung liegt zwischen Norden und Westen?', 'Nordwesten', ['Nordosten', 'Nordwesten', 'Südosten', 'Südwesten'], 'Zwischen Norden und Westen liegt Nordwesten.'],
    ['Welche Richtung liegt zwischen Süden und Osten?', 'Südosten', ['Nordosten', 'Nordwesten', 'Südosten', 'Südwesten'], 'Zwischen Süden und Osten liegt Südosten.'], ['Du schaust nach Süden. Was liegt hinter dir?', 'Norden', ['Norden', 'Osten', 'Süden', 'Westen'], 'Hinter dir liegt die Gegenrichtung: Norden.'],
    ['Du schaust nach Westen. Was liegt hinter dir?', 'Osten', ['Norden', 'Osten', 'Süden', 'Westen'], 'Hinter dir liegt die Gegenrichtung: Osten.'], ['Du schaust nach Norden. Wo ist rechts?', 'Osten', ['Norden', 'Osten', 'Süden', 'Westen'], 'Schaust du nach Norden, ist rechts Osten und links Westen.'],
    ['Du schaust nach Norden. Wo ist links?', 'Westen', ['Norden', 'Osten', 'Süden', 'Westen'], 'Schaust du nach Norden, ist links Westen.'], ['Was hilft dir, ohne Kompass Norden zu finden?', 'der Sonnenstand', ['der Sonnenstand', 'die Uhrzeit allein', 'der Wind', 'ein Lineal'], 'Morgens steht die Sonne im Osten, mittags im Süden, abends im Westen.']
]); return mc(it[0], it[2], it[1], it[3], { hint: 'Denk an eine Landkarte: Norden oben, Osten rechts.' }); }
  const mv = [], n = d === 2 ? 2 : 3; let x = 0, y = 0; const dirs = [[0, 1, 'Norden'], [1, 0, 'Osten'], [0, -1, 'Süden'], [-1, 0, 'Westen']];
  for (let i = 0; i < n; i++) { const [dx, dy, nm] = pick(dirs.filter(q => !mv.length || q[2] !== mv[mv.length - 1][1])), k = rnd(1, 4); mv.push([k, nm]); x += dx * k; y += dy * k; }
  if (!x && !y) { x = 1; mv.push([1, 'Osten']); }
  const path = mv.map(([k, nm]) => `${k} ${k === 1 ? 'Feld' : 'Felder'} nach ${nm}`).join(', dann ');
  if (d === 3 && rnd(0, 1)) return num(`Auf einem Raster gehst du ${path}. Wie viele Felder müsstest du mindestens gehen, um direkt zurückzukommen (nur nach Norden, Süden, Osten oder Westen)?`, Math.abs(x) + Math.abs(y), `Am Ende bist du ${Math.abs(x)} Felder nach ${x >= 0 ? 'Osten' : 'Westen'} und ${Math.abs(y)} nach ${y >= 0 ? 'Norden' : 'Süden'} vom Start entfernt. Zusammen ${Math.abs(x) + Math.abs(y)}.`, { hint: 'Rechne Nord und Süd gegeneinander, dann Ost und West. Dann zählst du beides zusammen.' });
  const i = DXY.findIndex(([a, b]) => a === Math.sign(x) && b === Math.sign(y)), a = DIRS[i];
  return mc(`Auf einem Raster gehst du ${path}. In welcher Richtung liegt dein Ziel vom Start aus?`, dirOpts(a, true), a, `Am Ende bist du ${x ? `${Math.abs(x)} nach ${x > 0 ? 'Osten' : 'Westen'}` : 'weder östlich noch westlich'} und ${y ? `${Math.abs(y)} nach ${y > 0 ? 'Norden' : 'Süden'}` : 'weder nördlich noch südlich'} gegangen: ${a}.`, { hint: 'Zeichne den Weg mit dem Finger nach. Wo landest du – oben, unten, links, rechts?' });
});
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
G.uhrzeit = mix(G.uhrzeit, d => {
  if (d === 1) { const i = rnd(0, 11); return mc(`Wie heißt »der ${i + 1}.« auf Englisch?`, optsOf(ORD[i], ORD.filter(x => x !== ORD[i])), ORD[i], `${i + 1}. = ${ORD[i]}. Merke: first, second, third sind unregelmäßig, danach meist -th.`, { say: ORD[i], sayLang: 'en-GB', sayAfter: true, hint: 'Die ersten drei sind besonders: first, second, third. Danach hängt man meist -th an.' }); }
  if (d === 2) { const i = rnd(0, 11); return rnd(0, 1) ? mc(`Welcher Monat kommt nach ${MON[i]}?`, optsOf(MON[(i + 1) % 12], MON), MON[(i + 1) % 12], `Nach ${MON[i]} kommt ${MON[(i + 1) % 12]} (${MON_DE[(i + 1) % 12]}).`, { say: `Which month comes after ${MON[i]}?`, sayLang: 'en-GB', hint: `${MON[i]} ist ${MON_DE[i]}. Welcher Monat kommt danach?` }) : mc(`Wie heißt ${MON_DE[i]} auf Englisch?`, optsOf(MON[i], MON), MON[i], `${MON_DE[i]} = ${MON[i]}. Monatsnamen schreibt man im Englischen groß.`, { say: MON[i], sayLang: 'en-GB', sayAfter: true, hint: 'Die englischen Monatsnamen klingen fast wie die deutschen.' }); }
  const h = rnd(1, 10), m = pick([0, 15, 30, 45]), add = pick([15, 30, 45]), t2 = h * 60 + m + add, h2 = Math.floor(t2 / 60), m2 = t2 % 60;
  const right = enTime(h2, m2), wrong = [enTime(h2 % 12 + 1, m2), enTime(h, m), enTime(h2, (m2 + 15) % 60)];
  return mc(`It's ${enTime(h, m)}. What time is it ${add === 15 ? 'a quarter of an hour' : add === 30 ? 'half an hour' : 'three quarters of an hour'} later?`, optsOf(right, wrong), right, `${clock(h, m)} + ${add} Minuten = ${clock(h2, m2)}: ${right}.`, { say: `It's ${enTime(h, m)}.`, sayLang: 'en-GB', hint: 'Rechne erst auf Deutsch in Ziffern, dann sag es auf Englisch: past = nach, to = vor.' });
});

R.TOPICS = {
  zahlen:    { island: 'quarz', name: 'Große Zahlen', grade: 'Klasse 4–5', blurb: 'Bis zur Million lesen, runden, ordnen – und römisch', echo: 'volt', gen: G.zahlen },
  rechnen:   { island: 'quarz', name: 'Schriftlich rechnen', grade: 'Klasse 4', blurb: 'Schriftlich, im Kopf, Punkt vor Strich, Überschlag', echo: 'trigon', gen: G.rechnen },
  wortarten: { island: 'tinte', name: 'Wortarten', grade: 'Klasse 4', blurb: 'Nomen, Verben, Adjektive und mehr erkennen', echo: 'sepia', gen: G.wortarten },
  dass:      { island: 'tinte', name: 'das oder dass', grade: 'Klasse 5', blurb: 'Den Unterschied sicher hören und schreiben', echo: 'zaesur', gen: G.dass },
  words:     { island: 'wind', name: 'Wortschatz', grade: 'Klasse 4–5', blurb: 'Tiere, Essen, Kleidung, Haus, Orte, Wochentage', echo: 'zephyr', gen: G.words },
  present:   { island: 'wind', name: 'Simple present', grade: 'Klasse 5', blurb: 'he, she, it – das s muss mit; do und does', echo: 'passat', gen: G.present },
  tiere:     { island: 'wurzel', name: 'Tiere ordnen', grade: 'Klasse 4–5', blurb: 'Säugetiere, Vögel, Fische, Reptilien, Amphibien', echo: 'borke', gen: G.tiere },
  kompass:   { island: 'wurzel', name: 'Himmelsrichtungen', grade: 'Klasse 4–5', blurb: 'Orientierung mit Sonne und Kompass', echo: 'lotus', gen: G.kompass },
  groessen:  { island: 'quarz', name: 'Größen umrechnen', grade: 'Klasse 4–5', blurb: 'Längen, Gewichte, Zeit und Geld', echo: 'kobalt', gen: G.groessen },
  zeitformen:{ island: 'tinte', name: 'Zeitformen', grade: 'Klasse 4–5', blurb: 'Präsens, Präteritum, Perfekt, Futur und mehr', echo: 'schnoerkel', gen: G.zeitformen },
  uhrzeit:   { island: 'wind', name: 'Zahlen und Uhrzeit', grade: 'Klasse 4–5', blurb: 'thirteen oder thirty? Ordnungszahlen, Monate, Uhrzeit', echo: 'kumulus', gen: G.uhrzeit },
  erde:      { island: 'wurzel', name: 'Kontinente und Ozeane', grade: 'Klasse 5', blurb: 'Die Erde im Überblick', echo: 'orchis', gen: G.erde }
};
// Merkkarten: die Regel vor dem ersten Üben  [Regel, Beispiele]
R.CARDS = {
  zahlen: ['Große Zahlen liest man in Dreiergruppen von rechts: Einer, Zehner, Hunderter, dann Tausender. Beim Vergleichen gewinnt erst die Zahl mit mehr Stellen, bei gleich vielen die erste größere Ziffer von links. Beim Runden entscheidet die Ziffer rechts neben der Rundungsstelle: ab 5 aufrunden.',
    ['345 678 = 345 Tausender und 678', '48 351 < 48 531 – die Hunderter entscheiden', '72 600 ≈ 73 000 – Hunderterziffer 6, also aufrunden', 'Römisch: I = 1, V = 5, X = 10, L = 50 · XIV = 14']],
  rechnen: ['Schreib die Zahlen stellengerecht untereinander: Einer unter Einer, Zehner unter Zehner. Plus, Minus und Mal rechnest du von rechts nach links und notierst Überträge klein. Geteilt rechnest du von links. Mit der Probe prüfst du dein Ergebnis.',
    ['4 708 + 595: 8 + 5 = 13, schreibe 3, Übertrag 1', 'Probe für 1 284 : 4 = 321 → 321 · 4 = 1 284', '236 · 14 = 236 · 10 + 236 · 4 = 2 360 + 944 = 3 304', 'Punkt vor Strich: 5 + 3 · 4 = 5 + 12 = 17']],
  groessen: ['In die kleinere Einheit wird die Zahl größer (mal), in die größere Einheit kleiner (geteilt). Merk dir die Umrechnungszahlen.',
    ['1 m = 100 cm · 1 km = 1 000 m · 1 cm = 10 mm', '1 kg = 1 000 g · 1 t = 1 000 kg · 1 € = 100 ct', '1 h = 60 min · 1 min = 60 s · 1 Tag = 24 h', '3 m 25 cm = 300 cm + 25 cm = 325 cm', '1 l = 1 000 ml · 1 m = 10 dm · 1 dm = 10 cm']],
  wortarten: ['Nomen benennen Dinge, Lebewesen oder Gefühle und werden großgeschrieben. Verben sagen, was jemand tut. Adjektive beschreiben, wie etwas ist. Pronomen stehen für ein Nomen, Artikel begleiten es.',
    ['Der kleine Hund bellt. → Artikel · Adjektiv · Nomen · Verb', 'Sie spielt Geige. → Pronomen · Verb · Nomen', 'Probe für Nomen: Passt »der«, »die« oder »das« davor?']],
  dass: ['»das« kannst du durch »dieses«, »jenes« oder »welches« ersetzen. »dass« lässt sich nicht ersetzen: Es verbindet zwei Sätze, und davor steht meist ein Komma.',
    ['Das Buch, das (welches) auf dem Tisch liegt, ist alt.', 'Das (dieses) Fahrrad gehört mir.', 'Ich weiß, dass du recht hast. – »welches« passt nicht']],
  zeitformen: ['Präsens: Es passiert jetzt. Präteritum: Vergangenheit in einem Wort. Perfekt: »haben« oder »sein« und Partizip. Futur: »werden« und Grundform. Plusquamperfekt: »hatte« oder »war« und Partizip – das, was noch früher passiert ist.',
    ['ich spiele · ich spielte · ich habe gespielt', 'ich werde spielen · ich hatte gespielt', 'Sie ist gegangen (Perfekt) – sie war gegangen (Plusquamperfekt)']],
  words: ['Lerne Wörter in Gruppen: Tiere, Essen, Kleidung, Haus, Schule, Familie, Farben, Körper, Wetter, Orte, Wochentage, Tätigkeiten und Eigenschaften. Sprich jedes Wort laut nach – mit »Vorlesen« hörst du, wie es klingt. Viele Wörter schreibt man anders, als man sie spricht.',
    ['dog – Hund · cat – Katze · horse – Pferd', 'ruler – Lineal · scissors – Schere · glue – Klebstoff', 'eye – Auge, gesprochen wie »ei«']],
  present: ['Im simple present steht das Verb in der Grundform. Bei he, she und it hängt man ein -s an, nach -sh, -ch, -s und -x ein -es. Fragen und Verneinungen bildet man mit do und don\'t, bei he, she, it mit does und doesn\'t – das Verb bekommt dann kein -s.',
    ['I play – she plays · he watches · it has', 'Do you play tennis? – Does she like apples?', 'We don\'t have a car. – He doesn\'t like spiders.']],
  uhrzeit: ['13 bis 19 enden auf -teen, die Zehner 20, 30, 40 … auf -ty. Bei der Uhrzeit heißt »past« nach und »to« vor, »quarter« ist eine Viertelstunde. Vorsicht: »half past seven« ist 7:30, auf Deutsch »halb acht«.',
    ['fourteen = 14 · forty = 40', 'quarter past three = 3:15 · quarter to five = 4:45', 'twenty past six = 6:20 · half past seven = 7:30', 'first, second, third, fourth … · January, February, March …']],
  tiere: ['Säugetiere haben meist Fell und säugen ihre Jungen. Vögel haben Federn und einen Schnabel. Fische atmen mit Kiemen. Reptilien haben trockene Haut mit Hornschuppen. Amphibien haben feuchte Haut und leben im Wasser und an Land.',
    ['Wal: atmet mit Lungen und säugt → Säugetier', 'Pinguin: Federn und Schnabel → Vogel', 'Frosch: feuchte Haut, Kaulquappe im Wasser → Amphibie']],
  kompass: ['Im Uhrzeigersinn: Norden, Osten, Süden, Westen. Dazwischen liegen Nordosten, Südosten, Südwesten und Nordwesten. Gegenüber liegt die Richtung nach einer halben Drehung. Die Sonne geht im Osten auf, steht mittags im Süden und geht im Westen unter.',
    ['Merksatz: »Nie ohne Seife waschen« – N, O, S, W', 'Gegenüber von Nordosten liegt Südwesten.', 'Liegt der Turm nördlich der Brücke, liegt die Brücke südlich vom Turm.', 'Auf der Karte: Norden oben, Osten rechts. 2 nach Osten und 3 nach Norden → Nordosten.']],
  erde: ['Es gibt sieben Kontinente: Europa, Asien, Afrika, Nordamerika, Südamerika, Australien und Antarktika. Die großen Ozeane sind Pazifik, Atlantik und Indischer Ozean. Der Äquator teilt die Erde in eine Nord- und eine Südhalbkugel.',
    ['Asien ist der größte Kontinent, der Pazifik der größte Ozean.', 'Zwischen Europa und Afrika liegt das Mittelmeer.', 'Australien ist Kontinent und Land zugleich.']]
};
R.TOPIC_ORDER = ['zahlen', 'rechnen', 'groessen', 'wortarten', 'dass', 'zeitformen', 'words', 'present', 'uhrzeit', 'tiere', 'kompass', 'erde'];

// ---------- Level der ersten Region ----------
function plan(list) { // list: [zeit, typ, anzahl?, abstand?]
  const out = []; let last = -1;
  for (const [t, type, n = 1, gap = 2.5] of list) for (let i = 0; i < n; i++) {
    let lane; do { lane = rnd(0, 4); } while (lane === last && Math.random() < 0.7);
    last = lane; out.push({ t: t + i * gap, type, lane });
  }
  return out.sort((a, b) => a.t - b.t);
}
R.LEVELS = [
  { id: 1, name: 'Der Steg', need: 2, energy: 150, intro: 'Ein paar Schleier tasten sich an den Steg heran. Setz zuerst Myzel für Energie, dann Vektor davor.',
    waves: () => plan([[22, 'schleier'], [38, 'schleier'], [52, 'schleier'], [64, 'schleier'], [74, 'schleier'], [100, 'schleier', 4, 2.5]]) },
  { id: 2, name: 'Brandungskante', need: 3, energy: 150, intro: 'Hetzer sind schnell. Lass sie nicht durchrutschen.',
    waves: () => plan([[20, 'schleier'], [34, 'schleier'], [44, 'hetzer'], [56, 'schleier'], [64, 'hetzer'], [72, 'schleier', 2, 4], [100, 'schleier', 3, 2], [104, 'hetzer', 2, 3]]) },
  { id: 3, name: 'Die Kluft', need: 4, energy: 175, intro: 'Ein Koloss. Seine Panzerung schluckt die Hälfte jedes Treffers – außer bei Trigon und Rubin.',
    waves: () => plan([[20, 'schleier'], [32, 'schleier'], [44, 'koloss'], [56, 'schleier', 2, 5], [66, 'hetzer'], [80, 'koloss'], [105, 'schleier', 4, 2], [108, 'hetzer', 2, 3]]) },
  { id: 4, name: 'Windkante', need: 5, energy: 175, intro: 'Aschfalter fliegen über deine Echos hinweg. Vor allem Nomaden aus dem Windhafen treffen sie – oder eine Wolkenmauer hält sie auf.',
    waves: () => plan([[20, 'schleier'], [32, 'aschfalter'], [42, 'schleier', 2, 4], [56, 'aschfalter'], [64, 'hetzer'], [76, 'koloss'], [86, 'hetzer'], [108, 'schleier', 3, 2], [110, 'aschfalter']]) },
  { id: 5, name: 'Nebelbank', need: 6, energy: 200, intro: 'Der Nebel wird dichter. Mehrere Wellen, alle Formen des Schwunds. Neu: Schildträger. Ihr Schild schluckt die ersten Treffer.',
    waves: () => plan([[18, 'schleier', 2, 6], [34, 'hetzer'], [44, 'koloss'], [52, 'aschfalter'], [60, 'schleier', 3, 3], [78, 'koloss'], [84, 'hetzer', 2, 2], [92, 'aschfalter', 2, 4], [118, 'schleier', 4, 1.5], [122, 'koloss', 2, 4], [126, 'aschfalter', 2, 3], [70, 'schildtraeger'], [120, 'schildtraeger']]) },
  { id: 6, name: 'Der Ziffernlose', need: 7, energy: 250, boss: true, intro: 'Der Wächter der Quarzklippen. Solange er lebt, verschwindet deine Energieanzeige. Zähl selbst mit.',
    waves: () => plan([[18, 'schleier', 2, 5], [32, 'hetzer'], [42, 'aschfalter'], [50, 'koloss'], [62, 'schleier', 3, 3], [80, 'waechter'], [92, 'hetzer', 2, 4], [104, 'aschfalter', 2, 5], [118, 'koloss'], [130, 'schleier', 4, 2], [110, 'schildtraeger']]) },
  { id: 7, region: 2, name: 'Leseschwelle', need: 7, energy: 200, intro: 'Tunnler graben sich unter deinem ersten Echo hindurch. Nur Mauern mit tiefen Wurzeln halten sie auf, zum Beispiel Borke und Kobalt.',
    waves: () => plan([[18, 'schleier'], [30, 'tunnler'], [42, 'schleier', 2, 4], [56, 'tunnler'], [66, 'hetzer'], [80, 'tunnler'], [104, 'schleier', 3, 2], [108, 'tunnler', 2, 3]]) },
  { id: 8, region: 2, name: 'Regalgänge', need: 8, energy: 200, intro: 'Zwischen den Regalen ist es eng. Kolosse und Tunnler kommen gemeinsam. Neu: Springer hüpfen über das erste Echo. Nur Mauern halten sie auf.',
    waves: () => plan([[18, 'tunnler'], [30, 'schleier', 2, 4], [44, 'koloss'], [54, 'tunnler', 2, 5], [70, 'hetzer', 2, 3], [84, 'koloss'], [110, 'schleier', 3, 2], [112, 'tunnler', 2, 3], [118, 'koloss'], [62, 'springer'], [96, 'springer']]) },
  { id: 9, region: 2, name: 'Staubkammer', need: 9, energy: 200, intro: 'Trugbilder verwirren deine Echos. Bremse oder stoppe sie mit Glyphen, bevor sie nah genug sind. Neu: Teiler zerfallen in zwei Splitter.',
    waves: () => plan([[18, 'schleier', 2, 5], [34, 'trugbild'], [48, 'schleier'], [56, 'trugbild'], [66, 'tunnler'], [78, 'koloss'], [88, 'trugbild'], [112, 'schleier', 3, 2], [114, 'trugbild', 2, 4], [72, 'teiler'], [100, 'teiler']]) },
  { id: 10, region: 2, name: 'Lesesaal', need: 10, energy: 225, intro: 'Der Lesesaal ist weit und offen. Von oben kommen Aschfalter, von unten Tunnler. Neu: Speier spucken aus der Ferne auf deine Echos. Eine Mauer davor fängt das ab.',
    waves: () => plan([[18, 'schleier', 2, 4], [30, 'aschfalter'], [40, 'tunnler'], [50, 'trugbild'], [60, 'aschfalter', 2, 4], [72, 'koloss'], [84, 'hetzer', 3, 2], [112, 'tunnler', 2, 3], [116, 'aschfalter', 2, 3], [120, 'trugbild'], [46, 'speier'], [94, 'speier']]) },
  { id: 11, region: 2, name: 'Siegelgang', need: 11, energy: 250, intro: 'Der Gang zum Siegel. Alles, was der Schwund hat, kommt jetzt auf dich zu.',
    waves: () => plan([[16, 'schleier', 3, 4], [32, 'tunnler', 2, 4], [44, 'trugbild'], [52, 'koloss'], [60, 'aschfalter', 2, 4], [74, 'hetzer', 3, 2], [86, 'koloss', 2, 6], [114, 'schleier', 4, 1.5], [118, 'trugbild', 2, 3], [122, 'tunnler', 2, 3], [126, 'aschfalter', 2, 3], [58, 'springer'], [70, 'schildtraeger'], [96, 'teiler'], [100, 'speier']]) },
  { id: 12, region: 2, name: 'Die Tilgerin', need: 12, energy: 275, boss: true, intro: 'Die Wächterin des Archivs. Solange sie lebt, löscht sie immer wieder eines deiner Echos aus dem Gedächtnis – es muss neu aufladen.',
    waves: () => plan([[16, 'schleier', 2, 5], [30, 'tunnler'], [40, 'trugbild'], [50, 'koloss'], [60, 'aschfalter', 2, 4], [76, 'tilgerin'], [90, 'tunnler', 2, 4], [102, 'trugbild'], [112, 'koloss'], [124, 'schleier', 4, 2], [128, 'aschfalter', 2, 3], [84, 'springer'], [118, 'speier']]) },
  { id: 13, region: 3, name: 'Anlegestelle', need: 12, energy: 225, intro: 'Sturmsegler fliegen schnell und tief über den Steg. Treffen können sie nur Echos, die auch Flieger treffen – die meisten davon sind Nomaden.',
    waves: () => plan([[18, 'schleier', 2, 5], [30, 'sturmsegler'], [42, 'hetzer'], [52, 'sturmsegler'], [62, 'schleier', 2, 3], [74, 'aschfalter'], [84, 'sturmsegler', 2, 4], [108, 'schleier', 3, 2], [112, 'sturmsegler', 2, 3]]) },
  { id: 14, region: 3, name: 'Segelmacherei', need: 13, energy: 225, intro: 'Strudler wechseln mitten auf dem Feld die Bahn. Eine Lücke in der Nachbarbahn reicht ihnen. Neu: Brecher rennen bis zur ersten Mauer und reißen sie schnell ein.',
    waves: () => plan([[18, 'schleier'], [28, 'strudler'], [40, 'schleier', 2, 4], [54, 'strudler'], [64, 'sturmsegler'], [76, 'koloss'], [86, 'strudler', 2, 5], [110, 'schleier', 3, 2], [114, 'strudler', 2, 3], [70, 'brecher'], [104, 'brecher']]) },
  { id: 15, region: 3, name: 'Die Mole', need: 13, energy: 250, intro: 'Auf der Mole kommen Tunnler und Kolosse zurück. Halte deine Mauern bereit. Neu: Die Nebelmutter heilt andere Gegner. Nimm sie zuerst ins Visier.',
    waves: () => plan([[16, 'schleier', 2, 4], [28, 'tunnler'], [40, 'strudler'], [50, 'koloss'], [60, 'sturmsegler', 2, 4], [74, 'tunnler', 2, 4], [86, 'koloss'], [110, 'strudler', 2, 3], [114, 'schleier', 4, 1.5], [56, 'nebelmutter']]) },
  { id: 16, region: 3, name: 'Sturmtreppe', need: 14, energy: 250, intro: 'Trugbilder verwirren deine Echos, während Sturmsegler über sie hinwegziehen. Neu: Phantome werden unsichtbar. Dann treffen nur Kettenblitz, Durchschlag, Werfer und Fallen.',
    waves: () => plan([[16, 'schleier', 3, 3], [30, 'trugbild'], [40, 'sturmsegler', 2, 3], [52, 'strudler'], [62, 'trugbild'], [72, 'aschfalter', 2, 3], [84, 'koloss'], [108, 'sturmsegler', 3, 2], [112, 'strudler', 2, 3], [46, 'phantom'], [78, 'phantom'], [116, 'phantom']]) },
  { id: 17, region: 3, name: 'Gezeitenbrücke', need: 15, energy: 275, intro: 'Die letzte Brücke vor dem Leuchtfeuer. Alles, was der Schwund im Hafen hat, kommt auf einmal.',
    waves: () => plan([[14, 'schleier', 3, 3], [28, 'strudler', 2, 4], [40, 'koloss'], [48, 'sturmsegler', 2, 3], [60, 'tunnler', 2, 4], [70, 'trugbild'], [80, 'koloss', 2, 5], [106, 'hetzer', 3, 2], [110, 'sturmsegler', 3, 2], [114, 'strudler', 2, 3], [52, 'brecher'], [66, 'nebelmutter'], [90, 'phantom'], [118, 'teiler']]) },
  { id: 18, region: 3, name: 'Die Flaute', need: 15, energy: 300, boss: true, intro: 'Die Wächterin des Windhafens. Solange sie lebt, steht der Wind still: Sammler bringen nur halb so viel Energie, und vom Himmel fällt keine. Setz deine Sammler früh.',
    waves: () => plan([[16, 'schleier', 2, 5], [28, 'sturmsegler'], [38, 'strudler'], [48, 'koloss'], [58, 'aschfalter', 2, 4], [72, 'flaute'], [86, 'sturmsegler', 2, 4], [98, 'strudler', 2, 4], [110, 'koloss'], [122, 'schleier', 4, 1.5], [44, 'phantom'], [92, 'brecher'], [104, 'nebelmutter']]) },
  { id: 19, region: 4, name: 'Waldsaum', need: 15, energy: 225, intro: 'Moderlinge kommen im Schwarm. Wo einer vergeht, bleibt ein Moderfleck: Dort kannst du eine Weile kein Echo setzen. Plane deine Felder vorher.',
    waves: () => plan([[18, 'moderling', 2, 4], [30, 'schleier'], [40, 'moderling', 3, 3], [54, 'hetzer'], [64, 'koloss'], [76, 'moderling', 2, 3], [86, 'springer'], [108, 'moderling', 4, 1.5], [112, 'schleier', 2, 3]]) },
  { id: 20, region: 4, name: 'Dornenhecke', need: 16, energy: 225, intro: 'Dornkriecher tragen Dornen auf dem Rücken. Nahkampf-Echos stechen sich bei jedem Schlag. Schützen aus der Ferne sind besser.',
    waves: () => plan([[18, 'moderling', 2, 4], [30, 'dornkriecher'], [44, 'schleier', 2, 4], [56, 'dornkriecher'], [66, 'schildtraeger'], [78, 'moderling', 3, 2], [88, 'dornkriecher'], [110, 'dornkriecher', 2, 4], [114, 'moderling', 3, 2]]) },
  { id: 21, region: 4, name: 'Sporengrund', need: 16, energy: 250, intro: 'Sporenflieger ziehen über deine Echos und lassen Sporen fallen. Ein Echo darunter arbeitet dann eine Weile halb so schnell. Treffen können sie nur Echos, die auch Flieger treffen.',
    waves: () => plan([[18, 'schleier', 2, 4], [28, 'sporenflieger'], [40, 'moderling', 2, 3], [50, 'sporenflieger'], [60, 'dornkriecher'], [70, 'aschfalter', 2, 4], [82, 'sporenflieger', 2, 4], [108, 'moderling', 3, 2], [112, 'sporenflieger', 2, 3], [118, 'koloss']]) },
  { id: 22, region: 4, name: 'Wurzelgrund', need: 17, energy: 250, intro: 'Unter den Wurzeln graben Tunnler, darüber ziehen Sporen. Halte deine Mauern bereit und lass die Luft nicht unbewacht.',
    waves: () => plan([[16, 'moderling', 3, 3], [28, 'tunnler'], [38, 'sporenflieger'], [48, 'dornkriecher'], [58, 'teiler'], [68, 'tunnler', 2, 4], [80, 'sporenflieger', 2, 3], [90, 'brecher'], [110, 'moderling', 4, 1.5], [114, 'dornkriecher', 2, 3], [120, 'speier']]) },
  { id: 23, region: 4, name: 'Der hohle Baum', need: 18, energy: 275, intro: 'Der letzte Weg zum Herzen des Waldes. Alles, was der Schwund hier hat, kommt auf einmal.',
    waves: () => plan([[14, 'moderling', 3, 3], [26, 'sporenflieger', 2, 3], [38, 'dornkriecher'], [46, 'nebelmutter'], [56, 'phantom'], [64, 'koloss'], [74, 'sporenflieger', 2, 3], [84, 'brecher'], [106, 'moderling', 4, 1.5], [110, 'dornkriecher', 2, 3], [114, 'sporenflieger', 2, 3], [120, 'springer', 2, 3]]) },
  { id: 24, region: 4, name: 'Die Welke', need: 18, energy: 300, boss: true, intro: 'Die Wächterin des Wurzelwalds. Solange sie lebt, welkt der Wald: Immer wieder setzen deine Sammler und Heiler kurz aus. Sammle früh genug Energie.',
    waves: () => plan([[16, 'moderling', 2, 4], [28, 'sporenflieger'], [38, 'dornkriecher'], [48, 'koloss'], [58, 'moderling', 3, 3], [72, 'welke'], [86, 'sporenflieger', 2, 4], [98, 'dornkriecher', 2, 4], [110, 'phantom'], [122, 'moderling', 4, 1.5], [92, 'nebelmutter'], [104, 'brecher']]) }
];
for (const L of R.LEVELS) L.region = L.region || 1;

// ---------- Geschichte ----------
R.INTRO = [
  { who: '', text: 'Der Archipel schwebt über einem Meer aus Nebel. Jede Insel wird von einem Anker gehalten, einem alten Stein, der ihr Wissen bewahrt.' },
  { who: '', text: 'Seit einigen Wochen steigt der Schwund aus der Tiefe. Wo er hinkommt, verschwinden Zahlen von den Uhren und Wörter von den Karten.' },
  { who: 'Ada Korr', text: 'Du bist also die Verstärkung. Gut. Der Schwund fragt nicht, wie alt du bist oder ob du bereit bist.' },
  { who: 'Ada Korr', text: 'Hör zu: Echos erwachen, wenn jemand ihr Wissen beherrscht. Ohne Echos hält kein Anker. So einfach ist das. Und so mühsam.' },
  { who: 'Ada Korr', text: 'So läuft es hier, jeden Tag aufs Neue:', steps: true },
  { who: 'Ada Korr', text: 'Und wie soll ich dich nennen?', ask: true }
];
R.STORY = {
  l1: { who: 'Ada Korr', mood: 'zufrieden', text: 'Nicht schlecht. Der Steg hält. Für heute.' },
  act1: [
    { who: '', text: 'Der Ziffernlose zerfällt zu Nebel. Zwischen den Fetzen treibt etwas: eine Seite aus einem alten Logbuch.' },
    { who: '', text: 'Die Handschrift kennst du. Sie steht auf jeder Karte im Außenposten.' },
    { who: 'Ada Korr', mood: 'besorgt', text: 'Gib das her. … Das ist lange her. Frag mich nicht. Noch nicht.' },
    { who: '', text: 'Ende von Akt 1. Unter »Kampf« wartet jetzt das Tintenarchiv.' }
  ],
  act2: [
    { who: 'Ada Korr', text: 'Das Tintenarchiv. Hier habe ich lesen gelernt. Damals waren die Regale noch voll.' },
    { who: '', text: 'Zwischen den Regalen bewegt sich etwas. Es sieht aus wie ein Echo – aber grau, und es blickt durch dich hindurch.' },
    { who: 'Ada Korr', mood: 'besorgt', text: 'Der Schwund lernt. Er trägt jetzt die Gestalt von Echos. Wir müssen schneller lernen als er.' }
  ],
  act2end: [
    { who: '', text: 'Die Tilgerin zerfließt wie nasse Tinte. Hinter ihr liegt eine Tür mit einem Siegel. Du kennst es – von Adas ältester Karte.' },
    { who: 'Ada Korr', mood: 'besorgt', text: 'Ja. Das ist das Archiv. Ich habe es verschlossen. Und ich hatte einen Grund.' },
    { who: '', text: 'Ende von Akt 2. Unter »Kampf« wartet jetzt der Windhafen.' }
  ],
  act3: [
    { who: '', text: 'Im Windhafen hängen die Segel schlaff. Kein Lüftchen, seit Tagen. Die Windspiele schweigen.' },
    { who: 'Ada Korr', text: 'Ich war hier einmal Kartografin. Ich wollte wissen, wo der Nebel endet. Also bin ich hinuntergefahren, tiefer als jemand vor mir.' },
    { who: 'Ada Korr', mood: 'besorgt', text: 'Ich habe den Weg nach unten gezeichnet. Eine gute Karte. Nur funktioniert ein Weg immer in beide Richtungen.' },
    { who: 'Ada Korr', mood: 'besorgt', text: 'Deshalb das Siegel. Der Schwund hat die Karte nicht. Noch nicht.' }
  ],
  act3end: [
    { who: '', text: 'Die Flaute reißt auf wie eine Wolke. Ein erster Windstoß fährt durch den Hafen, die Segel blähen sich.' },
    { who: 'Ada Korr', mood: 'zufrieden', text: 'Hörst du das? Die Windspiele. So klang es hier früher jeden Morgen.' },
    { who: 'Ada Korr', mood: 'besorgt', text: 'Der Schwund hat den Wind angehalten, um ungestört zu suchen. Er ist weitergezogen, in den Wurzelwald. Dort liegt die letzte Abschrift meiner Karte.' },
    { who: '', text: 'Ende von Akt 3. Unter »Kampf« wartet jetzt der Wurzelwald.' }
  ],
  act4: [
    { who: '', text: 'Im Wurzelwald ist es still. Zu still. Das Laub an den Rändern ist grau, als hätte jemand die Farbe herausgewaschen.' },
    { who: 'Ada Korr', text: 'Hier habe ich die letzte Abschrift versteckt. In einem hohlen Baum, tief zwischen den Wurzeln. Ich dachte, niemand findet sie hier.' },
    { who: 'Ada Korr', mood: 'besorgt', text: 'Der Schwund hat sie fast gefunden. Er lässt den Wald welken, Schritt für Schritt, und sucht in dem, was übrig bleibt.' },
    { who: 'Ada Korr', text: 'Wir halten ihn auf. Und dann tun wir, was ich schon vor Jahren hätte tun sollen.' }
  ],
  act4end: [
    { who: '', text: 'Die Welke sinkt in sich zusammen wie trockenes Laub. Wo sie stand, treibt ein erster grüner Halm aus dem Boden.' },
    { who: '', text: 'Im hohlen Baum liegt die Karte, eingewickelt in Wachstuch. Ada nimmt sie lange in die Hand, ohne sie zu öffnen.' },
    { who: 'Ada Korr', mood: 'besorgt', text: 'Ich war stolz auf diese Karte. Der Weg nach unten, Strich für Strich. Aber manche Wege sollte man nicht aufschreiben.' },
    { who: 'Ada Korr', mood: 'zufrieden', text: 'Ohne den Weg findet der Schwund nicht mehr herauf. Und was schon oben ist, halten deine Echos. Danke. Ich meine das ernst.' },
    { who: '', text: 'Ende von Akt 4. Alle vier Inseln halten. Gewonnene Level kannst du jederzeit noch einmal spielen, auch als Experte.' }
  ],
  tut: [
    'Tippe unten auf Myzel.',
    'Jetzt ein Feld ganz links antippen.',
    'Myzel erzeugt Energie. Tippe die leuchtende Kugel an, sobald sie erscheint.',
    'Setze einen Vektor. Er schießt nach rechts auf alles in seiner Bahn.',
    'Gut. Mehr Myzel-Echos bringen mehr Energie. Behalte alle fünf Bahnen im Blick.'
  ]
};
R.TIPS = [
  'Ein Thema ist gemeistert nach drei starken Expeditionen an verschiedenen Tagen: mindestens 8 von 10 beim ersten Versuch und die höchste Schwierigkeit erreicht.',
  'Risse auf der Karte heißen: Der Schwund nagt an etwas, das du schon konntest. Hol es dir zurück.',
  'Aschfalter fliegen über alles hinweg. Frag die Nomaden im Windhafen.',
  'Kolosse lachen über kleine Splitter. Über Trigon lachen sie nicht.',
  'Wer einen Fehler selbst verbessert, bekommt trotzdem Essenz. Aufgeben bringt nichts.',
  'Jede Insel hat ein seltenes Echo. Es erwacht, wenn du alle drei Themen der Insel meisterst.',
  'Im Leuchtturm warten Rätsel, die mit keinem Schulfach zu tun haben. Nur mit Denken.',
  'Wähle im Elternbereich die Klasse, dann starten neue Themen mit der passenden Schwierigkeit.',
  'Im Kampf lädt sich der Wissensblitz auf. Eine richtige Antwort trifft alles auf dem Feld.'
];
R.FRAGMENTS = {
  groessen: { title: 'Die Waage im Außenposten', text: 'Im Außenposten steht eine alte Waage mit Gewichten aus Kristall. Früher wog man darauf, wie viel Wissen ein Anker trägt. Seit Jahren zeigt sie jeden Morgen ein bisschen weniger an. Ada sagt, die Waage sei kaputt. Sie glaubt es selbst nicht.' },
  zeitformen: { title: 'Ein Tagebuch in drei Zeiten', text: '»Ich verschloss das Archiv. Ich habe es nie bereut. Ich werde es wieder öffnen, wenn jemand kommt, der stärker ist als ich.« Drei Sätze, drei Zeiten, dieselbe Handschrift.' },
  uhrzeit: { title: 'Die Uhr ohne Zeiger', text: 'Am Turm des Windhafens hängt eine Uhr. Die Zeiger fehlen, aber jemand hat mit Kreide daruntergeschrieben: »quarter to midnight«. Viertel vor Mitternacht. Die Händler sagen, so spät sei es für den Archipel.' },
  erde: { title: 'Die Welt jenseits des Nebels', text: 'In einer Kiste unter Adas Bett liegt ein Globus. Er zeigt keine schwebenden Inseln, sondern Kontinente und Ozeane. Auf dem Fuß steht: »Damit wir nicht vergessen, woher wir kommen.«' },
  zahlen: { title: 'Die Zählung der Anker', text: 'Logbuch des Außenpostens, erster Eintrag. Wir haben die Anker gezählt: 412 auf allen Inseln. Jeder hält mehr Wissen, als ein Mensch in seinem Leben lernen kann. Im nächsten Jahr waren es 409. Niemand weiß, wohin die anderen verschwunden sind.' },
  rechnen: { title: 'Rechnungen am Rand', text: 'Am Rand einer Seekarte stehen Rechnungen, sauber untereinander. Jemand hat ausgerechnet, wie lange der Nebel braucht, um eine Insel zu verschlucken. Das Ergebnis ist doppelt unterstrichen: 17 Tage. Daneben, kleiner: »Wenn niemand etwas tut.«' },
  wortarten: { title: 'Die stummen Schilder', text: 'Im Tintenarchiv hängen Schilder ohne Wörter. Früher stand dort, was in den Regalen liegt. Jetzt sind nur die Artikel übrig: der, die, das, und dahinter nichts. Der Schwund frisst zuerst die Nomen, sagt Ada. Weil sie die Dinge beim Namen nennen.' },
  dass: { title: 'Ein Brief ohne Absender', text: '»Ich weiß, dass ihr mich sucht. Das Archiv, das ihr öffnen wollt, habe ich mit Absicht verschlossen. Glaubt nicht, dass ich es aus Angst getan habe.« Der Brief ist nicht unterschrieben. Die Tinte ist alt, aber nicht so alt wie das Papier.' },
  words: { title: 'Stimmen im Windhafen', text: 'Im Windhafen legten früher Schiffe von fernen Inseln an. Ihre Händler sprachen eine andere Sprache, und die Hüter lernten sie: Geschichten gegen Karten, Lieder gegen Sternbilder. Seit der Schwund kam, hat kein Schiff mehr angelegt.' },
  present: { title: 'Ein Zettel am Funkgerät', text: 'Neben dem alten Funkgerät klebt ein Zettel, auf Englisch: »She keeps the key. She knows the way. She never tells.« Darunter hat jemand mit Bleistift geschrieben: »Wer ist sie?«' },
  tiere: { title: 'Die Listen der Hüter', text: 'Die Hüter haben früher jedes Tier der Inseln aufgeschrieben, geordnet nach Klassen. Auf der letzten Liste fehlen ganze Seiten. Wo der Schwund war, sagt Ada, vergisst die Welt sogar, wer in ihr lebt.' },
  kompass: { title: 'Die Karte mit dem Loch', text: 'Auf Adas ältester Karte ist im Südwesten ein Loch, sauber ausgeschnitten. Daneben ein Pfeil und ein einziges Wort: »versiegelt«. Als du fragst, rollt Ada die Karte zusammen. »Später«, sagt sie.' }
};
}
