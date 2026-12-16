
// ===== MÓDULO: UTILS =====
// ===== ECLIPSE: UTILITÁRIOS, TEXTURAS E ÁUDIO =====
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const dist2D = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const angleLerp = (a, b, t) => { const d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * t; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function fmt(n) { n = Math.round(n); return n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(n); }
function pick(arr, rnd = Math.random) { return arr[Math.floor(rnd() * arr.length) % arr.length]; }
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function hash2(x, y, seed = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
function vnoise(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed), c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function fbm(x, y, oct = 4, seed = 0) {
  let v = 0, amp = .5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { v += vnoise(x * f, y * f, seed + i * 17) * amp; norm += amp; amp *= .5; f *= 2.03; }
  return v / norm;
}
function makeToonGradient(levels = [58, 118, 182, 255]) {
  const data = new Uint8Array(levels.length * 4);
  levels.forEach((v, i) => { data[i * 4] = v; data[i * 4 + 1] = v; data[i * 4 + 2] = v; data[i * 4 + 3] = 255; });
  const t = new THREE.DataTexture(data, levels.length, 1, THREE.RGBAFormat);
  t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
}
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function makeGlowTexture(color = '#ffd27a') {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, '#ffffff'); grd.addColorStop(.22, color); grd.addColorStop(.6, color + '66'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeMagicCircleTexture(color = '#ffcf6a', runes = true) {
  const c = makeCanvas(256, 256), g = c.getContext('2d'); g.clearRect(0, 0, 256, 256);
  g.strokeStyle = color; g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 14;
  g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke();
  g.lineWidth = 2.5; g.beginPath(); g.arc(128, 128, 94, 0, TAU); g.stroke();
  g.beginPath();
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; const x = 128 + Math.cos(a) * 94, y = 128 + Math.sin(a) * 94; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.stroke();
  g.beginPath();
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - Math.PI / 2; const x = 128 + Math.cos(a) * 94, y = 128 + Math.sin(a) * 94; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.stroke();
  if (runes) {
    g.font = 'bold 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const runesList = 'ᚠᚱᛟᛉᚦᛟᚠᛉᛞᚲᛗᛖ'; let idx = 0;
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; g.save(); g.translate(128 + Math.cos(a) * 103, 128 + Math.sin(a) * 103); g.rotate(a + Math.PI / 2); g.fillText(runesList[idx++ % runesList.length], 0, 0); g.restore(); }
  }
  g.shadowBlur = 0;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeCloudTexture(seed = 1) {
  const c = makeCanvas(256, 128), g = c.getContext('2d'), r = rng(seed);
  for (let i = 0; i < 11; i++) {
    const x = 30 + r() * 196, y = 48 + r() * 44, rad = 20 + r() * 34;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad); grd.addColorStop(0, 'rgba(255,255,255,.9)'); grd.addColorStop(.6, 'rgba(255,255,255,.42)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Ícones procedurais das habilidades/classes (canvas 96x96)
function drawSkillIcon(cv, spec = {}) {
  const g = cv.getContext('2d'), col = spec.color || '#ffcf6a', col2 = spec.color2 || '#fff3d0';
  const S = 96; g.clearRect(0, 0, S, S);
  const bg = g.createLinearGradient(0, 0, S, S); bg.addColorStop(0, '#1b2340'); bg.addColorStop(1, '#0a0d18'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
  const glow = g.createRadialGradient(48, 48, 4, 48, 48, 54); glow.addColorStop(0, col + '88'); glow.addColorStop(1, col + '00'); g.fillStyle = glow; g.fillRect(0, 0, S, S);
  const L = (x1, y1, x2, y2, w = 6) => { g.strokeStyle = col2; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const poly = (pts, fill = true, stroke = false) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = col2; g.fill(); } if (stroke) { g.strokeStyle = col2; g.lineWidth = 5; g.stroke(); } };
  const arc = (cx, cy, r, a0 = 0, a1 = TAU, w = 6, color = col) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); };
  const star = (cx, cy, r1, r2, n, rot = 0) => { g.fillStyle = col2; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r2 : r1; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); };
  g.save();
  switch (spec.shape) {
    case 'slash': L(22, 74, 70, 26, 9); poly([[74, 22], [58, 26], [70, 38]]); arc(48, 48, 34, 3.7, 5.6, 5, col); break;
    case 'wave': for (let i = 0; i < 3; i++) { g.strokeStyle = i === 1 ? col2 : col; g.lineWidth = 6; g.beginPath(); g.arc(-4 + i * 8, 48, 44 - i * 14, -.9, .9); g.stroke(); } break;
    case 'shield': poly([[48, 14], [76, 24], [72, 56], [48, 82], [24, 56], [20, 24]]); g.fillStyle = '#131a2c'; g.beginPath(); g.arc(48, 46, 11, 0, TAU); g.fill(); arc(48, 48, 30, 0, TAU, 4, col); break;
    case 'roar': arc(48, 50, 28, -.6, .6, 7); arc(48, 50, 40, -.45, .45, 5); arc(48, 50, 16, -.8, .8, 6, col2); break;
    case 'storm': for (let i = 0; i < 3; i++) { g.save(); g.translate(48, 48); g.rotate(i * 2.1); arc(0, 0, 30, 0, 2.2, 7, i ? col : col2); g.restore(); } star(48, 48, 12, 4, 4); break;
    case 'fire': g.fillStyle = col; g.beginPath(); g.moveTo(48, 12); g.bezierCurveTo(74, 40, 74, 66, 48, 82); g.bezierCurveTo(22, 66, 22, 40, 48, 12); g.fill(); g.fillStyle = col2; g.beginPath(); g.moveTo(48, 38); g.bezierCurveTo(60, 54, 60, 68, 48, 76); g.bezierCurveTo(36, 68, 36, 54, 48, 38); g.fill(); break;
    case 'ice': for (let i = 0; i < 3; i++) { g.save(); g.translate(48, 48); g.rotate(i * Math.PI / 3); L(0, -32, 0, 32, 5); L(0, -24, -9, -31, 4); L(0, -24, 9, -31, 4); L(0, 24, -9, 31, 4); L(0, 24, 9, 31, 4); g.restore(); } break;
    case 'meteor': arc(34, 62, 17, 0, TAU, 0); g.fillStyle = col2; g.beginPath(); g.arc(34, 62, 16, 0, TAU); g.fill(); L(50, 48, 78, 18, 8); L(38, 40, 54, 20, 5); L(58, 58, 82, 36, 5); break;
    case 'arrow': L(20, 76, 72, 24, 8); poly([[76, 20], [56, 25], [71, 40]]); L(24, 52, 42, 70, 5); break;
    case 'triple': for (let i = -1; i <= 1; i++) { L(22, 64 + i * 8, 64 + i * 12, 30 + i * 12, 5); poly([[74 + i * 12, 22 + i * 12], [58 + i * 12, 26 + i * 12], [68 + i * 12, 40 + i * 12]]); } break;
    case 'wind': for (let j = 0; j < 3; j++) { g.strokeStyle = j === 1 ? col2 : col; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (let x = 16; x <= 80; x += 4) { const y = 30 + j * 18 + Math.sin(x * .15 + j) * 6; x === 16 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } break;
    case 'heal': g.fillStyle = col2; g.fillRect(40, 18, 16, 60); g.fillRect(18, 40, 60, 16); arc(48, 48, 34, 0, TAU, 4, col); break;
    case 'bless': star(48, 34, 20, 7, 5); for (let i = -2; i <= 2; i++) arc(48, 56, 24 + Math.abs(i) * 7, 1.4 + i * .12, 2.9 - i * .12, 4, col2); break;
    case 'dawn': g.fillStyle = col2; g.beginPath(); g.arc(48, 62, 22, Math.PI, TAU); g.fill(); for (let i = 0; i < 5; i++) { const a = -Math.PI + i * Math.PI / 4; L(48 + Math.cos(a) * 28, 62 + Math.sin(a) * 28, 48 + Math.cos(a) * 40, 62 + Math.sin(a) * 40, 5); } g.fillRect(14, 66, 68, 7); break;
    case 'bolt': star(48, 48, 24, 8, 6, 0); arc(48, 48, 36, 0, TAU, 4, col); break;
    case 'nova': arc(48, 48, 14, 0, TAU, 7, col2); arc(48, 48, 28, 0, TAU, 5, col); arc(48, 48, 40, 0, TAU, 3, col2); break;
    case 'blink': for (let i = 0; i < 3; i++) { g.globalAlpha = 1 - i * .25; L(24 + i * 15, 28, 44 + i * 15, 48, 7); L(44 + i * 15, 48, 24 + i * 15, 68, 7); } g.globalAlpha = 1; break;
    case 'dash': L(20, 66, 64, 30, 8); L(36, 74, 80, 38, 8); poly([[80, 34], [66, 36], [76, 48]]); break;
    default: star(48, 48, 28, 11, 4, 0); arc(48, 48, 36, 0, TAU, 3, col);
  }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.strokeRect(2, 2, 92, 92);
}

// Áudio sintetizado (WebAudio, sem assets)
const SFX = {
  ctx: null, on: true,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.on = false; } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  tone(freq, dur, type = 'sine', gain = .05, slide = 0) {
    if (!this.on || !this.ctx) return; const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur + .02);
  },
  noise(dur = .12, gain = .04, hp = 700) {
    if (!this.on || !this.ctx) return; const t = this.ctx.currentTime, len = Math.max(1, this.ctx.sampleRate * dur), buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf; const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = this.ctx.createGain(); g.gain.value = gain; src.connect(f); f.connect(g); g.connect(this.ctx.destination); src.start();
  },
  play(name) {
    if (!this.on || !gameState || !gameState.settings.audio) return; this.init(); if (!this.ctx) return;
    switch (name) {
      case 'hit': this.noise(.08, .05, 500); this.tone(140, .08, 'square', .03, -60); break;
      case 'crit': this.noise(.13, .07, 700); this.tone(520, .12, 'triangle', .05, -260); break;
      case 'swing': this.noise(.11, .032, 1900); break;
      case 'fire': this.tone(220, .32, 'sawtooth', .04, -140); this.noise(.28, .035, 900); break;
      case 'ice': this.tone(980, .2, 'sine', .04, 520); this.tone(1320, .24, 'triangle', .028, 380); break;
      case 'wind': this.noise(.32, .045, 1100); break;
      case 'holy': this.tone(660, .36, 'sine', .045, 220); this.tone(990, .4, 'triangle', .028, 220); break;
      case 'heal': this.tone(523, .22, 'sine', .045, 120); this.tone(784, .32, 'sine', .035, 160); break;
      case 'shadow': this.tone(180, .28, 'sawtooth', .032, -90); this.noise(.18, .028, 300); break;
      case 'summon': this.tone(330, .36, 'triangle', .045, 240); this.tone(495, .36, 'sine', .035, 300); break;
      case 'coin': this.tone(1200, .08, 'square', .028); this.tone(1560, .14, 'square', .028); break;
      case 'hurt': this.tone(150, .16, 'sawtooth', .05, -70); this.noise(.1, .035, 300); break;
      case 'ui': this.tone(620, .055, 'sine', .022, 80); break;
      case 'quest': this.tone(523, .14, 'triangle', .045); this.tone(659, .16, 'triangle', .045); this.tone(880, .28, 'triangle', .05); break;
      case 'level': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, .28, 'triangle', .05), i * 90)); break;
      case 'roar': this.tone(90, .62, 'sawtooth', .065, -30); this.noise(.55, .05, 180); break;
      case 'boss': [110, 92, 73].forEach((f, i) => setTimeout(() => this.tone(f, .55, 'sawtooth', .06, -20), i * 170)); break;
      case 'portal': this.tone(300, .45, 'sine', .045, 500); this.noise(.35, .03, 600); break;
      case 'mount': this.tone(260, .3, 'sawtooth', .04, -60); this.noise(.25, .04, 400); break;
      case 'blocked': this.tone(180, .1, 'square', .04, -50); break;
    }
  }
};


