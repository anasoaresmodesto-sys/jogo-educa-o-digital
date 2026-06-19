/* =======================================================================
   DESFILE DA DIVERSIDADE
   Jogo 2D de moda inclusiva — HTML / CSS / JS puro (sem libs externas)
   Estrutura do arquivo:
     1. Dados (catálogo de itens, cenários, cabelos, peles, corpos, frases)
     2. Áudio (sons sintetizados via WebAudio, sem arquivos externos)
     3. Avatar (gerador de personagem em SVG, 100% paramétrico)
     4. Estado do jogador + Storage (localStorage)
     5. Navegação entre telas
     6. Telas: título, criação, hub, loja, closet, passarela, resultado,
        missões, favoritos, ranking
     7. Inicialização
   ======================================================================= */

(() => {
"use strict";

/* =======================================================================
   1. DADOS
   ======================================================================= */

// Tons de pele — todos liberados desde o início (identidade não tem preço)
const SKIN_TONES = ["#ffe0c2", "#f3c89e", "#e0a877", "#c98a5e", "#9c6243", "#5b3825"];

// Tipos de corpo — todos liberados desde o início. Só mudam a escala do
// boneco base, nunca o quanto ele "vale" no jogo.
const BODY_TYPES = {
  magra:  { label: "Magra",      sx: 0.92, sy: 1.02 },
  media:  { label: "Média",      sx: 1.00, sy: 1.00 },
  plus:   { label: "Plus Size",  sx: 1.26, sy: 0.98 },
  alta:   { label: "Alta",       sx: 0.97, sy: 1.10 },
  baixa:  { label: "Baixa",      sx: 1.02, sy: 0.90 },
};

// Estilos de cabelo. "free" = já vem desbloqueado na criação do personagem.
// Os de paga ficam na aba "Cabelos" da loja.
const HAIR_STYLES = {
  "liso-longo": { label: "Liso Longo", free: true, price: 0, level: 1, shapes: [
    { l: "back", t: "ellipse", cx: 82, cy: 190, rx: 17, ry: 105 },
    { l: "back", t: "ellipse", cx: 158, cy: 190, rx: 17, ry: 105 },
    { l: "front", t: "ellipse", cx: 120, cy: 56, rx: 46, ry: 30 },
  ]},
  "cacheado": { label: "Cacheado", free: true, price: 0, level: 1, shapes: [
    { l: "back", t: "circle", cx: 74, cy: 92, r: 20 },
    { l: "back", t: "circle", cx: 70, cy: 122, r: 17 },
    { l: "back", t: "circle", cx: 166, cy: 92, r: 20 },
    { l: "back", t: "circle", cx: 170, cy: 122, r: 17 },
    { l: "front", t: "circle", cx: 88, cy: 56, r: 22 },
    { l: "front", t: "circle", cx: 120, cy: 40, r: 25 },
    { l: "front", t: "circle", cx: 152, cy: 56, r: 22 },
    { l: "front", t: "circle", cx: 120, cy: 70, r: 27 },
  ]},
  "crespo": { label: "Crespo / Afro", free: true, price: 0, level: 1, shapes: [
    { l: "back", t: "circle", cx: 120, cy: 72, r: 62 },
  ]},
  "trancas": { label: "Tranças", free: true, price: 0, level: 1, shapes: [
    { l: "back", t: "circle", cx: 78, cy: 108, r: 11 }, { l: "back", t: "circle", cx: 76, cy: 134, r: 10 },
    { l: "back", t: "circle", cx: 75, cy: 158, r: 9 },  { l: "back", t: "circle", cx: 74, cy: 180, r: 8 },
    { l: "back", t: "circle", cx: 73, cy: 200, r: 7 },
    { l: "back", t: "circle", cx: 162, cy: 108, r: 11 }, { l: "back", t: "circle", cx: 164, cy: 134, r: 10 },
    { l: "back", t: "circle", cx: 165, cy: 158, r: 9 },  { l: "back", t: "circle", cx: 166, cy: 180, r: 8 },
    { l: "back", t: "circle", cx: 167, cy: 200, r: 7 },
    { l: "front", t: "ellipse", cx: 120, cy: 55, rx: 42, ry: 27 },
  ]},
  "liso-curto": { label: "Liso Curto", free: false, price: 35, level: 1, shapes: [
    { l: "back", t: "ellipse", cx: 85, cy: 118, rx: 15, ry: 42 },
    { l: "back", t: "ellipse", cx: 155, cy: 118, rx: 15, ry: 42 },
    { l: "front", t: "ellipse", cx: 120, cy: 57, rx: 44, ry: 28 },
  ]},
  "ondulado": { label: "Ondulado", free: false, price: 40, level: 2, shapes: [
    { l: "back", t: "ellipse", cx: 80, cy: 130, rx: 18, ry: 36 }, { l: "back", t: "ellipse", cx: 90, cy: 185, rx: 16, ry: 34 },
    { l: "back", t: "ellipse", cx: 80, cy: 235, rx: 14, ry: 28 },
    { l: "back", t: "ellipse", cx: 160, cy: 130, rx: 18, ry: 36 }, { l: "back", t: "ellipse", cx: 150, cy: 185, rx: 16, ry: 34 },
    { l: "back", t: "ellipse", cx: 160, cy: 235, rx: 14, ry: 28 },
    { l: "front", t: "ellipse", cx: 120, cy: 56, rx: 46, ry: 29 },
  ]},
  "dreads": { label: "Dreads", free: false, price: 50, level: 3, shapes: [
    { l: "back", t: "rect", x: 68, y: 80, w: 9, h: 110, rx: 4.5, rot: -8 },
    { l: "back", t: "rect", x: 80, y: 78, w: 9, h: 130, rx: 4.5, rot: -3 },
    { l: "back", t: "rect", x: 94, y: 76, w: 9, h: 140, rx: 4.5, rot: 2 },
    { l: "back", t: "rect", x: 137, y: 76, w: 9, h: 140, rx: 4.5, rot: -2 },
    { l: "back", t: "rect", x: 151, y: 78, w: 9, h: 130, rx: 4.5, rot: 3 },
    { l: "back", t: "rect", x: 163, y: 80, w: 9, h: 110, rx: 4.5, rot: 8 },
    { l: "front", t: "ellipse", cx: 120, cy: 55, rx: 44, ry: 27 },
  ]},
  "coque": { label: "Coque Alto", free: false, price: 30, level: 2, shapes: [
    { l: "front", t: "ellipse", cx: 120, cy: 58, rx: 42, ry: 27 },
    { l: "front", t: "circle", cx: 120, cy: 26, r: 19 },
  ]},
};

const HAIR_COLORS = {
  preto:    { label: "Preto",    hex: "#2b2230", free: true,  price: 0,  level: 1 },
  castanho: { label: "Castanho", hex: "#6b4530", free: true,  price: 0,  level: 1 },
  ruivo:    { label: "Ruivo",    hex: "#b5502e", free: true,  price: 0,  level: 1 },
  loiro:    { label: "Loiro",    hex: "#e8c574", free: true,  price: 0,  level: 1 },
  rosa:     { label: "Rosa",     hex: "#ff7fb8", free: false, price: 25, level: 1 },
  roxo:     { label: "Roxo",     hex: "#9d5fd6", free: false, price: 25, level: 2 },
  azul:     { label: "Azul",     hex: "#5fb3d6", free: false, price: 25, level: 2 },
  prata:    { label: "Prata",    hex: "#d8d4e0", free: false, price: 30, level: 3 },
};

// Catálogo de roupas / sapatos / acessórios da loja
const CATALOG = {
  tops: [
    { id: "regata-branca", name: "Regata Branca", price: 0, level: 1, free: true, color: "#fff8fc" },
    { id: "cropped-roxo", name: "Cropped Roxo", price: 50, level: 2, color: "#8b3fd1" },
    { id: "jaqueta-jeans", name: "Jaqueta Jeans", price: 40, level: 1, color: "#5b7bb8" },
    { id: "camiseta-respeito", name: "Camiseta 'Respeito'", price: 60, level: 2, color: "#2b2230" },
    { id: "blusa-dourada", name: "Blusa Dourada", price: 90, level: 3, color: "#e8c45a" },
    { id: "blazer-rosa", name: "Blazer Rosa Power", price: 120, level: 4, color: "#e8418c" },
  ],
  bottoms: [
    { id: "calca-jeans", name: "Calça Jeans", price: 0, level: 1, free: true, color: "#4a6fa8", len: "longa" },
    { id: "saia-plissada", name: "Saia Plissada", price: 45, level: 1, color: "#ffb3d6", len: "curta" },
    { id: "shorts-tiedye", name: "Shorts Tie-Dye", price: 55, level: 2, color: "#d65fa0", len: "curta" },
    { id: "calca-cargo", name: "Calça Cargo Estilosa", price: 70, level: 2, color: "#8a7a5c", len: "longa" },
    { id: "calca-alfaiataria", name: "Calça Alfaiataria Dourada", price: 100, level: 3, color: "#cda23a", len: "longa" },
  ],
  dresses: [
    { id: "vestido-simples", name: "Vestido Simples", price: 0, level: 1, free: true, color: "#b186e8", len: "longa" },
    { id: "vestido-cultural", name: "Vestido Herança Cultural", price: 80, level: 2, color: "#e8a23a", len: "longa" },
    { id: "vestido-floral", name: "Vestido Longo Floral", price: 110, level: 3, color: "#ff8fc4", len: "longa" },
    { id: "vestido-glamour", name: "Vestido Glamour", price: 150, level: 4, color: "#241338", len: "longa", sparkle: true },
  ],
  shoes: [
    { id: "tenis-branco", name: "Tênis Branco", price: 0, level: 1, free: true, color: "#fff8fc" },
    { id: "sandalia-rosa", name: "Sandália Rosa", price: 40, level: 1, color: "#ff8fc4" },
    { id: "salto-dourado", name: "Salto Dourado", price: 60, level: 2, color: "#e8c45a" },
    { id: "bota-cano-alto", name: "Bota Cano Alto", price: 75, level: 3, color: "#3a2a20", boot: true },
  ],
  accessories: [
    { id: "brincos-argola", name: "Brincos de Argola", price: 30, level: 1, color: "#e8c45a", kind: "earrings" },
    { id: "headband-flores", name: "Faixa de Flores", price: 35, level: 1, color: "#ff8fc4", kind: "headband" },
    { id: "colar-conchas", name: "Colar de Conchas", price: 45, level: 2, color: "#f0e6c8", kind: "necklace" },
    { id: "oculos-sol", name: "Óculos de Sol", price: 50, level: 2, color: "#2b2230", kind: "glasses" },
    { id: "colar-dourado", name: "Colar Dourado", price: 65, level: 3, color: "#e8c45a", kind: "necklace" },
    { id: "oculos-vintage", name: "Óculos Vintage", price: 55, level: 3, color: "#b5502e", kind: "glasses" },
  ],
};

const SCENARIOS = [
  {
    id: "cidade", title: "A Cidade", theme: "theme-cidade", icon: "🏙️", levelReq: 1,
    desc: "Seja você. Sua presença já transforma. Monte looks casuais e modernos e conquiste respeito pelo seu estilo.",
    tags: ["Casual", "Atitude", "Confiança"],
  },
  {
    id: "festival", title: "Festival da Diversidade", theme: "theme-festival", icon: "🎉", levelReq: 1,
    desc: "Vista looks inspirados em diferentes culturas e celebre a inclusão, a representatividade e a força coletiva.",
    tags: ["Cultura", "União", "Representatividade"],
  },
  {
    id: "passarela", title: "Grande Passarela Internacional", theme: "theme-passarela", icon: "⭐", levelReq: 2,
    desc: "Suba na passarela e mostre que elegância e autenticidade não têm padrão único. Você é inspiração.",
    tags: ["Glamour", "Criatividade", "Inspiração"],
  },
];

const QUOTES = [
  "A moda une pessoas.",
  "A beleza existe em todas as cores, cabelos e estilos.",
  "Respeito nunca sai de moda.",
  "Seja você mesmo e brilhe com confiança.",
  "Toda pele, todo cabelo, todo corpo merece desfilar de cabeça erguida.",
  "Estilo é expressão. Respeito é essencial.",
];

const MISSIONS_TEMPLATE = [
  { id: "play_any", icon: "💃", text: "Desfile em qualquer cenário", goal: 1, reward: { coins: 25, xp: 15 } },
  { id: "buy_item", icon: "🛍️", text: "Compre 1 item novo na loja", goal: 1, reward: { coins: 20, xp: 10 } },
  { id: "save_look", icon: "💾", text: "Salve 1 look nos favoritos", goal: 1, reward: { coins: 20, xp: 10 } },
  { id: "score_70", icon: "🌟", text: "Tire 70+ pontos em um desfile", goal: 1, reward: { coins: 35, xp: 20 } },
];

// Nomes-semente para o ranking ficar vivo desde o início, representando a
// diversidade de pessoas que jogam (não influenciam pontuação por aparência).
const SEED_RANKS = [
  { name: "Aisha", score: 96 }, { name: "Yara", score: 91 }, { name: "Sofia", score: 88 },
  { name: "Kauane", score: 85 }, { name: "Helena", score: 80 }, { name: "Maité", score: 76 },
  { name: "Ingrid", score: 70 }, { name: "Sol", score: 64 },
];

/* =======================================================================
   2. ÁUDIO — tudo sintetizado via WebAudio, sem arquivos externos
   ======================================================================= */
const Audio2 = (() => {
  let ctx = null, muted = false, padTimer = null;
  function getCtx() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }

  function blip(freq, dur, type, vol, when) {
    if (muted) return;
    try {
      const c = getCtx();
      const t0 = c.currentTime + (when || 0);
      const osc = c.createOscillator(), gain = c.createGain();
      osc.type = type || "sine"; osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    } catch (e) { /* áudio indisponível, segue o jogo */ }
  }

  function click() { blip(440, 0.08, "triangle", 0.08); }
  function coin() { blip(880, 0.12, "square", 0.07); blip(1320, 0.14, "square", 0.06, 0.06); }
  function success() { [523, 659, 784, 1046].forEach((f, i) => blip(f, 0.22, "sine", 0.09, i * 0.09)); }
  function whoosh() { blip(220, 0.3, "sawtooth", 0.04); }

  function startPad() {
    if (muted || padTimer) return;
    const notes = [196, 233, 262, 294]; let i = 0;
    padTimer = setInterval(() => { if (!muted) blip(notes[i % notes.length], 1.6, "sine", 0.025); i++; }, 1800);
  }
  function stopPad() { if (padTimer) { clearInterval(padTimer); padTimer = null; } }
  function setMuted(m) { muted = m; if (m) stopPad(); else startPad(); }
  return { click, coin, success, whoosh, startPad, stopPad, setMuted, isMuted: () => muted };
})();

/* =======================================================================
   3. AVATAR — geração 100% em SVG a partir da configuração do jogador
   ======================================================================= */
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + amt, g = ((n >> 8) & 0xff) + amt, b = (n & 0xff) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
}
const OUTLINE = "rgba(35,15,45,.28)";

