// ===== ECLIPSE: MOTOR 3D, ENTRADA, CÂMERA E EFEITOS =====
let gameState = {
  screen: 'title',
  settings: { audio: true },
  save: null,
};
const PlayerGlobal = { P: null };

const SUN_DIR = new THREE.Vector3(0.45, 0.62, 0.38).normalize();

const Engine = {
  renderer: null, scene: null, camera: null, canvas: null, root: null,
  w: 1, h: 1, time: 0,
  camYaw: 0, camPitch: 0.34, camDist: 8.6, camYawUsed: 0,
  camTarget: new THREE.Vector3(), camInit: false,
  hemi: null, sun: null, sky: null, skyMat: null, sunSprite: null,
  clouds: [], cloudGroup: null,
  fogColor: new THREE.Color('#bfe3ee'), fogTarget: new THREE.Color('#bfe3ee'), fogNear: 70, fogFar: 360,
  skyTop: new THREE.Color('#3f86e0'), skyBot: new THREE.Color('#ffe2bd'),
  skyTopTarget: new THREE.Color('#3f86e0'), skyBotTarget: new THREE.Color('#ffe2bd'),
  sunColorTarget: new THREE.Color('#fff1d0'), sunIntTarget: 1.9, hemiIntTarget: 1.25,
  groundTintTarget: new THREE.Color('#6b7a52'), groundTint: new THREE.Color('#6b7a52'),
  shakeAmp: 0, shakeT: 0,
  skyTime: 0,

  init(root) {
    this.root = root;
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.setAttribute('tabindex', '0');
    root.appendChild(renderer.domElement);
    this.renderer = renderer; this.canvas = renderer.domElement;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(this.fogColor.getHex(), this.fogNear, this.fogFar);
    scene.background = new THREE.Color('#bfe3ee');
    this.scene = scene;
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1600);
    camera.position.set(24, 12, 82);
    this.camera = camera;
    this.w = window.innerWidth; this.h = window.innerHeight;

    this.hemi = new THREE.HemisphereLight('#d8eeff', '#6b7a52', 1.25);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff2d8', 1.9);
    this.sun.position.set(70, 110, 55);
    scene.add(this.sun);
    const rim = new THREE.DirectionalLight('#8fb8ff', 0.45);
    rim.position.set(-60, 40, -70);
    scene.add(rim);
    scene.add(new THREE.AmbientLight('#ffffff', 0.22));

    // Céu em gradiente
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        topColor: { value: this.skyTop.clone() }, botColor: { value: this.skyBot.clone() },
        sunColor: { value: new THREE.Color('#fff3d0') }, sunDir: { value: SUN_DIR.clone() },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vDir; uniform vec3 topColor; uniform vec3 botColor; uniform vec3 sunColor; uniform vec3 sunDir;
        void main(){ float h = clamp(vDir.y*1.15+0.06, 0.0, 1.0); vec3 col = mix(botColor, topColor, pow(h, 0.62));
          float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
          col += sunColor * (pow(s, 180.0)*0.9 + pow(s, 14.0)*0.22 + pow(s, 3.0)*0.06);
          gl_FragColor = vec4(col, 1.0); }`,
    });
    this.skyMat = skyMat;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 28, 16), skyMat);
    sky.frustumCulled = false; sky.renderOrder = -10;
    scene.add(sky); this.sky = sky;

    const glowTex = makeGlowTexture('#ffe6ab');
    const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#fff2cf', transparent: true, opacity: 0.95, depthWrite: false, depthTest: true, fog: false, blending: THREE.AdditiveBlending }));
    sunSprite.scale.set(150, 150, 1);
    scene.add(sunSprite); this.sunSprite = sunSprite;

    // Nuvens
    this.cloudGroup = new THREE.Group();
    const cloudTexs = [makeCloudTexture(3), makeCloudTexture(9), makeCloudTexture(17)];
    const cr = rng(4242);
    this.clouds = [];
    for (let i = 0; i < 20; i++) {
      const m = new THREE.SpriteMaterial({ map: cloudTexs[i % 3], transparent: true, opacity: 0.55 + cr() * 0.35, depthWrite: false, fog: false });
      const s = new THREE.Sprite(m);
      const sc = 70 + cr() * 90;
      s.scale.set(sc, sc * 0.42, 1);
      s.position.set((cr() - 0.5) * 1100, 95 + cr() * 90, (cr() - 0.5) * 1100);
      s.userData.speed = 1.2 + cr() * 2.2;
      this.cloudGroup.add(s); this.clouds.push(s);
    }
    scene.add(this.cloudGroup);

    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    this.w = window.innerWidth; this.h = window.innerHeight;
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.w, this.h);
    if (typeof UI !== 'undefined' && UI.onResize) UI.onResize();
  },

  setAtmosphere(regionId) {
    const table = {
      aurora: { top: '#3f86e0', bot: '#ffe4c0', fog: '#c6e6f0', sun: '#fff2d6', sunI: 1.95, hemiI: 1.3, ground: '#6f8050', fogFar: 360 },
      sussurro: { top: '#274a63', bot: '#a9d8c6', fog: '#9cc9bb', sun: '#d9f2e6', sunI: 1.55, hemiI: 1.1, ground: '#3c5a48', fogFar: 250 },
      cristal: { top: '#4f8fd8', bot: '#eaf4ff', fog: '#d5e7f5', sun: '#ffffff', sunI: 2.05, hemiI: 1.42, ground: '#9fb4cc', fogFar: 330 },
      cinzas: { top: '#6c4a6e', bot: '#ffb27a', fog: '#dfaa86', sun: '#ffc48f', sunI: 1.75, hemiI: 1.12, ground: '#6b4634', fogFar: 290 },
    };
    const t = table[regionId] || table.aurora;
    this.skyTopTarget.set(t.top); this.skyBotTarget.set(t.bot);
    this.fogTarget.set(t.fog); this.groundTintTarget.set(t.ground);
    this.sunColorTarget.set(t.sun); this.sunIntTarget = t.sunI; this.hemiIntTarget = t.hemiI;
    this.fogFar = t.fogFar;
  },

  updateAtmosphere(dt) {
    this.skyTime += dt;
    const k = 1 - Math.exp(-dt * 1.6);
    this.skyTop.lerp(this.skyTopTarget, k); this.skyBot.lerp(this.skyBotTarget, k);
    this.fogColor.lerp(this.fogTarget, k); this.groundTint.lerp(this.groundTintTarget, k);
    this.skyMat.uniforms.topColor.value.copy(this.skyTop);
    this.skyMat.uniforms.botColor.value.copy(this.skyBot);
    this.scene.fog.color.copy(this.fogColor);
    this.scene.background.copy(this.fogColor);
    this.fogNear = lerp(this.fogNear, 55, k); this.fogFar = lerp(this.fogFar, this.fogFarTarget || 360, k);
    this.scene.fog.near = this.fogNear; this.scene.fog.far = this.fogFar;
    this.sun.color.lerp(this.sunColorTarget, k); this.sun.intensity = lerp(this.sun.intensity, this.sunIntTarget, k);
    this.hemi.intensity = lerp(this.hemi.intensity, this.hemiIntTarget, k);
    this.hemi.groundColor.lerp(this.groundTint, k);
    // posições do céu acompanham a câmera
    const cam = this.camera;
    this.sky.position.copy(cam.position);
    if (this.sunSprite) this.sunSprite.position.copy(cam.position).addScaledVector(SUN_DIR, 640);
    // nuvens
    for (const c of this.clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 620) c.position.x = -620;
    }
  },

  updateCamera(dt) {
    const P = PlayerGlobal.P;
    if (!P) return;
    const k = 1 - Math.exp(-dt * 16);
    const tx = P.pos.x, ty = P.pos.y + 1.75, tz = P.pos.z;
    if (!this.camInit) { this.camTarget.set(tx, ty, tz); this.camInit = true; }
    this.camTarget.x = lerp(this.camTarget.x, tx, k);
    this.camTarget.y = lerp(this.camTarget.y, ty, k);
    this.camTarget.z = lerp(this.camTarget.z, tz, k);
    const cp = Math.cos(this.camPitch), sp = Math.sin(this.camPitch);
    let cx = this.camTarget.x - Math.sin(this.camYaw) * cp * this.camDist;
    let cz = this.camTarget.z - Math.cos(this.camYaw) * cp * this.camDist;
    let cy = this.camTarget.y + sp * this.camDist;
    const gh = terrainHeight(cx, cz) + 0.8;
    if (cy < gh) cy = gh;
    let ox = 0, oy = 0, oz = 0;
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const a = this.shakeAmp * (this.shakeT > 0 ? 1 : 0);
      ox = (Math.random() - 0.5) * a; oy = (Math.random() - 0.5) * a; oz = (Math.random() - 0.5) * a;
    }
    this.camera.position.set(cx + ox, cy + oy, cz + oz);
    this.camera.lookAt(this.camTarget.x + ox * 0.5, this.camTarget.y + oy * 0.5, this.camTarget.z + oz * 0.5);
    this.camYawUsed = this.camYaw;
  },

  shake(amp = 0.35, dur = 0.25) { this.shakeAmp = Math.max(this.shakeAmp * (this.shakeT > 0 ? 1 : 0), amp); this.shakeT = Math.max(this.shakeT, dur); },

  render() { this.renderer.render(this.scene, this.camera); },
};

// ---------- ENTRADA ----------
const Input = {
  keys: {},
  joy: { x: 0, y: 0, active: false },
  lmb: false, rmb: false, dragging: false,
  init() {
    window.addEventListener('keydown', e => {
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        if (document.activeElement === document.body || Engine.canvas === document.activeElement) e.preventDefault();
      }
      this.keys[e.code] = true;
      if (typeof handleKeyDown === 'function') handleKeyDown(e);
    });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; if (typeof handleKeyUp === 'function') handleKeyUp(e); });
    window.addEventListener('blur', () => { this.keys = {}; this.lmb = false; this.rmb = false; this.dragging = false; });
  },
  down(code) { return !!this.keys[code]; },
  clear() { this.keys = {}; this.joy.x = 0; this.joy.y = 0; this.joy.active = false; },
  // x: direita (+), y: frente (+)
  move() {
    let x = 0, y = 0;
    if (this.keys.KeyA || this.keys.ArrowLeft) x -= 1;
    if (this.keys.KeyD || this.keys.ArrowRight) x += 1;
    if (this.keys.KeyW || this.keys.ArrowUp) y += 1;
    if (this.keys.KeyS || this.keys.ArrowDown) y -= 1;
    if (this.joy.active) { x += this.joy.x; y += this.joy.y; }
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  },
};

// ---------- TEMPORIZADORES ----------
const timers = [];
function after(delay, fn) { timers.push({ t: delay, fn }); }
function updateTimers(dt) {
  for (let i = timers.length - 1; i >= 0; i--) {
    timers[i].t -= dt;
    if (timers[i].t <= 0) { const fn = timers[i].fn; timers.splice(i, 1); try { fn(); } catch (e) { console.error(e); } }
  }
}
function clearTimers() { timers.length = 0; }

// ---------- EFEITOS VISUAIS ----------
const FX = {
  list: [], particles: [], glowCache: {}, ringGeo: null, discGeo: null, cylGeo: null, sphereGeo: null,
  init() {
    this.ringGeo = new THREE.RingGeometry(0.8, 1.0, 44);
    this.discGeo = new THREE.CircleGeometry(1, 36);
    this.cylGeo = new THREE.CylinderGeometry(1, 1.15, 1, 18, 1, true);
    this.sphereGeo = new THREE.SphereGeometry(1, 14, 10);
  },
  glowTex(color) {
    if (!this.glowCache[color]) this.glowCache[color] = makeGlowTexture(color);
    return this.glowCache[color];
  },
  baseMat(color, opacity = 1, additive = true) {
    return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  },
  push(obj, dur, onUpdate, onDone) {
    Engine.scene.add(obj);
    this.list.push({ obj, t: 0, dur, onUpdate, onDone });
  },
  easeOut(t) { return 1 - Math.pow(1 - t, 3); },
  ring(pos, opts = {}) {
    const o = Object.assign({ color: '#ffd27a', r0: 0.6, r1: 4.5, dur: 0.45, y: 0.14, opacity: 0.95 }, opts);
    const m = new THREE.Mesh(this.ringGeo, this.baseMat(o.color, o.opacity));
    m.rotation.x = -Math.PI / 2;
    m.position.set(pos.x, pos.y + o.y, pos.z);
    this.push(m, o.dur, (k, tp) => {
      const r = lerp(o.r0, o.r1, this.easeOut(k));
      m.scale.set(r, r, 1); m.material.opacity = o.opacity * (1 - tp);
    });
  },
  disc(pos, color, r, dur, opacity = 0.42) {
    const m = new THREE.Mesh(this.discGeo, this.baseMat(color, opacity));
    m.rotation.x = -Math.PI / 2;
    m.position.set(pos.x, pos.y + 0.1, pos.z);
    m.scale.setScalar(r);
    this.push(m, dur, (k, tp) => {
      m.material.opacity = opacity * (0.55 + 0.45 * Math.abs(Math.sin(tp * 9))) * (tp > 0.82 ? (1 - tp) / 0.18 : 1);
    });
  },
  slash(pos, yaw, color, range = 3.4, arc = 2.15, dur = 0.24) {
    const geo = new THREE.RingGeometry(range * 0.5, range, 22, 1, -Math.PI / 2 - arc / 2, arc);
    const m = new THREE.Mesh(geo, this.baseMat(color, 0.95));
    const g = new THREE.Group(); g.position.set(pos.x, pos.y + 0.95, pos.z); g.rotation.y = yaw;
    const inner = new THREE.Mesh(geo, this.baseMat('#ffffff', 0.5)); inner.rotation.x = -Math.PI / 2; inner.scale.setScalar(0.82);
    m.rotation.x = -Math.PI / 2; g.add(m); g.add(inner);
    this.push(g, dur, (k, tp) => {
      m.material.opacity = 0.95 * (1 - tp); inner.material.opacity = 0.5 * (1 - tp);
      const s = lerp(0.82, 1.08, this.easeOut(k)); g.scale.set(s, 1, s);
    }, () => geo.dispose());
  },
  pillar(pos, color, r = 1.5, h = 10, dur = 0.7) {
    const m = new THREE.Mesh(this.cylGeo, this.baseMat(color, 0.8));
    m.position.set(pos.x, pos.y + h / 2, pos.z); m.scale.set(r, h, r);
    this.push(m, dur, (k, tp) => {
      m.material.opacity = 0.8 * Math.sin(Math.min(1, tp * 1.0) * Math.PI) * (1 - tp * 0.3);
      const s = r * (1 + (1 - k) * 0.6); m.scale.set(s, h, s);
      m.position.y = pos.y + h / 2 + tp * 1.5;
    });
  },
  beam(a, b, color, width = 0.25, dur = 0.3) {
    const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
    if (len < 0.01) return;
    const m = new THREE.Mesh(this.cylGeo, this.baseMat(color, 0.9));
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    m.scale.set(width, len, width);
    this.push(m, dur, (k, tp) => { m.material.opacity = 0.9 * (1 - tp); m.scale.x = m.scale.z = width * (1 - tp * 0.6); });
  },
  spear(pos, yaw, color, len = 8, width = 0.9, dur = 0.35) {
    const geo = new THREE.ConeGeometry(width, len, 10, 1, true);
    const m = new THREE.Mesh(geo, this.baseMat(color, 0.75));
    m.position.set(pos.x + Math.sin(yaw) * len * 0.45, pos.y + 1.1, pos.z + Math.cos(yaw) * len * 0.45);
    m.rotation.x = Math.PI / 2; m.rotation.z = -yaw;
    const holder = new THREE.Group(); holder.add(m);
    // orientação: cone aponta +Y local -> girar para a direção (sin yaw, 0, cos yaw)
    m.rotation.set(Math.PI / 2, 0, 0); holder.rotation.y = yaw;
    this.push(holder, dur, (k, tp) => { m.material.opacity = 0.75 * (1 - tp); m.scale.set(1 - tp * 0.5, 1 + tp * 0.25, 1 - tp * 0.5); }, () => geo.dispose());
  },
  flash(pos, color = '#fff3d0', size = 4, dur = 0.3) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex(color), color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    s.position.set(pos.x, pos.y + 1.0, pos.z);
    this.push(s, dur, (k, tp) => { const sc = size * (0.4 + this.easeOut(k) * 1.1); s.scale.set(sc, sc, 1); s.material.opacity = 0.95 * (1 - tp); });
  },
  shockwave(pos, color = '#ffe3a0', r = 7, dur = 0.5, h = 1.2) {
    const geo = new THREE.TorusGeometry(1, 0.06, 6, 36);
    const m = new THREE.Mesh(geo, this.baseMat(color, 0.9));
    m.rotation.x = Math.PI / 2;
    m.position.set(pos.x, pos.y + h, pos.z);
    this.push(m, dur, (k, tp) => { const rr = lerp(0.5, r, this.easeOut(k)); m.scale.set(rr, rr, rr * 1.5); m.material.opacity = 0.9 * (1 - tp); }, () => geo.dispose());
  },
  burst(pos, color = '#ffd27a', count = 10, speed = 5, size = 0.55, dur = 0.55, gravity = -7, yOff = 1.0, additive = true) {
    const tex = this.glowTex(color);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity: 1, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, fog: false });
      const s = new THREE.Sprite(mat);
      const a = Math.random() * TAU, up = Math.random() * 0.9 + 0.15, sp = speed * (0.35 + Math.random() * 0.8);
      const sc = size * (0.5 + Math.random() * 0.8);
      s.position.set(pos.x + (Math.random() - 0.5) * 0.6, pos.y + yOff + (Math.random() - 0.5) * 0.6, pos.z + (Math.random() - 0.5) * 0.6);
      s.scale.set(sc, sc, 1);
      Engine.scene.add(s);
      this.particles.push({ s, vx: Math.cos(a) * sp, vy: up * sp * 1.1, vz: Math.sin(a) * sp, life: dur * (0.6 + Math.random() * 0.7), max: dur, grav: gravity, add: additive });
    }
  },
  groundCrack(pos, color, radius, dur = 0.5) {
    this.ring(pos, { color, r0: radius * 0.2, r1: radius, dur, y: 0.12 });
    this.disc(pos, color, radius, dur * 0.8, 0.3);
  },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const it = this.list[i]; it.t += dt;
      const tp = clamp(it.t / it.dur, 0, 1);
      if (it.onUpdate) it.onUpdate(tp, tp, dt);
      if (tp >= 1) {
        Engine.scene.remove(it.obj);
        if (it.onDone) it.onDone();
        if (it.obj.material && !it.obj.isGroup) { if (it.obj.material.dispose) it.obj.material.dispose(); }
        this.list.splice(i, 1);
      }
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]; p.life -= dt;
      if (p.life <= 0) { Engine.scene.remove(p.s); p.s.material.dispose(); this.particles.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
      p.vx *= (1 - dt * 1.6); p.vz *= (1 - dt * 1.6);
      p.s.material.opacity = clamp(p.life / (p.max * 0.6), 0, 1);
    }
  },
  clear() {
    for (const it of this.list) { Engine.scene.remove(it.obj); if (it.onDone) it.onDone(); }
    this.list.length = 0;
    for (const p of this.particles) { Engine.scene.remove(p.s); p.s.material.dispose(); }
    this.particles.length = 0;
    this.list.length = 0;
    this.glowCache = {};
  },
};
