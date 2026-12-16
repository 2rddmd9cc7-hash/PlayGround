// ===== ECLIPSE: MODELOS DE MONSTROS E CHEFES =====
function buildSlimeModel() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  add(body, Geo.sphere, GLASS('#62e2b4', 0.74), 0, 0.55, 0, 0.72, 0.52, 0.72);
  add(body, Geo.sphere, GLASS('#bff7e4', 0.5), -0.2, 0.72, 0.1, 0.3, 0.22, 0.3);
  add(body, Geo.sphere, BASIC('#fff0a0', 0.6), 0, 0.48, 0, 0.3, 0.24, 0.3);
  for (const sx of [-1, 1]) {
    add(body, Geo.sphere, BASIC('#1c2333'), sx * 0.22, 0.64, 0.58, 0.075, 0.105, 0.045);
    add(body, Geo.sphere, BASIC('#ffffff'), sx * 0.2, 0.68, 0.615, 0.028, 0.035, 0.02);
    add(body, Geo.sphere, GLASS('#ff8fb5', 0.7), sx * 0.4, 0.48, 0.48, 0.08, 0.05, 0.05);
  }
  add(body, Geo.box, BASIC('#1c2333'), 0, 0.5, 0.69, 0.1, 0.025, 0.03);
  // gotas flutuantes
  const drops = [];
  for (let i = 0; i < 3; i++) { const d = add(body, Geo.sphere, GLASS('#8ff2d0', 0.65), 0.6 - i * 0.55, 0.95 + i * 0.12, -0.2 + i * 0.2, 0.08, 0.1, 0.08); drops.push(d); }
  root.add(blobShadow(0.72));
  root.userData = { parts: { body, drops }, animType: 'slime', height: 1.1 };
  return root;
}

function buildGolemModel(isBoss, element) {
  const stone = element === 'ice' || isBoss && element === 'ice' ? '#9fc4e6' : '#a98663';
  const dark = shade(stone, -0.14), light = shade(stone, 0.12);
  const glow = element === 'ice' ? '#a8efff' : '#7fe8c8';
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  // pernas
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.34, 1.0, 0); legR.position.set(0.34, 1.0, 0); body.add(legL, legR);
  for (const leg of [legL, legR]) {
    add(leg, Geo.dodeca, dark, 0, -0.42, 0, 0.34, 0.46, 0.38);
    add(leg, Geo.box, stone, 0, -0.86, 0.1, 0.46, 0.26, 0.62);
  }
  // tronco
  add(body, Geo.dodeca, stone, 0, 1.55, 0, 0.8, 0.8, 0.62);
  add(body, Geo.dodeca, light, 0, 1.82, 0.22, 0.56, 0.42, 0.42);
  add(body, Geo.octa, BASIC(glow), 0, 1.55, 0.62, 0.2, 0.3, 0.14);
  glowSprite(body, glow, 1.8, 0, 1.55, 0.68, 0.8);
  // ombros e braços
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.95, 1.95, 0); armR.position.set(0.95, 1.95, 0); body.add(armL, armR);
  for (const [arm, sx] of [[armL, -1], [armR, 1]]) {
    add(arm, Geo.dodeca, light, sx * 0.06, 0.02, 0, 0.44, 0.4, 0.44);
    add(arm, Geo.dodeca, stone, 0, -0.48, 0, 0.36, 0.5, 0.38);
    add(arm, Geo.dodeca, dark, 0, -1.08, 0.06, 0.46, 0.46, 0.48);
    add(arm, Geo.octa, BASIC(glow), sx * 0.1, -0.5, 0.32, 0.09, 0.12, 0.06);
  }
  // cabeça
  const headG = new THREE.Group(); headG.position.set(0, 2.5, 0.05); body.add(headG);
  add(headG, Geo.box, stone, 0, 0, 0, 0.62, 0.5, 0.56);
  add(headG, Geo.box, dark, 0, 0.12, 0.18, 0.7, 0.16, 0.3, 0.12, 0, 0);
  for (const sx of [-1, 1]) {
    add(headG, Geo.box, BASIC(glow), sx * 0.17, -0.02, 0.29, 0.13, 0.07, 0.04);
    glowSprite(headG, glow, 0.55, sx * 0.17, -0.02, 0.32, 0.75);
  }
  add(headG, Geo.box, dark, 0, -0.19, 0.25, 0.26, 0.06, 0.08);
  // cristais nas costas
  for (let i = 0; i < 4; i++) {
    const cr = add(body, Geo.octa, GLASS(glow, 0.85), (i - 1.5) * 0.28, 2.15 + (i % 2) * 0.18, -0.42, 0.14, 0.34, 0.14, -0.35, 0, (i - 1.5) * 0.25);
    glowSprite(body, glow, 0.9, cr.position.x, cr.position.y, cr.position.z, 0.45);
  }
  root.add(blobShadow(1.2));
  root.userData = { parts: { body, legL, legR, armL, armR, headG }, animType: 'golem', height: 2.9 };
  return root;
}

