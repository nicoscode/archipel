// Archipel MVP – Kampf: Spielfeld 5 Bahnen × 9 Felder auf Canvas
{
const R = window.ARCH;
const ROWS = 5, COLS = 9, SPRITE = 200, ANCHOR_MAX = 5, START_X = 9.4;
const C = {
  bg: '#dff0ef', laneA: '#d2ebe3', laneB: '#c6e4db', grid: 'rgba(23,60,70,0.08)',
  rock: '#9db3b6', rockDark: '#7e979b', rockLight: '#d3e2e4', core: '#22b8a6', fog: '#ffffff',
  hp: '#2fa36b', hpBack: 'rgba(23,60,70,0.22)', heal: '#2fa36b', ink: '#9b6cf2', text: '#173239'
};
const FAMC = { prismen: '#4aa8ec', glyphen: '#9b6cf2', nomaden: '#eaa22a', wurzler: '#45b065' };

function mult(st) { return 1 + 0.08 * ((st?.lv || 1) - 1) + 0.25 * ((st?.evo | 0)); }

class Battle {
  constructor(canvas, o) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.level = o.level; this.hard = !!o.hard; this.shake = 0; this.team = o.team; this.echoState = o.echoState || {};
    this.img = o.images; this.onSfx = o.onSfx || (() => {}); this.hold = false; this.placed = {}; this.collected = 0; this.blitzT = 0; this.onEnd = o.onEnd || (() => {}); this.onHud = o.onHud || (() => {}); this.onBanner = o.onBanner || (() => {});
    this.t = 0; this.energy = o.level.energy; this.anchor = ANCHOR_MAX;
    this.spawns = o.level.waves(); this.si = 0;
    this.lastT = this.spawns.length ? this.spawns[this.spawns.length - 1].t : 1;
    this.big = this.bigWaves();
    this.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.echos = []; this.enemies = []; this.proj = []; this.orbs = []; this.fx = []; this.lobs = []; this.spits = []; this.rot = [];
    this.cool = {}; for (const id of this.team) this.cool[id] = 0;
    this.sel = null; this.remove = false; this.hover = null;
    this.speed = 1; this.paused = true; this.over = false; this.skyT = 5; this.hudT = 0; this.endT = null;
    this.bossSeen = false;
    this.resize();
    this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(canvas.parentElement);
    this._pd = e => this.pointer(e, true); this._pm = e => this.pointer(e, false); this._pl = () => { this.hover = null; };
    canvas.addEventListener('pointerdown', this._pd); canvas.addEventListener('pointermove', this._pm); canvas.addEventListener('pointerleave', this._pl);
    this._raf = 0; this._last = 0;
    const loop = now => {
      this._raf = requestAnimationFrame(loop);
      const dt = Math.min(0.06, this._last ? (now - this._last) / 1000 : 0); this._last = now;
      if (!this.paused && !this.over) this.step(dt * this.speed);
      try { this.draw(now / 1000); } catch (e) { console.error(e); }
    };
    this._raf = requestAnimationFrame(loop);
  }
  destroy() { cancelAnimationFrame(this._raf); this._ro.disconnect(); const c = this.cv; c.removeEventListener('pointerdown', this._pd); c.removeEventListener('pointermove', this._pm); c.removeEventListener('pointerleave', this._pl); }
  bigWaves() {
    const out = []; const s = this.spawns;
    for (let i = 0; i < s.length; i++) { const n = s.filter(x => x.t >= s[i].t && x.t <= s[i].t + 8).length; if (n >= 3 && (!out.length || s[i].t - out[out.length - 1] > 15)) out.push(s[i].t); }
    return out;
  }
  resize() {
    const p = this.cv.parentElement; const W = p.clientWidth, H = p.clientHeight; if (!W || !H) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.round(W * dpr); this.cv.height = Math.round(H * dpr);
    this.cv.style.width = W + 'px'; this.cv.style.height = H + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cs = Math.max(24, Math.min((W - 8) / (COLS + 1.5), (H - 8) / ROWS));
    this.cs = cs; this.W = W; this.H = H;
    this.ox = Math.max(cs * 0.95, (W - (COLS + 1.5) * cs) / 2 + cs * 0.95); this.oy = (H - ROWS * cs) / 2;
  }
  // ---------- Eingabe ----------
  setCard(id) { this.remove = false; this.sel = this.sel === id ? null : id; }
  setRemove() { this.sel = null; this.remove = !this.remove; }
  cellAt(px, py) { const c = Math.floor((px - this.ox) / this.cs), r = Math.floor((py - this.oy) / this.cs); return (r >= 0 && r < ROWS && c >= 0 && c < COLS) ? { r, c } : null; }
  pointer(e, down) {
    const b = this.cv.getBoundingClientRect(); const px = e.clientX - b.left, py = e.clientY - b.top;
    if (e.pointerType === 'mouse') this.hover = this.cellAt(px, py); else this.hover = null;
    if (!down || this.over) return;
    // Energie einsammeln hat Vorrang
    for (const o of this.orbs) {
      if (o.got) continue;
      const ox = this.ox + o.x * this.cs, oy = this.oy + o.y * this.cs;
      if (Math.hypot(px - ox, py - oy) < this.cs * 0.42) { this.collect(o); return; }
    }
    if (this.paused) return;
    const cell = this.cellAt(px, py); if (!cell) return;
    if (this.remove) { const ec = this.grid[cell.r][cell.c]; if (ec) { this.kill(ec, true); this.remove = false; } return; }
    if (this.sel) this.place(this.sel, cell.r, cell.c);
  }
  canPlace(id) { const d = R.ECHOS[id]; return this.energy >= d.cost && this.cool[id] <= 0; }
  // Moderfleck des Moderlings: auf dem Feld kann eine Weile kein Echo stehen
  rotAt(r, c) { return this.rot.some(x => x.r === r && x.c === c && x.until > this.t); }
  place(id, r, c) {
    if (this.grid[r][c] || this.rotAt(r, c) || !this.canPlace(id)) return false;
    const d = R.ECHOS[id], m = mult(this.echoState[id]);
    const ec = { id, d, r, c, m, hp: d.hp * m, max: d.hp * m, t: d.role === 'sammler' ? d.period * 0.55 : d.rate ? d.rate * 0.6 : 0, flash: 0, born: this.t, evo: this.echoState[id]?.evo | 0 };
    this.grid[r][c] = ec; this.echos.push(ec); this.energy -= d.cost; this.cool[id] = d.cd; this.sel = null; this.placed[id] = (this.placed[id] || 0) + 1; this.onSfx('place');
    this.fx.push({ k: 'ring', x: c + 0.5, y: r + 0.5, t: 0, dur: 0.5, col: FAMC[d.fam] });
    return true;
  }
  collect(o) { o.got = true; o.gt = 0; this.energy += o.v; this.collected++; this.onSfx('collect'); this.fx.push({ k: 'text', x: o.x, y: o.y - 0.3, t: 0, dur: 0.9, s: '+' + o.v }); }
  // ---------- Simulation ----------
  step(dt) { if (this.hold) return; let left = dt; while (left > 0) { const h = Math.min(0.025, left); try { this.tick(h); } catch (e) { console.error(e); this.errs = (this.errs || 0) + 1; } left -= h; } }
  tick(dt) {
    const T = this.t += dt; this.blitzT += dt; this.shake = Math.max(0, this.shake - dt);
    for (const k in this.cool) this.cool[k] = Math.max(0, this.cool[k] - dt);
    // Spawns
    while (this.si < this.spawns.length && this.spawns[this.si].t <= T) {
      const s = this.spawns[this.si++]; const d = R.ENEMIES[s.type];
      this.spawn(s.type, s.lane, START_X);
      if (d.boss && !this.bossSeen) { this.bossSeen = true; this.onBanner(d.name + ' erscheint'); }
    }
    // Taktgeber: Echos daneben arbeiten schneller
    for (const e of this.echos) e.boost = false;
    for (const t of this.echos) if (t.d.role === 'takt' && !(t.confused > T)) for (const o of this.echos) if (o !== t && Math.abs(o.r - t.r) <= 1 && Math.abs(o.c - t.c) <= 1) o.boost = true;
    for (const b of this.big) if (!this['b' + b] && T >= b - 4) { this['b' + b] = 1; this.onBanner(b === this.big[this.big.length - 1] ? 'Letzte Welle' : 'Eine große Welle naht'); }
    // Energie vom Anker
    const calm = this.enemies.find(e => !e.dead && e.d.calm);
    if (calm && !this.calmSeen) { this.calmSeen = true; this.onBanner('Windstille: Sammler bringen nur halb so viel'); }
    this.calm = !!calm;
    if (!calm) this.skyT -= dt;
    if (this.skyT <= 0) { this.skyT = 9; const c = Math.floor(Math.random() * COLS), r = Math.floor(Math.random() * ROWS); this.orbs.push({ x: c + 0.5, y: -0.3, ty: r + 0.5, v: 25, age: 0 }); }
    // Echos
    for (const e of this.echos) this.act(e, dt, T);
    // Gegner
    for (const en of this.enemies) {
      if (en.dead) continue;
      en.flash = Math.max(0, en.flash - dt);
      if (en.stun > T) continue;
      const f = en.slow > T ? 0.5 : 1;
      if (en.d.confuse) { en.ct = (en.ct || 0) + dt; if (en.ct >= 5) { const tg = this.echos.filter(e => e.r === en.lane && en.x - (e.c + 0.5) > 0 && en.x - (e.c + 0.5) <= 3).sort((a, b) => b.c - a.c)[0]; if (tg) { en.ct = 0; tg.confused = T + 3; this.fx.push({ k: 'ring', x: tg.c + 0.5, y: tg.r + 0.5, t: 0, dur: 0.6, col: '#9aa3b5' }); } } }
      if (en.d.drift && !en.drifted && !en.under && en.x < 5.2) { en.drifted = true; const opts = [en.lane - 1, en.lane + 1].filter(l => l >= 0 && l < ROWS); en.lane = opts[Math.floor(Math.random() * opts.length)]; }
      en.ly = en.ly == null ? en.lane : en.ly + (en.lane - en.ly) * Math.min(1, dt * 3);
      if (en.d.forget) { en.ft = (en.ft || 0) + dt; if (en.ft >= 9) { en.ft = 0; const id = this.team[Math.floor(Math.random() * this.team.length)]; this.cool[id] = R.ECHOS[id].cd; this.onBanner(en.d.name + ' löscht: ' + R.ECHOS[id].name); } }
      // Nebelmutter heilt Gegner in der Nähe
      // Sporenflieger: Sporen auf das Echo darunter, es arbeitet 3 s lang halb so schnell
      if (en.d.spore) { en.sp2 = (en.sp2 || 0) + dt; const c0 = Math.floor(en.x), tg = c0 >= 0 && c0 < COLS ? this.grid[en.lane][c0] : null;
        if (en.sp2 >= 3 && tg) { en.sp2 = 0; tg.spored = T + 3; this.fx.push({ k: 'puff', x: c0 + 0.5, y: en.lane + 0.3, t: 0, dur: 0.7, s: 0.5, col: '#9fcf6a' }); } }
      // Die Welke: Sammler und Heiler setzen alle 20 s für 5 s aus
      if (en.d.wilt) { en.wt = (en.wt ?? 8) + dt; if (en.wt >= 20) { en.wt = 0; for (const e of this.echos) if (e.d.role === 'sammler' || e.d.role === 'heiler') e.wilted = T + 5; this.onBanner(en.d.name + ' lässt den Wald welken'); } }
      if (en.d.mend) { en.mt = (en.mt || 0) + dt; if (en.mt >= 4) { en.mt = 0; let any = false;
        for (const o of this.enemies) if (o !== en && !o.dead && Math.abs(o.lane - en.lane) <= 1 && Math.abs(o.x - en.x) < 1.6 && o.hp < o.max) { o.hp = Math.min(o.max, o.hp + en.d.mend * en.hm); any = true; this.fx.push({ k: 'text', x: o.x, y: o.lane + 0.15, t: 0, dur: 0.7, s: '+', col: '#c9a8ff' }); }
        if (any) this.fx.push({ k: 'ring', x: en.x, y: en.lane + 0.5, t: 0, dur: 0.7, col: '#b48cff', big: 2.6 }); } }
      // Phantom: 2,5 s sichtbar, 2 s unsichtbar
      if (en.d.phase) { en.pt = (en.pt || 0) + dt; en.hidden = en.pt % 4.5 > 2.5; }
      // Springer im Sprung
      if (en.jump) { const j = en.jump; j.t += dt; const k = Math.min(1, j.t / j.dur); en.x = j.x0 + (j.x1 - j.x0) * k; en.moving = true; if (k >= 1) { en.jump = null; en.sp = en.d.speed * 0.55 * (this.hard ? 1.15 : 1); } continue; }
      let bl = en.under ? null : this.blocker(en);
      if (bl && en.d.tunnel && !en.surfaced && !bl.d.roots) { en.under = true; en.surfaceAt = bl.c - 0.1; bl = null; }
      if (en.under && en.x <= en.surfaceAt) { en.under = false; en.surfaced = true; }
      if (bl && en.d.leap && !en.leaped) { en.leaped = true; if (bl.d.role !== 'wall') { en.jump = { x0: en.x, x1: bl.c - 0.2, t: 0, dur: 0.7 }; this.fx.push({ k: 'puff', x: en.x, y: en.lane + 0.8, t: 0, dur: 0.5, s: 0.5 }); continue; } }
      if (bl && en.d.charge && !en.charged) { en.charged = true; en.sp = en.d.speed * 0.45 * (this.hard ? 1.15 : 1); this.shake = Math.max(this.shake, 0.15); }
      // Speier: bleibt auf Abstand und spuckt
      let spitting = false;
      if (!bl && en.d.spit && !en.under) {
        const tg = this.echos.filter(e => e.r === en.lane && en.x - (e.c + 0.5) > 0 && en.x - (e.c + 0.5) <= 2.6).sort((a, b) => b.c - a.c)[0];
        if (tg) { spitting = true; en.st = (en.st || 1.2) + dt * f; if (en.st >= 2.5) { en.st = 0; this.spits.push({ x: en.x - 0.3, lane: en.lane, tg, dmg: en.d.spit * en.hm }); } }
      }
      if (bl) {
        const dmg = en.d.dps * f * dt * (bl.d.armor ? 1 - bl.d.armor : 1) * (en.d.charge && bl.d.role === 'wall' ? 3 : 1);
        bl.hp -= dmg; bl.flash = 0.1; if (bl.d.sticky) en.slow = T + 0.6;
        if (bl.hp <= 0) this.kill(bl, false);
      en.moving = false; } else if (spitting) { en.moving = false; } else { en.x -= en.sp * f * dt; en.moving = true; }
      if (en.x < -0.25) {
        en.dead = true; this.anchor = Math.max(0, this.anchor - (en.d.boss ? ANCHOR_MAX : 1)); this.onSfx('anchor'); this.shake = 0.4;
        this.fx.push({ k: 'hit', t: 0, dur: 0.6 }); if (this.anchor <= 0) this.finish(false);
      }
    }
    // Geschosse
    for (const p of this.proj) {
      p.x += 6 * dt;
      for (const en of this.enemies) {
        if (en.dead || en.under || en.jump || en.lane !== p.lane || (en.d.fly && !p.air) || (en.hidden && !p.pierce) || (p.hit && p.hit.has(en))) continue;
        if (Math.abs(en.x - p.x) < 0.28) {
          this.hurt(en, p.dmg, p.pa, p.pierce ? 'area' : ''); if (p.slow) en.slow = T + p.slow;
          if (p.pierce) p.hit.add(en); else { p.dead = true; break; }
        }
      }
      if (p.x > 9.8) p.dead = true;
    }
    // Würfe der Werfer: landen nach kurzer Flugzeit und treffen alles am Boden in der Nähe
    for (const l of this.lobs) {
      l.t += dt; if (l.t < l.dur) continue; l.dead = true;
      for (const en of this.enemies) if (!en.dead && !en.under && !en.jump && !en.d.fly && en.lane === l.lane && Math.abs(en.x - l.x1) < 0.75) this.hurt(en, l.dmg, l.pa, 'lob');
      this.fx.push({ k: 'puff', x: l.x1, y: l.lane + 0.55, t: 0, dur: 0.5, s: 0.7, col: l.col });
    }
    // Spucke der Speier
    for (const p of this.spits) {
      p.x -= 4 * dt;
      if (p.tg.dead) { p.dead = true; continue; }
      if (p.x <= p.tg.c + 0.6) { p.dead = true; p.tg.hp -= p.dmg * (p.tg.d.armor ? 1 - p.tg.d.armor : 1); p.tg.flash = 0.15; this.fx.push({ k: 'puff', x: p.tg.c + 0.6, y: p.lane + 0.45, t: 0, dur: 0.4, s: 0.4, col: '#8a4fd0' }); if (p.tg.hp <= 0) this.kill(p.tg, false); }
    }
    // Energie-Kugeln
    for (const o of this.orbs) {
      if (o.got) { o.gt += dt; if (o.gt > 0.45) o.dead = true; continue; }
      if (o.y < o.ty) o.y = Math.min(o.ty, o.y + dt * 1.2);
      o.age += dt; if (o.age > 8) this.collect(o);
    }
    for (const f of this.fx) f.t += dt;
    this.enemies = this.enemies.filter(x => !x.dead); this.proj = this.proj.filter(x => !x.dead); this.lobs = this.lobs.filter(x => !x.dead); this.spits = this.spits.filter(x => !x.dead);
    if (this.rot.length) this.rot = this.rot.filter(x => x.until > T);
    this.orbs = this.orbs.filter(x => !x.dead); this.fx = this.fx.filter(x => x.t < x.dur);
    // Ende
    if (!this.over && this.si >= this.spawns.length && !this.enemies.length) { this.endT = this.endT ?? T + 1.2; if (T >= this.endT) this.finish(true); }
    this.hudT -= dt; if (this.hudT <= 0) { this.hudT = 0.1; this.hud(); }
  }
  ahead(e, air, range = 99, area = false) { return this.enemies.filter(en => !en.dead && !en.under && !en.jump && en.lane === e.r && en.x > e.c + 0.3 && en.x < Math.min(9.3, e.c + 0.5 + range) && (air || !en.d.fly) && (area || !en.hidden)); }
  act(e, dt, T) {
    const d = e.d; e.flash = Math.max(0, e.flash - dt); if (e.confused > T) return;
    if (e.wilted > T && (d.role === 'sammler' || d.role === 'heiler')) return;
    e.t += dt * (e.boost ? 1.35 : 1) * (e.spored > T ? 0.5 : 1);
    switch (d.role) {
      case 'sammler':
        if (e.t >= d.period) { e.t = 0; this.orbs.push({ x: e.c + 0.78, y: e.r + 0.2, ty: e.r + 0.3, v: Math.round(d.amount * (1 + (e.m - 1) * 0.6) * (this.calm ? 0.5 : 1)), age: 0 }); }
        break;
      case 'schuetze': case 'durchschlag':
        if (e.t >= d.rate && this.ahead(e, d.air, 99, d.role === 'durchschlag').length) {
          e.t = 0; this.onSfx('shoot'); this.proj.push({ x: e.c + 0.7, lane: e.r, dmg: d.dmg * e.m, air: !!d.air, pa: !!d.pierceArmor, slow: d.slow || 0, pierce: d.role === 'durchschlag', hit: d.role === 'durchschlag' ? new Set() : null, col: FAMC[d.fam], big: d.role === 'durchschlag' || d.pierceArmor });
        }
        break;
      case 'kette':
        if (e.t >= d.rate) {
          const pts = [];
          for (let r = e.r - 1; r <= e.r + 1; r++) {
            if (r < 0 || r >= ROWS) continue;
            const t = this.enemies.filter(en => !en.dead && !en.under && !en.jump && en.lane === r && en.x > e.c + 0.3 && en.x < 9.3 && !en.d.fly).sort((a, b) => a.x - b.x)[0];
            if (t) { this.hurt(t, d.dmg * e.m, false, 'area'); pts.push([t.x, r + 0.5]); }
          }
          if (pts.length) { e.t = 0; this.fx.push({ k: 'zap', x: e.c + 0.5, y: e.r + 0.5, pts, t: 0, dur: 0.18 }); }
        }
        break;
      case 'nahkampf':
        if (e.t >= d.rate) {
          const hit = this.enemies.filter(en => !en.dead && !en.hidden && !en.jump && en.lane === e.r && !en.d.fly && en.x > e.c + 0.2 && en.x < e.c + 0.5 + d.reach);
          if (hit.length) { e.t = 0; for (const en of hit) this.hurt(en, d.dmg * e.m, d.pierceArmor); this.fx.push({ k: 'slash', x: e.c + 1, y: e.r + 0.5, t: 0, dur: 0.2, col: FAMC[d.fam] });
            // Dornkriecher: wer zuschlägt, sticht sich
            const th = hit.reduce((s, en) => s + (en.d.thorns ? en.d.thorns * en.hm : 0), 0);
            if (th) { e.hp -= th; e.flash = 0.15; this.fx.push({ k: 'text', x: e.c + 0.5, y: e.r + 0.15, t: 0, dur: 0.6, s: '−' + Math.round(th), col: '#e0a070', small: true }); if (e.hp <= 0) this.kill(e, false); } }
        }
        break;
      case 'stopp':
        if (e.t >= d.rate) {
          const hit = this.ahead(e, true, d.range);
          if (hit.length) { e.t = 0; for (const en of hit) { en.stun = T + d.stun; this.hurt(en, d.dmg * e.m, false); } this.fx.push({ k: 'wave', x: e.c + 0.5, y: e.r + 0.5, len: d.range, t: 0, dur: 0.5, col: C.ink }); }
        }
        break;
      case 'stoss':
        if (e.t >= d.rate) {
          const t = this.ahead(e, true, d.range).sort((a, b) => a.x - b.x)[0];
          if (t) { e.t = 0; t.x = Math.min(START_X, t.x + d.push); this.hurt(t, d.dmg * e.m, false); this.fx.push({ k: 'gust', x: e.c + 0.7, y: e.r + 0.5, x2: t.x, t: 0, dur: 0.35 }); }
        }
        break;
      case 'moerser':
        if (e.t >= d.rate) {
          const t = this.ahead(e, false, 99, true).sort((a, b) => a.x - b.x)[0];
          if (t) { e.t = 0; this.onSfx('shoot'); const dur = 0.9, x1 = Math.max(e.c + 0.8, t.x - (t.moving && !(t.stun > T) ? t.sp * (t.slow > T ? 0.5 : 1) * dur : 0)); this.lobs.push({ x0: e.c + 0.6, x1, lane: e.r, t: 0, dur, dmg: d.dmg * e.m, pa: !!d.pierceArmor, col: FAMC[d.fam] }); }
        }
        break;
      case 'falle':
        if (e.t >= d.arm && !e.armed) { e.armed = true; this.fx.push({ k: 'ring', x: e.c + 0.5, y: e.r + 0.5, t: 0, dur: 0.5, col: '#f0b400' }); }
        if (e.armed && this.enemies.some(en => !en.dead && !en.under && !en.jump && !en.d.fly && en.lane === e.r && en.x - (e.c + 0.5) < 0.75 && en.x - (e.c + 0.5) > -0.4)) {
          for (const en of this.enemies) if (!en.dead && !en.under && !en.d.fly && en.lane === e.r && Math.abs(en.x - (e.c + 0.5)) < 1.0) this.hurt(en, d.dmg * e.m, true, 'lob');
          this.fx.push({ k: 'puff', x: e.c + 0.5, y: e.r + 0.5, t: 0, dur: 0.8, s: 1.4, col: '#f0b400' }); this.shake = Math.max(this.shake, 0.2); this.onSfx('pop'); this.kill(e, true);
        }
        break;
      case 'heiler':
        if (e.t >= d.rate) {
          e.t = 0; let any = false;
          for (const o of this.echos) if (Math.abs(o.r - e.r) <= 1 && Math.abs(o.c - e.c) <= 1 && o.hp < o.max) { o.hp = Math.min(o.max, o.hp + d.heal * e.m); any = true; this.fx.push({ k: 'text', x: o.c + 0.5, y: o.r + 0.2, t: 0, dur: 0.7, s: '+', col: C.heal }); }
          if (any) this.fx.push({ k: 'ring', x: e.c + 0.5, y: e.r + 0.5, t: 0, dur: 0.6, col: C.heal, big: 1.5 });
        }
        break;
    }
  }
  blocker(en) {
    let best = null;
    for (const e of this.echos) {
      if (e.r !== en.lane || e.dead) continue;
      if (en.d.fly && !e.d.blocksAir) continue;
      const cx = e.c + 0.5; const gap = en.x - cx;
      if (gap > 0 && gap < 0.72 && (!best || e.c > best.c)) best = e;
    }
    return best;
  }
  spawn(type, lane, x) {
    const d = R.ENEMIES[type], hm = (this.hard ? 1.6 : 1) * (1 + 0.04 * ((this.level.id || 1) - 1));
    const en = { type, d, hm, sp: d.speed * (this.hard ? 1.15 : 1), lane, x, hp: d.hp * hm, max: d.hp * hm, shield: (d.shield || 0) * hm, shieldMax: (d.shield || 0) * hm, slow: 0, stun: 0, flash: 0, ph: Math.random() * 6 };
    this.enemies.push(en); return en;
  }
  // kind: 'area' (Kettenblitz, Durchschlag) trifft auch unsichtbare Phantome, 'lob' (Werfer, Falle, Wissensblitz) zusätzlich am Schild vorbei
  hurt(en, amount, pierceArmor, kind) {
    if (en.dead || en.under) return;
    if (en.hidden && !kind) return;
    let dm = amount * (en.d.armor && !pierceArmor ? 1 - en.d.armor : 1);
    if (en.shield > 0 && kind !== 'lob') { const a = Math.min(en.shield, dm); en.shield -= a; dm -= a; en.flash = 0.08;
      if (en.shield <= 0) { this.onSfx('pop'); this.fx.push({ k: 'text', x: en.x, y: en.lane + 0.1, t: 0, dur: 0.8, s: 'Schild weg', col: '#9fd8ff', small: true }); }
      if (dm <= 0) return; }
    en.hp -= dm; en.flash = 0.12;
    if (dm >= 8 && this.fx.length < 140) this.fx.push({ k: 'text', x: en.x + (Math.random() - 0.5) * 0.3, y: en.lane + 0.15, t: 0, dur: 0.55, s: String(Math.round(dm)), col: en.d.armor && !pierceArmor ? '#c9d4d8' : '#ffffff', small: true });
    if (en.hp <= 0) { en.dead = true; this.onSfx('pop'); this.fx.push({ k: 'puff', x: en.x, y: en.lane + 0.5, t: 0, dur: 0.8, s: en.d.size });
      if (en.d.rot) { const c = Math.max(0, Math.min(COLS - 1, Math.floor(en.x))); this.rot = this.rot.filter(x => x.r !== en.lane || x.c !== c); this.rot.push({ r: en.lane, c, until: this.t + en.d.rot }); }
      if (en.d.split) { const x = Math.min(START_X, en.x); this.spawn(en.d.split, en.lane, x - 0.15).ph += 1; this.spawn(en.d.split, en.lane, Math.min(START_X, x + 0.3)); } }
  }
  blast() {
    for (const en of [...this.enemies]) this.hurt(en, 150, true, 'lob');
    this.energy += 50; this.blitzT = 0; this.fx.push({ k: 'flash', t: 0, dur: 0.7 }); this.onSfx('blitz'); this.hud();
  }
  kill(e, quiet) {
    e.dead = true; this.grid[e.r][e.c] = null; this.echos = this.echos.filter(x => x !== e);
    if (!quiet) this.fx.push({ k: 'puff', x: e.c + 0.5, y: e.r + 0.5, t: 0, dur: 0.7, s: 0.8, col: FAMC[e.d.fam] });
  }
  finish(win) {
    if (this.over) return; this.over = true; this.hud();
    const stars = win ? (this.anchor >= 5 ? 3 : this.anchor >= 3 ? 2 : 1) : 0;
    setTimeout(() => this.onEnd({ win, stars, anchor: this.anchor }), 700);
  }
  hud() {
    const bossAlive = this.enemies.some(e => e.d.boss);
    const cards = {}; for (const id of this.team) { const d = R.ECHOS[id]; cards[id] = { cool: d.cd ? this.cool[id] / d.cd : 0, afford: this.energy >= d.cost }; }
    this.onHud({ energy: this.energy, hidden: bossAlive, anchor: this.anchor, max: ANCHOR_MAX, progress: Math.min(1, this.t / (this.lastT + 6)), cards, sel: this.sel, remove: this.remove, blitz: Math.min(1, this.blitzT / 40) });
  }
  // ---------- Zeichnen ----------
  // Region 2 · Tintenarchiv: Pergamentbahnen, Bücherregal am Anker, Tintenflecken, Nebel des Schwunds (einmal vorberechnet)
  archive(now) {
    const c = this.ctx, cs = this.cs, ox = this.ox, oy = this.oy, W = this.W, H = this.H, key = W + 'x' + H + 'x' + cs;
    if (this.archKey !== key) {
      this.archKey = key; const cv = this.archCv || (this.archCv = document.createElement('canvas')), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2b2a4a'); bg.addColorStop(1, '#1d1c33'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      // Regalreihen im Hintergrund
      g.globalAlpha = 0.35; for (let y = oy - cs * 0.4; y < H; y += cs * 0.55) { g.fillStyle = '#3c3358'; g.fillRect(0, y, W, cs * 0.05);
        for (let x = 0; x < W; ) { const w = cs * (0.05 + rnd() * 0.07), h = cs * (0.3 + rnd() * 0.18); g.fillStyle = ['#5b4a7a', '#4a5a86', '#6b4f5e', '#3f6470'][Math.floor(rnd() * 4)]; g.fillRect(x, y - h, w - 1, h); x += w; } }
      g.globalAlpha = 1;
      // Pergamentbahnen
      for (let r = 0; r < ROWS; r++) { const y = oy + r * cs, lg = g.createLinearGradient(ox, y, ox, y + cs); lg.addColorStop(0, r % 2 ? '#eadcbc' : '#f1e5c9'); lg.addColorStop(1, r % 2 ? '#dfcfab' : '#e8d9b8');
        g.fillStyle = lg; g.fillRect(ox, y, COLS * cs, cs);
        for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(120,90,50,' + (0.03 + rnd() * 0.05) + ')'; g.fillRect(ox + rnd() * COLS * cs, y + rnd() * cs, cs * (0.2 + rnd() * 0.6), 1); } }
      // Tintenflecken
      for (let i = 0; i < 14; i++) { const x = ox + rnd() * COLS * cs, y = oy + rnd() * ROWS * cs, s = cs * (0.06 + rnd() * 0.16); g.fillStyle = 'rgba(40,36,90,' + (0.1 + rnd() * 0.14) + ')';
        g.beginPath(); for (let a = 0; a < 7; a += 0.5) { const rr = s * (0.7 + rnd() * 0.5); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
        for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + (rnd() - 0.5) * s * 3.2, y + (rnd() - 0.5) * s * 3.2, s * 0.15 * rnd() + 1, 0, 7); g.fill(); } }
      // Raster
      g.strokeStyle = 'rgba(90,64,34,0.22)'; g.lineWidth = 1;
      for (let i = 0; i <= COLS; i++) { g.beginPath(); g.moveTo(ox + i * cs, oy); g.lineTo(ox + i * cs, oy + ROWS * cs); g.stroke(); }
      for (let i = 0; i <= ROWS; i++) { g.beginPath(); g.moveTo(ox, oy + i * cs); g.lineTo(ox + COLS * cs, oy + i * cs); g.stroke(); }
      g.strokeStyle = 'rgba(70,40,20,0.55)'; g.lineWidth = 3; g.strokeRect(ox, oy, COLS * cs, ROWS * cs);
      // Bücherregal als Anker
      const ax = ox - cs * 0.9, aw = cs * 0.75; g.fillStyle = '#4a2f22'; this.roundOn(g, ax - 4, oy - 8, aw + 8, ROWS * cs + 16, 12); g.fill();
      for (let r = 0; r < ROWS; r++) { const y = oy + r * cs; g.fillStyle = '#2e1c14'; g.fillRect(ax, y + cs - 8, aw, 8);
        for (let x = ax + 3; x < ax + aw - 4; ) { const w = Math.min(ax + aw - 3 - x, cs * (0.06 + rnd() * 0.06)), h = cs * (0.55 + rnd() * 0.3); g.fillStyle = ['#7d4d8f', '#3f7aa0', '#a2553f', '#4f8a5e', '#c49a3c'][Math.floor(rnd() * 5)]; g.fillRect(x, y + cs - 8 - h, w - 1, h); x += w; } }
      // Nebel des Schwunds rechts
      const fx0 = ox + (COLS - 1.2) * cs, fg = g.createLinearGradient(fx0, 0, W, 0); fg.addColorStop(0, 'rgba(60,30,100,0)'); fg.addColorStop(1, 'rgba(60,30,100,0.75)'); g.fillStyle = fg; g.fillRect(fx0, 0, W - fx0, H);
    }
    c.drawImage(this.archCv, 0, 0, W, H);
    // Schwebende Buchseiten
    for (let i = 0; i < 5; i++) { const p = (now * 0.03 + i * 0.21) % 1, x = ox + (i * 1.9 + 0.5) % COLS * cs + Math.sin(now * 0.7 + i) * cs * 0.2, y = oy + ROWS * cs * (1 - p);
      c.save(); c.globalAlpha = 0.22 * Math.sin(p * Math.PI); c.translate(x, y); c.rotate(Math.sin(now * 0.9 + i * 2) * 0.5); c.fillStyle = '#fffaf0'; c.fillRect(-cs * 0.12, -cs * 0.08, cs * 0.24, cs * 0.16);
      c.fillStyle = 'rgba(60,50,90,0.8)'; for (let l = 0; l < 3; l++) c.fillRect(-cs * 0.09, -cs * 0.05 + l * cs * 0.04, cs * 0.18, 1.5); c.restore(); }
  }
  // Region 3 · Windhafen: Holzstege über Wasser, Hafenmauer mit Laternen als Anker
  harbor(now) {
    const c = this.ctx, cs = this.cs, ox = this.ox, oy = this.oy, W = this.W, H = this.H, key = 'h' + W + 'x' + H + 'x' + cs;
    if (this.archKey !== key) {
      this.archKey = key; const cv = this.archCv || (this.archCv = document.createElement('canvas')), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#3d8ea3'); sea.addColorStop(1, '#22627a'); g.fillStyle = sea; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = rnd() * W, y = rnd() * H, w = cs * (0.15 + rnd() * 0.3); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w, y); g.stroke(); }
      // Stege
      for (let r = 0; r < ROWS; r++) { const y = oy + r * cs + 3, h = cs - 6;
        g.fillStyle = r % 2 ? '#c4945e' : '#cfa06a'; g.fillRect(ox, y, COLS * cs, h);
        for (let x = ox; x < ox + COLS * cs; x += cs * 0.24) { g.fillStyle = 'rgba(90,55,25,' + (0.08 + rnd() * 0.1) + ')'; g.fillRect(x, y, cs * 0.24, h); g.fillStyle = 'rgba(70,40,15,0.35)'; g.fillRect(x, y, 1.5, h);
          if (rnd() < 0.35) { g.fillStyle = 'rgba(60,35,15,0.5)'; g.beginPath(); g.arc(x + cs * 0.12, y + 6, 1.6, 0, 7); g.arc(x + cs * 0.12, y + h - 6, 1.6, 0, 7); g.fill(); } }
        g.fillStyle = 'rgba(50,30,10,0.25)'; g.fillRect(ox, y + h - 4, COLS * cs, 4); }
      // Raster
      g.strokeStyle = 'rgba(70,40,15,0.25)'; g.lineWidth = 1;
      for (let i = 1; i < COLS; i++) { g.beginPath(); g.moveTo(ox + i * cs, oy); g.lineTo(ox + i * cs, oy + ROWS * cs); g.stroke(); }
      // Poller oben und unten
      for (let i = 0; i <= COLS; i += 2) for (const y of [oy - cs * 0.12, oy + ROWS * cs + cs * 0.02]) { g.fillStyle = '#3e4a50'; this.roundOn(g, ox + i * cs - 7, y, 14, cs * 0.12, 5); g.fill(); }
      // Hafenmauer mit Laternen
      const ax = ox - cs * 0.9, aw = cs * 0.75; g.fillStyle = '#6f7f86'; this.roundOn(g, ax - 6, oy - 10, aw + 12, ROWS * cs + 20, 10); g.fill();
      for (let r = 0; r < ROWS * 3; r++) for (let k = 0; k < 2; k++) { g.strokeStyle = 'rgba(40,50,55,0.35)'; g.strokeRect(ax - 6 + k * (aw + 12) / 2 + (r % 2) * 10, oy - 10 + r * cs / 3, (aw + 12) / 2, cs / 3); }
      for (let r = 0; r < ROWS; r++) { const y = oy + (r + 0.5) * cs; const lg = g.createRadialGradient(ax + aw / 2, y, 2, ax + aw / 2, y, cs * 0.45); lg.addColorStop(0, 'rgba(255,214,120,0.55)'); lg.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = lg; g.fillRect(ax - cs * 0.3, y - cs * 0.5, aw + cs * 0.6, cs); }
      const fx0 = ox + (COLS - 1.2) * cs, fg = g.createLinearGradient(fx0, 0, W, 0); fg.addColorStop(0, 'rgba(60,30,100,0)'); fg.addColorStop(1, 'rgba(60,30,100,0.7)'); g.fillStyle = fg; g.fillRect(fx0, 0, W - fx0, H);
    }
    c.drawImage(this.archCv, 0, 0, W, H);
    // Glitzern auf dem Wasser (oben und unten)
    for (let i = 0; i < 8; i++) { const p = (now * 0.15 + i * 0.13) % 1, x = (i * 0.137 % 1) * W, y = i % 2 ? oy * 0.4 : oy + ROWS * cs + (H - oy - ROWS * cs) * 0.5;
      c.fillStyle = 'rgba(255,255,255,' + (0.5 * Math.sin(p * Math.PI)) + ')'; c.fillRect(x + p * cs, y, cs * 0.12, 2); }
  }
  // Region 4 · Wurzelwald: Moosbahnen zwischen Wurzeln, alter Baum als Anker, rechts verdorrt (Ersatz, bis kampf-wurzel.webp da ist)
  forest(now) {
    const c = this.ctx, cs = this.cs, ox = this.ox, oy = this.oy, W = this.W, H = this.H, key = 'f' + W + 'x' + H + 'x' + cs;
    if (this.archKey !== key) {
      this.archKey = key; const cv = this.archCv || (this.archCv = document.createElement('canvas')), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1f3a2b'); bg.addColorStop(1, '#142a1f'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      // Stämme im Hintergrund
      for (let i = 0; i < 14; i++) { const x = rnd() * W, w = cs * (0.15 + rnd() * 0.3); g.fillStyle = 'rgba(40,62,45,' + (0.5 + rnd() * 0.4) + ')'; g.fillRect(x, 0, w, H); }
      // Moosbahnen
      for (let r = 0; r < ROWS; r++) { const y = oy + r * cs, lg = g.createLinearGradient(ox, y, ox, y + cs); lg.addColorStop(0, r % 2 ? '#7fae5e' : '#88b866'); lg.addColorStop(1, r % 2 ? '#6c9a4f' : '#76a557');
        g.fillStyle = lg; g.fillRect(ox, y, COLS * cs, cs);
        for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '40,80,30' : '170,210,120') + ',' + (0.08 + rnd() * 0.12) + ')'; g.beginPath(); g.arc(ox + rnd() * COLS * cs, y + rnd() * cs, cs * (0.02 + rnd() * 0.05), 0, 7); g.fill(); } }
      // Wurzeln zwischen den Bahnen
      for (let r = 0; r <= ROWS; r++) { const y = oy + r * cs; g.strokeStyle = '#5a3f28'; g.lineWidth = Math.max(3, cs * 0.07); g.lineCap = 'round';
        g.beginPath(); g.moveTo(ox - cs * 0.1, y); for (let x = ox; x <= ox + COLS * cs + cs * 0.1; x += cs * 0.5) g.lineTo(x, y + (rnd() - 0.5) * cs * 0.08); g.stroke();
        g.strokeStyle = 'rgba(140,100,60,0.55)'; g.lineWidth = Math.max(1, cs * 0.02); g.stroke(); }
      // Pilze und Farn am Rand
      for (let i = 0; i < 12; i++) { const x = ox + rnd() * COLS * cs, y = (rnd() < 0.5 ? oy - cs * 0.12 : oy + ROWS * cs + cs * 0.12), s = cs * (0.06 + rnd() * 0.05);
        g.fillStyle = '#e9e0c8'; g.fillRect(x - s * 0.2, y - s * 0.2, s * 0.4, s * 0.8); g.fillStyle = ['#c0533a', '#d9a441', '#b0784a'][Math.floor(rnd() * 3)]; g.beginPath(); g.ellipse(x, y - s * 0.2, s, s * 0.6, 0, Math.PI, 0); g.fill(); }
      // Raster
      g.strokeStyle = 'rgba(30,60,25,0.22)'; g.lineWidth = 1;
      for (let i = 1; i < COLS; i++) { g.beginPath(); g.moveTo(ox + i * cs, oy); g.lineTo(ox + i * cs, oy + ROWS * cs); g.stroke(); }
      // Alter Baum als Anker
      const ax = ox - cs * 0.9, aw = cs * 0.75; const tg = g.createLinearGradient(ax, 0, ax + aw, 0); tg.addColorStop(0, '#4a3322'); tg.addColorStop(0.5, '#6b4a30'); tg.addColorStop(1, '#3f2b1c');
      g.fillStyle = tg; this.roundOn(g, ax - 6, oy - 14, aw + 12, ROWS * cs + 28, 16); g.fill();
      g.strokeStyle = 'rgba(30,18,10,0.45)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = ax + aw * (0.1 + rnd() * 0.8); g.beginPath(); g.moveTo(x, oy - 10); g.bezierCurveTo(x + 6, oy + ROWS * cs * 0.3, x - 6, oy + ROWS * cs * 0.7, x, oy + ROWS * cs + 10); g.stroke(); }
      // Verdorrter Wald rechts
      const fx0 = ox + (COLS - 2) * cs, fg = g.createLinearGradient(fx0, 0, W, 0); fg.addColorStop(0, 'rgba(90,80,100,0)'); fg.addColorStop(0.5, 'rgba(90,80,100,0.45)'); fg.addColorStop(1, 'rgba(60,30,100,0.8)'); g.fillStyle = fg; g.fillRect(fx0, 0, W - fx0, H);
    }
    c.drawImage(this.archCv, 0, 0, W, H);
    // Fallendes Laub
    for (let i = 0; i < 7; i++) { const p = (now * 0.05 + i * 0.17) % 1, x = ox + ((i * 1.37) % COLS) * cs + Math.sin(now * 0.8 + i) * cs * 0.3, y = oy - cs * 0.3 + (ROWS * cs + cs * 0.6) * p;
      c.save(); c.globalAlpha = 0.45 * Math.sin(p * Math.PI); c.translate(x, y); c.rotate(now * 1.3 + i); c.fillStyle = i % 3 ? '#a8c060' : '#b08a4a'; c.beginPath(); c.ellipse(0, 0, cs * 0.07, cs * 0.035, 0, 0, 7); c.fill(); c.restore(); }
  }
  roundOn(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  // Gegner im Schwund-Look: dunkel-violett eingefärbt, mit Nebelrand (einmal pro Bild vorberechnet)
  foe(d, cx, cy, size, flip, alpha, boss) {
    this.foeCache = this.foeCache || {};
    // eigener Bogen gegner2.webp (Feld g2) für die neueren Gegner, sonst umgefärbtes Feld gs aus gegner.webp
    const g2 = this.img.gegner2, own = d.g2 != null && g2 && g2.complete && g2.naturalWidth;
    const gi = own ? g2 : this.img.gegner, gs = own ? d.g2 : d.gs, css = own ? '' : d.css || '';
    if (gi && gi.complete && gi.naturalWidth && gs != null) {
      // gemalter Gegnerbogen: schon im Schwund-Look, nur ein weicher violetter Schein dazu
      const key = (own ? 'h' : 'g') + gs + css;
      let gv = this.foeCache[key];
      if (!gv) {
        // neue Gegner nutzen ein vorhandenes Bild in anderer Färbung (d.css, sonst d.tint als Farbschicht)
        const Z = gi.naturalWidth / 4, P = Math.round(Z * 0.2); gv = document.createElement('canvas'); gv.width = gv.height = Z + 2 * P;
        const t = document.createElement('canvas'); t.width = t.height = Z; const tc = t.getContext('2d');
        const useF = css && typeof tc.filter === 'string'; if (useF) tc.filter = css;
        tc.drawImage(gi, (gs % 4) * Z, Math.floor(gs / 4) * Z, Z, Z, 0, 0, Z, Z);
        if (css && !useF && d.tint) { tc.filter = 'none'; tc.globalCompositeOperation = 'source-atop'; tc.globalAlpha = 0.45; tc.fillStyle = d.tint; tc.fillRect(0, 0, Z, Z); }
        const gc = gv.getContext('2d'); gc.shadowColor = d.glow || 'rgba(190,90,255,0.75)'; gc.shadowBlur = Z * 0.08;
        gc.drawImage(t, P, P); gv.cell = Z; this.foeCache[key] = gv;
      }
      const k = gv.width / gv.cell, ctx = this.ctx; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy);
      ctx.drawImage(gv, -size * k / 2, -size * k / 2, size * k, size * k); ctx.restore(); return;
    }
    const img = this.img.schwund; if (!img || !img.complete || !img.naturalWidth) return;
    const idx = d.sprite;
    let cv = this.foeCache[idx];
    if (!cv) {
      const S = SPRITE, P = 40; cv = document.createElement('canvas'); cv.width = cv.height = S + 2 * P;
      const t = document.createElement('canvas'); t.width = t.height = S; const tc = t.getContext('2d');
      tc.drawImage(img, (idx % 6) * S, Math.floor(idx / 6) * S, S, S, 0, 0, S, S);
      tc.globalCompositeOperation = 'source-atop'; const g = tc.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(92,52,150,0.62)'); g.addColorStop(1, 'rgba(34,18,58,0.72)'); tc.fillStyle = g; tc.fillRect(0, 0, S, S);
      const cc = cv.getContext('2d'); cc.shadowColor = 'rgba(190,90,255,0.95)'; cc.shadowBlur = 22; cc.drawImage(t, P, P); cc.shadowBlur = 8; cc.shadowColor = 'rgba(255,90,160,0.6)'; cc.drawImage(t, P, P);
      this.foeCache[idx] = cv;
    }
    const k = cv.width / SPRITE, ctx = this.ctx; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(cv, -size * k / 2, -size * k / 2, size * k, size * k); ctx.restore();
  }
  // Bogen für ein Echo: neue Wesen wesen1–3, alte Echos echos / echos2 / echos3 (Form II/III, falls geladen)
  sheetOf(d, evo) {
    if (d.sheet) return 'w' + (evo + 1);
    const k = evo ? 'echo' + (evo + 1) : 'echo', i = this.img[k];
    return i && i.complete && i.naturalWidth ? k : 'echo';
  }
  sprite(sheet, idx, cx, cy, size, flip, alpha) {
    const img = this.img[sheet]; if (!img || !img.complete || !img.naturalWidth) return;
    const w = sheet[0] === 'w', cols = w ? 8 : 6, sz = w ? 160 : img.naturalWidth / 6;
    const sx = (idx % cols) * sz, sy = Math.floor(idx / cols) * sz, ctx = this.ctx;
    ctx.save(); if (alpha != null) ctx.globalAlpha = alpha;
    ctx.translate(cx, cy); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, sx, sy, sz, sz, -size / 2, -size / 2, size, size); ctx.restore();
  }
  bar(x, y, w, frac, col) { const c = this.ctx; c.fillStyle = C.hpBack; c.fillRect(x - w / 2, y, w, 5); c.fillStyle = col; c.fillRect(x - w / 2, y, w * Math.max(0, frac), 5); }
  draw(now) {
    const c = this.ctx, cs = this.cs, ox = this.ox, oy = this.oy, W = this.W, H = this.H; if (!cs) return;
    c.save(); if (this.shake > 0) c.translate((Math.random() - 0.5) * 14 * this.shake, (Math.random() - 0.5) * 14 * this.shake);
    const bgImg = this.img['bg' + (this.level.region || 1)], painted = bgImg && bgImg.complete && bgImg.naturalWidth;
    const ax = ox - cs * 0.9, aw = cs * 0.75, ah = ROWS * cs, arch = !painted && this.level.region >= 2;
    if (arch) { if (this.level.region === 4) this.forest(now); else if (this.level.region === 3) this.harbor(now); else this.archive(now); }
    else if (painted) {
      // Gemalter Hintergrund: Raster im Bild beginnt bei (234, 34), Feldabstand 244 px
      const k = cs / 244;
      c.fillStyle = '#3f6b75'; c.fillRect(-20, -20, W + 40, H + 40);
      c.drawImage(bgImg, ox - 234 * k, oy - 34 * k, 2560 * k, 1280 * k);
      for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) {
        this.round(ox + i * cs + 4 * k, oy + r * cs + 4 * k, 236 * k, 236 * k, 16 * k);
        c.fillStyle = (r + i) % 2 ? 'rgba(19,52,61,0.11)' : 'rgba(19,52,61,0.04)'; c.fill();
        c.strokeStyle = this.level.region >= 2 ? 'rgba(110,72,36,0.3)' : 'rgba(244,255,255,0.42)'; c.lineWidth = Math.max(1, 2.5 * k); c.stroke();
      }
    } else {
      c.fillStyle = C.bg; c.fillRect(-20, -20, W + 40, H + 40);
      for (let r = 0; r < ROWS; r++) { c.fillStyle = r % 2 ? C.laneB : C.laneA; c.fillRect(ox, oy + r * cs, COLS * cs, cs); }
      c.strokeStyle = C.grid; c.lineWidth = 1;
      for (let i = 0; i <= COLS; i++) { c.beginPath(); c.moveTo(ox + i * cs, oy); c.lineTo(ox + i * cs, oy + ROWS * cs); c.stroke(); }
      for (let i = 0; i <= ROWS; i++) { c.beginPath(); c.moveTo(ox, oy + i * cs); c.lineTo(ox + COLS * cs, oy + i * cs); c.stroke(); }
      c.fillStyle = C.rockDark; this.round(ax, oy - 6, aw, ah + 12, 14); c.fill();
      c.fillStyle = C.rock; this.round(ax, oy - 6, aw * 0.62, ah + 12, 14); c.fill();
      c.fillStyle = C.rockLight; c.fillRect(ax + 6, oy + 4, 3, ah - 8);
    }
    const glow = this.anchor / ANCHOR_MAX, hitFx = this.fx.find(f => f.k === 'hit');
    for (let i = 0; i < ANCHOR_MAX; i++) {
      const y = oy + (i + 0.5) * cs, on = i < this.anchor;
      if (painted || arch) { c.beginPath(); c.arc(ax + aw / 2, y, cs * 0.17, 0, 7); c.fillStyle = 'rgba(11,34,39,0.55)'; c.fill(); }
      c.beginPath(); c.arc(ax + aw / 2, y, cs * 0.13, 0, 7);
      c.fillStyle = on ? C.core : '#b9c8cb'; c.fill();
      if (on) { c.beginPath(); c.arc(ax + aw / 2, y, cs * (0.2 + 0.03 * Math.sin(now * 2 + i)), 0, 7); c.strokeStyle = 'rgba(34,184,166,' + (0.3 + 0.25 * glow) + ')'; c.lineWidth = 2; c.stroke(); }
    }
    if (hitFx) { c.fillStyle = 'rgba(255,90,60,' + (0.25 * (1 - hitFx.t / hitFx.dur)) + ')'; c.fillRect(0, 0, W, H); }
    // Nebel rechts
    if (!painted && !arch) { const fx0 = ox + (COLS - 0.6) * cs; const g = c.createLinearGradient(fx0, 0, W, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.75)'); c.fillStyle = g; c.fillRect(fx0, 0, W - fx0, H); }
    // Moderflecken
    for (const m of this.rot) { const x = ox + (m.c + 0.5) * cs, y = oy + (m.r + 0.55) * cs, a = Math.min(1, (m.until - this.t) / 1.5);
      c.save(); c.globalAlpha = 0.75 * a; c.fillStyle = '#4a3550'; c.beginPath(); for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2, rr = cs * (0.32 + 0.06 * Math.sin(i * 2.7 + m.c)); c.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * 0.6); } c.closePath(); c.fill();
      c.fillStyle = '#8a6a9a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.9 + m.r) * cs * 0.17, y + Math.sin(i * 1.9) * cs * 0.09, cs * 0.035, 0, 7); c.fill(); } c.restore(); }
    // Platzierhilfe
    if ((this.sel || this.remove) && this.hover) {
      const r = this.hover.r, cc = this.hover.c; const free = !this.grid[r][cc];
      const ok = this.remove ? !free : (free && !this.rotAt(r, cc) && this.canPlace(this.sel));
      c.fillStyle = ok ? 'rgba(255,255,255,0.6)' : 'rgba(226,81,61,0.16)'; c.fillRect(ox + cc * cs + 2, oy + r * cs + 2, cs - 4, cs - 4);
      if (ok && this.sel) { const d = R.ECHOS[this.sel]; this.sprite(this.sheetOf(d, this.echoState[this.sel]?.evo | 0), d.sprite, ox + (cc + 0.5) * cs, oy + (r + 0.5) * cs, cs * 0.86, d.face === 'L', 0.45); }
    }
    // Tutorial-Zeiger
    if (this.guide === 'col') { const a = 0.5 + 0.4 * Math.sin(now * 5); c.save(); c.strokeStyle = 'rgba(255,214,80,' + a + ')'; c.fillStyle = 'rgba(255,240,180,' + a * 0.25 + ')'; c.lineWidth = 4; c.setLineDash([10, 7]); this.round(ox + 4, oy + 4, cs - 8, ROWS * cs - 8, 12); c.fill(); c.stroke(); c.restore(); }
    // Echos
    for (const e of [...this.echos].sort((a, b) => a.r - b.r)) {
      const x = ox + (e.c + 0.5) * cs, y = oy + (e.r + 0.5) * cs, bob = Math.sin(now * 2.2 + e.r + e.c) * cs * 0.02;
      c.fillStyle = 'rgba(23,60,70,0.14)'; c.beginPath(); c.ellipse(x, y + cs * 0.36, cs * 0.32, cs * 0.08, 0, 0, 7); c.fill();
      if (e.evo) {
        const fc = FAMC[e.d.fam], gr = c.createRadialGradient(x, y, cs * 0.1, x, y, cs * 0.55);
        gr.addColorStop(0, fc + '00'); gr.addColorStop(0.6, fc + (e.evo > 1 ? '66' : '44')); gr.addColorStop(1, fc + '00');
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, cs * 0.55, 0, 7); c.fill();
        if (e.evo > 1) { c.strokeStyle = '#f0b400'; c.lineWidth = 2; c.globalAlpha = 0.7; for (let i = 0; i < 8; i++) { const a = now * 0.8 + i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * cs * 0.36, y + Math.sin(a) * cs * 0.36); c.lineTo(x + Math.cos(a) * cs * 0.5, y + Math.sin(a) * cs * 0.5); c.stroke(); } c.globalAlpha = 1; }
      }
      const pop = Math.min(1, (this.t - e.born) / 0.25), trap = e.d.role === 'falle', wilt = e.wilted > this.t;
      if (e.boost) { c.strokeStyle = 'rgba(240,180,0,' + (0.45 + 0.25 * Math.sin(now * 4 + e.c)) + ')'; c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.ellipse(x, y + cs * 0.36, cs * 0.38, cs * 0.11, 0, 0, 7); c.stroke(); c.setLineDash([]); }
      if (e.d.role === 'takt') { c.strokeStyle = 'rgba(240,180,0,0.35)'; c.lineWidth = 2; this.round(ox + (e.c - 1) * cs + 6, oy + (e.r - 1) * cs + 6, cs * 3 - 12, cs * 3 - 12, 14); c.stroke(); }
      this.sprite(this.sheetOf(e.d, e.evo), e.d.sprite, x, y + bob + (trap ? cs * 0.12 : 0), cs * (0.86 + 0.08 * e.evo) * (0.6 + 0.4 * pop) * (trap ? 0.7 : 1), e.d.face === 'L', trap && !e.armed ? 0.45 : wilt ? 0.45 : e.flash > 0 ? 0.6 : 1);
      if (wilt) { c.fillStyle = 'rgba(150,120,70,0.9)'; for (let i = 0; i < 3; i++) { const p = (now * 0.4 + i / 3) % 1; c.beginPath(); c.ellipse(x - cs * 0.2 + i * cs * 0.2, y - cs * 0.1 + p * cs * 0.45, cs * 0.05, cs * 0.025, p * 3, 0, 7); c.fill(); } }
      if (e.spored > this.t) { c.fillStyle = 'rgba(160,210,100,0.85)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.sin(now * 2 + i * 1.3) * cs * 0.3, y - cs * 0.35 + ((now * 0.5 + i / 5) % 1) * cs * 0.5, 2.5, 0, 7); c.fill(); } }
      if (trap && !e.armed) { c.strokeStyle = '#f0b400'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - cs * 0.3, cs * 0.1, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, e.t / e.d.arm)); c.stroke(); }
      if (trap && e.armed) { c.fillStyle = 'rgba(240,180,0,' + (0.5 + 0.5 * Math.sin(now * 6)) + ')'; c.beginPath(); c.arc(x, y - cs * 0.25, cs * 0.05, 0, 7); c.fill(); }
      if (this.remove && this.hover && this.hover.r === e.r && this.hover.c === e.c) { c.strokeStyle = '#ff5a3c'; c.lineWidth = 3; c.strokeRect(ox + e.c * cs + 4, oy + e.r * cs + 4, cs - 8, cs - 8); }
      if (e.hp < e.max) this.bar(x, y - cs * 0.46, cs * 0.6, e.hp / e.max, C.heal);
      if (e.confused > this.t) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(x, y, cs * 0.4, 0, 7); c.fill(); c.fillStyle = '#56707a'; c.font = `700 ${Math.round(cs * 0.3)}px system-ui, sans-serif`; c.textAlign = 'center'; c.fillText('?', x + cs * 0.28, y - cs * 0.2); }
    }
    // Gegner
    for (const en of [...this.enemies].sort((a, b) => a.lane - b.lane || b.x - a.x)) {
      const fly = en.d.fly, size = cs * en.d.size;
      const step = en.moving && !fly && !en.under ? -Math.abs(Math.sin(now * 7 + en.ph)) * cs * 0.05 : 0;
      const jy = en.jump ? -Math.sin(Math.PI * Math.min(1, en.jump.t / en.jump.dur)) * cs * 0.75 : 0;
      const x = ox + en.x * cs, y = oy + ((en.ly ?? en.lane) + 0.5) * cs - (fly ? cs * 0.22 : 0) + Math.sin(now * 3 + en.ph) * cs * (fly ? 0.05 : 0.015) + step + jy;
      c.fillStyle = 'rgba(23,60,70,0.16)'; c.beginPath(); c.ellipse(x, oy + (en.lane + 0.5) * cs + cs * 0.36, size * 0.33, cs * 0.07, 0, 0, 7); c.fill();
      if (en.d.boss) { c.beginPath(); c.arc(x, y, size * 0.5, 0, 7); c.fillStyle = 'rgba(60,70,90,0.18)'; c.fill(); }
      this.foe(en.d, x, y + (en.under ? cs * 0.18 : 0), size * (en.under ? 0.8 : 1), en.d.face === 'R', en.under ? 0.3 : en.hidden ? 0.16 : en.flash > 0 ? 0.55 : 0.9 + 0.08 * Math.sin(now * 9 + en.ph * 3), en.d.boss);
      if (en.shield > 0) { const a = 0.35 + 0.5 * en.shield / en.shieldMax; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(120,190,255,0.35)'; c.strokeStyle = '#9fd8ff'; c.lineWidth = Math.max(2, cs * 0.04);
        c.beginPath(); c.ellipse(x - size * 0.36, y + size * 0.05, size * 0.14, size * 0.36, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
      if (en.d.mend && !en.hidden) { const p = (now * 0.6 + en.ph) % 1; c.strokeStyle = 'rgba(180,140,255,' + (0.5 * (1 - p)) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, size * (0.4 + 0.5 * p), 0, 7); c.stroke(); }
      if (!en.under && !en.hidden) for (let i = 0; i < 3; i++) { const p = (now * 0.5 + en.ph + i / 3) % 1; c.fillStyle = 'rgba(70,30,110,' + (0.55 * (1 - p)) + ')'; c.beginPath(); c.arc(x + Math.sin(en.ph * 5 + i * 2.1 + p * 3) * size * 0.3, y - size * 0.15 - p * size * 0.55, Math.max(1.5, size * 0.03 * (1 - p * 0.5)), 0, 7); c.fill(); }
      if (en.slow > this.t) { c.fillStyle = 'rgba(195,162,255,0.85)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x - size * 0.25 + i * size * 0.22, y + size * 0.36, 3.5, 0, 7); c.fill(); } }
      if (en.stun > this.t) { c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.arc(x, y - size * 0.45, size * 0.18, now * 6, now * 6 + 4.5); c.stroke(); }
      if (en.hp < en.max) this.bar(x, y - size * 0.55, Math.min(cs * 0.7, size * 0.7), en.hp / en.max, C.hp);
    }
    // Geschosse
    for (const p of this.proj) {
      const x = ox + p.x * cs, y = oy + (p.lane + 0.5) * cs - cs * 0.08, s = cs * (p.big ? 0.12 : 0.08);
      c.fillStyle = p.col; c.globalAlpha = 0.35; c.fillRect(x - s * 4, y - 1.5, s * 4, 3); c.globalAlpha = 1;
      c.beginPath(); c.moveTo(x + s * 1.4, y); c.lineTo(x, y - s); c.lineTo(x - s, y); c.lineTo(x, y + s); c.closePath(); c.fill();
    }
    for (const l of this.lobs) {
      const k = Math.min(1, l.t / l.dur), x = ox + (l.x0 + (l.x1 - l.x0) * k) * cs, y = oy + (l.lane + 0.45) * cs - Math.sin(Math.PI * k) * cs * 1.1, s = cs * 0.11;
      c.fillStyle = 'rgba(23,60,70,0.18)'; c.beginPath(); c.ellipse(x, oy + (l.lane + 0.85) * cs, s * (0.6 + k * 0.6), s * 0.35, 0, 0, 7); c.fill();
      c.fillStyle = l.col; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(x - s * 0.3, y - s * 0.3, s * 0.35, 0, 7); c.fill();
    }
    for (const p of this.spits) { const x = ox + p.x * cs, y = oy + (p.lane + 0.45) * cs; c.fillStyle = '#7a3fc4'; c.beginPath(); c.arc(x, y, cs * 0.08, 0, 7); c.fill(); c.globalAlpha = 0.4; c.beginPath(); c.arc(x + cs * 0.12, y, cs * 0.05, 0, 7); c.fill(); c.globalAlpha = 1; }
    // Effekte
    for (const f of this.fx) {
      const k = f.t / f.dur, x = ox + (f.x ?? 0) * cs, y = oy + (f.y ?? 0) * cs;
      if (f.k === 'puff') { c.fillStyle = f.col ? f.col : 'rgba(150,165,172,1)'; c.globalAlpha = 0.5 * (1 - k); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.3) * cs * 0.3 * k, y + Math.sin(i * 1.3) * cs * 0.25 * k, cs * (0.12 + 0.2 * k) * (f.s || 1), 0, 7); c.fill(); } c.globalAlpha = 1; }
      else if (f.k === 'ring') { c.strokeStyle = f.col; c.globalAlpha = 1 - k; c.lineWidth = 2; c.beginPath(); c.arc(x, y, cs * (0.2 + 0.35 * k) * (f.big || 1), 0, 7); c.stroke(); c.globalAlpha = 1; }
      else if (f.k === 'text') { c.fillStyle = f.col || '#ffb27a'; c.globalAlpha = 1 - k; c.font = `600 ${Math.round(cs * (f.small ? 0.17 : 0.22))}px "Atkinson Hyperlegible", system-ui, sans-serif`; c.textAlign = 'center'; c.strokeStyle = 'rgba(11,34,39,0.75)'; c.lineWidth = 3; c.lineJoin = 'round'; c.strokeText(f.s, x, y - k * cs * 0.4); c.fillText(f.s, x, y - k * cs * 0.4); c.globalAlpha = 1; }
      else if (f.k === 'zap') { c.strokeStyle = '#f0b400'; c.lineWidth = 3; c.globalAlpha = 1 - k; for (const [tx, ty] of f.pts) { c.beginPath(); c.moveTo(x, y); const ex = ox + tx * cs, ey = oy + ty * cs; for (let i = 1; i < 6; i++) c.lineTo(x + (ex - x) * i / 6 + (Math.random() - 0.5) * cs * 0.2, y + (ey - y) * i / 6 + (Math.random() - 0.5) * cs * 0.2); c.lineTo(ex, ey); c.stroke(); } c.globalAlpha = 1; }
      else if (f.k === 'slash') { c.strokeStyle = f.col; c.lineWidth = 3; c.globalAlpha = 1 - k; c.beginPath(); c.arc(x - cs * 0.2, y, cs * 0.38, -1.1 + k, 1.1 + k); c.stroke(); c.globalAlpha = 1; }
      else if (f.k === 'wave') { c.strokeStyle = f.col; c.globalAlpha = 0.8 * (1 - k); c.lineWidth = 3; c.beginPath(); c.arc(x, y, cs * (0.3 + f.len * k), -0.35, 0.35); c.stroke(); c.globalAlpha = 1; }
      else if (f.k === 'gust') { c.strokeStyle = '#f2c879'; c.globalAlpha = 1 - k; c.lineWidth = 2; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x, y + i * cs * 0.12); c.lineTo(ox + f.x2 * cs, y + i * cs * 0.12); c.stroke(); } c.globalAlpha = 1; }
    }
    // Energie-Kugeln
    for (const o of this.orbs) {
      let x = ox + o.x * cs, y = oy + o.y * cs, s = cs * 0.2, a = 1;
      if (o.got) { const k = Math.min(1, o.gt / 0.45); x += (12 - x) * k; y += (-20 - y) * k; a = 1 - k * 0.6; s *= 1 - k * 0.5; }
      else { y += Math.sin(now * 3 + o.x) * 2; if (o.age > 6) a = 0.6 + 0.4 * Math.sin(now * 12); }
      const gr = c.createRadialGradient(x, y, 1, x, y, s * 1.8); gr.addColorStop(0, 'rgba(255,244,190,' + a + ')'); gr.addColorStop(0.45, 'rgba(245,190,40,' + 0.9 * a + ')'); gr.addColorStop(1, 'rgba(245,190,40,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, s * 1.8, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,252,235,' + a + ')'; c.beginPath(); c.arc(x, y, s * 0.45, 0, 7); c.fill();
      if (this.guide === 'orb' && !o.got) { c.strokeStyle = 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(now * 6)) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, s * (2.4 + 0.3 * Math.sin(now * 6)), 0, 7); c.stroke(); }
    }
    const fl = this.fx.find(f => f.k === 'flash'); if (fl) { c.fillStyle = 'rgba(255,240,220,' + (0.5 * (1 - fl.t / fl.dur)) + ')'; c.fillRect(0, 0, W, H); }
    c.restore();
  }
  round(x, y, w, h, r) { const c = this.ctx; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
}
R.Battle = Battle;
R.echoMult = mult;
}