function shapeSVG(s, fill) {
  if (s.t === "circle") return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${fill}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
  if (s.t === "ellipse") return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" fill="${fill}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
  if (s.t === "rect") {
    const cx = s.x + s.w / 2, cy = s.y;
    const rot = s.rot ? `rotate(${s.rot} ${cx} ${cy})` : "";
    return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.rx}" fill="${fill}" stroke="${OUTLINE}" stroke-width="1.4" transform="${rot}"/>`;
  }
  return "";
}

// monta o boneco completo em SVG a partir da config {skin,body,hair,hairColor,top,bottom,dress,shoes,accessory}
function buildAvatarSVG(cfg) {
  const skin = SKIN_TONES[cfg.skin] || SKIN_TONES[2];
  const skinShadow = shade(skin, -22);
  const body = BODY_TYPES[cfg.body] || BODY_TYPES.media;
  const hairDef = HAIR_STYLES[cfg.hair] || HAIR_STYLES["liso-longo"];
  const hairHex = (HAIR_COLORS[cfg.hairColor] || HAIR_COLORS.preto).hex;

  const dress = cfg.dress ? CATALOG.dresses.find(d => d.id === cfg.dress) : null;
  const top = !dress && cfg.top ? CATALOG.tops.find(t => t.id === cfg.top) : null;
  const bottom = !dress && cfg.bottom ? CATALOG.bottoms.find(b => b.id === cfg.bottom) : null;
  const shoes = cfg.shoes ? CATALOG.shoes.find(s => s.id === cfg.shoes) : null;
  const acc = cfg.accessory ? CATALOG.accessories.find(a => a.id === cfg.accessory) : null;

  const hairBack = hairDef.shapes.filter(s => s.l === "back").map(s => shapeSVG(s, hairHex)).join("");
  const hairFront = hairDef.shapes.filter(s => s.l === "front").map(s => shapeSVG(s, hairHex)).join("");

  // corpo base (escala conforme tipo de corpo, pés sempre no chão)
  const bodyBase = `
    <rect x="98" y="232" width="18" height="128" rx="9" fill="${skin}" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="124" y="232" width="18" height="128" rx="9" fill="${skin}" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="64" y="148" width="17" height="96" rx="8.5" fill="${skin}" stroke="${OUTLINE}" stroke-width="1.4" transform="rotate(-7 72.5 148)"/>
    <rect x="159" y="148" width="17" height="96" rx="8.5" fill="${skin}" stroke="${OUTLINE}" stroke-width="1.4" transform="rotate(7 167.5 148)"/>
    <rect x="86" y="140" width="68" height="100" rx="28" fill="${skin}" stroke="${OUTLINE}" stroke-width="1.4"/>
    <rect x="107" y="108" width="26" height="26" rx="7" fill="${skin}" stroke="${OUTLINE}" stroke-width="1.4"/>
  `;

  // roupas
  let clothes = "";
  if (dress) {
    const len = dress.len === "curta" ? 270 : 350;
    const c = dress.color, c2 = shade(c, -18);
    clothes += `<rect x="79" y="142" width="82" height="${len - 142}" rx="24" fill="${c}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
    clothes += `<rect x="61" y="148" width="20" height="32" rx="10" fill="${c2}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
    clothes += `<rect x="159" y="148" width="20" height="32" rx="10" fill="${c2}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
    if (dress.sparkle) {
      clothes += [...Array(10)].map(() => {
        const x = 88 + Math.random() * 64, y = 160 + Math.random() * (len - 175);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="#ffd97a" opacity=".85"/>`;
      }).join("");
    }
  } else {
    if (bottom) {
      const len = bottom.len === "curta" ? 60 : 138;
      clothes += `<rect x="83" y="208" width="74" height="${len}" rx="20" fill="${bottom.color}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
    }
    if (top) {
      const c2 = shade(top.color, -18);
      clothes += `<rect x="79" y="146" width="82" height="62" rx="22" fill="${top.color}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
      clothes += `<rect x="61" y="148" width="20" height="30" rx="10" fill="${c2}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
      clothes += `<rect x="159" y="148" width="20" height="30" rx="10" fill="${c2}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
    }
  }

  // sapatos
  let shoeSvg = "";
  if (shoes) {
    if (shoes.boot) shoeSvg += `<rect x="95" y="322" width="50" height="40" rx="10" fill="${shoes.color}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
    shoeSvg += `<ellipse cx="107" cy="362" rx="15" ry="9" fill="${shoes.color}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
    shoeSvg += `<ellipse cx="133" cy="362" rx="15" ry="9" fill="${shoes.color}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
  } else {
    shoeSvg += `<ellipse cx="107" cy="362" rx="15" ry="9" fill="${skinShadow}"/><ellipse cx="133" cy="362" rx="15" ry="9" fill="${skinShadow}"/>`;
  }

  // rosto
  const face = `
    <circle cx="105" cy="78" r="4.4" fill="#2a1640"/>
    <circle cx="135" cy="78" r="4.4" fill="#2a1640"/>
    <path d="M99 70 q6 -5 12 -1" stroke="#2a1640" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M129 70 q6 -5 12 -1" stroke="#2a1640" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M107 94 q13 11 26 0" stroke="#a14a5a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="92" cy="88" r="6" fill="#ff8fa8" opacity=".35"/>
    <circle cx="148" cy="88" r="6" fill="#ff8fa8" opacity=".35"/>
  `;

  // acessórios
  let accSvg = "";
  if (acc) {
    if (acc.kind === "earrings") accSvg += `<circle cx="80" cy="98" r="4" fill="${acc.color}" stroke="${OUTLINE}" stroke-width="1"/><circle cx="160" cy="98" r="4" fill="${acc.color}" stroke="${OUTLINE}" stroke-width="1"/>`;
    if (acc.kind === "necklace") accSvg += `<path d="M104 130 q16 16 32 0" stroke="${acc.color}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="120" cy="140" r="4" fill="${acc.color}"/>`;
    if (acc.kind === "glasses") accSvg += `<rect x="94" y="69" width="26" height="15" rx="7" fill="none" stroke="${acc.color}" stroke-width="3.5"/><rect x="120" y="69" width="26" height="15" rx="7" fill="none" stroke="${acc.color}" stroke-width="3.5"/><line x1="120" y1="76" x2="120" y2="76" stroke="${acc.color}" stroke-width="3.5"/>`;
    if (acc.kind === "headband") accSvg += `<rect x="78" y="46" width="84" height="9" rx="4.5" fill="${acc.color}" stroke="${OUTLINE}" stroke-width="1.2" transform="rotate(-2 120 50)"/>`;
  }

  const sx = body.sx, sy = body.sy;
  return `
  <svg viewBox="0 0 240 420" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(120,402) scale(${sx},${sy}) translate(-120,-402)">
      ${hairBack}
      ${bodyBase}
      ${clothes}
      <circle cx="120" cy="80" r="40" fill="${skin}" stroke="${OUTLINE}" stroke-width="1.4"/>
      ${face}
      ${hairFront}
      ${accSvg}
      ${shoeSvg}
    </g>
  </svg>`;
}