function buildWispModel() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const core = add(body, Geo.octa, BASIC('#d8fbff'), 0, 1.5, 0, 0.26, 0.42, 0.26);
  add(body, Geo.sphere, GLASS('#8fe4ff', 0.4), 0, 1.5, 0, 0.46, 0.5, 0.46);
  glowSprite(body, '#9feaff', 3.2, 0, 1.5, 0, 0.85);
  const crown = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU;
    const c = add(body, Geo.cone, GLASS('#c8f6ff', 0.85), Math.cos(a) * 0.34, 1.72 + (i % 2) * 0.1, Math.sin(a) * 0.34, 0.07, 0.34, 0.07, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
    crown.push(c);
  }
  const orbit = [];
  for (let i = 0; i < 3; i++) { const o = add(body, Geo.octa, BASIC('#e8fdff'), 0, 1.5, 0, 0.09, 0.15, 0.09); orbit.push(o); }
  for (const sx of [-1, 1]) add(body, Geo.sphere, BASIC('#1a3a5c'), sx * 0.11, 1.52, 0.25, 0.05, 0.08, 0.03);
  root.add(blobShadow(0.5, 0.2));
  root.userData = { parts: { body, core, orbit, crown, wings: [] }, animType: 'wisp', height: 2.0 };
  return root;
}

