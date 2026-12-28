// O rosto do Djow, um só para a carinha, a conversa, as configurações e a página do projeto.
//
// Nada aqui é animação gravada: cada parte é uma mola que persegue o seu alvo. Por isso uma
// expressão se transforma na outra e nunca dá salto, mesmo interrompida no meio.
const CALMO = matchMedia('(prefers-reduced-motion: reduce)');

// Cada olho é um traço de três pontos: [x1,y1, meio x,y, x2,y2, espessura, abertura].
const emPe = (alto = 1, largo = 9) => [0, -(24 * alto - 9) / 2, 0, 0, 0, (24 * alto - 9) / 2, largo, 1];
// O olho direito é o espelho do esquerdo: ao mudar de forma, passam por / \ e não por \ /, que é cara de bravo.
const par = (o) => [[-o[0], o[1], -o[2], o[3], -o[4], o[5], o[6], o[7]], o];
const EXPRESSOES = {
  normal: [emPe(), emPe()],
  atento: [emPe(1.12), emPe(1.12)],
  susto: [emPe(1.32, 9.6), emPe(1.32, 9.6)],
  pensa: [emPe(0.72), emPe(0.72)],
  espera: [emPe(0.55), emPe(0.55)],
  feliz: par([-6, 1.2, 0, -2.6, 6, 1.2, 6, 1]),
  dorme: par([-5.5, 1, 0, 1, 5.5, 1, 4, 1]),
  pisca1: [emPe(), par([-6, 1, 0, 0.2, 6, 1, 5, 1])[1]],
  tonto: [emPe(0.62, 9.5), emPe(0.86, 9.5)],
};
const CENTROS = [[37.5, 48], [58.5, 48]];
// Rigidez e freio. Freio baixo passa do ponto e volta; é o que dá peso.
const MOLA = { olho: [420, 30], abre: [900, 48], corpo: [230, 13], gira: [150, 9.5], tamanho: [210, 22], olhar: [190, 21] };

class Rosto {
  constructor(svg) {
    this.svg = svg;
    svg.setAttribute('viewBox', '0 0 96 96');
    svg.setAttribute('aria-hidden', 'true');
    svg.insertAdjacentHTML('afterbegin', '<g><circle class="r-corpo" cx="48" cy="48" r="37"/><path class="r-olho"/><path class="r-olho"/></g>');
    this.grupo = svg.firstElementChild;
    this.olhos = [...svg.querySelectorAll('.r-olho')];
    this.molas = {};
    const nova = (nome, valor, tipo) => { this.molas[nome] = { x: valor, v: 0, alvo: valor, k: MOLA[tipo][0], d: MOLA[tipo][1] }; };
    EXPRESSOES.normal.forEach((o, i) => o.forEach((v, j) => nova(`o${i}${j}`, v, j === 7 ? 'abre' : 'olho')));
    for (const [n, v, t] of [['x', 0, 'olhar'], ['y', 0, 'olhar'], ['pulo', 0, 'corpo'], ['alto', 1, 'corpo'], ['largo', 1, 'corpo'], ['tamanho', 1, 'tamanho'], ['gira', 0, 'gira']]) nova(n, v, t);
    this.base = 'normal';
    this.agora = null; // expressão passageira
    this.vez = 0;
    this.voz = 0;
    this.pintar(0);
  }

  ir(nome, alvo) {
    const m = this.molas[nome];
    if (m.alvo === alvo) return;
    m.alvo = alvo;
    if (CALMO.matches) { m.x = alvo; m.v = 0; }
    this.acordar();
  }
  // Empurrão: muda a velocidade, e a mola cuida do resto.
  tranco(nome, v) {
    if (CALMO.matches) return;
    this.molas[nome].v += v;
    this.acordar();
  }
  vestir(nome) {
    EXPRESSOES[nome].forEach((o, i) => o.forEach((v, j) => this.ir(`o${i}${j}`, v)));
  }
  // Como ele fica quando nada especial acontece.
  ficar(nome) {
    this.base = nome;
    if (!this.agora) this.vestir(nome);
  }
  // Sequência de momentos: [ms, ação]. Uma nova interrompe a anterior sem salto.
  async atuar(expressao, passos) {
    const vez = ++this.vez;
    this.agora = expressao;
    this.gesto = null;
    if (EXPRESSOES[expressao]) this.vestir(expressao);
    for (const [ms, acao] of passos) {
      acao?.();
      await new Promise((r) => setTimeout(r, ms));
      if (vez !== this.vez) return;
    }
    this.agora = this.gesto = null;
    this.ir('alto', 1);
    this.ir('largo', 1);
    this.ir('gira', 0);
    this.vestir(this.base);
  }
  parar() {
    this.vez += 1;
    this.agora = this.gesto = null;
    for (const n of ['alto', 'largo', 'tamanho']) this.ir(n, 1);
    this.ir('gira', 0);
    this.vestir(this.base);
  }

