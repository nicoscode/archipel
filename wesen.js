// Archipel – 48 weitere Echos mit drei gezeichneten Formen (Wesen, Champion, Titan)
{
const R = window.ARCH;
const BASE = {
  sammler: { cost: 75, cd: 7.5, hp: 300, amount: 30, period: 10 },
  schuetze: { cost: 125, cd: 7.5, hp: 300, dmg: 20, rate: 1.4 },
  kette: { cost: 175, cd: 10, hp: 300, dmg: 18, rate: 1.6 },
  durchschlag: { cost: 200, cd: 12, hp: 320, dmg: 32, rate: 2.4 },
  nahkampf: { cost: 125, cd: 10, hp: 450, dmg: 55, rate: 1.2, reach: 1.4 },
  wall: { cost: 100, cd: 20, hp: 1300 },
  stopp: { cost: 150, cd: 12, hp: 300, dmg: 10, rate: 6.5, stun: 1.7, range: 5 },
  stoss: { cost: 150, cd: 12, hp: 400, dmg: 18, rate: 5.5, push: 1.5, range: 5, air: true },
  heiler: { cost: 110, cd: 12, hp: 320, heal: 45, rate: 3 },
  moerser: { cost: 150, cd: 10, hp: 300, dmg: 40, rate: 3 },
  falle: { cost: 25, cd: 20, hp: 120, dmg: 320, arm: 8 },
  takt: { cost: 125, cd: 12, hp: 350 }
};
function desc(d) {
  const t = { sammler: 'Erzeugt regelmäßig Energie.', schuetze: 'Schießt die Bahn entlang.', kette: 'Trifft die eigene und beide Nachbarbahnen.', durchschlag: 'Trifft alle Gegner der Bahn.', nahkampf: 'Greift an, was direkt vor ihm steht.', wall: 'Mauer, die den Schwund aufhält.', stopp: 'Lässt alles auf seiner Bahn kurz erstarren.', stoss: 'Wirft den vordersten Gegner zurück.', heiler: 'Heilt alle Echos rundherum.', moerser: 'Wirft in hohem Bogen über Schilde hinweg und trifft alles am Aufschlag.', falle: `Lädt sich ${d.arm} Sekunden lang auf und explodiert, sobald ein Gegner darauftritt.`, takt: 'Die Echos auf den acht Feldern rundherum arbeiten ein Drittel schneller.' }[d.role];
  const x = [];
  if (d.air && d.role === 'schuetze') x.push('Trifft auch Flieger.');
  if (d.slow) x.push('Macht Gegner langsam.');
  if (d.pierceArmor) x.push('Panzer helfen nicht.');
  if (d.armor) x.push('Gepanzert.');
  if (d.roots) x.push('Hält auch Tunnler auf.');
  if (d.blocksAir) x.push('Hält auch Flieger auf.');
  if (d.sticky) x.push('Wer an ihr nagt, wird langsam.');
  return [t, ...x].join(' ');
}
// [Schlüssel, Bild-Nr. (0–55, Reihe 7 = 48–55), Familie, Rolle, Extras, [Wesen, Champion, Titan], Geschichte]
const W = [
  // Prismen – Quarzklippen
  ['frostfang', 1, 'prismen', 'schuetze', { slow: 2.5, dmg: 16, rate: 1.3 }, ['Frostfang', 'Frostfürst', 'Eiszeit'], 'Frostfang jagt in den Eisspalten unter den Quarzklippen. Sein Atem lässt alles erstarren, was zu nah kommt – und beim Laufen zählt er immer seine Schritte.'],
  ['hebel', 17, 'prismen', 'nahkampf', { dmg: 70, rate: 1.5, hp: 500 }, ['Hebel', 'Kraftarm', 'Drehmoment'], 'Hebel hat gelernt, dass man mit dem richtigen Ansatz fast alles bewegen kann. Seine Stahlfäuste setzt er immer genau an der richtigen Stelle an.'],
  ['gletscher', 13, 'prismen', 'wall', { hp: 1400, armor: 0.4 }, ['Gletscher', 'Firnriese', 'Eiskönig'], 'Gletscher kommt nur selten von den Gipfeln herab. Steht er einmal vor dem Anker, bewegt ihn nichts mehr – höchstens die Sonne, und auch die nur sehr langsam.'],
  ['bohrschere', 16, 'prismen', 'nahkampf', { pierceArmor: true, reach: 1.3, rate: 1.1 }, ['Bohrschere', 'Spiralzange', 'Tiefenbohrer'], 'Bohrschere gräbt Gänge durch den Kristall der Klippen. Ihr Bohrer dreht sich in vollkommen gleichmäßigen Umdrehungen. Panzer helfen dagegen nichts.'],
  ['bastion', 27, 'prismen', 'wall', { hp: 1600, armor: 0.3 }, ['Bastion', 'Stachelwall', 'Festung'], 'Bastion trägt einen Panzer aus Platten, die perfekt ineinanderpassen wie ein Mosaik. Wer an ihr nagt, bricht sich die Zähne aus.'],
  ['facette', 31, 'prismen', 'takt', {}, ['Facette', 'Prismenwächter', 'Lichtbrecher'], 'Facette besteht aus reinem Kristall. Jedes Licht, das auf sie fällt, bricht sie und lenkt es auf die Echos neben ihr – die arbeiten dann schneller.'],
  ['kubus', 34, 'prismen', 'schuetze', { pierceArmor: true, dmg: 40, rate: 2.2, cost: 175 }, ['Kubus', 'Panzerkäfer', 'Würfelkönig'], 'Kubus hat ein Horn, so gerade wie ein Lineal. Seine Schüsse fliegen schnurgerade und durchschlagen jeden Panzer.'],
  ['zacke', 38, 'prismen', 'moerser', {}, ['Zacke', 'Sägekamm', 'Urzeitecho'], 'Zacke trägt auf dem Rücken goldene Stacheln, die genau gleich weit auseinanderstehen. Sie schleudert sie in hohem Bogen und lässt sie sofort nachwachsen.'],
  ['bohrhorn', 20, 'prismen', 'durchschlag', { pierceArmor: true, dmg: 34 }, ['Bohrhorn', 'Panzerstampfer', 'Kettenkoloss'], 'Bohrhorn rollt wie eine Maschine durch die Bahnen. Sein Horn dreht sich so schnell, dass es alles durchbohrt, was in einer Reihe steht.'],
  ['labyrinth', 25, 'prismen', 'stoss', { push: 1.7 }, ['Labyrinth', 'Irrgarten', 'Minotaurus'], 'Labyrinth kennt jeden Weg und jeden Umweg. Mit einem Schwung seiner Axt schickt er Gegner genau dorthin zurück, wo sie hergekommen sind.'],
  ['bollwerk', 45, 'prismen', 'wall', { hp: 1800, armor: 0.35, roots: true, cost: 125 }, ['Bollwerk', 'Schildbär', 'Bärenfeste'], 'Bollwerk hat noch nie einen Schritt zurück gemacht. Sein Schild ist schwer wie eine Tür, und er steht so fest im Boden wie eine alte Wurzel.'],
  ['nullpunkt', 39, 'prismen', 'nahkampf', { pierceArmor: true, dmg: 75, reach: 1.5, rate: 1.0, cost: 175 }, ['Nullpunkt', 'Frostritter', 'Absolut'], 'Nullpunkt ist so kalt, dass selbst der Schwund vor ihm erstarrt. Niemand weiß, wer unter der Rüstung steckt. Vielleicht ist sie leer.'],
  // Glyphen – Tintenarchiv
  ['rune', 3, 'glyphen', 'schuetze', { air: true, dmg: 18, rate: 1.3 }, ['Rune', 'Runenrabe', 'Zauberkiel'], 'Rune sammelt verlorene Buchstaben und hütet sie in ihrem Gefieder. Mit ihrem Stab schreibt sie Zeichen in die Luft, die auch Flieger treffen.'],
  ['wunsch', 6, 'glyphen', 'sammler', {}, ['Wunsch', 'Dschinn', 'Sternendschinn'], 'Wunsch lebte jahrhundertelang in einem Tintenfass im Archiv. Er erfüllt keine Wünsche, aber er schenkt Energie – und im Kampf ist das fast dasselbe.'],
  ['zischlaut', 18, 'glyphen', 'schuetze', { slow: 3, dmg: 14, rate: 1.5 }, ['Zischlaut', 'Hydra', 'Vielzüngige'], 'Zischlaut spricht nur in S-Lauten und ist sehr stolz darauf. Ihr Gift macht Gegner langsam, und mit jeder Form wachsen ihr neue Köpfe.'],
  ['klecks', 26, 'glyphen', 'wall', { sticky: true, hp: 1000, cost: 75 }, ['Klecks', 'Tintenflut', 'Tintenmeer'], 'Klecks entstand, als ein Hüter vor Schreck ein ganzes Fass Tinte umwarf. Seitdem klebt er an allem, besonders an Gegnern.'],
  ['silbe', 21, 'glyphen', 'heiler', {}, ['Silbe', 'Nachtfalter', 'Mondweberin'], 'Silbe flattert nachts durch die Lesesäle. Der Staub ihrer Flügel heilt kleine Risse – in Echos und in Büchern gleichermaßen.'],
  ['schatten', 12, 'glyphen', 'stopp', { stun: 1.8 }, ['Schatten', 'Zwielicht', 'Mitternacht'], 'Schatten bewegt sich zwischen den Zeilen eines Buches. Wenn er zuschlägt, erstarrt alles auf seiner Bahn für einen Herzschlag.'],
  ['apostroph', 33, 'glyphen', 'falle', {}, ['Apostroph', 'Schattenklinge', 'Sternwerfer'], 'Apostroph ist klein, schnell und taucht dort auf, wo man ihn nicht erwartet – genau wie das Zeichen, nach dem er benannt ist.'],
  ['oktavia', 35, 'glyphen', 'kette', {}, ['Oktavia', 'Tiefseeherrin', 'Krakenkönigin'], 'Oktavia hat acht Arme und schreibt mit allen gleichzeitig. Ihre Tentakel erreichen drei Bahnen auf einmal.'],
  ['papyrus', 36, 'glyphen', 'wall', { armor: 0.35 }, ['Papyrus', 'Pharao', 'Ewiger König'], 'Papyrus ist in die ältesten Schriftrollen des Archivs gewickelt. Jede Lage ist ein Gedicht, und jede hält einen Treffer ab.'],
  ['hieroglyph', 40, 'glyphen', 'nahkampf', { pierceArmor: true, dmg: 60, rate: 1.1, cost: 150 }, ['Hieroglyph', 'Totenwächter', 'Sonnenrichter'], 'Hieroglyph spricht eine Schrift aus Bildern, die niemand mehr lesen kann. Mit seiner Sichelklinge richtet er über alles, was sich ihm nähert.'],
  ['fraktur', 11, 'glyphen', 'schuetze', { air: true, dmg: 24, cost: 150 }, ['Fraktur', 'Knochendrache', 'Urdrache'], 'Fraktur ist das Skelett eines Drachen, den die Welt längst vergessen hatte. Erst als ein Hüter seinen Namen in alter Schrift aufschrieb, erwachte er wieder.'],
  ['epos', 43, 'glyphen', 'durchschlag', { dmg: 36, cost: 225 }, ['Epos', 'Saga', 'Mythos'], 'Epos ist ein Drache aus einer Geschichte, so lang, dass niemand je ihr Ende gelesen hat. Sein Atem fegt durch die ganze Bahn.'],
  // Nomaden – Windhafen
  ['sturmauge', 24, 'nomaden', 'schuetze', { air: true, dmg: 14, rate: 0.8 }, ['Sturmauge', 'Greif', 'Himmelskönig'], 'Sturmauge sieht von oben jede Bahn und jeden Gegner. Er stößt herab, schneller als der Wind, und trifft auch Flieger.'],
  ['polarstern', 47, 'nomaden', 'sammler', { amount: 35, period: 11 }, ['Polarstern', 'Pegasus', 'Sternenross'], 'Polarstern hat Seefahrern einst den Weg nach Hause gezeigt. Wo er galoppiert, regnet es Sternenstaub – reine Energie.'],
  ['freibeuter', 9, 'nomaden', 'moerser', {}, ['Freibeuter', 'Kaperkapitän', 'Geisterschiff'], 'Freibeuter hat auf allen Meeren gesegelt und auf allen gekämpft. Seine Kanonenkugeln fliegen in hohem Bogen über jeden Schild.'],
  ['donnerbock', 10, 'nomaden', 'kette', {}, ['Donnerbock', 'Sturmwidder', 'Orkanhorn'], 'Donnerbock lebt auf den höchsten Masten des Windhafens. Stampft er mit dem Huf, zucken Blitze in drei Bahnen gleichzeitig.'],
  ['aurora', 14, 'nomaden', 'heiler', { cost: 125 }, ['Aurora', 'Sonnenadler', 'Morgenrot'], 'Aurora kündigt jeden Morgen den Sonnenaufgang an. Ihr goldenes Licht heilt alle Echos in ihrer Nähe.'],
  ['nordlicht', 19, 'nomaden', 'schuetze', { air: true, rate: 1.2, cost: 150 }, ['Nordlicht', 'Himmelshirsch', 'Sternenschütze'], 'Nordlicht kommt aus dem hohen Norden, wo der Himmel grün leuchtet. Seine Pfeile treffen alles, am Boden und in der Luft.'],
  ['gischt', 23, 'nomaden', 'stoss', {}, ['Gischt', 'Meeresdrache', 'Sturmflut'], 'Gischt war früher das Ungeheuer, vor dem alle Seeleute Angst hatten. Heute schickt sie Gegner mit einer Welle zurück ins Nebelmeer.'],
  ['glutfeder', 29, 'nomaden', 'schuetze', { air: true, dmg: 30, rate: 1.6, cost: 175 }, ['Glutfeder', 'Phönix', 'Sonnenvogel'], 'Glutfeder verbrennt alle hundert Jahre und steigt aus der Asche wieder auf. Im Windhafen sagt man: Solange sie fliegt, ist nichts verloren.'],
  ['stachel', 44, 'nomaden', 'schuetze', { air: true, dmg: 8, rate: 0.45 }, ['Stachel', 'Hornisse', 'Schwarmkönigin'], 'Stachel ist klein, aber blitzschnell. Sie fliegt die Routen der alten Händler ab und sticht alles, was sich in die Luft wagt.'],
  ['ankerhai', 46, 'nomaden', 'wall', { blocksAir: true, cost: 125 }, ['Ankerhai', 'Tiefseewächter', 'Hafenkönig'], 'Ankerhai bewacht die Einfahrt des Windhafens. Mit seiner Kette hält er alles fest – sogar Gegner, die über ihn hinwegfliegen wollen.'],
  ['wuestenstich', 7, 'nomaden', 'nahkampf', { pierceArmor: true, dmg: 50, reach: 1.3, rate: 1.0 }, ['Wüstenstich', 'Glutskorpion', 'Sonnenstachel'], 'Wüstenstich kam mit einer Karawane über das Meer der Dünen. Sein Stachel ist heiß wie die Mittagssonne.'],
  ['ronin', 28, 'nomaden', 'nahkampf', { dmg: 60, rate: 1.1, hp: 500 }, ['Ronin', 'Samurai', 'Shogun'], 'Ronin ist ein Wanderer ohne Herrn. Er zieht von Insel zu Insel und kämpft dort, wo man ihn am meisten braucht.'],
  // Wurzler – Wurzelwald
  ['trueffel', 42, 'wurzler', 'sammler', {}, ['Trüffel', 'Eberfürst', 'Wildkönig'], 'Trüffel wühlt den ganzen Tag im Waldboden und findet dabei mehr als Pilze: Er gräbt Energie aus der Erde.'],
  ['findling', 2, 'wurzler', 'wall', { hp: 1400, roots: true, cost: 75 }, ['Findling', 'Felsenburg', 'Bergfeste'], 'Findling lag tausend Jahre als Stein im Wurzelwald, bis das Moos ihm Arme wachsen ließ. Er ist geduldig – und sehr, sehr schwer.'],
  ['sichel', 8, 'wurzler', 'schuetze', { dmg: 22, rate: 1.3, cost: 100 }, ['Sichel', 'Smaragdklinge', 'Grünsturm'], 'Sichel wirft ihre Klingen wie Bumerangs. Sie kommen immer zurück – nachdem sie getroffen haben.'],
  ['schnapper', 4, 'wurzler', 'falle', {}, ['Schnapper', 'Sumpfhammer', 'Urechse'], 'Schnapper liegt reglos im Sumpf und sieht aus wie ein Baumstamm. Wer ihm zu nahe kommt, merkt den Unterschied sehr schnell.'],
  ['schlund', 15, 'wurzler', 'nahkampf', { dmg: 90, rate: 2.5, reach: 1.2, hp: 400, cost: 150 }, ['Schlund', 'Fressblüte', 'Dschungelkönigin'], 'Schlund ist eine Blume, die keinen Nektar mag. Sie verschlingt den Schwund – Stück für Stück, mit mehreren hungrigen Mäulern.'],
  ['sumpfkoenig', 30, 'wurzler', 'schuetze', { slow: 3, dmg: 12, rate: 1.5 }, ['Sumpfkönig', 'Krötenfürst', 'Pilzkönig'], 'Sumpfkönig spuckt klebrigen Schleim, in dem Gegner stecken bleiben. Auf seinem Rücken wachsen Pilze, die er niemandem zum Essen empfiehlt.'],
  ['streifen', 5, 'wurzler', 'nahkampf', { dmg: 35, rate: 0.7 }, ['Streifen', 'Glutpranke', 'Feuertiger'], 'Streifen schleicht lautlos durchs Unterholz. Seine Pranken sind so schnell, dass man sie nur als Streifen sieht – daher der Name.'],
  ['keule', 22, 'wurzler', 'stoss', { push: 1.6 }, ['Keule', 'Waldhüne', 'Kriegsherr'], 'Keule ist größer als die meisten Bäume und genauso stur. Mit einem Schlag fliegt der Schwund ein ganzes Stück zurück.'],
  ['sonnenmaehne', 0, 'wurzler', 'schuetze', { dmg: 28, cost: 150 }, ['Sonnenmähne', 'Flammenlöwe', 'Sonnenkönig'], 'Sonnenmähne trägt das Licht des Sommers in seiner Mähne. Wenn er brüllt, fliegen Funken die ganze Bahn entlang.'],
  ['waldherz', 41, 'wurzler', 'heiler', { heal: 50, hp: 400, cost: 125 }, ['Waldherz', 'Eichvater', 'Herbstkönig'], 'Waldherz ist der älteste Baum des Wurzelwalds und hat jedes Echo wachsen sehen. Seine Wurzeln heilen alle, die neben ihm stehen.'],
  ['tundra', 37, 'wurzler', 'durchschlag', { dmg: 36, hp: 420 }, ['Tundra', 'Eiszeitriese', 'Burgmammut'], 'Tundra hat die letzte Eiszeit überlebt und erinnert sich an alles. Wenn er losstürmt, trifft er jeden Gegner auf seinem Weg.'],
  ['vulkan', 32, 'wurzler', 'wall', { hp: 2000, armor: 0.3, roots: true, cost: 150 }, ['Vulkan', 'Glutpanzer', 'Feuerberg'], 'Vulkan schläft meistens. Aber unter seinem Panzer brodelt es – wer an ihm knabbert, verbrennt sich die Zunge.'],
  // Reihe 7 (48–55): je Familie zwei weitere Wesen, freigeschaltet am Ende des Inselpfads
  ['druse', 53, 'prismen', 'falle', { dmg: 360, arm: 9 }, ['Druse', 'Geode', 'Kristallherz'], 'Druse sieht aus wie ein gewöhnlicher grauer Stein. Innen wachsen seit Jahrhunderten Kristalle – und wenn der Schwund darauf tritt, springen sie alle auf einmal heraus.'],
  ['lumen', 55, 'prismen', 'heiler', { heal: 40, rate: 2.6 }, ['Lumen', 'Lichthof', 'Strahlkrone'], 'Lumen bündelt das Licht über den Klippen zu einem warmen Strahl. Echos, die darin stehen, schließen ihre Risse, als hätte es sie nie gegeben.'],
  ['metrum', 48, 'glyphen', 'takt', {}, ['Metrum', 'Kadenz', 'Sinfonia'], 'Metrum ist das Versmaß eines Gedichts, das niemand mehr kennt. Es schwingt gleichmäßig hin und her, und die Echos neben ihm finden in seinen Takt.'],
  ['federkiel', 51, 'glyphen', 'moerser', { dmg: 34, rate: 2.6, cost: 125 }, ['Federkiel', 'Tintenschleuder', 'Kalligraph'], 'Federkiel hat jedes Buch im Archiv mitgeschrieben. Heute schreibt er nicht mehr, er wirft: Tintenkleckse in hohem Bogen, genau über den Schild hinweg.'],
  ['windspiel', 49, 'nomaden', 'takt', { hp: 300, cost: 100 }, ['Windspiel', 'Klangsegel', 'Sturmglocke'], 'Windspiel hing jahrelang still im Hafen. Seit der Wind zurück ist, klingt es wieder – und wer den Klang hört, bewegt sich schneller.'],
  ['treibsand', 54, 'nomaden', 'falle', { dmg: 280, arm: 6 }, ['Treibsand', 'Wanderdüne', 'Sandschlund'], 'Treibsand wandert mit den Karawanen und bleibt nie lange an einem Ort. Er gräbt sich ein, wartet und verschluckt, was über ihn hinweggeht.'],
  ['pulsmoos', 50, 'wurzler', 'takt', { hp: 450 }, ['Pulsmoos', 'Herzfarn', 'Wurzeltrommel'], 'Pulsmoos wächst dort, wo die Wurzeln am dichtesten sind, und leuchtet im Herzschlag des Waldes. Die Echos neben ihm schlagen im selben Takt.'],
  ['zapfen', 52, 'wurzler', 'moerser', { dmg: 46, rate: 3.2 }, ['Zapfen', 'Zapfenschleuder', 'Kiefernwächter'], 'Zapfen sammelt im Herbst mehr Kiefernzapfen, als er je essen könnte. Jetzt weiß er, wofür: Er wirft sie dem Schwund in hohem Bogen auf den Kopf.']
];
R.PATH_AT = [25, 55, 90, 130, 175, 225, 280, 340, 405, 475, 550, 630, 720, 820];
R.PATHS = { quarz: [], tinte: [], wind: [], wurzel: [] };
for (const [key, idx, fam, role, ex, names, story] of W) {
  const d = Object.assign({ role }, BASE[role], ex);
  d.name = names[0]; d.evo = names[1]; d.evo2 = names[2]; d.fam = fam; d.sheet = 'w'; d.sprite = idx; d.face = 'F'; d.story = story; d.desc = desc(d);
  R.ECHOS[key] = d;
  R.PATHS[R.FAMILIES[fam].island].push(key);
}
// Sammlung nach Familie: erst die ursprünglichen, dann die neuen
const fams = ['prismen', 'glyphen', 'nomaden', 'wurzler'];
R.ECHO_ORDER = fams.flatMap(f => Object.keys(R.ECHOS).filter(k => R.ECHOS[k].fam === f && !R.ECHOS[k].sheet).concat(R.PATHS[R.FAMILIES[f].island]));
}
