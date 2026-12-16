// ===== ECLIPSE: SISTEMAS — MISSÕES, GUILDAS, LOJAS, MONTARIAS E DIÁLOGOS =====
const GUILD_RANKS = [
  { min: 0, name: 'Iniciado' },
  { min: 60, name: 'Adepto' },
  { min: 180, name: 'Guardião' },
  { min: 400, name: 'Lenda' },
];
function guildRank(rep = 0) {
  let idx = 0;
  for (let i = 0; i < GUILD_RANKS.length; i++) if (rep >= GUILD_RANKS[i].min) idx = i;
  const cur = GUILD_RANKS[idx], next = GUILD_RANKS[idx + 1] || null;
  return { index: idx, name: cur.name, next: next ? next.min : null, nextName: next ? next.name : null };
}
function rankTitle(level) {
  if (level >= 16) return 'Lenda do Eclipse';
  if (level >= 12) return 'Mestre dos Reinos';
  if (level >= 8) return 'Guardião';
  if (level >= 5) return 'Cavaleiro';
  if (level >= 3) return 'Aventureiro';
  return 'Viajante';
}

// ---------- MISSÕES ----------
function activeQuestCount() { return SD.quests.filter(q => !q.ready).length; }
function peekQuest(guildId) {
  const pool = QUEST_POOLS[guildId] || QUEST_POOLS.astral;
  const seq = SD.questSeq || 1;
  const type = seq % 2 === 1 ? 'kill' : 'collect';
  const list = pool[type];
  // tenta evitar repetir o alvo de uma missão ativa
  const activeTargets = new Set(SD.quests.filter(q => q.type === type).map(q => q.target));
  let entry = list[(seq * 7 + 3) % list.length];
  for (let k = 0; k < list.length; k++) {
    const cand = list[(seq * 7 + 3 + k) % list.length];
    if (!activeTargets.has(cand[0])) { entry = cand; break; }
  }
  const [target, need, title, desc] = entry;
  let xp, gold, item = null;
  if (type === 'kill') {
    const md = getMobDef(target);
    xp = Math.round(((md ? md.xp : 20) * need * 0.55 + 30) * (1 + SD.level * 0.04));
    gold = Math.round(22 + need * 5 + SD.level * 3);
  } else {
    xp = Math.round((26 * need + 32) * (1 + SD.level * 0.04));
    gold = Math.round(26 + need * 9 + SD.level * 2);
  }
  if (seq % 3 === 0) item = 'potion_big';
  else if (seq % 4 === 0) item = 'mana_big';
  return {
    id: 'q' + seq, giver: null, guild: guildId, type, target, need, have: 0,
    title, desc, xp, gold, item, rep: 16 + need * 2, ready: false, readyNotified: false,
  };
}
function questObjectiveText(q) {
  if (q.type === 'kill') { const md = getMobDef(q.target); return `Derrotar ${md ? md.name : q.target}`; }
  const it = ITEMS[q.target]; return `Reunir ${it ? it.name : q.target}`;
}
function questGiverName(q) {
  for (const npc of world.npcs) if (npc.id === q.giver) return npc.name;
  return 'Mensageiro de Missões';
}
function acceptQuest(npc) {
  if (SD.quests.length >= 3) { toast('Você já tem 3 missões ativas.', 'bad', 'Conclua alguma antes de aceitar outra.'); SFX.play('blocked'); return false; }
  const guildId = SD.guild || (VILLAGES[npc.village] && VILLAGES[npc.village].guild) || 'astral';
  const q = peekQuest(guildId);
  q.giver = npc ? npc.id : null;
  SD.questSeq = (SD.questSeq || 1) + 1;
  if (q.type === 'collect') q.have = Math.min(q.need, countItem(q.target));
  checkQuestReady(q, true);
  SD.quests.push(q);
  if (q.ready) { /* já nasce pronta */ }
  SFX.play('quest');
  toast(`Nova missão: ${q.title}`, 'quest', `${questObjectiveText(q)} (0/${q.need})`);
  UI.updateQuestTracker(); saveGame();
  return true;
}
function checkQuestReady(q, silent = false) {
  const was = q.ready;
  const have = q.type === 'collect' ? Math.min(q.need, countItem(q.target)) : q.have;
  q.have = Math.min(q.need, have);
  q.ready = q.have >= q.need;
  if (q.ready && !was && !q.readyNotified) {
    q.readyNotified = true;
    if (!silent) {
      toast(`Missão concluída: ${q.title}`, 'quest', 'Resgate a recompensa no diário (L) ou com o mensageiro.');
      SFX.play('quest');
    }
  }
  return q.ready;
}
function refreshCollectQuests() {
  let changed = false;
  for (const q of SD.quests) {
    if (q.type === 'collect') {
      const before = q.have;
      checkQuestReady(q);
      if (q.have !== before) changed = true;
    }
  }
  if (changed) UI.updateQuestTracker();
}
function onEnemyKilled(key, e) {
  for (const q of SD.quests) {
    if (q.type === 'kill' && q.target === key && !q.ready) {
      q.have = Math.min(q.need, q.have + 1);
      checkQuestReady(q);
      if (q.have < q.need && q.have === q.need - 1) toast(`${q.title}: ${q.have}/${q.need}`, 'info');
    }
  }
  UI.updateQuestTracker();
}
function claimQuest(id) {
  const idx = SD.quests.findIndex(q => q.id === id);
  if (idx < 0) return false;
  const q = SD.quests[idx];
  checkQuestReady(q, true);
  if (!q.ready) { toast('Missão ainda não concluída.', 'bad'); return false; }
  if (q.type === 'collect' && countItem(q.target) < q.need) { toast('Você não tem os itens necessários.', 'bad'); return false; }
  if (q.type === 'collect') removeItem(q.target, q.need);
  SD.quests.splice(idx, 1);
  const xr = grantXp(q.xp);
  addGold(q.gold);
  if (q.item) { addItem(q.item, q.item === 'potion_big' || q.item === 'mana_big' ? 2 : 1); }
  if (SD.guild) addGuildRep(q.rep || 15);
  SFX.play('quest');
  const rewardLine = `+${xr.gain} XP · +${q.gold} ouro${q.item ? ' · ' + itemName(q.item) : ''}`;
  toast(`Missão entregue: ${q.title}`, 'good', rewardLine);
  floatText(P.pos, 'MISSÃO CONCLUÍDA', 'combo', 1.3, 1.6, 1.9);
  UI.updateQuestTracker(); UI.refreshModal(); saveGame();
  return true;
}
function claimAllReady() {
  const ready = SD.quests.filter(q => { checkQuestReady(q, true); return q.ready; });
  if (!ready.length) { toast('Nenhuma missão pronta para entregar.', 'info'); return; }
  for (const q of ready) claimQuest(q.id);
}