function renderAvatar(container, cfg) {
  if (!container) return;
  container.innerHTML = buildAvatarSVG(cfg);
}

/* =======================================================================
   4. ESTADO DO JOGADOR + STORAGE
   ======================================================================= */
const SAVE_KEY = "desfile_diversidade_save_v1";
const RANK_KEY = "desfile_diversidade_ranking_v1";

function defaultPlayer() {
  return {
    name: "", created: false,
    skin: 2, body: "media", hair: "cacheado", hairColor: "preto",
    coins: 80, level: 1, xp: 0, xpNeeded: 100,
    owned: {
      tops: ["regata-branca"], bottoms: ["calca-jeans"], dresses: ["vestido-simples"],
      shoes: ["tenis-branco"], accessories: [],
      hairstyles: Object.keys(HAIR_STYLES).filter(k => HAIR_STYLES[k].free),
      haircolors: Object.keys(HAIR_COLORS).filter(k => HAIR_COLORS[k].free),
    },
    equipped: { top: "regata-branca", bottom: "calca-jeans", dress: null, shoes: "tenis-branco", accessory: null },
    favorites: [],
    missions: { date: "", progress: {}, claimed: {} },
    scenarioUnlocked: { cidade: true, festival: true, passarela: false },
  };
}

let player = loadPlayer();
function loadPlayer() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultPlayer();
    const data = JSON.parse(raw);
    return Object.assign(defaultPlayer(), data);
  } catch (e) { return defaultPlayer(); }
}
function savePlayer() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(player)); } catch (e) { /* storage indisponível */ }
}
function loadRanking() {
  try {
    const raw = localStorage.getItem(RANK_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  const seeded = SEED_RANKS.map(r => ({ name: r.name, score: r.score }));
  localStorage.setItem(RANK_KEY, JSON.stringify(seeded));
  return seeded;
}
function saveRanking(list) { try { localStorage.setItem(RANK_KEY, JSON.stringify(list)); } catch (e) {} }

function todayStr() { return new Date().toISOString().slice(0, 10); }
function ensureMissionsToday() {
  if (player.missions.date !== todayStr()) {
    player.missions = { date: todayStr(), progress: {}, claimed: {} };
    savePlayer();
  }
}
function bumpMission(id, amount) {
  ensureMissionsToday();
  player.missions.progress[id] = (player.missions.progress[id] || 0) + (amount || 1);
  savePlayer();
  renderMissions();
}

function addCoins(n) { player.coins += n; savePlayer(); updateHud(); }
function addXp(n) {
  player.xp += n;
  while (player.xp >= player.xpNeeded) {
    player.xp -= player.xpNeeded;
    player.level += 1;
    player.xpNeeded = Math.round(player.xpNeeded * 1.25);
    if (player.level >= 2) player.scenarioUnlocked.passarela = true;
    toast(`🎉 Você subiu para o nível ${player.level}!`);
  }
  savePlayer(); updateHud();
}

/* =======================================================================
   5. NAVEGAÇÃO ENTRE TELAS
   ======================================================================= */
const screenHistory = [];
function showScreen(id, opts) {
  opts = opts || {};
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  const el = document.getElementById(id);
  if (el) el.classList.add("active");
  if (!opts.skipHistory) {
    if (screenHistory[screenHistory.length - 1] !== id) screenHistory.push(id);
  }
  const hud = document.getElementById("hud");
  hud.classList.toggle("hidden", id === "screen-title" || id === "screen-create" || id === "screen-play");
  document.getElementById("btnBack").style.visibility = (id === "screen-hub" || id === "screen-title") ? "hidden" : "visible";
  window.scrollTo(0, 0);
  if (id === "screen-hub") renderHub();
  if (id === "screen-shop") renderShop();
  if (id === "screen-closet") renderCloset();
  if (id === "screen-missions") renderMissions();
  if (id === "screen-favorites") renderFavorites();
  if (id === "screen-ranking") renderRanking();
}
function goBack() {
  screenHistory.pop();
  const prev = screenHistory[screenHistory.length - 1] || "screen-hub";
  showScreen(prev, { skipHistory: true });
}

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => t.classList.remove("show"), 2400);
}

