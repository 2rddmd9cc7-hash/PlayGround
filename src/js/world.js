// ===== ECLIPSE: MUNDO ABERTO — TERRENO, REGIÕES, VILAS, PONTOS DE INTERESSE =====
const WORLD = { minX: -410, maxX: 440, minZ: -320, maxZ: 430, cx: 15, cz: 55, rx: 395, rz: 350, playR: 0.92, waterY: -4.2 };

function rawHeight(x, z) {
  let h = 6 + (fbm(x * 0.0042 + 2.7, z * 0.0042 + 9.1, 4, 13) - 0.5) * 21;
  h += (fbm(x * 0.013 + 7.2, z * 0.013 + 1.4, 3, 41) - 0.5) * 5.5;
  return h;
}
const _flatSpots = [];
for (const k in VILLAGES) { const p = VILLAGES[k].pos; _flatSpots.push({ x: p[0], z: p[1], r: 25, blend: 52, off: 0 }); }
for (const k in POIS) { const p = POIS[k]; _flatSpots.push({ x: p[0], z: p[1], r: p.r + 2, blend: p.r + 22, off: k === 'caldeira' ? -0.5 : 0.1 }); }
for (const s of _flatSpots) s.h = rawHeight(s.x, s.z) + s.off;

function terrainHeight(x, z) {
  let h = rawHeight(x, z);
  for (const s of _flatSpots) {
    const dx = x - s.x, dz = z - s.z;
    if (dx > s.blend || dx < -s.blend || dz > s.blend || dz < -s.blend) continue;
    const d = Math.hypot(dx, dz);
    if (d < s.blend) { const w = 1 - smoothstep(s.r, s.blend, d); h = lerp(h, s.h, w); }
  }
  const nd = Math.hypot((x - WORLD.cx) / WORLD.rx, (z - WORLD.cz) / WORLD.rz);
  const rim = smoothstep(0.84, 1.2, nd);
  h += rim * rim * 62;
  return h;
}
function terrainSlope(x, z) {
  const h = terrainHeight(x, z);
  return Math.abs(terrainHeight(x + 2.5, z) - h) + Math.abs(terrainHeight(x, z + 2.5) - h);
}
function worldNorm(x, z) { return Math.hypot((x - WORLD.cx) / WORLD.rx, (z - WORLD.cz) / WORLD.rz); }
function inPlayable(x, z, margin = 0) { return worldNorm(x, z) < WORLD.playR - margin; }
function clampToPlayable(pos) {
  const nx = (pos.x - WORLD.cx) / WORLD.rx, nz = (pos.z - WORLD.cz) / WORLD.rz;
  const nd = Math.hypot(nx, nz);
  if (nd > WORLD.playR) {
    const s = WORLD.playR / nd;
    pos.x = WORLD.cx + nx * s * WORLD.rx; pos.z = WORLD.cz + nz * s * WORLD.rz;
  }
}
function regionAt(x, z) {
  let best = 'aurora', bestScore = 1e9;
  for (const id in REGIONS) {
    const r = REGIONS[id];
    const d = Math.hypot(x - r.center[0], z - r.center[1]) / r.r;
    if (d < bestScore) { bestScore = d; best = id; }
  }
  return best;
}

// ---------- ESTRADAS ----------
const ROADS = [
  [[34, 92], [-55, 62], [-135, 12], [-220, -30]],
  [[34, 92], [46, 25], [54, -55], [46, -110], [42, -158]],
  [[34, 92], [100, 60], [152, 8], [200, -90]],
  [[42, -158], [118, -172], [200, -135]],
  [[34, 92], [68, 150], [125, 225]],
  [[125, 225], [152, 262], [188, 290]],
  [[-220, -30], [-125, -94], [-22, -142], [42, -158]],
];
const _roadSamples = [];
function roadDistance(x, z) {
  let best = 1e9;
  for (let i = 0; i < _roadSamples.length; i += 2) {
    const dx = x - _roadSamples[i], dz = z - _roadSamples[i + 1];
    const d = dx * dx + dz * dz; if (d < best) best = d;
  }
  return Math.sqrt(best);
}

