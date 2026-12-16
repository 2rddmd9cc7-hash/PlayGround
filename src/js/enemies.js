// ===== ECLIPSE: MONSTROS, CHEFES, PROJÉTEIS E COMBATE INIMIGO =====
const enemies = [];
const projectiles = [];
let activeBoss = null;
let spawnTimer = 1.0;
let bossIntroShown = {};

function nextPos(e, y) { return new THREE.Vector3(e.pos.x, e.pos.y + y, e.pos.z); }

function spawnEnemy(key, x, z, opts = {}) {
  const def = getMobDef(key); if (!def) return null;
  const rid = regionAt(x, z), reg = REGIONS[rid];
  let lvl = opts.level;
  if (!lvl) lvl = Math.floor(reg.level[0] + Math.random() * (reg.level[1] - reg.level[0] + 1));
  const elite = !def.boss && !opts.noElite && !opts.summoned && Math.random() < 0.07;
  const lvlScale = def.boss ? 1 + (lvl - reg.level[1]) * 0.03 : 1 + (lvl - reg.level[0]) * 0.07;
  const hp = Math.round(def.hp * lvlScale * (elite ? 1.8 : 1) * (opts.summoned ? 0.7 : 1));
  const model = buildEnemyModel(def);
  const y = terrainHeight(x, z) + (opts.yOff || 0);
  const pos = new THREE.Vector3(x, y, z);
  const e = {
    key, def, model, pos, home: new THREE.Vector3(x, y, z), yaw: Math.random() * TAU,
    hp, maxHp: hp, lvl, elite, boss: !!def.boss, summoned: !!opts.summoned, poi: opts.poi || null,
    radius: def.boss ? 1.5 : 0.72 * (def.scale || 1), height: model.userData.height || 2,
    state: 'idle', aggro: false, atkCd: 0.7 + Math.random() * 0.8, windupT: 0, specialCd: 4 + Math.random() * 3, lastPattern: '',
    slowT: 0, slowF: 1, hitFlash: 0, dead: false, deadT: 0, spawnT: 0.4, action: null, buffSpeedT: 0, buffSpeed: 1, called: !!opts.called,
    walkT: Math.random() * 10, phase: Math.random() * TAU, plateEl: null, dmgMul: lvlScale * (elite ? 1.25 : 1) * (opts.summoned ? 0.7 : 1), ribbon: 0,
  };
  model.position.copy(pos); model.rotation.y = e.yaw;
  if (elite) { glowSprite(model, '#ffd76a', 3.2, 0, 1.2, 0, 0.36); }
  if (e.boss) { glowSprite(model, '#ff8a4c', 6.0, 0, 1.6, 0, 0.24); }
  Engine.scene.add(model);
  FX.ring(pos, e.boss ? '#ff9a5c' : elite ? '#ffd76a' : '#ffffff', 0.2, 2.2, 0.45, { opacity: 0.45 });
  enemies.push(e);
  if (typeof UI !== 'undefined' && UI.ensureEnemyPlate) UI.ensureEnemyPlate(e);
  return e;
}

function spawnBoss(poi) {
  const off = poi.id === 'caldeira' ? 2.8 : 0;
  const e = spawnEnemy(poi.bossKey, poi.x, poi.z + off, { level: poi.bossLvl, poi, noElite: true, yOff: poi.id === 'caldeira' ? 0.15 : 0 });
  poi.spawned = true; poi.bossRef = e;
  if (!bossIntroShown[poi.id]) {
    bossIntroShown[poi.id] = true;
    toast(`${e.def.name} aguarda em ${poi.def.name}!`, 'quest', `Chefe · Nível ${poi.bossLvl} · ${poi.def.desc}`);
  }
  return e;
}

function updateSpawns(dt) {
  if (!P || P.dead) return;
  for (const poi of world.pois) {
    if (poi.respawnT > 0) {
      poi.respawnT -= dt;
      if (poi.respawnT <= 0) { poi.spawned = false; }
    }
    const d = dist2D(P.pos.x, P.pos.z, poi.x, poi.z);
    if (!poi.spawned && poi.respawnT <= 0 && d < 68) spawnBoss(poi);
  }
  spawnTimer -= dt;
  if (spawnTimer > 0) return;
  spawnTimer = 1.0;
  let alive = 0;
  for (const e of enemies) if (!e.dead && !e.boss && !e.summoned) alive++;
  if (alive >= 10) return;
  for (let tries = 0; tries < 8; tries++) {
    const a = Math.random() * TAU, d = 25 + Math.random() * 22;
    const x = P.pos.x + Math.sin(a) * d, z = P.pos.z + Math.cos(a) * d;
    if (!inPlayable(x, z, 0.03)) continue;
    let near = false;
    for (const vid in VILLAGES) { const vp = VILLAGES[vid].pos; if (dist2D(x, z, vp[0], vp[1]) < 30) { near = true; break; } }
    if (near) continue;
    for (const poi of world.pois) { if (dist2D(x, z, poi.x, poi.z) < poi.def.r + 8) { near = true; break; } }
    if (near) continue;
    if (terrainSlope(x, z) > 5.5) continue;
    let blocked = false;
    for (const c of world.colliders) { if (dist2D(x, z, c.x, c.z) < c.r + 1.6) { blocked = true; break; } }
    if (blocked) continue;
    const rid = regionAt(x, z), reg = REGIONS[rid];
    // respeita o nível da região e o nível do jogador: evita monstros muito acima
    if (reg.level[0] > SD.level + 4) continue;
    const key = pick(reg.monsters);
    spawnEnemy(key, x, z, {});
    return;
  }
}

