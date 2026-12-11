// Engenharia de papel: folhas, dobras em V e abas que se armam
// de verdade conforme o ângulo entre as duas páginas.
import * as THREE from 'three';

export const LARG = 3.2, PROF = 3.6; // uma página
const ESP = 0.02, ESP_CAPA = 0.05;
const RAD = Math.PI / 180;

export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mistura = (a, b, t) => a + (b - a) * t;

export function textura(canvas, repete = false) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// frente impressa, verso em papel liso
export function matPapel(tex, costas, { tudoLiso = false, brilho = 0, recorte = true } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  if (recorte) { m.alphaTest = 0.5; m.alphaToCoverage = true; }
  if (brilho) { m.emissive = new THREE.Color('#fff'); m.emissiveMap = tex; m.emissiveIntensity = brilho; }
  if (costas) {
    const cor = new THREE.Color(costas);
    m.onBeforeCompile = (s) => {
      s.uniforms.uCostas = { value: cor };
      s.fragmentShader = 'uniform vec3 uCostas;\n' + s.fragmentShader.replace('#include <map_fragment>',
        `#include <map_fragment>\n${tudoLiso ? '' : 'if (!gl_FrontFacing) '}diffuseColor.rgb = uCostas;`);
    };
    m.customProgramCacheKey = () => 'papel' + tudoLiso;
  }
  return m;
}

// recorte plano com espessura de cartão
export function recorte(tex, w, h, costas, op = {}, geo) {
  const g = new THREE.Group();
  const geom = geo || new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0);
  const frente = new THREE.Mesh(geom, matPapel(tex, costas, op));
  frente.castShadow = frente.receiveShadow = true;
  const fundo = new THREE.Mesh(geom, matPapel(tex, costas, { tudoLiso: true }));
  fundo.position.z = -0.016; fundo.receiveShadow = true;
  g.add(frente); if (costas) g.add(fundo); // sem costas: impresso dos dois lados
  g.frente = frente;
  return g;
}

// dobrada, a peça encosta na página sem atravessar o papel
const FOLGA = 0.028;
const assentar = (g, beta) => { if (g.children[1]) g.children[1].position.z = -0.016 * suave(0.45, 1, beta / (Math.PI / 2)); };

const _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();

// Dobra em V atravessando a calha do livro.
// phi: ângulo entre a base da peça e a calha; dir: +1 braços para o leitor, -1 para o fundo.
export class Dobra extends THREE.Group {
  constructor(canvas, { z, w, h, phi = 72, dir = -1, costas, repete = false }) {
    super();
    Object.assign(this, { z0: z, phi: phi * RAD, dir });
    this.tex = textura(canvas, repete);
    this.lados = [-1, 1].map((s) => {
      const geo = new THREE.PlaneGeometry(w / 2, h).translate((s * w) / 4, h / 2, 0), uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (s > 0 ? 0.5 : 0));
      const l = recorte(this.tex, 0, 0, costas, {}, geo);
      l.matrixAutoUpdate = false; l.s = s; this.add(l);
      return l;
    });
  }
  armar(beta) {
    const A = Math.cos(this.phi), B = Math.sin(this.phi) * Math.cos(beta), R = Math.hypot(A, B);
    _y.set(0, A / R, (-B / R) * this.dir); // vinco central
    for (const l of this.lados) {
      _x.set(Math.sin(this.phi) * Math.sin(beta), Math.sin(this.phi) * Math.cos(beta), Math.cos(this.phi) * this.dir);
      if (l.s < 0) _x.set(_x.x, -_x.y, -_x.z);
      _z.crossVectors(_x, _y).normalize();
      const f = FOLGA * Math.cos(beta);
      _m.makeBasis(_x, _y, _z).setPosition(-l.s * Math.cos(beta) * f, Math.sin(beta) * f, this.z0);
      assentar(l, beta);
      l.matrix.copy(_m); l.matrixWorldNeedsUpdate = true;
    }
  }
}

// Aba presa a uma só página, levantada por um tirante.
export class Aba extends THREE.Group {
  constructor(canvas, { lado, x, z, w, h, giro = 0, costas }) {
    super();
    Object.assign(this, { s: lado, px: x, z0: z, giro });
    this.add(recorte(textura(canvas), w, h, costas));
    this.matrixAutoUpdate = false;
  }
  armar(beta) {
    const sb = Math.sin(beta), cb = Math.cos(beta), s = this.s, g = suave(38, 88, beta / RAD) * 90 * RAD;
    const ux = s * sb, uy = cb, nx = -s * cb, ny = sb; // eixo da página e normal
    const cg = Math.cos(this.giro), sg = Math.sin(this.giro);
    _x.set(s * ux * cg, s * uy * cg, sg);
    const lx = s * ux * sg, ly = s * uy * sg, lz = -cg; // direção em que a aba se deita
    _y.set(lx * Math.cos(g) + nx * Math.sin(g), ly * Math.cos(g) + ny * Math.sin(g), lz * Math.cos(g));
    _z.crossVectors(_x, _y).normalize();
    const f = FOLGA * Math.cos(g);
    this.matrix.makeBasis(_x, _y, _z).setPosition(ux * this.px + nx * f, uy * this.px + ny * f, this.z0);
    assentar(this.children[0], g);
    this.matrixWorldNeedsUpdate = true;
  }
}