function buildRoads() {
  const scene = Engine.scene;
  const group = new THREE.Group();
  for (const pts of ROADS) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[2] === undefined ? p[1] : p[1])), false, 'catmullrom', 0.5);
    const len = curve.getLength(); const n = Math.max(8, Math.floor(len / 3));
    const positions = [], colors = [], indices = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n; const p = curve.getPoint(t); const tan = curve.getTangent(t);
      const px = -tan.z, pz = tan.x; const pl = Math.hypot(px, pz) || 1;
      const w = 2.4 + Math.sin(i * 0.7) * 0.35;
      for (const side of [-1, 1]) {
        const x = p.x + (px / pl) * w * side, z = p.z + (pz / pl) * w * side;
        positions.push(x, terrainHeight(x, z) + 0.1, z);
        const c = new THREE.Color(side < 0 ? '#c8b38b' : '#bda57c').multiplyScalar(0.92 + hash2(i, side + 3, 5) * 0.16);
        colors.push(c.r, c.g, c.b);
      }
      if (i % 2 === 0) { _roadSamples.push(p.x, p.z); }
      if (i < n) { const a = i * 2; indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices); geo.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.Mesh(geo, mat); group.add(mesh);
  }
  scene.add(group);
}

function buildTerrain() {
  const scene = Engine.scene;
  const SEG = 144;
  const W = WORLD.maxX - WORLD.minX, D = WORLD.maxZ - WORLD.minZ;
  const positions = new Float32Array((SEG + 1) * (SEG + 1) * 3);
  const colors = new Float32Array((SEG + 1) * (SEG + 1) * 3);
  const indices = [];
  const regCols = {};
  for (const id in REGIONS) regCols[id] = REGIONS[id].colors.map(c => new THREE.Color(c));
  const rockCol = new THREE.Color('#8a8272'), rockAsh = new THREE.Color('#6e5648'), snowC = new THREE.Color('#eef6ff');
  const tmp = new THREE.Color(), out = new THREE.Color();
  let vi = 0;
  for (let iz = 0; iz <= SEG; iz++) {
    for (let ix = 0; ix <= SEG; ix++) {
      const x = WORLD.minX + (ix / SEG) * W, z = WORLD.minZ + (iz / SEG) * D;
      const h = terrainHeight(x, z);
      positions[vi * 3] = x; positions[vi * 3 + 1] = h; positions[vi * 3 + 2] = z;
      // pesos das regiões
      let tw = 0; out.setRGB(0, 0, 0);
      const ws = [];
      for (const id in REGIONS) {
        const r = REGIONS[id];
        const d = Math.hypot(x - r.center[0], z - r.center[1]);
        const w = 1 - smoothstep(r.r * 0.55, r.r * 1.3, d);
        ws.push([id, w]); tw += w;
      }
      if (tw < 0.0001) { ws.length = 0; ws.push(['aurora', 1]); tw = 1; }
      const n1 = fbm(x * 0.03 + 4, z * 0.03 + 8, 2, 5), n2 = fbm(x * 0.09, z * 0.09, 2, 71);
      for (const [id, w] of ws) {
        if (w <= 0) continue;
        const pal = regCols[id];
        const a = pal[0], b = pal[1], c = pal[2];
        tmp.copy(a).lerp(b, smoothstep(0.35, 0.68, n1));
        if (n2 > 0.56) tmp.lerp(c, smoothstep(0.56, 0.78, n2) * 0.75);
        const k = w / tw; out.r += tmp.r * k; out.g += tmp.g * k; out.b += tmp.b * k;
      }
      const slope = terrainSlope(x, z);
      const rid = regionAt(x, z);
      if (slope > 1.05) {
        const rs = rid === 'cinzas' ? rockAsh : (rid === 'cristal' ? new THREE.Color('#9fb6cf') : rockCol);
        out.lerp(rs, smoothstep(1.05, 3.2, slope) * 0.85);
      }
      if (rid === 'cristal' && slope > 0.3 && h > 4) out.lerp(snowC, 0.2);
      // variação sutil de luz
      const v = 0.94 + hash2(ix, iz, 3) * 0.1;
      colors[vi * 3] = out.r * v; colors[vi * 3 + 1] = out.g * v; colors[vi * 3 + 2] = out.b * v;
      vi++;
    }
  }
  for (let iz = 0; iz < SEG; iz++) for (let ix = 0; ix < SEG; ix++) {
    const a = iz * (SEG + 1) + ix, b = a + 1, c = a + SEG + 1, d = c + 1;
    indices.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  // água
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshLambertMaterial({ color: '#4aa6d8', transparent: true, opacity: 0.82 }));
  water.rotation.x = -Math.PI / 2; water.position.y = WORLD.waterY;
  scene.add(water);
  return mesh;
}

