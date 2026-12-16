// ===== ECLIPSE: JOGADOR, CLASSES, INVENTÁRIO, HABILIDADES E PROGRESSÃO =====
let P = null;
let SD = null;
const SAVE_KEY = 'eclipse_save_v2';
const INV_CAP = 40;
const ATTR_INFO = {
  for: { name: 'FOR', label: 'Força', desc: '+1,6 ATQ por ponto' },
  vit: { name: 'VIT', label: 'Vitalidade', desc: '+9 HP e +0,6 DEF' },
  agi: { name: 'AGI', label: 'Agilidade', desc: '+0,4% crítico e +velocidade' },
  int: { name: 'INT', label: 'Intelecto', desc: '+5 MP e +1,2% dano de habilidades' },
};
const SKILL_UNLOCK = [1, 2, 3, 2]; // níveis mínimos; índice 3 = despertar (também exige carga)

function xpForLevel(lvl) { return Math.round(55 + Math.pow(lvl - 1, 1.62) * 30); }
function newSave(classId) {
  return {
    classId, level: 1, xp: 0, gold: 60,
    attrPoints: 0, attrs: { for: 0, vit: 0, agi: 0, int: 0 },
    inventory: [{ id: 'potion', qty: 3 }, { id: 'mana', qty: 2 }],
    equipped: { weapon: 'arma_0', armor: 'arm_0', ring: null },
    guild: null, guildRep: 0,
    quests: [], questSeq: 1,
    ownedMounts: [], activeMount: null,
    pos: [34, 104], yaw: Math.PI, tutorial: 0, moved: 0,
    bossesKilled: {}, kills: 0, playTime: 0, saveShrine: null,
    day: 1,
  };
}

// ---------- ITENS ----------
function itemName(id) {
  const it = ITEMS[id]; if (!it) return id;
  if (it.names) return it.names[SD.classId] || it.names.espadachim;
  return it.name;
}
function itemIcon(id) { return ITEMS[id] ? ITEMS[id].icon : '?'; }
function itemTypeLabel(id) {
  const it = ITEMS[id]; if (!it) return '';
  return { weapon: 'Arma', armor: 'Armadura', ring: 'Anel', consumable: 'Consumível', material: 'Material' }[it.type] || it.type;
}
function itemStatEntries(id) {
  const it = ITEMS[id]; if (!it) return [];
  const s = it.stats || {}, out = [];
  if (s.atk) out.push(['ATQ', '+' + s.atk]);
  if (s.def) out.push(['DEF', '+' + s.def]);
  if (s.hp) out.push(['HP', '+' + s.hp]);
  if (s.mp) out.push(['MP', '+' + s.mp]);
  if (s.crit) out.push(['Crítico', '+' + Math.round(s.crit * 100) + '%']);
  if (s.skillPct) out.push(['Dano hab.', '+' + Math.round(s.skillPct * 100) + '%']);
  if (s.atkPct) out.push(['Dano', '+' + Math.round(s.atkPct * 100) + '%']);
  if (s.speed) out.push(['Velocidade', '+' + s.speed]);
  return out;
}
function itemStatText(id) { return itemStatEntries(id).map(([k, v]) => `${k} ${v}`).join(' · '); }
function invUsed() { return SD.inventory.length; }
function addItem(id, qty = 1) {
  const it = ITEMS[id]; if (!it) return false;
  if (it.stack) {
    const slot = SD.inventory.find(s => s.id === id);
    if (slot) { slot.qty += qty; return true; }
  }
  if (SD.inventory.length >= INV_CAP) return false;
  SD.inventory.push({ id, qty: it.stack ? qty : 1 });
  return true;
}
function removeItem(id, qty = 1) {
  let left = qty;
  for (let i = SD.inventory.length - 1; i >= 0 && left > 0; i--) {
    if (SD.inventory[i].id !== id) continue;
    const take = Math.min(left, SD.inventory[i].qty);
    SD.inventory[i].qty -= take; left -= take;
    if (SD.inventory[i].qty <= 0) SD.inventory.splice(i, 1);
  }
  return left <= 0;
}
function countItem(id) { return SD.inventory.reduce((a, s) => a + (s.id === id ? s.qty : 0), 0); }
function canEquip(id) {
  const it = ITEMS[id]; if (!it) return { ok: false, msg: 'Item inválido.' };
  if (it.guild && SD.guild !== it.guild) return { ok: false, msg: `Exclusivo da guilda ${GUILDS[it.guild].name}.` };
  if ((it.reqLevel || 1) > SD.level) return { ok: false, msg: `Requer nível ${it.reqLevel}.` };
  return { ok: true };
}
function equipItemFromInv(idx) {
  const slot = SD.inventory[idx]; if (!slot) return;
  const it = ITEMS[slot.id]; if (!it || !it.slot) return;
  const chk = canEquip(slot.id); if (!chk.ok) { toast(chk.msg, 'bad'); return; }
  const prev = SD.equipped[it.slot];
  SD.equipped[it.slot] = slot.id;
  slot.qty -= 1; if (slot.qty <= 0) SD.inventory.splice(idx, 1);
  if (prev) addItem(prev, 1);
  recomputeStats(); saveGame(); SFX.play('ui');
  toast(`Equipou ${itemName(slot.id)}.`, 'good');
  UI.refreshModal();
}
function unequipSlot(slotName) {
  const id = SD.equipped[slotName]; if (!id) return;
  if (SD.inventory.length >= INV_CAP && !(ITEMS[id].stack && countItem(id) > 0)) { toast('Inventário cheio.', 'bad'); return; }
  SD.equipped[slotName] = null;
  addItem(id, 1); recomputeStats(); saveGame(); SFX.play('ui'); UI.refreshModal();
}
function useInventoryItem(idx) {
  const slot = SD.inventory[idx]; if (!slot) return;
  const it = ITEMS[slot.id]; if (!it || it.type !== 'consumable') return;
  useConsumable(slot.id, idx);
}
function useConsumable(id, idx) {
  if (!P || P.dead) return false;
  const it = ITEMS[id]; if (!it || !it.use) return false;
  if (idx === undefined) idx = SD.inventory.findIndex(s => s.id === id);
  if (idx < 0) return false;
  const u = it.use; let used = false;
  if (u.hp) { const before = P.hp; P.hp = Math.min(P.stats.maxHp, P.hp + u.hp); if (P.hp > before) { floatText(P.pos, '+' + Math.round(P.hp - before), 'heal', 1.2); FX.burst(P.pos, '#8ff0a5', 7, 3, 0.5, 0.5, -2, 1.0); FX.ring(P.pos, '#8ff0a5', 0.5, 2.2, 0.4); used = true; } }
  if (u.mp) { const before = P.mp; P.mp = Math.min(P.stats.maxMp, P.mp + u.mp); if (P.mp > before) { floatText(P.pos, '+' + Math.round(P.mp - before) + ' MP', 'mana', 1.1); used = true; } }
  if (!used) { toast('Você já está com HP e MP cheios.', 'info'); return false; }
  SD.inventory[idx].qty -= 1; if (SD.inventory[idx].qty <= 0) SD.inventory.splice(idx, 1);
  SFX.play('heal'); saveGame(); UI.refreshModal(); return true;
}
function quickPotion(kind) {
  if (!P || P.dead || gameState.screen !== 'playing' || UI.isModalOpen()) return;
  const id = kind === 'mana' ? (P.mp < P.stats.maxMp * 0.35 && countItem('mana_big') ? 'mana_big' : 'mana') : (P.hp < P.stats.maxHp * 0.35 && countItem('potion_big') ? 'potion_big' : 'potion');
  const fallback = kind === 'mana' ? (id === 'mana' ? 'elixir' : 'mana') : (id === 'potion' ? 'elixir' : 'potion');
  let idx = SD.inventory.findIndex(s => s.id === id);
  if (idx < 0) idx = SD.inventory.findIndex(s => s.id === fallback);
  if (idx < 0) { toast(kind === 'mana' ? 'Sem poções de mana.' : 'Sem poções de vida.', 'bad'); SFX.play('blocked'); return; }
  useConsumable(SD.inventory[idx].id, idx);
}

