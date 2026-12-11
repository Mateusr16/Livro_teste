// Todas as gravuras do livro, desenhadas em código.
import { Prancha, TINTA, elipse, folha, tela, sorte } from './xilo.js';

export const PAPEL = {
  rosa: '#f29bb0', amarelo: '#f6c52f', azul: '#8ccfe0', verde: '#a9cf6a',
  noite: '#7385d6', fogo: '#ff9a1f', vermelho: '#e2412b', barro: '#c9743f', branco: '#f7efe0',
};
const P = PAPEL, TAU = Math.PI * 2;

/* ---------- elementos que se repetem ---------- */

function bambu(b, x, base, topo, w, curva) {
  let y = base, px = x;
  const alt = base - topo;
  const noX = (yy) => x + curva * Math.pow((base - yy) / alt, 2);
  while (y > topo) {
    const L = Math.min(b.entre(70, 115), y - topo + 1), y2 = y - L, nx = noX(y2), m = w / 2;
    b.tinta(`M${px - m - 3} ${y} Q${px - m + 4} ${y - L / 2} ${nx - m - 2} ${y2 + 5} L${nx + m + 2} ${y2 + 5} Q${px + m - 4} ${y - L / 2} ${px + m + 3} ${y}Z`);
    b.goiva(px - m * 0.35, y - 12, nx - m * 0.35, y2 + 16, w * 0.16);
    if (w > 26) b.goiva(px + m * 0.4, y - 20, nx + m * 0.35, y2 + 40, w * 0.07);
    if (b.r() > 0.35) {
      const lado = b.r() > 0.5 ? 1 : -1;
      for (let i = 0; i < 3; i++) {
        const a = lado > 0 ? -0.75 + i * 0.5 : Math.PI + 0.75 - i * 0.5;
        const len = b.entre(60, 105);
        b.tinta(folha(nx + lado * m, y2 + 4, a, len, 15));
        b.goiva(nx + lado * (m + 12), y2 + 4 + Math.sin(a) * 12, nx + lado * m + Math.cos(a) * len * 0.8, y2 + 4 + Math.sin(a) * len * 0.8, 3);
      }
    }
    y = y2; px = nx;
  }
}

function palmeira(b, x, base, topo, curva, f = 1) {
  const tx = x + curva;
  b.traco(`M${x} ${base} Q${x + curva * 0.1} ${(base + topo) / 2} ${tx} ${topo}`, 26 * f);
  for (let i = 0; i < 16; i++) {
    const t = i / 16, yy = base + (topo - base) * t, xx = x + curva * t * t;
    b.goiva(xx - 12 * f, yy - 4, xx + 12 * f, yy + 3, 3.5);
  }
  for (let k = 0; k < 11; k++) {
    const a = Math.PI + (k / 10) * Math.PI * 1.16 - 0.25, L = b.entre(130, 175) * f;
    const ex = tx + Math.cos(a) * L, ey = topo + Math.sin(a) * L * 0.7 + 50 * f;
    const cx = tx + Math.cos(a) * L * 0.6, cy = topo + Math.sin(a) * L * 0.95 - 18 * f;
    b.traco(`M${tx} ${topo} Q${cx} ${cy} ${ex} ${ey}`, 7 * f);
    for (let i = 2; i < 13; i++) {
      const t = i / 13, u = 1 - t;
      const qx = u * u * tx + 2 * u * t * cx + t * t * ex, qy = u * u * topo + 2 * u * t * cy + t * t * ey;
      const vx = u * (cx - tx) + t * (ex - cx), vy = u * (cy - topo) + t * (ey - cy);
      const dir = Math.atan2(vy, vx), l = (54 - t * 22) * f;
      b.tinta(folha(qx, qy, dir + 1.05, l, 8 * f));
      b.tinta(folha(qx, qy, dir - 1.05, l * 0.8, 7 * f));
    }
  }
  b.tinta(elipse(tx - 12 * f, topo + 12 * f, 13 * f)).tinta(elipse(tx + 13 * f, topo + 14 * f, 13 * f));
}

function arvore(b, x, base, topo, w, copa) {
  const m = w / 2;
  b.tinta(`M${x - m * 2.4} ${base} Q${x - m} ${base - 50} ${x - m * 0.8} ${base - 150} L${x - m * 0.7} ${topo} L${x + m * 0.7} ${topo} L${x + m * 0.8} ${base - 150} Q${x + m} ${base - 50} ${x + m * 2.4} ${base}Z`);
  for (let i = 0; i < 7; i++) {
    const xx = x - m * 0.55 + (i / 6) * m * 1.1; let y = base - b.entre(5, 50);
    while (y > topo + 30) { const L = b.entre(40, 120); b.goiva(xx, y, xx + b.entre(-3, 3), y - L, w * 0.045 + 1); y -= L + b.entre(10, 30); }
  }
  const bolas = [];
  for (let i = 0; i < 9; i++) bolas.push([x + b.entre(-1, 1) * copa, topo + b.entre(-0.55, 0.35) * copa, copa * b.entre(0.42, 0.62)]);
  for (const [cx, cy, r] of bolas) {
    b.tinta(elipse(cx, cy, r, r * 0.86));
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; b.tinta(folha(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.7, a + 0.4, r * 0.42, 13)); }
  }
  for (const [cx, cy, r] of bolas) for (let k = 0; k < 13; k++) {
    const a = b.r() * TAU, d = Math.sqrt(b.r()) * r * 0.85, L = b.entre(18, 34);
    const fx = cx + Math.cos(a) * d, fy = cy + Math.sin(a) * d;
    b.goiva(fx, fy, fx + Math.cos(a) * L, fy + Math.sin(a) * L * 0.6 + 8, 6);
  }
}

function casinha(b, x, y, e, luz) {
  b.em(x, y, e, () => {
    b.tinta('M-80 0 L-80 -62 L-96 -62 L-52 -112 L62 -112 L100 -62 L84 -62 L84 0Z');
    for (let i = 0; i < 8; i++) b.goiva(-46 + i * 15, -107, -34 + i * 17, -67, 3);
    b.corte('M-62 0 L-62 -42 L-38 -42 L-38 0Z', luz).corte('M8 -46 h26 v24 h-26Z', luz).corte('M50 -46 h22 v24 h-22Z', luz);
    b.corteTraco('M-84 -62 L88 -62', 4);
    b.corteTraco('M21 -46 v24 M8 -34 h26', 3, TINTA);
  });
}

function mandacaru(b, x, base, e) {
  b.em(x, base, e, () => {
    const d = ['M0 0 L0 -330', 'M0 -120 Q-78 -120 -78 -190 L-78 -260', 'M0 -165 Q74 -165 74 -230 L74 -300', 'M-78 -205 Q-120 -205 -120 -240 L-120 -262'];
    const w = [54, 42, 42, 30];
    d.forEach((p, i) => b.traco(p, w[i]));
    b.g.setLineDash([26, 9]);
    d.forEach((p) => b.corteTraco(p, 4));
    b.g.setLineDash([]);
    for (const [x0, y0, y1, m] of [[0, -20, -340, 27], [-78, -190, -265, 21], [74, -230, -305, 21]])
      for (let yy = y0; yy > y1; yy -= 24) { b.tinta(folha(x0 - m + 2, yy, Math.PI + 0.4, 15, 3)); b.tinta(folha(x0 + m - 2, yy, -0.4, 15, 3)); }
    b.tinta(elipse(0, -362, 13, 17), P.vermelho).tinta(elipse(74, -328, 11, 14), P.vermelho);
  });
}