// ---------- PROJÉTEIS ----------
function buildProjectileMesh(style, color, radius, width) {
  const g = new THREE.Group();
  const c = color || '#ffb24a';
  if (style === 'arrow' || style === 'arrow_big') {
    const sc = style === 'arrow_big' ? 1.6 : 1;
    add(g, Geo.box, BASIC(c), 0, 0, 0, 0.055 * sc, 0.055 * sc, 1.15 * sc);
    add(g, Geo.cone6, BASIC('#ffffff'), 0, 0, 0.62 * sc, 0.075 * sc, 0.28 * sc, 0.075, Math.PI / 2, 0, 0);
    add(g, Geo.box, BASIC(shade(c, -0.15)), 0, 0, -0.52 * sc, 0.2 * sc, 0.02, 0.26 * sc);
    glowSprite(g, c, 1.1 * sc, 0, 0, 0.2, 0.55);
  } else if (style === 'wave') {
    const w = width || 3;
    const geo = new THREE.RingGeometry(w * 0.34, w * 0.56, 22, 1, Math.PI / 2 - 1.05, 2.1);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    g.add(m);
    const m2 = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m2.scale.setScalar(0.78); g.add(m2);
    glowSprite(g, c, w * 1.4, 0, 0, 0, 0.4);
  } else if (style === 'ice' || style === 'enemy_ice') {
    add(g, Geo.octa, BASIC(c), 0, 0, 0, radius * 0.7, radius * 1.1, radius * 0.7);
    add(g, Geo.octa, BASIC('#ffffff'), 0, 0, 0, radius * 0.32, radius * 0.5, radius * 0.32);
    glowSprite(g, c, radius * 4.6, 0, 0, 0, 0.75);
  } else if (style === 'holy') {
    add(g, Geo.octa, BASIC(c), 0, 0, 0, radius * 0.65, radius * 1.0, radius * 0.65);
    add(g, Geo.torus, BASIC('#fff6d8'), 0, 0, 0, radius * 0.95, radius * 0.95, radius * 0.95, 0, 0, 0);
    glowSprite(g, '#fff2b8', radius * 5.2, 0, 0, 0, 0.85);
  } else if (style === 'fire_small' || style === 'fire' || style === 'enemy_fire') {
    const r = radius || 0.6;
    add(g, Geo.sphere, BASIC(c), 0, 0, 0, r * 0.78, r * 0.78, r * 0.78);
    add(g, Geo.sphere, BASIC('#fff0a8'), 0, 0, 0, r * 0.42, r * 0.42, r * 0.42);
    add(g, Geo.cone, BASIC(c), 0, 0, -r * 1.25, r * 0.6, r * 1.8, r * 0.6, -Math.PI / 2, 0, 0);
    glowSprite(g, c, r * 5.2, 0, 0, 0, 0.8);
  } else if (style === 'shadow') {
    add(g, Geo.sphere, GLASS(c, 0.9), 0, 0, 0, radius * 0.85, radius * 0.85, radius * 0.85);
    add(g, Geo.octa, BASIC('#e8dcff'), 0, 0, 0, radius * 0.34, radius * 0.34, radius * 0.34);
    glowSprite(g, c, radius * 5, 0, 0, 0, 0.8);
  } else {
    add(g, Geo.sphere, BASIC(c), 0, 0, 0, radius * 0.7, radius * 0.7, radius * 0.7);
    glowSprite(g, c, radius * 4.4, 0, 0, 0, 0.75);
  }
  return g;
}