function buildSpiderModel() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  add(body, Geo.sphere, TOON('#342a52'), 0, 0.72, -0.42, 0.62, 0.52, 0.72);
  add(body, Geo.sphere, TOON('#2a2242'), 0, 0.68, 0.28, 0.42, 0.34, 0.42);
  add(body, Geo.octa, BASIC('#d98cff'), 0, 0.96, -0.62, 0.16, 0.24, 0.08);
  glowSprite(body, '#b56cff', 1.4, 0, 0.95, -0.6, 0.55);
  for (let i = 0; i < 3; i++) add(body, Geo.torus, TOON('#5a4a86'), 0, 0.6 + i * 0.02, -0.9 + i * 0.26, 0.5 - i * 0.05, 0.5 - i * 0.05, 0.5 - i * 0.05, Math.PI / 2);
  // olhos
  const eyeC = '#ff5a7a';
  for (const [ex, ey, ez, es] of [[-0.16, 0.8, 0.6, 0.075], [0.16, 0.8, 0.6, 0.075], [-0.07, 0.86, 0.65, 0.05], [0.07, 0.86, 0.65, 0.05], [-0.28, 0.76, 0.52, 0.045], [0.28, 0.76, 0.52, 0.045]]) {
    add(body, Geo.sphere, BASIC(eyeC), ex, ey, ez, es, es, es * 0.6);
  }
  glowSprite(body, eyeC, 0.9, 0, 0.82, 0.62, 0.55);
  // presas
  for (const sx of [-1, 1]) add(body, Geo.cone, TOON('#e6dcf5'), sx * 0.11, 0.48, 0.68, 0.045, 0.24, 0.045, 2.6, 0, 0);
  // patas
  const legs = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 4; i++) {
      const z = 0.42 - i * 0.3;
      const pivot = new THREE.Group(); pivot.position.set(side * 0.34, 0.68, z); body.add(pivot);
      pivot.rotation.x = (i - 1.5) * 0.16;
      const upper = new THREE.Group(); upper.rotation.z = side * 1.05; pivot.add(upper);
      add(upper, Geo.box, TOON('#3a2f5c'), 0, -0.32, 0, 0.075, 0.66, 0.075);
      scalarJoint(upper, 0, -0.62, 0);
      const lower = new THREE.Group(); lower.position.set(0, -0.62, 0); lower.rotation.z = -side * 1.75; upper.add(lower);
      add(lower, Geo.box, TOON('#4a3d70'), 0, -0.34, 0, 0.06, 0.72, 0.06);
      add(lower, Geo.cone, TOON('#6a5a9c'), 0, -0.74, 0, 0.05, 0.16, 0.05, Math.PI, 0, 0);
      legs.push({ pivot, upper, lower, side, i });
    }
  }
  root.add(blobShadow(0.95, 0.3));
  root.userData = { parts: { body, legs }, animType: 'spider', height: 1.3 };
  return root;
}
// pequeno marcador auxiliar (mantém hierarquia legível)
function scalarJoint(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

function buildScorpionModel() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const c1 = TOON('#8f4a38'), c2 = TOON('#b8664a'), c3 = '#e0a06a';
  add(body, Geo.sphere, c1, 0, 0.62, 0.22, 0.5, 0.34, 0.55);
  add(body, Geo.sphere, c2, 0, 0.66, -0.38, 0.55, 0.4, 0.6);
  add(body, Geo.capsule, TOON('#6e3a2c'), 0, 0.62, -0.55, 0.42, 0.28, 0.32, Math.PI / 2);
  for (let i = 0; i < 3; i++) add(body, Geo.box, c2, 0, 0.98 - i * 0.02, -0.15 - i * 0.28, 0.62 - i * 0.08, 0.07, 0.12);
  // olhos
  for (const [ex, ez] of [[-0.14, 0.6], [0.14, 0.6], [-0.25, 0.5], [0.25, 0.5]]) add(body, Geo.sphere, BASIC('#ffdd7a'), ex, 0.8, ez, 0.055, 0.055, 0.04);
  glowSprite(body, '#ffb24a', 0.8, 0, 0.8, 0.6, 0.5);
  // cauda
  const tail = [];
  let prev = new THREE.Group(); prev.position.set(0, 0.86, -0.86); body.add(prev);
  const segs = [[0, 0.35, -0.08, 0.22], [0, 0.34, 0.14, 0.2], [0, 0.26, 0.24, 0.17], [0, 0.1, 0.3, 0.14]];
  for (const [x, y, z, r] of segs) {
    const g = new THREE.Group(); g.position.set(x, y, z); prev.add(g);
    add(g, Geo.sphere, c2, 0, 0, 0, r, r, r * 1.15);
    add(g, Geo.cone, c1, 0, r * 0.5, 0, r * 0.4, r * 0.9, r * 0.4);
    tail.push(g); prev = g;
  }
  add(prev, Geo.cone, BASIC('#ffb24a'), 0, 0.12, 0.34, 0.09, 0.36, 0.09, 1.5, 0, 0);
  glowSprite(prev, '#ff9a3c', 0.9, 0, 0.1, 0.42, 0.75);
  // garras
  const claws = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * 0.42, 0.58, 0.5); body.add(arm);
    add(arm, Geo.box, c1, side * 0.16, 0.06, 0.14, 0.13, 0.13, 0.5, 0.2, side * -0.4, 0);
    add(arm, Geo.sphere, c2, side * 0.32, 0.08, 0.46, 0.2, 0.17, 0.3);
    add(arm, Geo.cone, c3, side * 0.22, 0.08, 0.75, 0.08, 0.3, 0.08, Math.PI / 2, 0, 0);
    add(arm, Geo.cone, c3, side * 0.42, 0.08, 0.72, 0.075, 0.28, 0.075, Math.PI / 2, 0, 0);
    claws.push(arm);
  }
  // patas
  const legs = [];
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const p = new THREE.Group(); p.position.set(side * 0.36, 0.55, 0.32 - i * 0.34); body.add(p);
    p.rotation.z = side * 0.95; p.rotation.x = (i - 1) * 0.25;
    add(p, Geo.box, c1, 0, -0.24, 0, 0.065, 0.54, 0.065);
    const low = new THREE.Group(); low.position.set(0, -0.48, 0); low.rotation.z = -side * 1.7; p.add(low);
    add(low, Geo.box, c2, 0, -0.28, 0, 0.055, 0.6, 0.055);
    legs.push({ p, low, side, i });
  }
  root.add(blobShadow(0.95, 0.3));
  root.userData = { parts: { body, tail, claws, legs }, animType: 'scorpion', height: 1.8 };
  return root;
}