  // (x, y): distância do centro do rosto até o ponto.
  olhar(x, y, alcance = 220) {
    const d = Math.hypot(x, y) || 1;
    const f = Math.min(1, d / alcance);
    this.ir('x', (x / d) * f * 12);
    this.ir('y', (y / d) * f * 9);
  }
  abrir(quanto) { this.ir('o07', quanto); this.ir('o17', quanto); }
  piscar() {
    if (this.agora || this.base === 'dorme') return;
    this.abrir(0.06);
    setTimeout(() => this.abrir(1), 95);
  }
  falar(volume) {
    this.voz = volume;
    this.ir('alto', 1 + volume * 0.045);
    this.ir('largo', 1 - volume * 0.025);
    if (!this.agora) for (const i of [0, 1]) this.ir(`o${i}7`, 1 + volume * 0.3);
  }

  entrar() {
    this.molas.tamanho.x = 0.05;
    this.abrir(0.06);
    return this.atuar('normal', [
      [430, () => { this.abrir(0.06); this.ir('tamanho', 1.0001); this.tranco('pulo', -60); }],
      [230, () => this.abrir(1)],
      [300, () => { this.ir('x', -9); this.ir('gira', -3); }],
      [330, () => { this.ir('x', 9); this.ir('gira', 3); }],
      [120, () => { this.ir('x', 0); this.ir('gira', 0); this.ir('tamanho', 1); }],
    ]);
  }
  // Abaixa para pegar impulso, salta sorrindo e assenta.
  comemorar() {
    return this.atuar('feliz', [
      [110, () => { this.ir('alto', 0.86); this.ir('largo', 1.08); }],
      [330, () => { this.ir('alto', 1); this.ir('largo', 1); this.tranco('pulo', -175); this.tranco('gira', -110); }],
      [560, () => { this.tranco('pulo', -95); this.tranco('gira', 130); }],
      [120],
    ]);
  }
  aprender() {
    return this.atuar('pisca1', [[420, () => { this.ir('gira', 7); this.tranco('pulo', -45); }], [60, () => this.ir('gira', 0)]]);
  }
  assustar() {
    return this.atuar('susto', [[90, () => { this.ir('alto', 1.07); this.ir('largo', 0.95); this.tranco('gira', 120); }], [700, () => { this.ir('alto', 1); this.ir('largo', 1); }]]);
  }
  // Os olhos rodam desencontrados e o corpo balança cada vez menos, até ele sacudir a cabeça.
  ficarTonto() {
    const inicio = performance.now();
    this.atuar('tonto', [
      [2300, () => {
        this.gesto = () => {
          const t = (performance.now() - inicio) / 1000;
          const f = Math.max(0, 1 - t / 2.6);
          return { gira: Math.sin(t * 6.2) * 13 * f, lado: Math.cos(t * 6.2) * 2.5 * f, olhos: [t * 7.5, -t * 6 + 2].map((a) => [Math.cos(a) * 5 * f, Math.sin(a) * 6 * f]) };
        };
        this.acordar();
      }],
      [230, () => { this.gesto = null; this.abrir(0.06); this.tranco('gira', 260); }],
      [150, () => { this.tranco('gira', -330); }],
      [160, () => this.abrir(1)],
    ]);
  }
  dormir() {
    this.ficar('dorme');
    this.ir('alto', 0.97);
    this.sonhando = true;
    this.acordar();
  }
  despertar(espreguicar = true) {
    if (!this.sonhando) return;
    this.sonhando = false;
    this.base = 'normal';
    if (!espreguicar) return this.parar();
    this.atuar('dorme', [
      [380, () => { this.ir('alto', 1.09); this.ir('largo', 0.93); }],
      [170, () => { this.ir('alto', 0.95); this.ir('largo', 1.04); this.vestir('normal'); }],
      [100, () => { this.ir('alto', 1); this.ir('largo', 1); this.abrir(0.06); }],
      [120, () => this.abrir(1)],
    ]);
  }
  pegar(sim) {
    this.ir('tamanho', sim ? 1.035 : 1);
    if (!sim) { this.ir('gira', 0); this.tranco('alto', -1.6); }
  }
  // Velocidade do arrasto, em px por segundo. O corpo fica para trás e os olhos também.
  embalar(v) { this.ir('gira', Math.max(-15, Math.min(15, -v / 90))); }

