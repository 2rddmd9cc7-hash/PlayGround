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