// ---------- DADOS DE APOIO DO MUNDO ----------
const NPC_NAMES = {
  lumen: { quest: 'Ancião Aldric', merchant: 'Mercadora Lia', guild: 'Guardiã Celeste', stable: 'Cavaleira Sella' },
  sylva: { quest: 'Mestra Yara', merchant: 'Boticária Nira', guild: 'Mestre do Véu', stable: 'Domadora Faun' },
  glacier: { quest: 'Vidente Nival', merchant: 'Comerciante Frost', guild: 'Guardião do Norte', stable: 'Cavaleiro Boreas' },
  ember: { quest: 'Forjador Brann', merchant: 'Ferrageira Torv', guild: 'Capitão do Ferro', stable: 'Domadora Cinza' },
};
const NPC_ROLE_INFO = {
  quest: { label: 'Mensageiro de Missões', color: '#f6c66b', icon: 'dawn' },
  merchant: { label: 'Mercador', color: '#ffb36b', icon: 'bolt' },
  guild: { label: 'Guardião da Guilda', color: '#7fd4ff', icon: 'shield' },
  stable: { label: 'Mestra de Montarias', color: '#9fe06c', icon: 'wind' },
};

const world = {
  colliders: [], interactables: [], npcs: [], spinners: [], villages: {}, pois: [], ambient: null,
  ambientRegion: 'aurora', flames: [], signMeshes: [],
};
function addCollider(x, z, r) { world.colliders.push({ x, z, r }); }

function tryPlace(x, z, radius, minDist = 2.2) {
  if (!inPlayable(x, z, 0.03)) return false;
  if (regionAt(x, z) === 'cristal' && terrainSlope(x, z) > 6) return false;
  for (const c of world.colliders) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < (c.r + radius + minDist) * (c.r + radius + minDist) * 0.3) return false; }
  return true;
}