// ---------- ATRIBUTOS E ESTATÍSTICAS ----------
function computeStats() {
  const cls = CLASSES[SD.classId], lvl = SD.level, a = SD.attrs;
  const gear = { atk: 0, def: 0, hp: 0, mp: 0, crit: 0, skillPct: 0, atkPct: 0, speed: 0 };
  for (const slot in SD.equipped) {
    const id = SD.equipped[slot]; if (!id) continue;
    const it = ITEMS[id]; if (!it || !it.stats) continue;
    for (const k in it.stats) if (gear[k] !== undefined) gear[k] += it.stats[k];
  }
  const guild = SD.guild ? GUILDS[SD.guild] : null;
  const st = {
    maxHp: Math.round(cls.hp + (lvl - 1) * cls.hp * 0.11 + a.vit * 9 + gear.hp),
    maxMp: Math.round(cls.mp + (lvl - 1) * cls.mp * 0.09 + a.int * 5 + gear.mp),
    atk: cls.atk + (lvl - 1) * cls.atk * 0.085 + a.for * 1.6 + gear.atk,
    def: cls.def + (lvl - 1) * cls.def * 0.07 + a.vit * 0.6 + a.agi * 0.2 + gear.def,
    crit: Math.min(0.75, 0.05 + a.agi * 0.004 + gear.crit + (SD.guild === 'veu' ? 0.08 : 0)),
    critDmg: 1.75,
    speed: (cls.speed + a.agi * 0.022 + gear.speed) * (SD.guild === 'veu' ? 1.1 : 1),
    atkCd: cls.atkCd * (1 - Math.min(0.3, a.agi * 0.004)),
    range: cls.range + (cls.ranged ? a.int * 0.06 : 0),
    skillPct: a.int * 0.012 + gear.skillPct + (SD.guild === 'astral' ? 0.08 : 0),
    atkPct: gear.atkPct + (SD.guild === 'ferro' ? 0.12 : 0),
    xpMult: SD.guild === 'astral' ? 1.1 : 1,
  };
  if (SD.guild === 'ferro') st.def *= 1.1;
  if (SD.guild === 'ferro') st.maxHp = Math.round(st.maxHp * 1.04);
  return st;
}
function recomputeStats() {
  if (!P) return;
  const old = P.stats;
  P.stats = computeStats();
  if (old) { P.hp = Math.min(P.hp + Math.max(0, P.stats.maxHp - old.maxHp), P.stats.maxHp); P.mp = Math.min(P.mp + Math.max(0, P.stats.maxMp - old.maxMp), P.stats.maxMp); }
  P.hp = Math.min(P.hp, P.stats.maxHp); P.mp = Math.min(P.mp, P.stats.maxMp);
  UI.updateHotbar();
}
function spendAttrPoint(attr) {
  if (SD.attrPoints <= 0 || !ATTR_INFO[attr]) return;
  SD.attrPoints--; SD.attrs[attr]++;
  recomputeStats(); saveGame(); SFX.play('ui'); UI.refreshModal();
}
function addGold(n) { SD.gold = Math.max(0, SD.gold + n); }
function spendGold(n) { if (SD.gold < n) return false; SD.gold -= n; return true; }
function grantXp(raw) {
  const gain = Math.max(1, Math.round(raw * P.stats.xpMult));
  SD.xp += gain;
  let leveled = false;
  while (SD.xp >= xpForLevel(SD.level)) {
    SD.xp -= xpForLevel(SD.level); SD.level++; SD.attrPoints += 3; leveled = true;
  }
  if (leveled) {
    recomputeStats(); P.hp = P.stats.maxHp; P.mp = P.stats.maxMp;
    SFX.play('level');
    FX.pillar(P.pos, '#ffe08a', 1.7, 13, 0.9); FX.ring(P.pos, '#ffe08a', 0.6, 6, 0.7);
    FX.burst(P.pos, '#ffe08a', 16, 5, 0.7, 0.8, -3, 1.0);
    floatText(P.pos, 'NÍVEL ' + SD.level + '!', 'crit', 1.6, 1.8);
    toast(`Subiu para o nível ${SD.level}!`, 'good', '+3 pontos de atributo disponíveis. Pressione C.');
    saveGame();
  }
  return { gain, leveled };
}

// ---------- SALVAR / CARREGAR ----------
function saveGame(silent = true) {
  if (!P || !SD || gameState.screen !== 'playing' || P.dead) return;
  try {
    SD.pos = [P.pos.x, P.pos.z]; SD.yaw = P.yaw;
    const data = { v: 2, save: SD, audio: gameState.settings.audio, ts: Date.now() };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) { /* armazenamento indisponível */ }
}
function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !data.save || !CLASSES[data.save.classId]) return null;
    return data;
  } catch (e) { return null; }
}
function hasSave() { return !!readSave(); }

// ---------- CRIAÇÃO DO JOGADOR ----------
function skillLocked(i) {
  if (!SD) return false;
  if (i === 3) return SD.level < SKILL_UNLOCK[3];
  return SD.level < SKILL_UNLOCK[i];
}
function createPlayerEntity(save) {
  SD = save;
  if (!SD.attrs) SD.attrs = { for: 0, vit: 0, agi: 0, int: 0 };
  if (!SD.equipped) SD.equipped = { weapon: 'arma_0', armor: 'arm_0', ring: null };
  if (!SD.attrs) SD.attrs = { for: 0, vit: 0, agi: 0, int: 0 };
  if (SD.activeMount && !SD.ownedMounts.includes(SD.activeMount)) SD.activeMount = SD.ownedMounts[0] || null;
  const model = buildHero(SD.classId);
  Engine.scene.add(model);
  const [px, pz] = SD.pos || [34, 104];
  const pos = new THREE.Vector3(px, terrainHeight(px, pz), pz);
  P = {
    SD, model, mountModel: null, pos, yaw: SD.yaw || 0,
    hp: 1, mp: 1, ult: 0, stats: null,
    cds: [0, 0, 0, 0], atkCd: 0, attackT: 0, attackDur: 0.36, attackSerial: 0, combo: 0, comboT: 0,
    dodgeCd: 0, invuln: 0, dash: null, dead: false, deadT: 0,
    buffs: { counter: 0, critNext: 0, spin: 0, spinTick: 0, meteors: 0, meteorTick: 0, arrows: 0, arrowTick: 0, judgment: 0, judgmentTick: 0 },
    poisonT: 0, poisonDps: 0, poisonTick: 0, slowT: 0, slowF: 1,
    riding: false, moving: false, speedCur: 0, walkT: 0, idleT: 0, hitFlash: 0, dustT: 0,
    regenT: 0, outCombat: 0, atkKind: 'melee',
  };
  P.stats = computeStats();
  P.hp = P.stats.maxHp; P.mp = P.stats.maxMp;
  model.position.copy(pos); model.rotation.y = P.yaw;
  PlayerGlobal.P = P;
  Engine.camInit = false;
  Engine.camYaw = P.yaw + Math.PI; Engine.camPitch = 0.34; Engine.camDist = 8.6;
  // assegura montaria ativa
  if (SD.activeMount) ensureMountModel(SD.activeMount);
  recomputeStatsCold();
  return P;
}
function recomputeStatsCold() { if (P) { P.stats = computeStats(); P.hp = Math.min(P.hp, P.stats.maxHp); P.mp = Math.min(P.mp, P.stats.maxMp); } }