function spawnProjectile(o) {
  const start = new THREE.Vector3(o.pos.x, o.pos.y, o.pos.z);
  const dir = new THREE.Vector3(o.dir.x || 0, 0, o.dir.z || 0);
  if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1); dir.normalize();
  const speed = o.speed || 20;
  const radius = o.radius || 0.6, style = o.style || 'fire', color = o.color || '#ffb24a';
  const mesh = buildProjectileMesh(style, color, radius, o.width);
  mesh.position.copy(start); mesh.rotation.y = Math.atan2(dir.x, dir.z);
  Engine.scene.add(mesh);
  const p = {
    mesh, pos: start, vel: dir.clone().multiplyScalar(speed), dir, life: o.life || 1.2, radius, owner: o.owner || 'player', style,
    mult: o.mult || 1, skill: !!o.skill, source: o.source || 'skill', element: o.element || 'physical', color,
    pierce: o.pierce || 1, splash: o.splash || 0, splashMult: o.splashMult || (o.mult ? o.mult * 0.8 : 1),
    slowF: o.slowF || 0, slowT: o.slowT || 0, knock: o.knock || 0, dmg: o.dmg || 0, srcEnemy: o.srcEnemy || null,
    hitSet: new Set(), width: o.width || 2.2, dead: false, t: 0, spin: style === 'holy' || style === 'wave', poison: !!o.poison,
  };
  projectiles.push(p); return p;
}
function removeProjectile(i) {
  const p = projectiles[i]; if (!p) return;
  Engine.scene.remove(p.mesh);
  p.mesh.traverse(o => { if (o.geometry && o.geometry !== Geo.ring && o.userData && o.userData.tempGeo) o.geometry.dispose(); });
  projectiles.splice(i, 1);
}
function projectileExplode(p, x, y, z) {
  const pos = new THREE.Vector3(x, terrainHeight(x, z) + 0.2, z);
  const el = p.element;
  const col = p.color || '#ffb24a';
  if (el === 'fire') { FX.burst(pos, '#ffb24a', 12, 5.5, 0.7, 0.55, -5, 0.6); FX.ring(pos, '#ff925f', 0.5, p.splash + 0.3, 0.4); FX.flash(pos, '#ffd27a', p.splash * 1.7, 0.3); SFX.play('fire'); }
  else if (el === 'ice') { FX.burst(pos, '#bff0ff', 12, 5, 0.6, 0.55, -4, 0.6); FX.ring(pos, '#8fe4ff', 0.5, p.splash + 0.3, 0.45); SFX.play('ice'); }
  else if (el === 'holy') { FX.burst(pos, '#ffe98c', 12, 5, 0.6, 0.55, -3, 0.6); FX.ring(pos, '#ffe98c', 0.5, p.splash + 0.3, 0.45); FX.pillar(pos, '#fff0b0', 0.8, 6, 0.4); SFX.play('holy'); }
  else { FX.burst(pos, col, 8, 4, 0.55, 0.45, -4, 0.6); FX.ring(pos, col, 0.4, p.splash + 0.2, 0.4); }
  for (const e of enemies) {
    if (e.dead || p.hitSet.has(e)) continue;
    if (dist2D(e.pos.x, e.pos.z, x, z) <= p.splash + e.radius) {
      const out = outgoing(p.splashMult, { skill: p.skill });
      applyDamage(e, out.amount, { crit: out.crit, element: p.element, source: p.source, color: col, slowF: p.slowF, slowT: p.slowT });
    }
  }
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.t += dt; p.life -= dt;
    p.pos.addScaledVector(p.vel, dt);
    p.mesh.position.copy(p.pos);
    if (p.spin) { if (p.style === 'holy') p.mesh.rotation.z += dt * 7; else p.mesh.rotation.z = Math.sin(p.t * 18) * 0.2; }
    if (p.style === 'fire' || p.style === 'fire_small' || p.style === 'enemy_fire') p.mesh.scale.setScalar(1 + Math.sin(p.t * 22) * 0.08);
    let remove = p.life <= 0;
    if (p.pos.x < WORLD.minX || p.pos.x > WORLD.maxX || p.pos.z < WORLD.minZ || p.pos.z > WORLD.maxZ) remove = true;
    if (!remove && p.owner === 'player') {
      for (const e of enemies) {
        if (e.dead || p.hitSet.has(e)) continue;
        const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
        const rr = p.radius + e.radius + (p.style === 'wave' ? 0.6 : 0);
        if (dx * dx + dz * dz <= rr * rr && Math.abs(e.pos.y + e.height * 0.45 - p.pos.y) < e.height * 0.9 + 1.2) {
          p.hitSet.add(e);
          const out = outgoing(p.mult, { skill: p.skill });
          applyDamage(e, out.amount, { crit: out.crit, element: p.element, source: p.source, color: p.color, slowF: p.slowF, slowT: p.slowT, knock: p.knock });
          FX.burst(new THREE.Vector3(p.pos.x, p.pos.y, p.pos.z), p.color, 5, 3, 0.5, 0.35, -3, 0);
          p.pierce -= 1;
          if (p.splash > 0) { projectileExplode(p, p.pos.x, p.pos.y, p.pos.z); remove = true; break; }
          if (p.pierce <= 0) { remove = true; break; }
        }
      }
    } else if (!remove && p.owner === 'enemy') {
      if (P && !P.dead) {
        const dx = P.pos.x - p.pos.x, dz = P.pos.z - p.pos.z, rr = p.radius + 0.72;
        if (dx * dx + dz * dz <= rr * rr && Math.abs(P.pos.y + 1.0 - p.pos.y) < 2.6) {
          damagePlayer(p.dmg, p.srcEnemy, { element: p.element, poison: p.poison, slow: p.element === 'ice', knock: p.knock });
          FX.burst(new THREE.Vector3(P.pos.x, P.pos.y + 1.0, P.pos.z), p.color, 6, 3, 0.5, 0.4, -3, 0);
          remove = true;
        }
      }
      if (!remove) { const gh = terrainHeight(p.pos.x, p.pos.z); if (p.pos.y < gh + 0.15) { FX.burst(p.pos, p.color, 5, 2.5, 0.45, 0.3, 0, 0.2); remove = true; } }
    }
    if (remove) {
      if (p.owner === 'player' && p.splash > 0 && p.life <= 0) projectileExplode(p, p.pos.x, p.pos.y, p.pos.z);
      removeProjectile(i);
    }
  }
}

// ---------- DANO / MORTE DE INIMIGOS ----------
function applyDamage(e, rawAmount, opts = {}) {
  if (!e || e.dead) return;
  let dmg = rawAmount;
  const el = opts.element;
  if (el === 'holy' && e.def.undead) dmg *= 1.35;
  if (el === 'fire' && (e.key === 'ice_wisp' || e.key === 'guardiao_cristal')) dmg *= 1.18;
  if (el === 'ice' && (e.key === 'dragon_whelp' || e.key === 'dragao_cinza' || e.key === 'cultist')) dmg *= 1.18;
  if (el === 'physical' && e.model.userData.model === 'golem') dmg *= 0.88;
  dmg = Math.max(1, Math.round(dmg));
  e.hp -= dmg; e.hitFlash = 0.16; e.aggro = true; if (P) P.outCombat = 0;
  const crit = !!opts.crit;
  const isWeak = (el === 'holy' && e.def.undead) || (el === 'fire' && (e.key === 'ice_wisp' || e.key === 'guardiao_cristal')) || (el === 'ice' && (e.key === 'dragon_whelp' || e.key === 'dragao_cinza' || e.key === 'cultist'));
  floatText(nextPos(e, e.height * 0.9 + (opts.source === 'basic' ? 0 : 0.25)), String(dmg), crit ? 'crit' : (isWeak ? 'weak' : ''), crit ? 1.25 : 1, 0.75, 0);
  if (crit) SFX.play('crit'); else if (Math.random() < 0.55) SFX.play('hit');
  if (opts.color) FX.burst(nextPos(e, e.height * 0.55), opts.color, crit ? 7 : 4, 3.4, 0.5, 0.35, -4, 0);
  addUlt(opts.source === 'basic' ? 0.8 : opts.source === 'ult' ? 0.25 : 1.2);
  if (opts.slowF) applySlow(e, opts.slowF, opts.slowT || 2.2);
  if (opts.knock && !e.boss) {
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, l = Math.hypot(dx, dz) || 1;
    e.pos.x += (dx / l) * opts.knock * 1.4; e.pos.z += (dz / l) * opts.knock * 1.4;
  }
  if (e.hp <= 0) killEnemy(e);
}
function applySlow(e, factor, time) {
  if (e.boss) { factor = Math.max(0.7, factor); time *= 0.5; }
  if (time > e.slowT) e.slowT = time;
  e.slowF = Math.min(e.slowF, factor);
}

