// ===== ECLIPSE: MODAIS — PERSONAGEM, INVENTÁRIO, MISSÕES, MAPA, LOJA, DIÁLOGO =====
Object.assign(UI, {
  openModal(name, arg = null) {
    if (gameState.screen !== 'playing' || !P) return;
    if (this.modal && this.modal.name === 'death' && name !== 'death') return;
    this.modal = { name, arg };
    Input.clear(); Input.lmb = false; Input.rmb = false; Input.dragging = false;
    const layer = $id('modal-layer');
    layer.classList.add('open');
    layer.onclick = e => this.handleModalClick(e);
    layer.innerHTML = this.renderModal();
    this.afterModalRender();
  },
  closeModal(force = false) {
    if (!force && this.modal && this.modal.name === 'death') return;
    this.modal = null;
    const layer = $id('modal-layer');
    if (layer) { layer.classList.remove('open'); layer.innerHTML = ''; layer.onclick = null; }
    Input.clear(); Input.dragging = false;
    if (P && SD && gameState.screen === 'playing' && !P.dead) saveGame();
  },
  isModalOpen() { return !!this.modal; },
  refreshModal() {
    if (!this.modal) return;
    const layer = $id('modal-layer'); if (!layer) return;
    const body = layer.querySelector('.modal-body');
    const scroll = body ? body.scrollTop : 0;
    layer.innerHTML = this.renderModal();
    this.afterModalRender();
    const nb = layer.querySelector('.modal-body'); if (nb) nb.scrollTop = scroll;
  },
  afterModalRender() {
    const layer = $id('modal-layer'); if (!layer) return;
    layer.querySelectorAll('canvas[data-class-icon]').forEach(cv => drawSkillIcon(cv, CLASSES[cv.dataset.classIcon].icon));
    layer.querySelectorAll('canvas[data-skill-class]').forEach(cv => {
      const cls = CLASSES[cv.dataset.skillClass], idx = parseInt(cv.dataset.skillIdx || '0', 10);
      if (cls && cls.skills[idx]) drawSkillIcon(cv, cls.skills[idx].icon);
    });
    layer.querySelectorAll('canvas[data-role-icon]').forEach(cv => {
      const color = cv.dataset.roleColor || '#f6c66b';
      drawSkillIcon(cv, { shape: cv.dataset.roleIcon || 'dawn', color, color2: '#ffffff' });
    });
    if (this.modal && this.modal.name === 'map') this.drawBigMap();
  },

  handleModalClick(e) {
    const actEl = e.target.closest('[data-act]');
    if (actEl) {
      e.preventDefault();
      if (actEl.disabled) return;
      this.handleModalAction(actEl.dataset.act, actEl.dataset.arg || '', actEl);
      return;
    }
    if (e.target.closest('[data-close]')) { this.closeModal(); return; }
    if (e.target.classList && e.target.classList.contains('modal-backdrop')) this.closeModal();
  },

  handleModalAction(act, arg, el) {
    const m = this.modal; if (!m) return;
    switch (act) {
      case 'close': this.closeModal(); break;
      case 'spend-attr': spendAttrPoint(arg); break;
      case 'inv-select': this.invSel = parseInt(arg, 10) || 0; this.refreshModal(); break;
      case 'equip-slot': equipItemFromInv(parseInt(arg, 10)); this.invSel = Math.max(0, Math.min(this.invSel, SD.inventory.length - 1)); break;
      case 'use-item': useInventoryItem(parseInt(arg, 10)); this.invSel = Math.max(0, Math.min(this.invSel, SD.inventory.length - 1)); this.refreshModal(); break;
      case 'unequip': unequipSlot(arg); break;
      case 'claim-quest': claimQuest(arg); break;
      case 'resume': this.closeModal(); break;
      case 'save-now': saveGame(); SFX.play('ui'); toast('Progresso salvo.', 'good', 'Santuário portátil ativado.'); this.refreshModal(); break;
      case 'toggle-audio': toggleAudio(); this.refreshModal(); break;
      case 'to-title': returnToTitle(); break;
      case 'revive': respawnPlayer(); break;
      case 'dialogue-opt': {
        const npc = m.arg && m.arg.npc; if (npc) dialogueAction(npc, arg); break;
      }
      case 'shop-buy': buyItem(arg, { allowGuild: !!(m.arg && (m.arg.guildOnly || m.arg.allowGuild)) }); break;
      case 'shop-sell': sellItem(parseInt(arg, 10)); break;
      case 'shop-back': {
        if (m.arg && m.arg.npc) this.openModal('dialogue', { npc: m.arg.npc });
        else this.closeModal();
        break;
      }
      case 'mount-buy': buyOrSelectMount(arg); break;
      case 'mount-select': setActiveMount(arg); this.refreshModal(); break;
    }
  },

  renderModal() {
    const m = this.modal; if (!m) return '';
    switch (m.name) {
      case 'char': return this.renderChar();
      case 'inv': return this.renderInventory();
      case 'quests': return this.renderQuests();
      case 'map': return this.renderMap();
      case 'pause': return this.renderPause();
      case 'death': return this.renderDeath();
      case 'shop': return this.renderShop(m.arg || {});
      case 'dialogue': return this.renderDialogue(m.arg.npc);
    }
    return '';
  },

  modalHead(title, sub = '', closable = true) {
    return `<div class="modal-head"><h2>${title}</h2>${sub ? `<span class="sub">${sub}</span>` : ''}${closable ? '<button class="modal-close" data-close title="Fechar (Esc)">✕</button>' : ''}</div>`;
  },
  modalWrap(inner, cls = '') {
    return `<div class="modal-backdrop"><div class="modal ${cls}" role="dialog">${inner}</div></div>`;
  },

  // ---------- PERSONAGEM ----------
  renderChar() {
    const cls = CLASSES[SD.classId], S = P.stats, g = SD.guild ? GUILDS[SD.guild] : null;
    const rk = guildRank(SD.guildRep || 0);
    const attrRows = Object.keys(ATTR_INFO).map(k => {
      const a = ATTR_INFO[k];
      return `<div class="attr-row"><span class="an">${a.name}</span><span class="av">${SD.attrs[k] || 0}</span><span class="ad">${a.desc}</span><button class="plus" data-act="spend-attr" data-arg="${k}" ${SD.attrPoints <= 0 ? 'disabled' : ''}>+</button></div>`;
    }).join('');
    const skillRows = cls.skills.map((sk, i) => {
      const locked = skillLocked(i), lvlReq = SKILL_UNLOCK[i];
      return `<div class="skill-row${locked ? ' locked' : ''}"><canvas width="96" height="96" data-skill-class="${SD.classId}" data-skill-idx="${i}"></canvas>
        <div class="sinfo"><b>${esc(sk.name)} ${sk.ult ? '★' : ''}</b><small>${esc(sk.desc)}</small>
        <div class="meta">${locked ? `<span>🔒 Requer nível ${lvlReq}</span>` : ''}<span>${sk.ult ? 'Despertar (carga 100%)' : 'MP ' + sk.mp}</span><span>Recarga ${sk.cd}s</span>${sk.element ? `<span>Elemento: ${sk.element}</span>` : ''}</div></div></div>`;
    }).join('');
    const dmgRed = Math.round(S.def / (S.def + 85) * 100);
    const eq = SD.equipped;
    const eqRow = ['weapon', 'armor', 'ring'].map(slot => {
      const id = eq[slot], it = id ? ITEMS[id] : null;
      return `<div class="equip-slot"><span>${{ weapon: 'Arma', armor: 'Armadura', ring: 'Anel' }[slot]}</span><b>${it ? esc(itemName(id)) : '— vazio —'}</b>${it ? `<div style="font-size:9.5px;color:#9ba6bd;margin-top:2px">${esc(itemStatText(id) || it.desc)}</div><button class="btn small ghost" style="margin-top:5px" data-act="unequip" data-arg="${slot}">Desequipar</button>` : ''}</div>`;
    }).join('');
    const xpNeed = xpForLevel(SD.level), pt = Math.floor((SD.playTime || 0) / 60);
    const guildBlock = g
      ? `<div class="guild-banner" style="border-left:3px solid ${g.color}"><h3>${g.icon} ${esc(g.name)} <span style="font-size:11px;color:${g.color};font-family:var(--sans)">${rk.name}</span></h3><p>${esc(g.motto)}</p><div class="rep-bar"><i style="width:${Math.min(100, rk.next ? (SD.guildRep - GUILD_RANKS[rk.index].min) / (rk.next - GUILD_RANKS[rk.index].min) * 100 : 100)}%;background:${g.color}"></i></div><div class="kv"><span>Reputação</span><b>${SD.guildRep || 0}${rk.next ? ' / ' + rk.next + ' (' + rk.nextName + ')' : ' · Patente máxima'}</b></div><div class="kv"><span>Benefício</span><b style="color:${g.color};font-size:11px">${esc(g.perk)}</b></div></div>`
      : `<div class="panel" style="margin-bottom:9px"><h3>Guilda</h3><p class="small" style="margin:0;color:#cbd2e2">Você ainda não pertence a uma guilda. Procure um <b class="gold">Guardião de Guilda</b> (🛡️) em qualquer vila para receber bênçãos únicas e missões exclusivas.</p></div>`;
    const body = `
      <div class="sheet-head">
        <div class="who"><canvas width="96" height="96" data-class-icon="${SD.classId}"></canvas><div><h3>${esc(cls.name)}</h3><small>${esc(cls.title)} · Nível ${SD.level} · ${rankTitle(SD.level)}</small></div></div>
        <div class="spacer"></div>
        ${SD.attrPoints > 0 ? `<span class="attr-points">✦ ${SD.attrPoints} ponto${SD.attrPoints > 1 ? 's' : ''} de atributo</span>` : ''}
        <span class="chip gold">🪙 ${fmt(SD.gold)}</span>
      </div>
      ${guildBlock}
      <div class="grid2">
        <div class="panel"><h3>Atributos ${SD.attrPoints > 0 ? `<span class="attr-points" style="float:right">${SD.attrPoints} disponíveis</span>` : ''}</h3>${attrRows}</div>
        <div class="panel"><h3>Estatísticas</h3>
          <div class="stat-grid">
            <div class="kv"><span>HP máximo</span><b>${S.maxHp}</b></div>
            <div class="kv"><span>MP máximo</span><b>${S.maxMp}</b></div>
            <div class="kv"><span>Ataque</span><b>${S.atk.toFixed(1)}</b></div>
            <div class="kv"><span>Defesa</span><b>${S.def.toFixed(1)} (${dmgRed}%)</b></div>
            <div class="kv"><span>Crítico</span><b>${Math.round(S.crit * 100)}%</b></div>
            <div class="kv"><span>Dano crítico</span><b>${Math.round(S.critDmg * 100)}%</b></div>
            <div class="kv"><span>Velocidade</span><b>${S.speed.toFixed(1)}</b></div>
            <div class="kv"><span>Dano de habilidades</span><b>+${Math.round(S.skillPct * 100)}%</b></div>
          </div>
          <div style="margin-top:8px"><div class="kv"><span>Experiência</span><b>${fmt(SD.xp)} / ${fmt(xpNeed)}</b></div><div class="bar xp"><i style="width:${clamp(SD.xp / xpNeed * 100, 0, 100)}%"></i></div></div>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><span class="tag">Abates: ${SD.kills || 0}</span><span class="tag">Chefes: ${Object.values(SD.bossesKilled || {}).reduce((a, b) => a + b, 0)}</span><span class="tag">Tempo: ${pt} min</span></div>
        </div>
      </div>
      <div class="panel" style="margin-top:10px"><h3>Equipamento</h3><div class="equip-row" style="margin-top:0">${eqRow}</div></div>
      <div class="panel" style="margin-top:10px"><h3>Habilidades</h3>${skillRows}</div>`;
    return this.modalWrap(this.modalHead('Personagem', 'Atributos, habilidades e legado') + `<div class="modal-body">${body}</div><div class="modal-foot"><span class="small muted">Pressione <b>C</b> para abrir/fechar · <b>Esc</b> para voltar</span></div>`, 'mid');
  },

  // ---------- INVENTÁRIO ----------
  renderInventory() {
    const inv = SD.inventory;
    if (this.invSel >= inv.length) this.invSel = Math.max(0, inv.length - 1);
    if (this.invSel < 0) this.invSel = 0;
    const slotsHtml = [];
    const total = Math.max(20, Math.ceil(inv.length / 5) * 5);
    for (let i = 0; i < total; i++) {
      const s = inv[i];
      if (!s) { slotsHtml.push(`<div class="slot" style="opacity:.28"></div>`); continue; }
      const it = ITEMS[s.id]; if (!it) continue;
      const nm = itemName(s.id);
      slotsHtml.push(`<button class="slot ${it.type}${i === this.invSel ? ' sel' : ''}" data-act="inv-select" data-arg="${i}" title="${esc(nm)}">
        <div class="ico">${esc(it.icon || '?')}</div><div class="iname">${esc(nm)}</div>${s.qty > 1 ? `<span class="qty">${s.qty}</span>` : ''}</button>`);
    }
    const sel = inv[this.invSel], it = sel ? ITEMS[sel.id] : null;
    let detail = `<div class="empty-note">Selecione um item para ver detalhes.</div>`;
    if (sel && it) {
      const chk = canEquip(sel.id);
      const actions = [];
      if (it.slot) {
        actions.push(`<button class="btn primary small" data-act="equip-slot" data-arg="${this.invSel}" ${chk.ok ? '' : 'disabled'}>Equipar</button>`);
        if (!chk.ok) actions.push(`<span class="small rose" style="align-self:center">${esc(chk.msg)}</span>`);
      } else if (it.type === 'consumable' && it.use) {
        actions.push(`<button class="btn primary small" data-act="use-item" data-arg="${this.invSel}">Usar</button>`);
      }
      detail = `<div class="item-detail"><h4>${esc(it.icon || '')} ${esc(itemName(sel.id))}</h4>
        <div class="small gold" style="text-transform:uppercase;letter-spacing:.08em;font-size:10px">${itemTypeLabel(sel.id)}${sel.qty > 1 ? ' · ×' + sel.qty : ''}</div>
        <div class="idesc">${esc(it.desc || '')}</div>
        ${itemStatText(sel.id) ? `<div class="cd-extra">${itemStatEntries(sel.id).map(([k, v]) => `<span class="tag gold">${k} ${v}</span>`).join('')}</div>` : ''}
        ${it.guild ? `<div class="small teal" style="margin-top:6px">${GUILDS[it.guild].icon} Exclusivo de ${GUILDS[it.guild].name}</div>` : ''}
        ${it.reqLevel ? `<div class="small muted" style="margin-top:3px">Nível necessário: ${it.reqLevel}</div>` : ''}
        <div class="item-actions">${actions.join('')}</div>
        <div class="small muted" style="margin-top:6px">Valor de venda: ${Math.max(1, Math.floor((it.price || 4) * 0.45))} 🪙</div>
      </div>`;
    }
    const eqRow = ['weapon', 'armor', 'ring'].map(slot => {
      const id = SD.equipped[slot], eit = id ? ITEMS[id] : null;
      return `<div class="equip-slot"><span>${{ weapon: 'Arma', armor: 'Armadura', ring: 'Anel' }[slot]}</span><b>${eit ? esc(itemName(id)) : '— vazio —'}</b>${eit ? `<div style="font-size:9px;color:#9ba6bd">${esc(itemStatText(id))}</div><button class="btn small ghost" style="margin-top:4px;padding:3px 7px;font-size:10px" data-act="unequip" data-arg="${slot}">Remover</button>` : ''}</div>`;
    }).join('');
    const body = `<div class="inv-layout">
      <div><div class="panel"><h3>Mochila <span style="float:right;color:var(--muted);font-weight:400">${inv.length}/${INV_CAP}</span></h3><div class="inv-grid">${slotsHtml.join('')}</div></div></div>
      <div class="inv-side">${detail}
        <div class="panel"><h3>Equipado</h3><div class="equip-row" style="margin-top:0">${eqRow}</div></div>
        <div class="panel"><h3>Atalhos rápidos</h3><div class="small muted"><b>F</b> — Poção de vida · <b>G</b> — Poção de mana<br>Poções também podem ser usadas aqui.</div></div>
      </div></div>`;
    return this.modalWrap(this.modalHead('Inventário', `${inv.length}/${INV_CAP} espaços · 🪙 ${fmt(SD.gold)}`) + `<div class="modal-body">${body}</div>`, '');
  },

  // ---------- MISSÕES ----------
  renderQuests() {
    const g = SD.guild ? GUILDS[SD.guild] : null;
    let cards = '';
    if (!SD.quests.length) cards = `<div class="empty-note">Nenhuma missão ativa. Procure um <b class="gold">Mensageiro de Missões</b> (❗) em qualquer vila para aceitar novas tarefas.</div>`;
    for (const q of SD.quests) {
      checkQuestReady(q, true);
      const pct = q.need ? clamp(q.have / q.need * 100, 0, 100) : 0;
      const rw = [`<span>+${q.xp} XP</span>`, `<span>+${q.gold} 🪙</span>`, q.rep ? `<span>+${q.rep} reputação</span>` : '', q.item ? `<span>${ITEMS[q.item].icon} ${esc(itemName(q.item))} ×2</span>` : ''].join('');
      const gname = q.guild && GUILDS[q.guild] ? GUILDS[q.guild].name : 'Ordem Astral';
      cards += `<div class="quest-card${q.ready ? ' off' : ''}">
        <div class="qh"><b>${esc(q.title)}</b><span class="qtype ${q.type}">${q.type === 'kill' ? 'Caçada' : 'Coleta'}</span>${q.ready ? '<span class="qtype kill">Pronta!</span>' : ''}</div>
        <p>${esc(q.desc)}</p>
        <div class="small muted">${esc(questObjectiveText(q))} · ${esc(gname)}${q.giver ? ' · ' + esc(questGiverName(q)) : ''}</div>
        <div class="qprog"><i style="width:${pct}%"></i></div>
        <div class="kv" style="padding:0"><span>Progresso</span><b>${q.have} / ${q.need}</b></div>
        <div class="qrewards">${rw}</div>
        ${q.ready ? `<div style="margin-top:8px"><button class="btn primary small" data-act="claim-quest" data-arg="${q.id}">✦ Resgatar recompensa</button></div>` : `<div class="small muted" style="margin-top:7px">${q.type === 'kill' ? 'Derrote os inimigos necessários e volte para resgatar.' : 'Reúna os itens e resgate a recompensa aqui mesmo.'}</div>`}
      </div>`;
    }
    const side = `<div class="panel"><h3>Seu caminho</h3>
      <div class="kv"><span>Missões ativas</span><b>${SD.quests.length} / 3</b></div>
      <div class="kv"><span>Guilda</span><b>${g ? g.icon + ' ' + esc(g.name) : 'Nenhuma'}</b></div>
      <div class="kv"><span>Patente</span><b>${g ? guildRank(SD.guildRep || 0).name : '—'}</b></div>
      <div class="kv"><span>Nível</span><b>${SD.level} · ${rankTitle(SD.level)}</b></div>
      <p class="small muted" style="margin:8px 0 0">Missões de caçada recompensam ao derrotar criaturas. Missões de coleta usam itens da sua mochila. Você pode manter até 3 missões ao mesmo tempo.</p>
    </div><div class="panel" style="margin-top:10px"><h3>Chefes derrotados</h3>
      ${Object.keys(BOSSES).map(k => `<div class="kv"><span>${esc(BOSSES[k].name)}</span><b>${SD.bossesKilled[k] ? '✓ ' + SD.bossesKilled[k] + 'x' : '—'}</b></div>`).join('')}
    </div>`;
    return this.modalWrap(this.modalHead('Diário de Missões', 'Aceite, acompanhe e resgate recompensas') + `<div class="modal-body"><div class="grid2" style="grid-template-columns:minmax(0,1.4fr) minmax(0,.6fr)"><div>${cards}</div><div>${side}</div></div></div>`, '');
  },

  // ---------- MAPA ----------
  renderMap() {
    const legend = `<div class="map-legend"><span><i style="background:#fff6d8"></i>Você</span><span><i style="background:#ffe6a8"></i>Vila</span><span><i style="background:#e8c56a"></i>Chefe dormente</span><span><i style="background:#ff7a61"></i>Chefe desperto</span><span><i style="background:#6aa84f"></i>Aurora</span><span><i style="background:#356357"></i>Sussurros</span><span><i style="background:#9ec4e4"></i>Cristal</span><span><i style="background:#93623f"></i>Cinzas</span></div>`;
    const vlist = Object.keys(VILLAGES).map(id => {
      const v = VILLAGES[id], reg = REGIONS[v.region], g = GUILDS[v.guild];
      const d = P ? Math.round(dist2D(P.pos.x, P.pos.z, v.pos[0], v.pos[1])) : 0;
      return `<div class="sanc"><span style="font-size:16px">🏘️</span><div class="sname"><b>${esc(v.name)}</b><small>${esc(reg.name)} · Nv ${reg.level[0]}–${reg.level[1]} · ${d}m</small></div><span class="tag" style="border-color:${g.color}66;color:${g.color}">${g.icon} ${g.short}</span></div>`;
    }).join('');
    const plist = Object.keys(POIS).map(id => {
      const poi = POIS[id], dead = SD.bossesKilled[poi.boss];
      return `<div class="sanc"><span style="font-size:16px">${dead ? '🏆' : '☠️'}</span><div class="sname"><b>${esc(poi.name)}</b><small>${esc(BOSSES[poi.boss].name)} · Nv ${REGIONS[poi.region].level[1] + 2}${dead ? ' · Derrotado' : ''}</small></div></div>`;
    }).join('');
    const body = `<div class="map-layout"><div><canvas id="big-map" width="640" height="640"></canvas>${legend}</div>
      <div><div class="panel"><h3>Vilas e santuários</h3><div class="sanc-list">${vlist}</div></div>
      <div class="panel" style="margin-top:10px"><h3>Domínios dos chefes</h3><div class="sanc-list">${plist}</div></div>
      <div class="panel" style="margin-top:10px"><h3>Regiões</h3>${Object.keys(REGIONS).map(id => { const r = REGIONS[id]; return `<div class="kv"><span>${esc(r.name)}</span><b>Nv ${r.level[0]}–${r.level[1]}</b></div>`; }).join('')}</div></div></div>`;
    return this.modalWrap(this.modalHead('Mapa dos Quatro Reinos', 'O mundo sob o eclipse') + `<div class="modal-body">${body}</div>`, '');
  },

  drawBigMap() {
    const cv = $id('big-map'); if (!cv) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    const minX = -410, maxX = 440, minZ = -320, maxZ = 430;
    const pad = 28, sx = (W - pad * 2) / (maxX - minX), sz = (H - pad * 2) / (maxZ - minZ), sc = Math.min(sx, sz);
    const ox = (W - (maxX - minX) * sc) / 2, oy = (H - (maxZ - minZ) * sc) / 2;
    const mx = x => ox + (x - minX) * sc, mz = z => oy + (z - minZ) * sc;
    g.clearRect(0, 0, W, H);
    const bg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.7);
    bg.addColorStop(0, '#122033'); bg.addColorStop(1, '#070c15'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // grade
    g.strokeStyle = 'rgba(255,255,255,.045)'; g.lineWidth = 1;
    for (let i = 0; i <= 8; i++) { const p = pad + i * (W - pad * 2) / 8; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); }
    // manchas das regiões
    const regCol = { aurora: ['#6aa84f', '#3c6b3d'], sussurro: ['#356357', '#1d3a3a'], cristal: ['#9ec4e4', '#587aa6'], cinzas: ['#b47a4c', '#5b342b'] };
    for (const id in REGIONS) {
      const r = REGIONS[id], cx = mx(r.center[0]), cy = mz(r.center[1]), rad = r.r * sc * 1.1;
      const cols = regCol[id] || ['#6aa84f', '#3c6b3d'];
      const gr = g.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
      gr.addColorStop(0, cols[0] + 'ee'); gr.addColorStop(0.72, cols[0] + 'aa'); gr.addColorStop(1, cols[1] + '22');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rad, 0, TAU); g.fill();
    }
    // estradas
    g.strokeStyle = 'rgba(238,216,170,.55)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const pts of ROADS) {
      g.beginPath(); pts.forEach((p, i) => { const x = mx(p[0]), y = mz(p[1]); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }); g.stroke();
    }
    // rótulos das regiões
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const id in REGIONS) {
      const r = REGIONS[id];
      g.font = '700 15px Georgia, serif'; g.fillStyle = 'rgba(255,246,227,.78)';
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3;
      g.strokeText(r.name, mx(r.center[0]), mz(r.center[1]) - 24); g.fillText(r.name, mx(r.center[0]), mz(r.center[1]) - 24);
      g.font = '600 11px Trebuchet MS, sans-serif'; g.fillStyle = 'rgba(255,255,255,.55)';
      g.fillText(`Nv ${r.level[0]}–${r.level[1]}`, mx(r.center[0]), mz(r.center[1]) - 7);
    }
    // POIs
    for (const pid in POIS) {
      const poi = POIS[pid], x = mx(poi.pos[0]), y = mz(poi.pos[1]);
      const alive = world.pois.find(p => p.id === pid);
      const danger = alive && alive.spawned && alive.bossRef && !alive.bossRef.dead;
      g.fillStyle = danger ? '#ff7a61' : '#e8c56a';
      g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#fff3d8'; g.font = '700 10px Trebuchet MS, sans-serif';
      g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 2.5;
      g.strokeText(poi.name, x, y + 18); g.fillText(poi.name, x, y + 18);
    }
    // vilas
    for (const vid in VILLAGES) {
      const v = VILLAGES[vid], x = mx(v.pos[0]), y = mz(v.pos[1]);
      g.fillStyle = '#ffe6a8'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill();
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#5b3d28'; g.fillRect(x - 4.5, y - 3, 9, 7);
      g.fillStyle = '#c4573f'; g.beginPath(); g.moveTo(x - 7, y - 3); g.lineTo(x, y - 10); g.lineTo(x + 7, y - 3); g.fill();
      g.fillStyle = '#fff7e6'; g.font = '700 11.5px Trebuchet MS, sans-serif';
      g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 3;
      g.strokeText(v.name, x, y + 21); g.fillText(v.name, x, y + 21);
    }
    // jogador
    if (P) {
      const x = mx(P.pos.x), y = mz(P.pos.z);
      const pulse = 15 + Math.sin(Engine.time * 4) * 3;
      const gr = g.createRadialGradient(x, y, 1, x, y, pulse * 1.6); gr.addColorStop(0, 'rgba(255,246,216,.7)'); gr.addColorStop(1, 'rgba(255,246,216,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, pulse * 1.6, 0, TAU); g.fill();
      g.save(); g.translate(x, y); g.rotate(Math.PI - P.yaw);
      g.fillStyle = '#fff6d8'; g.strokeStyle = '#2b1d0d'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(0, -14); g.lineTo(9, 10); g.lineTo(0, 5.5); g.lineTo(-9, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
    }
    // rosa dos ventos
    g.save(); g.translate(W - 42, 42); g.fillStyle = 'rgba(11,16,28,.8)'; g.strokeStyle = 'rgba(246,198,107,.6)'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#f6c66b'; g.beginPath(); g.moveTo(0, -16); g.lineTo(5, 0); g.lineTo(0, 5); g.lineTo(-5, 0); g.fill();
    g.fillStyle = '#fff3d8'; g.font = '700 10px Trebuchet MS'; g.textAlign = 'center'; g.fillText('N', 0, -27); g.restore();
    // moldura
    g.strokeStyle = 'rgba(246,198,107,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
  },

  // ---------- PAUSA / MORTE ----------
  renderPause() {
    const audioOn = gameState.settings.audio;
    const pt = Math.floor((SD.playTime || 0) / 60);
    const body = `<div class="grid2"><div class="panel"><h3>Jornada</h3>
        <div class="kv"><span>Classe</span><b>${esc(CLASSES[SD.classId].name)}</b></div>
        <div class="kv"><span>Nível</span><b>${SD.level} · ${rankTitle(SD.level)}</b></div>
        <div class="kv"><span>Guilda</span><b>${SD.guild ? GUILDS[SD.guild].icon + ' ' + esc(GUILDS[SD.guild].name) : 'Nenhuma'}</b></div>
        <div class="kv"><span>Ouro</span><b>🪙 ${fmt(SD.gold)}</b></div>
        <div class="kv"><span>Tempo de jogo</span><b>${pt} min</b></div>
        <div style="display:flex;flex-direction:column;gap:7px;margin-top:11px">
          <button class="btn primary wide" data-act="resume">▶ Continuar</button>
          <button class="btn wide" data-act="save-now">💾 Salvar progresso</button>
          <button class="btn ghost wide" data-act="toggle-audio">${audioOn ? '🔊 Som: Ligado' : '🔇 Som: Desligado'}</button>
          <button class="btn danger wide" data-act="to-title">🏠 Voltar ao título</button>
        </div></div>
      <div class="panel"><h3>Controles</h3><div class="help-list">
        <b>WASD</b> / setas — mover<br><b>Mouse</b> (arrastar) — girar câmera · <b>Roda</b> — zoom<br><b>Clique</b> / <b>J</b> — ataque básico<br><b>1–4</b> — habilidades (4 = Despertar com carga 100%)<br><b>Espaço</b> — esquiva com invulnerabilidade<br><b>Shift</b> — correr · <b>Q</b> — montar/desmontar<br><b>E</b> — interagir com NPCs e santuários<br><b>F</b> / <b>G</b> — poção de vida / mana<br><b>C</b> personagem · <b>I</b> inventário · <b>L</b> missões · <b>M</b> mapa<br><b>Esc</b> — pausar / fechar janelas
      </div><div class="panel" style="margin-top:10px"><h3>Dica</h3><p class="small muted" style="margin:0">Respeite o nível das regiões: Aurora (1–4), Sussurros (4–8), Cristal (8–12) e Cinzas (12–16). Derrote chefes para ganhar reputação e recompensas raras.</p></div></div></div>`;
    return this.modalWrap(this.modalHead('Jogo Pausado', 'O tempo aguarda por você') + `<div class="modal-body">${body}</div>`, 'mid');
  },

  renderDeath() {
    const body = `<div style="text-align:center;padding:12px 4px 4px"><div style="font-size:46px;margin-bottom:4px">☾</div>
      <h3 style="font-family:var(--serif);font-size:24px;margin:0 0 6px">A escuridão o envolveu…</h3>
      <p class="small" style="color:#cfd5e4;max-width:440px;margin:0 auto 12px">Mas a aurora ainda não desistiu de você. O santuário mais próximo guarda sua chama — desperte e continue a jornada. Você perderá 10% do ouro.</p>
      <div class="grid2" style="max-width:420px;margin:0 auto 4px;text-align:left">
        <div class="panel"><div class="kv"><span>Nível</span><b>${SD.level}</b></div><div class="kv"><span>Ouro atual</span><b>🪙 ${fmt(SD.gold)}</b></div></div>
        <div class="panel"><div class="kv"><span>Ouro após despertar</span><b>🪙 ${fmt(Math.floor(SD.gold * 0.9))}</b></div><div class="kv"><span>Chefes derrotados</span><b>${Object.values(SD.bossesKilled || {}).reduce((a, b) => a + b, 0)}</b></div></div>
      </div></div>`;
    return `<div class="modal-backdrop"><div class="modal narrow"><div class="modal-head"><h2>Você caiu em batalha</h2></div><div class="modal-body">${body}</div><div class="modal-foot" style="justify-content:center"><button class="btn primary" data-act="revive" style="min-width:240px">✨ Despertar no santuário</button></div></div></div>`;
  },

  // ---------- LOJA ----------
  renderShop(arg) {
    const npc = arg.npc || { name: 'Mercador', role: 'merchant' };
    const guildOnly = !!arg.guildOnly;
    const stock = shopStock(npc, guildOnly);
    let rows = '';
    for (const id of stock) {
      const it = ITEMS[id];
      if (!it) continue;
      const lvlBlock = (it.reqLevel || 1) > SD.level;
      const poor = SD.gold < it.price;
      const full = SD.inventory.length >= INV_CAP && !(it.stack && countItem(id) > 0);
      const sub = [itemStatText(id), it.desc || ''].filter(Boolean).join(' · ');
      rows += `<div class="shop-item"><div class="si-ico ${it.type}">${esc(it.icon || '?')}</div>
        <div class="si-info"><b>${esc(itemName(id))}${it.guild ? ` <span class="tag" style="padding:1px 5px;font-size:9px">${GUILDS[it.guild].short}</span>` : ''}</b><small>${esc(sub)}</small></div>
        <div class="si-price"><b>${it.price} 🪙</b>${it.reqLevel ? `<s style="text-decoration:none;color:${lvlBlock ? '#ff8b82' : '#9ba6bd'}">Nv ${it.reqLevel}</s>` : ''}</div>
        <button class="si-buy" data-act="shop-buy" data-arg="${id}" ${poor || lvlBlock || full ? 'disabled' : ''}>${lvlBlock ? 'Bloqueado' : poor ? 'Sem ouro' : 'Comprar'}</button></div>`;
    }
    if (!rows) rows = `<div class="empty-note">Nenhum item disponível.</div>`;
    let sellRows = '';
    for (let i = 0; i < SD.inventory.length; i++) {
      const slot = SD.inventory[i], it = ITEMS[slot.id]; if (!it) continue;
      const price = Math.max(1, Math.floor((it.price || 4) * 0.45));
      sellRows += `<div class="shop-item"><div class="si-ico ${it.type}">${esc(it.icon || '?')}</div>
        <div class="si-info"><b>${esc(itemName(slot.id))}${slot.qty > 1 ? ' ×' + slot.qty : ''}</b><small>${esc(itemStatText(slot.id) || it.desc || '')}</small></div>
        <div class="si-price"><b>+${price} 🪙</b></div>
        <button class="si-buy" data-act="shop-sell" data-arg="${i}">Vender</button></div>`;
    }
    if (!sellRows) sellRows = `<div class="empty-note">Sua mochila está vazia.</div>`;
    const title = guildOnly ? `Relíquias — ${GUILDS[npcGuildId(npc)].name}` : 'Mercado de ' + esc(npc.name);
    const body = `<div class="shop-cols">
      <div class="shop-col"><h4>${guildOnly ? 'Loja da guilda' : 'À venda'}</h4><div class="shop-list">${rows}</div></div>
      <div class="shop-col"><h4>Vender da mochila</h4><div class="shop-list">${sellRows}</div></div>
    </div>`;
    const foot = `<span class="chip gold">🪙 ${fmt(SD.gold)}</span><span class="small muted">Compre e venda com segurança — itens equipados não aparecem na lista de venda.</span><span style="flex:1"></span><button class="btn small" data-act="shop-back">Voltar</button><button class="btn small ghost" data-close>Fechar</button>`;
    return this.modalWrap(this.modalHead(title, guildOnly ? 'Exclusivo para membros' : 'Mercador viajante') + `<div class="modal-body">${body}</div><div class="modal-foot">${foot}</div>`, 'mid');
  },

  // ---------- DIÁLOGO ----------
  renderDialogue(npc) {
    if (!npc) return '';
    const d = buildDialogue(npc);
    const info = NPC_ROLE_INFO[npc.role] || { label: '', color: '#f6c66b', icon: 'dawn' };
    const color = d.guild ? d.guild.color : info.color;
    const opts = d.options.map(o => `<button class="dlg-opt${o.special ? ' special' : ''}" data-act="dialogue-opt" data-arg="${esc(o.id)}"><span>${esc(o.label)}</span>${o.hint ? `<small>${esc(o.hint)}</small>` : ''}</button>`).join('');
    return `<div class="modal-backdrop"><div class="dlg-paper" role="dialog">
      <div class="dlg-top"><div class="dlg-portrait"><canvas width="96" height="96" data-role-icon="${info.icon}" data-role-color="${color}"></canvas></div>
        <div class="dlg-who"><b>${esc(npc.name)}</b><small>${esc(npc.label)}${d.guild ? ' · ' + esc(d.guild.name) : ''}</small></div>
        <span style="flex:1"></span><span class="chip">${esc(VILLAGES[npc.village].name)}</span></div>
      <div class="dlg-text">${esc(d.text)}</div>
      <div class="dlg-actions">${opts}</div>
    </div></div>`;
  },
});

// Montarias em modal próprio (atalho opcional via interface)
UI.renderMounts = function () {
  const cards = MOUNT_LIST.map(id => {
    const m = MOUNTS[id], owned = SD.ownedMounts.includes(id), active = SD.activeMount === id;
    return `<div class="shop-item"><div class="si-ico consumable" style="font-size:20px">${m.icon}</div><div class="si-info"><b>${esc(m.name)} ${active ? '<span class="tag gold">Ativa</span>' : ''}</b><small>${esc(m.desc)}</small><small>Velocidade ×${m.speed.toFixed(2)}</small></div><div class="si-price"><b>${owned ? 'Adquirida' : m.price + ' 🪙'}</b></div><button class="si-buy" data-act="mount-buy" data-arg="${id}" ${!owned && SD.gold < m.price ? 'disabled' : ''}>${owned ? 'Selecionar' : 'Comprar'}</button></div>`;
  }).join('');
  return UI.modalWrap(UI.modalHead('Montarias', 'Pressione Q para montar') + `<div class="modal-body"><div class="shop-list">${cards}</div></div>`, 'narrow');
};
