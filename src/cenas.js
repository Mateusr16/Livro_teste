// As quatro histórias: o que se arma, o que se mexe e o que responde ao toque.
import * as THREE from 'three';
import { Dobra, Aba, recorte, textura, matPapel, suave } from './livro.js';
import { PAPEL as P } from './gravuras.js';

const TAU = Math.PI * 2;

function base() {
  const grupo = new THREE.Group();
  const c = {
    grupo, pecas: [], atores: [], alvos: [], abertura: 0,
    peca(p) { c.pecas.push(p); grupo.add(p); return p; },
    ator(o = new THREE.Group()) { c.atores.push(o); grupo.add(o); return o; },
  };
  return c;
}

/* ---------- Saci: redemoinho de fita de papel ---------- */
function fita(voltas, fase, r0, r1, alt, larg) {
  const n = 220, pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = fase + s * voltas * TAU, r = r0 + (r1 - r0) * Math.pow(s, 1.35);
    const l = larg * (0.55 + 0.45 * Math.sin(Math.min(1, s * 4) * Math.PI / 2)), y = s * alt;
    pos.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a) * (r + l * 0.45), y + l, Math.sin(a) * (r + l * 0.45));
    uv.push(s * 6, 0, s * 6, 1);
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function cenaSaci(A) {
  const c = base();
  c.peca(new Dobra(A.bambuzal, { z: -0.62, w: 6, h: 2.5, costas: P.amarelo }));
  c.peca(new Dobra(A.morros, { z: -0.2, w: 5, h: 0.94, costas: P.amarelo }));
  c.peca(new Aba(A.cerca, { lado: -1, x: 2.05, z: 1.25, w: 1.8, h: 0.75, giro: 0.16, costas: P.amarelo }));
  c.peca(new Aba(A.garrafa, { lado: 1, x: 2.2, z: 1.2, w: 1.0, h: 1.0, giro: -0.14, costas: P.amarelo }));

  const ator = c.ator(); ator.position.z = 0.72;
  const tv = textura(A.vento, true), roda = new THREE.Group(), altura = 0.86;
  const m1 = matPapel(tv, null, { recorte: false }), m2 = matPapel(tv, null, { recorte: false });
  m2.color.set(P.vermelho);
  for (const [m, f] of [[m1, 0], [m2, Math.PI]]) {
    const r = new THREE.Mesh(fita(2.6, f, 0.06, 0.56, altura, 0.17), m);
    r.castShadow = r.receiveShadow = true; roda.add(r);
  }
  ator.add(roda);
  const boneco = recorte(textura(A.saci), 1.05, 1.5, P.amarelo); ator.add(boneco);
  const fl = new THREE.Shape(); fl.moveTo(-0.12, 0); fl.quadraticCurveTo(0, 0.085, 0.12, 0); fl.quadraticCurveTo(0, -0.085, -0.12, 0);
  const gf = new THREE.ShapeGeometry(fl, 6), cores = [P.verde, P.vermelho, P.branco, P.rosa];
  const folhas = Array.from({ length: 22 }, (_, i) => {
    const m = new THREE.Mesh(gf, new THREE.MeshStandardMaterial({ color: cores[i % 4], roughness: 1, side: THREE.DoubleSide }));
    m.castShadow = true; m.r = 0.6 + (i % 7) * 0.12; m.f = (i / 22) * TAU * 3; m.y0 = 0.15 + ((i * 0.37) % 1) * 1.5; ator.add(m); return m;
  });

  let forca = 0, giro = 0, pirueta = 0;
  c.alvos.push(boneco, roda);
  c.agir = () => { forca = 1; pirueta += 3 * TAU; };
  c.mexer = (t, dt, calma) => {
    forca *= Math.exp(-dt * 0.75);
    giro -= dt * (calma ? 0.6 : 3.2 + forca * 13);
    roda.rotation.y = giro; roda.position.x = Math.sin(t * 1.7) * 0.05;
    const incl = 1 + forca * 0.22; roda.scale.set(incl, 1, incl);
    pirueta *= Math.exp(-dt * 1.7);
    boneco.position.set(Math.sin(t * 1.7 + 0.5) * 0.07, altura + 0.06 + Math.sin(t * 2.3) * 0.045 + forca * 0.22, 0);
    boneco.rotation.set(0, Math.sin(t * 0.9) * 0.38 + pirueta, Math.sin(t * 1.7) * 0.06);
    folhas.forEach((f, i) => {
      const a = f.f + giro * (0.28 + (i % 3) * 0.06), r = f.r * (1 + forca * 0.75);
      f.position.set(Math.cos(a) * r, f.y0 + Math.sin(t * 1.4 + i) * 0.12 + forca * 0.35, Math.sin(a) * r * 0.75);
      f.rotation.set(t * 1.6 + i, -a, t + i * 2);
    });
  };
  return c;
}