function killEnemy(e) {
  if (e.dead) return;
  e.dead = true; e.deadT = 0; e.action = null; e.hp = 0;
  if (e.plateEl) e.plateEl.style.display = 'none';
  if (activeBoss === e) activeBoss = null;
  addUlt(e.boss ? 25 : 6);
  const def = e.def;
  if (!e.summoned) {
    let xp = def.xp * (e.elite ? 2 : 1), gold = Math.round((def.gold[0] + Math.random() * (def.gold[1] - def.gold[0])) * (e.elite ? 2 : 1));
    const xr = grantXp(xp); addGold(gold);
    floatText(nextPos(e, e.height + 0.2), `+${xr.gain} XP`, 'combo', 1.05, 1.15, 0);
    floatText(nextPos(e, e.height + 0.65), `+${gold} ouro`, 'mana', 0.95, 1.4, 0);
    for (const [itemId, chance, minQ, maxQ] of (def.loot || [])) {
      if (Math.random() < chance) {
        const qty = minQ + Math.floor(Math.random() * (maxQ - minQ + 1));
        if (addItem(itemId, qty)) {
          const it = ITEMS[itemId];
          if (it && (it.type !== 'material' || it.price >= 12)) toast(`Obteve ${itemName(itemId)} ×${qty}`, 'good');
        } else toast('Inventário cheio — loot perdido!', 'bad');
      }
    }
    SD.kills = (SD.kills || 0) + 1;
    if (e.boss) {
      SD.bossesKilled[e.key] = (SD.bossesKilled[e.key] || 0) + 1;
      addGuildRep(35 + Math.floor(e.lvl * 3));
      SFX.play('quest');
      FX.pillar(e.pos, '#ffd27a', 2.6, 22, 1.3); FX.ring(e.pos, '#ffd27a', 1, 13, 1.0); FX.shockwave(e.pos, '#ffd27a', 11, 0.7, 1.0);
      Engine.shake(0.5, 0.5);
      toast(`${def.name} foi derrotado!`, 'quest', `Chefe de ${REGIONS[regionAt(e.pos.x, e.pos.z)].name} · Registrado no seu legado.`);
    }
    onEnemyKilled(e.key, e);
    if (e.poi) { e.poi.bossRef = null; e.poi.respawnT = 80; }
  }
  FX.burst(e.pos, e.boss ? '#ffd27a' : '#ffe3a0', e.boss ? 24 : 10, e.boss ? 8 : 4.2, 0.7, 0.7, -5, 1.0);
  UI.updateQuestTracker();
  if (e.boss) saveGame();
}