/* =======================================================================
   6. HUD
   ======================================================================= */
function updateHud() {
  document.getElementById("hudName").textContent = player.name || "Estilista";
  document.getElementById("hudLevel").textContent = "Nv. " + player.level;
  document.getElementById("hudCoins").textContent = player.coins;
  document.getElementById("hudXpFill").style.width = Math.round((player.xp / player.xpNeeded) * 100) + "%";
  renderAvatar(document.getElementById("hudAvatarMini"), currentCfg());
}
function currentCfg(overrides) {
  return Object.assign({
    skin: player.skin, body: player.body, hair: player.hair, hairColor: player.hairColor,
    top: player.equipped.top, bottom: player.equipped.bottom, dress: player.equipped.dress,
    shoes: player.equipped.shoes, accessory: player.equipped.accessory,
  }, overrides || {});
}

/* =======================================================================
   TELA: TÍTULO
   ======================================================================= */
function initTitleScreen() {
  document.getElementById("btnStart").addEventListener("click", () => {
    Audio2.click(); Audio2.startPad();
    showScreen(player.created ? "screen-hub" : "screen-create");
  });
  document.getElementById("btnContinue").addEventListener("click", () => {
    Audio2.click(); Audio2.startPad();
    showScreen("screen-hub");
  });
  if (player.created) {
    document.getElementById("btnContinue").classList.remove("hidden");
    document.getElementById("continueName").textContent = player.name;
  }
}

