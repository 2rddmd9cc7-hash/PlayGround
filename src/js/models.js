// ===== ECLIPSE: MODELOS PROCEDURAIS — MATERIAIS, HERÓIS, NPCs, FERAS E MONTARIAS =====
let _toonGradient = null;
function toonGradient() { if (!_toonGradient) _toonGradient = makeToonGradient([122, 176, 228, 255]); return _toonGradient; }
const _matStore = new Map();
function TOON(color) {
  const k = 't' + color;
  if (!_matStore.has(k)) _matStore.set(k, new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() }));
  return _matStore.get(k);
}
function BASIC(color, opacity = 1, additive = false) {
  const k = 'b' + color + opacity + additive;
  if (!_matStore.has(k)) _matStore.set(k, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1 || additive, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: opacity >= 1 && !additive }));
  return _matStore.get(k);
}
function GLASS(color, opacity = 0.78) {
  const k = 'g' + color + opacity;
  if (!_matStore.has(k)) _matStore.set(k, new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), transparent: true, opacity }));
  return _matStore.get(k);
}
function shade(hex, f) {
  const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl);
  c.setHSL(hsl.h, clamp(hsl.s + (f > 0 ? -0.04 : 0.04), 0, 1), clamp(hsl.l + f, 0.05, 0.96));
  return '#' + c.getHexString();
}
const Geo = {
  sphere: new THREE.SphereGeometry(1, 12, 9),
  sphereLo: new THREE.SphereGeometry(1, 8, 6),
  box: new THREE.BoxGeometry(1, 1, 1),
  cone: new THREE.ConeGeometry(1, 1, 8),
  cone4: new THREE.ConeGeometry(1, 1, 4),
  cone6: new THREE.ConeGeometry(1, 1, 6),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6),
  taper: new THREE.CylinderGeometry(0.72, 1, 1, 9),
  capsule: new THREE.CapsuleGeometry(1, 1, 4, 8),
  torus: new THREE.TorusGeometry(1, 0.11, 6, 18),
  octa: new THREE.OctahedronGeometry(1, 0),
  ico: new THREE.IcosahedronGeometry(1, 0),
  dodeca: new THREE.DodecahedronGeometry(1, 0),
  plane: new THREE.PlaneGeometry(1, 1),
  ring: new THREE.RingGeometry(0.72, 1, 28),
};

