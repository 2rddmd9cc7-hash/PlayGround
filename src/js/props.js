// ===== ECLIPSE: CENÁRIO PROCEDURAL — ÁRVORES, ROCHAS, CRISTAIS, CASAS, SANTUÁRIOS =====
const _magicTexCache = {};
function magicTex(color) {
  if (!_magicTexCache[color]) _magicTexCache[color] = makeMagicCircleTexture(color, true);
  return _magicTexCache[color];
}

function buildTree(kind, s = 1, rnd = Math.random) {
  const root = new THREE.Group();
  const rot = rnd() * TAU;
  if (kind === 'pine' || kind === 'frost') {
    const trunkC = kind === 'frost' ? '#8a819c' : '#4f3a30';
    add(root, Geo.taper, TOON(trunkC), 0, 1.5, 0, 0.36, 3.0, 0.36, 0, rot, 0);
    const cols = kind === 'frost' ? ['#e9f4ff', '#c2dcf2', '#f6fbff'] : ['#2f6b5a', '#3b8069', '#28604f'];
    const layers = [[2.3, 3.2, 3.1], [1.8, 2.8, 4.6], [1.25, 2.4, 5.9], [0.7, 1.7, 6.9]];
    layers.forEach(([r, h, y], i) => {
      add(root, Geo.cone6, TOON(cols[i % cols.length]), 0, y, 0, r, h, r, 0, rot + i * 0.5, 0);
      if (kind === 'frost') add(root, Geo.cone6, TOON('#ffffff'), 0, y + h * 0.22, 0, r * 0.62, h * 0.45, r * 0.62, 0, rot + i * 0.5 + 0.3, 0);
    });
    root.userData = { kind, colliderR: 0.6 };
  } else if (kind === 'sakura' || kind === 'round') {
    const sakura = kind === 'sakura';
    add(root, Geo.taper, TOON(sakura ? '#5d3b40' : '#5a4130'), 0, 1.9, 0, 0.42, 3.8, 0.42, 0, rot, 0);
    // galhos
    add(root, Geo.cyl6, TOON(sakura ? '#5d3b40' : '#5a4130'), 0.55, 3.2, 0.1, 0.18, 1.9, 0.18, 0.2, 0, -0.75);
    add(root, Geo.cyl6, TOON(sakura ? '#5d3b40' : '#5a4130'), -0.5, 3.3, -0.1, 0.16, 1.7, 0.16, -0.15, 0, 0.7);
    const pal = sakura ? ['#ffb3d1', '#ff9dc4', '#ffc9e0', '#ffd6e8'] : ['#5aa04f', '#6fb85c', '#4f8f4a', '#7cc466'];
    const blobs = [[0, 5.1, 0, 2.3], [1.5, 4.5, 0.4, 1.6], [-1.5, 4.6, -0.3, 1.65], [0.4, 4.4, 1.4, 1.5], [-0.4, 4.5, -1.4, 1.45], [0.2, 6.2, -0.2, 1.4]];
    blobs.forEach(([x, y, z, r], i) => add(root, Geo.sphereLo, TOON(pal[i % pal.length]), x, y, z, r, r * 0.82, r, rot, rot, 0));
    if (sakura) { glowSprite(root, '#ffd3e6', 4.5, 0, 5.1, 0, 0.16); }
    root.userData = { kind, colliderR: 0.65, blossom: sakura };
  } else if (kind === 'dead') {
    add(root, Geo.taper, TOON('#4a3934'), 0, 1.7, 0, 0.38, 3.5, 0.38, 0.12, rot, 0.1);
    add(root, Geo.cyl6, TOON('#4a3934'), 0.7, 3.3, 0.1, 0.16, 2.1, 0.16, 0, 0, -0.95);
    add(root, Geo.cyl6, TOON('#4a3934'), -0.62, 3.1, -0.15, 0.15, 1.9, 0.15, -0.25, 0, 0.9);
    add(root, Geo.cyl6, TOON('#3f302c'), 0.1, 3.9, -0.5, 0.11, 1.5, 0.11, 0.85, 0, 0.3);
    root.userData = { kind, colliderR: 0.55 };
  } else { // arbusto / carvalho
    add(root, Geo.sphereLo, TOON('#4f9750'), 0, 0.9, 0, 1.3, 1.1, 1.3);
    add(root, Geo.sphereLo, TOON('#63ad5b'), 0.7, 0.75, 0.3, 0.95, 0.85, 0.95);
    add(root, Geo.sphereLo, TOON('#427f47'), -0.7, 0.8, -0.2, 0.9, 0.8, 0.9);
    root.userData = { kind: 'bush', colliderR: 0.9 };
  }
  if (rnd && s !== 1) root.scale.setScalar(s);
  return root;
}