// ---------- PADRÕES DE CHEFE ----------
function startBossPattern(e, dist) {
  const patterns = e.def.patterns || ['slam'];
  let pat = pick(patterns);
  if (pat === e.lastPattern && patterns.length > 1) pat = patterns[(patterns.indexOf(pat) + 1) % patterns.length];
  e.lastPattern = pat;
  const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, l = Math.hypot(dx, dz) || 1;
  if (pat === 'charge') {
    const dirx = dx / l, dirz = dz / l;
    e.action = { type: 'charge', t: 0.95, phase: 'tele', dirx, dirz, hit: false, tick: 0 };
    FX.disc(e.pos, '#ff8a5c', 2.0, 0.95, 0.35);
    for (let k = 1; k <= 6; k++) { const px = e.pos.x + dirx * 3.2 * k, pz = e.pos.z + dirz * 3.2 * k; FX.disc({ x: px, y: terrainHeight(px, pz), z: pz }, '#ff8a5c', 1.8, 0.95, 0.24); }
    FX.spear(e.pos, Math.atan2(dirx, dirz), '#ff8a5c', 19, 2.4, 0.95);
    SFX.play('roar');
  } else if (pat === 'slam') {
    const rad = 6.2;
    e.action = { type: 'slam', t: 0.95, rad };
    FX.disc(e.pos, '#ffb24a', rad, 0.95, 0.38); FX.ring(e.pos, '#ffb24a', rad * 0.35, rad, 0.9, { opacity: 0.45 });
  } else if (pat === 'howl') {
    e.action = { type: 'howl', t: 0.7 };
    FX.ring(e.pos, '#c8b8ff', 0.8, 7.0, 0.7, { opacity: 0.6 });
    SFX.play('roar');
  } else if (pat === 'fan') {
    e.action = { type: 'fan', t: 0.55 };
    FX.ring(e.pos, e.def.element === 'fire' ? '#ff9a4c' : '#c59bff', 0.6, 2.4, 0.55, { opacity: 0.5, y: 0.3 });
  } else if (pat === 'teleport') {
    e.action = { type: 'teleport', t: 0.42 };
    FX.burst(nextPos(e, e.height * 0.5), '#7a5cff', 14, 4, 0.6, 0.45, 0, 0);
    SFX.play('shadow');
  } else if (pat === 'summon') {
    e.action = { type: 'summon', t: 0.7 };
    for (let k = 0; k < 2; k++) { const a = k * Math.PI + Math.random() * 2; FX.disc({ x: e.pos.x + Math.cos(a) * 3.8, y: terrainHeight(e.pos.x + Math.cos(a) * 3.8, e.pos.z + Math.sin(a) * 3.8), z: e.pos.z + Math.sin(a) * 3.8 }, '#c59bff', 1.6, 0.7, 0.36); }
    SFX.play('summon');
  } else if (pat === 'breath') {
    e.action = { type: 'breath', t: 0.85, shots: 0 };
    FX.ring(e.pos, '#ff9a4c', 0.8, 3.2, 0.8, { opacity: 0.5, y: 0.4 });
    SFX.play('roar');
  }
}
function shootBossFan(e, count, spread, speed, dmgMul, style, color, element) {
  if (!P) return;
  const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, base = Math.atan2(dx, dz);
  const height = e.boss ? Math.min(2.2, e.height * 0.55) : 1.4;
  for (let k = 0; k < count; k++) {
    const a = base + (k - (count - 1) / 2) * spread;
    spawnProjectile({ pos: new THREE.Vector3(e.pos.x + Math.sin(a) * 1.2, e.pos.y + height, e.pos.z + Math.cos(a) * 1.2), dir: { x: Math.sin(a), z: Math.cos(a) }, speed, life: 2.2, radius: 0.65, owner: 'enemy', dmg: Math.round(e.def.dmg * e.dmgMul * dmgMul), element: element || 'fire', stElem: element, style, color, srcEnemy: e, poison: !!e.def.poison, knock: 0.25 });
  }
}
function updateBossAction(e, dt, dist) {
  const a = e.action; if (!a) return;
  a.t -= dt;
  if (a.type === 'charge') {
    if (a.phase === 'tele') {
      if (a.t <= 0) { a.phase = 'dash'; a.t = 0.52; SFX.play('roar'); Engine.shake(0.2, 0.25); }
    } else {
      a.tick -= dt;
      e.pos.x += a.dirx * 32 * dt; e.pos.z += a.dirz * 32 * dt;
      clampToPlayable(e.pos); resolveCollisions(e.pos, e.radius * 0.6); e.pos.y = terrainHeight(e.pos.x, e.pos.z);
      if (a.tick <= 0) { a.tick = 0.05; FX.burst(nextPos(e, e.height * 0.4), '#ff8a5c', 4, 3, 0.6, 0.35, 0, 0); }
      if (!a.hit && P && !P.dead && dist2D(P.pos.x, P.pos.z, e.pos.x, e.pos.z) < 2.5) { a.hit = true; damagePlayer(e.def.dmg * e.dmgMul * 1.15, e, { knock: 1.2 }); }
      if (a.t <= 0) { e.action = null; e.specialCd = 5.2 + Math.random() * 2; }
    }
    return;
  }
  if (a.type === 'slam') {
    if (a.t <= 0) {
      const c = e.pos;
      FX.shockwave(c, '#ffb24a', a.rad, 0.5, 0.8); FX.ring(c, '#ffb24a', 0.5, a.rad, 0.45); FX.groundCrack(c, '#ffb24a', a.rad * 0.85, 0.5);
      FX.burst(c, '#ffb24a', 18, 8, 0.8, 0.6, -6, 0.8);
      if (P && !P.dead && dist2D(P.pos.x, P.pos.z, e.pos.x, e.pos.z) <= a.rad + 0.4) damagePlayer(e.def.dmg * e.dmgMul * 1.25, e, { knock: 1.4 });
      Engine.shake(0.4, 0.3); SFX.play('roar');
      e.action = null; e.specialCd = 5.5 + Math.random() * 2;
    }
    return;
  }
  if (a.type === 'howl') {
    if (a.t <= 0) {
      FX.ring(e.pos, '#c8b8ff', 0.8, 8, 0.6); SFX.play('roar');
      const addKey = e.def.call || 'wolf';
      for (let k = 0; k < 2; k++) { const ang = Math.random() * TAU, x = e.pos.x + Math.cos(ang) * 4.4, z = e.pos.z + Math.sin(ang) * 4.4; if (inPlayable(x, z)) { const add = spawnEnemy(addKey, x, z, { level: Math.max(1, e.lvl - 2), summoned: true, noElite: true }); if (add) add.aggro = true; } }
      e.buffSpeed = 1.35; e.buffSpeedT = 6;
      e.action = null; e.specialCd = 7 + Math.random() * 2;
    }
    return;
  }
  if (a.type === 'fan') {
    if (a.t <= 0) {
      const el = e.def.element || 'fire';
      const style = el === 'fire' ? 'enemy_fire' : el === 'ice' ? 'enemy_ice' : 'shadow';
      const color = el === 'fire' ? '#ff9a4c' : el === 'ice' ? '#8fe4ff' : '#b28cff';
      shootBossFan(e, 5, 0.22, 16, 0.75, style, color, el);
      SFX.play(el === 'fire' ? 'fire' : el === 'ice' ? 'ice' : 'shadow');
      e.action = null; e.specialCd = 4.4 + Math.random() * 1.6;
    }
    return;
  }
  if (a.type === 'teleport') {
    if (a.t <= 0) {
      const old = e.pos.clone();
      const ang = Math.random() * TAU, nx = P.pos.x + Math.sin(ang) * 7.5, nz = P.pos.z + Math.cos(ang) * 7.5;
      e.pos.set(nx, terrainHeight(nx, nz), nz); clampToPlayable(e.pos);
      FX.burst(nextPos(e, e.height * 0.5), '#7a5cff', 16, 5, 0.7, 0.5, 0, 0);
      FX.burst(new THREE.Vector3(nx, e.pos.y + e.height * 0.5, nz), '#b28cff', 14, 5, 0.7, 0.5, 0, 0);
      FX.ring(e.pos, '#b28cff', 0.5, 3.4, 0.5);
      e.aggro = true;
      e.action = { type: 'fan', t: 0.4, teleFan: true };
      SFX.play('portal');
    }
    return;
  }
  if (a.type === 'summon') {
    if (a.t <= 0) {
      const addKey = e.def.summonType || 'skeleton';
      for (let k = 0; k < 2; k++) {
        const ang = k * Math.PI + Math.random() * 3, x = e.pos.x + Math.cos(ang) * 4.2, z = e.pos.z + Math.sin(ang) * 4.2;
        if (inPlayable(x, z)) { const add = spawnEnemy(addKey, x, z, { level: Math.max(1, e.lvl - 2), summoned: true, noElite: true }); if (add) add.aggro = true; }
      }
      FX.ring(e.pos, '#c59bff', 0.6, 5.5, 0.5); FX.burst(e.pos, '#c59bff', 12, 4, 0.6, 0.5, -2, 1.0);
      SFX.play('summon');
      e.action = null; e.specialCd = 8 + Math.random() * 2;
    }
    return;
  }
  if (a.type === 'breath') {
    if (a.t <= 0) {
      const el = e.def.element || 'fire';
      const style = el === 'fire' ? 'enemy_fire' : 'enemy_ice';
      const color = el === 'fire' ? '#ff8a3c' : '#8fe4ff';
      shootBossFan(e, 7, 0.16, 19, 0.6, style, color, el);
      SFX.play(el === 'fire' ? 'fire' : 'ice');
      a.shots++;
      if (a.shots >= 3) { e.action = null; e.specialCd = 6 + Math.random() * 1.5; } else a.t = 0.3;
    }
    return;
  }
}