function capim(b, base, n, hMin, hMax, w = 11) {
  for (let i = 0; i < n; i++) {
    const x = ((i + b.r()) / n) * b.w;
    b.tinta(folha(x, base + 8, -Math.PI / 2 + b.entre(-0.45, 0.45), b.entre(hMin, hMax), w));
  }
}

// sol ou lua com rosto, à maneira das capas de folheto
function astro(b, x, y, R, { cor = b.papel, raios = 16, dorme = false } = {}) {
  for (let i = 0; i < raios * 2; i++) {
    const a = (i / (raios * 2)) * TAU, L = i % 2 ? R * 0.5 : R * 0.82;
    b.corte(folha(x + Math.cos(a) * R * 1.1, y + Math.sin(a) * R * 1.1, a, L, i % 2 ? R * 0.1 : R * 0.17), cor);
  }
  b.em(x, y, R / 100, () => {
    b.corte(elipse(0, 0, 100), cor);
    b.traco(elipse(0, 0, 88), 3.5);
    b.traco('M-58 -30 Q-34 -54 -8 -32 L-8 20 Q-24 34 2 36 Q14 36 12 28', 7);
    b.traco('M58 -30 Q34 -54 12 -34', 7);
    if (dorme) b.traco('M-54 -8 Q-34 10 -16 -8 M20 -8 Q38 10 56 -8', 6);
    else for (const s of [-34, 37]) {
      b.tinta(`M${s - 21} -8 Q${s} -28 ${s + 21} -8 Q${s} 8 ${s - 21} -8Z`);
      b.tinta(`M${s - 12} -9 Q${s} -19 ${s + 12} -9 Q${s} 0 ${s - 12} -9Z`, cor); b.tinta(elipse(s, -10, 6));
    }
    b.tinta('M-27 54 Q-10 44 0 49 Q10 44 29 54 Q0 76 -27 54Z'); b.traco('M-20 54 Q0 58 22 54', 2.5, cor);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.tinta(folha(s * 46, 22 + i * 9, s > 0 ? 0.15 : Math.PI - 0.15, 24 - i * 3, 2.4));
  });
}

/* ---------- capa e contracapa ---------- */

function moldura(b, m = 34) {
  const { w, h } = b;
  b.traco(`M${m} ${m} H${w - m} V${h - m} H${m}Z`, 10, TINTA, 'butt');
  b.traco(`M${m + 44} ${m + 44} H${w - m - 44} V${h - m - 44} H${m + 44}Z`, 5, TINTA, 'butt');
  const dentes = (n, f) => { for (let i = 0; i < n; i++) f((i + 0.5) / n); };
  const t = 14, c = m + 22;
  dentes(26, (u) => { const x = c + 22 + u * (w - 2 * c - 44); for (const y of [c, h - c]) b.tinta(`M${x - t} ${y} L${x} ${y - t} L${x + t} ${y} L${x} ${y + t}Z`); });
  dentes(29, (u) => { const y = c + 22 + u * (h - 2 * c - 44); for (const x of [c, w - c]) b.tinta(`M${x - t} ${y} L${x} ${y - t} L${x + t} ${y} L${x} ${y + t}Z`); });
}

function letreiro(b, txt, x, y, larg, peso = 900, alt = 1) {
  const g = b.g; g.save();
  g.font = `${peso} 100px "Londrina Solid"`; g.textAlign = 'center'; g.fillStyle = TINTA;
  const e = larg / g.measureText(txt).width;
  g.translate(x, y); g.scale(e, e * alt); g.fillText(txt, 0, 0); g.restore();
}

export function capa() {
  const b = new Prancha(1024, 1152, P.rosa, 21), { w } = b;
  moldura(b);
  letreiro(b, 'CORDEL', w / 2, 330, 800, 900, 0.86);
  letreiro(b, 'DE ARMAR', w / 2, 480, 800, 900, 0.82);
  b.tinta('M112 520 H912 V1000 H112Z');
  astro(b, 512, 736, 112, { raios: 14 });
  // sertão embaixo do sol
  b.corte('M112 925 Q300 862 480 915 Q700 968 912 892 L912 912 Q700 986 480 934 Q300 880 112 944Z');
  b.hachura('M112 956 Q300 892 480 944 Q700 996 912 920 V1000 H112Z', { ang: 0.02, passo: 13, len: 60, w: 4 });
  for (const [x, y, s] of [[200, 600, 1], [262, 640, 0.7], [820, 604, -1], [768, 650, -0.7]])
    b.em(x, y, [s, Math.abs(s)], () => b.corte('M-44 -14 Q-20 -26 0 0 Q20 -26 46 -10 Q22 -10 4 16 Q-18 -8 -44 -14Z'));
  for (const [x, e] of [[206, 0.46], [826, 0.52]]) b.em(x, 926, e, () => {
    b.corteTraco('M0 0 V-250 M0 -90 Q-66 -90 -66 -150 V-190 M0 -120 Q62 -120 62 -180 V-225', 34);
    b.corteTraco('M0 -6 V-246 M-66 -145 V-186 M62 -178 V-220', 4, TINTA);
  });
  letreiro(b, 'quatro assombros do mato em papel dobrado', w / 2, 1054, 760, 400);
  return b.folhaCheia(2.6);
}

export function contracapa() {
  const b = new Prancha(1024, 1152, P.rosa, 22), { w } = b;
  moldura(b);
  b.tinta('M232 210 H792 V770 H232Z');
  astro(b, 512, 490, 130, { raios: 16, dorme: true });
  for (const [x, y] of [[280, 260], [744, 262], [282, 716], [742, 718], [512, 238], [262, 490], [764, 490], [512, 744]])
    for (let k = 0; k < 8; k++) b.corte(folha(x, y, (k / 8) * TAU, k % 2 ? 12 : 22, 5));
  letreiro(b, 'FIM', w / 2, 950, 260, 900, 0.9);
  letreiro(b, 'papel, tinta, cola e assombração', w / 2, 1030, 600, 400);
  return b.folhaCheia(2.6);
}

/* ---------- chão impresso de cada história (as duas páginas) ---------- */

