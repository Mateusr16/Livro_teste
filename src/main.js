import * as THREE from 'three';
import * as G from './gravuras.js';
import { Livro, textura, mistura, LARG } from './livro.js';
import { cenaSaci, cenaIara, cenaCurupira, cenaBoitata } from './cenas.js';
import * as som from './som.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINAL = 5; // 0 capa · 1–4 histórias · 5 contracapa
const NOMES = ['capa', 'saci', 'iara', 'curupira', 'boitata', 'fim'];

// cada parada tem sua parede, sua mesa e sua luz
const CLIMA = [
  { parede: '#1c62ad', mesa: '#2470bd', sol: 2.9, ceu: 2.0, cor: '#fff1d8', texto: '#ffe9ee', papel: '#f29bb0' },
  { parede: '#0f7263', mesa: '#138270', sol: 3.0, ceu: 1.9, cor: '#fff0cf', texto: '#ffe9a6', papel: '#f6c52f' },
  { parede: '#e9693f', mesa: '#f07a4b', sol: 2.9, ceu: 2.0, cor: '#ffe2c0', texto: '#2a120a', papel: '#8ccfe0' },
  { parede: '#a82760', mesa: '#bb326f', sol: 2.8, ceu: 1.9, cor: '#fff3d6', texto: '#eaf6c8', papel: '#a9cf6a' },
  { parede: '#12142f', mesa: '#2a2f66', sol: 0.85, ceu: 1.0, cor: '#9fb2ff', texto: '#ffd9a0', papel: '#ff9a1f' },
  { parede: '#1c62ad', mesa: '#2470bd', sol: 2.9, ceu: 2.0, cor: '#fff1d8', texto: '#ffe9ee', papel: '#f29bb0' },
].map((c) => ({ ...c, _p: new THREE.Color(c.parede), _m: new THREE.Color(c.mesa), _c: new THREE.Color(c.cor) }));
// elevação da câmera, altura mirada, largura que precisa caber na tela
const CAMERA = [0, 1, 2, 3, 4, 5].map((i) => (i % 5 ? { el: 21, y: 1.08, larg: 6.7, alt: 5.4 } : { el: 60, y: 0.1, larg: 4.0, alt: 4.9 }));

async function pranchas() {
  const lista = {
    capa: G.capa, contracapa: G.contracapa,
    bambuzal: G.bambuzal, morros: G.morros, saci: G.saci, vento: G.faixaVento, cerca: G.cerca, garrafa: G.garrafa,
    igarape: G.igarape, iara: G.iara, onda0: () => G.onda(0), onda1: () => G.onda(1), onda2: () => G.onda(2), peixe: G.peixe,
    mata: G.mataFunda, arco: G.arco, curupira: G.curupira, onca: G.onca, pegada: G.pegada, olhos: G.olhos,
    ceu: G.ceuNoturno, vila: G.vila, cacto1: () => G.cactos(61), cacto2: () => G.cactos(62), escamas: G.escamas, cabeca: G.cabecaCobra, chama: G.chama,
    chita: G.chita,
    ...Object.fromEntries(NOMES.slice(1, 5).flatMap((n) => [['chao_' + n, () => G.chao(n)], ['mini_' + n, () => G.folheto(n)]])),
  };
  const A = {}, nomes = Object.keys(lista);
  for (let i = 0; i < nomes.length; i++) {
    A[nomes[i]] = lista[nomes[i]]();
    $('#carga-barra').style.transform = `scaleX(${(i + 1) / nomes.length})`;
    await new Promise((r) => setTimeout(r));
  }
  return A;
}

