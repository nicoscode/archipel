// Archipel MVP – Oberfläche, Lernteil, Fortschritt
{
const R = window.ARCH, U = R.util;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const KEY = 'archipel-mvp-1', DAY = 864e5, IVL = [3, 10, 30];
const canSpeak = 'speechSynthesis' in window;

// ---------- Zustand ----------
function fresh() {
  const topics = {}; for (const t of R.TOPIC_ORDER) topics[t] = { level: 1, streak: 0, passes: 0, mastered: false, due: 0, ivl: 0, exp: 0, tasks: 0, correct: 0 };
  const echos = {}; for (const e of R.STARTERS) echos[e] = { lv: 1, evo: false };
  return { v: 1, name: '', intro: false, essenz: 0, offset: 0, topics, echos, levels: {}, frags: [], team: R.STARTERS.slice(), sel: 1, island: 'quarz',
    stats: { expeditions: 0, fixes: 0, repairs: 0, tasks: 0, correct: 0, ms: 0 }, daily: { date: '', count: 0, bonus: false }, settings: { play: 'free' }, lastExp: 0, seen: {}, recent: {}, xp: 0, days: {}, weeks: [], focus: [], slips: [], mistakes: [], buddy: 'vektor', hard: false, raetsel: { level: 1, streak: 0, solved: 0, rounds: 0, best: 1 } };
}
function merge(d) { const f = fresh(); if (!d || d.v !== 1) return f; for (const k in f) if (d[k] === undefined) d[k] = f[k]; for (const t of R.TOPIC_ORDER) d.topics[t] = Object.assign(f.topics[t], d.topics[t] || {}); d.stats = Object.assign(f.stats, d.stats); d.raetsel = Object.assign(f.raetsel, d.raetsel || {}); for (const k in d.echos) d.echos[k].evo = d.echos[k].evo | 0; return d; }
let S = fresh();
const PKEY = 'archipel-profiles', SKEY = id => 'archipel-p-' + id;
let P = { active: 'p1', list: [{ id: 'p1', name: '' }] };
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher weiter */ } }
function save() { const me = P.list.find(p => p.id === P.active); if (me) me.name = S.name || me.name; S.savedAt = Date.now(); lsSet(SKEY(P.active), S); lsSet(PKEY, P); cloudSave(); }
// ---------- Sicherung im Claude-Konto ----------
let cloud = null, cloudT = 0, cloudAt = 0;
const plain = o => JSON.parse(JSON.stringify(o));
function cloudSave(soon) {
  if (!cloud) return; clearTimeout(cloudT);
  cloudT = setTimeout(async () => {
    try { await cloud.db.doc(cloud.base + '/save-' + P.active).set(plain(S)); await cloud.db.doc(cloud.base + '/profiles').set(plain(P)); cloudAt = Date.now(); } catch (e) { /* nächster Versuch beim nächsten Speichern */ }
  }, soon ? 0 : 1500);
}
async function initCloud() {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
    if (!db || !user) return;
    const uid = await user.id(); if (!uid) return;
    const base = 'data/users/' + uid, ps = await db.doc(base + '/profiles').get();
    const cp = ps.exists ? ps.data() : null, ids = new Set(P.list.map(p => p.id).concat(cp ? cp.list.map(p => p.id) : []));
    let changedActive = false;
    for (const id of ids) {
      const local = lsGet(SKEY(id)), snap = await db.doc(base + '/save-' + id).get(), remote = snap.exists ? snap.data() : null;
      const score = st => st ? (st.stats?.expeditions || 0) + (st.xp || 0) + Object.keys(st.levels || {}).length : 0;
      if (remote && (!local || (score(local) === 0 && score(remote) > 0) || (remote.savedAt || 0) > (local.savedAt || 0))) {
        lsSet(SKEY(id), remote); if (!P.list.find(p => p.id === id)) P.list.push({ id, name: remote.name || '' }); if (id === P.active) changedActive = true;
      } else if (local && (!remote || (local.savedAt || 0) > (remote.savedAt || 0))) await db.doc(base + '/save-' + id).set(plain(local));
    }
    if (P.list.length > 4) P.list = P.list.slice(0, 4);
    cloud = { db, base }; cloudAt = Date.now(); lsSet(PKEY, P); await db.doc(base + '/profiles').set(plain(P));
    if (changedActive && !B && !(Q && $('s-quiz').classList.contains('on'))) { if (storyQ) { $('story').classList.remove('on'); storyQ = null; } S = merge(lsGet(SKEY(P.active))); show(screen); }
    if (screen === 'eltern') renderEltern();
  } catch (e) { cloud = null; }
}
// ---------- Sicherung: Sicherungscode und Speicherdatei ----------
function backupData() { save(); const all = { app: 'archipel', v: 1, at: Date.now(), P: plain(P), states: {} }; for (const p of P.list) all.states[p.id] = lsGet(SKEY(p.id)); return all; }
// Sicherungscode: ARCHIPEL2 = gepacktes JSON (deutlich kürzer), ARCHIPEL1 = altes Format, wird weiter gelesen
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function pack(text, how) { const st = new Blob([new TextEncoder().encode(text)]).stream().pipeThrough(new (how === 'd' ? DecompressionStream : CompressionStream)('deflate')); return new Uint8Array(await new Response(st).arrayBuffer()); }
function backupCodeV1() { return 'ARCHIPEL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(backupData())))); }
async function backupCode() {
  const json = JSON.stringify(backupData());
  try { if (typeof CompressionStream === 'function') return 'ARCHIPEL2:' + b64(await pack(json)); } catch (e) { /* unten altes Format */ }
  return 'ARCHIPEL1:' + btoa(unescape(encodeURIComponent(json)));
}
// Code aus beliebigem eingefügtem Text holen: Leerzeichen, Zeilenumbrüche und Text drumherum stören nicht
async function decodeCode(text) {
  const t = String(text || '').trim();
  if (t.startsWith('{')) return t;
  const m = t.match(/ARCHIPEL\s*([12])\s*:([\sA-Za-z0-9+/=_-]+)/);
  if (!m) throw new Error('kein Code');
  let s = m[2].replace(/[^A-Za-z0-9+/=_-]/g, '').replace(/-/g, '+').replace(/_/g, '/'); s = s.replace(/=+$/, ''); while (s.length % 4) s += '=';
  try {
    if (m[1] === '2') { const raw = unb64(s); const st = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate')); return await new Response(st).text(); }
    return decodeURIComponent(escape(atob(s)));
  } catch (e) { throw new Error('unvollständig'); }
}
function parseBackup(text) {
  const t = String(text || '').trim();
  const all = t.startsWith('{') ? JSON.parse(t) : JSON.parse(decodeURIComponent(escape(atob(t.replace(/^ARCHIPEL1:/, '')))));
  if (!all || typeof all !== 'object' || !all.P || !Array.isArray(all.P.list) || !all.P.list.length || !all.states || typeof all.states !== 'object') throw new Error('kein Spielstand');
  for (const p of all.P.list) {
    if (!p || typeof p.id !== 'string' || !/^p[0-9a-z]+$/.test(p.id)) throw new Error('Profil-Kennung');
    const st = all.states[p.id]; if (st && (typeof st !== 'object' || st.v !== 1)) throw new Error('Version');
  }
  if (!all.P.list.some(p => p.id === all.P.active)) all.P.active = all.P.list[0].id;
  return all;
}
function applyBackup(all, from) {
  const keep = P.list.filter(p => !all.P.list.some(q => q.id === p.id)); // später angelegte Profile nicht wegwerfen
  const lastFile = P.lastFile; P = { active: all.P.active, list: all.P.list.map(p => ({ id: p.id, name: String(p.name || '') })).concat(keep) }; if (lastFile) P.lastFile = lastFile;
  for (const p of all.P.list) { const st = all.states[p.id]; if (st) { st.savedAt = Date.now(); lsSet(SKEY(p.id), st); } }
  S = merge(lsGet(SKEY(P.active))); save(); for (const p of P.list) { const st = lsGet(SKEY(p.id)); if (cloud && st) cloud.db.doc(cloud.base + '/save-' + p.id).set(plain(st)).catch(() => {}); }
  parentOK = true; show('map');
  modal(`<h2>Spielstand geladen</h2><p>Alle Profile aus ${from} sind wieder da.${keep.length ? ' Neuere Profile auf diesem Gerät sind geblieben.' : ''}</p><button class="btn main" data-act="close">Gut</button>`);
}
async function restoreBackup(code) {
  const say = t => { const m = $('bk-msg'); if (m) m.textContent = t; };
  if (!String(code || '').trim()) { say('Füge zuerst deinen Sicherungscode in das Feld ein.'); return; }
  let json; try { json = await decodeCode(code); } catch (e) {
    say(e.message === 'kein Code' ? 'Das ist kein Archipel-Sicherungscode. Er beginnt mit »ARCHIPEL«.' : 'Der Code ist unvollständig. Kopiere ihn noch einmal ganz und füge ihn hier ein.'); return; }
  let all; try { all = parseBackup(json); } catch (e) { say('Der Code ist unvollständig. Kopiere ihn noch einmal ganz und füge ihn hier ein.'); return; }
  applyBackup(all, 'dem Sicherungscode');
}
// Kopieren: erst die Zwischenablage, sonst der alte Weg über eine Markierung; klappt beides nicht, steht der Code markiert im Feld
let codeCache = '';
function copyText(t) {
  const legacy = () => { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove(); return ok; };
  try { if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(t).then(() => true, () => legacy()); } catch (e) { /* weiter */ }
  return Promise.resolve(legacy());
}
function showCode(t, copied) {
  const box = $('bk-out'); if (!box) return;
  box.hidden = false; const ta = $('bk-code'); ta.value = t;
  $('bk-msg').textContent = copied ? `Sicherungscode kopiert (${t.length} Zeichen). Füge ihn zum Beispiel in eine Notiz ein.` : 'Kopieren ging hier nicht. Tippe auf »Alles markieren« und dann auf »Kopieren«.';
  if (!copied) { ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); }
}
const dateDE = t => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
// Im claude.ai-Artifact darf die Seite nicht selbst herunterladen: dort läuft es über die Fähigkeit »downloads«.
let dlNS = null; const inArtifact = !!window.claude?.use;
if (inArtifact) Promise.resolve(window.claude.use('downloads')).then(d => { dlNS = d; if ($('sv-box')) saveModal(); }, () => {});
function downloadSave() {
  const all = backupData(), d = new Date(), pad = n => String(n).padStart(2, '0');
  const name = `archipel-spielstand-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`, text = JSON.stringify(all);
  const msg = t => { const m = $('sv-msg'); if (m) m.textContent = t; };
  const ok = hint => { P.lastFile = Date.now(); lsSet(PKEY, P); cloudSave(); if ($('sv-box')) saveModal(); msg(`Die Datei »${name}« ${hint}`); };
  if (inArtifact) {
    if (!dlNS) { msg('Herunterladen ist hier gerade nicht möglich. Nutze stattdessen den Sicherungscode weiter unten.'); return; }
    dlNS.save({ filename: name, data: text }).then(
      () => ok('wurde gespeichert. Auf dem iPad liegt sie danach in der Dateien-App.'),
      e => msg(e?.code === 'declined' ? 'Herunterladen abgebrochen.' : e?.code === 'rate_limited' ? 'Bitte einen Moment warten und dann noch einmal tippen.' : 'Herunterladen ist hier gerade nicht möglich. Nutze stattdessen den Sicherungscode weiter unten.'));
    return;
  }
  // Als Web-App auf dem iPad-Homescreen: über das Teilen-Menü, dort »In Dateien sichern«
  let file = null; try { file = new File([text], name, { type: 'application/json' }); } catch (e) { file = null; }
  if (navigator.standalone && file && navigator.canShare?.({ files: [file] })) {
    navigator.share({ files: [file], title: 'Archipel-Spielstand' }).then(
      () => ok('ist gesichert. Am besten im Teilen-Menü »In Dateien sichern« wählen.'),
      e => msg(e?.name === 'AbortError' ? 'Sichern abgebrochen.' : 'Teilen ging hier nicht. Nutze den Sicherungscode weiter unten.'));
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  ok('wird heruntergeladen. Auf dem iPad liegt sie danach in der Dateien-App unter »Downloads«.');
}
let pendingSave = null;
function readSaveFile(file) {
  const msg = t => { const m = $('sv-msg'); if (m) m.textContent = t; };
  if (!file) return;
  if (file.size > 5e6) { msg('Diese Datei ist zu groß für einen Archipel-Spielstand.'); return; }
  file.text().then(text => {
    let all; try { all = parseBackup(text); } catch (e) { msg('Diese Datei ist kein Archipel-Spielstand. Bitte eine Datei wählen, die hier heruntergeladen wurde.'); return; }
    pendingSave = all;
    const rows = all.P.list.map(p => { const st = all.states[p.id] || {}; const n = Object.keys(st.echos || {}).length, ex = st.stats?.expeditions || 0;
      return `<li><b>${esc(p.name || st.name || 'Ohne Namen')}</b> – ${n} Echos, ${ex} Expeditionen, ${st.essenz || 0} Essenz${P.list.some(q => q.id === p.id) ? ' <small class="muted">(ersetzt den Stand auf diesem Gerät)</small>' : ''}</li>`; }).join('');
    modal(`<h2>Spielstand laden?</h2><p>${all.at ? `Gespeichert am ${dateDE(all.at)}. ` : ''}In der Datei:</p><ul>${rows}</ul><p class="muted">Profile, die nur auf diesem Gerät sind, bleiben erhalten.</p><div class="row"><button class="btn" data-act="close">Abbrechen</button><button class="btn main" data-act="sv-apply">Laden</button></div>`);
  }, () => msg('Die Datei ließ sich nicht lesen.'));
}
function switchProfile(id) { save(); P.active = id; S = merge(lsGet(SKEY(id))); lsSet(PKEY, P); closeModal(); boot(); }
function newProfile() { if (P.list.length >= 4) return; save(); const id = 'p' + Date.now().toString(36); P.list.push({ id, name: '' }); P.active = id; S = fresh(); save(); closeModal(); boot(); }
function profAv(id) { const st = id === P.active ? S : lsGet(SKEY(id)); const b = st && st.echos && st.echos[st.buddy] ? st.buddy : 'vektor'; return sprE(b, 'pav', 0); }
const PREFS = [['read', 'Aufgaben vorlesen', 'Jede Aufgabe wird automatisch vorgelesen.'], ['big', 'Größere Schrift', 'Texte und Aufgaben werden größer.'], ['calm', 'Weniger Bewegung', 'Keine Strahlen, kein Wackeln, ruhigere Übergänge.']];
function applyPrefs() { const b = document.body.classList; b.toggle('big', !!S.settings.big); b.toggle('calm', !!S.settings.calm); }
function saveModal() {
  codeCache = ''; backupCode().then(c => { codeCache = c; }, () => {});
  modal(`<div id="sv-box"><h2>Spielstand sichern</h2>
    <p>${cloud ? 'Dein Fortschritt wird automatisch in deinem Claude-Konto gesichert und auf allen Geräten geladen, auf denen du angemeldet bist.' : inArtifact ? '<b>Achtung:</b> Hier wird nicht dauerhaft gespeichert, weil du in diesem Fenster nicht bei claude.ai angemeldet bist. Kopiere den Sicherungscode und bewahre ihn in einer Notiz auf, sonst kann der Fortschritt beim Schließen verloren gehen.' : 'Dein Fortschritt wird nach jeder Aufgabe automatisch auf diesem Gerät gespeichert. Browser löschen solche Daten aber manchmal. Sichere deshalb ab und zu eine Speicherdatei.'}${cloud && cloudAt ? ` Zuletzt gesichert: ${new Date(cloudAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr.` : ''}</p>
    <h3 style="margin:14px 0 4px">Speicherdatei</h3>
    ${inArtifact && !dlNS ? '<p class="muted">Herunterladen geht hier nur mit Anmeldung bei claude.ai. Eine schon gespeicherte Datei kannst du aber laden.</p>' : ''}<p class="muted">Enthält alle Profile dieses Geräts. Mit »Spielstand laden« holst du ihn zurück, auch auf einem anderen Gerät. ${P.lastFile ? `Letzte Speicherdatei: ${dateDE(P.lastFile)}.` : 'Noch keine Speicherdatei angelegt.'}</p>
    <div class="tools" style="margin-bottom:4px">${!inArtifact || dlNS ? '<button class="btn" data-act="sv-down">Spielstand herunterladen</button>' : ''}<button class="btn" data-act="sv-load">Spielstand laden</button><input type="file" id="sv-file" accept=".json,application/json" hidden></div><p class="muted" id="sv-msg" role="status"></p>
    <h3 style="margin:14px 0 4px">Sicherungscode</h3>
    <p class="muted">Derselbe Spielstand als Text, zum Beispiel für eine Notiz.</p>
    <div class="tools"><button class="btn" data-act="bk-copy">Sicherungscode kopieren</button></div>
    <div id="bk-out" hidden><textarea class="field" id="bk-code" rows="3" readonly style="font-size:13px" aria-label="Dein Sicherungscode"></textarea><div class="tools"><button class="btn" data-act="bk-sel">Alles markieren</button></div></div>
    <label for="bk-in" class="muted">Sicherungscode einfügen, um wiederherzustellen:</label>
    <textarea class="field" id="bk-in" rows="3" style="font-size:14px"></textarea>
    <div class="tools"><button class="btn" data-act="bk-load">Wiederherstellen</button></div><p class="muted" id="bk-msg" role="status"></p></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Schließen</button></div>`);
}
function profileModal() {
  const ri = rankIdx(S.xp), nx = RANKS[ri + 1];
  modal(`<h2>Wer spielt?</h2><p class="muted">Jedes Kind hat eigene Echos, Essenz und Lernstände.</p>
    <div class="rankbox"><b>${esc(S.name || 'Du')}: ${RANKS[ri][1]}</b><span class="rbar"><i style="width:${nx ? Math.round((S.xp - RANKS[ri][0]) / (nx[0] - RANKS[ri][0]) * 100) : 100}%"></i></span>
      <small class="muted">${nx ? `${S.xp} von ${nx[0]} Erfahrung bis ${nx[1]}.` : `${S.xp} Erfahrung. Höchster Rang erreicht.`} Erfahrung gibt es für jede Aufgabe, Expedition, Meisterschaft und jeden Sieg.</small></div>
    <div class="egrid" style="grid-template-columns:repeat(auto-fill,minmax(160px,1fr));margin:14px 0">${P.list.map(p => `<button class="ecard" data-act="prof" data-p="${p.id}" aria-pressed="${p.id === P.active}">${profAv(p.id)}<b>${esc(p.name || 'Neues Profil')}</b><small>${p.id === P.active ? 'Spielt gerade' : 'Wechseln'}</small></button>`).join('')}</div>
    <h3 style="margin:4px 0 8px">Einstellungen für ${esc(S.name || 'dich')}</h3>
    <div class="prefs">${PREFS.filter(p => p[0] !== 'read' || canSpeak).map(([k, l, d]) => `<button class="pref" data-act="pref" data-k="${k}" role="switch" aria-checked="${!!S.settings[k]}"><span><b>${l}</b><small>${d}</small></span><i aria-hidden="true"></i></button>`).join('')}</div>
    <div class="row">${P.list.length < 4 ? '<button class="btn sec" data-act="prof-new">Neues Profil</button>' : '<span class="muted">Höchstens 4 Profile.</span>'}<button class="btn" data-act="save-open">Spielstand sichern</button><button class="btn" data-act="close">Schließen</button></div>`);
}

// ---------- Klänge ----------
let AC = null, lastShot = 0;
const soundOn = () => S.settings.sound !== false;
function tone(f, d, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
  const t0 = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.linearRampToValueAtTime(Math.max(40, f + slide), t0 + d);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
  o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
}
function sfx(n) {
  if (!soundOn()) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    switch (n) {
      case 'place': tone(392, 0.09, 'triangle'); tone(587, 0.12, 'triangle', 0.1, 0, 0.06); break;
      case 'shoot': { const t = performance.now(); if (t - lastShot < 90) return; lastShot = t; tone(1200, 0.05, 'square', 0.025, -500); break; }
      case 'pop': tone(260, 0.14, 'sine', 0.08, -140); break;
      case 'collect': tone(880, 0.07, 'sine', 0.09); tone(1320, 0.1, 'sine', 0.08, 0, 0.05); break;
      case 'anchor': tone(110, 0.4, 'sawtooth', 0.1, -40); break;
      case 'blitz': tone(300, 0.5, 'sawtooth', 0.08, 900); tone(1200, 0.3, 'sine', 0.06, 0, 0.2); break;
      case 'right': tone(660, 0.1, 'triangle', 0.1); tone(990, 0.16, 'triangle', 0.1, 0, 0.08); break;
      case 'wrong': tone(300, 0.22, 'triangle', 0.08, -100); break;
      case 'unlock': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, 0, i * 0.11)); break;
      case 'win': [392, 523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, 0, i * 0.14)); break;
      case 'lose': [392, 330, 262].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, 0, i * 0.2)); break;
    }
  } catch (e) { /* ohne Ton weiter */ }
}
const DEV = /dev/.test(location.hash + location.search);
const NEED = 3; // Meisterschafts-Expeditionen, höchstens eine pro Tag
const now = () => Date.now() + (S.offset || 0);
function dkey(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const noon = () => { const b = new Date(now()); b.setHours(12, 0, 0, 0); return b.getTime(); };
function weekDays() { const t = noon(), dow = (new Date(t).getDay() + 6) % 7; return WD.map((_, i) => dkey(t + (i - dow) * DAY)); }
const weekCount = () => weekDays().filter(k => S.days[k]).length;
function markDay(ms) {
  const k = today(); S.days[k] = (S.days[k] || 0) + Math.max(1, ms);
  const keys = Object.keys(S.days).sort(); for (const old of keys.slice(0, Math.max(0, keys.length - 70))) delete S.days[old];
  const wk = weekDays()[0];
  if (weekCount() >= 4 && !S.weeks.includes(wk)) { S.weeks.push(wk); if (S.weeks.length > 20) S.weeks.shift(); S.essenz += 40; celebrate({ week: true }); return true; }
  return false;
}
function today() { const d = new Date(now()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function daily() { if (S.daily.date !== today()) S.daily = { date: today(), count: 0, bonus: false }; return S.daily; }
const due = t => { const s = S.topics[t]; return s.mastered && s.due && now() >= s.due; };
const owned = () => R.ECHO_ORDER.filter(id => S.echos[id]);
// Themen ohne eigenes Echo belohnen mit einem Archiv-Fragment und Essenz
const FRAG_ESS = 100, RARE_NEED = 3; // RARE_NEED: so viele gemeisterte Themen einer Insel wecken ihr seltenes Echo
const SCROLL = '<path d="M14 14h34a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H18" fill="#f4e4bf" stroke="#a37b3d" stroke-width="3"/><rect x="8" y="10" width="12" height="44" rx="6" fill="#e9d29f" stroke="#a37b3d" stroke-width="3"/><path d="M28 26h18M28 33h18M28 40h12" stroke="#a37b3d" stroke-width="3" stroke-linecap="round"/>';
// Gemalte Fragmente in assets/archiv-fragmente.webp (4 × 3, je 128 px): Feld pro Thema
const FRAG_ART = { geometrie: 0, deutschland: 1, natur: 2, satzglieder: 3, progressive: 4, sachaufgaben: 5, koerper: 6, tobe: 7, fragen: 8, brueche: 9, faelle: 10, rechtschreibung: 11 };
const fragArt = (t, lock) => FRAG_ART[t] == null ? '' : `<span class="scroll fragart fa${lock ? ' locked' : ''}" style="background-position:${(FRAG_ART[t] % 4) * 100 / 3}% ${Math.floor(FRAG_ART[t] / 4) * 50}%" aria-hidden="true"></span>`;
function rewardArt(t) {
  const T = R.TOPICS[t];
  if (T.echo) { const has = !!S.echos[T.echo]; return sprE(T.echo, has ? '' : 'locked', has ? undefined : 0); }
  const lk = S.frags.includes(t) ? '' : ' locked', f = FRAG_ART[t];
  if (f != null) return `<span class="scroll fragart${lk}" style="background-position:${(f % 4) * 100 / 3}% ${Math.floor(f / 4) * 50}%" aria-hidden="true"></span>`;
  return `<svg class="scroll${lk}" viewBox="0 0 64 64" aria-hidden="true">${SCROLL}</svg>`;
}
const rewardGoal = t => R.TOPICS[t].echo ? `erwacht ${R.ECHOS[R.TOPICS[t].echo].name}` : `findest du ein Archiv-Fragment und ${FRAG_ESS} Essenz`;

function spr(idx, cls = '', grey = false) { return `<div class="spr ${grey ? 'grey ' : ''}${cls}" style="background-position:${(idx % 6) * 20}% ${Math.floor(idx / 6) * 33.3333}%" aria-hidden="true"></div>`; }
function sprE(id, cls = '', ev) {
  const E = R.ECHOS[id]; if (!E.sheet) { const f = ev ?? (S.echos[id]?.evo | 0); return spr(E.sprite, (f ? 'e' + (f + 1) + ' ' : '') + cls); }
  const f = ev ?? (S.echos[id]?.evo | 0), i = E.sprite;
  return `<div class="spr w${f + 1} ${cls}" style="background-position:${(i % 8) * 100 / 7}% ${Math.floor(i / 8) * 100 / 6}%" aria-hidden="true"></div>`;
}
const IMG = {};
const img = k => IMG[k] || (IMG[k] = Object.assign(new Image(), { src: `assets/wesen${k.slice(1)}.webp` }));
const islandPts = k => R.ISLANDS[k].topics.reduce((a, t) => a + (S.topics[t].correct || 0), 0);
function speakSeq(parts) {
  if (!canSpeak) return;
  try { speechSynthesis.cancel(); for (const [text, lang] of parts) { if (!text) continue; const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = lang.startsWith('en') ? 0.85 : 0.95; speechSynthesis.speak(u); } } catch (e) { /* kein Ton */ }
}
function speak(text, lang = 'de-DE') { speakSeq([[text, lang]]); }
function autoRead(q) { if (S.settings.read && canSpeak) readQ(q); }
function readQ(q) {
  const en = q.sayLang === 'en-GB', strip = s => String(s).replace(/<[^>]+>|\*/g, '').replace(/_+/g, '…');
  if (q.listen) return speak(q.listen, 'en-GB');
  if (en && !q.ctx && !q.sayAfter) return speakSeq([['Was bedeutet', 'de-DE'], [q.say, 'en-GB']]);
  const parts = [[q.prompt.replace(/[»«]/g, ''), 'de-DE']];
  if (q.ctx) parts.push([strip(q.ctx), en ? 'en-GB' : 'de-DE']);
  speakSeq(parts);
}
const echoName = id => R.formName(id, S.echos[id]?.evo);
const ROMAN = ['I', 'II', 'III'];
const ROLE_DESC = { sammler: 'erzeugt Energie-Kugeln', schuetze: 'schießt auf Gegner in seiner Bahn', kette: 'Blitz trifft den vordersten Gegner in seiner Bahn und den Nachbarbahnen', durchschlag: 'Schüsse fliegen durch alle Gegner der Bahn', nahkampf: 'schlägt hart zu, aber nur direkt vor sich', wall: 'hält Gegner lange auf', bremser: 'macht Gegner langsamer', stopp: 'hält Gegner kurz an', stoss: 'schiebt Gegner zurück', heiler: 'heilt Echos auf den Feldern rundherum', moerser: 'wirft in hohem Bogen über Schilde und trifft alles am Aufschlag', falle: 'explodiert, wenn ein Gegner darauftritt – nach kurzem Aufladen', takt: 'macht die Echos rundherum schneller' };
const roleLine = E => `${R.ROLE_NAMES[E.role]}: ${ROLE_DESC[E.role] || ''}${E.air ? '. Trifft auch Flieger' : ''}${E.blocksAir ? '. Hält auch Flieger auf' : ''}`;
function roleLegend() {
  const roles = [...new Set(owned().map(id => R.ECHOS[id].role))];
  return `<details class="legend"><summary>Was können die Rollen?</summary><ul>${Object.keys(R.ROLE_NAMES).filter(r => ROLE_DESC[r] && (roles.includes(r) || r !== 'bremser')).map(r => `<li><b>${R.ROLE_NAMES[r]}</b> ${ROLE_DESC[r]}</li>`).join('')}<li><b>Flieger</b> fliegen über Mauern hinweg. Nur Echos mit »Trifft auch Flieger« erreichen sie.</li></ul></details>`;
}
const RANKS = [[0, 'Funke'], [100, 'Kompass'], [250, 'Laterne'], [500, 'Leuchtfeuer'], [900, 'Sternbild'], [1500, 'Polarstern'], [2400, 'Ankerlicht'], [3600, 'Herz des Archipels']];
const rankIdx = xp => RANKS.filter(r => xp >= r[0]).length - 1;
function addXP(n) { const a = rankIdx(S.xp); S.xp += n; const b = rankIdx(S.xp); if (b > a) celebrate({ rank: b }); }
const SAY = { ok: ['Genau so.', 'Sauber gelöst.', 'Das sitzt.', 'Weiter so.', 'Stark.'], fix: ['Gut, dass du drangeblieben bist.', 'Verbessert zählt auch.'], no: ['Knapp daneben. Lies die Erklärung.', 'Fehler gehören dazu. Daraus lernt man am meisten.', 'Beim nächsten Mal klappt es.'], try: ['Noch ein Versuch!', 'Schau noch mal genau hin.'] };
function buddySay(k) { const b = $('bsay'); if (b) b.textContent = U.pick(SAY[k]); }
function art(id, locked, force) {
  const E = R.ECHOS[id], ev = force != null ? force : locked ? 0 : (S.echos[id]?.evo | 0);
  return `<div class="art evo${ev}${E.sheet === 'w' ? '' : ' old'}" style="--fc:${R.FAMILIES[E.fam].color}"><i class="aura"></i>${sprE(id, locked ? 'locked' : '', locked ? 0 : ev)}${ev ? `<span class="form">${ROMAN[ev]}</span>` : ''}</div>`;
}

// ---------- Kopf und Navigation ----------
const ICON = {
  on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 010 7M19.5 5.5a9 9 0 010 13"/></svg>',
  off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>'
};
const canUp = id => { const u = upCost(S.echos[id]); return u && S.essenz >= u.cost && (!u.evo || evoReady(id, u.evo)); };
const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function head() {
  const ri = rankIdx(S.xp), nx = RANKS[ri + 1], pct = nx ? Math.round((S.xp - RANKS[ri][0]) / (nx[0] - RANKS[ri][0]) * 100) : 100, bud = S.echos[S.buddy] ? S.buddy : 'vektor';
  $('who').innerHTML = `${sprE(bud, 'av')}<span class="wt"><b>${esc(S.name || 'Profil')}</b><small>${RANKS[ri][1]}<i class="rk"><i style="width:${pct}%"></i></i></small></span><span class="car" aria-hidden="true">▾</span>`;
  $('who').setAttribute('aria-label', `${S.name || 'Profil'}, Rang ${RANKS[ri][1]}. Profil wechseln`);
  $('snd').innerHTML = soundOn() ? ICON.on : ICON.off; $('snd').setAttribute('aria-label', soundOn() ? 'Ton ausschalten' : 'Ton einschalten');
  $('essenz').textContent = S.essenz;
  const nUp = owned().filter(canUp).length, et = document.querySelector('#tabs [data-s=echos]');
  et.classList.toggle('dot', nUp > 0); et.dataset.n = nUp > 9 ? '9+' : nUp; et.setAttribute('aria-label', nUp ? `Echos, ${nUp} kannst du aufwerten` : 'Echos');
}
let screen = 'map';
function show(s) {
  screen = s;
  for (const b of document.querySelectorAll('#tabs button')) b.setAttribute('aria-current', b.dataset.s === s);
  for (const el of document.querySelectorAll('.screen')) el.classList.toggle('on', el.id === 's-' + s);
  document.body.classList.toggle('on-map', s === 'map');
  $('main').scrollTop = 0;
  ({ map: renderMap, echos: renderEchos, camp: renderCamp, fight: renderFight, archiv: renderArchiv, eltern: renderEltern })[s]();
  head();
}

// Region r ist offen, wenn der Boss der Region davor besiegt ist
const bossOf = r => R.LEVELS.find(l => l.region === r && l.boss);
const regionOpen = r => r === 1 || S.levels[bossOf(r - 1).id]?.stars > 0;

// ---------- Camp: die eigenen Echos laufen frei herum ----------
// Bis die Illustration da ist (Grafik-Briefing, Auftrag 5), zeichnet ein SVG das Camp.
const CAMP_IMG = 'assets/camp.webp';
const CAMP_ZONE = { x0: 8, x1: 92, y0: 56, y1: 94 };
const CAMP_SVG = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3e6"/><stop offset=".55" stop-color="#e9f3ea"/><stop offset="1" stop-color="#ffe7c7"/></linearGradient>
  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ccf7f"/><stop offset="1" stop-color="#6fae63"/></linearGradient></defs>
  <rect width="1600" height="900" fill="url(#cs)"/>
  <g fill="#bcdcdf" opacity=".9"><ellipse cx="260" cy="250" rx="120" ry="26"/><path d="M160 250h200l-60 70h-80z" fill="#a9c9cc"/><ellipse cx="1330" cy="200" rx="150" ry="30"/><path d="M1200 200h260l-80 90h-110z" fill="#a9c9cc"/></g>
  <g transform="translate(1310 120)"><rect x="-8" y="0" width="16" height="70" fill="#f3f0e6"/><rect x="-11" y="-14" width="22" height="16" fill="#ffcf6b"/><path d="M-14 -14h28l-14-16z" fill="#d9573b"/></g>
  <path d="M0 420C300 380 520 430 800 405S1300 380 1600 420V900H0z" fill="url(#cg)"/>
  <path d="M0 470C400 440 700 480 1000 460S1450 450 1600 470" stroke="#8cc276" stroke-width="10" fill="none" opacity=".6"/>
  <g transform="translate(260 520)"><path d="M-150 0L0-190 150 0z" fill="#e8955a"/><path d="M0-190L150 0H40z" fill="#c96f3c"/><path d="M-40 0L0-80 40 0z" fill="#5b3a2a"/><path d="M-160 0h320" stroke="#7a5236" stroke-width="8"/></g>
  <g transform="translate(1330 520)"><path d="M-70 0l25-130 30 40 25-90 30 110 30-50 20 120z" fill="#7cc4f2" stroke="#3b84b8" stroke-width="5" stroke-linejoin="round"/></g>
  <g transform="translate(1180 500)"><ellipse cy="-46" rx="44" ry="30" fill="#e2513d"/><rect x="-14" y="-46" width="28" height="46" rx="8" fill="#f8efe0"/><circle cx="-16" cy="-56" r="7" fill="#fff"/><circle cx="14" cy="-48" r="5" fill="#fff"/></g>
  <g transform="translate(560 470)"><rect x="-70" y="-46" width="140" height="10" rx="4" fill="#9a6a45"/><rect x="-60" y="-36" width="8" height="36" fill="#7a5236"/><rect x="52" y="-36" width="8" height="36" fill="#7a5236"/><rect x="-50" y="-60" width="80" height="16" rx="3" fill="#f6ecd2" transform="rotate(-4)"/></g>
  <g transform="translate(800 560)"><ellipse rx="70" ry="18" fill="#7d6a58" opacity=".5"/><path d="M-40 0l80-22M-40-22l80 22" stroke="#7a5236" stroke-width="10" stroke-linecap="round"/><path d="M0-90c30 30 30 60 0 76-30-16-30-46 0-76z" fill="#ff9a3d"/><path d="M0-56c14 14 14 30 0 40-14-10-14-26 0-40z" fill="#ffe08a"/></g>
  <g fill="#5f9f58" opacity=".8"><path d="M40 880l14-40 14 40zM120 890l10-30 10 30zM1500 885l14-44 14 44zM1440 890l10-28 10 28zM700 895l8-24 8 24z"/></g>
</svg>`;
let campTimer = null, campN = 0;
const CAMP_SAY = {
  prismen: ['Ich habe die Steine am Feuer gezählt. Siebenunddreißig.', 'Ein Sechseck hat sechs gleiche Ecken. Fast so schön wie ich.', 'Rechnen ist wie Klettern: Schritt für Schritt.', 'Licht bricht immer im selben Winkel. Verlässlich.'],
  glyphen: ['Feuer, teuer, Abenteuer. Reimt sich gut.', 'Mir ist ein schönes Wort eingefallen: Wolkenschatten.', 'Ein Komma kann einen Satz retten.', 'Pst. Ich lese gerade.'],
  nomaden: ['Der Wind kommt heute von Westen. Riechst du das Meer?', 'Windy today, isn’t it?', 'Ich war schon auf allen vier Inseln. Zweimal.', 'Hello! Schön, dass du da bist.'],
  wurzler: ['Ein Nickerchen in der Sonne. Mehr brauche ich nicht.', 'Pilze wachsen am liebsten nach dem Regen.', 'Wurzeln halten fest, auch wenn keiner hinsieht.', 'Hast du heute schon etwas Neues gelernt?']
};
function campSay() {
  if (document.querySelector('#camp .say-b')) return;
  const els = [...document.querySelectorAll('#camp .cw')]; if (!els.length) return;
  const el = U.pick(els), lines = CAMP_SAY[R.ECHOS[el.dataset.e].fam] || CAMP_SAY.wurzler, x = parseFloat(el.style.left);
  const b = document.createElement('span'); b.className = 'say-b' + (x < 25 ? ' l' : x > 75 ? ' r' : ''); b.textContent = U.pick(lines); b.setAttribute('role', 'status');
  el.appendChild(b); setTimeout(() => b.remove(), 4200);
}
const campCalm = () => S.settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
function campPlace(el, x, y, secs) {
  el.style.transitionDuration = secs + 's'; el.style.left = x.toFixed(1) + '%'; el.style.top = y.toFixed(1) + '%';
  el.style.setProperty('--s', (0.72 + 0.4 * (y - CAMP_ZONE.y0) / (CAMP_ZONE.y1 - CAMP_ZONE.y0)).toFixed(2)); el.style.zIndex = Math.round(y * 10);
}
function renderCamp() {
  const ids = owned().sort((a, b) => (b === S.buddy) - (a === S.buddy) || S.echos[b].lv - S.echos[a].lv).slice(0, 18), Z = CAMP_ZONE;
  $('camp').innerHTML = `<div class="stage">${CAMP_IMG ? `<img src="${CAMP_IMG}" alt="">` : CAMP_SVG}${ids.map((id, k) => `<button class="cw" data-act="echo" data-e="${id}" style="--d:${(k * 0.37) % 3}s" aria-label="${esc(echoName(id))}, Stufe ${S.echos[id].lv}"><span class="bob"><span class="face">${sprE(id)}</span></span></button>`).join('')}</div>
    <p class="muted camp-note">${ids.length} ${ids.length === 1 ? 'Echo ruht' : 'Echos ruhen'} im Camp${owned().length > ids.length ? ` (die ${ids.length} stärksten von ${owned().length})` : ''}. Tippe ein Echo an, um es dir anzusehen. Jedes neue Echo zieht hier ein.</p>`;
  const els = [...document.querySelectorAll('#camp .cw')];
  els.forEach((el, k) => { const x = Z.x0 + ((k * 37) % 100) / 100 * (Z.x1 - Z.x0), y = Z.y0 + ((k * 53 + 20) % 100) / 100 * (Z.y1 - Z.y0); campPlace(el, x, y, 0); if (Math.random() < 0.5) el.classList.add('flipx'); });
  clearTimeout(campTimer); campTimer = setTimeout(campTick, 600);
}
function campTick() {
  if (screen !== 'camp') { campTimer = null; return; }
  const Z = CAMP_ZONE;
  if (!document.hidden && !campCalm()) for (const el of document.querySelectorAll('#camp .cw')) {
    if (el.classList.contains('walk') || Math.random() > 0.3) continue;
    const x0 = parseFloat(el.style.left), y0 = parseFloat(el.style.top);
    const x = Math.max(Z.x0, Math.min(Z.x1, x0 + (Math.random() - 0.5) * 36)), y = Math.max(Z.y0, Math.min(Z.y1, y0 + (Math.random() - 0.5) * 16));
    const face = R.ECHOS[el.dataset.e].face === 'R' ? 1 : -1, secs = Math.max(0.6, Math.hypot(x - x0, (y - y0) * 1.6) / 7);
    el.classList.toggle('flipx', (x > x0 ? 1 : -1) !== face); el.classList.add('walk'); campPlace(el, x, y, secs);
    setTimeout(() => el.classList.remove('walk'), secs * 1000);
  }
  if (!document.hidden && ++campN % 3 === 1) campSay();
  campTimer = setTimeout(campTick, 1800);
}

// ---------- Karte ----------
const MAPI = {
  quarz: { c: [181, 134], l: [172, 201] }, tinte: { c: [810, 130], l: [805, 201] },
  wurzel: { c: [157, 398], l: [153, 483] }, wind: { c: [829, 403], l: [817, 483] }
};
const PASTEL = { quarz: '#8fd3ff', tinte: '#c3a2ff', wind: '#f2c879', wurzel: '#8fd99a' };
function nextStep() {
  const dueT = R.TOPIC_ORDER.find(due);
  if (dueT) return { isl: R.TOPICS[dueT].island, kick: 'Wiederholen fällig', title: R.TOPICS[dueT].name, ada: 'Der Schwund nagt an etwas, das du schon konntest. Hol es dir zurück, bevor der Riss größer wird.', btn: 'Jetzt wiederholen', act: `data-act="exp" data-t="${dueT}" data-m="repair"`, meta: '6 Aufgaben · ' + R.ISLANDS[R.TOPICS[dueT].island].name };
  if (S.mistakes.length >= 5) return { kick: 'Fehlerheft', title: `${S.mistakes.length} Aufgaben zum Ausbessern`, ada: 'Aus Fehlern lernt man am meisten. Zeig ihnen, dass du es jetzt kannst.', btn: 'Fehler üben', act: 'data-act="fehler"', meta: `${Math.min(8, S.mistakes.length)} Aufgaben` };
  const first = S.stats.expeditions === 0;
  {
    const open = x => !S.topics[x].mastered, fresh = x => open(x) && S.topics[x].passDay !== today();
    const t = S.focus.find(fresh) || R.TOPIC_ORDER.find(x => fresh(x) && S.topics[x].passes > 0) || R.ISLANDS[S.island].topics.find(fresh) || R.TOPIC_ORDER.find(x => fresh(x) && S.topics[x].exp > 0) || R.TOPIC_ORDER.find(fresh) || R.TOPIC_ORDER.find(open);
    if (t) {
      const T = R.TOPICS[t], st = S.topics[t];
      return { isl: T.island, kick: S.focus.includes(t) ? 'Schwerpunkt dieser Woche' : first ? 'Deine erste Expedition' : 'Heute dran', title: T.name,
        ada: first ? 'Fang hier an. Zehn Aufgaben, dann bekommst du deine erste Essenz.' : st.passes ? `Meisterschaft ${st.passes} von ${NEED}. Danach ${rewardGoal(t)}.` : T.echo ? `Wer dieses Thema meistert, erweckt ${R.ECHOS[T.echo].name}.` : `Wer dieses Thema meistert, findet ein Fragment aus dem Archiv.`,
        btn: 'Expedition starten', act: `data-act="exp" data-t="${t}" data-m="normal"`, meta: `10 Aufgaben · ${R.ISLANDS[T.island].name}`, pulse: first };
    }
  }
  const up = owned().find(canUp);
  if (up) return { kick: 'Essenz einsetzen', title: `${echoName(up)} stärker machen`, ada: 'Du hast genug Essenz gesammelt. Ein stärkeres Echo hält den Anker länger.', btn: 'Zum Echo', act: `data-act="echo" data-e="${up}"`, meta: 'Aufwerten' };
  const L = R.LEVELS.find(l => levelOpen(l) && !(S.levels[l.id]?.stars > 0) && owned().length >= l.need);
  if (L) return { kick: 'Kampf wartet', title: `Kampf: ${L.name}`, ada: 'Gute Arbeit heute. Jetzt zeig dem Schwund, was deine Echos können.', btn: 'Zum Kampf', act: `data-act="go-fight" data-l="${L.id}"`, meta: `Level ${L.id}` };
  return { isl: 'turm', kick: 'Zur Abwechslung', title: 'Leuchtturm-Rätsel', ada: 'Lust auf etwas ganz anderes? Im Leuchtturm wartet Denkarbeit.', btn: 'Rätseln', act: 'data-act="raetsel"', meta: `Stockwerk ${S.raetsel.level} von 5` };
}
function ring(done, all, col) {
  return `<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="5"/><circle cx="18" cy="18" r="14" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="${done / all * 88} 88" transform="rotate(-90 18 18)" stroke-linecap="round"/><text x="18" y="21.5" text-anchor="middle" font-size="10" font-weight="900" fill="#fff" font-family="Nunito, system-ui, sans-serif">${done}/${all}</text></svg>`;
}
// Karte als Spielwelt: Lieblings-Echo steht auf der Insel des nächsten Schritts, Inselblatt öffnet sich beim Antippen
const BUDPOS = { quarz: [236, 150], tinte: [862, 146], wurzel: [212, 418], wind: [884, 420], turm: [535, 262] };
const BOTTLE = [505, 425];
const BOTTLE_SVG = '<img src="assets/flasche.webp" alt="" width="128" height="96">'; // gemalte Flaschenpost
let hintOff = '';
let mapPanel = false;
const panMode = () => matchMedia('(max-aspect-ratio: 6/5), (max-width: 560px)').matches;
function renderMap() {
  const n = nextStep(), bud = S.echos[S.buddy] ? S.buddy : 'vektor', first = S.stats.expeditions === 0, RL = S.raetsel.level, ml = S.mistakes.length;
  $('s-map').classList.toggle('panel', mapPanel);
  // Weggeklickte Blase bleibt zu, bis das Echo angetippt wird oder ein neuer Schritt dran ist
  const nKey = n.kick + '|' + n.title; if (hintOff && hintOff !== nKey) hintOff = '';
  $('s-map').classList.toggle('nohint', !!hintOff);
  $('next').innerHTML = `<button class="nclose" data-act="hint-close" data-k="${esc(nKey)}" aria-label="Hinweis ausblenden">×</button><div class="nx-art">${art(bud)}</div><span class="kick">${n.kick}</span><h2>${esc(n.title)}</h2><p><b>${esc(echoName(bud))}:</b> ${esc(n.ada)}</p>
    <button class="btn main big${n.pulse ? ' pulse' : ''}" ${n.act}>${n.btn}</button><small class="muted">${esc(n.meta)}</small>`;
  $('map').innerHTML = R.ISLAND_ORDER.map(k => {
    const I = R.ISLANDS[k], m = MAPI[k], sel = mapPanel && S.island === k, done = I.topics.filter(t => S.topics[t].mastered).length, anyDue = I.topics.some(due), veil = first && k !== 'quarz';
    return `<button class="hot${sel ? ' sel' : ''}${veil ? ' veil' : ''}" style="left:${m.c[0] / 10}%;top:${m.c[1] / 6}%" data-isl="${k}" tabindex="-1" aria-hidden="true"></button>
      <button class="lbl${sel ? ' sel' : ''}${veil ? ' veil' : ''}" style="${k === 'quarz' || k === 'wurzel' ? 'left:2.5%' : 'right:2.5%'};top:${m.l[1] / 6}%;--pc:${PASTEL[k]}" data-isl="${k}" aria-pressed="${sel}" aria-label="${I.name}, ${I.subject}, ${done} von ${I.topics.length} Themen gemeistert${anyDue ? ', Wiederholen fällig' : ''}">
        ${ring(done, I.topics.length, PASTEL[k])}<span>${I.name}<small>${I.subject}</small></span>${anyDue ? '<i class="due" aria-hidden="true">!</i>' : ''}</button>`;
  }).join('') + `<button class="hot" style="left:49.1%;top:42%;width:13%" data-act="raetsel" tabindex="-1" aria-hidden="true"></button>
    <button class="lbl" style="left:49.1%;top:53%;transform:translateX(-50%);--pc:#ffd27a" data-act="raetsel" aria-label="Leuchtturm-Rätsel, Stockwerk ${RL} von 5"><span>Rätsel<small>Stockwerk ${RL}/5</small></span></button>
    <button class="bottle${ml ? ' has' : ' empty'}" style="left:${BOTTLE[0] / 10}%;top:${BOTTLE[1] / 6}%" data-act="${ml ? 'fehler' : 'fehler-info'}" aria-label="Fehlerheft${ml ? `, ${ml} Aufgabe${ml > 1 ? 'n' : ''} zum Ausbessern` : ', leer'}">${BOTTLE_SVG}<span>Fehlerheft</span>${ml ? `<i aria-hidden="true">${ml > 9 ? '9+' : ml}</i>` : ''}</button>`;
  $('isl-btns').innerHTML = R.ISLAND_ORDER.map(k => { const I = R.ISLANDS[k], done = I.topics.filter(t => S.topics[t].mastered).length, anyDue = I.topics.some(due);
    return `<button data-isl="${k}" style="--pc:${PASTEL[k]}" aria-pressed="${mapPanel && S.island === k}">${ring(done, I.topics.length, PASTEL[k])}<span>${I.name}<small>${I.subject}</small></span>${anyDue ? '<i class="due" aria-label="Wiederholen fällig">!</i>' : ''}</button>`; }).join('');
  const bp = BUDPOS[n.isl] || BUDPOS[S.island], b = $('buddy');
  if (b.dataset.e !== bud) { b.innerHTML = art(bud); b.dataset.e = bud; }
  b.style.left = bp[0] / 10 + '%'; b.style.top = bp[1] / 6 + '%'; b.dataset.at = n.isl || S.island;
  if (hintOff) { b.dataset.act = 'hint-show'; b.setAttribute('role', 'button'); b.tabIndex = 0; b.removeAttribute('aria-hidden'); b.setAttribute('aria-label', `${echoName(bud)}: nächsten Schritt zeigen`); }
  else { delete b.dataset.act; b.removeAttribute('role'); b.removeAttribute('tabindex'); b.removeAttribute('aria-label'); b.setAttribute('aria-hidden', 'true'); }
  renderPanel();
  requestAnimationFrame(() => { placeBubble(bp); focusMap(n.isl); });
}
// Sprechblase am Echo ausrichten (breite Bildschirme); schmal sitzt sie als Karte unten
function placeBubble(bp) {
  const nx = $('next'), w = $('world'), sc = $('mapscroll');
  if (!bp || panMode() || !w.offsetWidth) { nx.style.left = nx.style.top = ''; nx.classList.remove('below'); return; }
  const W = w.offsetWidth, bx = w.offsetLeft + bp[0] / 1000 * W, by = w.offsetTop + bp[1] / 600 * W * .6, bh = W * .085;
  const nw = nx.offsetWidth, nh = nx.offsetHeight, CW = sc.clientWidth, CH = sc.clientHeight;
  // links und rechts steht die Blase neben dem Echo, damit sie die Inselschilder frei lässt; am Leuchtturm darüber
  const side = bp === BUDPOS.turm ? '' : bx < CW / 2 ? 'r' : 'l', cy = by - bh * .45;
  let x, y;
  if (side === 'r') { x = bx + bh * .62; y = cy - nh / 2; }
  else if (side === 'l') { x = bx - bh * .62 - nw; y = cy - nh / 2; }
  else { x = bx - nw / 2; y = by - bh * .86 - nh - 14; }
  x = Math.max(12, Math.min(CW - nw - 12, x)); y = Math.max(72, Math.min(CH - nh - 12, y));
  nx.style.left = x + 'px'; nx.style.top = y + 'px'; nx.classList.remove('below'); nx.dataset.side = side;
  nx.style.setProperty('--tx', Math.max(24, Math.min(nw - 24, bx - x)) + 'px'); nx.style.setProperty('--ty', Math.max(24, Math.min(nh - 24, cy - y)) + 'px');
}
// Beim offenen Inselblatt zoomt die Karte zur Insel; schmal wird nur seitlich verschoben
function focusMap(budIsl) {
  const w = $('world'), sc = $('mapscroll'); if (!w.offsetWidth) return;
  const k = mapPanel ? S.island : budIsl === 'turm' ? null : budIsl || S.island, W = w.offsetWidth, H = W * .6;
  const p = k ? MAPI[k].c : [491, 250], px = p[0] / 1000 * W, py = p[1] / 600 * H;
  if (panMode()) { w.style.transform = ''; sc.scrollTo({ left: px - sc.clientWidth / 2, behavior: document.body.classList.contains('calm') ? 'auto' : 'smooth' }); return; }
  if (!mapPanel) { w.style.transform = ''; return; }
  // Insel in die Mitte der freien Fläche links vom Blatt holen, ohne dass Kartenränder sichtbar werden
  const CW = sc.clientWidth, CH = sc.clientHeight, free = CW - $('isl-panel').offsetWidth - 28, s = 1.15;
  const ox = Math.min(0, Math.max(free - s * W, free / 2 - s * px)), oy = Math.min(0, Math.max(CH - s * H, CH / 2 + 30 - s * py));
  w.style.transformOrigin = '0 0';
  w.style.transform = `translate(${ox - w.offsetLeft}px, ${oy - w.offsetTop}px) scale(${s})`;
}
addEventListener('resize', () => { if (screen === 'map') renderMap(); });
function topicCard(t) {
  const T = R.TOPICS[t], s = S.topics[t], d = due(t), has = T.echo ? !!S.echos[T.echo] : S.frags.includes(t);
  const st = d ? '<span class="st due">Wiederholen fällig</span>' : s.mastered ? '<span class="st ok">✓ Gemeistert</span>'
    : `<span class="st" aria-label="Meisterschaft ${s.passes} von ${NEED}">${[0, 1, 2].map(i => `<svg class="fl${s.passes > i ? ' on' : ''}" viewBox="0 0 16 20" aria-hidden="true"><path d="M3 19V2"/><path d="M3 2h10l-3 4 3 4H3z"/></svg>`).join('')}${s.passDay === today() ? '<em class="today">heute ✓</em>' : ''}</span>`;
  const label = d ? 'Wiederholen' : s.mastered ? 'Weiter üben' : 'Expedition';
  return `<div class="topic${d ? ' due' : ''}" role="button" tabindex="0" data-act="exp" data-t="${t}" data-m="${d ? 'repair' : 'normal'}" aria-label="${T.name}: ${label}">
    <div>${S.focus.includes(t) && !s.mastered ? '<span class="focus-tag">Schwerpunkt</span>' : ''}<h3>${T.name}</h3><p class="muted">${d ? 'Hol dir das Thema zurück, bevor der Riss größer wird.' : T.blurb}</p>
      <div class="tp-row">${st}</div><div class="tp-row muted">Schwierigkeit <span class="diff" aria-label="${s.level} von 3">${stars(s.level)}</span></div></div>
    <div class="tp-rw">${rewardArt(t)}<small>${has ? (T.echo ? esc(echoName(T.echo)) : 'Fragment') : 'Belohnung'}</small></div>
    <span class="tp-btns"><span class="btn sec tp-go" aria-hidden="true">${label} →</span><button class="btn tp-merk" data-act="merk" data-t="${t}" aria-label="Merkkarte ${T.name}">Merkkarte</button></span>
  </div>`;
}
function pathRow(k) {
  const P = R.PATHS[k], have = P.filter(id => S.echos[id]).length, nx = P.find(id => !S.echos[id]), pts = islandPts(k);
  if (!nx) return `<div class="path"><div><b>Alle ${P.length} Echos der Insel sind erwacht.</b></div></div>`;
  const i = P.indexOf(nx), need = R.PATH_AT[i], prev = i ? R.PATH_AT[i - 1] : 0, pct = Math.min(100, Math.round((pts - prev) / (need - prev) * 100));
  return `<div class="path">${sprE(nx, 'locked', 0)}<div><span class="muted">Nächstes Echo · ${have} von ${P.length} erweckt</span><b>${R.ECHOS[nx].name}</b>
    <span class="rbar"><i style="width:${Math.max(0, pct)}%"></i></span><small class="muted">${pts} von ${need} richtigen Antworten auf dieser Insel</small></div></div>`;
}
function renderPanel() {
  const k = S.island, I = R.ISLANDS[k], F = R.FAMILIES[I.fam], rare = R.ECHOS[I.rare], hasRare = !!S.echos[I.rare];
  $('isl-panel').innerHTML = `<button class="pclose" data-act="panel-close" aria-label="Inselblatt schließen">×</button><h2 id="isl-h">${I.name}</h2><div class="sub"><span class="dot" style="background:${F.color}"></span> ${I.subject} · Echos der Familie ${F.name}</div>
    ${I.topics.map(topicCard).join('')}
    ${pathRow(k)}
    <div class="rare">${sprE(I.rare, hasRare ? '' : 'locked', hasRare ? undefined : 0)}<div>${hasRare ? `<b>${esc(echoName(I.rare))}</b> wacht über die Insel.` : `Seltenes Echo: <b>${rare.name}</b>. Es erwacht, wenn ${RARE_NEED} Themen der Insel gemeistert sind.`}</div></div>`;
}

// ---------- Echos ----------
function unlockText(id) {
  if (R.STARTERS.includes(id)) return 'Von Anfang an dabei';
  const t = R.TOPIC_ORDER.find(x => R.TOPICS[x].echo === id); if (t) return `Meistere »${R.TOPICS[t].name}«`;
  const i = R.ISLAND_ORDER.find(x => R.ISLANDS[x].rare === id); if (i) return `Meistere ${RARE_NEED} Themen: ${R.ISLANDS[i].name}`;
  for (const k of R.ISLAND_ORDER) { const p = R.PATHS[k].indexOf(id); if (p >= 0) return `${R.PATH_AT[p]} richtige Antworten auf ${R.ISLANDS[k].name}`; }
  const m = R.MILESTONES.find(x => x.echo === id); return m ? m.text : '';
}
function lockProg(id) {
  for (const k of R.ISLAND_ORDER) { const p = R.PATHS[k].indexOf(id); if (p >= 0) { const need = R.PATH_AT[p], have = Math.min(need, islandPts(k)); return { have, need, pct: Math.round(have / need * 100) }; } }
  const t = R.TOPIC_ORDER.find(x => R.TOPICS[x].echo === id); if (t) { const s = S.topics[t]; return { have: s.passes, need: NEED, pct: Math.round(s.passes / NEED * 100), unit: 'Meisterschaft' }; }
  const i = R.ISLAND_ORDER.find(x => R.ISLANDS[x].rare === id); if (i) { const I = R.ISLANDS[i], n = I.topics.filter(x => S.topics[x].mastered).length; return { have: Math.min(n, RARE_NEED), need: RARE_NEED, pct: Math.round(Math.min(n, RARE_NEED) / RARE_NEED * 100), unit: 'Themen' }; }
  return null;
}
function echoCard(id, act, pressed) {
  const E = R.ECHOS[id], st = S.echos[id], F = R.FAMILIES[E.fam], lp = !st && lockProg(id);
  return `<button class="ecard${st ? '' : ' lock'}" data-act="${act}" data-e="${id}"${pressed != null ? ` aria-pressed="${pressed}"` : ''}>
    ${st ? `<span class="lv">Stufe ${st.lv}</span>` : ''}${art(id, !st)}
    <b>${esc(st ? echoName(id) : E.name)}</b><small><span class="dot" style="background:${F.color}"></span> ${F.name} · ${R.ROLE_NAMES[E.role]}</small>
    ${st ? (act === 'team' ? `<small>${E.cost} Energie</small>` : canUp(id) ? '<small class="upnow">Aufwerten möglich</small>' : '') : `<small>${esc(unlockText(id))}</small>${lp ? `<span class="rbar"><i style="width:${lp.pct}%"></i></span><small class="pg">${lp.have} / ${lp.need}</small>` : ''}`}</button>`;
}
let echoF = 'mine';
function renderEchos() {
  const nUp = owned().filter(canUp).length, FAMS = ['prismen', 'glyphen', 'nomaden', 'wurzler'];
  $('echo-count').textContent = `${owned().length} von ${R.ECHO_ORDER.length} erweckt${nUp ? ` · ${nUp} kannst du aufwerten` : ''}`;
  const filt = `<div class="seg efilter" role="group" aria-label="Filter">${[['mine', 'Erweckt'], ['all', 'Alle'], ...FAMS.map(f => [f, R.FAMILIES[f].name])].map(([k, n]) => `<button data-act="efilter" data-f="${k}" aria-pressed="${echoF === k}">${FAMS.includes(k) ? `<span class="dot" style="background:${R.FAMILIES[k].color}"></span> ` : ''}${n}</button>`).join('')}</div>${roleLegend()}`;
  const byProg = ids => ids.filter(id => !S.echos[id]).sort((a, b) => ((lockProg(b) || {}).pct || 0) - ((lockProg(a) || {}).pct || 0));
  const head = (F, all) => `<h3 class="famh"><span class="dot" style="background:${F.color}"></span> ${F.name} <small class="muted">${R.ISLANDS[F.island].name} · ${all.filter(id => S.echos[id]).length} von ${all.length}</small></h3>`;
  const fams = FAMS.filter(f => echoF === 'mine' || echoF === 'all' || echoF === f);
  if (echoF === 'mine') {
    // »Erweckt« zeigt nur erwachte Echos; das jeweils nächste pro Familie steht getrennt darunter
    const mine = fams.map(f => { const F = R.FAMILIES[f], all = R.ECHO_ORDER.filter(id => R.ECHOS[id].fam === f), have = all.filter(id => S.echos[id]);
      return have.length ? head(F, all) + `<div class="egrid">${have.map(id => echoCard(id, 'echo')).join('')}</div>` : ''; }).join('');
    const next = fams.map(f => byProg(R.ECHO_ORDER.filter(id => R.ECHOS[id].fam === f))[0]).filter(Boolean);
    $('echo-grid').innerHTML = filt + mine + (next.length ? `<h3 class="famh nexth">Als Nächstes <small class="muted">noch nicht erweckt · alle zeigt der Filter »Alle«</small></h3><div class="egrid" id="echo-next">${next.map(id => echoCard(id, 'echo')).join('')}</div>` : '');
    return;
  }
  $('echo-grid').innerHTML = filt + fams.map(f => { const F = R.FAMILIES[f], all = R.ECHO_ORDER.filter(id => R.ECHOS[id].fam === f);
    return head(F, all) + `<div class="egrid">${[...all.filter(id => S.echos[id]), ...byProg(all)].map(id => echoCard(id, 'echo')).join('')}</div>`; }).join('');
}
function upCost(st) {
  const ev = st.evo | 0;
  if (st.lv === 5 && ev === 0) return { evo: 1, cost: 100 };
  if (st.lv === 10 && ev === 1) return { evo: 2, cost: 250 };
  if (st.lv >= 10) return null;
  return { cost: st.lv < 5 ? 20 + 15 * (st.lv - 1) : 60 + 20 * (st.lv - 5) };
}
function evoNeed(id, stage) { const I = R.ISLANDS[R.FAMILIES[R.ECHOS[id].fam].island]; return `zwei Themen der ${I.name} meistern`; }
function evoList(id, up, to) {
  const I = R.ISLANDS[R.FAMILIES[R.ECHOS[id].fam].island], have = I.topics.filter(t => S.topics[t].mastered).length;
  const near = I.topics.filter(t => !S.topics[t].mastered).sort((a, b) => S.topics[b].passes - S.topics[a].passes)[0];
  const row = (ok, txt) => `<li class="${ok ? 'ok' : ''}"><span aria-hidden="true">${ok ? '✓' : '○'}</span><div>${txt}</div></li>`;
  return `<div class="evo-need"><b>So wird es zu ${esc(to)}</b><ul>
    ${row(true, `Stufe ${up.evo === 1 ? 5 : 10} erreicht`)}
    ${row(S.essenz >= up.cost, `${up.cost} Essenz <small>(du hast ${S.essenz})</small>`)}
    ${row(false, `Zwei Themen der ${I.name} meistern <small>(${have} von 2 geschafft${near ? `, am weitesten: ${esc(R.TOPICS[near].name)} mit ${S.topics[near].passes} von ${NEED} Fahnen` : ''})</small>`)}
  </ul><p class="muted">Ein Thema ist gemeistert, wenn es drei Fahnen hat: drei gute Expeditionen auf ★★★, an verschiedenen Tagen.</p></div>`;
}
function evoReady(id, stage) { if (stage < 2) return true; const I = R.ISLANDS[R.FAMILIES[R.ECHOS[id].fam].island]; return I.topics.filter(t => S.topics[t].mastered).length >= 2; }
function stats(id, state) {
  const E = R.ECHOS[id], m = R.echoMult(state || S.echos[id]), out = [['Leben', E.hp * m, 1600]];
  if (E.dmg) out.push(['Kraft', E.dmg * m, 70]);
  if (E.amount) out.push(['Energie', E.amount * (1 + (m - 1) * 0.6), 60]);
  if (E.heal) out.push(['Heilung', E.heal * m, 70]);
  if (E.rate) out.push(['Tempo', 1 / E.rate, 1.5]);
  if (E.period) out.push(['Tempo', 1 / E.period, 0.15]);
  return out;
}
function statRows(id, nextLv, col) {
  const cur = stats(id), nx = nextLv ? stats(id, { lv: nextLv, evo: S.echos[id].evo }) : null;
  const word = (n, v, mx) => n === 'Tempo' ? (v / mx > 0.55 ? 'schnell' : v / mx > 0.3 ? 'mittel' : 'langsam') : Math.round(v);
  return cur.map(([n, v, mx], i) => { const w = nx && nx[i][1] > v + 0.5 && n !== 'Tempo' ? Math.min(100, nx[i][1] / mx * 100) : 0;
    return `<div class="stat"><span>${n}</span><span class="b">${w ? `<i class="gain" style="width:${w}%;background:${col}"></i>` : ''}<i style="width:${Math.min(100, v / mx * 100)}%;background:${col}"></i></span><span>${word(n, v, mx)}${w ? ` <em class="up">→ ${Math.round(nx[i][1])}</em>` : ''}</span></div>`; }).join('');
}
function openEcho(id) {
  const E = R.ECHOS[id], st = S.echos[id], F = R.FAMILIES[E.fam], up = st && upCost(st);
  let action = '';
  if (!st) action = `<p class="muted">Noch nicht erweckt. ${esc(unlockText(id))}.</p>`;
  else if (!up) action = '<p>Höchste Stufe erreicht.</p>';
  else if (up.evo) {
    const to = R.formName(id, up.evo);
    action = evoReady(id, up.evo) ? `<p>${esc(echoName(id))} ist bereit für die nächste Form: <b>${to}</b>.</p><button class="btn main" data-act="up" data-e="${id}" ${S.essenz < up.cost ? 'disabled' : ''}>Entwickeln zu ${to} · ${up.cost} Essenz</button>${S.essenz < up.cost ? `<p class="muted">Dir fehlen ${up.cost - S.essenz} Essenz.</p>` : ''}`
      : evoList(id, up, to);
  }
  else action = `<button class="btn main" data-act="up" data-e="${id}" ${S.essenz < up.cost ? 'disabled' : ''}>Aufwerten auf Stufe ${st.lv + 1} · ${up.cost} Essenz</button>${S.essenz < up.cost ? `<p class="muted">Dir fehlen ${up.cost - S.essenz} Essenz.</p>` : ''}`;
  const ev = st ? st.evo | 0 : -1;
  const forms = [0, 1, 2].map(i => `<span class="chip" style="${i === ev ? `background:${F.color};color:#10202a;font-weight:700` : ''}">${ROMAN[i]} · ${R.formName(id, i)}${i ? ` <small>(Stufe ${i === 1 ? 5 : 10})</small>` : ''}</span>`).join('');
  modal(`<div class="det">${art(id, !st)}<div>
    <h2>${esc(st ? echoName(id) : E.name)}</h2>
    <p class="muted" style="margin:6px 0 10px"><span class="dot" style="background:${F.color}"></span> ${F.name} · ${R.ROLE_NAMES[E.role]} · ${E.cost} Energie${st ? ` · Stufe ${st.lv} von 10` : ''}</p>
    <p>${E.desc}</p>
    <p class="row" style="gap:6px;margin:8px 0">${forms}</p>
    <p class="role"><b>${esc(roleLine(E).split(':')[0])}:</b>${esc(roleLine(E).slice(roleLine(E).indexOf(':') + 1))}.</p>
    ${statRows(id, up && !up.evo ? st.lv + 1 : null, F.color)}
    <div style="margin-top:14px">${action}</div>
    ${st ? (S.buddy === id ? '<p class="muted" style="margin-top:10px">Dein Begleit-Echo</p>' : `<button class="btn" style="margin-top:10px" data-act="buddy" data-e="${id}">Als Begleit-Echo wählen</button>`) : ''}</div></div>
    <div class="frag" style="margin:16px 0 0;max-width:none"><span class="muted">Geschichte</span><p>${st ? E.story : 'Diese Geschichte erfährst du, wenn das Echo erwacht.'}</p></div>
    <div style="text-align:right;margin-top:12px"><button class="btn" data-act="close">Schließen</button></div>`);
}
function upgrade(id) {
  const st = S.echos[id], up = st && upCost(st); if (!up || S.essenz < up.cost) return;
  if (up.evo && !evoReady(id, up.evo)) return;
  const from = echoName(id);
  S.essenz -= up.cost; if (up.evo) st.evo = up.evo; else st.lv++;
  save(); head(); if (screen === 'echos') renderEchos();
  if (up.evo) { closeModal(); celebrate({ id, evo: true, from }); } else { sfx('place'); openEcho(id); }
}

// ---------- Kampf-Auswahl ----------
const levelOpen = L => L.id === 1 || (S.levels[L.id - 1]?.stars > 0);
function playLock() { if (S.settings.play !== 'after') return ''; const left = 20 * 60000 - (now() - S.lastExp); return left > 0 ? '' : 'Erst eine Expedition, dann ist der Kampf 20 Minuten offen.'; }
function renderFight() {
  const have = owned().length;
  S.region = S.region || 1;
  const sl = R.LEVELS.find(l => l.id === S.sel);
  if (!sl || sl.region !== S.region) S.sel = R.LEVELS.find(l => l.region === S.region).id;
  const RG = R.REGIONS.find(x => x.id === S.region);
  $('reg-name').textContent = RG.name; $('reg-act').textContent = `${RG.act} · Region ${RG.id}`;
  $('regions').innerHTML = R.REGIONS.map(x => `<button data-act="region" data-r="${x.id}" aria-pressed="${x.id === S.region}" ${regionOpen(x.id) ? '' : `disabled title="Besiege erst ${esc(bossOf(x.id - 1).name.replace(/^Der /, 'den ').replace(/^Die /, 'die '))}"`}>${x.name}${regionOpen(x.id) ? '' : ' (gesperrt)'}</button>`).join('');
  const won = S.levels[S.sel]?.stars > 0; if (!won) S.hard = false;
  $('modes').innerHTML = `<button data-act="hard" data-v="0" aria-pressed="${!S.hard}">Normal</button><button data-act="hard" data-v="1" aria-pressed="${S.hard}" ${won ? '' : 'disabled title="Erst das Level gewinnen"'}>Experte${won ? '' : ' (nach Sieg)'}</button>`;
  $('levels').innerHTML = R.LEVELS.filter(L => L.region === S.region).map(L => {
    const open = levelOpen(L), st = S.levels[L.id]?.stars || 0, enough = have >= L.need;
    const note = !open ? 'Gewinne erst das Level davor' : !enough ? `Benötigt ${L.need} Echos, du hast ${have}` : st ? 'Geschafft' : L.boss ? 'Wächter' : 'Offen';
    return `<button class="lvl" data-act="lvl" data-l="${L.id}" aria-pressed="${S.sel === L.id}" ${open ? '' : 'disabled'}>
      <span class="n">${L.id}</span><b>${L.name}</b><span class="stars" aria-label="${st} von 3 Sternen">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span><small class="muted">${note}</small>${S.levels[L.id]?.expert ? '<small class="xp">Experte geschafft</small>' : ''}</button>`;
  }).join('');
  S.team = S.team.filter(id => S.echos[id]);
  $('team-count').textContent = `${S.team.length} von höchstens 6 gewählt`;
  $('team-grid').innerHTML = owned().map(id => echoCard(id, 'team', S.team.includes(id))).join('');
  const L = R.LEVELS.find(l => l.id === S.sel), lock = playLock();
  const ok = levelOpen(L) && have >= L.need && S.team.length && !lock;
  $('fight-go').disabled = !ok;
  const near = have < L.need && nearestEcho();
  $('fight-note').innerHTML = lock ? esc(lock) : have < L.need ? `Noch ${L.need - have} Echo${L.need - have > 1 ? 's' : ''} nötig.${near ? ` <b>${near.left} richtige Antworten</b> auf ${esc(near.isl)}, dann erwacht ${esc(near.name)}.` : ''}` : `Level ${L.id}: ${esc(L.name)}`;
  $('fight-learn').hidden = !near; if (near) $('fight-learn').dataset.t = near.t;
  $('team-legend').innerHTML = roleLegend();
}

function nearestEcho() {
  let best = null;
  for (const k of R.ISLAND_ORDER) { const P = R.PATHS[k], i = P.findIndex(id => !S.echos[id]); if (i < 0) continue; const left = R.PATH_AT[i] - islandPts(k);
    if (!best || left < best.left) { const fresh = x => !S.topics[x].mastered && S.topics[x].passDay !== today(); best = { left: Math.max(1, left), isl: R.ISLANDS[k].name, name: R.ECHOS[P[i]].name, t: R.ISLANDS[k].topics.find(fresh) || R.ISLANDS[k].topics.find(x => !S.topics[x].mastered) || R.ISLANDS[k].topics[0] }; } }
  return best;
}
// ---------- Kampf ----------
let B = null;
function startBattle() {
  const L = R.LEVELS.find(l => l.id === S.sel);
  $('s-battle').classList.add('on'); $('b-name').textContent = `${L.id} · ${L.name}`;
  $('tray').innerHTML = S.team.map(id => { const E = R.ECHOS[id]; return `<button class="card" data-act="card" data-e="${id}" aria-pressed="false"><i class="cd"></i>${sprE(id)}<b>${esc(echoName(id))}</b><span>${E.cost}</span></button>`; }).join('') + '<button class="card rm" data-act="rm" aria-pressed="false">Entfernen</button><button class="card blitz" data-act="blitz"><i class="cd"></i><b>Wissens&shy;blitz</b><span>Frage lösen</span></button>';
  tut = L.id === 1 && !S.seen.tut && S.team.includes('myzel') && S.team.includes('vektor') ? { step: 0 } : null; $('coach').classList.remove('on');
  const hard = S.hard && S.levels[L.id]?.stars > 0; if (hard) $('b-name').textContent += ' · Experte';
  B = new R.Battle($('cv'), { hard, onSfx: sfx, level: L, team: S.team.slice(), echoState: S.echos, images: { echo: $('img-echo'), schwund: $('img-schwund'), bg1: $('img-bg1'), bg2: $('img-bg2'), bg3: $('img-bg3'), gegner: $('img-gegner'), gegner2: $('img-gegner2'), bg4: $('img-bg4'), echo2: $('img-echo2'), echo3: $('img-echo3'), w1: img('w1'), w2: img('w2'), w3: img('w3') }, onHud: hud, onEnd: battleEnd, onBanner: banner });
  $('b-speed').textContent = '1×'; B.hud();
  const foes = [...new Set(L.waves().map(s => s.type))];
  overlay(`<h2>${L.name}</h2><p>${L.intro}</p><div class="foes">${foes.map(f => { const D = R.ENEMIES[f], g2 = D.g2 != null && $('img-gegner2')?.naturalWidth, gs = g2 ? D.g2 : D.gs; return `<div class="foe"><div class="gsp${g2 ? ' g2' : ''}" style="background-position:${(gs % 4) * 33.3333}% ${Math.floor(gs / 4) * 50}%${D.css && !g2 ? `;filter:${D.css}` : ''}" aria-hidden="true"></div><div><b>${D.name}</b><br><small class="muted">${D.desc}</small></div></div>`; }).join('')}</div>
    ${L.id <= 2 ? `<ul class="hudhelp"><li><i class="orb"></i><span><b>Energie</b> – damit setzt du Echos. Goldene Kugeln antippen bringt mehr.</span></li><li><span class="anc"><i class="on"></i><i class="on"></i><i class="on"></i></span><span><b>Anker</b> – fünf Lichter. Jeder Gegner, der durchkommt, löscht eins.</span></li><li><span class="wave" style="width:48px;flex:none"><i style="width:60%"></i></span><span><b>Angriff</b> – wie weit der Schwund schon ist.</span></li></ul>` : ''}
    <p class="muted">Tippe ein Echo unten an und dann ein Feld.</p><div class="gobar"><button class="btn main" data-act="go">Los</button></div>`);
}
function hud(h) {
  $('b-en').textContent = h.hidden ? '?' : h.energy;
  $('b-anc').innerHTML = Array.from({ length: h.max }, (_, i) => `<i class="${i < h.anchor ? 'on' : ''}"></i>`).join('');
  $('b-wave').style.width = (h.progress * 100) + '%';
  for (const c of document.querySelectorAll('#tray .card[data-e]')) {
    const s = h.cards[c.dataset.e]; c.querySelector('.cd').style.height = (s.cool * 100) + '%';
    c.classList.toggle('poor', !s.afford); c.setAttribute('aria-pressed', h.sel === c.dataset.e);
  }
  document.querySelector('#tray .rm').setAttribute('aria-pressed', h.remove);
  const bz = document.querySelector('#tray .blitz'); bz.querySelector('.cd').style.height = ((1 - h.blitz) * 100) + '%'; bz.classList.toggle('ready', h.blitz >= 1);
}
let bT = 0;
function banner(t) { const b = $('banner'); b.textContent = t; b.classList.add('on'); clearTimeout(bT); bT = setTimeout(() => b.classList.remove('on'), 2600); }
function overlay(html) { $('b-box').innerHTML = html; $('b-ov').classList.add('on'); }
function closeOverlay() { $('b-ov').classList.remove('on'); }
function battleEnd(r) {
  const L = B.level; let story = null, xp = 0; sfx(r.win ? 'win' : 'lose'); tut = null; clearInterval(tutI); clearGuide(); $('coach').classList.remove('on');
  if (r.win) {
    const first = !(S.levels[L.id]?.stars > 0), old = S.levels[L.id] || { stars: 0 };
    if (r.stars > old.stars) { addXP(10 * (r.stars - old.stars)); xp += 10 * (r.stars - old.stars); }
    if (B.hard && !old.expert) { addXP(40); xp += 40; }
    S.levels[L.id] = { stars: Math.max(r.stars, old.stars), expert: old.expert || !!B.hard };
    if (first && L.id === 1) story = [R.STORY.l1];
    if (first && L.boss && L.region === 1) { story = [...R.STORY.act1, ...R.STORY.act2]; S.seen.act2 = true; }
    if (first && L.boss && L.region === 2) { story = [...R.STORY.act2end, ...R.STORY.act3]; S.seen.act3 = true; }
    if (first && L.boss && L.region === 3) { story = [...R.STORY.act3end, ...R.STORY.act4]; S.seen.act4 = true; }
    if (first && L.boss && L.region === 4) story = R.STORY.act4end;
    const nx = R.LEVELS.find(l => l.id === L.id + 1);
    if (S.sel === L.id && nx) { S.sel = nx.id; S.region = nx.region; }
    save();
  }
  overlay(r.win ? `<h2>Der Anker hält</h2><div class="bstars" aria-label="${r.stars} von 3 Sternen">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</div>
      <p>${r.anchor === 5 ? 'Kein Treffer am Anker. Sauber.' : `Der Anker hat ${5 - r.anchor} Treffer abbekommen.`}${xp ? ` <b class="xpgain">+${xp} Erfahrung</b>` : ''}</p>
      <p class="muted" style="font-size:15px">★★★ kein Treffer am Anker · ★★ höchstens 2 Treffer · ★ der Anker hält${r.stars < 3 ? '. Nochmal spielen lohnt sich für mehr Sterne.' : ''}</p><div class="row"><button class="btn main" data-act="leave" ${story ? 'data-story="1"' : ''}>Weiter</button><button class="btn" data-act="again">Nochmal</button></div>`
    : `<h2>Der Anker ist gefallen</h2><p>Der Schwund war diesmal stärker. Andere Echos, eine andere Aufstellung – oder erst lernen und neue Echos erwecken.</p><div class="row"><button class="btn main" data-act="again">Nochmal</button><button class="btn" data-act="leave">Zur Auswahl</button></div>`);
  pendingStory = story;
}
let pendingStory = null, tut = null, tutI = 0, BQ = null, BQI = 0;
const BLITZ_SEC = 5; // so lange bleibt Zeit für die Antwort beim Wissensblitz
function coach() {
  if (!B || !tut) { clearInterval(tutI); $('coach').classList.remove('on'); return; }
  const s = tut.step;
  if (s === 0 && (B.sel === 'myzel' || B.placed.myzel)) tut.step = 1;
  if (tut.step === 1 && B.placed.myzel) { tut.step = 2; B.hold = false; }
  if (tut.step === 2 && B.collected >= 1) tut.step = 3;
  if (tut.step === 3 && B.placed.vektor) { tut.step = 4; tut.until = performance.now() + 7000; }
  if (tut.step === 4 && performance.now() > tut.until) { S.seen.tut = true; save(); tut = null; clearGuide(); return coach(); }
  $('coach').innerHTML = `<span class="ada" aria-hidden="true"></span><span>${esc(R.STORY.tut[tut.step])}</span>`; $('coach').classList.add('on');
  B.guide = tut.step === 1 ? 'col' : tut.step === 2 ? 'orb' : null;
  for (const c of document.querySelectorAll('#tray .card[data-e]')) c.classList.toggle('hl', (tut.step === 0 && c.dataset.e === 'myzel' && B.sel !== 'myzel') || (tut.step === 3 && c.dataset.e === 'vektor' && B.sel !== 'vektor'));
}
function openBlitz() {
  if (!B || B.over || B.paused) return;
  if (B.blitzT < 40) { banner('Der Wissensblitz lädt noch'); return; }
  const pool = R.TOPIC_ORDER.filter(t => S.topics[t].mastered);
  const from = pool.length ? pool : R.TOPIC_ORDER.filter(t => S.topics[t].exp > 0).length ? R.TOPIC_ORDER.filter(t => S.topics[t].exp > 0) : R.TOPIC_ORDER;
  let q = null, t = null;
  for (let i = 0; i < 60 && (!q || q.kind !== 'mc' || q.listen || q.ctxClass === 'long'); i++) { t = U.pick(from); q = R.TOPICS[t].gen(S.topics[t].level, false); }
  if (!q || q.kind !== 'mc') { B.blast(); return; }
  BQ = q; B.paused = true;
  const ctx = q.ctx ? `<div class="ctx ${q.ctxClass || ''}">${q.ctxHtml ? q.ctx : esc(q.ctx).replace(/\*(.+?)\*/, '<mark>$1</mark>')}</div>` : '';
  overlay(`<h2>Wissensblitz</h2><p class="muted">Aus ${R.TOPICS[t].name}. Richtig beantwortet trifft der Blitz alles auf dem Feld und bringt 50 Energie. Du hast ${BLITZ_SEC} Sekunden.</p>
    <div class="btimer" role="timer" aria-label="Verbleibende Zeit"><i id="bt-bar"></i><b id="bt-n">${BLITZ_SEC}</b></div>
    <h3 style="font-family:var(--body);font-size:24px">${esc(q.prompt)}</h3>${ctx}<div class="answers">${q.options.map((o, i) => `<button data-act="bq" data-i="${i}"${String(o).length > 12 ? ' class="long"' : ''}>${esc(o)}</button>`).join('')}</div><div id="bfb"></div>`);
  const end = performance.now() + BLITZ_SEC * 1000; clearInterval(BQI);
  BQI = setInterval(() => {
    const left = Math.max(0, end - performance.now()), bar = $('bt-bar'), n = $('bt-n');
    if (!BQ || !bar) { clearInterval(BQI); return; }
    bar.style.width = (left / (BLITZ_SEC * 10)) + '%'; n.textContent = Math.ceil(left / 1000); bar.parentNode.classList.toggle('low', left < 2000);
    if (!left) blitzAnswer(-1);
  }, 100);
}
function blitzAnswer(i) {
  const q = BQ; clearInterval(BQI); if (!q || !B) return; BQ = null;
  if (q.options[i] === q.answer) { sfx('right'); closeOverlay(); B.paused = false; B.blast(); return; }
  sfx('wrong'); B.blitzT = 20;
  for (const b of document.querySelectorAll('#b-box .answers button')) { b.disabled = true; if (b.textContent === q.answer) b.classList.add('right'); }
  $('bt-bar')?.parentNode.classList.add('over');
  $('bfb').innerHTML = `<div class="fb on bad"><b>${i < 0 ? 'Die Zeit ist um.' : 'Leider nicht.'}</b> Richtig ist: <b>${esc(q.answer)}</b><p>${esc(q.explain)}</p><button class="btn main" data-act="resume">Weiterkämpfen</button></div>`;
}
function clearGuide() { if (B) B.guide = null; for (const c of document.querySelectorAll('#tray .card.hl')) c.classList.remove('hl'); }
function leaveBattle() { clearInterval(BQI); BQ = null; if (B) B.destroy(); B = null; tut = null; clearInterval(tutI); $('coach').classList.remove('on'); closeOverlay(); $('s-battle').classList.remove('on'); show('fight'); if (pendingStory) { const s = pendingStory; pendingStory = null; story(s); } }

// ---------- Expedition ----------
let Q = null;
function startExp(t, mode) {
  const others = R.TOPIC_ORDER.filter(x => x !== t && S.topics[x].mastered);
  let n = mode === 'repair' ? 6 : 10; const review = mode === 'normal' && others.length ? 2 : 0;
  const list = mode === 'fehler' ? S.mistakes.slice(0, 8) : null; if (list) n = list.length; if (mode === 'raetsel') n = 6;
  let mix = [];
  if (mode === 'normal') { const old = S.mistakes.filter(m => !m.d || m.d < today()), isl = R.TOPICS[t].island; mix = [...old.filter(m => R.TOPICS[m.t].island === isl), ...old.filter(m => R.TOPICS[m.t].island !== isl)].slice(0, 2); n += mix.length; }
  const slots = {}; mix.forEach((m, k) => { slots[k ? n - 2 : 4] = m; });
  Q = { t, mode, n, review, others, list, slots, maxLvl: 0, i: 0, res: [], gain: 0, first: 0, topicN: 0, topicFirst: 0, start: Date.now() };
  $('s-quiz').classList.add('on'); $('s-quiz').classList.toggle('tower', mode === 'raetsel'); next();
}
function openExp(t, mode) {
  if (mode === 'normal' && !S.seen['card_' + t]) { S.seen['card_' + t] = true; save(); merkCard(t, true); return; }
  startExp(t, mode);
}
function merkCard(t, first) {
  const T = R.TOPICS[t], [rule, ex] = R.CARDS[t];
  modal(`<div class="merk"><span class="kick">Merkkarte · ${esc(R.ISLANDS[T.island].subject)}</span><h2>${esc(T.name)}</h2>
    ${first ? '<p class="who"><span class="ada" aria-hidden="true"></span> <span><b>Ada:</b> Bevor du losgehst – lies das einmal in Ruhe.</span></p>' : ''}
    <p class="rule">${esc(rule)}</p><ul>${ex.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>
    <div class="row" style="justify-content:flex-end">${canSpeak ? `<button class="btn" data-act="merk-say" data-t="${t}">Vorlesen</button>` : ''}${first ? `<button class="btn main" data-act="merk-go" data-t="${t}">Los geht’s</button>` : '<button class="btn main" data-act="close">Verstanden</button>'}</div>`);
}
function next() {
  if (Q.mode === 'raetsel') { const L = S.raetsel.level; Q.q = Object.assign(freshQ('raetsel', () => R.RIDDLE.gen(L)), { from: 'raetsel', lvl: L, tries: 0, input: '', done: false }); renderQ(); autoRead(Q.q); return; }
  if (Q.mode === 'fehler') { const m = Q.list[Q.i]; Q.q = Object.assign({}, m.q, { from: m.t, lvl: m.lvl, mist: m, tries: 0, input: '', done: false }); renderQ(); if (Q.q.listen) speak(Q.q.listen, 'en-GB'); else autoRead(Q.q); return; }
  const sm = Q.slots && Q.slots[Q.i];
  if (sm && S.mistakes.includes(sm)) { Q.q = Object.assign({}, sm.q, { from: sm.t, lvl: sm.lvl, mist: sm, tries: 0, input: '', done: false }); renderQ(); if (Q.q.listen) speak(Q.q.listen, 'en-GB'); else autoRead(Q.q); return; }
  const q = Q.i < Q.review ? { from: U.pick(Q.others) } : { from: Q.t };
  const st = S.topics[q.from]; const lvl = Q.mode === 'repair' ? Math.max(2, st.level) : (q.from === Q.t ? st.level : Math.min(3, st.level + 0));
  Object.assign(q, freshQ(q.from, () => R.TOPICS[q.from].gen(lvl, canSpeak)), { lvl, tries: 0, input: '', done: false });
  Q.q = q; renderQ();
  if (q.listen) speak(q.listen, 'en-GB'); else autoRead(q);
}
// Gegen Wiederholungen: Pro Thema die letzten RECENT Aufgaben merken (als kurzer Fingerabdruck) und neu ziehen,
// wenn eine davon wieder dran wäre. Ist der Vorrat erschöpft, kommt die Aufgabe, die am längsten her ist.
const RECENT = 60;
const qSig = q => { const s = `${q.prompt}|${String(q.ctx || '').replace(/<[^>]+>/g, '')}|${q.listen || ''}|${q.options ? q.options.map(String).sort().join('/') : ''}`; let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
function freshQ(key, make) {
  const seen = S.recent[key] || (S.recent[key] = []);
  let pick = null, pos = Infinity;
  for (let i = 0; i < 60; i++) { const q = make(), at = seen.indexOf(qSig(q)); if (at < 0) { pick = q; break; } if (at < pos) { pick = q; pos = at; } }
  const k = qSig(pick), j = seen.indexOf(k); if (j >= 0) seen.splice(j, 1);
  seen.push(k); if (seen.length > RECENT) seen.splice(0, seen.length - RECENT);
  return pick;
}
function renderQ() {
  const q = Q.q, T = Q.t ? R.TOPICS[Q.t] : null, rev = Q.t && q.from !== Q.t, bud = S.echos[S.buddy] ? S.buddy : 'vektor';
  const prog = Array.from({ length: Q.n }, (_, i) => `<i class="${Q.res[i] || (i === Q.i ? 'cur' : '')}"></i>`).join('');
  let ctx = '';
  if (q.ctx) ctx = `<div class="ctx ${q.ctxClass || ''}">${q.ctxHtml ? q.ctx : esc(q.ctx).replace(/\*(.+?)\*/, '<mark>$1</mark>')}</div>`;
  let ans;
  if (q.listen) ctx += `<div class="listen"><button class="btn" data-act="listen">Wort anhören</button></div>`;
  if (q.kind === 'mc') ans = `<div class="answers">${q.options.map((o, i) => `<button data-act="ans" data-i="${i}"${q.optHtml ? ' class="svgopt" aria-label="Antwort ' + (i + 1) + '"' : String(o).length > 12 ? ' class="long"' : ''}>${q.optHtml ? o : esc(o)}</button>`).join('')}</div>`;
  else ans = `<div class="numwrap"><div class="numdisp empty" id="nd">Zahl eingeben</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-act="k" data-k="${n}">${n}</button>`).join('')}<button data-act="k" data-k="del" aria-label="Löschen">⌫</button><button data-act="k" data-k="0">0</button><button class="ok" data-act="k" data-k="ok">Prüfen</button></div></div>`;
  $('s-quiz').innerHTML = `<div class="qtop"><button class="btn" data-act="quit">Abbrechen</button><h2>${Q.mode === 'raetsel' ? R.RIDDLE.name : Q.mode === 'fehler' ? 'Fehlerheft' : (Q.mode === 'repair' ? 'Wiederholen: ' : '') + T.name}</h2><span class="ess"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 17 8 10 19 3 8Z" fill="#ff8a5c"/></svg>+${Q.gain}</span></div>
    <div class="prog" aria-label="Aufgabe ${Q.i + 1} von ${Q.n}">${prog}</div>
    <div class="qbody"><div class="qcard"><div class="qlbl"><span>Aufgabe ${Q.i + 1} von ${Q.n}${q.mist && Q.mode !== 'fehler' ? ` · <b class="fromfh">Aus deinem Fehlerheft</b>` : rev ? ` · Wiederholung: ${R.TOPICS[q.from].name}` : ''}${Q.mode === 'fehler' ? ` · aus ${R.TOPICS[q.from].name}` : ''}${Q.mode === 'raetsel' ? ` · ${q.kindName} · Stockwerk ${q.lvl} von 5` : ` · Schwierigkeit <span class="diff">${stars(q.lvl)}</span>`}</span><span class="qtools">${q.from !== 'raetsel' && R.CARDS[q.from] ? `<button class="say" data-act="merk" data-t="${q.from}">Merkkarte</button>` : ''}${canSpeak ? '<button class="say" data-act="say">Vorlesen</button>' : ''}</span></div>
      <h3>${esc(q.prompt)}</h3>${ctx}${ans}<div class="fb" id="fb"></div></div>
      <div class="qside">${art(bud)}<div class="bubble" id="bsay">${Q.i === 0 ? 'Los geht’s.' : 'Nächste Aufgabe.'}</div><small class="muted lm">${esc(echoName(bud))} lernt mit</small>
        ${T ? goalCard(Q.t) : ''}</div></div>`;
}
function goalCard(t) {
  const T = R.TOPICS[t], s = S.topics[t], has = T.echo ? !!S.echos[T.echo] : S.frags.includes(t);
  const dots = [0, 1, 2].map(i => `<i class="m${s.mastered || s.passes > i ? ' on' : ''}"></i>`).join('');
  const nm = T.echo ? esc(has ? echoName(T.echo) : R.ECHOS[T.echo].name) : has ? esc(R.FRAGMENTS[t].title) : 'Archiv-Fragment';
  return `<div class="goal">${rewardArt(t)}<small class="muted">${has ? (T.echo ? 'Schon erwacht' : 'Schon gefunden') : 'Belohnung für die Meisterschaft'}</small><b>${nm}</b>
    <span class="st">${dots}</span><small class="muted">${s.mastered ? 'Thema gemeistert' : `Meisterschaft ${s.passes} von ${NEED}${s.passDay === today() ? ' · heute schon geholt' : ''}`}</small></div>`;
}
function norm(s) { return String(s).replace(/[^\dA-Za-zÄÖÜäöüß']/g, '').toLowerCase(); }
function answer(val) {
  const q = Q.q; if (q.done) return;
  const right = q.kind === 'num' ? norm(val) === norm(q.answer) : val === q.answer;
  const retry = q.kind === 'num' || q.options.length > 2;
  const fb = $('fb'); let lvlNote = '';
  const topicTask = q.from === Q.t && !q.mist, isR = q.from === 'raetsel', st = isR ? S.raetsel : S.topics[q.from];
  if (topicTask) Q.maxLvl = Math.max(Q.maxLvl, q.lvl);
  if (!right && q.tries === 0 && !isR && !q.mist) { S.slips.push({ d: today(), t: q.from, p: String(q.prompt).replace(/<[^>]+>/g, '').slice(0, 90) + (q.ctx ? ' ' + String(q.ctx).replace(/<[^>]+>/g, '').slice(0, 60) : ''), a: String(q.answer) }); if (S.slips.length > 80) S.slips.splice(0, S.slips.length - 80); }
  if (right) {
    q.done = true; let g;
    if (q.mist && (Q.mode === 'fehler' || q.tries === 0)) { S.mistakes = S.mistakes.filter(m => m !== q.mist); if (q.tries === 0) addXP(1); if (Q.mode !== 'fehler') Q.fixedMist = (Q.fixedMist || 0) + 1; }
    if (q.tries === 0) { g = q.lvl; addXP(2); Q.first++; if (topicTask) Q.topicFirst++; st.streak++; if (isR) st.solved++; if ((Q.mode === 'normal' && !q.mist || isR) && st.streak >= (isR ? 3 : 2) && st.level < (isR ? 5 : 3)) { st.level++; st.streak = 0; lvlNote = isR ? `Stark! Weiter geht es auf Stockwerk ${st.level}.` : `Stärker! ${topicTask ? 'Ab jetzt' : `In »${R.TOPICS[q.from].name}« ab jetzt`} Schwierigkeit ${stars(st.level)}`; if (isR) st.best = Math.max(st.best, st.level); } Q.res[Q.i] = 'ok'; }
    else { g = 1; S.stats.fixes++; addXP(1); Q.res[Q.i] = 'fix'; }
    buddySay(q.tries ? 'fix' : 'ok');
    Q.gain += g; S.essenz += g; sfx('right');
    markOpt(q.answer, 'right');
    if (q.sayAfter) speak(q.say, q.sayLang);
    if (!q.tries) {
      // beim ersten Versuch richtig: kurze Einblendung unter den Antworten, die nächste Aufgabe kommt von selbst
      okPop(g, lvlNote); lvlNote = '';
      const go = () => { if (!Q || Q.q !== q || !$('s-quiz').classList.contains('on')) return; if ($('modal').classList.contains('on')) return setTimeout(go, 300); nextQ(); };
      setTimeout(go, R.autoMs ?? (q.sayAfter ? AUTO_SAY_MS : AUTO_MS)); // R.autoMs: kürzere Wartezeit in Tests
    } else fb.className = 'fb on good', fb.innerHTML = `<b>Richtig – selbst verbessert.</b> <span class="muted">+${g} Essenz</span><p>${esc(q.explain)}</p><div><button class="btn main" data-act="next">Weiter</button></div>`;
  } else if (q.tries === 0 && retry) {
    q.tries = 1; sfx('wrong'); buddySay('try'); fb.className = 'fb on try';
    fb.innerHTML = `<b>Nicht ganz.</b>${q.kind === 'num' ? ` Du hattest <s>${esc(U.fmt(val))}</s>.` : ''} Versuch es noch einmal.<p class="hint"><b>Denkanstoß:</b> ${esc(q.hint || 'Lies die Aufgabe noch einmal langsam. Was ist genau gefragt?')}</p>`;
    if (q.kind === 'mc') markOpt(val, 'wrong', true); else { q.input = ''; numDisp(); }
    return;
  } else {
    q.done = true; st.streak = 0; if (((Q.mode === 'normal' && topicTask) || isR) && st.level > 1) { st.level--; lvlNote = 'Etwas leichter, damit es sitzt.'; }
    Q.res[Q.i] = 'no'; sfx('wrong'); buddySay('no');
    if (!q.mist && !isR) { const key = q.prompt + '|' + (q.ctx || ''); if (!S.mistakes.some(m => m.k === key)) { Q.newMist = (Q.newMist || 0) + 1; S.mistakes.push({ k: key, d: today(), t: q.from, lvl: q.lvl, q: { kind: q.kind, prompt: q.prompt, ctx: q.ctx, ctxHtml: q.ctxHtml, ctxClass: q.ctxClass, options: q.options, answer: q.answer, explain: q.explain, say: q.say, sayLang: q.sayLang, sayAfter: q.sayAfter, listen: q.listen, hint: q.hint } }); if (S.mistakes.length > 30) S.mistakes.shift(); } }
    fb.className = 'fb on bad'; fb.innerHTML = `<b>Leider falsch.</b> ${q.optHtml ? 'Richtig ist das grün markierte Feld.' : `Richtig ist: <b>${esc(q.kind === 'num' ? U.fmt(q.answer) : q.answer)}</b>`}<p>${esc(q.explain)}</p><div><button class="btn main" data-act="next">Weiter</button></div>`;
    if (q.kind === 'mc') { markOpt(val, 'wrong'); markOpt(q.answer, 'right'); }
  }
  if (lvlNote) fb.insertAdjacentHTML('afterbegin', `<div class="lvlnote">${lvlNote}</div>`);
  if (topicTask) Q.topicN++;
  S.stats.tasks++; if (Q.res[Q.i] === 'ok') S.stats.correct++;
  for (const b of document.querySelectorAll('#s-quiz .answers button, #s-quiz .pad button')) b.disabled = true;
  const nb = document.querySelector('#fb [data-act=next]'); if (nb) nb.disabled = false, nb.focus();
  document.querySelector('#s-quiz .ess').innerHTML = document.querySelector('#s-quiz .ess svg').outerHTML + '+' + Q.gain;
  save(); head();
}
const AUTO_MS = 1000, AUTO_SAY_MS = 1900, OK_WORDS = ['Richtig!', 'Genau!', 'Stimmt!', 'Sehr gut!'];
// Einblendung nach richtiger Antwort: liegt fest über der Seite, damit sie die nächste Aufgabe überdauert
function okPop(g, note) {
  const old = $('okpop'); if (old) old.remove();
  const a = document.querySelector('#s-quiz .answers, #s-quiz .numwrap'), r = a ? a.getBoundingClientRect() : null;
  const el = document.createElement('div'); el.id = 'okpop'; el.setAttribute('role', 'status');
  el.innerHTML = `<div class="okp"><svg class="okc" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><path d="M12 21l6 6 11-13"/></svg><b>${U.pick(OK_WORDS)}</b><span class="oke"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 17 8 10 19 3 8Z" fill="#ff8a5c"/></svg>+${g} Essenz</span>${note ? `<small>${note}</small>` : ''}${'<i></i>'.repeat(6)}</div>`;
  const top = r ? Math.min(window.innerHeight - 110, r.bottom + 14) : window.innerHeight * 0.6;
  el.style.top = Math.max(70, top) + 'px'; if (r) el.style.left = (r.left + r.width / 2) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), note ? 2300 : 1700);
  setTimeout(() => el.remove(), note ? 2800 : 2200);
}
function markOpt(val, cls, dis) { const q = Q.q; if (q.kind !== 'mc') return; const i = q.options.indexOf(val); const b = document.querySelector(`#s-quiz .answers [data-i="${i}"]`); if (b) { b.classList.add(cls); if (dis) b.disabled = true; } }
function numDisp() { const d = $('nd'); const v = Q.q.input; d.textContent = v ? U.fmt(v) : 'Zahl eingeben'; d.classList.toggle('empty', !v); }
function key(k) {
  const q = Q.q; if (q.done) return;
  if (k === 'del') q.input = q.input.slice(0, -1);
  else if (k === 'ok') { if (q.input) answer(q.input); return; }
  else if (q.input.length < 7) q.input = (q.input + k).replace(/^0+(?=\d)/, '');
  numDisp();
}
function nextQ() { Q.i++; if (Q.i >= Q.n) finishExp(); else next(); }
function unlock(id, list) { if (!S.echos[id]) { S.echos[id] = { lv: 1, evo: false }; list.push(id); } }
function finishExp() {
  if (Q.mode === 'raetsel') {
    const r = S.raetsel; r.rounds++; S.stats.ms += Date.now() - Q.start; markDay(Date.now() - Q.start); addXP(8); S.essenz += 5; save(); head();
    $('s-quiz').innerHTML = `<div class="res"><div class="big">${Q.first} von ${Q.n}</div><p class="muted">Rätsel beim ersten Versuch gelöst</p>
      <p>Essenz: +${Q.gain} für Rätsel, +5 Bonus.</p><p>Du bist jetzt auf <b>Stockwerk ${r.level} von 5</b>: ${R.RIDDLE.floors[r.level - 1]}. ${r.level < 5 ? 'Drei richtige Rätsel nacheinander bringen dich ein Stockwerk höher.' : 'Die Turmspitze. Höher geht es nicht.'}</p>
      <div class="row"><button class="btn main" data-act="raetsel">Noch eine Runde</button><button class="btn" data-act="done">Zur Karte</button></div></div>`;
    return;
  }
  if (Q.mode === 'fehler') {
    S.stats.ms += Date.now() - Q.start; markDay(Date.now() - Q.start); addXP(10); save(); head();
    $('s-quiz').innerHTML = `<div class="res"><div class="big">${Q.first} von ${Q.n}</div><p class="muted">Fehler ausgebessert</p><p>Essenz: +${Q.gain}. ${S.mistakes.length ? `Im Fehlerheft ${S.mistakes.length === 1 ? 'steht noch eine Aufgabe' : `stehen noch ${S.mistakes.length} Aufgaben`}.` : 'Das Fehlerheft ist leer. Stark.'}</p>
      <div class="row"><button class="btn main" data-act="done">Zur Karte</button>${S.mistakes.length ? '<button class="btn" data-act="fehler">Weiter üben</button>' : ''}</div></div>`;
    return;
  }
  const t = Q.t, st = S.topics[t], T = R.TOPICS[t], got = [], notes = []; let frag = null;
  S.stats.expeditions++; S.stats.ms += Date.now() - Q.start; const wkBonus = markDay(Date.now() - Q.start); st.exp++; st.tasks += Q.topicN; st.correct += Q.topicFirst; S.lastExp = now();
  const d = daily(); d.count++;
  let bonus = 0, gotPass = false;
  if (wkBonus) { S.essenz -= 40; bonus += 40; }
  if (Q.mode === 'repair') {
    const pass = Q.topicFirst >= 4;
    if (pass) { st.ivl = Math.min(IVL.length - 1, st.ivl + 1); st.due = now() + IVL[st.ivl] * DAY; S.stats.repairs++; bonus += 15; notes.push(`Wiederholt und gesichert. Die nächste Wiederholung ist in ${IVL[st.ivl]} Tagen dran.`); }
    else notes.push('Noch nicht gesichert. Versuch es gleich noch einmal – 4 von 6 richtig reichen.');
  } else {
    bonus += 10;
    const good = Q.topicN && Q.topicFirst / Q.topicN >= 0.8, top = good && Q.maxLvl >= 3, sameDay = st.passDay === today(), pass = top && !sameDay;
    if (pass && !st.mastered) { st.passes++; st.passDay = today(); gotPass = true; }
    if (!st.mastered && st.passes >= NEED) {
      st.mastered = true; S.focus = S.focus.filter(x => x !== Q.t); addXP(30); st.ivl = 0; st.due = now() + IVL[0] * DAY; bonus += T.echo ? 50 : 50 + FRAG_ESS; if (T.echo) unlock(T.echo, got);
      if (!S.frags.includes(t)) { S.frags.push(t); frag = R.FRAGMENTS[t]; }
      notes.push(`»${T.name}« ist gemeistert.`);
      const isl = R.ISLANDS[T.island]; if (isl.topics.filter(x => S.topics[x].mastered).length >= RARE_NEED) unlock(isl.rare, got);
    } else if (!st.mastered) notes.push(pass ? `Ein Meisterschaftspunkt! ${NEED - st.passes === 1 ? 'Noch eine starke Expedition' : `Noch ${NEED - st.passes} starke Expeditionen`}, dann ${rewardGoal(t)}. Den nächsten Punkt für dieses Thema holst du morgen – heute bringt dir ein anderes Thema noch einen.` : top ? `Stark! Für dieses Thema hast du heute schon einen Meisterschaftspunkt. Der nächste ist morgen dran – heute bringt dir ein anderes Thema noch einen.` : good ? 'Gut gemacht! Für die Meisterschaft musst du in der Expedition die höchste Schwierigkeit ★★★ erreichen. Mit jeder richtigen Serie wird es schwerer.' : `Für die Meisterschaft brauchst du mindestens 8 von ${Q.topicN} Aufgaben beim ersten Versuch und die höchste Schwierigkeit ★★★.`);
  }
  if (wkBonus) notes.push('Wochenbonus: An 4 Tagen dieser Woche gelernt, +40 Essenz.');
  if (Q.fixedMist) notes.push(`${Q.fixedMist === 1 ? 'Eine Aufgabe' : `${Q.fixedMist} Aufgaben`} aus dem Fehlerheft hast du jetzt richtig. Sie ${Q.fixedMist === 1 ? 'ist' : 'sind'} raus aus dem Heft.`);
  for (const m of R.MILESTONES) if (m.test(S)) unlock(m.echo, got);
  for (const k of R.ISLAND_ORDER) { const pts = islandPts(k); R.PATHS[k].forEach((id, i) => { if (pts >= R.PATH_AT[i]) unlock(id, got); }); }
  addXP(10); const essBefore = S.essenz - Q.gain; S.essenz += bonus; save(); head(); for (const id of got) celebrate({ id });
  const passedNow = gotPass && !st.mastered;
  const dots = [0, 1, 2].map(i => `<i class="m${st.mastered || st.passes > i ? ' on' : ''}${passedNow && i === st.passes - 1 ? ' new' : ''}"></i>`).join('');
  const nx = nextStep(), nm = Q.newMist || 0;
  $('s-quiz').innerHTML = `<div class="res">
    <div class="res-top"><div><div class="big">${Q.first} von ${Q.n}</div><p class="muted">beim ersten Versuch richtig</p></div>
      <div class="res-ess"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 17 8 10 19 3 8Z" fill="#ff8a5c"/></svg><b id="res-ess" data-to="${S.essenz}">${essBefore}</b><small>Essenz · +${Q.gain} Aufgaben${bonus ? `, +${bonus} Bonus` : ''}</small></div></div>
    <div class="res-cards">
      <div class="rc">${rewardArt(t)}<div><span class="muted">${esc(T.name)}</span><b>${st.mastered ? 'Gemeistert' : 'Meisterschaft'} <span class="st">${dots}</span></b><small>${esc(notes[0] || '')}</small></div></div>
      ${notes.slice(1).map(n => `<div class="rc note"><div><small>${esc(n)}</small></div></div>`).join('')}
      ${nm ? `<div class="rc note"><div><b>Fehlerheft</b><small>${nm === 1 ? 'Eine Aufgabe ist' : `${nm} Aufgaben sind`} im Fehlerheft gelandet. Dort kannst du sie in Ruhe noch einmal üben.</small></div></div>` : ''}
      ${pathRow(T.island)}
    </div>
    ${got.map(id => { const E = R.ECHOS[id]; return `<div class="unlock">${sprE(id, '', 0)}<div><span class="muted">Ein Echo ist erwacht</span><h3>${E.name}</h3><p style="margin:4px 0 0">${R.FAMILIES[E.fam].name} · ${R.ROLE_NAMES[E.role]}. ${E.desc}</p></div></div>`; }).join('')}
    ${frag ? `<div class="frag">${fragArt(t)}<span class="muted">Neues Archiv-Fragment</span><h3>${frag.title}</h3><p>${frag.text}</p></div>` : ''}
    <div class="row res-go"><button class="btn main" ${nx.act}>${esc(nx.btn === 'Expedition starten' ? 'Weiter: ' + nx.title : nx.btn)}</button><button class="btn" data-act="done">Zur Karte</button></div><p class="muted" style="margin-top:6px">${esc(nx.kick)}${nx.meta ? ' · ' + esc(nx.meta) : ''}</p></div>`;
  countUp($('res-ess'));
}
function countUp(el) {
  if (!el) return; const from = +el.textContent, to = +el.dataset.to, t0 = performance.now();
  if (to <= from || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = to; return; }
  const step = t => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
  setTimeout(() => requestAnimationFrame(step), 400);
}
function closeQuiz() { $('okpop')?.remove(); $('s-quiz').classList.remove('on', 'tower'); $('s-quiz').innerHTML = ''; if (canSpeak) speechSynthesis.cancel(); show(screen); }

// ---------- Feier ----------
const celQ = []; let celOn = false;
function celebrate(item) { celQ.push(item); if (!celOn) celNext(); }
function celNext() {
  const it = celQ.shift(); const box = $('cel');
  if (!it) { celOn = false; box.classList.remove('on'); box.innerHTML = ''; return; }
  celOn = true;
  if (it.week) {
    const bud = S.echos[S.buddy] ? S.buddy : 'vektor';
    box.innerHTML = `<div class="rays"></div><div class="box">${art(bud)}<div class="kick">Wochenbonus</div><h2>+40 Essenz</h2>
      <p class="meta">An 4 Tagen dieser Woche gelernt.</p><p class="story">Ada: Wer jeden Tag ein wenig tut, hält jeden Anker. Das weiß sogar der Schwund.</p><button class="btn main" data-act="cel-next">Weiter</button></div>`;
    box.classList.add('on'); sfx('win'); head(); return;
  }
  if (it.rank != null) {
    const bud = S.echos[S.buddy] ? S.buddy : 'vektor', nx = RANKS[it.rank + 1];
    box.innerHTML = `<div class="rays"></div><div class="box">${art(bud)}<div class="kick">Neuer Rang</div><h2>${RANKS[it.rank][1]}</h2>
      <p class="meta">${esc(S.name || 'Du')} steigt auf. ${nx ? `Nächster Rang: ${nx[1]} bei ${nx[0]} Erfahrung.` : 'Höher geht es nicht.'}</p>
      <p class="story">Ada Korr nickt kurz. Aus ihrem Mund ist das ein großes Lob.</p><button class="btn main" data-act="cel-next">Weiter</button></div>`;
    box.classList.add('on'); sfx('win'); head(); return;
  }
  const E = R.ECHOS[it.id], F = R.FAMILIES[E.fam], name = echoName(it.id), ev = S.echos[it.id].evo | 0;
  const sparks = Array.from({ length: 16 }, () => `<i class="sp" style="--x:${U.rnd(15, 85)}%;--y:${U.rnd(25, 70)}%;--d:${(Math.random() * 2.4).toFixed(2)}s"></i>`).join('');
  box.innerHTML = `<div class="rays"></div>${sparks}${it.evo ? '<div class="flash"></div>' : ''}<div class="box">
    ${it.evo ? `<div class="evo-row">${art(it.id, false, ev - 1)}<span class="arr" aria-hidden="true">→</span>${art(it.id)}</div>` : art(it.id)}
    <div class="kick">${it.evo ? 'Eine neue Form' : 'Ein Echo ist erwacht'}</div>
    <h2>${esc(name)}</h2>
    <p class="meta">${it.evo ? `${esc(it.from)} hat sich zu ${esc(name)} entwickelt · Form ${ROMAN[ev]} · noch stärker als zuvor` : `<span class="dot" style="background:${F.color}"></span> ${F.name} · ${R.ROLE_NAMES[E.role]}`}</p>
    ${it.evo ? '' : `<p class="story">${E.story}</p>`}
    <button class="btn main" data-act="cel-next">${it.evo ? 'Großartig' : 'Willkommen, ' + esc(name)}</button></div>`;
  box.classList.add('on'); sfx('unlock'); setTimeout(() => box.querySelector('.btn')?.focus(), 50);
}

// ---------- Archiv ----------
function renderArchiv() {
  const n = R.TOPIC_ORDER.filter(t => S.frags.includes(t)).length;
  $('frags').innerHTML = `<p class="fragcount"><b>${n} von ${R.TOPIC_ORDER.length}</b> Fragmenten gefunden<span class="rbar"><i style="width:${n / R.TOPIC_ORDER.length * 100}%"></i></span></p>` + R.ISLAND_ORDER.map(k => {
    const I = R.ISLANDS[k], F0 = R.FAMILIES[I.fam];
    return `<h3 class="famh"><span class="dot" style="background:${F0.color}"></span> ${I.name} <small class="muted">${I.subject}</small></h3><div class="fraggrid">${I.topics.map(t => {
      const F = R.FRAGMENTS[t], has = S.frags.includes(t), w = F.title.split(' ');
      return has ? `<div class="frag">${fragArt(t)}<h3>${F.title}</h3><p>${F.text}</p></div>` : `<div class="frag lock">${fragArt(t, true)}<h3>${esc(w.slice(0, Math.max(1, w.length - 1)).join(' '))} …</h3><p class="muted">Noch verschlossen. Meistere »${R.TOPICS[t].name}«, um es zu lesen.</p></div>`;
    }).join('')}</div>`;
  }).join('');
}

// ---------- Eltern ----------
let parentOK = false, gate = null;
function stumbles() {
  const from = dkey(noon() - 14 * DAY), by = {};
  for (const s of S.slips) if (s.d >= from && R.TOPICS[s.t]) (by[s.t] = by[s.t] || []).push(s);
  return Object.entries(by).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
}
function reportText() {
  const st = S.stats, wk = weekCount(), mins = Math.round(weekDays().reduce((a, k) => a + (S.days[k] || 0), 0) / 60000);
  const lines = [`Archipel – Lernbericht für ${S.name || 'mein Kind'} (${dateDE(now())})`, '',
    `Diese Woche: ${wk} ${wk === 1 ? 'Tag' : 'Tage'} gelernt, etwa ${mins} Minuten.`,
    `Insgesamt: ${st.expeditions} Expeditionen, ${st.tasks} Aufgaben, ${st.tasks ? Math.round(st.correct / st.tasks * 100) : 0} % beim ersten Versuch richtig.`, ''];
  for (const k of R.ISLAND_ORDER) { const I = R.ISLANDS[k]; lines.push(`${I.subject}: ` + I.topics.map(t => { const s = S.topics[t]; return `${R.TOPICS[t].name} ${s.mastered ? 'gemeistert' : s.exp ? `${s.passes} von ${NEED}` : 'neu'}`; }).join(', ')); }
  const sb = stumbles(); if (sb.length) { lines.push('', 'Häufigste Fehler (14 Tage): ' + sb.map(([t, l]) => `${R.TOPICS[t].name} (${l.length})`).join(', ')); }
  if (S.focus.length) lines.push('Schwerpunkt: ' + S.focus.map(t => R.TOPICS[t].name).join(', '));
  return lines.join('\n');
}
function renderEltern() {
  const box = $('eltern');
  if (!parentOK) {
    gate = gate || { a: U.rnd(13, 29), b: U.rnd(13, 29) };
    box.innerHTML = `<div class="gate"><p>Dieser Bereich ist für Erwachsene. Bitte löse:</p><label for="gate-in"><b>${gate.a} × ${gate.b} = ?</b></label>
      <input id="gate-in" inputmode="numeric" autocomplete="off"><button class="btn main" data-act="gate">Öffnen</button><p class="muted" id="gate-msg"></p></div>`;
    return;
  }
  const rows = R.TOPIC_ORDER.map(t => { const s = S.topics[t], T = R.TOPICS[t]; const q = s.tasks ? Math.round(s.correct / s.tasks * 100) + ' %' : '–';
    const stt = s.mastered ? (due(t) ? 'Riss offen' : 'gemeistert') : s.exp ? `in Arbeit (${s.passes}/${NEED})` : 'neu';
    return `<tr><td>${T.name}<br><small class="muted">${R.ISLANDS[T.island].subject} · ${T.grade}</small></td><td>${stt}</td><td><span class="diff">${stars(s.level)}</span></td><td>${s.exp}</td><td>${q}</td></tr>`; }).join('');
  const st = S.stats, min = Math.round(st.ms / 60000);
  box.innerHTML = `<h3 style="font-size:24px;margin-bottom:8px">Lernbericht</h3>
    <p>${st.expeditions} ${st.expeditions === 1 ? 'Expedition' : 'Expeditionen'} · ${st.tasks} ${st.tasks === 1 ? 'Aufgabe' : 'Aufgaben'} · ${st.tasks ? Math.round(st.correct / st.tasks * 100) : 0} % beim ersten Versuch richtig · ${st.fixes} Fehler selbst verbessert · etwa ${min} Minuten Lernzeit</p>
    <p><b>Diese Woche:</b> ${weekCount()} ${weekCount() === 1 ? 'Tag' : 'Tage'} gelernt, etwa ${Math.round(weekDays().reduce((a, k) => a + (S.days[k] || 0), 0) / 60000)} Minuten.${S.weeks.length ? ` Wochenbonus bisher ${S.weeks.length}-mal geholt.` : ''} Fehler aus dem Fehlerheft werden ab dem nächsten Tag automatisch in Expeditionen wiederholt.</p>
    <div class="pcards">${R.ISLAND_ORDER.map(k => { const I = R.ISLANDS[k], ts = I.topics.map(t => [t, S.topics[t]]), m = ts.filter(x => x[1].mastered).length, dueN = ts.filter(x => due(x[0])).length, work = ts.filter(x => !x[1].mastered && x[1].exp), tq = ts.reduce((a, x) => a + x[1].tasks, 0), cq = ts.reduce((a, x) => a + x[1].correct, 0), q = tq ? cq / tq : null;
      const amp = dueN ? 'due' : q == null ? 'new' : q >= 0.8 ? 'ok' : q >= 0.6 ? 'mid' : 'low';
      const line = dueN ? `${dueN === 1 ? 'Ein Thema ist' : `${dueN} Themen sind`} zur Wiederholung fällig.` : work.length ? `Übt gerade ${work.map(x => `${R.TOPICS[x[0]].name} (${x[1].passes} von ${NEED})`).join(', ')}.` : m === ts.length ? 'Alle Themen gemeistert.' : 'Noch nicht begonnen.';
      return `<div class="pc ${amp}"><b>${I.subject} <small class="muted">${I.name}</small></b><span>${m} von ${ts.length} Themen gemeistert${q != null ? ` · ${Math.round(q * 100)} % richtig` : ''}</span><small>${esc((S.name || 'Ihr Kind') + ': ' + line)}</small></div>`; }).join('')}</div>
    <details class="legend"><summary>Alle Themen im Detail</summary>
    <div class="scroll"><table><thead><tr><th>Thema</th><th>Stand</th><th>Schwierigkeit</th><th>Expeditionen</th><th>Trefferquote</th></tr></thead><tbody>${rows}<tr><td>Leuchtturm-Rätsel<br><small class="muted">Logik</small></td><td>${S.raetsel.solved} gelöst</td><td>Stockwerk ${S.raetsel.level} von 5</td><td>${S.raetsel.rounds}</td><td>–</td></tr></tbody></table></div></details>
    <div class="tools"><button class="btn" data-act="rep-copy">Bericht kopieren</button></div><p class="muted" id="rep-msg" role="status"></p>
    <h3 style="font-size:24px;margin:24px 0 8px">Stolpersteine</h3>
    ${(() => { const sb = stumbles(); return sb.length ? `<p class="muted">Die Themen mit den meisten Fehlern beim ersten Versuch in den letzten 14 Tagen.</p><div class="stumbles">${sb.map(([t, l]) => { const ex = l[l.length - 1], s = S.topics[t];
      return `<div class="sb"><b>${esc(R.TOPICS[t].name)} <small class="muted">${l.length} ${l.length === 1 ? 'Fehler' : 'Fehler'}</small></b><span>Zuletzt: »${esc(ex.p)}« – richtig: <b>${esc(ex.a)}</b></span>${s.mastered ? '' : S.focus.includes(t) ? '<small class="muted">Ist Schwerpunkt.</small>' : `<button class="btn" data-act="focus" data-t="${t}">Als Schwerpunkt</button>`}</div>`; }).join('')}</div>` : '<p class="muted">Noch keine Fehler in den letzten 14 Tagen erfasst.</p>'; })()}
    <h3 style="font-size:24px;margin:24px 0 8px">Schwerpunkt</h3>
    <p class="muted">Bis zu 2 Themen, die gerade in der Schule dran sind. Die Karte empfiehlt sie zuerst. Gemeisterte Themen fallen von selbst heraus.</p>
    <div class="chips" role="group" aria-label="Schwerpunkt-Themen">${R.TOPIC_ORDER.filter(t => !S.topics[t].mastered).map(t => `<button data-act="focus" data-t="${t}" aria-pressed="${S.focus.includes(t)}">${esc(R.TOPICS[t].name)}</button>`).join('')}</div>
    <p class="muted" id="focus-msg" role="status"></p>
    <h3 style="font-size:24px;margin:24px 0 8px">Spielzeit</h3>
    <div class="seg" role="group" aria-label="Spielzeit"><button data-act="play" data-v="free" aria-pressed="${S.settings.play === 'free'}">Kampf jederzeit</button><button data-act="play" data-v="after" aria-pressed="${S.settings.play === 'after'}">Nach jeder Expedition 20 Minuten</button></div>
    <h3 style="font-size:24px;margin:24px 0 8px">Klasse</h3>
    <div class="seg" role="group" aria-label="Klasse">${[4, 5, 6].map(g => `<button data-act="grade" data-g="${g}" aria-pressed="${(S.grade || 4) === g}">${g === 6 ? 'Klasse 6 oder höher' : 'Klasse ' + g}</button>`).join('')}</div>
    <p class="muted">Bestimmt, auf welcher Stufe neue Themen starten. Danach passt sich jedes Thema selbst an.</p>
    <h3 style="font-size:24px;margin:24px 0 8px">Speichern</h3>
    <p class="muted">Der Fortschritt wird automatisch gespeichert. Eine Speicherdatei oder einen Sicherungscode kann das Kind selbst anlegen: oben auf den Namen tippen, dann »Spielstand sichern«.</p>
    <h3 style="font-size:24px;margin:24px 0 8px">Profile</h3>
    <div class="scroll"><table><tbody>${P.list.map(p => `<tr><td>${esc(p.name || 'Neues Profil')}</td><td>${p.id === P.active ? 'aktiv' : `<button class="btn" data-act="prof-del" data-p="${p.id}">Löschen</button>`}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted">Profile wechseln und anlegen: oben auf den Namen tippen. Bis zu 4 Profile pro Gerät.</p>
    <h3 style="font-size:24px;margin:24px 0 8px">Neu anfangen</h3>
    <p class="muted">Löscht Echos, Essenz und Lernstände dieses Profils. Andere Profile bleiben.</p>
    <div class="tools"><button class="btn danger" data-act="dev" data-v="reset">Fortschritt löschen</button></div>
    ${DEV ? `<h3 style="font-size:24px;margin:24px 0 8px">Testwerkzeuge</h3>
    <div class="tools"><button class="btn" data-act="dev" data-v="day">1 Tag vorspulen</button><button class="btn" data-act="dev" data-v="ten">10 Tage vorspulen</button><button class="btn" data-act="dev" data-v="echos">Alle Echos erwecken</button><button class="btn" data-act="dev" data-v="ess">+200 Essenz</button><button class="btn" data-act="dev" data-v="lvls">Alle Level öffnen</button></div>
    <p class="muted">${S.offset ? `Uhr vorgespult um ${Math.round(S.offset / DAY)} Tage. ` : ''}Sichtbar, weil die Adresse #dev enthält.</p>` : ''}
    <p class="muted">So funktioniert es: Ein Thema gilt nach ${NEED} starken Expeditionen als gemeistert (mindestens 8 von 10 beim ersten Versuch und höchste Schwierigkeit), höchstens eine zählt pro Tag. Gemeisterte Themen werden nach 3, 10 und 30 Tagen wiederholt. Es gibt keine Käufe, keine Werbung und keine Datenweitergabe.</p>`;
}
function dev(v) {
  if (v !== 'reset' && !DEV) return;
  if (v === 'day') S.offset += DAY; else if (v === 'ten') S.offset += 10 * DAY;
  else if (v === 'echos') { for (const id of R.ECHO_ORDER) S.echos[id] = S.echos[id] || { lv: 1, evo: false }; }
  else if (v === 'ess') S.essenz += 200;
  else if (v === 'lvls') { for (const L of R.LEVELS) if (L.id !== 12) S.levels[L.id] = S.levels[L.id] || { stars: 1 }; }
  else if (v === 'reset') { modal(`<h2>Fortschritt löschen?</h2><p>Alle Echos, Essenz und Lernstände von <b>${esc(S.name || 'diesem Profil')}</b> gehen verloren. Das lässt sich nicht rückgängig machen, außer mit einer Speicherdatei.</p><div class="row"><button class="btn" data-act="close">Abbrechen</button><button class="btn danger" data-act="reset-yes">Ja, löschen</button></div>`); return; }
  save(); renderEltern(); head();
}

function setGrade(g) {
  S.grade = g;
  for (const t of R.TOPIC_ORDER) { const st = S.topics[t]; if (st.exp) continue; const k4 = R.TOPICS[t].grade === 'Klasse 4'; st.level = g <= 4 ? 1 : g === 5 ? (k4 ? 2 : 1) : (k4 ? 3 : 2); }
}
// ---------- Geschichte & Dialoge ----------
const HOWTO = () => `<ol class="howto">
  <li><span class="hi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></span><b>Aufgaben lösen</b><small>Expeditionen auf den Inseln bringen Essenz und Erfahrung.</small></li>
  <li><span class="hi">${sprE('vektor', '', 0)}</span><b>Echos erwecken</b><small>Wer ein Thema meistert, weckt ein Echo. Essenz macht es stärker.</small></li>
  <li><span class="hi"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0014 0M8 11h8"/></svg></span><b>Anker verteidigen</b><small>Im Kampf halten deine Echos den Schwund auf.</small></li></ol>`;
let storyQ = null;
function story(panels, done, name) { storyQ = { p: panels, i: 0, done, name }; $('story').classList.add('on'); drawStory(); }
function drawStory() {
  const s = storyQ, p = s.p[s.i], last = s.i === s.p.length - 1;
  $('story-box').innerHTML = `<div class="who">${p.who ? `<span class="ada m-${p.mood || 'ruhig'}" aria-hidden="true"></span>${p.who}` : ''}</div><p>${esc(p.text)}</p>
    ${p.steps ? HOWTO() : ''}
    ${last && s.name ? `<label for="hname" class="muted">Dein Name</label><input class="field" id="hname" maxlength="20" autocomplete="off" value="${esc(S.name)}">
      <p class="muted" style="font-size:16px;margin:10px 0 6px">In welche Klasse gehst du?</p><div class="seg" role="group" aria-label="Klasse" id="gradeseg">${[4, 5, 6].map(g => `<button data-act="grade" data-g="${g}" aria-pressed="${(S.grade || 4) === g}">${g === 6 ? 'Klasse 6 oder höher' : 'Klasse ' + g}</button>`).join('')}</div>` : ''}
    <div class="bar"><span class="dots">${s.p.length > 1 ? s.p.map((_, i) => `<i class="${i === s.i ? 'on' : ''}"></i>`).join('') : ''}</span>
    <span class="row">${!last ? '<button class="btn" data-act="st-skip">Überspringen</button>' : ''}<button class="btn main" data-act="st-next">${last ? (s.name ? 'Los geht’s' : 'Schließen') : 'Weiter'}</button></span></div>`;
  const f = $('hname'); if (f) f.focus(); else document.querySelector('#story-box .main').focus();
}
function storyNext(skip) {
  const s = storyQ;
  if (!skip && s.i < s.p.length - 1) { s.i++; drawStory(); return; }
  if (skip && s.name) { s.i = s.p.length - 1; drawStory(); return; }
  if (s.name) { const v = ($('hname').value || '').trim().slice(0, 20); S.name = v || 'Namenlos'; setGrade(S.grade || 4); }
  $('story').classList.remove('on'); storyQ = null; save(); head(); if (s.done) s.done();
}
function modal(html) { $('modal-box').innerHTML = html; $('modal').classList.add('on'); const b = $('modal-box').querySelector('button'); if (b) b.focus(); }
function closeModal() { $('modal').classList.remove('on'); }

// ---------- Ereignisse ----------
document.addEventListener('click', e => {
  const tab = e.target.closest('#tabs button'); if (tab) { show(tab.dataset.s); return; }
  const isl = e.target.closest('[data-isl]'); if (isl) { S.island = isl.dataset.isl; mapPanel = true; save(); renderMap(); $('isl-panel').scrollTop = 0; return; }
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const a = el.dataset.act;
  switch (a) {
    case 'exp': openExp(el.dataset.t, el.dataset.m); break;
    case 'merk': merkCard(el.dataset.t, false); break;
    case 'merk-go': closeModal(); startExp(el.dataset.t, 'normal'); break;
    case 'merk-say': speak(R.CARDS[el.dataset.t][0] + ' ' + R.CARDS[el.dataset.t][1].join('. ')); break;
    case 'ans': answer(Q.q.options[+el.dataset.i]); break;
    case 'k': key(el.dataset.k); break;
    case 'next': nextQ(); break;
    case 'say': readQ(Q.q); break;
    case 'listen': speak(Q.q.listen, 'en-GB'); break;
    case 'quit': modal('<h2>Expedition abbrechen?</h2><p>Gesammelte Essenz bleibt dir. Für »bestanden« zählt die Expedition aber nicht.</p><div class="row"><button class="btn main" data-act="quit-yes">Abbrechen</button><button class="btn" data-act="close">Weiter lernen</button></div>'); break;
    case 'quit-yes': closeModal(); closeQuiz(); break;
    case 'done': closeQuiz(); break;
    case 'again-exp': { const t = Q.t; startExp(t, due(t) ? 'repair' : 'normal'); break; }
    case 'fehler': if (S.mistakes.length) startExp(null, 'fehler'); break;
    case 'raetsel': startExp(null, 'raetsel'); break;
    case 'eltern-open': show('eltern'); break;
    case 'go-fight': { if ($('s-quiz').classList.contains('on')) closeQuiz(); const L = R.LEVELS.find(l => l.id === +el.dataset.l); S.sel = L.id; S.region = L.region; save(); show('fight'); break; }
    case 'buddy': S.buddy = el.dataset.e; save(); openEcho(el.dataset.e); break;
    case 'hard': S.hard = el.dataset.v === '1'; save(); renderFight(); break;
    case 'efilter': echoF = el.dataset.f; renderEchos(); break;
    case 'echo': if ($('s-quiz').classList.contains('on')) closeQuiz(); openEcho(el.dataset.e); break;
    case 'up': upgrade(el.dataset.e); break;
    case 'close': closeModal(); break;
    case 'panel-close': mapPanel = false; renderMap(); break;
    case 'hint-close': hintOff = el.dataset.k; renderMap(); break;
    case 'hint-show': hintOff = ''; renderMap(); break;
    case 'fehler-info': modal(`<h2>Fehlerheft</h2><p>Die Flaschenpost ist noch leer. Aufgaben, die beim ersten Versuch nicht klappen, landen hier, und du kannst sie später ausbessern.</p><div class="row"><button class="btn main" data-act="close">Alles klar</button></div>`); break;
    case 'lvl': S.sel = +el.dataset.l; save(); renderFight(); { const c = document.querySelector(`#s-fight [data-act=lvl][data-l="${S.sel}"]`); if (c) c.scrollIntoView({ block: 'nearest', behavior: S.settings.calm ? 'auto' : 'smooth' }); } break;
    case 'team': { const id = el.dataset.e; if (S.team.includes(id)) S.team = S.team.filter(x => x !== id); else if (S.team.length < 6) S.team.push(id); save(); renderFight(); break; }
    case 'card': B && B.setCard(el.dataset.e); B && B.hud(); break;
    case 'rm': B && B.setRemove(); B && B.hud(); break;
    case 'go': closeOverlay(); B.paused = false; if (tut) { B.hold = true; clearInterval(tutI); tutI = setInterval(coach, 200); coach(); } break;
    case 'again': { if (B) B.destroy(); B = null; clearInterval(tutI); closeOverlay(); startBattle(); break; }
    case 'leave': leaveBattle(); break;
    case 'resume': closeOverlay(); B.paused = false; break;
    case 'gate': { const v = +$('gate-in').value; if (v === gate.a * gate.b) { parentOK = true; renderEltern(); } else { $('gate-msg').textContent = 'Das stimmt nicht.'; gate = null; setTimeout(renderEltern, 900); } break; }
    case 'focus': { const t = el.dataset.t; if (S.focus.includes(t)) S.focus = S.focus.filter(x => x !== t); else { if (S.focus.length >= 2) S.focus.shift(); S.focus.push(t); } save(); renderEltern(); break; }
    case 'rep-copy': { const t = reportText(); const ok = () => { $('rep-msg').textContent = 'Bericht kopiert. Sie können ihn jetzt in eine Nachricht einfügen.'; }; try { navigator.clipboard.writeText(t).then(ok, () => { $('rep-msg').textContent = t; }); } catch (e) { $('rep-msg').textContent = t; } break; }
    case 'pref': { const k = el.dataset.k; S.settings[k] = !S.settings[k]; save(); applyPrefs(); el.setAttribute('aria-checked', !!S.settings[k]); if (k === 'read' && S.settings.read) speak('Ab jetzt lese ich dir jede Aufgabe vor.'); break; }
    case 'play': S.settings.play = el.dataset.v; save(); renderEltern(); break;
    case 'dev': dev(el.dataset.v); break;
    case 'reset-yes': { S = fresh(); save(); closeModal(); parentOK = false; boot(); break; }
    case 'profiles': profileModal(); break;
    case 'prof': if (el.dataset.p !== P.active) switchProfile(el.dataset.p); else closeModal(); break;
    case 'prof-new': newProfile(); break;
    case 'prof-del': { const id = el.dataset.p; P.list = P.list.filter(x => x.id !== id); try { localStorage.removeItem(SKEY(id)); } catch (err) { /* egal */ } lsSet(PKEY, P); if (cloud) { cloud.db.doc(cloud.base + '/save-' + id).delete().catch(() => {}); cloud.db.doc(cloud.base + '/profiles').set(plain(P)).catch(() => {}); } renderEltern(); break; }
    case 'snd': S.settings.sound = !soundOn(); save(); head(); if (soundOn()) sfx('collect'); break;
    case 'region': { const r = +el.dataset.r; if (!regionOpen(r)) break; S.region = r; S.sel = R.LEVELS.find(l => l.region === r).id; save(); renderFight(); const ak = 'act' + r; if (r > 1 && !S.seen[ak]) { S.seen[ak] = true; save(); story(R.STORY[ak]); } break; }
    case 'blitz': openBlitz(); break;
    case 'bq': blitzAnswer(+el.dataset.i); break;
    case 'st-next': storyNext(false); break;
    case 'cel-next': celNext(); break;
    case 'grade': { S.grade = +el.dataset.g; for (const b of el.parentElement.children) b.setAttribute('aria-pressed', b === el); if (el.closest('#eltern')) { setGrade(S.grade); save(); renderEltern(); } break; }
    case 'bk-copy': { const t = codeCache || backupCodeV1(); copyText(t).then(ok => showCode(t, ok)); break; }
    case 'bk-sel': { const ta = $('bk-code'); ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); break; }
    case 'bk-load': restoreBackup($('bk-in').value); break;
    case 'save-open': saveModal(); break;
    case 'sv-down': downloadSave(); break;
    case 'sv-load': { const f = $('sv-file'); f.value = ''; f.click(); break; }
    case 'sv-apply': { const all = pendingSave; pendingSave = null; closeModal(); if (all) applyBackup(all, 'der Speicherdatei'); break; }
    case 'st-skip': storyNext(true); break;
  }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button][data-act]')) { e.preventDefault(); e.target.click(); return; }
  if (storyQ && e.key === 'Enter' && e.target.tagName === 'INPUT') { storyNext(false); return; }
  if (e.target.tagName === 'INPUT') { if (e.key === 'Enter' && e.target.id === 'gate-in') document.querySelector('[data-act=gate]').click(); return; }
  if (Q && $('s-quiz').classList.contains('on') && Q.q && !$('modal').classList.contains('on')) {
    if (Q.q.done && e.key === 'Enter') { const n = document.querySelector('#fb [data-act=next]'); if (n) { e.preventDefault(); n.click(); } return; }
    if (Q.q.kind === 'num' && !Q.q.done) { if (/^\d$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter') { e.preventDefault(); key('ok'); } }
  }
  if (e.key === 'Escape' && $('modal').classList.contains('on')) closeModal();
});
$('b-pause').addEventListener('click', () => { if (!B || B.over) return; B.paused = true; overlay('<h2>Pause</h2><div class="row"><button class="btn main" data-act="resume">Weiter</button><button class="btn" data-act="leave">Kampf verlassen</button></div>'); });
$('b-exit').addEventListener('click', () => { if (!B) return; if (B.over) { leaveBattle(); return; } B.paused = true; overlay('<h2>Kampf verlassen?</h2><p>Der Fortschritt in diesem Level geht verloren.</p><div class="row"><button class="btn main" data-act="leave">Verlassen</button><button class="btn" data-act="resume">Weiterkämpfen</button></div>'); });
$('b-speed').addEventListener('click', () => { if (!B) return; B.speed = B.speed === 1 ? 2 : 1; $('b-speed').textContent = B.speed + '×'; });
$('fight-go').addEventListener('click', startBattle);
let started = false; // erst speichern, wenn der Spielstand geladen ist
document.addEventListener('visibilitychange', () => { if (!document.hidden || !started) return; if (B && !B.paused && !B.over) $('b-pause').click(); save(); cloudSave(true); });
window.addEventListener('pagehide', () => { if (started) save(); });
document.addEventListener('change', e => { if (e.target.id === 'sv-file') readSaveFile(e.target.files[0]); });
$('replay').addEventListener('click', () => story(R.INTRO.filter(p => !p.ask)));

// ---------- Start ----------
function boot() {
  applyPrefs(); show('map');
  if (!S.intro) story(R.INTRO, () => { S.intro = true; save(); }, true);
}
function start(data) {
  if (data && data.state && data.profiles) { P = data.profiles; S = merge(data.state); }
  else {
    const p = lsGet(PKEY);
    if (p && p.list && p.list.length) P = p;
    else { const old = lsGet(KEY); if (old) lsSet(SKEY('p1'), old); lsSet(PKEY, P); }
    S = merge(lsGet(SKEY(P.active)));
  }
  window.claude?.hot?.snapshot?.(() => ({ state: S, profiles: P }));
  started = true; boot(); initCloud();
  try { navigator.storage?.persist?.().catch(() => {}); } catch (e) { /* nicht überall vorhanden */ }
}
R.debug = { get S() { return S; }, get Q() { return Q; }, get B() { return B; }, get BQ() { return BQ; }, freshQ, qSig };
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
// Web-App (eigene Adresse, nicht im Artifact): Offline-Speicher anmelden. Lokal nur mit ?sw=1, damit Tests frische Dateien bekommen.
if (!inArtifact && 'serviceWorker' in navigator && (location.protocol === 'https:' || /[?&]sw=1/.test(location.search))) navigator.serviceWorker.register('sw.js').catch(() => {});
}