function buildVillages() {
  const scene = Engine.scene;
  for (const vid in VILLAGES) {
    const v = VILLAGES[vid];
    const [vx, vz] = v.pos, baseY = terrainHeight(vx, vz);
    const g = new THREE.Group(); g.position.set(vx, baseY, vz); scene.add(g);
    const guild = GUILDS[v.guild] || GUILDS.astral;
    const guildColor = guild.color;

    // praça e fonte
    const fountain = buildFountain(v.plaza, guildColor);
    fountain.position.set(0, 0, 0); g.add(fountain);
    world.spinners.push(...fountain.userData.spin); addCollider(vx, vz, 1.8);

    // santuário
    const [sx, sz] = v.shrine; const sy = terrainHeight(sx, sz);
    const shrine = buildShrine(v, guildColor); shrine.position.set(sx - vx, sy - baseY, sz - vz); g.add(shrine);
    shrine.userData.pos.set(sx, sy, sz);
    world.spinners.push(...shrine.userData.spin);
    addCollider(sx, sz, 2.2);
    world.interactables.push({ type: 'shrine', x: sx, z: sz, r: 3.4, name: `Santuário de ${v.name}`, village: vid });

    // caminho da praça ao santuário
    const dirx = sx - vx, dirz = sz - vz, dl = Math.hypot(dirx, dirz) || 1, ux = dirx / dl, uz = dirz / dl;
    for (let d = 7.4; d < dl - 3.2; d += 2.2) {
      const px = vx + ux * d, pz = vz + uz * d;
      const tile = add(g, Geo.box, TOON(px % 2 > 0.5 ? '#cdc2ab' : '#bfb39a'), px - vx, terrainHeight(px, pz) - baseY + 0.08, pz - vz, 2.5, 0.12, 1.5, 0, Math.atan2(ux, uz), 0);
    }
    // casas ao redor da praça
    const shrineAngle = Math.atan2(dirx, dirz);
    const rnd = rng(vid.length * 977 + 31);
    const slots = 8;
    for (let i = 0; i < slots; i++) {
      const a = (i / slots) * TAU + rnd() * 0.14;
      let da = Math.abs(((a - shrineAngle + Math.PI) % TAU + TAU) % TAU - Math.PI);
      if (da < 0.42) continue;
      const rad = 16.4 + rnd() * 1.6;
      const hx = vx + Math.sin(a) * rad, hz = vz + Math.cos(a) * rad;
      const hy = terrainHeight(hx, hz);
      const house = buildHouse(v, rnd);
      house.position.set(hx - vx, hy - baseY - 0.05, hz - vz);
      house.rotation.y = Math.atan2(vx - hx, vz - hz);
      g.add(house);
      addCollider(hx, hz, 4.5);
    }
    // barracas
    for (const side of [-1, 1]) {
      const a = shrineAngle + side * (Math.PI / 2 + 0.15) + 0.35;
      const rad = 9.2; const x = vx + Math.sin(a) * rad, z = vz + Math.cos(a) * rad, y = terrainHeight(x, z);
      const stall = buildStall(side > 0 ? v.roof : '#3f6fa8', side > 0 ? '#f3e2be' : '#f3e2be');
      stall.position.set(x - vx, y - baseY, z - vz); stall.rotation.y = Math.atan2(vx - x, vz - z);
      // posição local no grupo: como o grupo está em (vx, baseY, vz), usar coordenadas locais
      stall.position.set(x - vx, y - baseY, z - vz);
      g.add(stall); addCollider(x, z, 2.2);
    }
    // lanternas
    for (let i = 0; i < 4; i++) {
      const a = shrineAngle + Math.PI / 4 + i * Math.PI / 2;
      const x = vx + Math.sin(a) * 7.6, z = vz + Math.cos(a) * 7.6, y = terrainHeight(x, z);
      const l = buildLantern(3.3); l.position.set(x - vx, y - baseY, z - vz); g.add(l); addCollider(x, z, 0.35);
    }
    // estandartes
    for (const side of [-1, 1]) {
      const x = sx + side * 4.2 - ux * 2.5, z = sz + side * 4.2 - uz * 2.5, y = terrainHeight(x, z);
      const b = buildBanner(guildColor, '#fff2cf'); b.position.set(x - vx, y - baseY, z - vz); b.rotation.y = Math.atan2(vx - x, vz - z) + Math.PI / 2; b.scale.setScalar(0.95); g.add(b);
    }

    // NPCs
    const roles = [
      { role: 'quest', da: 0.95, rad: 4.9 },
      { role: 'merchant', da: 2.35, rad: 5.4 },
      { role: 'guild', da: -1.05, rad: 5.1 },
      { role: 'stable', da: -2.4, rad: 5.6 },
    ];
    const npcs = [];
    for (const rd of roles) {
      const a = shrineAngle + rd.da;
      let nx = vx + Math.sin(a) * rd.rad, nz = vz + Math.cos(a) * rd.rad;
      const ny = terrainHeight(nx, nz);
      const model = buildNpcModel(rd.role, v.roof, guildColor);
      model.position.set(nx, ny, nz);
      model.rotation.y = Math.atan2(vx - nx, vz - nz);
      scene.add(model);
      const npc = {
        id: `${vid}_${rd.role}`, role: rd.role, village: vid, name: NPC_NAMES[vid][rd.role],
        label: NPC_ROLE_INFO[rd.role].label, x: nx, z: nz, y: ny, baseY: ny, model, yaw: model.rotation.y,
        seed: rnd() * 10, marker: 'idle', tagEl: null,
      };
      npcs.push(npc); world.npcs.push(npc);
      world.interactables.push({ type: 'npc', x: nx, z: nz, r: 3.6, npc, name: npc.name });
    }
    world.villages[vid] = { g, npcs, pos: new THREE.Vector3(vx, baseY, vz), shrine: new THREE.Vector3(sx, sy, sz) };
  }
}