export function chao(tipo) {
  const cor = { saci: P.amarelo, iara: P.azul, curupira: P.verde, boitata: P.noite }[tipo];
  const b = new Prancha(2048, 1152, cor, 40 + tipo.length);
  if (tipo === 'saci') {
    for (let i = 0; i < 150; i++) {
      const a = i * 0.62, r = 130 + i * 6.6;
      b.tinta(folha(1024 + Math.cos(a) * r, 860 + Math.sin(a) * r * 0.62, a + Math.PI / 2 + 0.1, 70 + i * 0.55, 8));
    }
  } else if (tipo === 'iara') {
    for (let y = 50, k = 0; y < 1152; y += 42, k++) for (let x = (k % 2) * 80 - 40; x < 2048; x += 160)
      if (b.r() > 0.12) b.traco(`M${x} ${y} q26 -20 52 0 t52 0`, b.entre(5, 9));
    for (const [x, y, r] of [[250, 820, 120], [520, 985, 84], [1800, 860, 128], [1545, 1010, 88], [150, 1030, 70]]) {
      b.tinta(elipse(x, y, r * 1.1, r * 0.82)); b.corte(elipse(x, y, r * 0.96, r * 0.7), '#5f9c53');
      b.tinta(`M${x} ${y} L${x + r * 1.2} ${y - r * 0.18} L${x + r * 1.2} ${y + r * 0.16}Z`, cor);
      for (let i = 0; i < 12; i++) { const a = 0.35 + (i / 11) * (TAU - 0.7); b.traco(`M${x} ${y} L${x + Math.cos(a) * r * 0.85} ${y + Math.sin(a) * r * 0.62}`, 4); }
    }
  } else if (tipo === 'curupira') {
    for (let i = 0; i < 420; i++) {
      const x = b.r() * 2048, y = b.r() * 1152;
      if (Math.hypot((x - 860) / 560, (y - 900) / 240) < 1) continue;
      const a = b.r() * TAU, L = b.entre(34, 66);
      b.tinta(folha(x, y, a, L, 15)); b.traco(`M${x} ${y} l${Math.cos(a) * L * 0.8} ${Math.sin(a) * L * 0.8}`, 2.5, cor);
    }
  } else {
    b.tinta('M0 0H2048V1152H0Z');
    for (let i = 0; i < 900; i++) {
      const x = b.r() * 2048, y = b.r() * 1152, L = b.entre(26, 70);
      b.corte(folha(x, y, -Math.PI / 2 + b.entre(-0.5, 0.5), L, 5), b.r() > 0.86 ? P.fogo : cor);
    }
  }
  return b.folhaCheia(2.4);
}

/* ---------- Saci ---------- */

export function bambuzal() {
  const b = new Prancha(1920, 800, P.amarelo, 8);
  // disco de vento atrás do Saci, para a silhueta dele se destacar
  b.colado(elipse(960, 400, 372), P.fogo, 16);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 25; i++) {
    const a = k * TAU / 4 + i * 0.2, r = 60 + i * 12.4, a2 = a + 0.17, r2 = r + 12;
    const x = 960 + Math.cos(a) * r, y = 400 + Math.sin(a) * r;
    b.tinta(folha(x, y, Math.atan2(400 + Math.sin(a2) * r2 - y, 960 + Math.cos(a2) * r2 - x), 44 + i * 2.2, 8 + i * 0.35));
  }
  const n = 27;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), lado = Math.abs(u - 0.5) * 2;
    if (lado < 0.3) continue;
    const topo = 40 + Math.pow(lado, 1.6) * 350 + b.entre(-30, 70);
    bambu(b, 135 + u * 1650 + b.entre(-14, 14), 806, topo, b.entre(20, 40), (u - 0.5) * 190 + b.entre(-30, 30));
  }
  capim(b, 800, 120, 50, 120);
  return b.recortar(9);
}

export function morros() {
  const b = new Prancha(1600, 300, P.amarelo, 9);
  b.tinta('M20 300 Q160 130 380 170 Q560 60 800 150 Q1020 40 1240 150 Q1450 110 1580 300Z');
  b.hachura('M60 300 Q170 165 380 205 Q560 95 800 185 Q1020 75 1240 185 Q1430 150 1540 300Z', { ang: -0.06, passo: 15, len: 70, w: 5, pula: 0.25 });
  casinha(b, 410, 182, 0.95, P.vermelho);
  for (const [x, y] of [[560, 130], [1150, 122], [1210, 140]]) { b.traco(`M${x} ${y + 20} V${y - 40}`, 9); b.tinta(elipse(x, y - 58, 30, 34)); for (let i = 0; i < 4; i++) b.goiva(x - 12 + i * 8, y - 40, x - 14 + i * 9, y - 74, 3); }
  return b.recortar(9);
}

export function saci() {
  const b = new Prancha(560, 800, P.amarelo, 10);
  // braços
  b.traco('M212 372 Q108 394 108 470 Q112 520 188 520', 40);
  b.traco('M336 366 Q432 356 452 250', 38);
  b.tinta(elipse(454, 232, 27, 30));
  for (const [x, y, a] of [[438, 214, -2], [452, 206, -1.6], [468, 212, -1.1], [478, 234, -0.2]]) b.traco(`M${x} ${y} l${Math.cos(a) * 24} ${Math.sin(a) * 24}`, 13);
  // tronco
  b.tinta('M204 350 Q272 326 344 350 Q352 440 326 524 L222 524 Q194 440 204 350Z');
  for (let i = 0; i < 4; i++) { b.goiva(266, 400 + i * 28, 222 + i * 4, 388 + i * 30, 5); b.goiva(282, 400 + i * 28, 326 - i * 4, 388 + i * 30, 5); }
  // perna única
  b.tinta('M240 590 Q252 660 246 742 L238 760 Q240 786 270 784 L372 784 Q384 762 350 752 Q312 744 304 722 Q300 660 318 590Z');
  b.goiva(268, 610, 270, 720, 6); b.goiva(286, 640, 284, 716, 4);
  for (let i = 0; i < 3; i++) b.goiva(340 + i * 12, 782, 336 + i * 12, 766, 2.5);
  // calção
  b.colado('M214 508 H334 Q346 560 334 622 L226 622 Q206 566 214 508Z', P.vermelho, 8);
  for (let i = 0; i < 5; i++) b.traco(`M${236 + i * 20} 524 q4 40 ${-4 + i * 2} 78`, 4);
  // cabeça
  b.tinta(elipse(184, 268, 17, 25)).tinta(elipse(362, 268, 17, 25));
  b.goiva(184, 254, 184, 284, 5); b.goiva(362, 254, 362, 284, 5);
  b.tinta(elipse(273, 262, 90, 92)); b.tinta('M240 330 h66 v36 h-66Z');
  for (const x of [236, 312]) {
    b.corteTraco(`M${x - 26} 256 Q${x} 232 ${x + 26} 256 Q${x} 270 ${x - 26} 256Z`, 5);
    b.corte(elipse(x + 4, 254, 8, 8));
  }
  b.corteTraco('M208 234 Q232 216 256 232 L264 284 Q274 294 286 284 M294 232 Q316 216 342 234', 5);
  b.corteTraco('M244 314 Q276 330 308 312', 6);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.goiva(274 + s * (76 - i * 9), 284 + i * 13, 274 + s * (44 - i * 6), 296 + i * 12, 4);
  // cachimbo
  b.traco('M318 320 Q372 342 410 338', 12); b.tinta('M392 298 h44 l-4 50 q-18 12 -36 0Z'); b.corte('M398 300 h32 v7 h-32Z', P.fogo); b.goiva(402, 342, 404, 314, 4);
  // gorro
  b.colado('M180 226 Q176 118 262 78 Q352 40 420 84 Q464 116 448 172 Q436 196 416 178 Q408 132 362 132 Q372 178 366 226 Q272 184 180 226Z', P.vermelho, 9);
  b.traco('M184 220 Q272 180 364 220', 13); b.traco('M212 190 Q222 130 272 108 M250 178 Q258 128 320 104 M340 180 Q338 150 326 130', 5);
  return b.recortar(11);
}