// ---------- GUILDAS ----------
function addGuildRep(n) {
  if (!SD.guild || !n) return;
  const before = guildRank(SD.guildRep || 0).index;
  SD.guildRep = (SD.guildRep || 0) + n;
  const after = guildRank(SD.guildRep);
  if (after.index > before) {
    const g = GUILDS[SD.guild];
    addGold(40 + after.index * 30);
    SFX.play('level');
    toast(`Nova patente em ${g.name}: ${after.name}!`, 'good', `Bônus de ${40 + after.index * 30} ouro.`);
    floatText(P.pos, after.name.toUpperCase(), 'crit', 1.3, 1.6, 1.8);
  }
}
function joinGuild(gid) {
  const g = GUILDS[gid]; if (!g) return;
  if (SD.guild === gid) { toast(`Você já pertence à ${g.name}.`, 'info'); return; }
  const prev = SD.guild;
  SD.guild = gid; SD.guildRep = 0;
  recomputeStats();
  if (P) { FX.ring(P.pos, g.color, 0.6, 5.0, 0.65); FX.pillar(P.pos, g.color, 1.6, 12, 0.8); FX.burst(P.pos, g.color, 16, 4.5, 0.6, 0.8, -2, 1.0); }
  SFX.play('quest'); Engine.shake(0.18, 0.25);
  toast(`Bem-vindo à ${g.name}!`, 'quest', prev ? `Você deixou a ${GUILDS[prev].name}. ${g.perk}` : g.perk);
  UI.updateHotbar(); UI.refreshModal(); saveGame();
}