function buildPois() {
  const scene = Engine.scene;
  for (const pid in POIS) {
    const p = POIS[pid];
    const [px, pz] = p.pos; const py = terrainHeight(px, pz);
    const g = new THREE.Group(); g.position.set(px, py, pz); scene.add(g);
    if (pid === 'clareira') {
      g.add(buildStandingStones('#7d8496', '#9fe8ff'));
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.6; add(g, Geo.octa, GLASS('#6fd8ff', 0.8), Math.cos(a) * 13, 1.4, Math.sin(a) * 13, 0.6, 1.5, 0.6, 0.2, a, 0.2); glowSprite(g, '#9fe8ff', 3.5, Math.cos(a) * 13, 1.5, Math.sin(a) * 13, 0.5); }
    } else if (pid === 'ruinas') {
      g.add(buildArch('#8e8aa0', '#b6a2ff', 3.0, 5.8));
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; const r = buildRuin(i % 3, '#8e8aa0', '#b6a2ff'); r.position.set(Math.cos(a) * 11, 0, Math.sin(a) * 11); r.rotation.y = -a; r.scale.setScalar(1.2 + (i % 2) * 0.3); g.add(r); addCollider(px + Math.cos(a) * 11, pz + Math.sin(a) * 11, 1.6); }
      const circle = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ map: magicTex('#b6a2ff'), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
      circle.rotation.x = -Math.PI / 2; circle.position.y = 0.14; g.add(circle); world.spinners.push({ o: circle, s: 0.14 });
    } else if (pid === 'altar') {
      g.add(buildArch('#a8c4de', '#a8efff', 2.8, 5.6));
      const cpos = [[-10, -6, 1.5], [10, -7, 1.9], [-8, 8, 1.2], [9, 8, 1.4], [0, -13, 1.1]];
      for (const [cx, cz, sc] of cpos) { const cr = buildCrystal(sc, '#9fe4ff', '#d8fbff'); cr.position.set(cx, 0, cz); g.add(cr); addCollider(px + cx, pz + cz, 1.2 * sc); }
      const circle = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: magicTex('#a8efff'), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
      circle.rotation.x = -Math.PI / 2; circle.position.y = 0.14; g.add(circle); world.spinners.push({ o: circle, s: 0.12 });
    } else if (pid === 'caldeira') {
      const crater = buildCraterBoss(rng(77)); g.add(crater);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; const cr = buildCrystal(1.2, '#ff9a4a', '#ffd27a'); cr.position.set(Math.cos(a) * 14.5, 0, Math.sin(a) * 14.5); g.add(cr); addCollider(px + Math.cos(a) * 14.5, pz + Math.sin(a) * 14.5, 1.0); }
    }
    world.pois.push({ id: pid, def: p, x: px, y: py, z: pz, group: g, bossKey: p.boss, bossLvl: REGIONS[p.region].level[1] + 2, spawned: false, dead: false, respawnT: 0 });
  }
}