/* ---------- Iara: rio de tiras que correm, peixes que saltam ---------- */
export function cenaIara(A) {
  const c = base();
  c.peca(new Dobra(A.igarape, { z: -0.68, w: 6, h: 2.5, costas: P.azul }));
  const iara = c.peca(new Dobra(A.iara, { z: 0.36, w: 2.7, h: 2.11, phi: 78, dir: 1, costas: P.azul }));
  const ondas = [0.62, 0.92, 1.22].map((z, i) => c.peca(new Dobra(A['onda' + i], {
    z, w: 5.9, h: 0.56 - i * 0.05, phi: 81, dir: 1, costas: ['#5fb4cc', '#3f9cbc', '#2b84a8'][i], repete: true,
  })));
  for (const o of ondas) o.tex.wrapT = THREE.ClampToEdgeWrapping;

  const ator = c.ator(), tp = textura(A.peixe);
  const peixes = [[-1.7, 0.8, 1.15, 0], [1.6, 1.1, -1.05, 2.1], [-0.4, 1.12, 1.3, 4.2], [2.2, 0.78, -0.9, 5.4], [-2.4, 1.1, 0.9, 3.1]].map(([x, z, vao, f]) => {
    const g = recorte(tp, 0.62, 0.38, null, {}, new THREE.PlaneGeometry(0.62, 0.38));
    ator.add(g); return Object.assign(g, { x0: x, z0: z, vao, f, alt: 0.95 });
  });
  let festa = 0; const rel = peixes.map((p) => p.f);
  c.alvos.push(iara, ...ondas);
  c.agir = () => { festa = 1; peixes.forEach((p, i) => { rel[i] = 4.6 + i * 0.16; p.alt = 1.3 + (i % 3) * 0.28; }); };
  c.mexer = (t, dt, calma) => {
    festa *= Math.exp(-dt * 0.5);
    const v = (calma ? 0.2 : 1) * (1 + festa * 2.5);
    ondas.forEach((o, i) => { o.tex.offset.x += dt * v * [0.018, -0.026, 0.034][i]; });
    peixes.forEach((p, i) => {
      rel[i] += dt * (calma ? 0.5 : 1);
      const ciclo = 5 + (i % 3) * 0.7, u = ((rel[i] % ciclo) - (ciclo - 1.25)) / 1.25; // só salta no fim do ciclo
      p.visible = u > 0;
      if (u <= 0) { if (festa < 0.05) p.alt = 0.95; return; }
      const s = Math.sign(p.vao);
      p.position.set(p.x0 + p.vao * u, -0.15 + Math.sin(u * Math.PI) * p.alt, p.z0);
      p.rotation.set(0, s > 0 ? Math.PI : 0, -Math.atan2(Math.cos(u * Math.PI) * p.alt * Math.PI, Math.abs(p.vao)));
    });
  };
  return c;
}