// ===== MÓDULO: DATA =====
// ===== ECLIPSE: DADOS DO MUNDO, CLASSES, ITENS, MONSTROS, GUILDAS E MONTARIAS =====
const GAME_TITLE = 'ECLIPSE';
const GAME_SUBTITLE = 'O Despertar dos Mundos';

const CLASSES = {
  espadachim: {
    id: 'espadachim', name: 'Espadachim', title: 'Lâmina do Alvorecer', role: 'Combo corpo a corpo', color: '#ff7e6b', color2: '#fff0d8',
    icon: { shape: 'slash', color: '#ff7e6b', color2: '#fff0d8' },
    desc: 'Guerreiro ágil que encadeia três cortes e avança pelo campo com investidas de luz. Equilibrado entre ataque e sobrevivência.',
    tags: ['Corpo a corpo', 'Combo de 3 golpes', 'Investida'],
    hp: 135, mp: 55, atk: 18, def: 11, speed: 6.7, atkCd: .42, range: 3.0, ranged: false, basicMult: 1.0,
    weapon: { type: 'sword', name: 'Espada' },
    skills: [
      { id: 'lamina_celeste', name: 'Corte Celeste', icon: { shape: 'slash', color: '#7fd8ff', color2: '#f0fbff' }, kind: 'dash_slash', cd: 4.5, mp: 8, mult: 1.8, desc: 'Avança cortando todos os inimigos no caminho.' },
      { id: 'onda_de_aco', name: 'Onda de Aço', icon: { shape: 'wave', color: '#a8e8ff', color2: '#ffffff' }, kind: 'wave', cd: 6, mp: 10, mult: 1.65, desc: 'Lâmina de vento que atravessa inimigos à distância.' },
      { id: 'postura_guardia', name: 'Postura de Guarda', icon: { shape: 'shield', color: '#ffd06e', color2: '#fff7df' }, kind: 'counter', cd: 10, mp: 8, mult: 2.4, desc: 'Apara o próximo golpe e responde com um corte em área.' },
      { id: 'eclipse_absoluto', name: 'Eclipse Absoluto', icon: { shape: 'storm', color: '#ffd27a', color2: '#fff8e2' }, ult: true, kind: 'blade_storm', cd: 1, mp: 0, mult: .8, desc: 'DESPERTAR: gira cortando todos ao redor repetidamente por 5 s.' },
    ],
  },
  arcanista: {
    id: 'arcanista', name: 'Arcanista', title: 'Tecelã do Cosmos', role: 'Magia elemental', color: '#b28cff', color2: '#f5efff',
    icon: { shape: 'bolt', color: '#b28cff', color2: '#f5efff' },
    desc: 'Canaliza estrelas em fogo e gelo. Frágil, porém devastador à distância, com teleporte para escapar do perigo.',
    tags: ['Longo alcance', 'Fogo e gelo', 'Teleporte'],
    hp: 92, mp: 90, atk: 17, def: 6, speed: 6.0, atkCd: .55, range: 12, ranged: true, basicMult: .95,
    weapon: { type: 'staff', name: 'Cajado' },
    skills: [
      { id: 'orbe_arcano', name: 'Orbe Arcano', icon: { shape: 'fire', color: '#ff925f', color2: '#ffe8b0' }, kind: 'fireball', cd: 1.5, mp: 8, mult: 1.7, element: 'fire', desc: 'Orbe flamejante que explode em área.' },
      { id: 'prisao_de_gelo', name: 'Prisão de Gelo', icon: { shape: 'ice', color: '#8fe4ff', color2: '#f2fdff' }, kind: 'frost', cd: 5, mp: 12, mult: 1.4, element: 'ice', desc: 'Cristais de gelo que congelam e deixam o chão escorregadio.' },
      { id: 'salto_estelar', name: 'Salto Estelar', icon: { shape: 'blink', color: '#c6b0ff', color2: '#ffffff' }, kind: 'blink', cd: 6, mp: 8, desc: 'Teleporta-se na direção que está olhando, ficando invulnerável.' },
      { id: 'chuva_de_meteoros', name: 'Chuva de Meteoros', icon: { shape: 'meteor', color: '#ff9b52', color2: '#fff0b8' }, ult: true, kind: 'meteor', cd: 1, mp: 0, mult: 1.8, element: 'fire', desc: 'DESPERTAR: invoca meteoros flamejantes sobre os inimigos por 4,5 s.' },
    ],
  },
  arqueira: {
    id: 'arqueira', name: 'Arqueira', title: 'Olho do Vento', role: 'Precisão e mobilidade', color: '#8fe06c', color2: '#f5ffe8',
    icon: { shape: 'arrow', color: '#8fe06c', color2: '#f5ffe8' },
    desc: 'Veloz e letal. Dispara flechas perfurantes à distância e dança pelo campo com esquivas do vento.',
    tags: ['Longo alcance', 'Flechas múltiplas', 'Mobilidade'],
    hp: 104, mp: 60, atk: 16, def: 8, speed: 7.2, atkCd: .32, range: 22, ranged: true, basicMult: .95,
    weapon: { type: 'bow', name: 'Arco' },
    skills: [
      { id: 'tiro_perfurante', name: 'Tiro Perfurante', icon: { shape: 'arrow', color: '#c8ff6e', color2: '#f8ffe8' }, kind: 'pierce', cd: 4.5, mp: 8, mult: 2.3, desc: 'Flecha carregada que atravessa até 5 inimigos.' },
      { id: 'flecha_tripla', name: 'Flecha Tripla', icon: { shape: 'triple', color: '#9ff07e', color2: '#ffffff' }, kind: 'triple', cd: 3.5, mp: 8, mult: 1.0, desc: 'Três flechas em leque que reduzem a velocidade dos alvos.' },
      { id: 'passo_do_vento', name: 'Passo do Vento', icon: { shape: 'wind', color: '#8fe9d0', color2: '#f2fffb' }, kind: 'evade', cd: 7, mp: 6, desc: 'Esquiva veloz e garante crítico nos próximos 2 ataques.' },
      { id: 'chuva_de_flechas', name: 'Chuva de Flechas', icon: { shape: 'rain', color: '#c8ff6e', color2: '#ffffff' }, ult: true, kind: 'arrow_rain', cd: 1, mp: 0, mult: .78, desc: 'DESPERTAR: chuva de flechas sobre todos os inimigos próximos por 5 s.' },
    ],
  },
  cleriga: {
    id: 'cleriga', name: 'Clériga', title: 'Aurora Sagrada', role: 'Luz e cura', color: '#ffe08a', color2: '#fffbe8',
    icon: { shape: 'dawn', color: '#ffe08a', color2: '#fffbe8' },
    desc: 'Empunha o cetro da aurora. Cura as próprias feridas e pune criaturas das trevas com luz sagrada.',
    tags: ['Híbrida', 'Cura', 'Dano sagrado'],
    hp: 122, mp: 82, atk: 15, def: 10, speed: 6.2, atkCd: .5, range: 3.2, ranged: false, basicMult: 1.0,
    weapon: { type: 'mace', name: 'Cetro' },
    skills: [
      { id: 'lanca_sagrada', name: 'Lança Sagrada', icon: { shape: 'bolt', color: '#ffe07a', color2: '#fffdf0' }, kind: 'holy_bolt', cd: 2.2, mp: 8, mult: 1.55, element: 'holy', desc: 'Projétil de luz que explode no impacto.' },
      { id: 'luz_curativa', name: 'Luz Curativa', icon: { shape: 'heal', color: '#8ff0a5', color2: '#f2fff5' }, kind: 'heal', cd: 8, mp: 16, desc: 'Restaura 30% do HP máximo e remove efeitos negativos.' },
      { id: 'julgamento', name: 'Julgamento', icon: { shape: 'nova', color: '#ffe98c', color2: '#ffffff' }, kind: 'nova', cd: 6, mp: 12, mult: 1.8, element: 'holy', desc: 'Nova de luz que atinge todos os inimigos ao redor.' },
      { id: 'aurora_divina', name: 'Aurora Divina', icon: { shape: 'dawn', color: '#ffe98c', color2: '#ffffff' }, ult: true, kind: 'judgment', cd: 1, mp: 0, mult: 1.25, element: 'holy', desc: 'DESPERTAR: pilares de luz atingem inimigos próximos e curam você.' },
    ],
  },
};
const CLASS_IDS = Object.keys(CLASSES);
for (const cid of CLASS_IDS) CLASSES[cid].skills.forEach((s, i) => { s.classId = cid; s.index = i; });

