// ===== ECLIPSE: INTERFACE — TELA INICIAL, HUD, MINIMAPA, PLACAS E ENTRADA =====
const $id = id => document.getElementById(id);
const _projV = new THREE.Vector3();
const _camFwd = new THREE.Vector3();
const UI = {
  selectedClass: 'espadachim',
  modal: null,
  floaters: [],
  plates: new Map(),
  npcTags: new Map(),
  skillEls: [],
  mobSkillEls: [],
  floaterLayer: null,
  vigT: 0, vigMax: false,
  zoneT: 0, regionId: null, mapRegionShown: false,
  _minimapT: 0, _lastPrompt: '',
  invSel: 0,
  _touchJoy: null, _touchLook: null,

  init() {
    this.floaterLayer = $id('damage-layer');
    this.buildTitle();
    $id('btn-start').addEventListener('click', () => {
      SFX.init();
      if (typeof startNewGame === 'function') startNewGame(this.selectedClass);
    });
    $id('btn-continue').addEventListener('click', () => { SFX.init(); if (typeof continueGame === 'function') continueGame(); });
    $id('btn-audio-title').addEventListener('click', toggleAudio);
    $id('btn-audio').addEventListener('click', toggleAudio);
    document.querySelectorAll('[data-open]').forEach(btn => btn.addEventListener('click', () => {
      if (gameState.screen !== 'playing' || !P || P.dead) return;
      const name = btn.dataset.open;
      if (this.modal && this.modal.name === name) { this.closeModal(); return; }
      if (this.modal) return;
      this.openModal(name);
    }));
    this.bindPointer();
    this.bindTouchControls();
    this.updateAudioLabels();
    this.updateContinueButton();
  },

  updateContinueButton() {
    const btn = $id('btn-continue');
    if (!btn) return;
    const data = readSave();
    btn.disabled = !data;
    if (data) {
      const s = data.save, cls = CLASSES[s.classId];
      btn.textContent = `▶ Continuar — ${cls ? cls.name : 'Herói'} Nv ${s.level || 1}`;
    } else btn.textContent = '▶ Continuar';
  },

  buildTitle() {
    const grid = $id('class-grid');
    grid.innerHTML = CLASS_IDS.map(cid => {
      const c = CLASSES[cid];
      return `<button class="class-card" data-class="${cid}" title="${esc(c.title)}"><canvas width="96" height="96"></canvas><b>${esc(c.name)}</b><small>${esc(c.role.split(' ')[0])}</small></button>`;
    }).join('');
    grid.querySelectorAll('.class-card').forEach(card => {
      const cid = card.dataset.class, cv = card.querySelector('canvas');
      drawSkillIcon(cv, CLASSES[cid].icon);
      card.addEventListener('click', () => { this.selectedClass = cid; this.refreshTitle(); SFX.play('ui'); });
    });
    this.refreshTitle();
  },

  refreshTitle() {
    document.querySelectorAll('.class-card').forEach(c => c.classList.toggle('sel', c.dataset.class === this.selectedClass));
    const c = CLASSES[this.selectedClass], d = $id('class-detail');
    const stat = (label, val, pct) => `<div class="stat-mini"><span>${label}</span><b>${val}</b><div class="stat-bar"><i style="width:${Math.round(pct * 100)}%"></i></div></div>`;
    const skillChips = c.skills.map((s, i) => `<span class="tag${s.ult ? ' gold' : ''}" title="${esc(s.desc)}">${i + 1}. ${esc(s.name)}${s.ult ? ' ★' : ''}</span>`).join('');
    d.innerHTML = `
      <h3>${esc(c.name)} <small>${esc(c.title)}</small></h3>
      <p>${esc(c.desc)}</p>
      <div class="class-tags">${c.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      <div class="class-stats">
        ${stat('HP', c.hp, c.hp / 160)}
        ${stat('MP', c.mp, c.mp / 110)}
        ${stat('ATQ', c.atk, c.atk / 22)}
        ${stat('DEF', c.def, c.def / 16)}
      </div>
      <div class="class-tags" style="margin-top:9px;margin-bottom:0">${skillChips}</div>`;
  },

  // ---------- ENTRADA (MOUSE / TECLADO / TOQUE) ----------
  bindPointer() {
    const cv = Engine.canvas;
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('mousedown', e => {
      if (gameState.screen !== 'playing' || this.isModalOpen() || !P || P.dead) return;
      if (typeof document !== 'undefined' && document.body.classList.contains('touch')) return;
      Input.dragging = true; Input._mx = e.clientX; Input._my = e.clientY;
      if (e.button === 0) basicAttack();
      cv.focus();
    });
    window.addEventListener('mousemove', e => {
      if (!Input.dragging || gameState.screen !== 'playing' || this.isModalOpen()) return;
      const dx = e.clientX - (Input._mx || e.clientX), dy = e.clientY - (Input._my || e.clientY);
      Input._mx = e.clientX; Input._my = e.clientY;
      if (dx || dy) {
        Engine.camYaw -= dx * 0.0046;
        Engine.camPitch = clamp(Engine.camPitch + dy * 0.0036, 0.07, 1.08);
      }
    });
    window.addEventListener('mouseup', () => { Input.dragging = false; });
    cv.addEventListener('wheel', e => {
      if (gameState.screen !== 'playing' || this.isModalOpen()) return;
      Engine.camDist = clamp(Engine.camDist + e.deltaY * 0.008, 4.5, 13.5);
      e.preventDefault();
    }, { passive: false });
    // Botões móveis
    document.querySelectorAll('#mobile-controls .mbtn').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        if (gameState.screen !== 'playing' || this.isModalOpen() || !P || P.dead) return;
        const act = btn.dataset.act;
        if (act === 'basic') basicAttack();
        else if (act === 'dodge') doDodge();
        else if (act === 'interact') interactNearest();
        else if (act === 'skill') useSkill(parseInt(btn.dataset.i || '0', 10));
        else if (act === 'eat') quickPotion('hp');
        else if (act === 'mana') quickPotion('mana');
      });
    });
  },

  bindTouchControls() {
    const joyZone = $id('joy-zone'), knob = $id('joy-knob'), lookZone = $id('look-zone');
    if (!joyZone || !lookZone) return;
    const setKnob = (dx, dy) => { knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; };
    const updateJoy = e => {
      const t = this._touchJoy; if (!t) return;
      const base = $id('joy-base').getBoundingClientRect();
      const cx = base.left + base.width / 2, cy = base.top + base.height / 2;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const max = 46, len = Math.hypot(dx, dy);
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      setKnob(dx, dy);
      Input.joy.active = true; Input.joy.x = dx / max; Input.joy.y = -dy / max;
    };
    joyZone.addEventListener('pointerdown', e => {
      e.preventDefault(); this._touchJoy = e.pointerId;
      try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoy(e);
    });
    joyZone.addEventListener('pointermove', e => { if (this._touchJoy === e.pointerId) { e.preventDefault(); updateJoy(e); } });
    const endJoy = e => {
      if (this._touchJoy !== e.pointerId) return;
      this._touchJoy = null; Input.joy.active = false; Input.joy.x = 0; Input.joy.y = 0; setKnob(0, 0);
    };
    joyZone.addEventListener('pointerup', endJoy); joyZone.addEventListener('pointercancel', endJoy);
    lookZone.addEventListener('pointerdown', e => {
      e.preventDefault(); this._touchLook = { id: e.pointerId, x: e.clientX, y: e.clientY };
      try { lookZone.setPointerCapture(e.pointerId); } catch (_) {}
    });
    lookZone.addEventListener('pointermove', e => {
      const l = this._touchLook; if (!l || l.id !== e.pointerId) return;
      if (gameState.screen !== 'playing' || this.isModalOpen()) return;
      const dx = e.clientX - l.x, dy = e.clientY - l.y; l.x = e.clientX; l.y = e.clientY;
      Engine.camYaw -= dx * 0.0062;
      Engine.camPitch = clamp(Engine.camPitch + dy * 0.0045, 0.07, 1.08);
    });
    const endLook = e => { if (this._touchLook && this._touchLook.id === e.pointerId) this._touchLook = null; };
    lookZone.addEventListener('pointerup', endLook); lookZone.addEventListener('pointercancel', endLook);
  },

  // ---------- HUD ----------
  onStartPlaying() {
    $id('title-screen').classList.add('hidden');
    $id('hud').classList.remove('hidden');
    this.modal = null; $id('modal-layer').classList.remove('open'); $id('modal-layer').innerHTML = '';
    this.clearWorldUI();
    this.setupHotbar();
    this.ensureNpcTags();
    this.updateTutorial();
    this.updateQuestTracker();
    this.regionId = null; this.setRegion(regionAt(P.pos.x, P.pos.z), true);
    this._lastPrompt = '';
    this.updateHud(0, true);
    this.updateContinueButton();
  },

  stopPlaying() {
    $id('hud').classList.add('hidden');
    this.clearWorldUI();
    this.modal = null; $id('modal-layer').classList.remove('open'); $id('modal-layer').innerHTML = '';
    if (this.floaterLayer) this.floaterLayer.innerHTML = '';
    this.floaters = [];
  },

  clearWorldUI() {
    const pl = $id('plates-layer');
    if (pl) pl.innerHTML = '';
    this.plates.clear(); this.npcTags.clear();
    if (this.floaterLayer) this.floaterLayer.innerHTML = '';
    this.floaters = [];
    this.vigT = 0; this.vigMax = false;
    const vig = $id('vignette'); if (vig) vig.classList.remove('on', 'max');
  },

  setupHotbar() {
    const cls = CLASSES[SD.classId];
    const bar = $id('hotbar');
    bar.innerHTML = `<div class="basic-hint"><b>Clique</b> / <b>J</b><br>Ataque básico</div>` +
      cls.skills.map((sk, i) => `<button class="skill${sk.ult ? ' ult' : ''}" data-skill="${i}" title="${esc(sk.name)} — ${esc(sk.desc)}">
        <canvas width="96" height="96"></canvas><span class="key">${i + 1}</span>
        ${sk.ult ? '<div class="ultg"><i></i></div>' : `<span class="cost">${sk.mp}</span>`}
        <div class="cdmask"></div><div class="cdnum"></div><span class="lock">🔒</span></button>`).join('');
    this.skillEls = [];
    bar.querySelectorAll('.skill').forEach((btn, i) => {
      const cv = btn.querySelector('canvas'); drawSkillIcon(cv, cls.skills[i].icon);
      btn.addEventListener('click', () => { if (gameState.screen === 'playing') useSkill(i); });
      this.skillEls.push({ btn, mask: btn.querySelector('.cdmask'), num: btn.querySelector('.cdnum'), ult: btn.querySelector('.ultg i'), cost: btn.querySelector('.cost') });
    });
    // botões móveis
    document.querySelectorAll('#mobile-controls .mbtn canvas').forEach(cv => {
      const btn = cv.closest('.mbtn'), act = btn.dataset.act;
      if (act === 'basic') drawSkillIcon(cv, { shape: 'slash', color: '#ffe4aa', color2: '#ffffff' });
      else if (act === 'dodge') drawSkillIcon(cv, { shape: 'dash', color: '#bfe8ff', color2: '#ffffff' });
      else if (act === 'skill') { const i = parseInt(btn.dataset.i || '0', 10); const sk = cls.skills[i]; if (sk) drawSkillIcon(cv, sk.icon); }
    });
    this.mobSkillEls = [];
    document.querySelectorAll('#mobile-controls .mbtn[data-act="skill"]').forEach(btn => {
      const i = parseInt(btn.dataset.i || '0', 10);
      this.mobSkillEls[i] = { btn, mask: btn.querySelector('.cdmask'), num: btn.querySelector('.cdnum'), ultbar: btn.querySelector('.ultg i') };
    });
  },

  updateHud(dt, force = false) {
    if (!P || !SD) return;
    const cls = CLASSES[SD.classId], S = P.stats;
    $id('p-name').textContent = cls.name;
    $id('p-level').textContent = `Nv ${SD.level}`;
    $id('p-rank').textContent = rankTitle(SD.level);
    const guild = SD.guild ? GUILDS[SD.guild] : null;
    $id('p-guild').textContent = guild ? `${guild.icon} ${guild.short} · ${guildRank(SD.guildRep || 0).name}` : '';
    $id('hp-fill').style.width = clamp(P.hp / S.maxHp * 100, 0, 100) + '%';
    $id('hp-text').textContent = `${Math.max(0, Math.ceil(P.hp))} / ${S.maxHp}`;
    $id('mp-fill').style.width = clamp(P.mp / S.maxMp * 100, 0, 100) + '%';
    $id('mp-text').textContent = `${Math.max(0, Math.floor(P.mp))} / ${S.maxMp}`;
    $id('xp-fill').style.width = clamp(SD.xp / xpForLevel(SD.level) * 100, 0, 100) + '%';
    $id('gold-chip').textContent = `🪙 ${fmt(SD.gold)}`;
    const mountChip = $id('mount-chip');
    if (SD.activeMount && MOUNTS[SD.activeMount]) mountChip.textContent = `${MOUNTS[SD.activeMount].icon} ${P.riding ? MOUNTS[SD.activeMount].name + ' (Q)' : MOUNTS[SD.activeMount].name}`;
    else mountChip.textContent = '🐎 Nenhuma';
    const rc = $id('region-chip');
    if (this.regionId && REGIONS[this.regionId]) rc.textContent = REGIONS[this.regionId].name;
  },

  updateHotbarUI() {
    if (!P || !SD) return;
    const cls = CLASSES[SD.classId];
    for (let i = 0; i < 4; i++) {
      const sk = cls.skills[i], ref = this.skillEls[i]; if (!sk || !ref) continue;
      const locked = skillLocked(i), cd = P.cds[i];
      ref.btn.classList.toggle('locked', locked);
      const p = cd > 0 && sk.cd > 0 ? clamp(cd / sk.cd * 100, 0, 100) : 0;
      ref.mask.style.setProperty('--p', p.toFixed(1) + '%');
      const numTxt = cd > 0 ? (cd >= 1 ? String(Math.ceil(cd)) : cd.toFixed(1)) : '';
      if (ref.num.textContent !== numTxt) ref.num.textContent = numTxt;
      if (ref.ult) ref.ult.style.width = clamp(P.ult, 0, 100) + '%';
      ref.btn.classList.toggle('ready', !!sk.ult && P.ult >= 100 && cd <= 0 && !locked);
      if (ref.cost) { ref.cost.style.color = P.mp < sk.mp ? '#ff8b82' : ''; }
      const mref = this.mobSkillEls[i]; if (mref) {
        mref.btn.classList.toggle('locked', locked);
        mref.mask.style.setProperty('--p', p.toFixed(1) + '%');
        if (mref.num.textContent !== numTxt) mref.num.textContent = numTxt;
        if (mref.ultbar) mref.ultbar.style.width = clamp(P.ult, 0, 100) + '%';
        mref.btn.classList.toggle('ready', !!sk.ult && P.ult >= 100 && cd <= 0 && !locked);
      }
    }
  },

  updateHotbar() { this.updateHotbarUI(); },

  ensureNpcTags() {
    if (!world || !world.npcs) return;
    const layer = $id('plates-layer'); if (!layer) return;
    for (const npc of world.npcs) {
      if (this.npcTags.has(npc.id)) continue;
      const el = document.createElement('div');
      el.className = 'npc-tag';
      const icon = npc.role === 'quest' ? '❗ ' : npc.role === 'merchant' ? '🛒 ' : npc.role === 'guild' ? '🛡️ ' : '🐎 ';
      el.innerHTML = `<span>${icon}${esc(npc.name)}</span><small>${esc(npc.label)}</small>`;
      layer.appendChild(el); this.npcTags.set(npc.id, el);
    }
  },

  project(x, y, z) {
    const cam = Engine.camera;
    _projV.set(x, y, z);
    const dx = x - cam.position.x, dy = y - cam.position.y, dz = z - cam.position.z;
    cam.getWorldDirection(_camFwd);
    const behind = dx * _camFwd.x + dy * _camFwd.y + dz * _camFwd.z <= 0.1;
    _projV.project(cam);
    return { x: (_projV.x * 0.5 + 0.5) * Engine.w, y: (-_projV.y * 0.5 + 0.5) * Engine.h, behind: behind || _projV.z > 1 };
  },

  ensureEnemyPlate(e) {
    if (e.boss) return null;
    if (this.plates.has(e)) return this.plates.get(e);
    const layer = $id('plates-layer'); if (!layer) return null;
    const el = document.createElement('div');
    el.className = 'enemy-plate';
    el.innerHTML = `<div class="ename${e.elite ? ' elite' : ''}">${e.elite ? '✦ ' : ''}${esc(e.def.name)}</div><div class="ebar"><i></i></div><div class="estat">Nv ${e.lvl}${e.elite ? ' · Elite' : ''}</div>`;
    layer.appendChild(el); this.plates.set(e, { el, bar: el.querySelector('.ebar i'), name: el.querySelector('.ename') });
    return this.plates.get(e);
  },

  updatePlates() {
    const cam = Engine.camera;
    // inimigos
    for (const e of enemies) {
      if (e.boss) continue;
      const ref = this.ensureEnemyPlate(e); if (!ref) continue;
      if (e.dead) { ref.el.style.display = 'none'; continue; }
      const d = dist2D(e.pos.x, e.pos.z, cam.position.x, cam.position.z);
      const p = this.project(e.pos.x, e.pos.y + e.height + 0.35, e.pos.z);
      if (p.behind || p.x < -80 || p.x > Engine.w + 80 || p.y < -60 || p.y > Engine.h + 60 || d > 62) { ref.el.style.display = 'none'; continue; }
      ref.el.style.display = '';
      ref.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`;
      ref.bar.style.width = clamp(e.hp / e.maxHp * 100, 0, 100) + '%';
      // placas de inimigos mortos/removidos são limpas periodicamente
    }
    // limpar placas órfãs
    if (enemies.length < this.plates.size) {
      for (const [e, ref] of this.plates) {
        if (!enemies.includes(e)) { ref.el.remove(); this.plates.delete(e); }
      }
    }
    // chefe
    const bb = $id('boss-bar');
    if (activeBoss && !activeBoss.dead) {
      bb.classList.remove('hidden');
      $id('boss-name').textContent = activeBoss.def.name;
      $id('boss-sub').textContent = `Chefe · Nível ${activeBoss.lvl}${activeBoss.elite ? ' · Elite' : ''} · ${REGIONS[regionAt(activeBoss.pos.x, activeBoss.pos.z)].name}`;
      $id('boss-fill').style.width = clamp(activeBoss.hp / activeBoss.maxHp * 100, 0, 100) + '%';
    } else bb.classList.add('hidden');
    // NPCs
    for (const npc of world.npcs) {
      const el = this.npcTags.get(npc.id); if (!el) continue;
      const d = dist2D(npc.x, npc.z, cam.position.x, cam.position.z);
      const p = this.project(npc.x, npc.y + 2.55, npc.z);
      if (p.behind || d > 46 || p.x < -60 || p.x > Engine.w + 60 || p.y < -40 || p.y > Engine.h + 40) { el.style.display = 'none'; continue; }
      el.style.display = '';
      el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`;
    }
  },

  updateMinimap(dt) {
    this._minimapT -= dt; if (this._minimapT > 0) return; this._minimapT = 0.08;
    const cv = $id('minimap'); if (!cv) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
    const range = 92, scale = (W * 0.46) / range;
    g.clearRect(0, 0, W, H);
    g.save(); g.beginPath(); g.arc(cx, cy, W * 0.49, 0, TAU); g.clip();
    const rid = regionAt(P.pos.x, P.pos.z), reg = REGIONS[rid];
    const pal = { aurora: ['#4f7f4a', '#6aa84f'], sussurro: ['#243f47', '#356357'], cristal: ['#7fa3c8', '#c9deee'], cinzas: ['#6e4634', '#93623f'] }[rid] || ['#4f7f4a', '#6aa84f'];
    const grd = g.createRadialGradient(cx, cy, 20, cx, cy, W * 0.5);
    grd.addColorStop(0, pal[1]); grd.addColorStop(1, pal[0]);
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    // estradas
    if (typeof _roadSamples !== 'undefined') {
      g.fillStyle = 'rgba(225,205,160,.42)';
      for (let i = 0; i < _roadSamples.length; i += 2) {
        const wx = _roadSamples[i], wz = _roadSamples[i + 1];
        const sx = cx + (wx - P.pos.x) * scale, sy = cy + (wz - P.pos.z) * scale;
        if (sx < -10 || sy < -10 || sx > W + 10 || sy > H + 10) continue;
        g.beginPath(); g.arc(sx, sy, 4.2, 0, TAU); g.fill();
      }
    }
    // pontos de interesse
    for (const poi of world.pois) {
      const sx = cx + (poi.x - P.pos.x) * scale, sy = cy + (poi.z - P.pos.z) * scale;
      if (sx < -10 || sy < -10 || sx > W + 10 || sy > H + 10) continue;
      g.fillStyle = poi.spawned && poi.bossRef && !poi.bossRef.dead ? '#ff7a61' : '#e8c56a';
      g.beginPath(); g.arc(sx, sy, 5.5, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.stroke();
    }
    // vilas
    for (const vid in world.villages) {
      const v = VILLAGES[vid], vx = v.pos[0], vz = v.pos[1];
      const sx = cx + (vx - P.pos.x) * scale, sy = cy + (vz - P.pos.z) * scale;
      if (sx < -14 || sy < -14 || sx > W + 14 || sy > H + 14) continue;
      g.fillStyle = '#ffe6a8'; g.beginPath(); g.arc(sx, sy, 6, 0, TAU); g.fill();
      g.fillStyle = '#5b3d28'; g.fillRect(sx - 3, sy - 2, 6, 5);
      g.fillStyle = '#b34a3a'; g.beginPath(); g.moveTo(sx - 5, sy - 2); g.lineTo(sx, sy - 7); g.lineTo(sx + 5, sy - 2); g.fill();
    }
    // NPCs
    for (const npc of world.npcs) {
      const sx = cx + (npc.x - P.pos.x) * scale, sy = cy + (npc.z - P.pos.z) * scale;
      if (sx < 0 || sy < 0 || sx > W || sy > H) continue;
      g.fillStyle = npc.role === 'quest' ? '#ffe27a' : '#bfe8ff';
      g.beginPath(); g.arc(sx, sy, 2.6, 0, TAU); g.fill();
    }
    // inimigos
    for (const e of enemies) {
      if (e.dead) continue;
      const sx = cx + (e.pos.x - P.pos.x) * scale, sy = cy + (e.pos.z - P.pos.z) * scale;
      if (sx < 0 || sy < 0 || sx > W || sy > H) continue;
      g.fillStyle = e.boss ? '#ffb14a' : e.elite ? '#ffd76a' : '#ff5e58';
      g.beginPath(); g.arc(sx, sy, e.boss ? 6.5 : e.elite ? 4.6 : 3.4, 0, TAU); g.fill();
      if (e.boss) { g.strokeStyle = '#fff0c8'; g.lineWidth = 1.5; g.stroke(); }
    }
    // jogador
    g.save(); g.translate(cx, cy); g.rotate(Math.PI - P.yaw);
    g.fillStyle = '#fff6d8'; g.strokeStyle = '#2b1d0d'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -11); g.lineTo(7.5, 8); g.lineTo(0, 4.5); g.lineTo(-7.5, 8); g.closePath(); g.fill(); g.stroke();
    g.restore();
    g.restore();
    // aro e brilho
    g.strokeStyle = 'rgba(246,198,107,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, W * 0.485, 0, TAU); g.stroke();
  },

  updatePrompt() {
    const el = $id('prompt'); if (!el) return;
    const it = (typeof canAct === 'function' && canAct()) ? findNearestInteractable() : null;
    let html = '', key = '';
    if (it) {
      if (it.type === 'npc') {
        const icon = it.npc.role === 'quest' ? '❗' : it.npc.role === 'merchant' ? '🛒' : it.npc.role === 'guild' ? '🛡️' : '🐎';
        key = 'npc:' + it.npc.id;
        html = `<kbd>E</kbd> ${icon} Falar com <b>${esc(it.npc.name)}</b>`;
      } else {
        key = 'shrine:' + it.village;
        html = `<kbd>E</kbd> ✨ Descansar no <b>${esc(it.name)}</b>`;
      }
    }
    if (key !== this._lastPrompt) {
      this._lastPrompt = key;
      if (key) { el.innerHTML = html; el.classList.remove('hidden'); } else el.classList.add('hidden');
    }
  },

  updateTutorial() {
    const box = $id('tutorial-box'); if (!box || !SD) return;
    if (SD.tutorial >= TUTORIAL_HINTS.length) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = `<h4><span>Tutorial</span><span>${SD.tutorial + 1}/${TUTORIAL_HINTS.length}</span></h4>` +
      TUTORIAL_HINTS.map((h, i) => `<div class="tut-step${i < SD.tutorial ? ' done' : i === SD.tutorial ? ' cur' : ''}"><i>${i < SD.tutorial ? '✓' : i + 1}</i><span>${esc(h)}</span></div>`).join('');
  },
  hideTutorial() { const b = $id('tutorial-box'); if (b) b.classList.add('hidden'); },

  updateQuestTracker() {
    const el = $id('quest-tracker'); if (!el || !SD) return;
    const qs = SD.quests || [];
    let html = `<h4>📜 Missões ativas</h4>`;
    if (!qs.length) html += `<div class="quest-tracker-empty">Fale com um mensageiro de missões (❗) em qualquer vila.</div>`;
    else {
      for (const q of qs) {
        checkQuestReady(q, true);
        html += `<div class="qt-item${q.ready ? ' ready' : ''}">
          <div class="qt-title"><span>${esc(q.title)}</span><span>${q.have}/${q.need}</span></div>
          <div class="qt-obj"><span>${esc(questObjectiveText(q))}</span><b>${q.ready ? 'Pronta!' : ''}</b></div>
          <div class="qt-guild">${q.ready ? 'Resgate no diário (L)' : 'De ' + esc(questGiverName(q))}</div>
        </div>`;
      }
    }
    el.innerHTML = html;
  },

  updateFloaters(dt) {
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i]; f.age += dt;
      const tp = clamp(f.age / f.dur, 0, 1);
      if (tp >= 1) { f.el.remove(); this.floaters.splice(i, 1); continue; }
      const wy = f.pos.y + 2.05 + f.yOff + f.age * 0.85;
      const p = this.project(f.pos.x, wy, f.pos.z);
      if (p.behind || p.x < -80 || p.x > Engine.w + 80 || p.y < -40 || p.y > Engine.h + 40) { f.el.style.opacity = '0'; continue; }
      const pop = tp < 0.15 ? 0.75 + (tp / 0.15) * 0.35 : 1.1 - Math.min(0.1, (tp - 0.15) * 0.4);
      f.el.style.opacity = String(1 - smoothstep(0.62, 1, tp));
      f.el.style.transform = `translate(${(p.x + f.jx * (1 - tp)).toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) scale(${(f.scale * pop).toFixed(2)})`;
    }
  },

  updateZone(dt) {
    const zt = $id('zone-title');
    if (this.zoneT > 0) { this.zoneT -= dt; if (this.zoneT <= 0) zt.classList.remove('show'); }
    if (!P) return;
    const rid = regionAt(P.pos.x, P.pos.z);
    if (rid !== this.regionId) this.setRegion(rid, false);
  },

  setRegion(rid, initial) {
    const reg = REGIONS[rid]; if (!reg) return;
    const changed = rid !== this.regionId;
    this.regionId = rid; world.regionId = rid;
    Engine.setAtmosphere(rid);
    const rc = $id('region-chip'); if (rc) rc.textContent = reg.name;
    if (!initial || changed) {
      if (changed || initial) {
        const zt = $id('zone-title');
        zt.querySelector('b').textContent = reg.name;
        zt.querySelector('span').textContent = reg.sub + (initial ? '' : ' · Nível ' + reg.level[0] + '–' + reg.level[1]);
        zt.classList.add('show'); this.zoneT = 3.6;
        if (P) toast(`Entrou em ${reg.name}`, 'info', `Nível recomendado: ${reg.level[0]}–${reg.level[1]}`);
      }
    }
    updateWorld(0.016, P ? P.pos : null);
  },

  update(dt) {
    if (this.vigT > 0) {
      this.vigT -= dt;
      if (this.vigT <= 0) {
        const v = $id('vignette'); if (v) { if (this.vigMax) { v.classList.add('on'); } else v.classList.remove('on'); }
      }
    }
    if (gameState.screen !== 'playing' || !P || !SD) return;
    this.updateHud(dt);
    this.updateHotbarUI();
    this.updateMinimap(dt);
    this.updatePlates();
    this.updateFloaters(dt);
    this.updatePrompt();
    this.updateZone(dt);
  },

  // ---------- FEEDBACK ----------
  denySkill(i) {
    const ref = this.skillEls[i]; const mref = this.mobSkillEls[i];
    for (const b of [ref && ref.btn, mref && mref.btn]) {
      if (!b) continue; b.classList.remove('deny'); void b.offsetWidth; b.classList.add('deny');
      setTimeout(() => b.classList.remove('deny'), 280);
    }
  },
  vignette(on, max = false) {
    const v = $id('vignette'); if (!v) return;
    if (on) {
      this.vigMax = !!max; v.classList.add('on'); v.classList.toggle('max', !!max); this.vigT = 0.35;
    } else { this.vigMax = false; this.vigT = 0; v.classList.remove('on', 'max'); }
  },
  onResize() {},
  updateAudioLabels() {
    const on = gameState.settings.audio;
    const t = $id('btn-audio-title'); if (t) t.textContent = on ? '🔊 Som: Ligado' : '🔇 Som: Desligado';
    const b = $id('btn-audio'); if (b) { b.textContent = on ? '🔊' : '🔇'; b.title = on ? 'Som ligado' : 'Som desligado'; }
  },
};