export function faixaVento() {
  const b = new Prancha(1024, 128, P.branco, 12);
  b.tinta('M0 0H1024V12H0Z M0 116H1024V128H0Z');
  for (let y = 30; y < 110; y += 19) for (let x = -60; x < 1024;) { const L = b.entre(70, 190); b.tinta(folha(x, y, b.entre(-0.02, 0.02), L, 7)); x += L * 1.1; }
  return b.folhaCheia(1.6);
}

export function cerca() {
  const b = new Prancha(720, 300, P.amarelo, 13);
  b.traco('M10 130 Q200 118 360 134 T712 124 M8 206 Q200 214 360 200 T712 210', 20);
  for (let i = 0; i < 6; i++) { const x = 50 + i * 124; b.tinta(`M${x - 17} 300 L${x - 15} 74 L${x + b.entre(-8, 8)} 52 L${x + 16} 78 L${x + 18} 300Z`); b.goiva(x - 4, 280, x - 3, 92, 4); b.goiva(x + 7, 250, x + 6, 120, 3); }
  // galo na cerca
  b.em(420, 104, 0.86, () => {
    b.tinta('M-62 -44 Q-92 -84 -70 -110 Q-58 -70 -34 -58 Q-14 -50 4 -60 Q14 -96 30 -104 Q50 -108 54 -90 L70 -84 L54 -76 Q52 -30 20 -10 Q-30 4 -62 -44Z');
    b.tinta('M22 -102 q4 -18 12 -8 q6 -16 12 -4 q10 -8 8 10Z', P.vermelho).tinta('M50 -76 q10 10 2 20 q-10 -6 -8 -18Z', P.vermelho);
    b.traco('M0 -8 V22 M16 -10 V22', 6); b.corte(elipse(40, -90, 4));
    for (let i = 0; i < 4; i++) b.goiva(-34 + i * 12, -42 + i * 4, -8 + i * 10, -22 + i * 2, 4);
  });
  capim(b, 300, 40, 30, 80, 9);
  return b.recortar(9);
}

export function garrafa() {
  const b = new Prancha(420, 420, P.amarelo, 14);
  // peneira e garrafa: as ferramentas de prender saci
  b.traco(elipse(140, 290, 108, 108), 22);
  for (let i = -4; i <= 4; i++) { const k = Math.sqrt(1 - (i / 5) ** 2) * 98; b.traco(`M${140 + i * 20} ${290 - k} V${290 + k} M${140 - k} ${290 + i * 20} H${140 + k}`, 5); }
  b.tinta('M286 414 V236 Q286 206 310 190 V126 H350 V190 Q374 206 374 236 V414Z');
  b.tinta('M314 92 h32 v36 h-32Z', P.barro); b.traco('M314 92 h32 v36 h-32Z', 5);
  b.goiva(302, 396, 302, 232, 9); b.goiva(322, 184, 322, 134, 4);
  b.corteTraco('M330 270 v56 M314 298 h32', 8);
  capim(b, 420, 24, 24, 70, 9);
  return b.recortar(9);
}

/* ---------- Iara ---------- */

export function igarape() {
  const b = new Prancha(1920, 800, P.azul, 15);
  // sol poente de papel laranja, raiado em preto
  const cx = 960, cy = 600;
  b.tinta(elipse(cx, cy, 470, 470));
  for (let i = 0; i < 30; i++) { const a = Math.PI + (i + 0.5) / 30 * Math.PI; b.corte(folha(cx + Math.cos(a) * 285, cy + Math.sin(a) * 285, a, i % 2 ? 130 : 172, 22), P.fogo); }
  b.corte(elipse(cx, cy, 262), P.fogo); b.corteTraco(elipse(cx, cy, 236), 6, TINTA);
  // mata na outra margem
  let d = 'M0 800 L0 560';
  for (let x = 0; x <= 1920; x += 64) d += ` Q${x + 8} ${490 + b.entre(-60, 60) - Math.abs(x - 960) * 0.05} ${x + 64} ${575 + b.entre(-20, 20)}`;
  b.tinta(d + ' L1920 800Z');
  for (let i = 0; i < 260; i++) { const x = b.r() * 1920, y = b.entre(560, 690); b.goiva(x, y, x + b.entre(-8, 8), y + b.entre(22, 44), 6); }
  for (let y = 704; y < 800; y += 18) for (let x = -40; x < 1920;) { const L = b.entre(60, 190); b.goiva(x, y, x + L, y, 6, b.r() > 0.75 && Math.abs(x - 960) < 420 ? P.fogo : undefined); x += L + 30; }
  palmeira(b, 300, 720, 260, -60, 1.05); palmeira(b, 480, 720, 370, 40, 0.8);
  palmeira(b, 1620, 720, 250, 50, 1.1); palmeira(b, 1450, 720, 390, -40, 0.75);
  return b.recortar(9);
}