function add(parent, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? TOON(mat) : mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz);
  parent.add(m); return m;
}
function glowSprite(parent, color, size, x = 0, y = 0, z = 0, opacity = 0.85) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX.glowTex(color), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.position.set(x, y, z); s.scale.set(size, size, 1); parent.add(s); return s;
}
let _blobTex = null;
function blobShadow(r = 0.75, opacity = 0.34) {
  if (!_blobTex) {
    const c = makeCanvas(128, 128), g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    _blobTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(Geo.plane, new THREE.MeshBasicMaterial({ map: _blobTex, transparent: true, opacity, depthWrite: false, color: '#000000' }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.05; m.scale.set(r * 2.4, r * 2.4, 1); m.renderOrder = 1;
  return m;
}

// ---------- ARMAS ----------
function buildWeapon(kind, c = {}) {
  const g = new THREE.Group();
  const accent = c.accent || '#f6c66b', glow = c.glow || '#ffd27a', metal = c.metal || '#e8eefc';
  if (kind === 'sword') {
    add(g, Geo.cyl, '#5b3a25', 0, 0, 0, 0.045, 0.26, 0.045);
    add(g, Geo.sphere, accent, 0, -0.14, 0, 0.06, 0.06, 0.06);
    add(g, Geo.box, accent, 0, 0.14, 0, 0.34, 0.06, 0.09);
    add(g, Geo.box, metal, 0, 0.68, 0, 0.1, 1.0, 0.035);
    add(g, Geo.box, '#ffffff', 0, 0.68, 0.022, 0.035, 0.96, 0.02);
    add(g, Geo.cone, metal, 0, 1.27, 0, 0.07, 0.2, 0.035);
    add(g, Geo.octa, BASIC(glow), 0, 0.14, 0.06, 0.055, 0.055, 0.04);
    glowSprite(g, glow, 0.7, 0, 0.7, 0, 0.35);
  } else if (kind === 'staff') {
    add(g, Geo.cyl, '#6b4a32', 0, 0.55, 0, 0.038, 1.75, 0.038);
    add(g, Geo.cyl, accent, 0, 1.38, 0, 0.065, 0.08, 0.065);
    add(g, Geo.octa, BASIC(glow), 0, 1.58, 0, 0.15, 0.24, 0.15);
    add(g, Geo.torus, accent, 0, 1.52, 0, 0.17, 0.17, 0.17, Math.PI / 2);
    glowSprite(g, glow, 1.6, 0, 1.58, 0, 0.85);
  } else if (kind === 'bow') {
    const limb = add(g, new THREE.TorusGeometry(0.46, 0.035, 6, 16, Math.PI * 1.05), accent, -0.05, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2 + 0.08);
    add(g, Geo.box, '#f4f1e4', 0.0, 0, 0, 0.012, 0.92, 0.012);
    add(g, Geo.sphere, BASIC(glow), -0.48, 0, 0, 0.05, 0.05, 0.05);
    add(g, Geo.sphere, BASIC(glow), -0.48, 0.44, 0, 0.04, 0.04, 0.04);
    add(g, Geo.sphere, BASIC(glow), -0.48, -0.44, 0, 0.04, 0.04, 0.04);
    glowSprite(g, glow, 0.8, -0.45, 0, 0, 0.4);
    g.rotation.z = 0;
  } else if (kind === 'mace') {
    add(g, Geo.cyl, '#c9b27a', 0, 0.55, 0, 0.038, 1.6, 0.038);
    add(g, Geo.cyl, BASIC(glow), 0, 1.36, 0, 0.22, 0.055, 0.22, Math.PI / 2);
    add(g, Geo.torus, accent, 0, 1.36, 0.03, 0.2, 0.2, 0.2);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; add(g, Geo.cone, accent, Math.cos(a) * 0.26, 1.36 + Math.sin(a) * 0.26, 0.02, 0.05, 0.16, 0.05, 0, 0, a - Math.PI / 2); }
    add(g, Geo.octa, BASIC('#ffffff'), 0, 1.36, 0.08, 0.09, 0.09, 0.04);
    glowSprite(g, glow, 1.7, 0, 1.36, 0.04, 0.8);
  } else if (kind === 'club') {
    add(g, Geo.taper, '#6b4a2e', 0, 0.45, 0, 0.11, 0.95, 0.11);
    add(g, Geo.sphere, '#7d5a39', 0, 0.88, 0, 0.2, 0.22, 0.2);
    for (let i = 0; i < 4; i++) add(g, Geo.cone, '#cfd5e0', Math.cos(i * 1.57) * 0.17, 0.9, Math.sin(i * 1.57) * 0.17, 0.045, 0.16, 0.045, Math.sin(i * 1.57) * 1.2, 0, -Math.cos(i * 1.57) * 1.2);
  } else if (kind === 'scythe') {
    add(g, Geo.cyl, '#3a2e55', 0, 0.7, 0, 0.04, 2.0, 0.04);
    add(g, new THREE.TorusGeometry(0.38, 0.06, 6, 14, Math.PI * 1.1), BASIC(glow, 0.9), 0.26, 1.55, 0, 1, 1, 1, 0, 0, -0.5);
    add(g, Geo.octa, BASIC(glow), -0.06, 1.84, 0, 0.1, 0.16, 0.1);
    glowSprite(g, glow, 1.6, 0.1, 1.65, 0, 0.7);
  } else if (kind === 'flame') {
    add(g, Geo.cyl, '#3d2b3a', 0, 0.55, 0, 0.04, 1.7, 0.04);
    add(g, Geo.octa, BASIC(glow), 0, 1.55, 0, 0.16, 0.24, 0.16);
    add(g, Geo.cone, BASIC('#ffe08a'), 0, 1.75, 0, 0.1, 0.28, 0.1);
    glowSprite(g, glow, 1.8, 0, 1.62, 0, 0.9);
  } else if (kind === 'daggers') {
    add(g, Geo.box, metal, 0, 0.35, 0, 0.07, 0.62, 0.03);
    add(g, Geo.cone, metal, 0, 0.74, 0, 0.05, 0.16, 0.03);
    add(g, Geo.box, accent, 0, 0.04, 0, 0.2, 0.05, 0.07);
    add(g, Geo.cyl, '#4a3020', 0, -0.1, 0, 0.04, 0.2, 0.04);
  }
  return g;
}

// ---------- HUMANOIDE GENÉRICO (HERÓIS, NPCs, GOBLINS, ESQUELETOS, CULTISTAS) ----------
function buildHumanoid(cfg) {
  const C = Object.assign({
    skin: '#ffd7b5', hair: '#5a3a2a', hairStyle: 'short', top: '#3b4a7a', pants: '#2a2d45', boots: '#5a3d28',
    accent: '#f6c66b', eye: '#26283a', eyeGlow: false, scale: 1, weapon: null, weaponColor: null, weaponGlow: '#ffd27a',
    scarf: null, cape: null, robe: null, skirt: null, armor: null, sleeve: null, hood: null, hat: null,
    crown: false, halo: false, bone: false, pauldron: null, ear: null, glove: null, bald: false, tall: 1,
  }, cfg);
  const root = new THREE.Group();
  const body = new THREE.Group(); body.name = 'body'; root.add(body);
  const skinM = TOON(C.skin), topM = TOON(C.top), pantsM = TOON(C.pants), bootM = TOON(C.boots), hairM = TOON(C.hair), accentM = TOON(C.accent), eyeM = BASIC(C.eye);
  const armM = C.sleeve ? TOON(C.sleeve) : topM;
  const handM = C.glove ? TOON(C.glove) : C.bone ? TOON(C.skin) : skinM;

  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.16, 0.88, 0); legR.position.set(0.16, 0.88, 0); body.add(legL, legR);
  for (const leg of [legL, legR]) {
    add(leg, Geo.capsule, C.bone ? skinM : pantsM, 0, -0.34, 0, C.bone ? 0.07 : 0.115, 0.2, C.bone ? 0.07 : 0.115);
    if (!C.bone) add(leg, Geo.box, bootM, 0, -0.75, 0.05, 0.22, 0.17, 0.33);
    if (C.armor) add(leg, Geo.box, TOON(C.accent), 0, -0.56, 0.02, 0.23, 0.07, 0.25);
  }
  // torso
  add(body, Geo.capsule, topM, 0, 1.22, 0, 0.28, 0.21, 0.2);
  add(body, Geo.cyl, accentM, 0, 1.02, 0, 0.3, 0.07, 0.24);
  if (C.armor) {
    add(body, Geo.box, TOON(C.armor), 0, 1.3, 0.17, 0.36, 0.3, 0.1);
    add(body, Geo.octa, accentM, 0, 1.32, 0.23, 0.06, 0.08, 0.03);
  }
  if (C.bone) {
    for (let i = 0; i < 3; i++) add(body, Geo.box, skinM, 0, 1.34 - i * 0.13, 0.2, 0.3 - i * 0.03, 0.045, 0.05);
    add(body, Geo.box, skinM, 0, 1.18, 0.0, 0.08, 0.5, 0.12);
  }
  if (C.robe) {
    add(body, Geo.cone, TOON(C.robe), 0, 0.46, 0, 0.45, 0.95, 0.45);
    add(body, new THREE.TorusGeometry(0.42, 0.035, 6, 20), accentM, 0, 0.06, 0, 1, 1, 1, Math.PI / 2).scale.set(1, 1, 1);
    add(body, Geo.cone, TOON(C.top), 0, 1.08, 0, 0.33, 0.5, 0.28);
  } else if (C.skirt) {
    add(body, Geo.cone, TOON(C.skirt), 0, 0.82, 0, 0.4, 0.62, 0.36);
  }
  if (C.cape) {
    const cape = add(body, Geo.box, TOON(C.cape), 0, 1.05, -0.24, 0.52, 0.95, 0.05, 0.14, 0, 0);
    add(body, Geo.sphere, TOON(C.cape), 0, 1.48, -0.12, 0.3, 0.14, 0.2);
  }
  if (C.scarf) {
    add(body, Geo.torus, TOON(C.scarf), 0, 1.5, 0.01, 0.25, 0.25, 0.3, Math.PI / 2);
    const tail = add(body, Geo.box, TOON(C.scarf), 0.14, 1.2, -0.27, 0.17, 0.58, 0.055, 0.28, 0, -0.12);
    C._scarfTail = tail;
  }
  // braços
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.37, 1.45, 0); armR.position.set(0.37, 1.45, 0); body.add(armL, armR);
  for (const [arm, side] of [[armL, -1], [armR, 1]]) {
    arm.rotation.z = side * 0.15;
    add(arm, Geo.capsule, armM, 0, -0.28, 0, C.bone ? 0.065 : 0.095, 0.19, C.bone ? 0.065 : 0.095);
    add(arm, Geo.sphere, handM, 0, -0.58, 0.01, C.bone ? 0.085 : 0.1, C.bone ? 0.085 : 0.1, C.bone ? 0.085 : 0.1);
    if (C.pauldron) add(arm, Geo.sphere, TOON(C.pauldron), side * 0.03, 0.04, 0, 0.19, 0.14, 0.19);
    if (C.sleeve && !C.pauldron) add(arm, Geo.sphere, TOON(C.accent), 0, -0.47, 0, 0.13, 0.07, 0.13);
  }
  // cabeça
  const headG = new THREE.Group(); headG.position.set(0, 1.7, 0); body.add(headG);
  add(headG, Geo.sphere, skinM, 0, 0.02, 0, 0.3, 0.31, 0.29);
  if (C.bone) {
    add(headG, Geo.sphere, skinM, 0, 0.02, 0, 0.25, 0.27, 0.25);
    add(headG, Geo.box, skinM, 0, -0.24, 0.08, 0.2, 0.14, 0.2);
    for (const sx of [-1, 1]) {
      add(headG, Geo.sphere, BASIC('#16121f'), sx * 0.1, 0.03, 0.21, 0.085, 0.1, 0.06);
      add(headG, Geo.sphere, BASIC(C.eye), sx * 0.1, 0.03, 0.255, 0.035, 0.045, 0.025);
    }
    add(headG, Geo.box, BASIC('#16121f'), 1.5, -0.12, 0.19, 0.05, 0.07, 0.02);
  } else {
    for (const sx of [-1, 1]) {
      add(headG, Geo.sphere, eyeM, sx * 0.11, 0.0, 0.262, 0.045, 0.072, 0.03);
      add(headG, Geo.sphere, BASIC(C.eyeGlow ? C.eye : '#ffffff'), sx * 0.095, 0.035, 0.288, 0.018, 0.024, 0.012);
    }
    add(headG, Geo.box, BASIC(C.eyeGlow ? C.eye : '#c96a6a'), 0, -0.12, 0.275, 0.07, 0.018, 0.02);
  }
  if (!C.bald && !C.bone && !C.hood && !C.hat) {
    add(headG, Geo.sphere, hairM, 0, 0.1, -0.05, 0.325, 0.3, 0.325);
    for (const [bx, bz, ry] of [[-0.14, 0.24, 0.25], [0, 0.27, 0], [0.14, 0.24, -0.25]]) {
      add(headG, Geo.cone, hairM, bx, 0.1, bz, 0.085, 0.24, 0.07, Math.PI, 0, ry);
    }
    add(headG, Geo.box, hairM, -0.27, -0.08, 0.08, 0.07, 0.34, 0.16);
    add(headG, Geo.box, hairM, 0.27, -0.08, 0.08, 0.07, 0.34, 0.16);
    if (C.hairStyle === 'spiky') {
      add(headG, Geo.cone, hairM, 0, 0.38, -0.02, 0.15, 0.34, 0.15, -0.15, 0, 0.1);
      add(headG, Geo.cone, hairM, -0.18, 0.34, -0.05, 0.12, 0.3, 0.12, -0.1, 0, 0.55);
      add(headG, Geo.cone, hairM, 0.18, 0.33, -0.06, 0.12, 0.3, 0.12, -0.1, 0, -0.6);
      add(headG, Geo.cone, hairM, -0.1, 0.34, 0.14, 0.1, 0.24, 0.1, 0.45, 0, 0.32);
      add(headG, Geo.cone, hairM, 0.12, 0.33, 0.14, 0.1, 0.22, 0.1, 0.5, 0, -0.3);
      add(headG, Geo.cone, hairM, 0, 0.34, -0.24, 0.12, 0.3, 0.12, -0.7, 0, 0);
    } else if (C.hairStyle === 'long') {
      add(headG, Geo.capsule, hairM, 0, -0.22, -0.2, 0.27, 0.42, 0.17);
      add(headG, Geo.capsule, hairM, 0, -0.5, -0.26, 0.2, 0.28, 0.12);
    } else if (C.hairStyle === 'ponytail') {
      add(headG, Geo.capsule, hairM, 0, 0.05, -0.43, 0.09, 0.42, 0.09, 0.65, 0, 0);
      add(headG, Geo.sphere, accentM, 0, 0.16, -0.3, 0.09, 0.07, 0.09);
    } else if (C.hairStyle === 'bob') {
      add(headG, Geo.sphere, hairM, 0, -0.08, -0.08, 0.34, 0.28, 0.3);
    }
  }
  if (C.hood) {
    add(headG, Geo.sphere, TOON(C.hood), 0, 0.08, -0.1, 0.39, 0.38, 0.34);
    add(headG, Geo.cone, TOON(C.hood), 0, 0.22, -0.48, 0.2, 0.42, 0.2, -1.1, 0, 0);
    add(headG, Geo.cone, TOON(C.hood), 0, 0.46, -0.06, 0.18, 0.3, 0.18, -0.3, 0, 0);
  }
  if (C.hat) {
    add(headG, Geo.sphere, hairM, 0, 0.1, -0.05, 0.325, 0.3, 0.325);
    add(headG, Geo.cyl, TOON(C.hat), 0, 0.3, -0.02, 0.56, 0.04, 0.56, 0.08, 0, 0.06);
    add(headG, Geo.cone, TOON(C.hat), 0.03, 0.66, -0.06, 0.31, 0.62, 0.31, -0.1, 0, 0.08);
    add(headG, Geo.cyl, accentM, 0.02, 0.4, -0.03, 0.33, 0.07, 0.33, 0.08, 0, 0.06);
    add(headG, Geo.octa, accentM, 0.02, 0.42, 0.31, 0.07, 0.09, 0.04);
  }
  if (C.crown) {
    add(headG, new THREE.TorusGeometry(0.26, 0.04, 6, 18), accentM, 0, 0.18, 0, 1, 1, 1, Math.PI / 2);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add(headG, Geo.cone, accentM, Math.cos(a) * 0.25, 0.3, Math.sin(a) * 0.25, 0.05, 0.16, 0.05); }
  }
  if (C.halo) {
    const h = add(headG, new THREE.TorusGeometry(0.3, 0.035, 6, 22), BASIC('#ffe9a0'), 0, 0.52, -0.04, 1, 1, 1, Math.PI / 2);
    h.name = 'halo';
    glowSprite(headG, '#ffe9a0', 1.5, 0, 0.52, -0.04, 0.5);
  }
  if (C.ear) {
    for (const sx of [-1, 1]) add(headG, Geo.cone, TOON(C.ear), sx * 0.36, 0.06, -0.02, 0.075, 0.36, 0.16, 0, 0, sx * -1.45);
  }
  // arma
  let weapon = null;
  const hand = C.weapon === 'bow' ? armL : armR;
  const wp = C.weapon === 'bow' ? new THREE.Vector3(-0.02, -0.58, 0.05) : new THREE.Vector3(0, -0.6, 0.04);
  if (C.weapon) {
    weapon = buildWeapon(C.weapon, { accent: C.weaponColor || C.accent, glow: C.weaponGlow, metal: C.weaponMetal });
    weapon.position.copy(wp); hand.add(weapon);
  }
  root.add(blobShadow(0.82 * C.scale * (C.robe ? 1.1 : 1)));
  root.scale.setScalar(C.scale);
  root.userData = { parts: { body, legL, legR, armL, armR, headG, weapon, handR: armR, handL: armL, scarfTail: C._scarfTail || null }, kind: 'humanoid', height: 2.1 * C.scale, seat: 1.45 };
  return root;
}

