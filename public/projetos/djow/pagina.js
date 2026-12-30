const $ = (id) => document.getElementById(id);
vestir('windows');
// O site/publicar.sh deixa o instalador ao lado da página.
const INSTALADOR = 'https://devdag.com.br/projetos/djow/djow-instalador.exe';
document.querySelectorAll('[data-baixar]').forEach((a) => { a.href = INSTALADOR; });

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const djow = $('djow');
const retrato = $('retrato');
const heroi = rostos.get(djow.querySelector('svg'));
const modelo = rostos.get(retrato.querySelector('svg'));
heroi.entrar();

// --- Olhar e piscar ---
addEventListener('pointermove', (e) => {
  for (const quem of [djow, retrato]) {
    const r = quem.getBoundingClientRect();
    if (quem === djow && pega) continue;
    rostos.get(quem.querySelector('svg')).olhar(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2, 320);
  }
});
darVida(heroi);
darVida(modelo);

// --- Arrastar, inclinar e ficar tonto ---
let pega = null;
let lugar = [0, 0];
const mover = () => { djow.style.translate = `${lugar[0]}px ${lugar[1]}px`; };
djow.addEventListener('pointerdown', (e) => {
  djow.setPointerCapture(e.pointerId);
  heroi.pegar(true);
  pega = { x: e.clientX - lugar[0], y: e.clientY - lugar[1], antes: e.clientX, quando: e.timeStamp, virada: e.clientX, sentido: 0, viradas: [], v: 0 };
});
djow.addEventListener('pointermove', (e) => {
  if (!pega) return;
  lugar = [e.clientX - pega.x, e.clientY - pega.y];
  mover();
  const dt = Math.max(1, e.timeStamp - pega.quando);
  pega.v += ((e.clientX - pega.antes) / dt - pega.v) * 0.3;
  pega.antes = e.clientX;
  pega.quando = e.timeStamp;
  heroi.embalar(pega.v * 1000);
  const d = e.clientX - pega.virada;
  if (d * pega.sentido > 0) pega.virada = e.clientX;
  else if (Math.abs(d) > 40) {
    if (pega.sentido) pega.viradas.push(e.timeStamp);
    pega.sentido = Math.sign(d);
    pega.virada = e.clientX;
  }
  pega.viradas = pega.viradas.filter((t) => e.timeStamp - t < 1400);
  if (pega.viradas.length >= 6) {
    pega.viradas = [];
    heroi.ficarTonto();
  }
});
for (const fim of ['pointerup', 'pointercancel']) {
  djow.addEventListener(fim, () => { if (pega) heroi.pegar(false); pega = null; });
}

// --- Demonstração ---
const FALA = 'O botão de salvar não responde na tela de clientes. Descobre a causa antes de mudar o código.';
let vez = 0;
async function demonstrar() {
  const minha = ++vez;
  const parou = () => minha !== vez;
  const balao = $('balao');
  $('colado').textContent = $('falado').textContent = '';
  balao.dataset.passo = 'oculto';
  djow.classList.remove('ouvindo');
  heroi.ficar('normal');
  heroi.falar(0);
  if (calmo) {
    balao.dataset.passo = 'pronto';
    $('estado_demo').textContent = 'Conversa';
    $('falado').textContent = $('colado').textContent = FALA;
    return;
  }
  await espera(1300);
  if (parou()) return;
  balao.dataset.passo = 'ouvindo';
  $('estado_demo').textContent = 'Ouvindo';
  djow.classList.add('ouvindo');
  heroi.ficar('atento');
  const palavras = FALA.split(' ');
  for (let i = 1; i <= palavras.length; i++) {
    const incerta = document.createElement('i');
    incerta.textContent = ` ${palavras.slice(Math.max(0, i - 2), i).join(' ')}`;
    $('falado').replaceChildren(palavras.slice(0, Math.max(0, i - 2)).join(' '), incerta);
    heroi.falar(0.25 + Math.random() * 0.75);
    await espera(120 + palavras[i - 1].length * 22 + (palavras[i - 1].endsWith('.') ? 380 : 0));
    if (parou()) return;
  }
  $('falado').textContent = FALA;
  await espera(900);
  if (parou()) return;
  djow.classList.remove('ouvindo');
  heroi.falar(0);
  heroi.ficar('normal');
  $('estado_demo').textContent = 'Conversa';
  $('colado').textContent = FALA;
  balao.dataset.passo = 'pronto';
  heroi.comemorar();
}
$('repetir').onclick = () => { lugar = [0, 0]; mover(); demonstrar(); };
demonstrar();