/* =======================================================================
   TELA: CRIAÇÃO DE PERSONAGEM
   ======================================================================= */
let createCfg;
function initCreateScreen() {
  createCfg = { skin: player.skin, body: player.body, hair: player.hair, hairColor: player.hairColor,
    top: "regata-branca", bottom: "calca-jeans", dress: null, shoes: "tenis-branco", accessory: null };

  const rowSkin = document.getElementById("rowSkin");
  rowSkin.innerHTML = SKIN_TONES.map((c, i) =>
    `<div class="swatch ${i === createCfg.skin ? "selected" : ""}" data-skin="${i}" style="background:${c}"></div>`).join("");
  rowSkin.addEventListener("click", e => {
    const t = e.target.closest("[data-skin]"); if (!t) return;
    createCfg.skin = +t.dataset.skin; Audio2.click();
    rowSkin.querySelectorAll(".swatch").forEach(s => s.classList.remove("selected"));
    t.classList.add("selected"); refreshCreatePreview();
  });

  const rowBody = document.getElementById("rowBody");
  rowBody.innerHTML = Object.entries(BODY_TYPES).map(([k, b]) =>
    `<div class="chip ${k === createCfg.body ? "selected" : ""}" data-body="${k}">${b.label}</div>`).join("");
  rowBody.addEventListener("click", e => {
    const t = e.target.closest("[data-body]"); if (!t) return;
    createCfg.body = t.dataset.body; Audio2.click();
    rowBody.querySelectorAll(".chip").forEach(s => s.classList.remove("selected"));
    t.classList.add("selected"); refreshCreatePreview();
  });

  const rowHair = document.getElementById("rowHair");
  const freeHair = Object.entries(HAIR_STYLES).filter(([, h]) => h.free);
  rowHair.innerHTML = freeHair.map(([k, h]) =>
    `<div class="chip ${k === createCfg.hair ? "selected" : ""}" data-hair="${k}">${h.label}</div>`).join("");
  rowHair.addEventListener("click", e => {
    const t = e.target.closest("[data-hair]"); if (!t) return;
    createCfg.hair = t.dataset.hair; Audio2.click();
    rowHair.querySelectorAll(".chip").forEach(s => s.classList.remove("selected"));
    t.classList.add("selected"); refreshCreatePreview();
  });

  const rowHairColor = document.getElementById("rowHairColor");
  const freeColors = Object.entries(HAIR_COLORS).filter(([, c]) => c.free);
  rowHairColor.innerHTML = freeColors.map(([k, c]) =>
    `<div class="swatch ${k === createCfg.hairColor ? "selected" : ""}" data-haircolor="${k}" style="background:${c.hex}"></div>`).join("");
  rowHairColor.addEventListener("click", e => {
    const t = e.target.closest("[data-haircolor]"); if (!t) return;
    createCfg.hairColor = t.dataset.haircolor; Audio2.click();
    rowHairColor.querySelectorAll(".swatch").forEach(s => s.classList.remove("selected"));
    t.classList.add("selected"); refreshCreatePreview();
  });

  document.getElementById("btnConfirmCreate").addEventListener("click", () => {
    const name = document.getElementById("inputName").value.trim();
    if (!name) { toast("Digite um nome para sua estilista 💕"); return; }
    player.name = name; player.skin = createCfg.skin; player.body = createCfg.body;
    player.hair = createCfg.hair; player.hairColor = createCfg.hairColor; player.created = true;
    savePlayer(); Audio2.success(); Audio2.startPad();
    updateHud();
    showScreen("screen-hub");
  });

  refreshCreatePreview();
}
function refreshCreatePreview() { renderAvatar(document.getElementById("createAvatar"), createCfg); }

/* =======================================================================
   TELA: HUB
   ======================================================================= */
function renderHub() {
  ensureMissionsToday();
  updateHud();
  const wrap = document.getElementById("scenarioCards");
  wrap.innerHTML = SCENARIOS.map(sc => {
    const locked = !player.scenarioUnlocked[sc.id] && player.level < sc.levelReq;
    const unlockedNow = player.level >= sc.levelReq;
    if (unlockedNow) player.scenarioUnlocked[sc.id] = true;
    return `
    <div class="scenario-card sc-${sc.id}">
      <div class="sc-art"><span class="sc-icon">${sc.icon}</span>
        ${locked ? `<div class="sc-lock">🔒 Disponível no nível ${sc.levelReq}</div>` : ""}
      </div>
      <div class="sc-body">
        <h3>${sc.title}</h3>
        <p>${sc.desc}</p>
        <div class="sc-tags">${sc.tags.map(t => `<span class="sc-tag">${t}</span>`).join("")}</div>
        <button class="btn btn-primary" style="width:100%" ${locked ? "disabled" : ""} data-play="${sc.id}">
          ${locked ? "Bloqueado" : "Jogar"}
        </button>
      </div>
    </div>`;
  }).join("");
  wrap.querySelectorAll("[data-play]").forEach(b => b.addEventListener("click", () => {
    Audio2.click(); openCloset(b.dataset.play);
  }));
  savePlayer();
}