function ensureMountModel(id) {
  if (!P || !id) return null;
  if (P.mountModel && P.mountModel.userData.mountId === id) return P.mountModel;
  if (P.mountModel) Engine.scene.remove(P.mountModel);
  const m = buildMountModel(id); m.visible = false; m.userData.mountId = id;
  Engine.scene.add(m); P.mountModel = m; return m;
}
function setActiveMount(id) {
  if (!SD.ownedMounts.includes(id)) { toast('Você ainda não possui essa montaria.', 'bad'); return; }
  SD.activeMount = id; ensureMountModel(id); SFX.play('mount');
  toast(`Montaria ativa: ${MOUNTS[id].name}.`, 'good', 'Pressione Q para montar.');
  saveGame(); UI.refreshModal();
}
function dismount(silent = false) {
  if (!P.riding) return;
  P.riding = false; if (P.mountModel) P.mountModel.visible = false;
  if (!silent) SFX.play('mount');
}
function toggleMount() {
  if (!P || P.dead) return;
  if (P.riding) { dismount(); return; }
  if (!SD.ownedMounts.length) { toast('Você ainda não tem uma montaria.', 'bad', 'Visite a mestra de montarias em qualquer vila.'); SFX.play('blocked'); return; }
  const id = SD.activeMount || SD.ownedMounts[0];
  SD.activeMount = id; ensureMountModel(id);
  P.riding = true; P.mountModel.visible = true;
  FX.ring(P.pos, '#ffe4b0', 0.6, 2.6, 0.45); SFX.play('mount');
}

// ---------- COMBATE DO JOGADOR ----------
function canAct() {
  if (!P || P.dead || gameState.screen !== 'playing' || UI.isModalOpen()) return false;
  return true;
}
function addUlt(n) { if (P) P.ult = clamp(P.ult + n, 0, 100); }
function aimDir() {
  const tgt = findAimTarget();
  if (tgt) {
    const dx = tgt.pos.x - P.pos.x, dz = tgt.pos.z - P.pos.z, d = Math.hypot(dx, dz) || 1;
    return { x: dx / d, z: dz / d, target: tgt };
  }
  return { x: Math.sin(Engine.camYaw), z: Math.cos(Engine.camYaw), target: null };
}
function findAimTarget(maxDist = 26, halfCone = 1.15) {
  if (!P) return null;
  let best = null, bestScore = 1e9;
  const fx = Math.sin(Engine.camYaw), fz = Math.cos(Engine.camYaw);
  for (const e of enemies) {
    if (e.dead) continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d > maxDist + e.radius) continue;
    const dot = (dx * fx + dz * fz) / (d || 1);
    const ang = Math.acos(clamp(dot, -1, 1));
    if (ang > halfCone && d > 5) continue;
    const score = d + ang * 7;
    if (score < bestScore) { bestScore = score; best = e; }
  }
  return best;
}
function nearestEnemy(maxDist = 40) {
  let best = null, bd = maxDist;
  for (const e of enemies) { if (e.dead) continue; const d = dist2D(e.pos.x, e.pos.z, P.pos.x, P.pos.z) - e.radius; if (d < bd) { bd = d; best = e; } }
  return best;
}
function outgoing(mult, opts = {}) {
  const S = P.stats;
  let base = S.atk * mult * (0.92 + Math.random() * 0.16);
  if (opts.skill) base *= (1 + S.skillPct);
  base *= (1 + S.atkPct);
  let crit = Math.random() < S.crit + (opts.bonusCrit || 0);
  if (P.buffs.critNext > 0 && !opts.keepCrit) { crit = true; P.buffs.critNext--; }
  if (crit) base *= S.critDmg;
  return { amount: Math.max(1, base), crit };
}
function dealPlayerHit(e, mult, opts = {}) {
  if (!e || e.dead) return false;
  const out = outgoing(mult, opts);
  applyDamage(e, out.amount, { crit: out.crit, element: opts.element, source: opts.source || 'skill', color: opts.color, knock: opts.knock, slowF: opts.slowF, slowT: opts.slowT });
  return true;
}
function hitEnemiesCircle(center, radius, mult, opts = {}) {
  let count = 0;
  for (const e of enemies) {
    if (e.dead) continue;
    if (dist2D(e.pos.x, e.pos.z, center.x, center.z) <= radius + e.radius) { if (dealPlayerHit(e, mult, opts)) count++; }
  }
  return count;
}
function hitEnemiesCone(range, halfAngle, mult, opts = {}) {
  let count = 0;
  const yaw = P.yaw;
  for (const e of enemies) {
    if (e.dead) continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d > range + e.radius) continue;
    let ang = Math.abs(((Math.atan2(dx, dz) - yaw + Math.PI) % TAU + TAU) % TAU - Math.PI);
    if (ang <= halfAngle || d < 1.4) { if (dealPlayerHit(e, mult, opts)) count++; }
  }
  return count;
}