function buildNature() {
  const scene = Engine.scene;
  const deco = new THREE.Group(); scene.add(deco);
  world.decoGroup = deco;
  const regs = {
    aurora: { trees: 44, rocks: 20, crystals: 0, pools: 0, bushes: 10, mushrooms: 0, kinds: ['sakura', 'sakura', 'sakura', 'round'] },
    sussurro: { trees: 60, rocks: 16, crystals: 0, pools: 0, bushes: 6, mushrooms: 16, kinds: ['pine', 'pine', 'pine', 'pine'] },
    cristal: { trees: 27, rocks: 16, crystals: 13, pools: 0, bushes: 0, mushrooms: 0, kinds: ['frost', 'frost', 'pine'] },
    cinzas: { trees: 9, rocks: 24, crystals: 7, pools: 5, bushes: 0, mushrooms: 0, kinds: ['dead'] },
  };
  for (const rid in regs) {
    const r = REGIONS[rid], cfg = regs[rid], rnd = rng(rid.charCodeAt(0) * 733 + 17);
    const placeOK = (x, z, rad, minD = 3.5) => tryPlace(x, z, rad, minD) && roadDistance(x, z) > rad + 3.0;
    let placed = 0, tries = 0;
    while (placed < cfg.trees && tries < cfg.trees * 14) {
      tries++;
      const a = rnd() * TAU, rad = Math.sqrt(rnd()) * r.r * 0.9;
      const x = r.center[0] + Math.cos(a) * rad, z = r.center[1] + Math.sin(a) * rad;
      if (!inPlayable(x, z, 0.02)) continue;
      // aglomerações: aceita mais em certas áreas usando ruído
      if (fbm(x * 0.012, z * 0.012, 2, 9) < 0.36) continue;
      if (!placeOK(x, z, 1.2, 4.2)) continue;
      const kind = pick(cfg.kinds, rnd), s = 0.85 + rnd() * 0.5;
      const t = buildTree(kind, s, rnd); t.position.set(x, terrainHeight(x, z) - 0.06, z);
      deco.add(t); placed++;
      addCollider(x, z, kind === 'dead' ? 0.5 * s : 0.62 * s);
    }
    // arbustos
    for (let i = 0; i < cfg.bushes; i++) {
      const a = rnd() * TAU, rad = Math.sqrt(rnd()) * r.r * 0.8, x = r.center[0] + Math.cos(a) * rad, z = r.center[1] + Math.sin(a) * rad;
      if (!placeOK(x, z, 0.8, 2.5)) continue;
      const b = buildTree('bush', 0.7 + rnd() * 0.5, rnd); b.position.set(x, terrainHeight(x, z), z); deco.add(b);
    }
    // rochas
    for (let i = 0; i < cfg.rocks; i++) {
      const a = rnd() * TAU, rad = Math.sqrt(rnd()) * r.r * 0.88, x = r.center[0] + Math.cos(a) * rad, z = r.center[1] + Math.sin(a) * rad;
      if (!placeOK(x, z, 1.0, 3.0)) continue;
      const s = 0.6 + rnd() * 1.3;
      const rc = buildRock(s, rid === 'cinzas' ? '#5d4a42' : rid === 'cristal' ? '#9fb2c8' : rid === 'sussurro' ? '#6f7a78' : '#9a958c', rnd);
      rc.position.set(x, terrainHeight(x, z) - 0.1, z); deco.add(rc); addCollider(x, z, s * 0.9);
    }
    // cristais
    for (let i = 0; i < cfg.crystals; i++) {
      const a = rnd() * TAU, rad = Math.sqrt(rnd()) * r.r * 0.82, x = r.center[0] + Math.cos(a) * rad, z = r.center[1] + Math.sin(a) * rad;
      if (!placeOK(x, z, 1.0, 4.0)) continue;
      const s = 0.7 + rnd() * 0.9;
      const cr = buildCrystal(s, rid === 'cinzas' ? '#ff9a4a' : '#8fe4ff', rid === 'cinzas' ? '#ffd27a' : '#c8f6ff', rnd);
      cr.position.set(x, terrainHeight(x, z) - 0.1, z); deco.add(cr); addCollider(x, z, s * 0.75);
    }
    // poças de lava
    for (let i = 0; i < cfg.pools; i++) {
      const a = rnd() * TAU, rad = (0.25 + rnd() * 0.55) * r.r, x = r.center[0] + Math.cos(a) * rad, z = r.center[1] + Math.sin(a) * rad;
      if (!placeOK(x, z, 6, 2) || roadDistance(x, z) < 10) continue;
      const pool = buildLavaPool(4 + rnd() * 3.5, rnd); pool.position.set(x, terrainHeight(x, z), z); deco.add(pool);
    }
    // cogumelos
    for (let i = 0; i < cfg.mushrooms; i++) {
      const a = rnd() * TAU, rad = Math.sqrt(rnd()) * r.r * 0.85, x = r.center[0] + Math.cos(a) * rad, z = r.center[1] + Math.sin(a) * rad;
      if (!placeOK(x, z, 0.45, 1.2)) continue;
      const m = buildMushroom(0.8 + rnd() * 1.1, rnd() > 0.4 ? '#8f7bff' : '#5fd8d0', rnd() > 0.4 ? '#c8b8ff' : '#a8fff4');
      m.position.set(x, terrainHeight(x, z) - 0.05, z); m.rotation.y = rnd() * TAU; deco.add(m);
    }
  }
  buildGrassAndFlowers();
}