// ---------- ITENS ----------
const ITEMS = {};
function defItem(id, o) { o.id = id; ITEMS[id] = o; return o; }
const WEAPON_NAMES = {
  espadachim: ['Espada do Iniciado', 'Espada de Aço Estelar', 'Lâmina de Cristal', 'Espada do Eclipse'],
  arcanista: ['Cajado do Iniciado', 'Cajado Arcano', 'Cajado de Cristal', 'Cetro do Eclipse'],
  arqueira: ['Arco do Iniciado', 'Arco do Vento', 'Arco de Cristal', 'Arco do Eclipse'],
  cleriga: ['Cetro do Iniciado', 'Cetro Radiante', 'Cetro de Cristal', 'Cetro do Eclipse'],
};
const WEAPON_STATS = [
  { atk: 4, price: 0, reqLevel: 1, desc: 'A arma simples de quem acabou de despertar.' },
  { atk: 11, price: 95, reqLevel: 3, desc: 'Aço temperado com pó de estrela.' },
  { atk: 22, price: 270, reqLevel: 8, extra: { crit: .05 }, desc: 'Cristal lapidado que pulsa com energia.' },
  { atk: 38, price: 620, reqLevel: 13, extra: { crit: .07, atkPct: .08 }, desc: 'Forjada durante um eclipse, corta a própria escuridão.' },
];
WEAPON_STATS.forEach((w, i) => {
  defItem(`arma_${i}`, {
    name: 'Arma', names: Object.fromEntries(CLASS_IDS.map(c => [c, WEAPON_NAMES[c][i]])), type: 'weapon', slot: 'weapon', icon: '⚔',
    desc: w.desc, price: w.price, reqLevel: w.reqLevel, shop: i > 0, stats: { atk: w.atk, ...(w.extra || {}) },
  });
});
defItem('arm_0', { name: 'Roupas de Viajante', type: 'armor', slot: 'armor', icon: '🧥', desc: 'Confortáveis para longas caminhadas.', price: 20, stats: { def: 2, hp: 10 } });
defItem('arm_1', { name: 'Armadura de Ferro Estelar', type: 'armor', slot: 'armor', icon: '🛡️', desc: 'Placas leves reforçadas com runas.', price: 160, reqLevel: 4, shop: true, stats: { def: 8, hp: 30 } });
defItem('arm_2', { name: 'Manto de Cristal', type: 'armor', slot: 'armor', icon: '🛡️', desc: 'Cristais entrelaçados que refletem magia.', price: 390, reqLevel: 9, shop: true, stats: { def: 15, hp: 65, mp: 25 } });
defItem('anel_lunar', { name: 'Anel Lunar', type: 'ring', slot: 'ring', icon: '💍', desc: 'Um fio de luar solidificado. +6% de crítico.', price: 190, reqLevel: 5, shop: true, stats: { crit: .06, mp: 20 } });
defItem('anel_igneo', { name: 'Anel Ígneo', type: 'ring', slot: 'ring', icon: '💍', desc: 'Ainda quente ao toque.', price: 240, reqLevel: 7, shop: true, stats: { atk: 5, def: 3 } });
defItem('potion', { name: 'Poção de Vida', type: 'consumable', icon: '🧪', stack: true, price: 12, shop: true, desc: 'Restaura 80 de HP.', use: { hp: 80 } });
defItem('mana', { name: 'Poção de Mana', type: 'consumable', icon: '💧', stack: true, price: 12, shop: true, desc: 'Restaura 55 de MP.', use: { mp: 55 } });
defItem('potion_big', { name: 'Elixir de Vida', type: 'consumable', icon: '⚗️', stack: true, price: 42, shop: true, reqLevel: 5, desc: 'Restaura 220 de HP.', use: { hp: 220 } });
defItem('mana_big', { name: 'Elixir de Mana', type: 'consumable', icon: '🔮', stack: true, price: 40, shop: true, reqLevel: 5, desc: 'Restaura 140 de MP.', use: { mp: 140 } });
defItem('elixir', { name: 'Elixir do Eclipse', type: 'consumable', icon: '✨', stack: true, price: 90, shop: true, reqLevel: 8, desc: 'Restaura todo HP e MP.', use: { hp: 9999, mp: 9999 } });
// Materiais
const MAT_DEFS = [
  ['slime_gel', 'Gel de Slime', '●', 4, '#6fdc8c'], ['wolf_pelt', 'Pele de Lobo', '◒', 5, '#9b8d7a'], ['presa_goblin', 'Presa de Goblin', '◤', 5, '#8fbf63'],
  ['osso_antigo', 'Osso Antigo', '✧', 7, '#e6e0cc'], ['seda_sombria', 'Seda Sombria', '≋', 8, '#9d92c9'], ['cristal_bruto', 'Cristal Bruto', '◆', 12, '#8fdcff'],
  ['nucleo_igneo', 'Núcleo Ígneo', '✹', 14, '#ff9456'], ['poeira_estelar', 'Poeira Estelar', '✦', 16, '#ffe29a'], ['escama_dragao', 'Escama de Dragão', '⬟', 34, '#ff8a54'],
];
for (const [id, name, icon, price, color] of MAT_DEFS) defItem(id, { name, type: 'material', icon, price, stack: true, color, desc: 'Material de artesanato e troca.' });
// Itens exclusivos de guilda
defItem('reliquia_astral', { name: 'Relíquia Astral', type: 'ring', slot: 'ring', icon: '✦', desc: 'Exclusivo da Ordem Astral. +12% de dano de habilidades.', price: 320, guild: 'astral', stats: { atk: 4, mp: 35, skillPct: .12 } });
defItem('elmo_ferro', { name: 'Elmo da Irmandade', type: 'armor', slot: 'armor', icon: '⛑️', desc: 'Exclusivo da Irmandade do Ferro. Defesa colossal.', price: 300, guild: 'ferro', stats: { def: 20, hp: 70, atk: 3 } });
defItem('manto_veu', { name: 'Manto do Véu', type: 'ring', slot: 'ring', icon: '☾', desc: 'Exclusivo do Clã do Véu. +10% de crítico e velocidade.', price: 320, guild: 'veu', stats: { crit: .1, speed: .5, atk: 4 } });

// ---------- GUILDAS ----------
const GUILDS = {
  astral: { id: 'astral', name: 'Ordem Astral', short: 'Astral', color: '#7fd4ff', icon: '✦', motto: 'Onde há luz, há um caminho.', desc: 'Estudiosos e guardiões das estrelas. Buscam compreender o Eclipse e proteger os mundos.', perk: '+10% de XP recebido e +8% de dano de habilidades.', exclusive: 'reliquia_astral' },
  ferro: { id: 'ferro', name: 'Irmandade do Ferro', short: 'Ferro', color: '#ffb36b', icon: '⚔', motto: 'Nenhuma escuridão resiste ao aço.', desc: 'Guerreiros que juram defender os reinos com força e honra.', perk: '+12% de dano físico e +10% de defesa.', exclusive: 'elmo_ferro' },
  veu: { id: 'veu', name: 'Clã do Véu', short: 'Véu', color: '#c59bff', icon: '☾', motto: 'Ouça o vento antes que ele passe.', desc: 'Andarilhos e caçadores que vivem nas fronteiras entre os mundos.', perk: '+8% de crítico e +10% de velocidade de movimento.', exclusive: 'manto_veu' },
};
const GUILD_IDS = Object.keys(GUILDS);

// ---------- MONTARIAS ----------
const MOUNTS = {
  corcel: { id: 'corcel', name: 'Corcel da Aurora', desc: 'Um cavalo branco de crina dourada, veloz e leal.', price: 90, speed: 1.52, model: 'horse', color: '#f2efe6', accent: '#f6c66b', icon: '🐎' },
  lobo: { id: 'lobo', name: 'Lobo do Crepúsculo', desc: 'Lobo gigante das florestas de Sylva. Corre como o vento.', price: 220, speed: 1.72, model: 'wolf', color: '#5b6c8c', accent: '#9fe8ff', icon: '🐺' },
  dragao: { id: 'dragao', name: 'Dragão de Cristal', desc: 'Um jovem dragão cristalino. Lendário e imponente.', price: 480, speed: 1.95, model: 'dragon', color: '#8fe1ff', accent: '#ffffff', icon: '🐉' },
};
const MOUNT_LIST = Object.keys(MOUNTS);