function basicAttack() {
  if (!canAct() || P.atkCd > 0 || P.dash) return;
  const cls = CLASSES[SD.classId];
  P.atkCd = P.stats.atkCd; P.attackDur = cls.ranged ? 0.32 : 0.36; P.attackT = P.attackDur; P.attackKind = cls.ranged ? 'shoot' : 'melee';
  const serial = ++P.attackSerial;
  progressTutorial('attack');
  const comboIdx = P.comboT > 0 ? (P.combo + 1) % 3 : 0;
  P.combo = comboIdx; P.comboT = 0.9;
  const critBonus = 0;
  if (cls.ranged) {
    const d = aimDir(); P.yaw = Math.atan2(d.x, d.z);
    P.model.rotation.y = P.yaw;
    after(0.08, () => {
      if (!P || P.dead || P.attackSerial !== serial || gameState.screen !== 'playing') return;
      const dd = aimDir();
      const isMage = cls.weapon.type === 'staff';
      const col = cls.color;
      SFX.play(isMage ? 'fire' : 'swing');
      spawnProjectile({
        pos: new THREE.Vector3(P.pos.x + dd.x * 0.7, P.pos.y + 1.35, P.pos.z + dd.z * 0.7), dir: { x: dd.x, z: dd.z },
        speed: isMage ? 25 : 38, life: 1.1, radius: isMage ? 0.7 : 0.55, owner: 'player',
        mult: cls.basicMult, skill: false, element: isMage ? 'arcane' : 'physical', style: isMage ? 'fire_small' : 'arrow', color: col, pierce: 1, splash: isMage ? 1.9 : 0,
      });
    });
  } else {
    const tgt = nearestEnemyInFront(4.2, 1.9);
    if (tgt) P.yaw = Math.atan2(tgt.pos.x - P.pos.x, tgt.pos.z - P.pos.z);
    else if (Math.hypot(Input.move().x, Input.move().y) < 0.1) { /* mantém direção atual */ }
    P.model.rotation.y = P.yaw;
    SE: {
      SFX.play('swing');
    }
    const mult = cls.basicMult * (comboIdx === 2 ? 1.35 : 1.0);
    after(0.14, () => {
      if (!P || P.dead || P.attackSerial !== serial || gameState.screen !== 'playing') return;
      const rng2 = P.stats.range + 0.9;
      FX.slash(P.pos, P.yaw, cls.color2 || cls.color, rng2, 2.3, 0.24);
      const hits = hitEnemiesCone(rng2, 1.3, mult, { source: 'basic', element: SD.classId === 'cleriga' ? 'holy' : 'physical', color: cls.color2 });
      if (hits > 0) { SFX.play('hit'); Engine.shake(0.12, 0.12); }
    });
  }
}
function nearestEnemyInFront(range, halfAngle) {
  let best = null, bs = 1e9;
  for (const e of enemies) {
    if (e.dead) continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d > range + e.radius) continue;
    const ang = Math.abs(((Math.atan2(dx, dz) - P.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI);
    if (ang > halfAngle && d > 1.6) continue;
    const sc = d + ang * 2.5; if (sc < bs) { bs = sc; best = e; }
  }
  return best;
}

function doDodge() {
  if (!canAct() || P.dodgeCd > 0 || P.dash) return;
  if (P.riding) dismount(true);
  const d = moveDirWorld(Input.move());
  let dx = d.x, dz = d.z;
  if (Math.hypot(dx, dz) < 0.1) { dx = Math.sin(P.yaw); dz = Math.cos(P.yaw); }
  P.dodgeCd = 1.0; P.invuln = Math.max(P.invuln, 0.34);
  P.dash = { vx: dx * 27, vz: dz * 27, t: 0.24, max: 0.24, dodge: true };
  P.yaw = Math.atan2(dx, dz); P.model.rotation.y = P.yaw;
  FX.ring(P.pos, '#dff3ff', 0.4, 2.2, 0.32, { y: 0.3 }); FX.burst(P.pos, '#dff3ff', 5, 2.5, 0.4, 0.35, 0, 0.8);
  SFX.play('wind');
  progressTutorial('skill');
}
function moveDirWorld(mv) {
  const fx = Math.sin(Engine.camYaw), fz = Math.cos(Engine.camYaw);
  const rx = Math.cos(Engine.camYaw), rz = -Math.sin(Engine.camYaw);
  let x = fx * mv.y + rx * mv.x, z = fz * mv.y + rz * mv.x;
  const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
  return { x, z };
}

function useSkill(i) {
  if (!canAct()) return false;
  const cls = CLASSES[SD.classId], sk = cls.skills[i];
  if (!sk) return false;
  if (skillLocked(i)) { toast(`Habilidade bloqueada — requer nível ${SKILL_UNLOCK[i]}.`, 'bad'); SFX.play('blocked'); UI.denySkill(i); return false; }
  if (P.cds[i] > 0) { SFX.play('blocked'); UI.denySkill(i); return false; }
  if (sk.ult) { if (P.ult < 100) { toast('Despertar ainda carregando…', 'info', `Carga: ${Math.floor(P.ult)}%`); SFX.play('blocked'); UI.denySkill(i); return false; } }
  else if (P.mp < sk.mp) { toast('MP insuficiente.', 'bad'); SFX.play('blocked'); UI.denySkill(i); return false; }
  if (P.dash) return false;
  // consome custos
  if (sk.ult) { P.ult = 0; P.cds[i] = 2; }
  else { P.mp -= sk.mp; P.cds[i] = sk.cd; }
  progressTutorial('skill');
  P.attackT = 0.42; P.attackDur = 0.42; P.attackKind = 'cast'; P.attackSerial++;
  const d = aimDir();
  P.yaw = Math.atan2(d.x, d.z); P.model.rotation.y = P.yaw;
  const kind = sk.kind, rndYaw = Math.random() * TAU;
  switch (kind) {
    case 'dash_slash': {
      P.dash = { vx: d.x * 34, vz: d.z * 34, t: 0.27, max: 0.27, hitSet: new Set(), tickT: 0, kind };
      P.invuln = Math.max(P.invuln, 0.32);
      SFX.play('swing'); FX.burst(P.pos, '#a8e8ff', 8, 4, 0.5, 0.4, -2, 1.0);
      break;
    }
    case 'wave': {
      spawnProjectile({ pos: new THREE.Vector3(P.pos.x + d.x * 1.0, P.pos.y + 1.1, P.pos.z + d.z * 1.0), dir: d, speed: 27, life: 0.85, radius: 1.7, owner: 'player', mult: sk.mult, skill: true, source: 'skill', element: 'physical', style: 'wave', color: '#a8e8ff', pierce: 99, width: 3.2 });
      SFX.play('wind'); break;
    }
    case 'counter': {
      P.buffs.counter = 3.2; FX.ring(P.pos, '#ffd06e', 0.6, 3.0, 0.5); FX.burst(P.pos, '#ffd06e', 8, 2.5, 0.45, 0.5, 0, 1.0);
      toast('Postura de Guarda!', 'info', 'O próximo golpe será aparado e contra-atacado.');
      SFX.play('ui'); break;
    }
    case 'blade_storm': {
      P.buffs.spin = 5.0; P.buffs.spinTick = 0.05;
      SFX.play('roar'); Engine.shake(0.25, 0.4);
      FX.ring(P.pos, '#ffd27a', 0.8, 6.5, 0.6); FX.pillar(P.pos, '#ffe4a0', 2.0, 12, 0.7);
      break;
    }
    case 'fireball': {
      spawnProjectile({ pos: new THREE.Vector3(P.pos.x + d.x * 0.9, P.pos.y + 1.4, P.pos.z + d.z * 0.9), dir: d, speed: 25, life: 1.25, radius: 0.8, owner: 'player', mult: sk.mult, skill: true, source: 'skill', element: 'fire', style: 'fire', color: '#ff925f', pierce: 1, splash: 3.4 });
      SFX.play('fire'); break;
    }
    case 'frost': {
      const tgt = d.target || findAimTarget(18, 0.9);
      const tx = tgt ? tgt.pos.x : P.pos.x + d.x * 9.5, tz = tgt ? tgt.pos.z : P.pos.z + d.z * 9.5;
      const ty = terrainHeight(tx, tz);
      const c = { x: tx, y: ty, z: tz };
      FX.disc(c, '#8fe4ff', 4.4, 0.55, 0.42);
      after(0.18, () => {
        if (gameState.screen !== 'playing' || !P) return;
        FX.ring(c, '#8fe4ff', 0.5, 4.6, 0.5); FX.ring(c, '#ffffff', 0.4, 3.0, 0.4);
        FX.burst(c, '#c8f6ff', 14, 5, 0.6, 0.7, -4, 0.8);
        for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + 0.4; const px = tx + Math.cos(a) * 2.4, pz = tz + Math.sin(a) * 2.4; FX.pillar(new THREE.Vector3(px, terrainHeight(px, pz), pz), '#bff0ff', 0.55, 3.4, 0.6); }
        for (const e of enemies) { if (e.dead) continue; if (dist2D(e.pos.x, e.pos.z, tx, tz) <= 4.4 + e.radius) { dealPlayerHit(e, sk.mult, { skill: true, source: 'skill', element: 'ice', color: '#8fe4ff', slowF: 0.45, slowT: 3.5 }); } }
        Engine.shake(0.18, 0.25); SFX.play('ice');
      });
      break;
    }
    case 'blink': {
      const dist = 13;
      const old = P.pos.clone();
      P.pos.x += d.x * dist; P.pos.z += d.z * dist; clampToPlayable(P.pos); resolveCollisions(P.pos, 0.5); P.pos.y = terrainHeight(P.pos.x, P.pos.z);
      P.invuln = Math.max(P.invuln, 0.9);
      FX.burst(old, '#c6b0ff', 12, 4, 0.6, 0.5, 0, 1.0); FX.pillar(old, '#c6b0ff', 1.2, 6, 0.45);
      FX.ring(P.pos, '#c6b0ff', 0.5, 3.4, 0.45); FX.burst(P.pos, '#e8ddff', 12, 4, 0.55, 0.5, 0, 1.0);
      Engine.camInit = false; SFX.play('portal'); break;
    }
    case 'meteor': {
      P.buffs.meteors = 4.6; P.buffs.meteorTick = 0.1;
      SFX.play('fire'); Engine.shake(0.2, 0.5);
      FX.flash(P.pos, '#ffb24a', 6, 0.5); FX.ring(P.pos, '#ff9b52', 0.8, 5, 0.6);
      break;
    }
    case 'pierce': {
      spawnProjectile({ pos: new THREE.Vector3(P.pos.x + d.x * 0.9, P.pos.y + 1.35, P.pos.z + d.z * 0.9), dir: d, speed: 46, life: 1.0, radius: 0.75, owner: 'player', mult: sk.mult, skill: true, source: 'skill', element: 'physical', style: 'arrow_big', color: '#c8ff6e', pierce: 5 });
      SFX.play('wind'); break;
    }
    case 'triple': {
      for (const off of [-0.2, 0, 0.2]) {
        const ca = Math.cos(off), sa = Math.sin(off);
        const dd = { x: d.x * ca + d.z * sa, z: d.z * ca - d.x * sa };
        spawnProjectile({ pos: new THREE.Vector3(P.pos.x + dd.x * 0.8, P.pos.y + 1.3, P.pos.z + dd.z * 0.8), dir: dd, speed: 40, life: 0.95, radius: 0.6, owner: 'player', mult: sk.mult, skill: true, source: 'skill', element: 'physical', style: 'arrow', color: '#c8ff6e', pierce: 1, slowF: 0.55, slowT: 2.2 });
      }
      SFX.play('swing'); break;
    }
    case 'evade': {
      P.dash = { vx: d.x * 31, vz: d.z * 31, t: 0.24, max: 0.24, dodge: true };
      P.invuln = Math.max(P.invuln, 0.4); P.buffs.critNext = 2;
      FX.ring(P.pos, '#8fe9d0', 0.4, 2.8, 0.4, { y: 0.3 }); FX.burst(P.pos, '#c8fff4', 8, 3.5, 0.5, 0.4, 0, 1.0);
      SFX.play('wind'); break;
    }
    case 'arrow_rain': {
      P.buffs.arrows = 5.0; P.buffs.arrowTick = 0.05;
      SFX.play('wind'); FX.ring(P.pos, '#c8ff6e', 0.8, 6.0, 0.5); FX.flash(P.pos, '#c8ff6e', 5, 0.45);
      break;
    }
    case 'holy_bolt': {
      spawnProjectile({ pos: new THREE.Vector3(P.pos.x + d.x * 0.9, P.pos.y + 1.4, P.pos.z + d.z * 0.9), dir: d, speed: 30, life: 1.2, radius: 0.8, owner: 'player', mult: sk.mult, skill: true, source: 'skill', element: 'holy', style: 'holy', color: '#ffe07a', pierce: 1, splash: 2.8 });
      SFX.play('holy'); break;
    }
    case 'heal': {
      const amt = Math.round(P.stats.maxHp * 0.3);
      P.hp = Math.min(P.stats.maxHp, P.hp + amt); P.poisonT = 0; P.slowT = 0;
      floatText(P.pos, '+' + amt, 'heal', 1.4); FX.pillar(P.pos, '#8ff0a5', 1.5, 9, 0.7); FX.ring(P.pos, '#c8ffd4', 0.5, 3.6, 0.5); FX.burst(P.pos, '#b8ffc8', 14, 3, 0.5, 0.8, 1.5, 1.0);
      SFX.play('heal'); break;
    }
    case 'nova': {
      FX.ring(P.pos, '#ffe98c', 0.7, 6.0, 0.5); FX.ring(P.pos, '#ffffff', 0.5, 4.6, 0.4); FX.shockwave(P.pos, '#ffe98c', 6.2, 0.5, 1.0);
      FX.pillar(P.pos, '#fff0b0', 2.2, 9, 0.55); FX.burst(P.pos, '#ffe98c', 16, 6, 0.65, 0.6, -2, 1.0);
      const hits = hitEnemiesCircle(P.pos, 5.6, sk.mult, { skill: true, source: 'skill', element: 'holy', color: '#ffe98c' });
      if (hits) Engine.shake(0.2, 0.25);
      SFX.play('holy'); break;
    }
    case 'judgment': {
      P.buffs.judgment = 4.2; P.buffs.judgmentTick = 0.05;
      FX.pillar(P.pos, '#fff0b0', 2.4, 13, 0.8); FX.ring(P.pos, '#ffe98c', 0.8, 6.5, 0.6);
      SFX.play('holy'); Engine.shake(0.2, 0.4);
      break;
    }
  }
  return true;
}