function buildRock(s, color, rnd = Math.random) {
  const root = new THREE.Group();
  const c = color || '#8f8f98';
  const n = 1 + Math.floor(rnd() * 2.4);
  for (let i = 0; i < n; i++) {
    const r = i === 0 ? 1 : 0.45 + rnd() * 0.35;
    const m = add(root, i % 2 ? Geo.dodeca : Geo.ico, TOON(shade(c, (rnd() - 0.5) * 0.14)), i === 0 ? 0 : (rnd() - 0.5) * 1.7, r * 0.5, i === 0 ? 0 : (rnd() - 0.5) * 1.7, r * (0.9 + rnd() * 0.4), r * (0.65 + rnd() * 0.4), r * (0.9 + rnd() * 0.4), rnd() * 0.5, rnd() * TAU, rnd() * 0.4);
  }
  root.scale.setScalar(s);
  root.userData = { colliderR: s * 0.95 };
  return root;
}

function buildCrystal(s, color = '#8fe4ff', glow = '#c8f6ff', rnd = Math.random) {
  const root = new THREE.Group();
  const n = 3 + Math.floor(rnd() * 2.5);
  for (let i = 0; i < n; i++) {
    const h = (i === 0 ? 2.8 : 1 + rnd() * 1.5), w = i === 0 ? 0.55 : 0.25 + rnd() * 0.25;
    const ang = i === 0 ? 0 : (i / n) * TAU;
    const rad = i === 0 ? 0 : 0.45 + rnd() * 0.25;
    add(root, Geo.octa, GLASS(color, 0.86), Math.cos(ang) * rad, h * 0.5, Math.sin(ang) * rad, w, h, w, Math.sin(ang) * (i ? 0.45 : 0.06), rnd() * TAU, -Math.cos(ang) * (i ? 0.45 : 0.06));
  }
  glowSprite(root, glow, 3.8 * s, 0, 1.2, 0, 0.5);
  root.scale.setScalar(s);
  root.userData = { colliderR: s * 0.8 };
  return root;
}

