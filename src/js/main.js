// ===== ECLIPSE: INICIALIZAÇÃO, CICLO DE JOGO E TRANSIÇÕES =====
let _lastFrame = 0;
let _titleAngle = 0.6;

function normalizeLoadedSave(raw) {
  const classId = raw && CLASSES[raw.classId] ? raw.classId : 'espadachim';
  const base = newSave(classId);
  if (!raw) return base;
  const s = Object.assign(base, raw);
  s.classId = classId;
  s.attrs = Object.assign({ for: 0, vit: 0, agi: 0, int: 0 }, raw.attrs || {});
  s.equipped = Object.assign({ weapon: 'arma_0', armor: 'arm_0', ring: null }, raw.equipped || {});
  for (const slot of ['weapon', 'armor', 'ring']) {
    const id = s.equipped[slot];
    if (id && (!ITEMS[id] || ITEMS[id].slot !== slot)) s.equipped[slot] = slot === 'weapon' ? 'arma_0' : slot === 'armor' ? 'arm_0' : null;
  }
  s.inventory = Array.isArray(raw.inventory) ? raw.inventory.filter(x => x && ITEMS[x.id] && x.qty > 0) : base.inventory;
  s.ownedMounts = Array.isArray(raw.ownedMounts) ? raw.ownedMounts.filter(id => MOUNTS[id]) : [];
  if (s.activeMount && !s.ownedMounts.includes(s.activeMount)) s.activeMount = s.ownedMounts[0] || null;
  s.quests = Array.isArray(raw.quests) ? raw.quests.filter(q => q && q.id && q.target) : [];
  s.bossesKilled = raw.bossesKilled && typeof raw.bossesKilled === 'object' ? raw.bossesKilled : {};
  s.level = Math.max(1, Math.floor(Number(s.level) || 1));
  s.xp = Math.max(0, Number(s.xp) || 0);
  s.gold = Math.max(0, Number(s.gold) || 0);
  s.attrPoints = Math.max(0, Math.floor(Number(s.attrPoints) || 0));
  s.guild = s.guild && GUILDS[s.guild] ? s.guild : null;
  s.pos = Array.isArray(s.pos) && s.pos.length >= 2 && isFinite(s.pos[0]) && isFinite(s.pos[1]) ? s.pos : base.pos;
  s.tutorial = clamp(Math.floor(Number(s.tutorial) || 0), 0, TUTORIAL_HINTS.length);
  return s;
}

function cleanupSession() {
  clearTimers();
  Input.clear(); Input.dragging = false; Input.lmb = false; Input.rmb = false;
  if (typeof resetCombat === 'function') resetCombat();
  FX.clear();
  if (P) {
    if (P.model) Engine.scene.remove(P.model);
    if (P.mountModel) Engine.scene.remove(P.mountModel);
  }
  if (window.__ECLIPSE) { /* referências via getters */ }
  P = null; SD = null; PlayerGlobal.P = null;
  _collectT = 0; _autoSaveT = 0;
}

function seedStarterEnemies() {
  // criaturas nos arredores de Lumen para ação imediata
  const spots = [
    ['slime', 56, 124, 1], ['slime', 14, 128, 1], ['wolf', 62, 142, 2],
  ];
  for (const [key, x, z, lvl] of spots) {
    try { spawnEnemy(key, x, z, { level: lvl, noElite: true }); } catch (e) { console.warn('spawn inicial', e); }
  }
}

function startNewGame(classId) {
  if (!CLASSES[classId]) classId = 'espadachim';
  cleanupSession();
  const save = normalizeLoadedSave(newSave(classId));
  gameState.screen = 'playing';
  createPlayerEntity(save);
  UI.onStartPlaying();
  seedStarterEnemies();
  spawnTimer = 1.2;
  saveGame();
  SFX.play('quest');
  setTimeout(() => { if (P && !P.dead && SD) toast(`Bem-vindo(a) a Eclipse, ${CLASSES[SD.classId].name}!`, 'quest', 'Explore, cace monstros e siga as missões dos mensageiros.'); }, 1200);
}

function continueGame() {
  const data = readSave();
  if (!data) { toast('Nenhum jogo salvo encontrado.', 'info'); return; }
  cleanupSession();
  if (typeof data.audio === 'boolean') { gameState.settings.audio = data.audio; SFX.on = data.audio; }
  const save = normalizeLoadedSave(data.save);
  gameState.screen = 'playing';
  createPlayerEntity(save);
  UI.onStartPlaying();
  UI.updateAudioLabels();
  saveGame();
  toast('Jornada retomada.', 'quest', `${CLASSES[SD.classId].name} · Nível ${SD.level} · ${fmt(SD.gold)} de ouro`);
  setTimeout(() => { if (P && !P.dead && SD) toast('Bem-vindo(a) de volta!', 'info', SD.guild ? `Sua guilda: ${GUILDS[SD.guild].name}` : 'Procure um guardião de guilda (🛡️) em qualquer vila.'); }, 1500);
}