// ---------- IA E ANIMAÇÃO ----------
function updateEnemies(dt) {
  activeBoss = null;
  let bossD = 1e9;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    // remoção de corpos
    if (e.dead) {
      e.deadT += dt;
      const k = clamp(e.deadT / 0.7, 0, 1);
      e.model.rotation.x = -1.35 * (1 - Math.pow(1 - k, 2));
      e.model.position.y = e.pos.y + 0.12 * k;
      if (e.deadT > 0.9) { const s = Math.max(0.001, 1 - (e.deadT - 0.9) / 0.45); e.model.scale.setScalar((e.userDataScale || (e.userDataScale = e.model.scale.x)) * s); if (e.model.scale.x < 0.03) { Engine.scene.remove(e.model); if (e.plateEl) { e.plateEl.remove(); e.plateEl = null; } enemies.splice(i, 1); } }
      continue;
    }
    if (e.model.userData.defScale) e.userDataScale = e.model.scale.x;
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.atkCd = Math.max(0, e.atkCd - dt);
    e.specialCd = Math.max(0, e.specialCd - dt);
    if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slowF = 1; }
    if (e.buffSpeedT > 0) { e.buffSpeedT -= dt; if (e.buffSpeedT <= 0) e.buffSpeed = 1; }
    const baseScale = e.userDataScale || (e.userDataScale = e.model.scale.x);
    if (e.spawnT > 0) { e.spawnT -= dt; const k = 1 - clamp(e.spawnT / 0.4, 0, 1); e.model.scale.setScalar(baseScale * (0.25 + 0.75 * k) * (1 + Math.sin(k * Math.PI) * 0.12)); }
    else e.model.scale.setScalar(baseScale * (1 + e.hitFlash * 0.5));

    if (!P) continue;
    const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, dist = Math.hypot(dx, dz);
    const def = e.def;
    const homeDist = dist2D(e.pos.x, e.pos.z, e.home.x, e.home.z);

    // despawn de monstros comuns distantes
    if (!e.boss && !e.summoned) {
      if (dist > 92 || (!e.aggro && homeDist > 72)) {
        Engine.scene.remove(e.model); if (e.plateEl) { e.plateEl.remove(); e.plateEl = null; }
        enemies.splice(i, 1); continue;
      }
    }
    if (e.boss && !e.aggro && dist > 115) {
      Engine.scene.remove(e.model); if (e.plateEl) { e.plateEl.remove(); e.plateEl = null; }
      if (e.poi) { e.poi.bossRef = null; e.poi.spawned = false; }
      enemies.splice(i, 1); continue;
    }
    if (P.dead) { e.aggro = false; if (e.boss) e.action = null; animateEnemy(e, dt, false); continue; }

    // agressividade
    if (!e.aggro && dist < def.aggro) {
      e.aggro = true;
      if (def.call && !e.called && Math.random() < (def.callChance || 0)) {
        e.called = true;
        const n = 1 + (Math.random() < 0.5 ? 1 : 0);
        for (let k = 0; k < n; k++) {
          const ang = Math.random() * TAU, x = e.pos.x + Math.cos(ang) * 4.5, z = e.pos.z + Math.sin(ang) * 4.5;
          if (!inPlayable(x, z)) continue;
          const add = spawnEnemy(def.call, x, z, { level: e.lvl, called: true });
          if (add) add.aggro = true;
        }
      }
    }
    // leash de chefe / mobs
    if (e.boss && e.aggro && homeDist > 75) { e.aggro = false; e.action = null; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.25); }
    else if (!e.boss && e.aggro && homeDist > 58 && dist > 30) { e.aggro = false; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.4); }

    let moving = false, sp = 0;
    if (e.aggro) {
      const slowMul = e.slowF * e.buffSpeed;
      // chefe: ações especiais
      if (e.boss) {
        if (e.action) {
          updateBossAction(e, dt, dist);
          if (e.action) {
            e.yaw = angleLerp(e.yaw, Math.atan2(dx, dz), 1 - Math.exp(-dt * 6));
            e.model.rotation.y = e.yaw; animateEnemy(e, dt, false); e.pos.y = terrainHeight(e.pos.x, e.pos.z);
            if (activeBoss === null || dist < bossD) { activeBoss = e; bossD = dist; }
            continue;
          }
        } else if (e.specialCd <= 0 && dist < 27) {
          startBossPattern(e, dist);
          animateEnemy(e, dt, false); continue;
        }
      }
      // alcance de ataque
      if (def.keepDist) {
        // inimigos à distância
        if (dist > def.keepDist + 2) {
          const mx = dx / (dist || 1), mz = dz / (dist || 1);
          e.pos.x += mx * def.speed * slowMul * dt; e.pos.z += mz * def.speed * slowMul * dt; moving = true; sp = def.speed * slowMul;
        } else if (dist < def.keepDist - 3) {
          e.pos.x -= (dx / (dist || 1)) * def.speed * 0.8 * slowMul * dt; e.pos.z -= (dz / (dist || 1)) * def.speed * 0.8 * slowMul * dt; moving = true; sp = def.speed;
        } else {
          const px = -dz / (dist || 1), pz = dx / (dist || 1);
          e.pos.x += px * e.strafeDir * def.speed * 0.35 * slowMul * dt; e.pos.z += pz * e.strafeDir * def.speed * 0.35 * slowMul * dt; moving = true; sp = def.speed * 0.4;
          if (Math.random() < dt * 0.5) e.strafeDir *= -1;
        }
        if (e.atkCd <= 0 && dist < def.range + 2.5) {
          e.windupT = def.windup;
          e.yaw = Math.atan2(dx, dz); e.model.rotation.y = e.yaw;
          after(def.windup, () => {
            if (e.dead || !e.aggro || !P || P.dead || gameState.screen !== 'playing') return;
            const el = def.element || 'arcane';
            const style = def.projectile === 'fire' ? 'enemy_fire' : def.projectile === 'ice' ? 'enemy_ice' : def.projectile === 'wraith' ? 'shadow' : 'fire_small';
            const color = el === 'fire' ? '#ff9a4c' : el === 'ice' ? '#8fe4ff' : el === 'shadow' ? '#b28cff' : '#ffd27a';
            const tx = P.pos.x - e.pos.x, tz = P.pos.z - e.pos.z, l = Math.hypot(tx, tz) || 1;
            spawnProjectile({ pos: new THREE.Vector3(e.pos.x + (tx / l) * 1.0, e.pos.y + Math.min(2.0, e.height * 0.6), e.pos.z + (tz / l) * 1.0), dir: { x: tx / l, z: tz / l }, speed: def.projectile === 'wraith' ? 14 : 17, life: 2.2, radius: 0.62, owner: 'enemy', dmg: Math.round(def.dmg * e.dmgMul), element: el, style, color, srcEnemy: e, poison: !!def.poison, knock: 0.2 });
            SFX.play(el === 'fire' ? 'fire' : el === 'ice' ? 'ice' : el === 'shadow' ? 'shadow' : 'holy');
          });
          e.atkCd = def.atkCd * (0.9 + Math.random() * 0.25);
        }
      } else {
        // corpo a corpo
        const reach = def.range + 0.35;
        if (dist > reach) {
          const mx = dx / (dist || 1), mz = dz / (dist || 1);
          // separação entre inimigos
          let sx = 0, sz = 0;
          for (const o of enemies) {
            if (o === e || o.dead) continue;
            const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od2 = ox * ox + oz * oz, minD = e.radius + o.radius + 0.25;
            if (od2 > 0.0001 && od2 < minD * minD) { const od = Math.sqrt(od2); const f = (minD - od) / minD; sx += (ox / od) * f; sz += (oz / od) * f; }
          }
          e.pos.x += (mx + sx * 1.4) * def.speed * slowMul * dt;
          e.pos.z += (mz + sz * 1.4) * def.speed * slowMul * dt;
          moving = true; sp = def.speed * slowMul;
        }
        if (e.atkCd <= 0 && dist <= reach + 0.55) {
          e.yaw = Math.atan2(dx, dz); e.model.rotation.y = e.yaw;
          e.atkCd = def.atkCd * (0.92 + Math.random() * 0.22);
          e.windupT = def.windup; e.windupMax = def.windup;
          const hitR = def.heavy ? def.range + 1.2 : def.range + 0.9;
          after(def.windup, () => {
            if (e.dead || !e.aggro || !P || P.dead || gameState.screen !== 'playing') return;
            const ddx = P.pos.x - e.pos.x, ddz = P.pos.z - e.pos.z, dd = Math.hypot(ddx, ddz);
            if (dd <= hitR + e.radius * 0.5) {
              if (def.heavy) { FX.ring(e.pos, '#ffb24a', 0.5, hitR, 0.35); FX.shockwave(e.pos, '#ffb24a', hitR, 0.35, 0.5); Engine.shake(0.25, 0.2); }
              else FX.slash(e.pos, e.yaw, def.poison ? '#9fe06c' : '#ffb0a0', hitR, 1.9, 0.22);
              const raw = def.dmg * e.dmgMul * (def.heavy ? 1.15 : 1);
              damagePlayer(raw, e, { poison: !!def.poison, knock: def.heavy ? 0.8 : 0.3 });
              SFX.play('swing');
            }
          });
        }
      }
      clampToPlayable(e.pos); resolveCollisions(e.pos, e.radius * 0.65);
      e.pos.y = terrainHeight(e.pos.x, e.pos.z);
      // rotação para o jogador
      if (!e.windupT || dist > 1.5) e.yaw = angleLerp(e.yaw, Math.atan2(dx, dz), 1 - Math.exp(-dt * 8));
      e.model.rotation.y = e.yaw;
      if (e.boss) { if (activeBoss === null || dist < bossD) { activeBoss = e; bossD = dist; } }
    } else if (!e.boss || dist < 70) {
      // volta para casa
      if (homeDist > 2.5) {
        const hx = e.home.x - e.pos.x, hz = e.home.z - e.pos.z, hl = Math.hypot(hx, hz) || 1;
        e.pos.x += (hx / hl) * def.speed * 0.45 * dt; e.pos.z += (hz / hl) * def.speed * 0.45 * dt;
        e.yaw = angleLerp(e.yaw, Math.atan2(hx, hz), 1 - Math.exp(-dt * 6)); e.model.rotation.y = e.yaw;
        moving = true; sp = def.speed * 0.45;
        e.pos.y = terrainHeight(e.pos.x, e.pos.z);
      }
    }
    animateEnemy(e, dt, moving, sp);
  }
}