// ---------- REGIÕES, VILAS E PONTOS DE INTERESSE ----------
const REGIONS = {
  aurora: {
    id: 'aurora', name: 'Vale da Aurora', sub: 'Onde a jornada começa', center: [0, 80], r: 195, level: [1, 4],
    monsters: ['slime', 'wolf', 'goblin'], colors: ['#6aa84f', '#95c768', '#4f7f4a', '#d6c58a'], tree: 'sakura', trees: .24, rocks: .06,
    fog: '#bfe3ee', desc: 'Colinas verdejantes, cerejeiras em flor e o rio que corta o coração do continente.',
  },
  sussurro: {
    id: 'sussurro', name: 'Floresta dos Sussurros', sub: 'As folhas guardam segredos', center: [-225, -60], r: 180, level: [4, 8],
    monsters: ['wolf', 'goblin', 'spider', 'skeleton'], colors: ['#2f5f4d', '#4f8263', '#243f47', '#8b9a72'], tree: 'pine', trees: .58, rocks: .09,
    fog: '#9cc7b7', desc: 'Uma floresta antiga de pinheiros prateados onde luzes azuis dançam entre as raízes.',
  },
  cristal: {
    id: 'cristal', name: 'Pico de Cristal', sub: 'O inverno guarda gigantes', center: [205, -135], r: 170, level: [8, 12],
    monsters: ['golem', 'ice_wisp', 'skeleton', 'wolf'], colors: ['#8db4d9', '#cfe5f5', '#5f7eab', '#e9f4ff'], tree: 'frost', trees: .22, rocks: .16,
    fog: '#d3e6f2', desc: 'Planícies nevadas sob montanhas colossais e cristais que refletem o céu.',
  },
  cinzas: {
    id: 'cinzas', name: 'Terras de Cinza', sub: 'O magma ainda respira', center: [150, 250], r: 175, level: [12, 16],
    monsters: ['scorpion', 'cultist', 'golem', 'dragon_whelp'], colors: ['#8a5a3c', '#b47a4c', '#5b3a32', '#e0a56b'], tree: 'dead', trees: .07, rocks: .22,
    fog: '#dfb08d', desc: 'Dunas cinzentas e rios de lava sob um sol cor de ferrugem.',
  },
};
const VILLAGES = {
  lumen: { id: 'lumen', name: 'Vila Lumen', region: 'aurora', guild: 'astral', pos: [34, 92], shrine: [34, 112], roof: '#c4573f', wall: '#efe3c8', trim: '#7a4d2e', plaza: '#c6b79a', desc: 'Vila de fazendeiros e aventureiros sob a bênção da Ordem Astral.' },
  sylva: { id: 'sylva', name: 'Vila Sylva', region: 'sussurro', guild: 'veu', pos: [-220, -30], shrine: [-220, -8], roof: '#3f7c62', wall: '#dcd4b6', trim: '#5b3f2c', plaza: '#9c9376', desc: 'Casas entre árvores gigantes e o círculo arcano do Clã do Véu.' },
  glacier: { id: 'glacier', name: 'Vila Glacial', region: 'cristal', guild: 'astral', pos: [200, -90], shrine: [200, -68], roof: '#4d6d92', wall: '#e8edf4', trim: '#3e4d68', plaza: '#c2cedb', desc: 'Telhados nevados ao redor de uma chama eterna.' },
  ember: { id: 'ember', name: 'Vila Brasa', region: 'cinzas', guild: 'ferro', pos: [125, 225], shrine: [125, 247], roof: '#a54a35', wall: '#e0bd90', trim: '#5c3322', plaza: '#b88e66', desc: 'Ferraria e vidro vulcânico sob o céu alaranjado das cinzas.' },
};
const POIS = {
  clareira: { id: 'clareira', name: 'Clareira Lunar', region: 'sussurro', pos: [-150, -118], r: 16, boss: 'lobo_alfa', desc: 'Um círculo de pedras onde o Alfa da Névoa uiva para a lua.' },
  ruinas: { id: 'ruinas', name: 'Ruínas Arcanas', region: 'aurora', pos: [42, -158], r: 18, boss: 'rei_espectro', desc: 'Arcos quebrados e um trono de névoa ocupado pelo Rei Espectro.' },
  altar: { id: 'altar', name: 'Altar de Cristal', region: 'cristal', pos: [188, -212], r: 17, boss: 'guardiao_cristal', desc: 'Um gigante de gelo dorme diante do altar.' },
  caldeira: { id: 'caldeira', name: 'Caldeira de Cinzas', region: 'cinzas', pos: [188, 292], r: 18, boss: 'dragao_cinza', desc: 'A cratera onde o Dragão de Cinza guarda seu tesouro.' },
};

// ---------- MONSTROS E CHEFES ----------
const MONSTERS = {
  slime: { key: 'slime', name: 'Slime Arco-Íris', model: 'slime', hp: 36, dmg: 6, speed: 2.7, range: 1.8, aggro: 10, atkCd: 1.5, windup: .4, xp: 14, gold: [2, 4], scale: .95, loot: [['slime_gel', .75, 1, 2], ['potion', .07, 1, 1]], text: 'Gelatinoso e teimoso.' },
  wolf: { key: 'wolf', name: 'Lobo Faminto', model: 'wolf', hp: 48, dmg: 8, speed: 4.6, range: 2.0, aggro: 14, atkCd: 1.15, windup: .3, xp: 19, gold: [3, 6], scale: .95, loot: [['wolf_pelt', .65, 1, 1]], call: 'wolf', callChance: .25, text: 'Caça em matilha.' },
  goblin: { key: 'goblin', name: 'Goblin Batedor', model: 'goblin', hp: 60, dmg: 9, speed: 3.7, range: 2.1, aggro: 12, atkCd: 1.25, windup: .34, xp: 23, gold: [4, 8], scale: .95, loot: [['presa_goblin', .7, 1, 1], ['potion', .08, 1, 1]], call: 'goblin', callChance: .3, text: 'Pequeno, astuto e barulhento.' },
  spider: { key: 'spider', name: 'Aranha Sombria', model: 'spider', hp: 56, dmg: 9, speed: 5.0, range: 1.9, aggro: 13, atkCd: 1.05, windup: .26, xp: 25, gold: [4, 7], scale: .95, loot: [['seda_sombria', .72, 1, 1]], poison: true, text: 'Ágil e peçonhenta.' },
  skeleton: { key: 'skeleton', name: 'Esqueleto Errante', model: 'skeleton', hp: 70, dmg: 11, speed: 3.4, range: 2.2, aggro: 13, atkCd: 1.35, windup: .38, xp: 30, gold: [5, 9], scale: 1, loot: [['osso_antigo', .75, 1, 2], ['poeira_estelar', .08, 1, 1]], undead: true, text: 'Morto-vivo. Luz sagrada causa dano extra.' },
  golem: { key: 'golem', name: 'Golem de Argila', model: 'golem', hp: 150, dmg: 15, speed: 2.2, range: 2.8, aggro: 12, atkCd: 2.1, windup: .65, xp: 56, gold: [10, 18], scale: 1.32, loot: [['cristal_bruto', .6, 1, 1], ['osso_antigo', .2, 1, 1]], heavy: true, text: 'Lento e implacável.' },
  ice_wisp: { key: 'ice_wisp', name: 'Fada do Gelo', model: 'wisp', hp: 74, dmg: 12, speed: 3.0, range: 11, aggro: 16, atkCd: 2, windup: .55, xp: 46, gold: [8, 14], scale: 1.05, loot: [['cristal_bruto', .65, 1, 1]], floats: true, keepDist: 8, projectile: 'ice', element: 'ice', text: 'Dispara lascas congelantes à distância.' },
  scorpion: { key: 'scorpion', name: 'Escorpião de Cinzas', model: 'scorpion', hp: 96, dmg: 14, speed: 4.0, range: 2.2, aggro: 13, atkCd: 1.3, windup: .36, xp: 50, gold: [8, 14], scale: 1.05, loot: [['nucleo_igneo', .45, 1, 1], ['presa_goblin', .2, 1, 1]], poison: true, text: 'Ferrão venenoso.' },
  cultist: { key: 'cultist', name: 'Cultista da Chama', model: 'cultist', hp: 90, dmg: 14, speed: 3.5, range: 11, aggro: 16, atkCd: 2, windup: .55, xp: 58, gold: [10, 16], scale: 1.05, loot: [['nucleo_igneo', .55, 1, 1], ['poeira_estelar', .15, 1, 1]], keepDist: 8, projectile: 'fire', element: 'fire', text: 'Lança bolas de fogo.' },
  dragon_whelp: { key: 'dragon_whelp', name: 'Dragãozinho de Cinza', model: 'dragon', hp: 132, dmg: 17, speed: 4.2, range: 2.6, aggro: 14, atkCd: 1.6, windup: .45, xp: 80, gold: [14, 24], scale: 1.1, loot: [['escama_dragao', .35, 1, 1], ['nucleo_igneo', .4, 1, 1]], heavy: true, element: 'fire', text: 'Jovem dragão de escamas ardentes.' },
};
const BOSSES = {
  lobo_alfa: { key: 'lobo_alfa', name: 'Fenrir, o Alfa da Névoa', model: 'wolf', boss: true, hp: 520, dmg: 18, speed: 5.0, range: 2.5, aggro: 26, atkCd: 1.4, windup: .45, xp: 300, gold: [90, 130], scale: 1.9, loot: [['wolf_pelt', 1, 2, 3], ['poeira_estelar', .7, 1, 2], ['arma_1', .25, 1, 1]], call: 'wolf', callChance: .35, patterns: ['charge', 'slam', 'howl'], text: 'Chefe da Clareira Lunar.' },
  rei_espectro: { key: 'rei_espectro', name: 'Mordred, o Rei Espectro', model: 'wraith', boss: true, hp: 760, dmg: 22, speed: 3.5, range: 12, aggro: 28, atkCd: 1.8, windup: .55, xp: 540, gold: [150, 200], scale: 2.0, loot: [['poeira_estelar', 1, 1, 3], ['cristal_bruto', .8, 1, 2], ['anel_lunar', .2, 1, 1]], undead: true, floats: true, keepDist: 9, projectile: 'wraith', element: 'shadow', patterns: ['fan', 'teleport', 'summon'], summonType: 'skeleton', text: 'Chefe das Ruínas Arcanas.' },
  guardiao_cristal: { key: 'guardiao_cristal', name: 'Glacius, Guardião de Cristal', model: 'golem', boss: true, hp: 980, dmg: 26, speed: 2.9, range: 3.1, aggro: 28, atkCd: 1.8, windup: .6, xp: 780, gold: [210, 270], scale: 2.1, loot: [['cristal_bruto', 1, 2, 4], ['escama_dragao', .4, 1, 2]], element: 'ice', patterns: ['slam', 'fan', 'summon'], summonType: 'ice_wisp', heavy: true, text: 'Chefe do Altar de Cristal.' },
  dragao_cinza: { key: 'dragao_cinza', name: 'Ignis, o Dragão de Cinza', model: 'dragon', boss: true, hp: 1450, dmg: 32, speed: 4.1, range: 3.5, aggro: 30, atkCd: 1.8, windup: .6, xp: 1350, gold: [340, 440], scale: 2.25, loot: [['escama_dragao', 1, 2, 4], ['nucleo_igneo', 1, 2, 3], ['arma_2', .25, 1, 1]], element: 'fire', patterns: ['breath', 'slam', 'charge'], heavy: true, text: 'Chefe da Caldeira de Cinzas.' },
};
function getMobDef(key) { return MONSTERS[key] || BOSSES[key]; }