function buildHero(classId) {
  const specs = {
    espadachim: {
      hair: '#f4ead6', hairStyle: 'spiky', skin: '#ffd6b4', top: '#2c3763', pants: '#1e2440', boots: '#6d4a2c', accent: '#ff6d57',
      armor: '#cfd9ee', pauldron: '#b9c6e2', scarf: '#ff6d57', weapon: 'sword', weaponColor: '#f6c66b', weaponGlow: '#8fe0ff', eye: '#3559a0', glove: '#3a2d3f',
    },
    arcanista: {
      hair: '#d8c2ff', hairStyle: 'long', skin: '#ffe0c8', top: '#4b2f8c', pants: '#2a1f4a', boots: '#3a2a5c', accent: '#f6c66b',
      robe: '#5a3aa3', hat: '#452a82', cape: '#3b2470', weapon: 'staff', weaponColor: '#f6c66b', weaponGlow: '#c09bff', eye: '#8f5cff', sleeve: '#5a3aa3',
    },
    arqueira: {
      hair: '#f2c56b', hairStyle: 'ponytail', skin: '#ffd9bd', top: '#2f6b48', pants: '#3d3426', boots: '#6a4a2c', accent: '#9fe06c',
      hood: '#3e8560', cape: '#2f6b4c', sleeve: '#d9d2bd', weapon: 'bow', weaponColor: '#8a5a34', weaponGlow: '#c8ff6e', eye: '#3d8a4f', glove: '#5a3d28', skirt: '#3a5c3f',
    },
    cleriga: {
      hair: '#ffe6a8', hairStyle: 'long', skin: '#ffe0c6', top: '#f3ead4', pants: '#d9cfbb', boots: '#b08a52', accent: '#ffd06a',
      robe: '#f5edda', cape: '#e9dcc0', crown: true, halo: true, weapon: 'mace', weaponColor: '#f6c66b', weaponGlow: '#ffe58f', eye: '#4d7fc4', sleeve: '#f3ead4', weaponMetal: '#fff6dd',
    },
  };
  const model = buildHumanoid(specs[classId] || specs.espadachim);
  model.userData.classId = classId;
  return model;
}