export function iara() {
  const b = new Prancha(1024, 800, P.azul, 16), pele = P.barro;
  // pedra
  b.tinta('M190 800 Q220 680 330 650 Q420 590 560 622 Q690 640 760 720 Q800 760 810 800Z');
  b.hachura('M225 800 Q250 700 345 670 Q430 620 560 645 Q680 665 740 740 L770 800Z', { ang: -0.2, passo: 17, len: 55, w: 6, pula: 0.3 });
  // cabelo (massa de trás)
  b.tinta('M480 92 Q372 92 356 220 Q346 320 318 400 Q280 500 222 560 Q300 566 340 540 Q330 600 296 640 Q400 640 470 560 L560 560 Q640 520 622 420 Q596 330 602 230 Q600 92 480 92Z');
  // cauda
  b.colado('M400 560 Q392 660 520 690 Q700 726 800 620 Q850 560 852 470 Q880 474 904 440 Q960 400 950 316 Q890 330 862 376 Q850 320 790 288 Q760 360 800 424 Q806 520 750 560 Q660 612 560 548Z', '#2f9a86', 9);
  b.g.save(); b.g.clip(new Path2D('M400 560 Q392 660 520 690 Q700 726 800 620 Q850 560 852 470 L806 440 Q806 520 750 560 Q660 612 560 548Z'));
  for (let y = 540, k = 0; y < 720; y += 22, k++) for (let x = 390 + (k % 2) * 17; x < 870; x += 34) b.traco(`M${x - 17} ${y} Q${x} ${y + 26} ${x + 17} ${y}`, 5);
  b.g.restore();
  b.traco('M830 440 Q880 400 934 336 M826 430 Q816 360 800 306 M836 436 Q862 410 876 384', 6);
  // corpo
  b.colado('M420 372 Q478 346 548 372 Q566 440 546 500 Q556 540 566 572 Q486 612 400 572 Q414 530 424 500 Q404 440 420 372Z', pele, 8);
  b.tinta(elipse(484, 530, 4, 8));
  // braço apoiado
  b.traco('M540 396 Q622 450 640 560', 46); b.traco('M540 396 Q622 450 640 560', 30, pele);
  b.colado('M620 552 Q660 548 682 584 Q650 600 618 586Z', pele, 7);
  // braço do pente
  b.traco('M430 396 Q330 408 318 330 Q314 290 352 262', 44); b.traco('M430 396 Q330 408 318 330 Q314 290 352 262', 28, pele);
  // mechas na frente
  b.tinta('M420 250 Q398 360 412 440 Q424 520 396 560 Q450 548 474 470 Q486 400 446 340Z').tinta('M546 250 Q560 330 506 390 Q490 470 528 552 Q570 520 570 440 Q590 350 578 260Z');
  for (const c of ['M428 330 Q420 420 428 490', 'M446 370 Q448 440 432 520', 'M556 320 Q550 400 540 490', 'M572 340 Q566 420 552 480', 'M374 250 Q366 360 330 450 Q300 510 262 544', 'M390 300 Q384 420 350 500 Q338 570 320 620', 'M600 360 Q616 450 590 510']) b.corteTraco(c, 5);
  // rosto
  b.colado('M484 156 Q550 156 550 236 Q546 318 484 340 Q424 318 418 236 Q420 156 484 156Z', pele, 8);
  b.tinta('M410 250 Q404 140 486 126 Q568 140 560 250 Q548 196 490 168 Q428 196 410 250Z');
  for (const c of ['M470 142 Q426 160 414 214', 'M500 142 Q544 160 554 214', 'M462 112 Q390 120 374 220', 'M510 112 Q578 124 588 220']) b.corteTraco(c, 5);
  for (const x of [454, 516]) { b.tinta(`M${x - 22} 238 Q${x} 216 ${x + 22} 238 Q${x} 254 ${x - 22} 238Z`, P.branco); b.traco(`M${x - 23} 238 Q${x} 214 ${x + 23} 238`, 7); b.tinta(elipse(x + 2, 237, 8)); }
  b.traco('M432 214 Q454 200 472 212 M498 212 Q518 200 538 214', 5); b.traco('M486 244 L480 276 Q486 282 494 278', 5);
  b.colado('M462 300 Q476 292 485 297 Q494 292 510 300 Q486 320 462 300Z', P.vermelho, 4);
  // flor e pente de espinha de peixe
  for (let i = 0; i < 6; i++) b.colado(folha(552, 160, i * TAU / 6, 42, 16), P.rosa, 5);
  b.tinta(elipse(552, 160, 10), P.amarelo);
  b.em(352, 250, 1, () => {
    b.traco('M-34 -10 L40 -46', 17); b.traco('M-34 -10 L40 -46', 9, P.branco);
    for (let i = 0; i < 7; i++) { b.traco(`M${-28 + i * 11} ${-11 - i * 5.3} l13 27`, 6, P.branco); }
    b.colado('M36 -62 l30 4 l-18 28Z', P.branco, 5);
  });
  return b.recortar(11);
}

export function onda(i) {
  const cor = ['#5fb4cc', '#3f9cbc', '#2b84a8'][i], b = new Prancha(2048, 200, cor, 30 + i);
  const n = [10, 8, 8][i], L = 2048 / n;
  let d = 'M0 200 L0 90';
  for (let k = 0; k < n; k++) { const x = k * L; d += ` C${x + L * 0.3} 90 ${x + L * 0.42} 22 ${x + L * 0.7} 22 C${x + L * 0.98} 22 ${x + L * 0.95} 84 ${x + L * 0.76} 74 C${x + L * 0.82} 100 ${x + L * 0.94} 92 ${x + L} 90`; }
  b.tinta(d + ' L2048 200Z', cor);
  for (let k = -1; k <= n; k++) {
    const x = k * L;
    b.corteTraco(`M${x} 94 C${x + L * 0.3} 94 ${x + L * 0.42} 28 ${x + L * 0.7} 28 C${x + L * 0.94} 28 ${x + L * 0.93} 78 ${x + L * 0.76} 72`, 12, TINTA);
    for (let j = 1; j < 5; j++) b.corte(folha(x + L * (0.12 + j * 0.04), 88 + j * 22, -0.28 + j * 0.05, L * 0.72 - j * 14, 8), TINTA);
  }
  return b.recortar(6);
}

export function peixe() {
  const b = new Prancha(360, 220, P.amarelo, 33);
  b.colado('M30 112 Q110 30 230 92 L320 40 Q304 110 326 178 L230 132 Q110 196 30 112Z', P.amarelo, 10);
  b.colado('M120 64 Q160 14 206 34 Q190 60 196 78', P.vermelho, 8);
  b.tinta(elipse(82, 100, 13)); b.tinta(elipse(80, 98, 4), P.branco); b.traco('M112 68 Q136 112 110 158', 7);
  for (let x = 146; x < 230; x += 28) for (let y = 82; y < 150; y += 24) b.traco(`M${x} ${y} q16 11 0 22`, 5);
  for (let i = 0; i < 4; i++) b.traco(`M250 ${98 + i * 9} L306 ${68 + i * 28}`, 5);
  return b.recortar(9);
}

/* ---------- Curupira ---------- */

export function mataFunda() {
  const b = new Prancha(1920, 800, P.verde, 17);
  const xs = [[200, 390, 46, 118], [410, 300, 60, 150], [660, 245, 50, 150], [930, 225, 74, 160], [1230, 240, 52, 150], [1480, 295, 64, 150], [1715, 385, 46, 118]];
  for (const [x, t, w, c] of xs) arvore(b, x, 806, t, w, c);
  for (const d of ['M410 330 Q530 590 660 310', 'M930 300 Q1080 550 1230 300', 'M1230 330 Q1360 530 1480 330']) b.traco(d, 10);
  b.tinta('M0 800 Q200 690 480 730 Q900 670 1300 728 Q1660 680 1920 800Z');
  capim(b, 760, 110, 40, 110, 12);
  return b.recortar(9);
}