// Efeitos de habilidades contínuas / agendados
function castMeteorStrike(tx, tz, mult) {
  if (!P) return;
  const ty = terrainHeight(tx, tz);
  FX.disc({ x: tx, y: ty, z: tz }, '#ff925f', 3.2, 0.55, 0.42);
  after(0.52, () => {
    if (gameState.screen !== 'playing' || !P) return;
    const c = { x: tx, y: terrainHeight(tx, tz), z: tz };
    FX.pillar(c, '#ff9b52', 1.6, 14, 0.45); FX.pillar(c, '#fff0b8', 0.7, 10, 0.35);
    FX.groundCrack(c, '#ffb24a', 3.4, 0.5); FX.burst(c, '#ffb24a', 12, 7, 0.7, 0.6, -8, 0.8);
    FX.flash(c, '#ffd27a', 6, 0.35);
    for (const e of enemies) { if (e.dead) continue; if (dist2D(e.pos.x, e.pos.z, tx, tz) <= 3.2 + e.radius) dealPlayerHit(e, mult, { skill: true, source: 'ult', element: 'fire', color: '#ffb24a' }); }
    Engine.shake(0.3, 0.25); SFX.play('fire');
  });
}
function castArrowStrike(tx, tz, mult) {
  const ty = terrainHeight(tx, tz);
  FX.ring({ x: tx, y: ty, z: tz }, '#c8ff6e', 1.8, 0.3, 0.5, { y: 0.12 });
  after(0.26, () => {
    if (gameState.screen !== 'playing' || !P) return;
    const c = { x: tx, y: terrainHeight(tx, tz), z: tz };
    FX.pillar(c, '#c8ff6e', 0.28, 9, 0.28); FX.burst(c, '#d8ff9a', 5, 4, 0.4, 0.35, -5, 0.3);
    for (const e of enemies) { if (e.dead) continue; if (dist2D(e.pos.x, e.pos.z, tx, tz) <= 1.8 + e.radius) dealPlayerHit(e, mult, { skill: true, source: 'ult', element: 'physical', color: '#c8ff6e' }); }
    SFX.play('hit');
  });
}
function castJudgmentStrike(e, mult) {
  const tx = e.pos.x, tz = e.pos.z;
  FX.disc({ x: tx, y: terrainHeight(tx, tz), z: tz }, '#ffe98c', 2.3, 0.3, 0.35);
  after(0.26, () => {
    if (gameState.screen !== 'playing' || !P) return;
    const c = { x: tx, y: terrainHeight(tx, tz), z: tz };
    FX.pillar(c, '#ffe98c', 1.0, 12, 0.4); FX.ring(c, '#fff5c8', 0.4, 2.6, 0.35); FX.burst(c, '#ffe98c', 8, 4, 0.5, 0.45, -3, 1.0);
    for (const en of enemies) { if (en.dead) continue; if (dist2D(en.pos.x, en.pos.z, tx, tz) <= 2.3 + en.radius) dealPlayerHit(en, mult, { skill: true, source: 'ult', element: 'holy', color: '#ffe98c' }); }
    SFX.play('holy');
  });
}