document.addEventListener("click", e => {
  const nav = e.target.closest("[data-go]");
  if (nav) { Audio2.click(); showScreen(nav.dataset.go); }
});

/* =======================================================================
   TELA: LOJA
   ======================================================================= */
const SHOP_TABS = [
  { id: "tops", label: "Blusas" }, { id: "bottoms", label: "Calças/Saias" },
  { id: "dresses", label: "Vestidos" }, { id: "shoes", label: "Calçados" },
  { id: "hair", label: "Cabelos" }, { id: "accessories", label: "Acessórios" },
];
let shopActiveTab = "tops";
function renderShop() {
  updateHud();
  const tabsEl = document.getElementById("shopTabs");
  tabsEl.innerHTML = SHOP_TABS.map(t => `<button class="tab-btn ${t.id === shopActiveTab ? "active" : ""}" data-tab="${t.id}">${t.label}</button>`).join("");
  tabsEl.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => { Audio2.click(); shopActiveTab = b.dataset.tab; renderShop(); }));
  document.getElementById("shopGrid").innerHTML = buildItemGrid(shopActiveTab, false);
  bindItemGrid("shopGrid", false);
}

function buildItemGrid(tab, smallContext) {
  if (tab === "hair") return buildHairGrid();
  const items = CATALOG[tab] || [];
  return items.map(it => {
    const owned = (player.owned[tab] || []).includes(it.id) || it.free;
    const isEquipped = player.equipped[tabToSlot(tab)] === it.id;
    const canAfford = player.coins >= it.price;
    const levelOk = player.level >= it.level;
    let btn;
    if (!owned) {
      btn = `<button class="item-btn buy" data-buy="${tab}:${it.id}" ${(!canAfford || !levelOk) ? "disabled" : ""}>${levelOk ? `Comprar 💎${it.price}` : `Nível ${it.level}`}</button>`;
    } else if (isEquipped) {
      btn = `<button class="item-btn equipped" data-unequip="${tab}">Equipado ✓</button>`;
    } else {
      btn = `<button class="item-btn equip" data-equip="${tab}:${it.id}">Usar</button>`;
    }
    return `<div class="item-card ${isEquipped ? "equipped" : ""}">
      ${!owned && !levelOk ? '<span class="lock-badge">🔒</span>' : ""}
      <div class="item-swatch" style="background:${it.color}33; border:2px solid ${it.color}"></div>
      <div class="item-name">${it.name}</div>
      <div class="item-price">${it.free ? "Inicial" : (owned ? "Na sua mala" : "💎 " + it.price)}</div>
      ${btn}
    </div>`;
  }).join("");
}

function buildHairGrid() {
  let html = '<div style="grid-column:1/-1;font-weight:700;color:var(--gold-light);font-size:13px;margin-bottom:4px">Estilos</div>';
  html += Object.entries(HAIR_STYLES).map(([id, h]) => {
    const owned = player.owned.hairstyles.includes(id);
    const isEquipped = player.hair === id;
    const levelOk = player.level >= h.level;
    let btn;
    if (!owned) btn = `<button class="item-btn buy" data-buyhair="${id}" ${(!levelOk || player.coins < h.price) ? "disabled" : ""}>${levelOk ? `Comprar 💎${h.price}` : `Nível ${h.level}`}</button>`;
    else if (isEquipped) btn = `<button class="item-btn equipped" disabled>Em uso ✓</button>`;
    else btn = `<button class="item-btn equip" data-equiphair="${id}">Usar</button>`;
    return `<div class="item-card ${isEquipped ? "equipped" : ""}">
      <div class="item-swatch">💇</div><div class="item-name">${h.label}</div>
      <div class="item-price">${h.free ? "Inicial" : owned ? "Na sua mala" : "💎 " + h.price}</div>${btn}</div>`;
  }).join("");
  html += '<div style="grid-column:1/-1;font-weight:700;color:var(--gold-light);font-size:13px;margin:10px 0 4px">Cores</div>';
  html += Object.entries(HAIR_COLORS).map(([id, c]) => {
    const owned = player.owned.haircolors.includes(id);
    const isEquipped = player.hairColor === id;
    const levelOk = player.level >= c.level;
    let btn;
    if (!owned) btn = `<button class="item-btn buy" data-buyhaircolor="${id}" ${(!levelOk || player.coins < c.price) ? "disabled" : ""}>${levelOk ? `Comprar 💎${c.price}` : `Nível ${c.level}`}</button>`;
    else if (isEquipped) btn = `<button class="item-btn equipped" disabled>Em uso ✓</button>`;
    else btn = `<button class="item-btn equip" data-equiphaircolor="${id}">Usar</button>`;
    return `<div class="item-card ${isEquipped ? "equipped" : ""}">
      <div class="item-swatch" style="background:${c.hex}"></div><div class="item-name">${c.label}</div>
      <div class="item-price">${c.free ? "Inicial" : owned ? "Na sua mala" : "💎 " + c.price}</div>${btn}</div>`;
  }).join("");
  return html;
}

function tabToSlot(tab) { return { tops: "top", bottoms: "bottom", dresses: "dress", shoes: "shoes", accessories: "accessory" }[tab]; }

function bindItemGrid(gridId, isCloset) {
  const grid = document.getElementById(gridId);
  grid.querySelectorAll("[data-buy]").forEach(b => b.addEventListener("click", () => {
    const [tab, id] = b.dataset.buy.split(":"); buyItem(tab, id, isCloset);
  }));
  grid.querySelectorAll("[data-equip]").forEach(b => b.addEventListener("click", () => {
    const [tab, id] = b.dataset.equip.split(":"); equipItem(tab, id, isCloset);
  }));
  grid.querySelectorAll("[data-unequip]").forEach(b => b.addEventListener("click", () => {
    unequipSlot(tabToSlot(b.dataset.unequip), isCloset);
  }));
  grid.querySelectorAll("[data-buyhair]").forEach(b => b.addEventListener("click", () => buyHair(b.dataset.buyhair, isCloset)));
  grid.querySelectorAll("[data-equiphair]").forEach(b => b.addEventListener("click", () => { player.hair = b.dataset.equiphair; savePlayer(); Audio2.click(); refreshAfterEquip(isCloset); }));
  grid.querySelectorAll("[data-buyhaircolor]").forEach(b => b.addEventListener("click", () => buyHairColor(b.dataset.buyhaircolor, isCloset)));
  grid.querySelectorAll("[data-equiphaircolor]").forEach(b => b.addEventListener("click", () => { player.hairColor = b.dataset.equiphaircolor; savePlayer(); Audio2.click(); refreshAfterEquip(isCloset); }));
}