// ---------- MISSÕES ----------
const QUEST_POOLS = {
  astral: {
    kill: [['slime', 6, 'Limpeza no Vale', 'Slimes estão entupindo as rotas de Lumen.'], ['goblin', 5, 'Pequenos Problemas', 'Goblins batedores foram vistos perto das ruínas.'], ['skeleton', 6, 'Ossos sem Descanso', 'Devolva os mortos-vivos ao silêncio.'], ['golem', 4, 'Corações de Pedra', 'Desative os golems que despertaram no norte.']],
    collect: [['slime_gel', 4, 'Gel Precioso', 'Um alquimista paga bem por gel fresco.'], ['osso_antigo', 4, 'Pó da Memória', 'Recolha ossos antigos para os rituais da Ordem.'], ['poeira_estelar', 3, 'Poeira de Estrelas', 'A Ordem precisa de poeira estelar para seus selos.']],
  },
  ferro: {
    kill: [['dragon_whelp', 4, 'Escamas Ardentes', 'Filhotes de dragão ameaçam as minas de Brasa.'], ['scorpion', 6, 'Ferrões de Cinza', 'Escorpiões atacam os comboios de minério.'], ['cultist', 5, 'Chamas Hereges', 'Cultistas profanam os altares do sul.'], ['golem', 4, 'Argila Que Pensa', 'Golems bloqueiam a estrada da forja.']],
    collect: [['nucleo_igneo', 4, 'Brasas da Forja', 'Os ferreiros precisam de núcleos ígneos.'], ['escama_dragao', 2, 'Escamas de Dragão', 'Traga escamas para reforçar as armaduras.'], ['cristal_bruto', 4, 'Cristais de Forja', 'Cristais brutos alimentam a bigorna eterna.']],
  },
  veu: {
    kill: [['wolf', 6, 'Dentes na Estrada', 'Lobos famintos rondam as clareiras.'], ['spider', 6, 'Fios de Seda Negra', 'Aranhas sombrias cercam as trilhas.'], ['ice_wisp', 4, 'Luzes Geladas', 'Fadas do gelo desorientam viajantes.'], ['skeleton', 5, 'Sussurros Antigos', 'Esqueletos erguem-se sob os pinheiros.']],
    collect: [['wolf_pelt', 4, 'Peles Quentes', 'Os caçadores do Clã precisam de peles.'], ['seda_sombria', 4, 'Tecido do Véu', 'Seda sombria para mantos de batedor.'], ['cristal_bruto', 3, 'Lascas do Norte', 'Lascas de cristal para flechas encantadas.']],
  },
};
const TUTORIAL_HINTS = [
  'Mova-se pelo mundo (WASD ou analógico)',
  'Clique / botão de ataque para golpear',
  'Use uma habilidade (1-4) ou esquive (Espaço)',
  'Converse com um NPC (E) e aceite uma missão',
];


// ===== MÓDULO: ENGINE =====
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


// ===== MÓDULO: MODELS =====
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


// ===== MÓDULO: CREATURES =====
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


// ===== MÓDULO: PROPS =====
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


// ===== MÓDULO: WORLD =====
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


// ===== MÓDULO: PLAYER =====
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


// ===== MÓDULO: ENEMIES =====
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


// ===== MÓDULO: SYSTEMS =====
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