function updatePlayerEffects(dt) {
  const B = P.buffs;
  // Espadachim: rajada de golpes
  if (B.spin > 0) {
    B.spin -= dt; B.spinTick -= dt;
    P.invuln = Math.max(P.invuln, 0.05);
    if (B.spinTick <= 0) {
      B.spinTick = 0.3;
      const t = Engine.time;
      FX.slash(P.pos, t * 9.0, '#ffe7a8', 5.0, 2.6, 0.28);
      FX.slash(P.pos, t * 9.0 + Math.PI, '#a8e8ff', 4.4, 2.0, 0.26);
      hitEnemiesCircle(P.pos, 5.0, 0.8, { skill: true, source: 'ult', element: 'physical', color: '#ffe7a8' });
      SFX.play('swing');
      if (Math.random() < 0.5) FX.ring(P.pos, '#ffe7a8', 0.6, 5.2, 0.35);
    }
  }
  // Arcanista: chuva de meteoros
  if (B.meteors > 0) {
    B.meteors -= dt; B.meteorTick -= dt;
    if (B.meteorTick <= 0) {
      B.meteorTick = 0.55;
      const targets = enemies.filter(e => !e.dead && dist2D(e.pos.x, e.pos.z, P.pos.x, P.pos.z) < 19);
      let tx, tz;
      if (targets.length) { const e = pick(targets); tx = e.pos.x + (Math.random() - 0.5) * 2.4; tz = e.pos.z + (Math.random() - 0.5) * 2.4; }
      else { const a = Math.random() * TAU, r = 3 + Math.random() * 6; tx = P.pos.x + Math.cos(a) * r; tz = P.pos.z + Math.sin(a) * r; }
      castMeteorStrike(tx, tz, 1.8);
    }
  }
  // Arqueira: chuva de flechas
  if (B.arrows > 0) {
    B.arrows -= dt; B.arrowTick -= dt;
    if (B.arrowTick <= 0) {
      B.arrowTick = 0.34;
      const targets = enemies.filter(e => !e.dead && dist2D(e.pos.x, e.pos.z, P.pos.x, P.pos.z) < 18);
      if (targets.length) {
        const n = Math.min(3, targets.length);
        for (let k = 0; k < n; k++) {
          const e = targets[Math.floor(Math.random() * targets.length)];
          castArrowStrike(e.pos.x + (Math.random() - 0.5) * 2.0, e.pos.z + (Math.random() - 0.5) * 2.0, 0.78);
        }
      }
      SFX.play('wind');
    }
  }
  // Clériga: aurora divina
  if (B.judgment > 0) {
    B.judgment -= dt; B.judgmentTick -= dt;
    if (B.judgmentTick <= 0) {
      B.judgmentTick = 0.5;
      const targets = enemies.filter(e => !e.dead && dist2D(e.pos.x, e.pos.z, P.pos.x, P.pos.z) < 15).sort((a, b) => dist2D(a.pos.x, a.pos.z, P.pos.x, P.pos.z) - dist2D(b.pos.x, b.pos.z, P.pos.x, P.pos.z)).slice(0, 3);
      for (const e of targets) castJudgmentStrike(e, 1.25);
      const amt = Math.round(P.stats.maxHp * 0.025);
      P.hp = Math.min(P.stats.maxHp, P.hp + amt);
      if (amt > 0) floatText(P.pos, '+' + amt, 'heal', 0.9);
      FX.ring(P.pos, '#ffe98c', 0.5, 3.2, 0.4);
    }
  }
  if (B.counter > 0) B.counter -= dt;
}
function counterAttack() {
  FX.ring(P.pos, '#ffd06e', 0.6, 4.0, 0.45); FX.shockwave(P.pos, '#ffe6a8', 4.2, 0.4, 1.0); FX.burst(P.pos, '#ffd06e', 12, 5, 0.55, 0.5, -2, 1.0);
  hitEnemiesCircle(P.pos, 4.0, 2.4, { skill: true, source: 'skill', element: 'physical', color: '#ffd06e' });
  SFX.play('crit'); toast('Contra-ataque!', 'good'); Engine.shake(0.2, 0.2);
}