function pagina(w, d, deCabecaPraBaixo, tex, u0, u1) {
  const g = new THREE.BufferGeometry(), y = deCabecaPraBaixo ? -0.0015 : 0.0015, z = d / 2;
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, y, -z, w, y, -z, w, y, z, 0, y, z], 3));
  const n = deCabecaPraBaixo ? -1 : 1;
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, n, 0, 0, n, 0, 0, n, 0, 0, n, 0], 3));
  const uv = deCabecaPraBaixo ? [u1, 1, u0, 1, u0, 0, u1, 0] : [u0, 1, u1, 1, u1, 0, u0, 0];
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(deCabecaPraBaixo ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  m.receiveShadow = true;
  return m;
}

// cenas[i] fica entre a folha i e a folha i+1
export class Livro extends THREE.Group {
  constructor({ capa, contracapa, chaos, cenas, corCapa }) {
    super();
    this.cenas = cenas;
    const N = cenas.length, tc = textura(capa), tf = textura(contracapa), tx = chaos.map((c) => textura(c));
    const cartao = new THREE.MeshStandardMaterial({ color: corCapa, roughness: 1 });
    const miolo = new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 1 });
    this.folhas = [];
    for (let i = 0; i <= N; i++) {
      const dura = i === 0 || i === N, e = dura ? ESP_CAPA : ESP, f = new THREE.Group();
      const w = LARG + (dura ? 0.08 : 0), d = PROF + (dura ? 0.14 : 0);
      const corpo = new THREE.Mesh(new THREE.BoxGeometry(w, e, d).translate(w / 2, e / 2, 0), dura ? cartao : miolo);
      corpo.castShadow = corpo.receiveShadow = true;
      const cima = i === 0 ? pagina(w, d, false, tc, 0, 1) : pagina(LARG, PROF, false, tx[i - 1], 0.5, 1);
      const baixo = i === N ? pagina(w, d, true, tf, 0, 1) : pagina(LARG, PROF, true, tx[i], 0, 0.5);
      cima.position.y = e;
      f.add(corpo, cima, baixo); f.e = e;
      this.add(f); this.folhas.push(f);
    }
    // pilhas em repouso, à direita e à esquerda
    let y = 0; for (let i = N; i >= 0; i--) { this.folhas[i].yD = y; y += this.folhas[i].e; }
    this.altura = y; y = 0;
    for (let i = 0; i <= N; i++) { y += this.folhas[i].e; this.folhas[i].yE = y; }
    this.lombada = new THREE.Mesh(new THREE.BoxGeometry(this.altura, 0.03, PROF + 0.13), cartao);
    this.lombada.castShadow = true;
    this.add(this.lombada);
    cenas.forEach((c) => this.add(c.grupo));
  }

  // p = 0 livro fechado; p = k história k aberta; p = N+1 fechado do outro lado
  folhear(p) {
    const N = this.cenas.length;
    this.folhas.forEach((f, i) => {
      const t = Math.min(1, Math.max(0, p - i));
      f.a = Math.PI * (t * 0.35 + suave(0, 1, t) * 0.65);
      f.rotation.z = f.a; f.position.y = mistura(f.yD, f.yE, f.a / Math.PI);
    });
    this.cenas.forEach((c, i) => {
      const E = this.folhas[i], R = this.folhas[i + 1], beta = (E.a - R.a) / 2;
      c.abertura = beta / (Math.PI / 2);
      c.grupo.visible = beta > 0.03;
      if (!c.grupo.visible) return;
      c.grupo.rotation.z = (E.a + R.a) / 2 - Math.PI / 2;
      const yd = R.position.y + R.e * Math.cos(R.a), ye = E.position.y;
      c.grupo.position.y = mistura(Math.max(yd, ye), (yd + ye) / 2, c.abertura);
      for (const d of c.pecas) d.armar(beta);
      const k = suave(0.8, 1, c.abertura);
      for (const a of c.atores) { a.visible = k > 0.02; a.scale.setScalar(Math.max(k, 0.001)); }
    });
    const a0 = this.folhas[0].a / Math.PI, aN = this.folhas[N].a / Math.PI, g = (1 - a0) - aN;
    this.lombada.rotation.z = (g * Math.PI) / 2;
    this.lombada.position.set(-g * 0.02, mistura(0.0, this.altura / 2, Math.abs(g)), 0);
    this.position.x = mistura(-LARG / 2, 0, a0) + mistura(0, LARG / 2, aN);
  }
}