function buyItem(tab, id, isCloset) {
  const it = CATALOG[tab].find(x => x.id === id);
  if (player.coins < it.price || player.level < it.level) return;
  player.coins -= it.price; player.owned[tab].push(id);
  savePlayer(); Audio2.coin(); toast(`${it.name} adicionada à sua mala! 💖`);
  bumpMission("buy_item", 1);
  refreshAfterEquip(isCloset);
}
function buyHair(id, isCloset) {
  const h = HAIR_STYLES[id];
  if (player.coins < h.price || player.level < h.level) return;
  player.coins -= h.price; player.owned.hairstyles.push(id);
  savePlayer(); Audio2.coin(); toast(`Novo penteado desbloqueado: ${h.label}!`);
  bumpMission("buy_item", 1);
  refreshAfterEquip(isCloset);
}
function buyHairColor(id, isCloset) {
  const c = HAIR_COLORS[id];
  if (player.coins < c.price || player.level < c.level) return;
  player.coins -= c.price; player.owned.haircolors.push(id);
  savePlayer(); Audio2.coin(); toast(`Nova cor de cabelo desbloqueada: ${c.label}!`);
  bumpMission("buy_item", 1);
  refreshAfterEquip(isCloset);
}
function equipItem(tab, id, isCloset) {
  const slot = tabToSlot(tab);
  if (slot === "top" || slot === "bottom") player.equipped.dress = null;
  if (slot === "dress") { player.equipped.top = null; player.equipped.bottom = null; }
  player.equipped[slot] = id;
  savePlayer(); Audio2.click(); refreshAfterEquip(isCloset);
}
function unequipSlot(slot, isCloset) {
  if (slot === "top" || slot === "bottom" || slot === "accessory") player.equipped[slot] = null;
  savePlayer(); Audio2.click(); refreshAfterEquip(isCloset);
}
function refreshAfterEquip(isCloset) {
  updateHud();
  if (isCloset) renderCloset(); else renderShop();
}

/* =======================================================================
   TELA: CLOSET (provador antes do desfile)
   ======================================================================= */
let activeScenarioId = null;
const CLOSET_TABS = [
  { id: "tops", label: "Blusas" }, { id: "bottoms", label: "Calças/Saias" }, { id: "dresses", label: "Vestidos" },
  { id: "shoes", label: "Sapatos" }, { id: "hair", label: "Cabelo" }, { id: "accessories", label: "Acessórios" },
];
let closetActiveTab = "tops";
function openCloset(scenarioId) {
  activeScenarioId = scenarioId;
  showScreen("screen-closet");
}
function renderCloset() {
  const sc = SCENARIOS.find(s => s.id === activeScenarioId) || SCENARIOS[0];
  document.getElementById("closetTitle").textContent = "Monte seu look — " + sc.title;
  renderAvatar(document.getElementById("closetAvatar"), currentCfg());
  const tabsEl = document.getElementById("closetTabs");
  tabsEl.innerHTML = CLOSET_TABS.map(t => `<button class="tab-btn ${t.id === closetActiveTab ? "active" : ""}" data-ctab="${t.id}">${t.label}</button>`).join("");
  tabsEl.querySelectorAll("[data-ctab]").forEach(b => b.addEventListener("click", () => { Audio2.click(); closetActiveTab = b.dataset.ctab; renderCloset(); }));
  document.getElementById("closetGrid").innerHTML = buildItemGrid(closetActiveTab, true);
  bindItemGrid("closetGrid", true);
}
document.getElementById("btnGoRunway").addEventListener("click", () => { Audio2.click(); startRunway(activeScenarioId); });

/* =======================================================================
   TELA: PASSARELA (gameplay) + PONTUAÇÃO
   ======================================================================= */
function startRunway(scenarioId) {
  const sc = SCENARIOS.find(s => s.id === scenarioId);
  const bg = document.getElementById("runwayBg");
  bg.className = "runway-bg " + sc.theme;
  document.getElementById("judgesRow").innerHTML = `<span class="judge">👩🏽‍⚖️</span><span class="judge">🧑🏿‍⚖️</span><span class="judge">👩🏻‍⚖️</span>`;
  const walker = document.getElementById("walkerAvatar");
  walker.style.animation = "none"; void walker.offsetWidth; walker.style.animation = "";
  renderAvatar(walker, currentCfg());
  Audio2.whoosh();
  showScreen("screen-play", { skipHistory: true });
  setTimeout(() => finishRunway(scenarioId), 2600);
}

// Pontuação: NUNCA depende de tom de pele, tipo de corpo ou estilo de cabelo —
// só de criatividade (variedade de categorias usadas), combinação de cores,
// confiança (nível da jogadora) e autoexpressão/respeito à diversidade,
// que sempre recebe uma nota alta e fixa porque toda forma de se expressar é válida.
function judgeOutfit() {
  const eq = player.equipped;
  let categoriesUsed = 0;
  if (eq.dress || (eq.top && eq.bottom)) categoriesUsed++;
  if (eq.shoes) categoriesUsed++;
  if (eq.accessory) categoriesUsed++;
  if (player.owned.hairstyles.length > 4 && !HAIR_STYLES[player.hair].free) categoriesUsed++;
  if (player.owned.haircolors.length > 4 && !HAIR_COLORS[player.hairColor].free) categoriesUsed++;

  const creativity = Math.min(25, 12 + categoriesUsed * 3 + Math.round(Math.random() * 4));
  const combination = Math.min(25, 14 + Math.round(Math.random() * 9));
  const confidence = Math.min(25, 13 + Math.min(8, player.level) + Math.round(Math.random() * 3));
  const respect = 23 + Math.round(Math.random() * 2); // sempre alto: respeito não se barganha

  const total = Math.min(100, creativity + combination + confidence + respect);
  return { creativity, combination, confidence, respect, total };
}