function returnToTitle() {
  if (gameState.screen === 'playing') saveGame();
  cleanupSession();
  gameState.screen = 'title';
  UI.stopPlaying();
  $id('title-screen').classList.remove('hidden');
  UI.updateContinueButton();
  Engine.setAtmosphere('aurora');
  Engine.camInit = false;
  _titleAngle = 0.55;
}

function toggleAudio() {
  gameState.settings.audio = !gameState.settings.audio;
  SFX.on = gameState.settings.audio;
  UI.updateAudioLabels();
  if (gameState.settings.audio) { SFX.init(); SFX.play('ui'); }
  if (gameState.screen === 'playing') saveGame();
  if (UI.modal && (UI.modal.name === 'pause')) UI.refreshModal();
}

function updateTitleCamera(dt) {
  const t = Engine.time;
  const cx = 30, cz = 98, rad = 64;
  _titleAngle += dt * 0.035;
  const x = cx + Math.cos(_titleAngle) * rad, z = cz + Math.sin(_titleAngle) * rad;
  const y = terrainHeight(x, z) + 21 + Math.sin(t * 0.25) * 2.0;
  Engine.camera.position.set(x, y, z);
  const ty = terrainHeight(34, 96) + 8.0;
  Engine.camera.lookAt(34, ty, 96);
  Engine.camTarget.set(34, ty, 96);
  Engine.camYawUsed = 0;
}

let _errorShown = false;
function showFatalError(err) {
  if (_errorShown) return; _errorShown = true;
  console.error('ECLIPSE erro fatal:', err);
  const lt = $id('loading-text');
  if (lt) lt.textContent = 'Não foi possível iniciar o mundo: ' + (err && err.message ? err.message : String(err));
}

function gameLoop(now) {
  requestAnimationFrame(gameLoop);
  const dt = Math.min(0.05, Math.max(0.0001, (now - _lastFrame) / 1000));
  _lastFrame = now;
  try {
    Engine.time += dt;
    if (gameState.screen === 'playing' && P) {
      const modalOpen = UI.isModalOpen();
      if (!modalOpen) {
        updateTimers(dt);
        updatePlayer(dt);
        updateEnemies(dt);
        updateProjectiles(dt);
        updateSpawns(dt);
        updateWorld(dt, P.pos);
        updateSystems(dt);
        FX.update(dt);
      }
      Engine.updateAtmosphere(dt);
      Engine.updateCamera(dt);
      UI.update(dt);
    } else if (gameState.screen === 'title') {
      updateWorld(dt, null);
      Engine.updateAtmosphere(dt);
      updateTitleCamera(dt);
      FX.update(dt);
    } else {
      Engine.updateAtmosphere(dt);
    }
    Engine.render();
  } catch (err) { showFatalError(err); }
}

function boot() {
  try {
    Engine.init($id('game-root'));
    Input.init();
    FX.init();
    buildWorld();
    UI.init();
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
    Engine.setAtmosphere('aurora');
    Engine.time = 0;
    updateWorld(0.016, null);
    updateTitleCamera(0);

    window.addEventListener('beforeunload', () => { if (gameState.screen === 'playing') saveGame(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && gameState.screen === 'playing') saveGame(); });

    window.__ECLIPSE = {
      get P() { return P; }, get SD() { return SD; }, get enemies() { return enemies; },
      get projectiles() { return projectiles; }, get gameState() { return gameState; },
      get activeBoss() { return activeBoss; },
      Engine, Input, UI, world, FX, CLASSES, ITEMS, GUILDS, MOUNTS, REGIONS, VILLAGES, POIS,
      startNewGame, continueGame, returnToTitle, toggleAudio, basicAttack, useSkill, doDodge, interactNearest,
      spawnEnemy, damagePlayer, grantXp, addItem, equipItemFromInv, acceptQuest: () => acceptQuest(world.npcs.find(n => n.role === 'quest')),
      openDialogue, teleport(x, z) { if (P) { P.pos.set(x, terrainHeight(x, z), z); Engine.camInit = false; } },
    };

    // Aquece alguns quadros antes de revelar o título, evitando tela em branco.
    let warmFrames = 0;
    const warm = () => {
      try {
        updateWorld(0.016, null);
        Engine.updateAtmosphere(0.016);
        updateTitleCamera(0.016);
        Engine.render();
      } catch (err) { showFatalError(err); return; }
      warmFrames++;
      if (warmFrames < 3) { requestAnimationFrame(warm); return; }
      $id('loading').classList.add('done');
      setTimeout(() => { const l = $id('loading'); if (l) l.remove(); }, 600);
      $id('title-screen').classList.remove('hidden');
      UI.updateContinueButton();
      _lastFrame = performance.now();
      requestAnimationFrame(gameLoop);
    };
    requestAnimationFrame(warm);
  } catch (err) { showFatalError(err); }
}

boot();