function buildGrassAndFlowers() {
  const rnd = rng(12345);
  // grama em tufos (InstancedMesh)
  const grassGeo = new THREE.ConeGeometry(0.22, 0.85, 4); grassGeo.translate(0, 0.42, 0);
  const grassMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const grassCount = 420;
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  const dummy = new THREE.Object3D(); const col = new THREE.Color();
  let gi = 0, guard = 0;
  const grassPal = { aurora: ['#7cc25c', '#93d06a', '#65ad50'], sussurro: ['#4f9a78', '#63b08a', '#3f8468'], cristal: ['#cfe4f5', '#e2f0fb', '#b9d6ec'], cinzas: ['#a17a4c', '#8a6740', '#b78a58'] };
  while (gi < grassCount && guard++ < 5000) {
    const rid = pick(['aurora', 'sussurro', 'sussurro', 'cristal', 'cinzas', 'cinzas'], rnd);
    const r = REGIONS[rid]; const a = rnd() * TAU, rad = Math.sqrt(rnd()) * r.r * 0.85;
    const x = r.center[0] + Math.cos(a) * rad, z = r.center[1] + Math.sin(a) * rad;
    if (!inPlayable(x, z) || roadDistance(x, z) < 3.4) continue;
    const y = terrainHeight(x, z);
    dummy.position.set(x, y, z); dummy.rotation.set((rnd() - 0.5) * 0.3, rnd() * TAU, (rnd() - 0.5) * 0.3);
    const s = 0.7 + rnd() * 0.9; dummy.scale.set(s, s * (0.8 + rnd() * 0.7), s); dummy.updateMatrix();
    grass.setMatrixAt(gi, dummy.matrix);
    col.set(pick(grassPal[rid], rnd)); grass.setColorAt(gi, col);
    gi++;
  }
  grass.count = gi; grass.instanceMatrix.needsUpdate = true; if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
  grass.frustumCulled = false;
  Engine.scene.add(grass);

  // flores
  const flowerGeo = new THREE.IcosahedronGeometry(0.16, 0); flowerGeo.translate(0, 0.32, 0);
  const flowerMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const flowerCount = 300;
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const fPal = { aurora: ['#ffd0e2', '#fff2a8', '#ffffff', '#ffb3d1', '#c8b8ff'], sussurro: ['#b9a8ff', '#8fe8e0', '#d8c8ff'], cristal: ['#ffffff', '#cfe8ff'], cinzas: ['#ffb36b', '#ff8a5c'] };
  let fi = 0; guard = 0;
  while (fi < flowerCount && guard++ < 5000) {
    const rid = pick(['aurora', 'aurora', 'sussurro', 'cristal', 'cinzas'], rnd);
    const r = REGIONS[rid]; const a = rnd() * TAU, rad = Math.sqrt(rnd()) * r.r * 0.85;
    const x = r.center[0] + Math.cos(a) * rad, z = r.center[1] + Math.sin(a) * rad;
    if (!inPlayable(x, z) || roadDistance(x, z) < 3.0) continue;
    dummy.position.set(x, terrainHeight(x, z), z); dummy.rotation.set(0, rnd() * TAU, 0); const s = 0.7 + rnd() * 0.8; dummy.scale.set(s, s, s); dummy.updateMatrix();
    flowers.setMatrixAt(fi, dummy.matrix); col.set(pick(fPal[rid], rnd)); flowers.setColorAt(fi, col); fi++;
  }
  flowers.count = fi; flowers.instanceMatrix.needsUpdate = true; if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  flowers.frustumCulled = false;
  Engine.scene.add(flowers);
}