  acordar() {
    if (this.quadro) return;
    let antes = performance.now();
    const passo = (agora) => {
      const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000));
      antes = agora;
      const mexendo = this.andar(dt);
      this.pintar(agora / 1000);
      // Parado, não gasta nada.
      this.quadro = mexendo || this.gesto || this.sonhando ? requestAnimationFrame(passo) : 0;
    };
    this.quadro = requestAnimationFrame(passo);
  }
  andar(dt) {
    let mexendo = false;
    const n = Math.max(1, Math.ceil(dt * 240));
    for (const m of Object.values(this.molas)) {
      if (m.x === m.alvo && !m.v) continue;
      for (let i = 0; i < n; i++) {
        m.v += ((m.alvo - m.x) * m.k - m.v * m.d) * (dt / n);
        m.x += m.v * (dt / n);
      }
      if (Math.abs(m.alvo - m.x) < 0.002 && Math.abs(m.v) < 0.02) { m.x = m.alvo; m.v = 0; } else mexendo = true;
    }
    return mexendo;
  }
  pintar(t) {
    const m = (n) => this.molas[n].x;
    const g = this.gesto?.() ?? { gira: 0, lado: 0, olhos: [[0, 0], [0, 0]] };
    // Abaixo do chão não afunda: amassa.
    const amassa = Math.max(0, m('pulo')) * 0.012;
    const respira = this.sonhando ? Math.sin(t * 1.7) * 0.012 : 0;
    const alto = (m('alto') - amassa + respira) * m('tamanho');
    // Nem sai da janela por cima.
    const y = Math.max(Math.min(0, 74 * alto - 84), Math.min(0, m('pulo')));
    const largo = (m('largo') + amassa * 0.7 - respira * 0.6) * m('tamanho');
    const r = (v) => v.toFixed(2);
    this.grupo.setAttribute('transform', `translate(${r(48 + g.lado)} ${r(85 + y)}) rotate(${r(m('gira') + g.gira)}) scale(${r(Math.max(0.02, largo))} ${r(Math.max(0.02, alto))}) translate(-48 -85)`);
    this.olhos.forEach((o, i) => {
      const p = [0, 1, 2, 3, 4, 5, 6].map((j) => m(`o${i}${j}`));
      const abre = Math.max(0.05, m(`o${i}7`));
      const [cx, cy] = [CENTROS[i][0] + m('x') + g.olhos[i][0], CENTROS[i][1] + m('y') + g.olhos[i][1]];
      o.setAttribute('d', `M${r(p[0])} ${r(p[1])}Q${r(p[2] * 2 - (p[0] + p[4]) / 2)} ${r(p[3] * 2 - (p[1] + p[5]) / 2)} ${r(p[4])} ${r(p[5] + 0.01)}`);
      o.setAttribute('stroke-width', r(p[6]));
      o.setAttribute('transform', `translate(${r(cx)} ${r(cy)}) scale(1 ${r(abre)})`);
    });
  }
}
// Desenha em todo <svg data-rosto> da página.
const rostos = new Map([...document.querySelectorAll('svg[data-rosto]')].map((s) => [s, new Rosto(s)]));
// Pisca de tempos em tempos e, sem nada para seguir, dá uma olhada em volta.
function darVida(rosto) {
  (function piscar() {
    setTimeout(() => {
      rosto.piscar();
      if (Math.random() < 0.18) setTimeout(() => rosto.piscar(), 230);
      piscar();
    }, 2400 + Math.random() * 4200);
  })();
}