// ---------- DANO RECEBIDO / MORTE ----------
function damagePlayer(raw, src, opts = {}) {
  if (!P || P.dead || gameState.screen !== 'playing') return;
  if (opts.dot) {
    const dmg = Math.max(1, Math.round(raw));
    P.hp -= dmg; P.hitFlash = 0.1; addUlt(0.5);
    floatText(P.pos, '-' + dmg, 'hurt', 0.9, 0.6); UI.vignette(true);
    if (P.hp <= 0) { P.hp = 0; playerDie(); }
    return;
  }
  if (P.invuln > 0) return;
  if (P.buffs.counter > 0) { P.buffs.counter = 0; SFX.play('blocked'); Engine.shake(0.15, 0.15); counterAttack(); return; }
  let dmg = raw * (1 - P.stats.def / (P.stats.def + 85));
  if (P.buffs.spin > 0) dmg *= 0.65;
  dmg = Math.max(1, Math.round(dmg));
  P.hp -= dmg; P.hitFlash = 0.2; addUlt(1.6); P.outCombat = 0;
  floatText(P.pos, '-' + dmg, 'hurt', 1.2); SFX.play('hurt'); UI.vignette(true); Engine.shake(0.3, 0.25);
  if (P.riding) dismount();
  if (opts.poison) { P.poisonT = Math.max(P.poisonT, 5); P.poisonDps = Math.max(P.poisonDps, 3 + SD.level * 0.6); }
  if (opts.slow) { P.slowT = Math.max(P.slowT, 2.5); P.slowF = Math.min(P.slowF, 0.6); }
  if (opts.knock) {
    const dx = P.pos.x - (src ? src.pos.x : P.pos.x - 1), dz = P.pos.z - (src ? src.pos.z : P.pos.z - 1), l = Math.hypot(dx, dz) || 1;
    P.pos.x += (dx / l) * opts.knock; P.pos.z += (dz / l) * opts.knock; clampToPlayable(P.pos); resolveCollisions(P.pos, 0.5); P.pos.y = terrainHeight(P.pos.x, P.pos.z);
  }
  if (P.hp <= 0) { P.hp = 0; playerDie(); }
}
function playerDie() {
  if (!P || P.dead) return;
  P.dead = true; P.deadT = 0; P.dash = null; P.riding = false;
  if (P.mountModel) P.mountModel.visible = false;
  SFX.play('hurt'); Engine.shake(0.4, 0.4);
  clearTimers();
  P.model.rotation.x = -1.3; P.model.position.y = P.pos.y + 0.25;
  UI.vignette(true, true);
  after(0.7, () => { if (P && P.dead) UI.openModal('death'); });
}
function respawnPlayer() {
  if (!P) return;
  const spot = nearestShrineSpot();
  P.dead = false; P.hp = P.stats.maxHp; P.mp = P.stats.maxMp; P.poisonT = 0; P.slowT = 0; P.invuln = 2.5;
  P.pos.set(spot.x, terrainHeight(spot.x, spot.z), spot.z); P.yaw = spot.yaw || 0; P.model.rotation.set(0, P.yaw, 0);
  Engine.camInit = false; Engine.camYaw = P.yaw + Math.PI;
  FX.pillar(P.pos, '#ffe08a', 1.6, 10, 0.8); FX.ring(P.pos, '#ffe08a', 0.5, 4.5, 0.6); FX.burst(P.pos, '#ffe08a', 14, 3.5, 0.6, 0.7, 0, 1.0);
  SD.gold = Math.floor(SD.gold * 0.9);
  UI.vignette(false); UI.closeModal(true); saveGame();
  toast('Você despertou no santuário.', 'quest', 'Perdeu 10% do ouro.');
}
function nearestShrineSpot() {
  let best = null, bd = 1e9;
  for (const id in world.villages) {
    const v = world.villages[id];
    const d = dist2D(v.shrine.x, v.shrine.z, P.pos.x, P.pos.z);
    if (d < bd) { bd = d; best = { x: v.shrine.x, z: v.shrine.z + 3.6, yaw: Math.PI }; }
  }
  return best || { x: 34, z: 104, yaw: Math.PI };
}

// ---------- INTERAÇÃO ----------
let _nearInteract = null;
function findNearestInteractable() {
  if (!P) return null;
  let best = null, bd = 3.8;
  for (const it of world.interactables) {
    const d = dist2D(it.x, it.z, P.pos.x, P.pos.z);
    if (d < bd) { bd = d; best = it; }
  }
  return best;
}
function interactNearest() {
  if (!canAct()) return;
  const it = findNearestInteractable();
  if (!it) return;
  if (it.type === 'npc') { progressTutorial('talk'); openDialogue(it.npc); }
  else if (it.type === 'shrine') {
    P.hp = P.stats.maxHp; P.mp = P.stats.maxMp; P.poisonT = 0; P.slowT = 0;
    FX.pillar(P.pos, '#ffe08a', 1.5, 10, 0.7); FX.ring(P.pos, '#ffe08a', 0.5, 4.2, 0.55); FX.burst(P.pos, '#ffe08a', 12, 3.5, 0.55, 0.7, 0, 1.0);
    SFX.play('heal'); toast(`Você descansou no ${it.name}.`, 'good', 'HP e MP restaurados. Jogo salvo.');
    saveGame();
  }
}
function progressTutorial(kind) {
  if (!SD || SD.tutorial >= TUTORIAL_HINTS.length) return;
  const step = SD.tutorial;
  let done = false;
  if (step === 0 && kind === 'move' && SD.moved >= 7) done = true;
  else if (step === 1 && kind === 'attack') done = true;
  else if (step === 2 && kind === 'skill') done = true;
  else if (step === 3 && kind === 'talk') done = true;
  if (done) { SD.tutorial = step + 1; UI.updateTutorial(); if (step === 3) after(6, () => { if (SD && SD.tutorial >= 4) UI.hideTutorial(); }); }
}

// ---------- ATUALIZAÇÃO PRINCIPAL DO JOGADOR ----------
function updatePlayer(dt) {
  if (!P) return;
  const B = P.buffs, S = P.stats;
  SD.playTime = (SD.playTime || 0) + dt;
  P.atkCd = Math.max(0, P.atkCd - dt); P.dodgeCd = Math.max(0, P.dodgeCd - dt);
  P.invuln = Math.max(0, P.invuln - dt); P.attackT = Math.max(0, P.attackT - dt); P.comboT = Math.max(0, P.comboT - dt);
  P.hitFlash = Math.max(0, P.hitFlash - dt);
  for (let i = 0; i < 4; i++) P.cds[i] = Math.max(0, P.cds[i] - dt);
  P.outCombat += dt;

  if (P.dead) { P.deadT += dt; updateModelTransform(dt); return; }

  // regen passiva
  P.regenT += dt;
  if (P.regenT >= 1) {
    P.regenT -= 1;
    P.mp = Math.min(S.maxMp, P.mp + S.maxMp * 0.018 + 1);
    if (P.outCombat > 5 && P.hp < S.maxHp) P.hp = Math.min(S.maxHp, P.hp + S.maxHp * 0.012 + 1);
    if (P.poisonT > 0) {
      P.poisonT -= 1;
      damagePlayer(P.poisonDps, null, { dot: true });
      FX.burst(P.pos, '#b56cff', 4, 2, 0.4, 0.4, -2, 0.6);
      if (P.poisonT <= 0) { P.poisonDps = 0; }
    }
  }
  if (P.slowT > 0) { P.slowT -= dt; if (P.slowT <= 0) P.slowF = 1; }

  updatePlayerEffects(dt);

  // movimento
  const mv = Input.move();
  const mlen = Math.hypot(mv.x, mv.y);
  const sprint = (Input.down('ShiftLeft') || Input.down('ShiftRight')) && !P.riding;
  let speed = S.speed * (sprint ? 1.32 : 1);
  if (P.riding && SD.activeMount) speed = S.speed * (MOUNTS[SD.activeMount] ? MOUNTS[SD.activeMount].speed : 1.5) * 1.05;
  if (P.slowT > 0) speed *= P.slowF;
  if (B.spin > 0) speed *= 1.15;
  if (P.attackKind && P.attackT > 0.12 && !P.dash) speed *= 0.55;
  const wd = moveDirWorld(mv);
  P.moving = false;
  const beforeX = P.pos.x, beforeZ = P.pos.z;

  if (P.dash) {
    const d = P.dash; d.t -= dt;
    P.pos.x += d.vx * dt; P.pos.z += d.vz * dt;
    if (d.kind === 'dash_slash') {
      d.tickT -= dt;
      for (const e of enemies) {
        if (e.dead || d.hitSet.has(e)) continue;
        if (dist2D(e.pos.x, e.pos.z, P.pos.x, P.pos.z) <= 2.3 + e.radius) {
          d.hitSet.add(e); dealPlayerHit(e, 1.8, { skill: true, source: 'skill', element: 'physical', color: '#a8e8ff' });
          FX.slash(e.pos, P.yaw, '#a8e8ff', 2.6, 2.2, 0.25); SFX.play('hit');
        }
      }
      if (d.tickT <= 0) { d.tickT = 0.06; FX.burst(P.pos, '#a8e8ff', 3, 1.5, 0.45, 0.3, 0, 0.8); }
    } else if (d.dodge) {
      if (Math.random() < 0.5) FX.burst(P.pos, '#dff3ff', 2, 1, 0.35, 0.25, 0, 0.6);
    }
    if (d.t <= 0) {
      P.dash = null;
    }
    P.moving = true;
  } else if (mlen > 0.05) {
    // rotação suave
    if (P.attackT <= 0) {
      let targetYaw = Math.atan2(wd.x, wd.z);
      // auxílio suave de mira corpo a corpo: se atacou há pouco, mantém a direção do golpe
      if (P.atkCd > 0 && P.attackT > 0.05) targetYaw = P.yaw;
      P.yaw = angleLerp(P.yaw, targetYaw, 1 - Math.exp(-dt * 13));
    }
    P.pos.x += wd.x * speed * dt; P.pos.z += wd.z * speed * dt;
    P.moving = true;
  }
  if (!P.dash) { clampToPlayable(P.pos); resolveCollisions(P.pos, P.riding ? 0.95 : 0.55); }
  P.pos.y = terrainHeight(P.pos.x, P.pos.z);
  const movedDist = Math.hypot(P.pos.x - beforeX, P.pos.z - beforeZ);
  if (movedDist > 0.001) { SD.moved = (SD.moved || 0) + movedDist; if (SD.tutorial === 0 && SD.moved >= 7) progressTutorial('move'); }
  P.speedCur = lerp(P.speedCur, P.moving ? speed : 0, 1 - Math.exp(-dt * 10));

  updateModelTransform(dt);
}