/* ---------- Curupira: pegadas ao contrário e olhos na mata ---------- */
export function cenaCurupira(A) {
  const c = base();
  const mata = c.peca(new Dobra(A.mata, { z: -0.68, w: 6, h: 2.5, costas: P.verde }));
  const cur = c.peca(new Dobra(A.curupira, { z: 0.3, w: 1.66, h: 2.08, phi: 74, dir: 1, costas: P.verde }));
  c.peca(new Dobra(A.arco, { z: 0.56, w: 6, h: 2.375, phi: 72, dir: 1, costas: '#5f9e49' }));
  c.peca(new Aba(A.onca, { lado: 1, x: 1.95, z: 1.5, w: 1.42, h: 0.86, giro: -0.1, costas: P.amarelo }));

  const to = textura(A.olhos), esc = 6 / 1920;
  const olhos = [[410, 280, 0], [650, 200, 1.3], [1230, 190, 2.2], [1490, 270, 3.9], [210, 380, 5], [1700, 370, 0.7], [830, 250, 2.9], [1050, 235, 4.4]].map(([x, y, f]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.19), new THREE.MeshBasicMaterial({ map: to, transparent: true, alphaTest: 0.4 }));
    m.position.set((x - 960) * esc, (800 - y) * esc, 0.012); m.f = f;
    mata.lados[x < 960 ? 0 : 1].add(m); return m;
  });

  const ator = c.ator(), tp = textura(A.pegada), pegadas = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.395).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tp, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
    const u = i / 9, x = 0.45 - u * 2.75, z = 0.98 + Math.sin(u * 3.4) * 0.42 - u * 0.1, dir = Math.atan2(-2.75, 0.42 * 3.4 * Math.cos(u * 3.4));
    const l = (i % 2 ? 1 : -1) * 0.13;
    m.position.set(x + Math.cos(dir) * l, 0.035, z - Math.sin(dir) * l);
    m.rotation.y = dir; // dedos para trás: o rastro engana
    m.receiveShadow = true; ator.add(m); pegadas.push(m);
  }
  let rel = 0, susto = 0;
  c.alvos.push(cur);
  c.agir = () => { rel = 0; susto = 1; };
  c.mexer = (t, dt, calma) => {
    rel += dt; susto *= Math.exp(-dt * 0.6);
    const ciclo = rel % 11;
    pegadas.forEach((m, i) => { m.material.opacity = calma ? 1 : suave(i * 0.32, i * 0.32 + 0.12, ciclo) * (1 - suave(8.6 + i * 0.1, 9.2 + i * 0.1, ciclo)); });
    olhos.forEach((o) => {
      const s = (t * 0.8 + o.f * 2) % 7, pisca = s < 4.6 || susto > 0.15 ? 1 : 0;
      const rapido = (t + o.f * 3) % 2.6 < 0.12 ? 0.06 : 1;
      const k = THREE.MathUtils.damp(o.scale.y, pisca * rapido * (1 + susto * 0.5), 16, dt);
      o.scale.set(1 + susto * 0.3, Math.max(0.001, k), 1); o.visible = k > 0.05;
    });
  };
  return c;
}