// --- Personalidade ---
$('expressoes').onclick = (e) => {
  const qual = e.target.dataset.e;
  if (!qual) return;
  modelo.despertar(false);
  if (qual === 'dormindo') {
    modelo.dormir();
    clearTimeout(soneca);
    soneca = setTimeout(() => modelo.despertar(), 3200);
  } else modelo[{ feliz: 'comemorar', tonto: 'ficarTonto', piscadela: 'aprender', susto: 'assustar' }[qual]]();
};
let soneca;
const CORES = [['Branco', '#ffffff', '#0b0b0b'], ['Azul', '#5b8cff', '#0b0b0c'], ['Verde', '#1e7a4f', '#ffffff'], ['Preto', '#1f2126', '#ffffff'], ['Coral', '#ff8a70', '#2a0f0a']];
CORES.forEach(([nome, corpo, olhos], i) => {
  const b = document.createElement('button');
  b.style.background = corpo;
  b.title = nome;
  b.setAttribute('aria-label', nome);
  b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => {
    document.documentElement.style.setProperty('--corpo', corpo);
    document.documentElement.style.setProperty('--olhos', olhos);
    [...$('cores').children].forEach((o) => o.setAttribute('aria-pressed', o === b));
  };
  $('cores').append(b);
});

// --- Gravações ---
const LEGENDAS = {
  ditado: 'Uma fala de 9 segundos, colada na mensagem. O Enter fica com você.',
  controle: '“Abre o bloco de notas.” “Digita: comprar farinha…” Sem clicar e sem repetir o nome. Ela responde o que fez em voz alta, com a voz do Windows.',
  piloto: '“Faz pra mim: cadastra a Marina…” Ela preenche, escolhe o plano e para antes de enviar. Só continua depois do “pode”. Aqui as respostas da IA foram combinadas antes; no seu computador, cada passo que precisa da IA leva alguns segundos.',
  transcricao: 'Clique em uma frase para ouvir aquele ponto, ou pergunte o que ficou combinado. A resposta da IA foi combinada antes.',
};
const video = $('video');
const pasta = video.getAttribute('src').replace(/ditado\.mp4$/, '');
const abas = [...document.querySelectorAll('[data-video]')];
function passar(aba, tocar) {
  const v = aba.dataset.video;
  abas.forEach((a) => { a.setAttribute('aria-selected', a === aba); a.tabIndex = a === aba ? 0 : -1; });
  $('legenda').textContent = LEGENDAS[v];
  if (!video.getAttribute('src').endsWith(`${v}.mp4`)) { video.poster = `${pasta}${v}.jpg`; video.src = `${pasta}${v}.mp4`; }
  if (tocar) video.play().catch(() => {});
}
abas.forEach((a, i) => {
  a.onclick = () => passar(a, true);
  a.onkeydown = (e) => {
    const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (p) { const o = abas[(i + p + abas.length) % abas.length]; o.focus(); passar(o, true); }
  };
});
passar(abas[0]);
// Toca só quando aparece, e nunca para quem pediu menos movimento.
if (!calmo) new IntersectionObserver(([e]) => { if (e.isIntersecting) video.play().catch(() => {}); else video.pause(); }, { threshold: 0.5 }).observe(video);

// A versão vem do mesmo arquivo que o Djow instalado lê, então está sempre certa.
const aqui = document.querySelector('[src$="pagina.js"]').src;
const maior = (a, b) => { const [x, y] = [a, b].map((v) => v.split('.').map(Number)); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
fetch(new URL('versao.txt', aqui)).then((r) => (r.ok ? r.text() : '')).then(async (t) => {
  const v = t.match(/^(\d+\.\d+\.\d+) /)?.[1];
  if (!v) return;
  $('versao').textContent = `Versão ${v}. `;
  // Só conta o que já dá para baixar.
  const l = (await (await fetch(new URL('novidades.json', aqui))).json()).filter((n) => maior(n.versao, v) <= 0);
  $('versoes').replaceChildren(...l.slice(0, 6).map((n, i) => {
    const d = document.createElement('details');
    d.open = i === 0;
    const s = document.createElement('summary');
    const b = document.createElement('b');
    b.textContent = n.versao;
    const r = document.createElement('span');
    r.textContent = n.resumo;
    s.append(b, r);
    const u = document.createElement('ul');
    u.append(...n.itens.map((x) => Object.assign(document.createElement('li'), { textContent: x })));
    d.append(s, u);
    return d;
  }));
  $('novidades').hidden = !l.length;
}).catch(() => {});