// ---------- LOJA ----------
const SHOP_CONSUMABLES = ['potion', 'mana', 'potion_big', 'mana_big', 'elixir'];
function shopStock(npc, guildOnly = false) {
  if (guildOnly) {
    const gid = (npc && npc.guildId) || SD.guild;
    return gid && GUILDS[gid] ? [GUILDS[gid].exclusive] : [];
  }
  const out = [];
  for (const id in ITEMS) {
    const it = ITEMS[id];
    if (it.guild) continue;
    if (it.shop || SHOP_CONSUMABLES.includes(id)) out.push(id);
  }
  return out;
}
function buyItem(id, opts = {}) {
  const it = ITEMS[id]; if (!it) return false;
  if (!opts.allowGuild && (!it.shop || it.guild)) return false;
  if (it.guild && SD.guild !== it.guild) { toast(`Exclusivo da guilda ${GUILDS[it.guild].name}.`, 'bad'); SFX.play('blocked'); return false; }
  if ((it.reqLevel || 1) > SD.level) { toast(`Requer nível ${it.reqLevel}.`, 'bad'); SFX.play('blocked'); return false; }
  if (SD.gold < it.price) { toast('Ouro insuficiente.', 'bad'); SFX.play('blocked'); return false; }
  if (!addItem(id, 1)) { toast('Inventário cheio.', 'bad'); SFX.play('blocked'); return false; }
  SD.gold -= it.price;
  SFX.play('coin');
  toast(`Comprou ${itemName(id)}.`, 'good', `-${it.price} ouro`);
  if (P) floatText(P.pos, `-${it.price} 🪙`, 'mana', 0.9, 1.0, 1.5);
  UI.refreshModal(); UI.updateHotbar(); saveGame();
  return true;
}
function sellItem(idx) {
  const slot = SD.inventory[idx]; if (!slot) return false;
  const it = ITEMS[slot.id]; if (!it) return false;
  const price = Math.max(1, Math.floor((it.price || 4) * 0.45));
  slot.qty -= 1; if (slot.qty <= 0) SD.inventory.splice(idx, 1);
  addGold(price); SFX.play('coin');
  toast(`Vendeu ${itemName(it.id)}.`, 'info', `+${price} ouro`);
  UI.refreshModal(); saveGame();
  return true;
}

// ---------- MONTARIAS ----------
function buyOrSelectMount(id) {
  const m = MOUNTS[id]; if (!m) return false;
  if (SD.ownedMounts.includes(id)) {
    setActiveMount(id);
    UI.refreshModal();
    return true;
  }
  if (SD.gold < m.price) { toast('Ouro insuficiente para essa montaria.', 'bad', `Faltam ${m.price - SD.gold} moedas.`); SFX.play('blocked'); return false; }
  SD.gold -= m.price;
  SD.ownedMounts.push(id);
  SD.activeMount = id;
  ensureMountModel(id);
  SFX.play('quest'); SFX.play('mount');
  toast(`${m.name} agora é sua!`, 'good', `Pressione Q para montar. ${m.desc}`);
  if (P) { FX.ring(P.pos, '#ffe4b0', 0.6, 4.2, 0.6); FX.burst(P.pos, '#ffe4b0', 16, 4.5, 0.6, 0.8, -2, 1.0); }
  UI.refreshModal(); saveGame();
  return true;
}