export function arco() {
  // moldura de mata em primeiro plano, com clareira no meio
  const b = new Prancha(1920, 760, '#5f9e49', 18);
  const tronco = (s) => b.em(s > 0 ? 0 : 1920, 0, [s, 1], () => {
    b.tinta('M120 760 Q190 640 176 420 Q170 260 230 150 L330 150 Q292 300 300 440 Q306 660 400 760Z');
    for (let i = 0; i < 6; i++) { let y = 740; const x = 206 + i * 17; while (y > 190) { const L = b.entre(50, 120); b.goiva(x, y, x + b.entre(-4, 6), y - L, 5); y -= L + 20; } }
    b.corte(elipse(246, 420, 26, 36)); b.corteTraco(elipse(246, 420, 40, 52), 5);
  });
  tronco(1); tronco(-1);
  for (let i = 0; i < 150; i++) {
    const u = i / 149, x = 130 + u * 1660, arcoY = 240 - Math.sin(u * Math.PI) * 340, a = b.entre(0.2, Math.PI - 0.2), L = b.entre(80, 150);
    b.tinta(folha(x, arcoY + b.entre(-50, 14), a, L, 30));
  }
  for (let i = 0; i < 130; i++) {
    const u = b.r(), x = 130 + u * 1660, y = 235 - Math.sin(u * Math.PI) * 340 + b.entre(-40, 40), a = b.entre(0.3, Math.PI - 0.3), L = b.entre(40, 76);
    b.corte(folha(x, y, a, L, 10));
  }
  for (const [x, l] of [[520, 150], [700, 90], [1240, 110], [1420, 170]]) { b.traco(`M${x} 130 q14 ${l / 2} 0 ${l}`, 7); b.tinta(folha(x, 130 + l, 1.2, 46, 16)).tinta(folha(x, 130 + l, 1.95, 46, 16)); }
  // samambaias
  for (let i = 0; i < 46; i++) {
    const x = 90 + i / 45 * 1740, centro = 1 - Math.min(1, Math.abs(x - 960) / 700), L = 130 - centro * 80;
    for (let k = 0; k < 3; k++) b.tinta(folha(x, 770, -Math.PI / 2 + (k - 1) * 0.55 + b.entre(-0.2, 0.2), L * b.entre(0.8, 1.2), 14));
    b.goiva(x, 758, x + b.entre(-10, 10), 764 - L * 0.8, 4);
  }
  return b.recortar(9);
}

export function curupira() {
  const b = new Prancha(720, 900, P.verde, 19), pele = P.barro;
  // cabeleira de fogo
  b.colado('M236 320 Q150 300 120 200 Q176 232 190 206 Q140 150 168 70 Q206 140 240 128 Q232 50 300 14 Q300 84 342 92 Q378 28 446 24 Q412 84 440 112 Q492 72 548 92 Q498 128 506 172 Q556 164 596 200 Q538 218 526 262 Q516 306 486 322Z', P.vermelho, 10);
  for (const d of ['M230 280 Q170 260 156 222', 'M244 220 Q190 160 188 116', 'M290 170 Q262 100 286 50', 'M352 160 Q370 80 418 46', 'M420 180 Q460 124 516 102', 'M470 240 Q516 196 566 198']) b.traco(d, 8);
  for (const d of ['M262 196 Q232 150 222 140', 'M322 160 Q316 120 322 104', 'M392 168 Q410 130 420 120', 'M446 216 Q480 180 494 176']) b.traco(d, 10, P.fogo);
  // pernas: o corpo anda para a direita, os pés apontam para a esquerda
  const perna = (d) => { b.traco(d, 60); b.traco(d, 43, pele); };
  perna('M324 610 Q282 690 270 800'); perna('M420 610 Q474 680 476 800');
  const pe = (x) => { b.colado(`M${x + 34} 792 Q${x + 42} 846 ${x + 22} 852 L${x - 110} 852 Q${x - 138} 836 ${x - 108} 818 Q${x - 52} 812 ${x - 24} 780Z`, pele, 8); for (let i = 0; i < 3; i++) b.traco(`M${x - 112 + i * 17} 850 l4 -18`, 4); };
  pe(270); pe(476);
  b.traco('M262 700 l34 10 M258 726 l34 8 M452 712 l36 -8 M456 738 l36 -6', 5);
  // braço que aponta para o lado contrário dos pés
  b.traco('M440 440 Q530 452 640 392', 48); b.traco('M440 440 Q530 452 640 392', 32, pele);
  b.colado('M624 376 Q652 366 668 374 L706 356 Q712 372 682 390 Q672 416 640 410Z', pele, 7);
  // tronco
  b.colado('M288 412 Q368 384 452 412 Q470 500 440 600 L306 600 Q272 500 288 412Z', pele, 9);
  b.traco('M318 452 q24 18 48 0 M380 452 q24 18 48 0', 5); b.tinta(elipse(372, 560, 5, 8));
  for (let i = 0; i < 4; i++) b.tinta(folha(296 + i * 2, 480 + i * 22, 0.1, 34, 4));
  // lança
  b.traco('M196 846 L214 300', 15); b.tinta('M214 310 L188 256 L218 176 L242 258Z'); b.goiva(216, 296, 218, 206, 8);
  b.traco('M194 330 h42 M194 342 h42', 6, P.vermelho);
  b.traco('M300 434 Q220 470 208 540', 46); b.traco('M300 434 Q220 470 208 540', 30, pele); b.colado(elipse(206, 546, 25, 23), pele, 7); b.traco('M190 540 h32 M190 552 h32', 4);
  // saiote de folhas
  for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) b.colado(folha(300 + i * 18 + k * 8, 584 + k * 4, Math.PI / 2 + (4 - i) * 0.07, 108 - k * 24, 22), k ? '#4e8f3d' : '#6fb04c', 6);
  b.traco('M294 588 Q372 604 452 586', 13);
  // cabeça olhando para a direita
  b.colado('M258 270 Q240 222 222 226 Q224 282 262 304Z', pele, 8);
  b.colado('M262 232 Q280 160 376 164 Q464 172 470 250 L494 290 Q494 304 470 304 Q462 378 376 390 Q280 384 262 300Z', pele, 9);
  for (const x of [348, 430]) { b.tinta(elipse(x, 256, 29, 25), P.branco); b.traco(elipse(x, 256, 29, 25), 7); b.tinta(elipse(x + 12, 256, 12, 14)); b.tinta(elipse(x + 16, 251, 4), P.branco); }
  b.traco('M312 216 Q346 196 376 218 M408 216 Q436 200 458 218', 10);
  b.traco('M392 262 Q418 290 398 302', 6);
  b.tinta('M326 324 Q390 350 450 318 Q440 366 386 366 Q340 362 326 324Z'); b.tinta('M344 334 l12 22 l12 -15 l14 19 l14 -18 l14 16 l12 -20Z', P.branco);
  b.traco('M286 290 l34 12 M284 306 l34 8', 6, P.vermelho);
  return b.recortar(11);
}