function buildWraithModel(isBoss) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const robe = TOON('#2a2142'), dark = TOON('#1b1530'), glowC = '#c59bff';
  add(body, Geo.cone, robe, 0, 0.98, 0, 0.62, 1.6, 0.56);
  add(body, Geo.cone, GLASS('#3b2d5e', 0.85), 0, 0.6, 0.05, 0.72, 1.2, 0.62);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU;
    add(body, Geo.cone, GLASS(shade('#2a2142', i % 2 ? 0.08 : -0.04), 0.9), Math.cos(a) * 0.42, 0.35, Math.sin(a) * 0.38, 0.16, 0.7 + (i % 3) * 0.16, 0.08, Math.PI, a, 0);
  }
  add(body, Geo.sphere, robe, 0, 1.62, 0, 0.56, 0.3, 0.44);
  add(body, Geo.sphere, dark, 0, 1.88, 0, 0.4, 0.42, 0.38);
  add(body, Geo.cone, dark, 0, 2.3, -0.08, 0.3, 0.5, 0.26, -0.35, 0, 0);
  add(body, Geo.sphere, BASIC('#0d0818'), 0, 1.88, 0.26, 0.27, 0.28, 0.14);
  for (const sx of [-1, 1]) {
    add(body, Geo.sphere, BASIC(glowC), sx * 0.105, 1.92, 0.36, 0.055, 0.038, 0.03);
    glowSprite(body, glowC, 0.5, sx * 0.105, 1.92, 0.4, 0.8);
  }
  if (isBoss) {
    add(body, new THREE.TorusGeometry(0.3, 0.045, 6, 16), TOON('#e0b86a'), 0, 2.14, -0.02, 1, 1, 1, Math.PI / 2);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add(body, Geo.cone, TOON('#e0b86a'), Math.cos(a) * 0.29, 2.3, Math.sin(a) * 0.29, 0.065, 0.24, 0.065); }
  }
  // braços / mangas
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.5, 1.55, 0.1); armR.position.set(0.5, 1.55, 0.1); body.add(armL, armR);
  armL.rotation.z = -0.5; armR.rotation.z = 0.55; armL.rotation.x = -0.5; armR.rotation.x = -0.55;
  for (const [arm, sx] of [[armL, -1], [armR, 1]]) {
    add(arm, Geo.cone, robe, 0, -0.3, 0, 0.2, 0.72, 0.2, Math.PI, 0, 0);
    add(arm, Geo.sphere, BASIC(glowC), 0, -0.68, 0.06, 0.085, 0.085, 0.085);
  }
  const weapon = buildWeapon('scythe', { glow: glowC }); weapon.position.set(0, -0.66, 0.1); armR.add(weapon);
  glowSprite(body, '#7a5cff', 3.4, 0, 1.0, 0, 0.35);
  root.add(blobShadow(0.9, 0.22));
  root.userData = { parts: { body, armL, armR, weapon, headG: body }, animType: 'wraith', height: 2.7, cloak: body.children[0] };
  return root;
}