// ===== MÓDULO: UI =====
// ===== ECLIPSE: INTERFACE — TELA INICIAL, HUD, MINIMAPA, PLACAS E ENTRADA =====
const $id = id => document.getElementById(id);
const _projV = new THREE.Vector3();
const _camFwd = new THREE.Vector3();
const UI = {
  selectedClass: 'espadachim',
  modal: null,
  floaters: [],
  plates: new Map(),
  npcTags: new Map(),
  skillEls: [],
  mobSkillEls: [],
  floaterLayer: null,
  vigT: 0, vigMax: false,
  zoneT: 0, regionId: null, mapRegionShown: false,
  _minimapT: 0, _lastPrompt: '',
  invSel: 0,
  _touchJoy: null, _touchLook: null,

  init() {
    this.floaterLayer = $id('damage-layer');
    this.buildTitle();
    $id('btn-start').addEventListener('click', () => {
      SFX.init();
      if (typeof startNewGame === 'function') startNewGame(this.selectedClass);
    });
    $id('btn-continue').addEventListener('click', () => { SFX.init(); if (typeof continueGame === 'function') continueGame(); });
    $id('btn-audio-title').addEventListener('click', toggleAudio);
    $id('btn-audio').addEventListener('click', toggleAudio);
    document.querySelectorAll('[data-open]').forEach(btn => btn.addEventListener('click', () => {
      if (gameState.screen !== 'playing' || !P || P.dead) return;
      const name = btn.dataset.open;
      if (this.modal && this.modal.name === name) { this.closeModal(); return; }
      if (this.modal) return;
      this.openModal(name);
    }));
    this.bindPointer();
    this.bindTouchControls();
    this.updateAudioLabels();
    this.updateContinueButton();
  },

  updateContinueButton() {
    const btn = $id('btn-continue');
    if (!btn) return;
    const data = readSave();
    btn.disabled = !data;
    if (data) {
      const s = data.save, cls = CLASSES[s.classId];
      btn.textContent = `▶ Continuar — ${cls ? cls.name : 'Herói'} Nv ${s.level || 1}`;
    } else btn.textContent = '▶ Continuar';
  },

  buildTitle() {
    const grid = $id('class-grid');
    grid.innerHTML = CLASS_IDS.map(cid => {
      const c = CLASSES[cid];
      return `<button class="class-card" data-class="${cid}" title="${esc(c.title)}"><canvas width="96" height="96"></canvas><b>${esc(c.name)}</b><small>${esc(c.role.split(' ')[0])}</small></button>`;
    }).join('');
    grid.querySelectorAll('.class-card').forEach(card => {
      const cid = card.dataset.class, cv = card.querySelector('canvas');
      drawSkillIcon(cv, CLASSES[cid].icon);
      card.addEventListener('click', () => { this.selectedClass = cid; this.refreshTitle(); SFX.play('ui'); });
    });
    this.refreshTitle();
  },

  refreshTitle() {
    document.querySelectorAll('.class-card').forEach(c => c.classList.toggle('sel', c.dataset.class === this.selectedClass));
    const c = CLASSES[this.selectedClass], d = $id('class-detail');
    const stat = (label, val, pct) => `<div class="stat-mini"><span>${label}</span><b>${val}</b><div class="stat-bar"><i style="width:${Math.round(pct * 100)}%"></i></div></div>`;
    const skillChips = c.skills.map((s, i) => `<span class="tag${s.ult ? ' gold' : ''}" title="${esc(s.desc)}">${i + 1}. ${esc(s.name)}${s.ult ? ' ★' : ''}</span>`).join('');
    d.innerHTML = `
      <h3>${esc(c.name)} <small>${esc(c.title)}</small></h3>
      <p>${esc(c.desc)}</p>
      <div class="class-tags">${c.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      <div class="class-stats">
        ${stat('HP', c.hp, c.hp / 160)}
        ${stat('MP', c.mp, c.mp / 110)}
        ${stat('ATQ', c.atk, c.atk / 22)}
        ${stat('DEF', c.def, c.def / 16)}
      </div>
      <div class="class-tags" style="margin-top:9px;margin-bottom:0">${skillChips}</div>`;
  },

  // ---------- ENTRADA (MOUSE / TECLADO / TOQUE) ----------
  bindPointer() {
    const cv = Engine.canvas;
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('mousedown', e => {
      if (gameState.screen !== 'playing' || this.isModalOpen() || !P || P.dead) return;
      if (typeof document !== 'undefined' && document.body.classList.contains('touch')) return;
      Input.dragging = true; Input._mx = e.clientX; Input._my = e.clientY;
      if (e.button === 0) basicAttack();
      cv.focus();
    });
    window.addEventListener('mousemove', e => {
      if (!Input.dragging || gameState.screen !== 'playing' || this.isModalOpen()) return;
      const dx = e.clientX - (Input._mx || e.clientX), dy = e.clientY - (Input._my || e.clientY);
      Input._mx = e.clientX; Input._my = e.clientY;
      if (dx || dy) {
        Engine.camYaw -= dx * 0.0046;
        Engine.camPitch = clamp(Engine.camPitch + dy * 0.0036, 0.07, 1.08);
      }
    });
    window.addEventListener('mouseup', () => { Input.dragging = false; });
    cv.addEventListener('wheel', e => {
      if (gameState.screen !== 'playing' || this.isModalOpen()) return;
      Engine.camDist = clamp(Engine.camDist + e.deltaY * 0.008, 4.5, 13.5);
      e.preventDefault();
    }, { passive: false });
    // Botões móveis
    document.querySelectorAll('#mobile-controls .mbtn').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        if (gameState.screen !== 'playing' || this.isModalOpen() || !P || P.dead) return;
        const act = btn.dataset.act;
        if (act === 'basic') basicAttack();
        else if (act === 'dodge') doDodge();
        else if (act === 'interact') interactNearest();
        else if (act === 'skill') useSkill(parseInt(btn.dataset.i || '0', 10));
        else if (act === 'eat') quickPotion('hp');
        else if (act === 'mana') quickPotion('mana');
      });
    });
  },

  bindTouchControls() {
    const joyZone = $id('joy-zone'), knob = $id('joy-knob'), lookZone = $id('look-zone');
    if (!joyZone || !lookZone) return;
    const setKnob = (dx, dy) => { knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; };
    const updateJoy = e => {
      const t = this._touchJoy; if (!t) return;
      const base = $id('joy-base').getBoundingClientRect();
      const cx = base.left + base.width / 2, cy = base.top + base.height / 2;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const max = 46, len = Math.hypot(dx, dy);
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      setKnob(dx, dy);
      Input.joy.active = true; Input.joy.x = dx / max; Input.joy.y = -dy / max;
    };
    joyZone.addEventListener('pointerdown', e => {
      e.preventDefault(); this._touchJoy = e.pointerId;
      try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoy(e);
    });
    joyZone.addEventListener('pointermove', e => { if (this._touchJoy === e.pointerId) { e.preventDefault(); updateJoy(e); } });
    const endJoy = e => {
      if (this._touchJoy !== e.pointerId) return;
      this._touchJoy = null; Input.joy.active = false; Input.joy.x = 0; Input.joy.y = 0; setKnob(0, 0);
    };
    joyZone.addEventListener('pointerup', endJoy); joyZone.addEventListener('pointercancel', endJoy);
    lookZone.addEventListener('pointerdown', e => {
      e.preventDefault(); this._touchLook = { id: e.pointerId, x: e.clientX, y: e.clientY };
      try { lookZone.setPointerCapture(e.pointerId); } catch (_) {}
    });
    lookZone.addEventListener('pointermove', e => {
      const l = this._touchLook; if (!l || l.id !== e.pointerId) return;
      if (gameState.screen !== 'playing' || this.isModalOpen()) return;
      const dx = e.clientX - l.x, dy = e.clientY - l.y; l.x = e.clientX; l.y = e.clientY;
      Engine.camYaw -= dx * 0.0062;
      Engine.camPitch = clamp(Engine.camPitch + dy * 0.0045, 0.07, 1.08);
    });
    const endLook = e => { if (this._touchLook && this._touchLook.id === e.pointerId) this._touchLook = null; };
    lookZone.addEventListener('pointerup', endLook); lookZone.addEventListener('pointercancel', endLook);
  },

  // ---------- HUD ----------
  onStartPlaying() {
    $id('title-screen').classList.add('hidden');
    $id('hud').classList.remove('hidden');
    this.modal = null; $id('modal-layer').classList.remove('open'); $id('modal-layer').innerHTML = '';
    this.clearWorldUI();
    this.setupHotbar();
    this.ensureNpcTags();
    this.updateTutorial();
    this.updateQuestTracker();
    this.regionId = null; this.setRegion(regionAt(P.pos.x, P.pos.z), true);
    this._lastPrompt = '';
    this.updateHud(0, true);
    this.updateContinueButton();
  },

  stopPlaying() {
    $id('hud').classList.add('hidden');
    this.clearWorldUI();
    this.modal = null; $id('modal-layer').classList.remove('open'); $id('modal-layer').innerHTML = '';
    if (this.floaterLayer) this.floaterLayer.innerHTML = '';
    this.floaters = [];
  },

  clearWorldUI() {
    const pl = $id('plates-layer');
    if (pl) pl.innerHTML = '';
    this.plates.clear(); this.npcTags.clear();
    if (this.floaterLayer) this.floaterLayer.innerHTML = '';
    this.floaters = [];
    this.vigT = 0; this.vigMax = false;
    const vig = $id('vignette'); if (vig) vig.classList.remove('on', 'max');
  },

  setupHotbar() {
    const cls = CLASSES[SD.classId];
    const bar = $id('hotbar');
    bar.innerHTML = `<div class="basic-hint"><b>Clique</b> / <b>J</b><br>Ataque básico</div>` +
      cls.skills.map((sk, i) => `<button class="skill${sk.ult ? ' ult' : ''}" data-skill="${i}" title="${esc(sk.name)} — ${esc(sk.desc)}">
        <canvas width="96" height="96"></canvas><span class="key">${i + 1}</span>
        ${sk.ult ? '<div class="ultg"><i></i></div>' : `<span class="cost">${sk.mp}</span>`}
        <div class="cdmask"></div><div class="cdnum"></div><span class="lock">🔒</span></button>`).join('');
    this.skillEls = [];
    bar.querySelectorAll('.skill').forEach((btn, i) => {
      const cv = btn.querySelector('canvas'); drawSkillIcon(cv, cls.skills[i].icon);
      btn.addEventListener('click', () => { if (gameState.screen === 'playing') useSkill(i); });
      this.skillEls.push({ btn, mask: btn.querySelector('.cdmask'), num: btn.querySelector('.cdnum'), ult: btn.querySelector('.ultg i'), cost: btn.querySelector('.cost') });
    });
    // botões móveis
    document.querySelectorAll('#mobile-controls .mbtn canvas').forEach(cv => {
      const btn = cv.closest('.mbtn'), act = btn.dataset.act;
      if (act === 'basic') drawSkillIcon(cv, { shape: 'slash', color: '#ffe4aa', color2: '#ffffff' });
      else if (act === 'dodge') drawSkillIcon(cv, { shape: 'dash', color: '#bfe8ff', color2: '#ffffff' });
      else if (act === 'skill') { const i = parseInt(btn.dataset.i || '0', 10); const sk = cls.skills[i]; if (sk) drawSkillIcon(cv, sk.icon); }
    });
    this.mobSkillEls = [];
    document.querySelectorAll('#mobile-controls .mbtn[data-act="skill"]').forEach(btn => {
      const i = parseInt(btn.dataset.i || '0', 10);
      this.mobSkillEls[i] = { btn, mask: btn.querySelector('.cdmask'), num: btn.querySelector('.cdnum'), ultbar: btn.querySelector('.ultg i') };
    });
  },

  updateHud(dt, force = false) {
    if (!P || !SD) return;
    const cls = CLASSES[SD.classId], S = P.stats;
    $id('p-name').textContent = cls.name;
    $id('p-level').textContent = `Nv ${SD.level}`;
    $id('p-rank').textContent = rankTitle(SD.level);
    const guild = SD.guild ? GUILDS[SD.guild] : null;
    $id('p-guild').textContent = guild ? `${guild.icon} ${guild.short} · ${guildRank(SD.guildRep || 0).name}` : '';
    $id('hp-fill').style.width = clamp(P.hp / S.maxHp * 100, 0, 100) + '%';
    $id('hp-text').textContent = `${Math.max(0, Math.ceil(P.hp))} / ${S.maxHp}`;
    $id('mp-fill').style.width = clamp(P.mp / S.maxMp * 100, 0, 100) + '%';
    $id('mp-text').textContent = `${Math.max(0, Math.floor(P.mp))} / ${S.maxMp}`;
    $id('xp-fill').style.width = clamp(SD.xp / xpForLevel(SD.level) * 100, 0, 100) + '%';
    $id('gold-chip').textContent = `🪙 ${fmt(SD.gold)}`;
    const mountChip = $id('mount-chip');
    if (SD.activeMount && MOUNTS[SD.activeMount]) mountChip.textContent = `${MOUNTS[SD.activeMount].icon} ${P.riding ? MOUNTS[SD.activeMount].name + ' (Q)' : MOUNTS[SD.activeMount].name}`;
    else mountChip.textContent = '🐎 Nenhuma';
    const rc = $id('region-chip');
    if (this.regionId && REGIONS[this.regionId]) rc.textContent = REGIONS[this.regionId].name;
  },

  updateHotbarUI() {
    if (!P || !SD) return;
    const cls = CLASSES[SD.classId];
    for (let i = 0; i < 4; i++) {
      const sk = cls.skills[i], ref = this.skillEls[i]; if (!sk || !ref) continue;
      const locked = skillLocked(i), cd = P.cds[i];
      ref.btn.classList.toggle('locked', locked);
      const p = cd > 0 && sk.cd > 0 ? clamp(cd / sk.cd * 100, 0, 100) : 0;
      ref.mask.style.setProperty('--p', p.toFixed(1) + '%');
      const numTxt = cd > 0 ? (cd >= 1 ? String(Math.ceil(cd)) : cd.toFixed(1)) : '';
      if (ref.num.textContent !== numTxt) ref.num.textContent = numTxt;
      if (ref.ult) ref.ult.style.width = clamp(P.ult, 0, 100) + '%';
      ref.btn.classList.toggle('ready', !!sk.ult && P.ult >= 100 && cd <= 0 && !locked);
      if (ref.cost) { ref.cost.style.color = P.mp < sk.mp ? '#ff8b82' : ''; }
      const mref = this.mobSkillEls[i]; if (mref) {
        mref.btn.classList.toggle('locked', locked);
        mref.mask.style.setProperty('--p', p.toFixed(1) + '%');
        if (mref.num.textContent !== numTxt) mref.num.textContent = numTxt;
        if (mref.ultbar) mref.ultbar.style.width = clamp(P.ult, 0, 100) + '%';
        mref.btn.classList.toggle('ready', !!sk.ult && P.ult >= 100 && cd <= 0 && !locked);
      }
    }
  },

  updateHotbar() { this.updateHotbarUI(); },

  ensureNpcTags() {
    if (!world || !world.npcs) return;
    const layer = $id('plates-layer'); if (!layer) return;
    for (const npc of world.npcs) {
      if (this.npcTags.has(npc.id)) continue;
      const el = document.createElement('div');
      el.className = 'npc-tag';
      const icon = npc.role === 'quest' ? '❗ ' : npc.role === 'merchant' ? '🛒 ' : npc.role === 'guild' ? '🛡️ ' : '🐎 ';
      el.innerHTML = `<span>${icon}${esc(npc.name)}</span><small>${esc(npc.label)}</small>`;
      layer.appendChild(el); this.npcTags.set(npc.id, el);
    }
  },

  project(x, y, z) {
    const cam = Engine.camera;
    _projV.set(x, y, z);
    const dx = x - cam.position.x, dy = y - cam.position.y, dz = z - cam.position.z;
    cam.getWorldDirection(_camFwd);
    const behind = dx * _camFwd.x + dy * _camFwd.y + dz * _camFwd.z <= 0.1;
    _projV.project(cam);
    return { x: (_projV.x * 0.5 + 0.5) * Engine.w, y: (-_projV.y * 0.5 + 0.5) * Engine.h, behind: behind || _projV.z > 1 };
  },

  ensureEnemyPlate(e) {
    if (e.boss) return null;
    if (this.plates.has(e)) return this.plates.get(e);
    const layer = $id('plates-layer'); if (!layer) return null;
    const el = document.createElement('div');
    el.className = 'enemy-plate';
    el.innerHTML = `<div class="ename${e.elite ? ' elite' : ''}">${e.elite ? '✦ ' : ''}${esc(e.def.name)}</div><div class="ebar"><i></i></div><div class="estat">Nv ${e.lvl}${e.elite ? ' · Elite' : ''}</div>`;
    layer.appendChild(el); this.plates.set(e, { el, bar: el.querySelector('.ebar i'), name: el.querySelector('.ename') });
    return this.plates.get(e);
  },

  updatePlates() {
    const cam = Engine.camera;
    // inimigos
    for (const e of enemies) {
      if (e.boss) continue;
      const ref = this.ensureEnemyPlate(e); if (!ref) continue;
      if (e.dead) { ref.el.style.display = 'none'; continue; }
      const d = dist2D(e.pos.x, e.pos.z, cam.position.x, cam.position.z);
      const p = this.project(e.pos.x, e.pos.y + e.height + 0.35, e.pos.z);
      if (p.behind || p.x < -80 || p.x > Engine.w + 80 || p.y < -60 || p.y > Engine.h + 60 || d > 62) { ref.el.style.display = 'none'; continue; }
      ref.el.style.display = '';
      ref.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`;
      ref.bar.style.width = clamp(e.hp / e.maxHp * 100, 0, 100) + '%';
      // placas de inimigos mortos/removidos são limpas periodicamente
    }
    // limpar placas órfãs
    if (enemies.length < this.plates.size) {
      for (const [e, ref] of this.plates) {
        if (!enemies.includes(e)) { ref.el.remove(); this.plates.delete(e); }
      }
    }
    // chefe
    const bb = $id('boss-bar');
    if (activeBoss && !activeBoss.dead) {
      bb.classList.remove('hidden');
      $id('boss-name').textContent = activeBoss.def.name;
      $id('boss-sub').textContent = `Chefe · Nível ${activeBoss.lvl}${activeBoss.elite ? ' · Elite' : ''} · ${REGIONS[regionAt(activeBoss.pos.x, activeBoss.pos.z)].name}`;
      $id('boss-fill').style.width = clamp(activeBoss.hp / activeBoss.maxHp * 100, 0, 100) + '%';
    } else bb.classList.add('hidden');
    // NPCs
    for (const npc of world.npcs) {
      const el = this.npcTags.get(npc.id); if (!el) continue;
      const d = dist2D(npc.x, npc.z, cam.position.x, cam.position.z);
      const p = this.project(npc.x, npc.y + 2.55, npc.z);
      if (p.behind || d > 46 || p.x < -60 || p.x > Engine.w + 60 || p.y < -40 || p.y > Engine.h + 40) { el.style.display = 'none'; continue; }
      el.style.display = '';
      el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`;
    }
  },

  updateMinimap(dt) {
    this._minimapT -= dt; if (this._minimapT > 0) return; this._minimapT = 0.08;
    const cv = $id('minimap'); if (!cv) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
    const range = 92, scale = (W * 0.46) / range;
    g.clearRect(0, 0, W, H);
    g.save(); g.beginPath(); g.arc(cx, cy, W * 0.49, 0, TAU); g.clip();
    const rid = regionAt(P.pos.x, P.pos.z), reg = REGIONS[rid];
    const pal = { aurora: ['#4f7f4a', '#6aa84f'], sussurro: ['#243f47', '#356357'], cristal: ['#7fa3c8', '#c9deee'], cinzas: ['#6e4634', '#93623f'] }[rid] || ['#4f7f4a', '#6aa84f'];
    const grd = g.createRadialGradient(cx, cy, 20, cx, cy, W * 0.5);
    grd.addColorStop(0, pal[1]); grd.addColorStop(1, pal[0]);
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    // estradas
    if (typeof _roadSamples !== 'undefined') {
      g.fillStyle = 'rgba(225,205,160,.42)';
      for (let i = 0; i < _roadSamples.length; i += 2) {
        const wx = _roadSamples[i], wz = _roadSamples[i + 1];
        const sx = cx + (wx - P.pos.x) * scale, sy = cy + (wz - P.pos.z) * scale;
        if (sx < -10 || sy < -10 || sx > W + 10 || sy > H + 10) continue;
        g.beginPath(); g.arc(sx, sy, 4.2, 0, TAU); g.fill();
      }
    }
    // pontos de interesse
    for (const poi of world.pois) {
      const sx = cx + (poi.x - P.pos.x) * scale, sy = cy + (poi.z - P.pos.z) * scale;
      if (sx < -10 || sy < -10 || sx > W + 10 || sy > H + 10) continue;
      g.fillStyle = poi.spawned && poi.bossRef && !poi.bossRef.dead ? '#ff7a61' : '#e8c56a';
      g.beginPath(); g.arc(sx, sy, 5.5, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.stroke();
    }
    // vilas
    for (const vid in world.villages) {
      const v = VILLAGES[vid], vx = v.pos[0], vz = v.pos[1];
      const sx = cx + (vx - P.pos.x) * scale, sy = cy + (vz - P.pos.z) * scale;
      if (sx < -14 || sy < -14 || sx > W + 14 || sy > H + 14) continue;
      g.fillStyle = '#ffe6a8'; g.beginPath(); g.arc(sx, sy, 6, 0, TAU); g.fill();
      g.fillStyle = '#5b3d28'; g.fillRect(sx - 3, sy - 2, 6, 5);
      g.fillStyle = '#b34a3a'; g.beginPath(); g.moveTo(sx - 5, sy - 2); g.lineTo(sx, sy - 7); g.lineTo(sx + 5, sy - 2); g.fill();
    }
    // NPCs
    for (const npc of world.npcs) {
      const sx = cx + (npc.x - P.pos.x) * scale, sy = cy + (npc.z - P.pos.z) * scale;
      if (sx < 0 || sy < 0 || sx > W || sy > H) continue;
      g.fillStyle = npc.role === 'quest' ? '#ffe27a' : '#bfe8ff';
      g.beginPath(); g.arc(sx, sy, 2.6, 0, TAU); g.fill();
    }
    // inimigos
    for (const e of enemies) {
      if (e.dead) continue;
      const sx = cx + (e.pos.x - P.pos.x) * scale, sy = cy + (e.pos.z - P.pos.z) * scale;
      if (sx < 0 || sy < 0 || sx > W || sy > H) continue;
      g.fillStyle = e.boss ? '#ffb14a' : e.elite ? '#ffd76a' : '#ff5e58';
      g.beginPath(); g.arc(sx, sy, e.boss ? 6.5 : e.elite ? 4.6 : 3.4, 0, TAU); g.fill();
      if (e.boss) { g.strokeStyle = '#fff0c8'; g.lineWidth = 1.5; g.stroke(); }
    }
    // jogador
    g.save(); g.translate(cx, cy); g.rotate(Math.PI - P.yaw);
    g.fillStyle = '#fff6d8'; g.strokeStyle = '#2b1d0d'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -11); g.lineTo(7.5, 8); g.lineTo(0, 4.5); g.lineTo(-7.5, 8); g.closePath(); g.fill(); g.stroke();
    g.restore();
    g.restore();
    // aro e brilho
    g.strokeStyle = 'rgba(246,198,107,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, W * 0.485, 0, TAU); g.stroke();
  },

  updatePrompt() {
    const el = $id('prompt'); if (!el) return;
    const it = (typeof canAct === 'function' && canAct()) ? findNearestInteractable() : null;
    let html = '', key = '';
    if (it) {
      if (it.type === 'npc') {
        const icon = it.npc.role === 'quest' ? '❗' : it.npc.role === 'merchant' ? '🛒' : it.npc.role === 'guild' ? '🛡️' : '🐎';
        key = 'npc:' + it.npc.id;
        html = `<kbd>E</kbd> ${icon} Falar com <b>${esc(it.npc.name)}</b>`;
      } else {
        key = 'shrine:' + it.village;
        html = `<kbd>E</kbd> ✨ Descansar no <b>${esc(it.name)}</b>`;
      }
    }
    if (key !== this._lastPrompt) {
      this._lastPrompt = key;
      if (key) { el.innerHTML = html; el.classList.remove('hidden'); } else el.classList.add('hidden');
    }
  },

  updateTutorial() {
    const box = $id('tutorial-box'); if (!box || !SD) return;
    if (SD.tutorial >= TUTORIAL_HINTS.length) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = `<h4><span>Tutorial</span><span>${SD.tutorial + 1}/${TUTORIAL_HINTS.length}</span></h4>` +
      TUTORIAL_HINTS.map((h, i) => `<div class="tut-step${i < SD.tutorial ? ' done' : i === SD.tutorial ? ' cur' : ''}"><i>${i < SD.tutorial ? '✓' : i + 1}</i><span>${esc(h)}</span></div>`).join('');
  },
  hideTutorial() { const b = $id('tutorial-box'); if (b) b.classList.add('hidden'); },

  updateQuestTracker() {
    const el = $id('quest-tracker'); if (!el || !SD) return;
    const qs = SD.quests || [];
    let html = `<h4>📜 Missões ativas</h4>`;
    if (!qs.length) html += `<div class="quest-tracker-empty">Fale com um mensageiro de missões (❗) em qualquer vila.</div>`;
    else {
      for (const q of qs) {
        checkQuestReady(q, true);
        html += `<div class="qt-item${q.ready ? ' ready' : ''}">
          <div class="qt-title"><span>${esc(q.title)}</span><span>${q.have}/${q.need}</span></div>
          <div class="qt-obj"><span>${esc(questObjectiveText(q))}</span><b>${q.ready ? 'Pronta!' : ''}</b></div>
          <div class="qt-guild">${q.ready ? 'Resgate no diário (L)' : 'De ' + esc(questGiverName(q))}</div>
        </div>`;
      }
    }
    el.innerHTML = html;
  },

  updateFloaters(dt) {
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i]; f.age += dt;
      const tp = clamp(f.age / f.dur, 0, 1);
      if (tp >= 1) { f.el.remove(); this.floaters.splice(i, 1); continue; }
      const wy = f.pos.y + 2.05 + f.yOff + f.age * 0.85;
      const p = this.project(f.pos.x, wy, f.pos.z);
      if (p.behind || p.x < -80 || p.x > Engine.w + 80 || p.y < -40 || p.y > Engine.h + 40) { f.el.style.opacity = '0'; continue; }
      const pop = tp < 0.15 ? 0.75 + (tp / 0.15) * 0.35 : 1.1 - Math.min(0.1, (tp - 0.15) * 0.4);
      f.el.style.opacity = String(1 - smoothstep(0.62, 1, tp));
      f.el.style.transform = `translate(${(p.x + f.jx * (1 - tp)).toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) scale(${(f.scale * pop).toFixed(2)})`;
    }
  },

  updateZone(dt) {
    const zt = $id('zone-title');
    if (this.zoneT > 0) { this.zoneT -= dt; if (this.zoneT <= 0) zt.classList.remove('show'); }
    if (!P) return;
    const rid = regionAt(P.pos.x, P.pos.z);
    if (rid !== this.regionId) this.setRegion(rid, false);
  },

  setRegion(rid, initial) {
    const reg = REGIONS[rid]; if (!reg) return;
    const changed = rid !== this.regionId;
    this.regionId = rid; world.regionId = rid;
    Engine.setAtmosphere(rid);
    const rc = $id('region-chip'); if (rc) rc.textContent = reg.name;
    if (!initial || changed) {
      if (changed || initial) {
        const zt = $id('zone-title');
        zt.querySelector('b').textContent = reg.name;
        zt.querySelector('span').textContent = reg.sub + (initial ? '' : ' · Nível ' + reg.level[0] + '–' + reg.level[1]);
        zt.classList.add('show'); this.zoneT = 3.6;
        if (P) toast(`Entrou em ${reg.name}`, 'info', `Nível recomendado: ${reg.level[0]}–${reg.level[1]}`);
      }
    }
    updateWorld(0.016, P ? P.pos : null);
  },

  update(dt) {
    if (this.vigT > 0) {
      this.vigT -= dt;
      if (this.vigT <= 0) {
        const v = $id('vignette'); if (v) { if (this.vigMax) { v.classList.add('on'); } else v.classList.remove('on'); }
      }
    }
    if (gameState.screen !== 'playing' || !P || !SD) return;
    this.updateHud(dt);
    this.updateHotbarUI();
    this.updateMinimap(dt);
    this.updatePlates();
    this.updateFloaters(dt);
    this.updatePrompt();
    this.updateZone(dt);
  },

  // ---------- FEEDBACK ----------
  denySkill(i) {
    const ref = this.skillEls[i]; const mref = this.mobSkillEls[i];
    for (const b of [ref && ref.btn, mref && mref.btn]) {
      if (!b) continue; b.classList.remove('deny'); void b.offsetWidth; b.classList.add('deny');
      setTimeout(() => b.classList.remove('deny'), 280);
    }
  },
  vignette(on, max = false) {
    const v = $id('vignette'); if (!v) return;
    if (on) {
      this.vigMax = !!max; v.classList.add('on'); v.classList.toggle('max', !!max); this.vigT = 0.35;
    } else { this.vigMax = false; this.vigT = 0; v.classList.remove('on', 'max'); }
  },
  onResize() {},
  updateAudioLabels() {
    const on = gameState.settings.audio;
    const t = $id('btn-audio-title'); if (t) t.textContent = on ? '🔊 Som: Ligado' : '🔇 Som: Desligado';
    const b = $id('btn-audio'); if (b) { b.textContent = on ? '🔊' : '🔇'; b.title = on ? 'Som ligado' : 'Som desligado'; }
  },
};