function buildHouse(v, rnd = Math.random) {
  const root = new THREE.Group();
  const w = 5.8 + rnd() * 2.0, d = 4.8 + rnd() * 1.6, h = 2.9 + rnd() * 0.8;
  const wall = shade(v.wall, (rnd() - 0.5) * 0.08), roof = shade(v.roof, (rnd() - 0.5) * 0.1), trim = v.trim;
  add(root, Geo.box, TOON('#9a9488'), 0, 0.3, 0, w + 0.3, 0.6, d + 0.3);
  add(root, Geo.box, TOON(wall), 0, 0.6 + h / 2, 0, w, h, d);
  // madeiras estruturais
  for (const [px, pz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) add(root, Geo.box, TOON(trim), px, 0.6 + h / 2, pz, 0.22, h, 0.22);
  add(root, Geo.box, TOON(trim), 0, 0.6 + h, 0, w + 0.16, 0.2, d + 0.16);
  // telhado
  const roofM = add(root, Geo.cone4, TOON(roof), 0, 0.6 + h + h * 0.42, 0, w * 0.86, h * 0.95, d * 0.92, 0, Math.PI / 4, 0);
  add(root, Geo.box, TOON(shade(roof, -0.1)), 0, 0.6 + h + h * 0.84, 0, 0.22, 0.5, 0.22);
  // chaminé
  add(root, Geo.box, TOON('#8b8580'), w * 0.26, 0.6 + h + h * 0.55, -d * 0.18, 0.65, 1.7, 0.65);
  add(root, Geo.box, TOON(shade(roof, -0.14)), w * 0.26, 0.6 + h + h * 0.55 + 0.9, -d * 0.18, 0.85, 0.18, 0.85);
  // porta e janelas (frente = +Z)
  const fz = d / 2 + 0.04;
  add(root, Geo.box, TOON(trim), 0.9, 0.6 + 0.95, fz, 1.18, 1.95, 0.14);
  add(root, Geo.box, TOON(shade(trim, 0.14)), 0.9, 0.6 + 0.92, fz + 0.06, 0.92, 1.72, 0.1);
  add(root, Geo.sphere, TOON('#f6c66b'), 0.55, 0.6 + 0.92, fz + 0.13, 0.06, 0.06, 0.04);
  add(root, Geo.box, TOON('#8b8072'), 1.55, 0.12, fz + 0.28, 1.3, 0.16, 0.6);
  for (const [wx, wy, wz, side] of [[-w * 0.26, 0.6 + h * 0.58, fz, 1], [w / 2 + 0.04, 0.6 + h * 0.58, 0, 2], [-w / 2 - 0.04, 0.6 + h * 0.58, 0, 3]]) {
    const win = add(root, Geo.box, BASIC('#ffe6a6'), wx, wy, wz, side === 1 ? 1.0 : 0.08, 1.0, side === 1 ? 0.08 : 1.0);
    add(root, Geo.box, TOON(trim), wx, wy + 0.58, wz, side === 1 ? 1.25 : 0.14, 0.13, side === 1 ? 0.14 : 1.25);
    add(root, Geo.box, TOON(trim), wx, wy - 0.58, wz, side === 1 ? 1.25 : 0.14, 0.13, side === 1 ? 0.14 : 1.25);
    add(root, Geo.box, TOON(trim), wx, wy, wz, side === 1 ? 0.08 : 0.16, 1.0, side === 1 ? 0.16 : 0.08);
    if (side === 1) {
      add(root, Geo.box, TOON('#5a8f4a'), wx, wy - 0.7, wz + 0.2, 1.1, 0.22, 0.3);
      for (let i = 0; i < 3; i++) add(root, Geo.sphere, TOON(i % 2 ? '#ff8fb5' : '#ffd36a'), wx - 0.34 + i * 0.34, wy - 0.56, wz + 0.24, 0.11, 0.11, 0.11);
    }
  }
  glowSprite(root, '#ffd98f', 3.2, 0.9, 0.6 + h * 0.6, fz + 0.3, 0.3);
  root.userData = { colliderR: Math.max(w, d) * 0.56, height: 0.6 + h + h * 0.9 };
  return root;
}

function buildShrine(v, guildColor) {
  const root = new THREE.Group();
  const gc = guildColor || '#f6c66b';
  add(root, Geo.cyl, TOON('#cfc8b8'), 0, 0.16, 0, 3.5, 0.32, 3.5);
  add(root, Geo.cyl, TOON(v.plaza || '#c6b79a'), 0, 0.36, 0, 2.85, 0.14, 2.85);
  const circle = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), new THREE.MeshBasicMaterial({ map: magicTex(gc), transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
  circle.rotation.x = -Math.PI / 2; circle.position.y = 0.46; root.add(circle);
  // pilares
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU + Math.PI / 4, px = Math.cos(a) * 2.85, pz = Math.sin(a) * 2.85;
    add(root, Geo.box, TOON('#b8b2a4'), px, 0.34 + 1.35, pz, 0.42, 2.7, 0.42);
    add(root, Geo.box, TOON('#d9d3c4'), px, 0.34 + 2.75, pz, 0.62, 0.22, 0.62);
    add(root, Geo.octa, BASIC(gc), px, 0.34 + 3.05, pz, 0.13, 0.2, 0.13);
    glowSprite(root, gc, 1.1, px, 0.34 + 3.05, pz, 0.65);
  }
  add(root, Geo.cyl, TOON('#9c9484'), 0, 0.75, 0, 0.55, 0.8, 0.55);
  add(root, Geo.cyl, TOON('#d9d3c4'), 0, 1.2, 0, 0.72, 0.16, 0.72);
  const crystal = add(root, Geo.octa, BASIC(gc), 0, 2.75, 0, 0.42, 0.72, 0.42);
  const crystal2 = add(root, Geo.octa, GLASS('#ffffff', 0.75), 0, 2.75, 0, 0.62, 0.95, 0.62);
  glowSprite(root, gc, 5.5, 0, 2.75, 0, 0.6);
  const ring1 = add(root, Geo.torus, BASIC(gc, 0.85), 0, 2.75, 0, 0.95, 0.95, 0.95, Math.PI / 2, 0, 0);
  const ring2 = add(root, Geo.torus, BASIC('#ffffff', 0.6), 0, 2.75, 0, 0.78, 0.78, 0.78, Math.PI / 2.5, 0.4, 0);
  root.userData = { colliderR: 2.0, spin: [{ o: crystal, s: 0.9 }, { o: crystal2, s: -0.5 }, { o: ring1, s: 0.7 }, { o: ring2, s: -0.9 }, { o: circle, s: 0.18 }], crystalY: 2.75, pos: new THREE.Vector3() };
  return root;
}

function buildFountain(plazaColor, accent) {
  const root = new THREE.Group();
  add(root, new THREE.CylinderGeometry(1, 1, 1, 26), TOON(plazaColor || '#c6b79a'), 0, 0.02, 0, 6.6, 0.08, 6.6);
  add(root, Geo.torus, TOON('#9c9484'), 0, 0.1, 0, 6.6, 6.6, 6.6, Math.PI / 2, 0, 0).scale.set(6.6, 6.6, 1.0);
  // monumento central
  add(root, Geo.cyl, TOON('#a8a193'), 0, 0.35, 0, 1.5, 0.6, 1.5);
  add(root, Geo.cyl, TOON('#c9c2b2'), 0, 1.5, 0, 0.55, 2.2, 0.55);
  add(root, Geo.box, TOON('#c9c2b2'), 0, 2.75, 0, 1.3, 0.28, 1.3);
  const cr = add(root, Geo.octa, BASIC(accent || '#ffe08a'), 0, 3.65, 0, 0.4, 0.68, 0.4);
  add(root, Geo.torus, TOON('#f6c66b'), 0, 3.65, 0, 0.7, 0.7, 0.7, Math.PI / 2, 0, 0);
  glowSprite(root, accent || '#ffe08a', 4.2, 0, 3.65, 0, 0.55);
  root.userData = { colliderR: 1.6, spin: [{ o: cr, s: 0.8 }] };
  return root;
}

function buildStall(colorA, colorB) {
  const root = new THREE.Group();
  const w = 3.4, d = 2.2, h = 2.5;
  for (const [px, pz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) add(root, Geo.box, TOON('#6b4a2c'), px, h / 2, pz, 0.14, h, 0.14);
  add(root, Geo.box, TOON('#8a5f38'), 0, 0.95, d / 2 - 0.1, w, 0.9, 0.55);
  add(root, Geo.box, TOON('#a87a4a'), 0, 1.44, d / 2 - 0.05, w + 0.2, 0.12, 0.72);
  // toldo listrado
  for (let i = 0; i < 7; i++) add(root, Geo.box, TOON(i % 2 ? colorA : colorB), -w / 2 + (i + 0.5) * (w / 7), h + 0.35, 0, w / 7, 0.12, d + 0.9, 0.22, 0, 0);
  for (let i = 0; i < 7; i++) add(root, Geo.box, TOON(i % 2 ? colorA : colorB), -w / 2 + (i + 0.5) * (w / 7), h + 0.08, d / 2 + 0.62, w / 7, 0.3, 0.06);
  // mercadorias
  for (let i = 0; i < 4; i++) add(root, Geo.sphere, TOON(['#ff7a6b', '#ffd36a', '#8fe06c', '#c59bff'][i]), -1.05 + i * 0.7, 1.62, d / 2 - 0.02, 0.16, 0.16, 0.16);
  add(root, Geo.box, TOON('#8a5f38'), -w / 2 - 0.45, 0.35, 0.3, 0.7, 0.7, 0.7, 0, 0.3, 0);
  add(root, Geo.cyl, TOON('#6b4a2c'), w / 2 + 0.45, 0.42, -0.2, 0.38, 0.84, 0.38);
  root.userData = { colliderR: 2.0 };
  return root;
}

function buildLantern(h = 3.2) {
  const root = new THREE.Group();
  add(root, Geo.cyl6, TOON('#4a3b30'), 0, h / 2, 0, 0.09, h, 0.09);
  add(root, Geo.cyl, TOON('#3a2f28'), 0, 0.15, 0, 0.28, 0.3, 0.28);
  add(root, Geo.box, TOON('#4a3b30'), 0.28, h - 0.1, 0, 0.6, 0.08, 0.08);
  add(root, Geo.box, TOON('#3a2f28'), 0.52, h - 0.3, 0, 0.28, 0.08, 0.28);
  add(root, Geo.box, BASIC('#ffe2a0'), 0.52, h - 0.56, 0, 0.2, 0.36, 0.2);
  glowSprite(root, '#ffd98f', 1.8, 0.52, h - 0.56, 0, 0.6);
  root.userData = { colliderR: 0.3 };
  return root;
}

function buildBanner(color, symbolColor = '#fff2cf') {
  const root = new THREE.Group();
  add(root, Geo.cyl6, TOON('#5a4632'), 0, 2.2, 0, 0.06, 4.4, 0.06);
  add(root, Geo.sphere, TOON('#f6c66b'), 0, 4.45, 0, 0.12, 0.12, 0.12);
  add(root, Geo.box, TOON(color), 0.55, 3.35, 0, 0.95, 1.9, 0.05);
  add(root, Geo.cone4, TOON(color), 0.55, 2.3, 0, 0.68, 0.35, 0.05, 0, 0, Math.PI, 45 * DEG);
  add(root, Geo.octa, TOON(symbolColor), 0.55, 3.55, 0.05, 0.2, 0.28, 0.05);
  root.userData = {};
  return root;
}

function buildArch(stoneC = '#8e8aa0', glowC = '#b6a2ff', width = 2.5, height = 5.4) {
  const root = new THREE.Group();
  const st = TOON(stoneC), dk = TOON(shade(stoneC, -0.12));
  add(root, Geo.box, dk, -width, 0.25, 0, 1.5, 0.5, 1.6);
  add(root, Geo.box, dk, width, 0.25, 0, 1.5, 0.5, 1.6);
  add(root, Geo.box, st, -width, height / 2, 0, 1.05, height, 1.15);
  add(root, Geo.box, st, width, height / 2, 0, 1.05, height, 1.15);
  add(root, Geo.box, TOON(stoneC), 0, height + 0.4, 0, width * 2 + 1.5, 0.85, 1.3);
  add(root, Geo.box, dk, width * 0.55, height + 0.95, 0, 1.2, 0.6, 1.2, 0.2, 0, 0.25);
  add(root, Geo.box, dk, -width - 0.8, 0.5, 0.9, 1.1, 1.0, 1.0, 0, 0.4, 0.1);
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) add(root, Geo.box, BASIC(glowC), sx * width, 1.4 + i * 1.2, 0.59, 0.16, 0.34, 0.04);
    glowSprite(root, glowC, 1.8, sx * width, height - 0.4, 0.3, 0.45);
  }
  add(root, Geo.octa, GLASS(glowC, 0.85), 0, height + 1.5, 0, 0.32, 0.55, 0.32);
  glowSprite(root, glowC, 2.6, 0, height + 1.5, 0, 0.55);
  return root;
}