function buildNpcModel(role, color, guildColor) {
  const specs = {
    quest: { top: '#3c4a78', robe: '#2f3a62', accent: '#f6c66b', hair: '#d9d3c7', hairStyle: 'long', cape: '#26304f', weapon: 'staff', weaponGlow: '#ffe6a8', weaponColor: '#f6c66b', skin: '#f4d2b4' },
    merchant: { top: '#7a3f2e', pants: '#3f2f2a', boots: '#4c3224', accent: '#f6c66b', hair: '#6b3a22', hairStyle: 'bob', skin: '#f6d3b4', skirt: '#8a4632', cape: null },
    guild: { top: guildColor || '#3c4a78', armor: '#cdd6e8', pauldron: '#b9c4dc', pants: '#2a2f4a', boots: '#4e3c30', accent: '#f6c66b', hair: '#e9e2d2', hairStyle: 'short', skin: '#f3cfae', weapon: 'sword', weaponGlow: '#ffe0a0', weaponColor: '#f6c66b', cape: shade(guildColor || '#3c4a78', -0.12) },
    stable: { top: '#5d6b3a', pants: '#4a3b2a', boots: '#5a3d28', accent: '#e0b56a', hair: '#b5653a', hairStyle: 'ponytail', skin: '#f6d2b0', cape: '#7a5a3a', sleeve: '#d9cfb8' },
  };
  return buildHumanoid(specs[role] || specs.quest);
}