function animateEnemy(e, dt, moving, sp = 0) {
  const m = e.model, ud = m.userData, parts = ud.parts || {}, anim = ud.animType || (ud.kind === 'humanoid' ? 'humanoid' : ud.kind);
  const t = Engine.time + e.phase;
  if (e.spawnT > 0) return;
  if (e.windupT > 0) e.windupT = Math.max(0, e.windupT - dt);
  const wp = e.windupT > 0 ? 1 - e.windupT / (e.windupMax || 0.4) : 0;
  const atkLift = e.windupT > 0 ? Math.sin(clamp(wp, 0, 1) * Math.PI) : 0;
  if (anim === 'slime') {
    const b = parts.body; if (!b) return;
    const hop = moving ? Math.abs(Math.sin(t * 7)) : Math.abs(Math.sin(t * 2.2)) * 0.35;
    b.position.y = hop * 0.38; b.scale.set(1 + (1 - hop) * 0.12, 1 - (1 - hop) * 0.14 + (moving ? 0 : 0), 1 + (1 - hop) * 0.12);
    if (parts.drops) parts.drops.forEach((d, i) => { d.position.y = 0.95 + i * 0.12 + Math.sin(t * 2.5 + i) * 0.12; });
    return;
  }
  if (anim === 'wisp') {
    const b = parts.body; if (!b) return;
    b.position.y = 0.28 + Math.sin(t * 2.1) * 0.22 + atkLift * 0.3;
    b.rotation.y += dt * 0.8;
    if (parts.orbit) parts.orbit.forEach((o, i) => { const a = t * 2.4 + i * TAU / 3; o.position.set(Math.cos(a) * 0.75, 1.5 + Math.sin(t * 3 + i) * 0.22, Math.sin(a) * 0.75); o.rotation.y = t * 3; });
    if (parts.core) parts.core.rotation.y = t * 1.5;
    return;
  }
  if (anim === 'wraith') {
    const b = parts.body; if (!b) return;
    b.position.y = 0.35 + Math.sin(t * 1.7) * 0.16 + atkLift * 0.25;
    b.rotation.z = Math.sin(t * 1.2) * 0.05;
    if (parts.armR) parts.armR.rotation.x = -0.55 - atkLift * 1.3 + Math.sin(t * 1.4) * 0.1;
    if (parts.armL) parts.armL.rotation.x = -0.5 + Math.sin(t * 1.3 + 1) * 0.12;
    return;
  }
  if (anim === 'golem') {
    const b = parts.body; if (!b) return;
    e.walkT += dt * (moving ? 2.2 + sp * 0.9 : 0);
    const sw = moving ? Math.sin(e.walkT) * 0.42 : 0;
    if (parts.legL) parts.legL.rotation.x = sw; if (parts.legR) parts.legR.rotation.x = -sw;
    if (parts.armL) parts.armL.rotation.x = -sw * 0.5 + Math.sin(t * 1.2) * 0.05; if (parts.armR) parts.armR.rotation.x = sw * 0.5 - atkLift * 2.2;
    b.position.y = moving ? Math.abs(Math.sin(e.walkT)) * 0.1 : Math.sin(t * 1.3) * 0.03;
    b.rotation.z = moving ? Math.sin(e.walkT) * 0.04 : 0;
    if (e.buffSpeedT > 0) { /* pulsar visual */ }
    return;
  }
  if (anim === 'spider' || anim === 'scorpion') {
    const b = parts.body;
    if (parts.legs) parts.legs.forEach((L, i) => {
      const pv = L.pivot || L.p; if (!pv) return;
      const baseX = (L.i - 1.5) * 0.16;
      pv.rotation.x = baseX + (moving ? Math.sin(t * 11 + i * 1.7 + L.side) * 0.32 : Math.sin(t * 1.6 + i) * 0.05);
    });
    if (parts.claws) parts.claws.forEach((c, i) => { c.rotation.y = Math.sin(t * 3 + i * 1.5) * 0.22 - atkLift * (i ? -0.5 : 0.5); c.position.z = 0.5 + atkLift * 0.5; });
    if (parts.tail) parts.tail.forEach((seg, i) => { seg.rotation.x = Math.sin(t * 2 + i * 0.7) * 0.1 - atkLift * 0.22; });
    if (b) b.position.y = Math.sin(t * 4) * 0.04 + atkLift * 0.12;
    return;
  }
  if (anim === 'wolf' || anim === 'dragon' || anim === 'horse') {
    const b = parts.body; if (!b) return;
    e.walkT += dt * (moving ? 3 + sp * 1.6 : 0);
    const sw = moving ? Math.sin(e.walkT) * 0.55 : 0;
    if (parts.legs) parts.legs.forEach((leg, i) => { leg.rotation.x = (i === 0 || i === 3 ? 1 : -1) * sw; });
    b.position.y = moving ? Math.abs(Math.sin(e.walkT * 2)) * 0.06 : Math.sin(t * 1.6) * 0.015;
    b.rotation.x = -atkLift * 0.18;
    if (parts.headG) parts.headG.rotation.x = Math.sin(t * 1.8) * 0.06 - atkLift * 0.25;
    if (parts.wings && parts.wings.length) { const fl = t * 4.2 + atkLift * 5; parts.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.12 + Math.sin(fl) * 0.3 + atkLift * 0.45); w.rotation.x = Math.sin(fl * 0.7) * 0.1; }); }
    return;
  }
  // humanoide (goblin, skeleton, cultist, NPCs inimigos)
  const b = parts.body; if (!b) return;
  e.walkT += dt * (moving ? 4 + sp * 1.7 : 0);
  const sw = moving ? Math.sin(e.walkT) * 0.7 : 0;
  if (parts.legL) parts.legL.rotation.x = sw; if (parts.legR) parts.legR.rotation.x = -sw;
  b.position.y = moving ? Math.abs(Math.sin(e.walkT)) * 0.05 : Math.sin(t * 1.8) * 0.02;
  b.rotation.x = moving ? 0.07 : 0;
  if (parts.armL) parts.armL.rotation.x = -sw * 0.6 - 0.1;
  if (parts.armR) parts.armR.rotation.x = sw * 0.6 - 0.1 - atkLift * 2.3;
  if (e.buffSpeedT > 0) b.rotation.z = Math.sin(t * 6) * 0.03;
}

function resetCombat() {
  for (const e of enemies) { Engine.scene.remove(e.model); if (e.plateEl) e.plateEl.remove(); }
  enemies.length = 0;
  for (let i = projectiles.length - 1; i >= 0; i--) removeProjectile(i);
  activeBoss = null; spawnTimer = 1.0; bossIntroShown = {};
  if (world && world.pois) for (const poi of world.pois) { poi.bossRef = null; poi.spawned = false; poi.respawnT = 0; }
}