/* ---------- Boitatá: serpente de lanterna costurando a página ---------- */
export function cenaBoitata(A) {
  const c = base();
  c.peca(new Dobra(A.ceu, { z: -0.68, w: 6, h: 2.5, costas: P.noite }));
  c.peca(new Dobra(A.vila, { z: -0.22, w: 5.5, h: 1.25, costas: P.noite }));
  c.peca(new Aba(A.cacto1, { lado: -1, x: 2.55, z: 0.75, w: 1.14, h: 1.45, giro: 0.2, costas: P.noite }));
  c.peca(new Aba(A.cacto2, { lado: 1, x: 2.6, z: 1.15, w: 0.94, h: 1.2, giro: -0.2, costas: P.noite }));

  const ator = c.ator();
  // caminho fechado que sobe no ar e mergulha sob o papel
  const M = 600, pts = [];
  const curva = (s) => new THREE.Vector3(1.95 * Math.sin(s), 0.46 + 0.62 * Math.sin(3 * s + 0.9), 0.72 + 0.52 * Math.sin(2 * s));
  let comp = 0; const acum = [0];
  for (let i = 0; i <= M; i++) { pts.push(curva((i / M) * TAU)); if (i) { comp += pts[i].distanceTo(pts[i - 1]); acum.push(comp); } }
  const em = (d, v) => {
    d = ((d % comp) + comp) % comp; let a = 0, b = M;
    while (b - a > 1) { const m = (a + b) >> 1; if (acum[m] <= d) a = m; else b = m; }
    return v.lerpVectors(pts[a], pts[b], (d - acum[a]) / (acum[b] - acum[a] || 1));
  };

  const n = 62, passo = 0.105;
  const mat = matPapel(textura(A.escamas, true), null, { recorte: false, brilho: 0.55 });
  const gomo = new THREE.CylinderGeometry(0.2, 0.152, 0.15, 14, 1, true).rotateX(Math.PI / 2);
  const corpo = new THREE.InstancedMesh(gomo, mat, n);
  corpo.castShadow = corpo.receiveShadow = true; corpo.frustumCulled = false;
  ator.add(corpo);

  const cabeca = new THREE.Group(), tc = textura(A.cabeca), gc = new THREE.PlaneGeometry(1.02, 0.737).translate(-0.36, 0.1, 0);
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(gc, matPapel(tc, null, { brilho: 0.6 }));
    m.rotation.y = s * 0.26; m.position.z = s * 0.02; m.castShadow = true; cabeca.add(m);
  }
  const luz = new THREE.PointLight('#ffae42', 9, 6, 1.6); luz.position.set(0.1, 0.5, 0.3); cabeca.add(luz);
  ator.add(cabeca);

  const tf = textura(A.chama), gf = new THREE.PlaneGeometry(0.2, 0.325).translate(0, 0.15, 0);
  const chamas = Array.from({ length: 15 }, (_, i) => { const m = new THREE.Mesh(gf, matPapel(tf, null, { brilho: 0.8 })); m.i = 3 + i * 4; ator.add(m); return m; });

  const a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Vector3(), m4 = new THREE.Matrix4(), fr = new THREE.Vector3(0, 0, 1);
  const cima = new THREE.Vector3(0, 1, 0), z = new THREE.Vector3(), yv = new THREE.Vector3();
  let dist = 1.2, fogo = 0;
  c.alvos.push(corpo, cabeca); c.luz = luz;
  c.agir = () => { fogo = 1; };
  c.mexer = (t, dt, calma) => {
    fogo *= Math.exp(-dt * 0.55);
    dist += dt * (calma ? 0.12 : 0.62 + fogo * 1.5);
    for (let i = 0; i < n; i++) {
      const d = dist - 0.34 - i * passo; em(d, a); em(d + 0.05, b); b.sub(a).normalize();
      q.setFromUnitVectors(fr, b);
      const u = i / n, g = (0.72 + 0.5 * Math.sin(Math.min(1, u * 2.4 + 0.25) * Math.PI * 0.62)) * (1 - Math.pow(u, 2.6) * 0.86);
      const pulso = 1 + Math.sin(t * 5 - i * 0.5) * (0.03 + fogo * 0.1);
      m4.compose(a, q, e.set(g * pulso, g * pulso, 1)); corpo.setMatrixAt(i, m4);
    }
    corpo.instanceMatrix.needsUpdate = true; corpo.boundingSphere = null;
    em(dist, a); em(dist + 0.12, b); b.sub(a).normalize(); b.y *= 0.6; b.normalize();
    z.crossVectors(b, cima).normalize(); yv.crossVectors(z, b);
    cabeca.position.copy(a); cabeca.quaternion.setFromRotationMatrix(m4.makeBasis(b, yv, z));
    mat.emissiveIntensity = 0.5 + Math.sin(t * 7) * 0.05 + fogo * 0.55;
    luz.intensity = (9 + Math.sin(t * 11) * 1.2 + Math.sin(t * 17) * 0.8 + fogo * 16) * c.abertura * (a.y > -0.3 ? 1 : 0.4);
    chamas.forEach((f, k) => {
      em(dist - 0.34 - f.i * passo, f.position); f.position.y += 0.12;
      const h = (0.75 + 0.3 * Math.sin(t * 9 + k * 2.1) + fogo * 0.95) * (1 - k / 22);
      f.scale.set(0.9 + 0.12 * Math.sin(t * 13 + k), h, 1); f.rotation.z = Math.sin(t * 6 + k * 1.7) * 0.22;
    });
  };
  return c;
}
