// Oficina de xilogravura: cada peça do livro é entintada e "goivada" num canvas,
// depois recebe borda irregular, veio de madeira e o recorte de papel em volta.

export const TINTA = '#1c1411';

export function sorte(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ruído suave que se repete a cada N px
const N = 256;
function ruido(seed, celX, celY) {
  const r = sorte(seed), gx = N / celX, gy = N / celY;
  const g = Float32Array.from({ length: gx * gy }, () => r() * 2 - 1);
  const out = new Float32Array(N * N), s = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fx = x / celX, fy = y / celY, x0 = fx | 0, y0 = fy | 0;
    const tx = s(fx - x0), ty = s(fy - y0), x1 = (x0 + 1) % gx, y1 = (y0 + 1) % gy;
    const a = g[y0 * gx + x0] * (1 - tx) + g[y0 * gx + x1] * tx;
    const b = g[y1 * gx + x0] * (1 - tx) + g[y1 * gx + x1] * tx;
    out[y * N + x] = a * (1 - ty) + b * ty;
  }
  return out;
}
const tremX = ruido(3, 16, 16), tremY = ruido(5, 16, 16);
const veio = ruido(7, 64, 2), falha = ruido(11, 4, 4);

export function tela(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function elipse(x, y, rx, ry = rx, rot = 0) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  return p;
}

// folha: duas curvas que se encontram em pontas — a marca da goiva
export function folha(x, y, ang, len, w) {
  const c = Math.cos(ang), s = Math.sin(ang), p = new Path2D();
  const ex = x + c * len, ey = y + s * len, mx = x + c * len * 0.45, my = y + s * len * 0.45;
  p.moveTo(x, y);
  p.quadraticCurveTo(mx - s * w, my + c * w, ex, ey);
  p.quadraticCurveTo(mx + s * w, my - c * w, x, y);
  return p;
}

const trilha = (d) => (typeof d === 'string' ? new Path2D(d) : d);

export class Prancha {
  constructor(w, h, papel, seed = 1) {
    this.w = w; this.h = h; this.papel = papel;
    this.c = tela(w, h);
    this.g = this.c.getContext('2d', { willReadFrequently: true });
    this.r = sorte(seed);
  }
  entre(a, b) { return a + this.r() * (b - a); }

  tinta(d, cor = TINTA) { this.g.fillStyle = cor; this.g.fill(trilha(d)); return this; }
  traco(d, w, cor = TINTA, ponta = 'round') {
    const g = this.g;
    g.strokeStyle = cor; g.lineWidth = w; g.lineCap = ponta; g.lineJoin = ponta === 'butt' ? 'miter' : 'round';
    g.stroke(trilha(d));
    return this;
  }
  // papel colorido com contorno entintado
  colado(d, cor, borda = 7) { this.tinta(d, cor); return this.traco(d, borda); }

  // cortes só aparecem onde já existe tinta
  corte(d, cor = this.papel) {
    const g = this.g; g.save(); g.globalCompositeOperation = 'source-atop';
    this.tinta(d, cor); g.restore(); return this;
  }
  corteTraco(d, w, cor = this.papel) {
    const g = this.g; g.save(); g.globalCompositeOperation = 'source-atop';
    this.traco(d, w, cor); g.restore(); return this;
  }
  goiva(x1, y1, x2, y2, w = 6, cor = this.papel) {
    return this.corte(folha(x1, y1, Math.atan2(y2 - y1, x2 - x1), Math.hypot(x2 - x1, y2 - y1), w), cor);
  }
  // preenche uma forma com golpes de goiva paralelos
  hachura(d, { ang = 0, passo = 16, len = 60, w = 5, pula = 0.15, cor = this.papel } = {}) {
    const g = this.g, R = Math.hypot(this.w, this.h) / 2;
    g.save(); g.clip(trilha(d)); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = cor;
    g.translate(this.w / 2, this.h / 2); g.rotate(ang);
    for (let y = -R; y < R; y += passo) {
      let x = -R - this.r() * len;
      while (x < R) {
        const L = len * this.entre(0.6, 1.4);
        if (this.r() > pula) g.fill(folha(x, y + this.entre(-2, 2), this.entre(-0.04, 0.04), L, w * this.entre(0.6, 1.2)));
        x += L + len * 0.22;
      }
    }
    g.restore();
    return this;
  }
  em(x, y, esc, fn, rot = 0) {
    const g = this.g; g.save(); g.translate(x, y); g.rotate(rot);
    if (Array.isArray(esc)) g.scale(...esc); else g.scale(esc, esc);
    fn(this); g.restore(); return this;
  }

  // imprime: borda tremida de faca, veio da madeira e falhas de tinta
  imprimir(tremor = 2.2) {
    const { w, h, g } = this;
    const src = g.getImageData(0, 0, w, h), dst = g.createImageData(w, h);
    const S = new Uint32Array(src.data.buffer), D = new Uint32Array(dst.data.buffer);
    const pp = parseInt(this.papel.slice(1), 16);
    const papel = (0xff000000 | ((pp & 255) << 16) | (pp & 0xff00) | (pp >> 16)) >>> 0;
    for (let y = 0; y < h; y++) {
      const ly = (y & 255) * N;
      for (let x = 0; x < w; x++) {
        const k = ly + (x & 255);
        let sx = x + Math.round(tremX[k] * tremor), sy = y + Math.round(tremY[k] * tremor);
        sx = (sx + w) % w; sy = sy < 0 ? 0 : sy >= h ? h - 1 : sy;
        let v = S[sy * w + sx];
        if (v >>> 24 > 200 && (v & 255) < 60 && veio[k] + falha[(k * 7 + y) & 65535] * 0.55 > 0.86) v = papel;
        D[y * w + x] = v;
      }
    }
    g.putImageData(dst, 0, 0);
    return this;
  }

  // recorte de papel em volta da gravura
  recortar(borda = 12, tremor) {
    this.imprimir(tremor);
    const out = tela(this.w, this.h), g = out.getContext('2d');
    for (const raio of [borda, borda * 0.55]) for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      g.drawImage(this.c, Math.cos(a) * raio, Math.sin(a) * raio);
    }
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = this.papel; g.fillRect(0, 0, this.w, this.h);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(this.c, 0, 0);
    fibra(g, this.w, this.h, this.r);
    return out;
  }
  // folha inteira de papel impressa
  folhaCheia(tremor) {
    this.imprimir(tremor);
    const out = tela(this.w, this.h), g = out.getContext('2d');
    g.fillStyle = this.papel; g.fillRect(0, 0, this.w, this.h);
    g.drawImage(this.c, 0, 0);
    fibra(g, this.w, this.h, this.r);
    return out;
  }
}

function fibra(g, w, h, r) {
  g.save(); g.globalCompositeOperation = 'source-atop';
  const n = (w * h) / 900;
  for (let i = 0; i < n; i++) {
    g.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(60,30,10,.07)';
    g.lineWidth = 1 + r();
    const x = r() * w, y = r() * h, a = r() * 6.3, L = 4 + r() * 14;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
  g.restore();
}