// ---------- FERAS QUADRÚPEDES (CAVALO, LOBO, DRAGÃO) ----------
function buildBeast(kind, cfg = {}) {
  const C = Object.assign({
    color: '#5b6c8c', belly: '#a8b2c6', legColor: null, hoof: '#3a3038', eye: '#ff5c4d', eyeGlow: true,
    accent: '#9fe8ff', mane: null, saddle: null, scale: 1, saddleColor: '#b8453e', wingColor: '#8fe1ff',
  }, cfg);
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const col = TOON(C.color), legM = TOON(C.legColor || shade(C.color, -0.06)), bellyM = TOON(C.belly), accentM = TOON(C.accent), eyeM = BASIC(C.eye);
  let by, bw, bh, bl, legLen, legR, legX, legZ, neck, head;
  const wingList = [];
  if (kind === 'horse') {
    by = 1.08; bw = 0.3; bh = 0.33; bl = 0.5; legLen = 0.7; legR = 0.07; legX = 0.19; legZ = 0.47;
    neck = { x: 0, y: 1.42, z: 0.58, rx: 0.42, s: [0.17, 0.34, 0.17] };
    head = { x: 0, y: 1.9, z: 0.98, w: 0.26, h: 0.3, d: 0.34 };
  } else if (kind === 'wolf') {
    by = 0.94; bw = 0.27; bh = 0.3; bl = 0.46; legLen = 0.58; legR = 0.066; legX = 0.17; legZ = 0.42;
    neck = { x: 0, y: 1.12, z: 0.44, rx: 0.85, s: [0.19, 0.24, 0.19] };
    head = { x: 0, y: 1.3, z: 0.68, w: 0.28, h: 0.26, d: 0.32 };
  } else { // dragon
    by = 1.18; bw = 0.34; bh = 0.38; bl = 0.56; legLen = 0.74; legR = 0.085; legX = 0.23; legZ = 0.48;
    neck = { x: 0, y: 1.55, z: 0.62, rx: 0.5, s: [0.18, 0.4, 0.18] };
    head = { x: 0, y: 2.26, z: 1.02, w: 0.3, h: 0.3, d: 0.38 };
  }
  // tronco
  add(body, Geo.capsule, col, 0, by, 0, bw, bl, bh, Math.PI / 2);
  add(body, Geo.sphere, col, 0, by + 0.02, legZ * 0.85, bw * 1.03, bh * 1.05, bh * 0.95);
  add(body, Geo.sphere, col, 0, by, -legZ * 0.9, bw * 1.06, bh * 1.05, bh * 1.0);
  add(body, Geo.capsule, bellyM, 0, by - bh * 0.52, 0.03, bw * 0.8, bl * 0.86, bh * 0.5, Math.PI / 2);
  // patas
  const legs = [];
  const legPos = [[-legX, legZ], [legX, legZ], [-legX, -legZ], [legX, -legZ]];
  for (const [lx, lz] of legPos) {
    const pivot = new THREE.Group(); pivot.position.set(lx, by - bh * 0.6, lz); body.add(pivot);
    add(pivot, Geo.capsule, legM, 0, -legLen * 0.36, 0, legR, legLen * 0.34, legR);
    add(pivot, Geo.sphere, col, 0, 0.02, 0, legR * 1.5, legR * 1.5, legR * 1.6);
    if (kind === 'horse') add(pivot, Geo.box, TOON(C.hoof), 0, -legLen * 0.72, 0.02, legR * 2.1, legR * 1.3, legR * 2.3);
    else add(pivot, Geo.sphere, TOON(C.hoof), 0, -legLen * 0.7, 0.05, legR * 1.45, legR * 0.9, legR * 1.9);
    if (kind === 'dragon') for (let i = 0; i < 3; i++) add(pivot, Geo.cone, accentM, (i - 1) * legR * 1.4, -legLen * 0.74, 0.13, 0.025, 0.09, 0.025, 1.2, 0, 0);
    legs.push(pivot);
  }
  // pescoço
  const neckG = new THREE.Group(); neckG.position.set(neck.x, neck.y, neck.z); neckG.rotation.x = neck.rx; body.add(neckG);
  add(neckG, Geo.capsule, col, 0, 0.34, 0, neck.s[0], neck.s[1], neck.s[2]);
  add(neckG, Geo.capsule, bellyM, 0, 0.26, 0.07, neck.s[0] * 0.6, neck.s[1] * 0.8, neck.s[2] * 0.5);
  // cabeça
  const headG = new THREE.Group(); headG.position.set(head.x, head.y, head.z); body.add(headG);
  add(headG, Geo.sphere, col, 0, 0, 0, head.w * 0.95, head.h * 0.9, head.d * 0.95);
  add(headG, Geo.box, col, 0, -0.05, head.d * 0.72, head.w * 0.62, head.h * 0.55, head.d * 0.7, 0.08, 0, 0);
  add(headG, Geo.box, TOON(C.hoof), 0, -0.06, head.d * 1.04, head.w * 0.42, head.h * 0.3, head.d * 0.22);
  for (const sx of [-1, 1]) {
    add(headG, Geo.sphere, eyeM, sx * head.w * 0.46, 0.04, head.d * 0.5, 0.045, 0.05, 0.04);
    if (C.eyeGlow) glowSprite(headG, C.eye, 0.36, sx * head.w * 0.5, 0.05, head.d * 0.55, 0.7);
  }
  if (kind === 'horse') {
    for (const sx of [-1, 1]) add(headG, Geo.cone, col, sx * 0.1, 0.22, -0.1, 0.065, 0.22, 0.065, -0.15, 0, sx * -0.15);
    add(headG, Geo.cone, TOON(C.accent), 0, 0.14, 0.16, 0.09, 0.22, 0.08, 0.75, 0, 0);
    const maneC = TOON(C.mane || C.accent);
    for (let i = 0; i < 5; i++) add(body, Geo.cone, maneC, 0, 1.62 + i * 0.13, 0.52 + i * 0.09, 0.1, 0.28, 0.1, 0.9, 0, 0);
    add(body, Geo.capsule, maneC, 0, 1.3, -0.82, 0.11, 0.3, 0.1, -0.85, 0, 0);
    add(body, Geo.cone, maneC, 0, 1.08, -1.05, 0.12, 0.34, 0.12, -1.9, 0, 0);
  } else if (kind === 'wolf') {
    for (const sx of [-1, 1]) add(headG, Geo.cone, col, sx * 0.12, 0.26, -0.06, 0.075, 0.26, 0.06, -0.12, 0, sx * -0.18);
    for (const sx of [-1, 1]) add(headG, Geo.sphere, TOON(C.accent), sx * 0.065, 0.11, 0.1, 0.03, 0.03, 0.025);
    for (const sx of [-1, 1]) add(headG, Geo.cone, TOON('#ffffff'), sx * 0.08, -0.13, head.d * 0.95, 0.035, 0.12, 0.035, Math.PI, 0, 0);
    const maneM = TOON(C.mane || shade(C.color, 0.12));
    add(body, Geo.sphere, maneM, 0, 1.08, 0.36, 0.27, 0.28, 0.24);
    for (let i = 0; i < 4; i++) add(body, Geo.cone, maneM, 0, by + bh * 0.95, 0.3 - i * 0.22, 0.1, 0.3, 0.12, -0.55, 0, 0);
    add(body, Geo.capsule, maneM, 0, 1.02, -0.74, 0.13, 0.34, 0.13, -1.05, 0, 0);
    add(body, Geo.sphere, TOON(C.accent), 0, 0.86, -1.02, 0.11, 0.11, 0.14);
  } else { // dragão
    for (const sx of [-1, 1]) {
      add(headG, Geo.cone, accentM, sx * 0.12, 0.2, -0.1, 0.06, 0.34, 0.06, -0.65, 0, sx * -0.3);
      add(headG, Geo.cone, col, sx * 0.16, 0.06, -0.16, 0.06, 0.2, 0.06, -0.9, 0, sx * -0.55);
    }
    for (let i = 0; i < 6; i++) add(body, Geo.cone, accentM, 0, by + bh * 0.95, 0.44 - i * 0.19, 0.075, 0.26 - i * 0.015, 0.1, -0.45, 0, 0);
    for (let i = 0; i < 4; i++) add(body, Geo.cone, col, 0, 0.95 - i * 0.09, -0.72 - i * 0.24, 0.12 - i * 0.018, 0.36, 0.12 - i * 0.018, -1.85 + i * 0.18, 0, 0);
    add(body, Geo.cone, accentM, 0, 0.62, -1.7, 0.06, 0.24, 0.06, -2.3, 0, 0);
    // asas
    const wings = [];
    for (const sx of [-1, 1]) {
      const w = new THREE.Group(); w.position.set(sx * bw * 0.65, by + bh * 0.45, 0.12); body.add(w);
      const mem = new THREE.MeshBasicMaterial({ color: C.wingColor, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
      const p1 = add(w, Geo.box, mem, sx * 0.62, 0.28, -0.18, 1.25, 0.06, 0.62, 0.1, sx * -0.35, sx * 0.42);
      const p2 = add(w, Geo.box, mem, sx * 0.82, -0.05, -0.42, 1.0, 0.06, 0.5, 0.25, sx * -0.5, sx * -0.15);
      add(w, Geo.box, col, sx * 0.55, 0.3, -0.16, 1.2, 0.09, 0.09, 0.1, sx * -0.35, sx * 0.42);
      add(w, Geo.cone, accentM, sx * 1.18, 0.52, -0.3, 0.07, 0.24, 0.07, 0, 0, sx * -0.9);
      wings.push(w); wingList.push(w);
    }
  }
  // sela
  if (C.saddle) {
    add(body, Geo.box, TOON(C.saddle), 0, by + bh + 0.01, -0.02, bw * 1.55, 0.07, bl * 1.05);
    add(body, Geo.box, TOON(C.saddleColor), 0, by + bh - 0.03, -0.02, bw * 1.72, 0.045, bl * 1.3);
    for (const sx of [-1, 1]) add(body, Geo.box, TOON('#6b4a2c'), sx * bw * 0.95, by - 0.02, 0.02, 0.04, 0.55, 0.12);
    add(body, Geo.box, accentM, 0, by + bh + 0.07, 0.2, 0.08, 0.12, 0.08);
  }
  if (kind === 'dragon' && !C.saddle) { /* sem sela para inimigos */ }
  root.add(blobShadow((kind === 'dragon' ? 1.3 : kind === 'horse' ? 1.0 : 0.9) * C.scale));
  root.scale.setScalar(C.scale);
  const seat = kind === 'dragon' ? 1.75 : kind === 'horse' ? 1.52 : 1.36;
  root.userData = Object.assign(root.userData || {}, { parts: { body, legs, headG, neckG, wings: wingList, tail: null }, kind, seat: seat * C.scale, height: (kind === 'dragon' ? 2.9 : kind === 'horse' ? 2.3 : 1.75) * C.scale, wings: wingList });
  return root;
}

function buildMountModel(mountId) {
  const def = MOUNTS[mountId] || MOUNTS.corcel;
  if (def.model === 'horse') return buildBeast('horse', { color: def.color, belly: '#dcd6c8', accent: def.accent, mane: def.accent, saddle: '#f6c66b', hoof: '#5a4634', eye: '#3a4a7a', eyeGlow: false, scale: 1.08 });
  if (def.model === 'wolf') return buildBeast('wolf', { color: def.color, belly: '#8c9ab8', legColor: '#4c5a78', accent: def.accent, mane: '#3f4b6a', saddle: '#9fe8ff', hoof: '#2f3a52', eye: '#9fe8ff', eyeGlow: true, scale: 1.15 });
  return buildBeast('dragon', { color: def.color, belly: '#e6f7ff', legColor: '#74c9e8', accent: '#ffffff', wingColor: '#b7efff', saddle: '#f6c66b', saddleColor: '#4d7fb8', hoof: '#4f8fb8', eye: '#ffd27a', eyeGlow: true, scale: 1.18 });
}