// ---------- TOASTS E TEXTO FLUTUANTE ----------
function toast(msg, kind = 'info', sub = '') {
  const box = $id('toasts'); if (!box) return;
  while (box.children.length >= 4) box.removeChild(box.firstChild);
  const el = document.createElement('div');
  el.className = 'toast ' + (kind === 'info' ? '' : kind);
  el.innerHTML = `<b>${esc(msg)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, kind === 'quest' ? 4400 : 3300);
}

function floatText(pos, text, cls = '', scale = 1, dur = 0.85, yOff = 0) {
  if (!UI.floaterLayer || !pos) return;
  if (UI.floaters.length > 70) { const old = UI.floaters.shift(); if (old) old.el.remove(); }
  const el = document.createElement('div');
  el.className = 'dmg ' + cls;
  el.textContent = text;
  el.style.fontSize = (16 * scale).toFixed(1) + 'px';
  UI.floaterLayer.appendChild(el);
  UI.floaters.push({ el, pos: new THREE.Vector3(pos.x, pos.y, pos.z), cls, scale, dur, age: 0, yOff, jx: (Math.random() - 0.5) * 34 });
}

// ---------- TECLADO ----------
function handleKeyDown(e) {
  if (gameState.screen === 'title') {
    if (e.code === 'Enter') { SFX.init(); startNewGame(UI.selectedClass); }
    return;
  }
  if (gameState.screen !== 'playing') return;
  if (e.code === 'Escape') {
    if (UI.modal) { if (UI.modal.name !== 'death') UI.closeModal(); }
    else if (P && !P.dead) UI.openModal('pause');
    return;
  }
  if (UI.modal) return;
  if (e.repeat) return;
  switch (e.code) {
    case 'Digit1': case 'Numpad1': useSkill(0); break;
    case 'Digit2': case 'Numpad2': useSkill(1); break;
    case 'Digit3': case 'Numpad3': useSkill(2); break;
    case 'Digit4': case 'Numpad4': useSkill(3); break;
    case 'Space': doDodge(); break;
    case 'KeyE': interactNearest(); break;
    case 'KeyQ': toggleMount(); break;
    case 'KeyC': UI.openModal('char'); break;
    case 'KeyI': UI.openModal('inv'); break;
    case 'KeyL': UI.openModal('quests'); break;
    case 'KeyM': UI.openModal('map'); break;
    case 'KeyJ': basicAttack(); break;
    case 'KeyF': quickPotion('hp'); break;
    case 'KeyG': quickPotion('mana'); break;
  }
}
function handleKeyUp(e) { /* movimento é lido diretamente de Input.keys */ }


// ===== MÓDULO: MODALS =====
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


// ===== MÓDULO: MAIN =====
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