export function onca() {
  const b = new Prancha(760, 460, P.amarelo, 20), cor = '#f2a93b';
  const corpo = 'M92 196 Q70 150 100 110 L110 70 L148 92 Q184 84 212 112 Q330 92 470 112 Q560 120 600 170 Q660 160 672 96 Q676 40 720 36 Q742 44 730 62 Q706 64 706 104 Q700 204 618 228 Q622 320 634 420 L560 420 Q556 340 524 296 Q430 322 330 300 Q318 350 322 420 L246 420 Q236 340 222 280 Q170 280 140 250 Q84 250 70 222Z';
  b.colado(corpo, cor, 11);
  b.g.save(); b.g.clip(new Path2D(corpo));
  for (let i = 0; i < 52; i++) {
    const x = 220 + (i % 13) * 34 + b.entre(-8, 8), y = 128 + ((i / 13) | 0) * 48 + (i % 2) * 22 + b.entre(-6, 6), r = b.entre(11, 16);
    b.traco(elipse(x, y, r, r * 0.8), 8); b.tinta(elipse(x, y, 3.5));
  }
  b.g.restore();
  for (let i = 0; i < 5; i++) b.traco(`M${676 + i * 5} ${150 - i * 22} l26 ${6 - i * 2}`, 9);
  b.tinta(elipse(128, 148, 20, 14), P.branco); b.traco(elipse(128, 148, 20, 14), 6); b.tinta(elipse(124, 148, 8, 10));
  b.tinta('M70 196 Q62 176 92 176 Q100 190 86 204Z'); b.traco('M84 206 Q110 232 144 214 M150 190 l40 -8 M150 202 l42 4', 6);
  b.tinta('M104 220 l8 22 l10 -18Z', P.branco);
  for (const [x, y] of [[178, 128], [196, 150], [168, 112], [190, 226], [214, 196]]) b.tinta(elipse(x, y, 7, 5));
  capim(b, 460, 36, 30, 74, 9);
  return b.recortar(10);
}

export function pegada() {
  const b = new Prancha(128, 220, P.verde, 5);
  b.tinta('M36 206 Q22 160 34 124 Q18 92 40 70 Q70 54 94 76 Q106 106 92 136 Q94 180 80 206 Q58 220 36 206Z');
  for (const [x, y, r] of [[32, 46, 15], [56, 34, 11], [75, 36, 10], [91, 44, 9], [104, 56, 8]]) b.tinta(elipse(x, y, r * 0.8, r));
  return b.imprimir(2).c;
}

export function olhos() {
  const b = new Prancha(160, 72, P.amarelo, 6);
  for (const x of [42, 118]) { b.tinta(`M${x - 34} 38 Q${x} 2 ${x + 34} 38 Q${x} 66 ${x - 34} 38Z`, P.amarelo); b.tinta(elipse(x, 36, 8, 18)); }
  return b.c;
}

/* ---------- Boitatá ---------- */

export function ceuNoturno() {
  const b = new Prancha(1920, 800, P.noite, 24);
  b.tinta('M30 800 Q20 470 260 290 Q560 50 960 44 Q1360 50 1660 290 Q1900 470 1890 800Z');
  // vento da noite em goivas concêntricas
  for (let k = 0; k < 17; k++) {
    const R = 190 + k * 58; let a = b.r() * 0.1;
    while (a < TAU) {
      const da = b.entre(50, 150) / R, p = (t) => [1300 + Math.cos(t) * R * 1.15, 330 + Math.sin(t) * R];
      b.goiva(...p(a), ...p(a + da), 6); a += da + 24 / R;
    }
  }
  b.tinta(elipse(1300, 330, 172)); astro(b, 1300, 330, 92, { cor: P.branco, raios: 11, dorme: true });
  for (let i = 0; i < 34; i++) {
    const x = b.entre(220, 1700), y = b.entre(130, 560); if (Math.hypot(x - 1300, y - 330) < 210) continue;
    const L = b.entre(14, 34); b.corte(elipse(x, y, L * 0.9), TINTA);
    for (let k = 0; k < 8; k++) b.corte(folha(x, y, (k / 8) * TAU, k % 2 ? L * 0.55 : L, 5), P.branco);
  }
  return b.recortar(10);
}

export function vila() {
  const b = new Prancha(1760, 400, P.noite, 25), luz = '#ffd34d';
  b.tinta('M10 400 Q150 250 420 262 Q640 180 900 218 Q1180 160 1400 250 Q1640 260 1750 400Z');
  b.hachura('M60 400 Q190 290 430 298 Q650 222 900 258 Q1170 206 1390 288 Q1590 300 1690 400Z', { ang: 0.04, passo: 19, len: 60, w: 5, pula: 0.35 });
  casinha(b, 480, 262, 0.9, luz); casinha(b, 660, 226, 0.75, luz); casinha(b, 1290, 226, 0.95, luz); casinha(b, 1130, 206, 0.7, luz);
  // igreja
  b.em(900, 226, 1, () => {
    b.tinta('M-74 10 V-96 H-92 L0 -150 L92 -96 H74 V10Z').tinta('M-30 -130 V-176 H30 V-130Z M-38 -174 L0 -206 L38 -174Z');
    b.traco('M0 -204 V-222 M-9 -214 H9', 6);
    b.corte('M-20 10 V-36 Q0 -62 20 -36 V10Z', luz).corte(elipse(0, -92, 15), luz).corte('M-56 -52 h20 v30 h-20Z M36 -52 h20 v30 h-20Z', luz).corte(elipse(0, -156, 10, 12), luz);
    b.corteTraco('M-84 -96 L0 -143 L84 -96', 4); b.corteTraco('M0 -107 V-77 M-15 -92 H15', 3, TINTA);
  });
  return b.recortar(9);
}

export function cactos(seed) {
  const b = new Prancha(440, 560, P.noite, seed);
  mandacaru(b, 210, 560, 1.28); capim(b, 560, 26, 30, 90, 10);
  return b.recortar(9);
}

export function escamas() {
  // couro da cobra: os olhos que ela comeu
  const b = new Prancha(1024, 128, P.fogo, 26);
  b.tinta('M0 0H1024V30H0Z').tinta('M0 108H1024V128H0Z');
  for (let x = 0; x < 1024; x += 32) b.corte(`M${x} 30 l16 -20 l16 20Z`, P.amarelo);
  for (let x = 64; x < 1024; x += 128) {
    b.tinta(`M${x - 52} 70 Q${x} 18 ${x + 52} 70 Q${x} 118 ${x - 52} 70Z`); b.tinta(`M${x - 38} 70 Q${x} 32 ${x + 38} 70 Q${x} 104 ${x - 38} 70Z`, P.branco);
    b.tinta(elipse(x, 69, 15)); b.tinta(elipse(x + 5, 64, 4), P.branco);
  }
  return b.folhaCheia(1.5);
}