// ---------- TOASTS E TEXTO FLUTUANTE ----------
function toast(msg, kind = 'info', sub = '') {
  const box = $id('toasts'); if (!box) return;
  while (box.children.length >= 4) box.removeChild(box.firstChild);
  const el = document.createElement('div');
  el.className = 'toast ' + (kind === 'info' ? '' : kind);
  el.innerHTML = `<b>${esc(msg)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, kind === 'quest' ? 4400 : 3300);
}

function floatText(pos, text, cls = '', scale = 1, dur = 0.85, yOff = 0) {
  if (!UI.floaterLayer || !pos) return;
  if (UI.floaters.length > 70) { const old = UI.floaters.shift(); if (old) old.el.remove(); }
  const el = document.createElement('div');
  el.className = 'dmg ' + cls;
  el.textContent = text;
  el.style.fontSize = (16 * scale).toFixed(1) + 'px';
  UI.floaterLayer.appendChild(el);
  UI.floaters.push({ el, pos: new THREE.Vector3(pos.x, pos.y, pos.z), cls, scale, dur, age: 0, yOff, jx: (Math.random() - 0.5) * 34 });
}

// ---------- TECLADO ----------
function handleKeyDown(e) {
  if (gameState.screen === 'title') {
    if (e.code === 'Enter') { SFX.init(); startNewGame(UI.selectedClass); }
    return;
  }
  if (gameState.screen !== 'playing') return;
  if (e.code === 'Escape') {
    if (UI.modal) { if (UI.modal.name !== 'death') UI.closeModal(); }
    else if (P && !P.dead) UI.openModal('pause');
    return;
  }
  if (UI.modal) return;
  if (e.repeat) return;
  switch (e.code) {
    case 'Digit1': case 'Numpad1': useSkill(0); break;
    case 'Digit2': case 'Numpad2': useSkill(1); break;
    case 'Digit3': case 'Numpad3': useSkill(2); break;
    case 'Digit4': case 'Numpad4': useSkill(3); break;
    case 'Space': doDodge(); break;
    case 'KeyE': interactNearest(); break;
    case 'KeyQ': toggleMount(); break;
    case 'KeyC': UI.openModal('char'); break;
    case 'KeyI': UI.openModal('inv'); break;
    case 'KeyL': UI.openModal('quests'); break;
    case 'KeyM': UI.openModal('map'); break;
    case 'KeyJ': basicAttack(); break;
    case 'KeyF': quickPotion('hp'); break;
    case 'KeyG': quickPotion('mana'); break;
  }
}
function handleKeyUp(e) { /* movimento é lido diretamente de Input.keys */ }