function buildAmbient() {
  const pts = buildFireflies('#ffe4ef', 150, 62);
  pts.position.set(0, 20, 0);
  Engine.scene.add(pts);
  world.ambient = pts;
}

function buildWorld() {
  FX.init();
  buildTerrain();
  buildRoads();
  buildVillages();
  buildPois();
  buildNature();
  buildAmbient();
}

// resolve colisões circulares de uma posição (x,z) com raio r
function resolveCollisions(pos, r) {
  for (let i = 0; i < world.colliders.length; i++) {
    const c = world.colliders[i];
    const dx = pos.x - c.x, dz = pos.z - c.z;
    const min = r + c.r;
    if (Math.abs(dx) > min * 1.4 || Math.abs(dz) > min * 1.4) continue;
    const d2 = dx * dx + dz * dz;
    if (d2 < min * min) {
      const d = Math.sqrt(d2) || 0.001;
      const push = (min - d);
      pos.x += (dx / d) * push; pos.z += (dz / d) * push;
    }
  }
}

const AMBIENT_COLORS = { aurora: '#ffe1ee', sussurro: '#9fe8ff', cristal: '#ffffff', cinzas: '#ffb066' };
function updateWorld(dt, playerPos) {
  const t = Engine.time;
  for (const sp of world.spinners) { if (sp.o) sp.o.rotation.z += sp.s * dt; }
  // lanterna / cristais pulsam suavemente? (barato: só sprites não)
  if (world.ambient) {
    const rid = world.regionId || 'aurora';
    if (world.ambientRegion !== rid) { world.ambientRegion = rid; world.ambient.material.color.set(AMBIENT_COLORS[rid] || '#ffffff'); }
    if (playerPos) {
      world.ambient.position.set(playerPos.x + Math.sin(t * 0.05) * 3, playerPos.y + 2.5 + Math.sin(t * 0.4) * 0.6, playerPos.z + Math.cos(t * 0.05) * 3);
      world.ambient.rotation.y += dt * 0.045;
    }
  }
  // NPCs olham para o jogador quando perto
  if (playerPos && gameState.screen === 'playing') {
    for (const npc of world.npcs) {
      const dx = playerPos.x - npc.x, dz = playerPos.z - npc.z, d2 = dx * dx + dz * dz;
      if (d2 < 49) {
        const target = Math.atan2(dx, dz);
        npc.yaw = angleLerp(npc.yaw, target, 1 - Math.exp(-dt * 5));
      }
      npc.model.rotation.y = npc.yaw;
      npc.model.position.y = npc.baseY + Math.sin(t * 1.7 + npc.seed) * 0.035;
    }
  }
}