export function cabecaCobra() {
  const b = new Prancha(720, 520, P.amarelo, 27);
  // crista de fogo
  b.colado('M120 250 Q20 220 10 130 Q70 170 98 150 Q70 80 120 16 Q150 90 190 92 Q196 34 262 4 Q256 70 300 92 Q350 50 400 66 Q370 100 384 140 L300 260Z', P.vermelho, 9);
  for (const d of ['M120 210 Q70 190 50 170', 'M170 170 Q130 110 126 76', 'M240 140 Q226 84 240 50', 'M310 130 Q340 96 366 86']) b.traco(d, 9, P.amarelo);
  // língua
  const lingua = 'M420 356 Q540 372 600 330 M600 330 Q640 300 690 306 M600 330 Q650 340 684 372';
  b.traco(lingua, 17); b.traco(lingua, 8, P.vermelho);
  // mandíbulas
  b.colado('M90 300 Q180 470 380 452 Q500 440 560 400 Q470 392 400 366 Q330 350 280 310Z', P.fogo, 10);
  b.colado('M70 280 Q70 150 230 122 Q400 96 520 190 Q610 226 640 290 Q610 318 560 312 Q440 330 330 300 Q270 350 120 360 Q74 330 70 280Z', P.fogo, 11);
  for (const [x, y, h] of [[552, 314, 54], [500, 320, 34], [452, 322, 30], [408, 318, 26]]) b.colado(`M${x - 13} ${y - 4} L${x + 3} ${y + h} L${x + 13} ${y - 6}Z`, P.branco, 4);
  for (const [x, y] of [[380, 366], [424, 378], [470, 390]]) b.colado(`M${x - 11} ${y + 6} L${x + 2} ${y - 26} L${x + 13} ${y + 8}Z`, P.branco, 4);
  b.tinta(elipse(572, 236, 14, 8, 0.5));
  // olho
  b.tinta(elipse(356, 204, 66, 58)).tinta(elipse(356, 204, 52, 45), P.amarelo).tinta(elipse(364, 204, 15, 38)).tinta(elipse(372, 186, 6), P.branco);
  b.traco('M276 160 Q350 108 440 160', 12);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 4 - (k > 2 ? 1 : 0); i++) b.traco(`M${108 + i * 42 + (k % 2) * 20} ${190 + k * 34} q20 20 0 34`, 7);
  for (let i = 0; i < 6; i++) b.traco(`M${200 + i * 44} ${400 + Math.sin(i) * 6} q8 14 0 26`, 6);
  return b.recortar(10);
}

export function chama() {
  const b = new Prancha(160, 260, P.fogo, 28);
  b.colado('M80 250 Q8 214 24 140 Q44 160 54 140 Q40 70 92 14 Q88 80 122 106 Q154 160 132 210 Q116 244 80 250Z', P.fogo, 8);
  b.tinta('M80 236 Q44 210 66 160 Q82 150 84 120 Q116 170 104 210 Q96 232 80 236Z', P.amarelo);
  return b.recortar(6);
}

/* ---------- mesa e varal ---------- */

// chita em tom sobre tom: a cor vem do material da mesa
export function chita() {
  const c = tela(1024, 1024), g = c.getContext('2d'), r = sorte(77);
  g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, 1024, 1024);
  const flor = (x, y, R, rot) => {
    for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) {
      if (x + ox < -R * 2 || x + ox > 1024 + R * 2 || y + oy < -R * 2 || y + oy > 1024 + R * 2) continue;
      g.save(); g.translate(x + ox, y + oy); g.rotate(rot);
      for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + 0.5); g.fillStyle = '#a6a6a6'; g.fill(folha(R * 0.6, 0, 0.2, R * 1.25, R * 0.42)); g.strokeStyle = '#c4c4c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(R * 0.7, 0); g.lineTo(R * 1.6, R * 0.2); g.stroke(); g.restore(); }
      for (let i = 0; i < 5; i++) {
        g.save(); g.rotate(i * TAU / 5); g.fillStyle = '#f2f2f2'; g.beginPath(); g.ellipse(R * 0.55, 0, R * 0.52, R * 0.4, 0, 0, TAU); g.fill();
        g.strokeStyle = '#b2b2b2'; g.lineWidth = R * 0.035; for (const k of [-0.22, 0, 0.22]) { g.beginPath(); g.moveTo(R * 0.2, 0); g.lineTo(R * 0.85, R * k); g.stroke(); } g.restore();
      }
      g.fillStyle = '#9a9a9a'; g.beginPath(); g.arc(0, 0, R * 0.2, 0, TAU); g.fill(); g.restore();
    }
  };
  flor(220, 240, 150, 0.2); flor(730, 180, 105, 1); flor(560, 600, 165, 0.6); flor(120, 720, 100, 2); flor(880, 800, 125, 0.1); flor(350, 930, 80, 1.4); flor(930, 450, 78, 0.4);
  g.fillStyle = '#eee';
  for (let i = 0; i < 80; i++) { g.beginPath(); g.arc(r() * 1024, r() * 1024, 5, 0, TAU); g.fill(); }
  return c;
}

const COBRA_MINI = 'M90 480 Q420 520 420 380 Q420 280 240 300 Q90 310 100 200 Q120 70 330 110';
const VARAL = {
  saci: [P.amarelo, 'O SACI', (b) => b.em(-2, 30, 0.63, () => {
    for (let i = 0; i < 4; i++) b.traco(`M${176 + i * 24} ${270 + i * 56} Q280 ${330 + i * 50} ${384 - i * 26} ${262 + i * 56}`, 24 - i * 3);
    b.colado('M172 226 Q170 110 262 78 Q370 36 430 110 Q454 160 424 182 Q404 140 366 136 L372 226 Q272 184 172 226Z', P.vermelho, 10);
  })],
  iara: [P.azul, 'A IARA', (b) => b.em(10, 100, 0.36, () => {
    b.tinta('M70 700 Q300 620 420 420 Q520 240 420 60 Q560 40 600 160 Q720 60 860 110 Q760 180 690 260 Q660 520 480 700Z');
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) b.corteTraco(`M${300 + i * 34 + k * 44} ${640 - i * 70 + k * 12} q22 34 48 8`, 11);
    b.corteTraco('M610 210 Q720 130 800 124 M570 200 Q530 110 480 84', 11);
  })],
  curupira: [P.verde, 'O CURUPIRA', (b) => {
    for (const [x, y] of [[104, 110], [222, 220]]) b.em(x, y, 1.1, () => {
      b.tinta('M-24 -60 Q-38 0 -26 40 Q-42 70 -20 92 Q10 108 34 86 Q46 56 32 26 Q34 -20 20 -60 Q-2 -74 -24 -60Z');
      for (const [a, c, r] of [[-28, 114, 12], [-6, 122, 10], [12, 120, 9], [28, 112, 8], [40, 100, 7]]) b.tinta(elipse(a, c, r * 0.8, r));
    });
  }],
  boitata: [P.fogo, 'O BOITATÁ', (b) => b.em(30, 60, 0.52, () => {
    b.traco(COBRA_MINI, 74); b.corteTraco(COBRA_MINI, 10);
    b.tinta('M280 20 Q460 10 520 110 Q480 180 320 170Z'); b.corte(elipse(390, 88, 26, 22)); b.corte(elipse(392, 88, 9, 18), TINTA);
  })],
};
export function folheto(tipo) {
  const [cor, nome, fn] = VARAL[tipo], b = new Prancha(340, 460, cor, 50);
  fn(b);
  b.tinta('M14 374 H326 V446 H14Z');
  b.traco('M14 14 H326 V446 H14Z', 9, TINTA, 'butt');
  const g = b.g;
  g.save(); g.font = '900 56px "Londrina Solid"'; g.textAlign = 'center'; g.fillStyle = cor; g.fillText(nome, 170, 430, 290); g.restore();
  return b.folhaCheia(1.8);
}