function updateModelTransform(dt) {
  const model = P.model, parts = model.userData.parts;
  const t = Engine.time;
  if (P.riding && P.mountModel && SD.activeMount) {
    const mm = P.mountModel, mp = mm.userData.parts;
    mm.visible = true;
    mm.position.set(P.pos.x, P.pos.y, P.pos.z); mm.rotation.y = P.yaw;
    P.walkT += dt * (6 + P.speedCur * 1.1);
    const sw = P.moving ? Math.sin(P.walkT) * 0.55 : 0;
    if (mp.legs) mp.legs.forEach((leg, i) => { leg.rotation.x = (i === 0 || i === 3 ? 1 : -1) * sw; });
    if (mp.body) mp.body.position.y = Math.abs(Math.sin(P.walkT * 2)) * (P.moving ? 0.07 : 0.015) + Math.sin(t * 1.6) * 0.015;
    if (mp.wings && mp.wings.length) { mm.userData.flapT = (mm.userData.flapT || 0) + dt * 5.5; mp.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(mm.userData.flapT) * 0.28 * (P.moving ? 1.4 : 0.7); w.rotation.x = Math.sin(mm.userData.flapT * 0.7) * 0.1; }); }
    // cavaleiro montado
    model.position.set(P.pos.x, P.pos.y + (mm.userData.seat || 1.4), P.pos.z);
    model.rotation.set(0, P.yaw, 0);
    const b = parts.body; if (b) b.position.y = 0;
    parts.legL.rotation.x = -1.15; parts.legR.rotation.x = -1.15;
    parts.legL.rotation.z = 0.35; parts.legR.rotation.z = -0.35;
    parts.armL.rotation.x = -0.55; parts.armR.rotation.x = -0.55;
    parts.armL.rotation.z = -0.15; parts.armR.rotation.z = 0.15;
    return;
  }
  if (parts) { parts.legL.rotation.z = 0; parts.legR.rotation.z = 0; }
  model.position.set(P.pos.x, P.pos.y + (P.dead ? 0.25 : 0), P.pos.z);
  if (!P.dead) model.rotation.set(0, P.yaw, 0);
  if (P.dead) return;
  const b = parts.body;
  if (P.moving) {
    P.walkT += dt * (3.6 + P.speedCur * 1.35);
    const amp = clamp(P.speedCur / 6, 0.35, 1.15);
    const sw = Math.sin(P.walkT) * 0.7 * amp;
    parts.legL.rotation.x = sw; parts.legR.rotation.x = -sw;
    b.position.y = Math.abs(Math.sin(P.walkT)) * 0.055 * amp;
    b.rotation.x = 0.06 + amp * 0.03;
    b.rotation.z = Math.sin(P.walkT) * 0.025;
  } else {
    P.walkT = 0;
    parts.legL.rotation.x = lerp(parts.legL.rotation.x, 0, 1 - Math.exp(-dt * 10));
    parts.legR.rotation.x = lerp(parts.legR.rotation.x, 0, 1 - Math.exp(-dt * 10));
    b.position.y = Math.sin(t * 1.9) * 0.02;
    b.rotation.x = lerp(b.rotation.x, 0, 1 - Math.exp(-dt * 8));
    b.rotation.z = 0;
  }
  // braços e ataque/canalização
  const cls = CLASSES[SD.classId];
  let armLx = P.moving ? -Math.sin(P.walkT) * 0.5 : Math.sin(t * 1.9) * 0.04;
  let armRx = P.moving ? Math.sin(P.walkT) * 0.5 : Math.sin(t * 1.9 + 1) * 0.04;
  armRx -= 0.08; armLx -= 0.08;
  if (P.attackT > 0) {
    const k = 1 - P.attackT / (P.attackDur || 0.36); // 0..1
    if (cls.ranged || P.attackKind === 'cast') {
      const wave = Math.sin(clamp(k, 0, 1) * Math.PI);
      if (cls.weapon.type === 'bow') { armLx = -1.35 - wave * 0.15; armRx = -1.15 - wave * 0.35; }
      else { armRx = -1.5 - wave * 0.9; }
      parts.armL.rotation.z = -0.2; parts.armR.rotation.z = 0.15;
    } else {
      // golpe corpo a corpo: levanta e desce
      const swing = Math.sin(clamp(k, 0, 1) * Math.PI);
      armRx = -0.4 - swing * 2.0; armLx = -0.25 - swing * 0.5;
      b.rotation.y = P.attackKind === 'melee' ? Math.sin(k * Math.PI) * 0.35 * (P.combo === 1 ? -1 : 1) : 0;
    }
  } else {
    parts.armL.rotation.z = -0.15; parts.armR.rotation.z = 0.15;
    if (b.rotation.y) b.rotation.y = lerp(b.rotation.y, 0, 1 - Math.exp(-dt * 10));
  }
  if (B_spinActive()) {
    P.model.rotation.y = P.yaw + Engine.time * 16;
    armLx = -1.2; armRx = -1.2;
  }
  parts.armL.rotation.x = armLx; parts.armR.rotation.x = armRx;
  // capa / cachecol
  if (parts.scarfTail) parts.scarfTail.rotation.x = 0.28 + Math.sin(t * 5 + P.walkT) * 0.12 + (P.moving ? 0.35 : 0);
  if (P.hitFlash > 0) { parts.body.scale.setScalar(1 + P.hitFlash * 0.25); } else parts.body.scale.setScalar(1);
}
function B_spinActive() { return P && P.buffs.spin > 0; }