// ---------- DIÁLOGO ----------
function npcGuildId(npc) { return npc.guildId || (npc.village && VILLAGES[npc.village] ? VILLAGES[npc.village].guild : 'astral'); }
function buildDialogue(npc) {
  const gid = npcGuildId(npc);
  const guild = GUILDS[gid];
  const opts = [];
  let text = '';
  if (npc.role === 'quest') {
    const ready = SD.quests.filter(q => { checkQuestReady(q, true); return q.ready; }).length;
    const offer = peekQuest(SD.guild || gid);
    if (ready > 0) {
      text = `Ah, ${npc.name.split(' ')[0]} reconhece seu esforço. ${ready > 1 ? 'Há missões concluídas esperando recompensa' : 'Sua missão está concluída'} — o mundo se lembrará disso.`;
      opts.push({ id: 'claim_ready', label: `Entregar ${ready > 1 ? ready + ' missões concluídas' : 'missão concluída'}`, hint: 'Receber recompensas', special: true });
    } else if (!SD.quests.length) {
      text = `Que o eclipse não apague sua coragem, viajante. Sou ${npc.name}, mensageiro de ${guild.name}.${SD.guild ? '' : ' Una-se a uma guilda para fortalecer suas missões.'} Posso lhe confiar uma tarefa?`;
    } else {
      text = `Sua jornada continua, viajante. ${SD.quests.length >= 3 ? 'Seu diário já está cheio — conclua o que tem em mãos.' : 'Tenho um novo pedido para alguém de confiança.'}`;
    }
    if (SD.quests.length < 3 && ready === 0) {
      opts.push({ id: 'accept', label: `Aceitar: ${offer.title}`, hint: `${questObjectiveText(offer)} · ${offer.xp} XP`, special: true });
    }
    opts.push({ id: 'quests', label: '📜 Abrir diário de missões', hint: `${SD.quests.length}/3 ativas` });
    opts.push({ id: 'close', label: 'Despedir-se', hint: '' });
  } else if (npc.role === 'merchant') {
    text = `Poções, armas e relíquias das quatro regiões! Sou ${npc.name}. Dê uma olhada nas minhas mercadorias — aceito ouro e histórias de coragem.`;
    opts.push({ id: 'shop', label: '🛒 Ver mercadorias', hint: 'Comprar e vender', special: true });
    opts.push({ id: 'close', label: 'Agora não, obrigado(a).', hint: '' });
  } else if (npc.role === 'guild') {
    if (SD.guild === gid) {
      const rep = SD.guildRep || 0, rk = guildRank(rep);
      text = `${guild.motto} Você veste as cores da ${guild.name} com honra, ${rk.name.toLowerCase()}. ${guild.perk}`;
      opts.push({ id: 'guild_shop', label: `Comprar ${itemName(guild.exclusive)}`, hint: `${ITEMS[guild.exclusive].price} ouro`, special: true });
      opts.push({ id: 'close', label: 'Continuar jornada', hint: '' });
    } else {
      const leaving = SD.guild ? `Você deixará a ${GUILDS[SD.guild].name} e sua reputação será reiniciada.` : 'Sua primeira guilda define seu caminho.';
      text = `${guild.motto} Eu sou ${npc.name}, guardião da ${guild.name}. ${guild.desc} ${leaving}`;
      opts.push({ id: 'join_guild:' + gid, label: `${guild.icon} Juramento à ${guild.name}`, hint: guild.perk, special: true });
      opts.push({ id: 'close', label: 'Preciso pensar melhor', hint: '' });
    }
  } else if (npc.role === 'stable') {
    text = `Criaturas leais e velozes para cruzar os quatro reinos. Sou ${npc.name}, domadora de montarias. Escolha sua companheira — pressione Q para montar depois.`;
    for (const id of MOUNT_LIST) {
      const m = MOUNTS[id];
      const owned = SD.ownedMounts.includes(id);
      const active = SD.activeMount === id;
      opts.push({
        id: 'buy_mount:' + id,
        label: `${m.icon} ${owned ? (active ? `Montar ${m.name}` : `Selecionar ${m.name}`) : `Adquirir ${m.name}`}`,
        hint: owned ? `Adquirida · Velocidade ×${m.speed.toFixed(2)}` : `${m.price} ouro · Vel. ×${m.speed.toFixed(2)}`,
        special: SD.gold >= m.price && !owned,
      });
    }
    opts.push({ id: 'close', label: 'Despedir-se', hint: '' });
  }
  return { text, options: opts, guild };
}
function dialogueAction(npc, id) {
  if (!id || id === 'close') { UI.closeModal(); return; }
  if (id === 'shop') { UI.openModal('shop', { npc }); return; }
  if (id === 'quests') { UI.openModal('quests'); return; }
  if (id === 'accept') { acceptQuest(npc); UI.refreshModal(); return; }
  if (id === 'claim_ready') { claimAllReady(); UI.refreshModal(); return; }
  if (id === 'guild_shop') {
    const gid = npcGuildId(npc);
    UI.openModal('shop', { npc: { ...npc, guildId: gid }, guildOnly: true });
    return;
  }
  if (id.startsWith('join_guild:')) { joinGuild(id.split(':')[1]); UI.refreshModal(); return; }
  if (id.startsWith('buy_mount:')) { buyOrSelectMount(id.split(':')[1]); UI.refreshModal(); return; }
}
function openDialogue(npc) {
  UI.openModal('dialogue', { npc });
}

// ---------- ATUALIZAÇÃO PERIÓDICA ----------
let _collectT = 0, _autoSaveT = 0;
function updateSystems(dt) {
  _collectT += dt;
  if (_collectT >= 0.45) { _collectT = 0; refreshCollectQuests(); }
  _autoSaveT += dt;
  if (_autoSaveT >= 25) { _autoSaveT = 0; saveGame(); }
}