function buildRuin(variant = 0, stoneC = '#8e8aa0', glowC = '#b6a2ff') {
  const root = new THREE.Group();
  const st = TOON(stoneC), dk = TOON(shade(stoneC, -0.14));
  if (variant === 0) {
    add(root, Geo.box, st, 0, 1.2, 0, 1.3, 2.4, 1.3, 0.08, 0.3, 0.06);
    add(root, Geo.box, dk, 0.2, 2.5, 0, 1.6, 0.3, 1.6, 0, 0.3, 0.1);
    add(root, Geo.octa, BASIC(glowC), 0.1, 1.7, 0.66, 0.1, 0.22, 0.04);
  } else if (variant === 1) {
    add(root, Geo.box, dk, 0, 0.25, 0, 2.6, 0.5, 2.6, 0, 0.4, 0);
    add(root, Geo.box, st, -0.6, 1.0, 0, 0.9, 1.5, 0.9, 0.1, 0.2, 0.15);
    add(root, Geo.box, st, 0.7, 0.7, 0.3, 1.1, 0.9, 1.0, -0.1, 0.5, 0.1);
  } else {
    add(root, Geo.box, st, 0, 1.6, 0, 0.8, 3.2, 0.8, 0, 0.2, 0.08);
    add(root, Geo.box, dk, 0.1, 3.3, 0, 1.1, 0.24, 1.1, 0, 0.2, 0.15);
    add(root, Geo.octa, BASIC(glowC), 0.05, 2.2, 0.42, 0.08, 0.2, 0.04);
  }
  return root;
}