async function comecar() {
  await Promise.all(['900 80px "Londrina Solid"', '400 80px "Londrina Solid"'].map((f) => document.fonts.load(f).catch(() => {})));
  const renderer = new THREE.WebGLRenderer({ canvas: $('#palco'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const A = await pranchas();
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.5, 90);
  cena.background = new THREE.Color(); cena.fog = new THREE.Fog('#000', 12, 26);

  const ceu = new THREE.HemisphereLight('#ffffff', '#c9b79a', 2), sol = new THREE.DirectionalLight('#fff', 2.8);
  sol.position.set(-4.2, 8, 5.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -5, near: 1, far: 20 });
  sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02; sol.shadow.radius = 5;
  cena.add(ceu, sol);

  const tch = textura(A.chita, true); tch.repeat.set(14, 14);
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tch, roughness: 1 }));
  mesa.position.y = -0.02; mesa.receiveShadow = true; cena.add(mesa);

  const cenas = [cenaSaci(A), cenaIara(A), cenaCurupira(A), cenaBoitata(A)];
  const livro = new Livro({ capa: A.capa, contracapa: A.contracapa, chaos: NOMES.slice(1, 5).map((n) => A['chao_' + n]), cenas, corCapa: '#c9566f' });
  cena.add(livro);

  /* varal de folhetos: o índice do livro */
  const varal = new THREE.Group(); varal.position.set(0, 0, -4); cena.add(varal);
  const yFio = (x) => 3.22 + x * x * 0.012;
  const fio = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = -12 + i * 2; return new THREE.Vector3(x, yFio(x), 0); }));
  varal.add(new THREE.Mesh(new THREE.TubeGeometry(fio, 60, 0.014, 6), new THREE.MeshStandardMaterial({ color: '#eadfc8', roughness: 1 })));
  const madeira = new THREE.MeshStandardMaterial({ color: '#d9a866', roughness: 1 });
  const folhetos = NOMES.slice(1, 5).map((nome, i) => {
    const g = new THREE.Group(), x = -3.15 + i * 2.1; g.position.set(x, yFio(x), 0);
    const papel = new THREE.MeshStandardMaterial({ map: textura(A['mini_' + nome]), roughness: 1, side: THREE.DoubleSide });
    for (const [s, z] of [[-0.04, -0.03], [0.02, 0.03]]) { // folheto aberto a cavalo no fio
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.974).translate(0, -0.46, 0), papel); m.position.z = z; m.rotation.x = s; m.castShadow = true; g.add(m);
    }
    const pr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.1), madeira); pr.position.y = 0.0; g.add(pr);
    varal.add(g);
    return Object.assign(g, { i: i + 1, a: 0, v: 0, x0: x, k: 1 });
  });

  /* estado da leitura */
  const deHash = () => Math.max(0, NOMES.indexOf(location.hash.slice(1)));
  let parada = deHash(), alvo = parada, p = parada, vel = 0, ativo = -1, W = 1, H = 1;
  const olhar = { x: 0, y: 0, ax: 0, ay: 0 };

  function ir(n) {
    n = Math.min(FINAL, Math.max(0, n));
    if (n !== parada) som.papel();
    parada = n; alvo = n;
    history.replaceState(null, '', n ? '#' + NOMES[n] : location.pathname + location.search);
    mostrar(n);
  }
  function mostrar(n) {
    if (n === ativo) return; ativo = n;
    $$('.historia').forEach((s, i) => { s.classList.toggle('ativa', i === n); s.inert = i !== n; });
    const c = CLIMA[n], r = document.documentElement.style;
    r.setProperty('--texto', c.texto); r.setProperty('--papel', c.papel); r.setProperty('--parede', c.parede);
    $('#voltar').disabled = n === 0; $('#virar').disabled = n === FINAL;
  }
  function agir() { const c = cenas[parada - 1]; if (c) { c.agir(); som.sopro(); } }

  $('#voltar').onclick = () => ir(parada - 1);
  $('#virar').onclick = () => ir(parada + 1);
  $$('[data-ir]').forEach((b) => { b.onclick = () => ir(+b.dataset.ir); });
  $$('[data-agir]').forEach((b) => { b.onclick = agir; });
  $('#som').onclick = () => { const l = som.alternar(); $('#som').setAttribute('aria-pressed', l); $('#som span').textContent = l ? 'Calar a viola' : 'Tocar a viola'; };
  addEventListener('hashchange', () => ir(deHash()));
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) ir(parada + 1);
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) ir(parada - 1);
    else if (e.key === 'Home') ir(0); else if (e.key === 'End') ir(FINAL);
    else return;
    e.preventDefault();
  });

  // roda do mouse: levanta a página aos poucos; passou do ponto, ela vira
  let trava = false, ocioso, virou = 0;
  addEventListener('wheel', (e) => {
    e.preventDefault(); clearTimeout(ocioso);
    ocioso = setTimeout(() => { trava = false; const d = alvo - parada; if (Math.abs(d) > 0.001) virou = performance.now(), ir(Math.abs(d) > 0.1 ? parada + Math.sign(d) : parada); }, 170);
    if (trava || performance.now() - virou < 750) return; // uma rolada, uma folha
    const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
    alvo = Math.min(FINAL, Math.max(0, Math.min(parada + 1, Math.max(parada - 1, alvo + px / 750))));
    if (Math.abs(alvo - parada) > 0.55) { trava = true; virou = performance.now(); ir(parada + Math.sign(alvo - parada)); }
  }, { passive: false });

  // arrastar segura a página na mão
  const palco = $('#palco'), raio = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let pega = null;
  function mirar(e) {
    mouse.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2); raio.setFromCamera(mouse, camera);
    const f = raio.intersectObjects(folhetos.filter((x) => x.k > 0.5), true)[0];
    if (f) { let o = f.object; while (!o.i) o = o.parent; return { folheto: o }; }
    const c = cenas[parada - 1];
    if (c && raio.intersectObjects(c.alvos, true)[0]) return { agir: true };
    return null;
  }
  palco.addEventListener('pointerdown', (e) => { pega = { x: e.clientX, base: parada, andou: false }; palco.setPointerCapture(e.pointerId); });
  palco.addEventListener('pointermove', (e) => {
    olhar.x = (e.clientX / W) * 2 - 1; olhar.y = (e.clientY / H) * 2 - 1;
    if (pega) {
      const dx = e.clientX - pega.x; if (Math.abs(dx) > 8) pega.andou = true;
      if (pega.andou) { alvo = Math.min(FINAL, Math.max(0, pega.base + Math.max(-1, Math.min(1, -dx / Math.min(W * 0.5, 620))))); palco.style.cursor = 'grabbing'; }
    } else {
      const m = mirar(e); folhetos.forEach((f) => { f.sobre = m?.folheto === f; });
      palco.style.cursor = m ? 'pointer' : 'grab';
    }
  });
  const solta = (e) => {
    if (!pega) return; const foi = pega; pega = null; palco.style.cursor = 'grab';
    if (foi.andou) { const d = alvo - foi.base; return ir(Math.abs(d) > 0.14 ? foi.base + Math.sign(d) : foi.base); }
    if (e.type === 'pointercancel') return;
    const m = mirar(e);
    if (m?.folheto) ir(m.folheto.i); else if (m?.agir) agir(); else if (parada === 0) ir(1);
  };
  palco.addEventListener('pointerup', solta); palco.addEventListener('pointercancel', solta);

  function medir() {
    W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H;
  }
  addEventListener('resize', medir); medir();

  const relogio = new THREE.Clock(), dif = new THREE.Vector3();
  function quadro() {
    const dt = Math.min(relogio.getDelta(), 0.05), t = relogio.elapsedTime;
    // mola com amortecimento crítico
    const w = calma ? 14 : pega ? 13 : 4.6;
    for (let i = 0; i < 2; i++) { const h = dt / 2; vel += ((alvo - p) * w * w - 2 * w * vel) * h; p += vel * h; }
    p = Math.min(FINAL, Math.max(0, p));
    livro.folhear(p);

    const i = Math.min(FINAL - 1, Math.floor(p)), u = p - i, a = CLIMA[i], b = CLIMA[i + 1], s = u * u * (3 - 2 * u);
    cena.background.lerpColors(a._p, b._p, s); cena.fog.color.copy(cena.background);
    mesa.material.color.lerpColors(a._m, b._m, s); sol.color.lerpColors(a._c, b._c, s);
    sol.intensity = mistura(a.sol, b.sol, s); ceu.intensity = mistura(a.ceu, b.ceu, s);

    for (const c of cenas) if (c.abertura > 0.75) c.mexer(t, dt, calma);

    // câmera
    const ca = CAMERA[i], cb = CAMERA[i + 1], larga = W / H > 1.05;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const larg = mistura(ca.larg, cb.larg, s), alt = mistura(ca.alt, cb.alt, s);
    const dist = Math.max(alt / (2 * tan), (larg / (larga ? 0.63 : 0.94)) / (2 * tan * camera.aspect)) + 0.6;
    olhar.ax = THREE.MathUtils.damp(olhar.ax, olhar.x, 3, dt); olhar.ay = THREE.MathUtils.damp(olhar.ay, olhar.y, 3, dt);
    const k = calma ? 0.25 : 1;
    const el = ((mistura(ca.el, cb.el, s) + olhar.ay * 5 * k) * Math.PI) / 180, az = olhar.ax * 0.26 * k;
    const ty = mistura(ca.y, cb.y, s);
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(0, ty, 0);
    cena.fog.near = dist + 1.5; cena.fog.far = dist + 13;
    camera.setViewOffset(W, H, larga ? -W * 0.152 : 0, larga ? 0 : H * 0.17, W, H);

    // folhetos no varal balançam com o vento da página
    for (const f of folhetos) {
      f.v += (-f.a * 26 - f.v * 1.5 + vel * 2.4 * (1 + f.i * 0.1) + Math.sin(t * 1.3 + f.i * 1.9) * 0.35 * k) * dt; f.a += f.v * dt;
      f.k = THREE.MathUtils.damp(f.k, parada === f.i ? 0 : 1, 7, dt); // o folheto em leitura saiu do varal
      f.visible = f.k > 0.02;
      f.rotation.set(f.sobre ? -0.14 : f.a * 0.4, 0, f.a * 0.35);
      f.scale.setScalar(f.k * (f.sobre ? 1.1 : 1));
    }
    renderer.render(cena, camera); if (!document.hidden) poupar(dt);
  }
  // se a máquina engasgar, desce a resolução em vez de perder fluidez
  let soma = 0, conta = 0, escala = renderer.getPixelRatio();
  function poupar(dt) {
    soma += dt; if (++conta < 90) return;
    if (soma / conta > 0.026 && escala > 0.75) { escala = Math.max(0.75, escala * 0.8); renderer.setPixelRatio(escala); medir(); }
    soma = conta = 0;
  }
  mostrar(parada); livro.folhear(p);
  await renderer.compileAsync(cena, camera).catch(() => {});
  renderer.setAnimationLoop(quadro);
  document.body.classList.add('pronto');
}

comecar().catch((e) => {
  console.error(e);
  $('#carga p').textContent = 'Este navegador não conseguiu abrir o 3D (WebGL). Tente o Chrome, o Edge ou o Firefox atualizados.';
});