function buildEnemyModel(def) {
  const model = def.model; let root;
  if (model === 'slime') root = buildSlimeModel();
  else if (model === 'wolf') root = buildBeast('wolf', { color: '#6b7388', belly: '#aab3c4', legColor: '#565e74', accent: '#e6e9f2', mane: '#454d62', hoof: '#2f3340', eye: '#ff5a3c', eyeGlow: true, scale: def.scale });
  else if (model === 'goblin') root = buildHumanoid({ skin: '#7fbf5b', hairStyle: 'bald', top: '#7a4a2e', pants: '#4a3b2a', boots: '#3f3024', accent: '#c9b07a', ear: '#7fbf5b', weapon: 'club', eye: '#ffe15a', eyeGlow: true, scale: 0.8 * def.scale, skinShade: true });
  else if (model === 'skeleton') root = buildHumanoid({ skin: '#e9e4d0', bone: true, bald: true, top: '#3a3550', pants: '#2f2a44', accent: '#8a6a4a', eye: '#7fe9ff', eyeGlow: true, weapon: 'sword', weaponColor: '#8a7a6a', weaponMetal: '#b9c0cc', weaponGlow: '#7fe9ff', cape: '#3a2f4f', scale: 1.0 * def.scale });
  else if (model === 'cultist') root = buildHumanoid({ skin: '#e6c3a8', hairStyle: 'long', top: '#3a1f2e', robe: '#4a2338', accent: '#ff8a3c', hood: '#38182a', eye: '#ffb24a', eyeGlow: true, weapon: 'flame', weaponColor: '#ff8a3c', weaponGlow: '#ff8a3c', scale: 1.02 * def.scale });
  else if (model === 'golem') root = buildGolemModel(!!def.boss, def.element);
  else if (model === 'wisp') root = buildWispModel();
  else if (model === 'spider') root = buildSpiderModel();
  else if (model === 'scorpion') root = buildScorpionModel();
  else if (model === 'wraith') root = buildWraithModel(!!def.boss);
  else if (model === 'dragon') {
    const boss = def.key === 'dragao_cinza';
    root = buildBeast('dragon', { color: boss ? '#8f4438' : '#b5563a', belly: '#e6a268', legColor: '#7a3a30', accent: boss ? '#ffd27a' : '#ffb24a', wingColor: boss ? '#ff8a4c' : '#ff9e5c', hoof: '#3f2622', eye: '#ffe15a', eyeGlow: true, scale: def.scale });
    const hg = root.userData.parts.headG;
    if (hg) glowSprite(hg, '#ffb24a', 1.2, 0, -0.06, 0.75, 0.65);
  } else root = buildGoblinFallback(def);

  // escala raiz para modelos construídos em tamanho base 1
  if (!['wolf', 'goblin', 'skeleton', 'cultist', 'dragon'].includes(model)) {
    const sc = def.scale || 1;
    root.scale.setScalar(sc);
  }
  const baseH = (root.userData && root.userData.height) || 2;
  root.userData.defScale = def.scale || 1;
  root.userData.height = ['wolf', 'goblin', 'skeleton', 'cultist', 'dragon'].includes(model) ? baseH : baseH * (def.scale || 1);
  root.userData.model = model;
  return root;
}
function buildGoblinFallback(def) {
  return buildHumanoid({ skin: '#7fbf5b', hairStyle: 'bald', top: '#6a4a3a', accent: '#f6c66b', weapon: 'club', scale: 0.9 * (def.scale || 1) });
}