function buildStandingStones(stoneC = '#7d8496', glowC = '#9fe8ff') {
  const root = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU, r = 10.5;
    const h = 2.4 + (i % 3) * 0.6;
    add(root, Geo.box, TOON(shade(stoneC, (i % 2 ? 0.05 : -0.05))), Math.cos(a) * r, h / 2 + 0.2, Math.sin(a) * r, 1.0, h + (i % 2) * 0.5, 0.7, (i % 2 ? 0.08 : -0.06), -a + Math.PI / 2, 0.05 * (i % 3 - 1));
    add(root, Geo.octa, BASIC(glowC), Math.cos(a) * (r - 0.42), 1.5, Math.sin(a) * (r - 0.42), 0.08, 0.18, 0.04, 0, -a, 0);
  }
  const circle = new THREE.Mesh(new THREE.PlaneGeometry(17, 17), new THREE.MeshBasicMaterial({ map: magicTex(glowC), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  circle.rotation.x = -Math.PI / 2; circle.position.y = 0.12; root.add(circle);
  root.userData = { spin: [{ o: circle, s: 0.12 }] };
  return root;
}

function buildLavaPool(r = 6, rnd = Math.random) {
  const root = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.CircleGeometry(r, 26), BASIC('#ff6a22'));
  outer.rotation.x = -Math.PI / 2; outer.position.y = 0.07; root.add(outer);
  const mid = new THREE.Mesh(new THREE.CircleGeometry(r * 0.72, 22), BASIC('#ffb23a'));
  mid.rotation.x = -Math.PI / 2; mid.position.y = 0.09; root.add(mid);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(r * 0.4, 18), BASIC('#fff08a'));
  inner.rotation.x = -Math.PI / 2; inner.position.y = 0.11; root.add(inner);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + rnd() * 0.3, rad = r * (0.95 + rnd() * 0.18);
    const m = add(root, Geo.dodeca, TOON('#4a3a36'), Math.cos(a) * rad, 0.25, Math.sin(a) * rad, 1.1 + rnd() * 0.6, 0.7 + rnd() * 0.4, 1.0 + rnd() * 0.5, rnd(), rnd() * TAU, 0);
  }
  glowSprite(root, '#ff8a3c', r * 3.0, 0, 1.2, 0, 0.36);
  root.userData = { spin: [], lava: outer };
  return root;
}