function finishRunway(scenarioId) {
  const sc = SCENARIOS.find(s => s.id === scenarioId);
  const result = judgeOutfit();
  const coinsWon = 20 + Math.round(result.total / 4);
  const xpWon = 15 + Math.round(result.total / 5);
  addCoins(coinsWon); addXp(xpWon);

  bumpMission("play_any", 1);
  if (result.total >= 70) bumpMission("score_70", 1);

  // ranking local
  const ranking = loadRanking();
  ranking.push({ name: player.name || "Estilista", score: result.total });
  ranking.sort((a, b) => b.score - a.score);
  saveRanking(ranking.slice(0, 30));

  Audio2.success();
  showResult(sc, result, coinsWon, xpWon);
}

function showResult(sc, result, coinsWon, xpWon) {
  document.getElementById("resultTitle").textContent = "Resultado — " + sc.title;
  const starCount = result.total >= 85 ? 3 : result.total >= 60 ? 2 : 1;
  document.getElementById("resultStars").textContent = "⭐".repeat(starCount) + "☆".repeat(3 - starCount);
  const bars = [
    ["Criatividade", result.creativity, 25], ["Combinação", result.combination, 25],
    ["Confiança", result.confidence, 25], ["Respeito à diversidade", result.respect, 25],
  ];
  document.getElementById("resultScores").innerHTML = bars.map(([label, val, max]) => `
    <div><div class="score-bar-label"><span>${label}</span><span>${val}/${max}</span></div>
    <div class="score-bar-track"><div class="score-bar-fill" style="width:${(val / max) * 100}%"></div></div></div>
  `).join("") + `<div style="text-align:center;margin-top:8px;font-weight:700;color:var(--gold-light)">Nota total: ${result.total}/100</div>`;
  document.getElementById("resultQuote").textContent = "“" + QUOTES[Math.floor(Math.random() * QUOTES.length)] + "”";
  document.getElementById("resultCoins").textContent = coinsWon;
  document.getElementById("resultXp").textContent = xpWon;
  showScreen("screen-result", { skipHistory: true });
  showResult._scenarioId = sc.id;
}

document.getElementById("btnPlayAgain").addEventListener("click", () => { Audio2.click(); openCloset(showResult._scenarioId || "cidade"); });
document.getElementById("btnBackHub").addEventListener("click", () => { Audio2.click(); showScreen("screen-hub"); });
document.getElementById("btnSaveLook").addEventListener("click", () => {
  Audio2.coin();
  player.favorites.push(Object.assign({ id: Date.now() }, currentCfg()));
  if (player.favorites.length > 24) player.favorites.shift();
  savePlayer();
  bumpMission("save_look", 1);
  toast("Look salvo nos favoritos! 💾💖");
});

/* =======================================================================
   TELA: MISSÕES
   ======================================================================= */
function renderMissions() {
  ensureMissionsToday();
  updateHud();
  const list = document.getElementById("missionList");
  list.innerHTML = MISSIONS_TEMPLATE.map(m => {
    const prog = Math.min(m.goal, player.missions.progress[m.id] || 0);
    const done = prog >= m.goal;
    const claimed = !!player.missions.claimed[m.id];
    return `<div class="mission-card ${done ? "done" : ""}">
      <div class="mission-icon">${m.icon}</div>
      <div class="mission-info">
        <p>${m.text}</p>
        <small>+${m.reward.coins} 💎 · +${m.reward.xp} XP</small>
        <div class="mission-track"><div class="mission-track-fill" style="width:${(prog / m.goal) * 100}%"></div></div>
      </div>
      <button class="mission-claim" data-claim="${m.id}" ${(!done || claimed) ? "disabled" : ""}>${claimed ? "Resgatado" : "Resgatar"}</button>
    </div>`;
  }).join("");
  list.querySelectorAll("[data-claim]").forEach(b => b.addEventListener("click", () => claimMission(b.dataset.claim)));
}
function claimMission(id) {
  const m = MISSIONS_TEMPLATE.find(x => x.id === id);
  const prog = player.missions.progress[id] || 0;
  if (prog < m.goal || player.missions.claimed[id]) return;
  player.missions.claimed[id] = true;
  addCoins(m.reward.coins); addXp(m.reward.xp);
  savePlayer(); Audio2.coin(); toast(`Missão concluída! +${m.reward.coins} 💎`);
  renderMissions();
}

/* =======================================================================
   TELA: FAVORITOS
   ======================================================================= */
function renderFavorites() {
  const grid = document.getElementById("favoritesGrid");
  const empty = document.getElementById("favoritesEmpty");
  empty.classList.toggle("hidden", player.favorites.length > 0);
  grid.innerHTML = player.favorites.slice().reverse().map(f => `
    <div class="fav-card">
      <div class="avatar-stage" data-fav="${f.id}"></div>
      <p>Look salvo</p>
      <button class="btn btn-ghost" style="width:100%;padding:8px;font-size:12px" data-wear="${f.id}">Usar este look</button>
    </div>`).join("");
  grid.querySelectorAll("[data-fav]").forEach(el => {
    const f = player.favorites.find(x => x.id == el.dataset.fav);
    renderAvatar(el, f);
  });
  grid.querySelectorAll("[data-wear]").forEach(b => b.addEventListener("click", () => {
    const f = player.favorites.find(x => x.id == b.dataset.wear);
    if (!f) return;
    player.hair = f.hair; player.hairColor = f.hairColor;
    player.equipped = { top: f.top, bottom: f.bottom, dress: f.dress, shoes: f.shoes, accessory: f.accessory };
    savePlayer(); Audio2.click(); toast("Look aplicado! Vá para um cenário e desfile 💃");
    updateHud();
  }));
}

/* =======================================================================
   TELA: RANKING
   ======================================================================= */
function renderRanking() {
  const ranking = loadRanking().slice().sort((a, b) => b.score - a.score).slice(0, 15);
  const list = document.getElementById("rankingList");
  list.innerHTML = ranking.map((r, i) => `
    <div class="rank-row ${r.name === player.name ? "me" : ""}">
      <div class="rank-pos">${i + 1}º</div>
      <div class="rank-name">${r.name}</div>
      <div class="rank-score">${r.score} pts</div>
    </div>`).join("");
}

/* =======================================================================
   7. INICIALIZAÇÃO
   ======================================================================= */
document.getElementById("btnBack").addEventListener("click", () => { Audio2.click(); goBack(); });
document.getElementById("btnSound").addEventListener("click", (e) => {
  const m = !Audio2.isMuted();
  Audio2.setMuted(m);
  e.target.textContent = m ? "🔇" : "🔊";
});

function init() {
  initTitleScreen();
  initCreateScreen();
  updateHud();
  showScreen("screen-title", { skipHistory: true });
}
init();

})();