function buildCraterBoss(rnd = Math.random) {
  const root = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU, rad = 11 + rnd() * 1.5;
    add(root, Geo.dodeca, TOON(i % 2 ? '#4a3833' : '#5d4438'), Math.cos(a) * rad, 0.8 + rnd() * 0.8, Math.sin(a) * rad, 1.6 + rnd() * 1.0, 1.4 + rnd() * 1.3, 1.4 + rnd() * 0.9, rnd() * 0.5, rnd() * TAU, rnd() * 0.4);
  }
  const outer = new THREE.Mesh(new THREE.CircleGeometry(8.5, 26), BASIC('#ff6a22')); outer.rotation.x = -Math.PI / 2; outer.position.y = 0.07; root.add(outer);
  const mid = new THREE.Mesh(new THREE.CircleGeometry(6, 22), BASIC('#ffb23a')); mid.rotation.x = -Math.PI / 2; mid.position.y = 0.09; root.add(mid);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(3.2, 18), BASIC('#fff08a')); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.11; root.add(inner);
  glowSprite(root, '#ff7a2e', 24, 0, 1.5, 0, 0.34);
  root.userData = { spin: [], lava: outer };
  return root;
}

function buildMushroom(s = 1, color = '#8f7bff', glow = '#c8b8ff') {
  const root = new THREE.Group();
  add(root, Geo.cyl6, TOON('#d9d2c2'), 0, 0.55, 0, 0.14, 1.1, 0.14);
  add(root, Geo.sphere, TOON(color), 0, 1.15, 0, 0.55, 0.34, 0.55);
  add(root, Geo.sphere, BASIC(glow, 0.8), -0.2, 1.3, 0.15, 0.07, 0.05, 0.07);
  add(root, Geo.sphere, BASIC(glow, 0.8), 0.22, 1.24, 0.2, 0.05, 0.04, 0.05);
  glowSprite(root, glow, 1.8, 0, 1.2, 0, 0.45);
  root.scale.setScalar(s);
  return root;
}

function buildFireflies(color = '#9fe8ff', count = 120, box = 70) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const r = rng(991);
  for (let i = 0; i < count * 3; i++) pos[i] = (r() - 0.5) * box;
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: FX.glowTex(color), color, size: 1.1, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}
