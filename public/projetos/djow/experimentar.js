// Uma mesa de mentira para experimentar o Djow sem instalar. Nada é ouvido nem enviado: a pessoa escolhe ou digita a frase.
{
  const mesa = $('mesa');
  const boneco = $('boneco');
  const rosto = rostos.get(boneco.querySelector('svg'));
  darVida(rosto);
  const normal = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const criar = (tag, classe, texto = '') => Object.assign(document.createElement(tag), { className: classe, textContent: texto });

  // --- As janelas ---
  const TIPOS = {
    mensagem: { nome: 'Mensagem', dica: 'Mensagem para a Marina', outros: ['marina', 'whatsapp', 'conversa'] },
    navegador: { nome: 'Navegador', dica: 'Pesquisar', outros: ['chrome', 'internet', 'google'] },
    notas: { nome: 'Bloco de Notas', dica: 'Uma nota nova', outros: ['bloco', 'nota', 'bloco de notas'] },
    terminal: { nome: 'Terminal', dica: '~/loja', outros: ['cmd', 'powershell'] },
  };
  const janelas = new Map();
  const LUGAR = { esquerda: [0, 0, 50, 100], direita: [50, 0, 50, 100], cheia: [0, 0, 100, 100], mensagem: [5, 8, 46, 62], navegador: [47, 22, 46, 62], notas: [24, 6, 46, 62], terminal: [30, 30, 46, 58] };
  let ativa = 'mensagem';
  let voltar = null; // como desfazer a última coisa
  let anotadas = [];

  function usar(qual) {
    ativa = qual;
    for (const [k, j] of janelas) { j.caixa.classList.toggle('ativa', k === qual); if (k === qual) mesa.append(j.caixa); }
    mesa.append(boneco, $('fala_dele'));
  }
  function por(qual, lugar) {
    const j = janelas.get(qual);
    [j.caixa.style.left, j.caixa.style.top, j.caixa.style.width, j.caixa.style.height] = lugar.map((x) => `${x}%`);
    j.lugar = lugar;
  }
  function abrir(qual) {
    const t = TIPOS[qual];
    if (!janelas.has(qual)) {
      const caixa = criar('button', `janela ${qual}`);
      caixa.type = 'button';
      const texto = criar('span', 'texto');
      texto.dataset.dica = t.dica;
      caixa.append(criar('span', 'titulo', t.nome), texto);
      caixa.onclick = () => usar(qual);
      janelas.set(qual, { caixa, texto });
      por(qual, LUGAR[qual]);
    }
    janelas.get(qual).caixa.hidden = false;
    usar(qual);
  }
  const qualE = (t) => Object.keys(TIPOS).find((k) => t.includes(normal(TIPOS[k].nome)) || TIPOS[k].outros.some((o) => t.split(' ').includes(o)));

  // --- O que ele entende ---
  const VICIOS = /(^|[\s,])(né|tá|tipo|então|ahn?|é{2,}|hum+)(?=[\s,.!?]|$),?/giu;
  function limpar(t) {
    const r = t.replace(VICIOS, '$1').replace(/\s*,(\s*,)+/g, ',').replace(/\s+([,.!?])/g, '$1').replace(/^[\s,]+/, '').replace(/,\s*([.!?]|$)/g, '$1').replace(/\s+/g, ' ').trim();
    const c = r.charAt(0).toUpperCase() + r.slice(1);
    return c && !/[.!?…]$/.test(c) ? `${c}.` : c;
  }
  const PRONTAS = {
    'oi marina entao a proposta fica pronta quinta ne djow em ingles': 'Hi, Marina. The proposal will be ready on Thursday.',
    'o botao de salvar nao responde ne na tela de clientes e nao mexe no layout djow organiza': 'Problema: o botão de salvar não responde na tela de clientes.\n\nO que fazer: descobrir a causa e corrigir.\n\nRestrição: não mexer no layout.',
  };
  function colar(texto) {
    const t = TIPOS[ativa] && janelas.get(ativa)?.caixa.hidden === false ? ativa : 'mensagem';
    abrir(t);
    const onde = janelas.get(t).texto;
    const antes = onde.textContent;
    onde.textContent = antes ? `${antes} ${texto}` : texto;
    voltar = () => { onde.textContent = antes; return 'Desfiz.'; };
    return { diz: `Colei em ${TIPOS[t].nome}. O Enter é seu.`, feliz: true, desfaz: true };
  }
  function obedecer(fala) {
    const n = normal(fala);
    if (PRONTAS[n]) return colar(PRONTAS[n]);
    const pedido = fala.match(/^\s*(?:ei,?\s+)?(?:djow|djou|jow)[\s,.:!]+(.+)$/is);
    const fim = fala.match(/^(.*[.!?,])\s*(?:djow|djou|jow)[\s,]+apaga isso[.!]?\s*$/is);
    if (fim) {
      const resta = fim[1].split(/(?<=[.!?])\s+/).slice(0, -1).join(' ');
      return resta ? colar(limpar(resta)) : { diz: 'Apaguei. Não havia mais nada para colar.' };
    }
    if (!pedido) {
      const t = limpar(fala);
      return t ? colar(t) : { diz: 'Não sobrou nada para escrever.' };
    }
    const p = normal(pedido[1]);
    const e = (...l) => l.some((x) => p.startsWith(x));
    if (e('desfaz', 'apaga isso', 'volta')) {
      const r = voltar?.();
      voltar = null;
      return { diz: r ?? 'Não há nada para desfazer.' };
    }
    const j = qualE(p);
    if (e('joga', 'coloca', 'poe', 'move', 'maximiza') && j) {
      const lado = p.includes('esquerda') ? 'esquerda' : p.includes('direita') ? 'direita' : 'cheia';
      if (!janelas.has(j) || janelas.get(j).caixa.hidden) abrir(j);
      const antes = janelas.get(j).lugar;
      usar(j);
      por(j, LUGAR[lado]);
      voltar = () => { por(j, antes); return 'Devolvi a janela.'; };
      return { diz: lado === 'cheia' ? `${TIPOS[j].nome} em tela cheia` : `${TIPOS[j].nome} à ${lado}`, desfaz: true };
    }
    if (e('abre', 'vai para') && j) { abrir(j); return { diz: `Abri: ${TIPOS[j].nome}` }; }
    if (e('fecha') && j) {
      const x = janelas.get(j);
      if (!x || x.caixa.hidden) return { diz: `${TIPOS[j].nome} não está aberto.` };
      if (x.texto.textContent && j !== 'navegador') return { diz: `${TIPOS[j].nome} tem um texto sem salvar. Não fecho à força.` };
      x.caixa.hidden = true;
      return { diz: `Fechei: ${TIPOS[j].nome}` };
    }
    if (e('minimiza tudo', 'mostra a area')) {
      const eram = [...janelas.values()].filter((x) => !x.caixa.hidden);
      eram.forEach((x) => { x.caixa.hidden = true; });
      voltar = () => { eram.forEach((x) => { x.caixa.hidden = false; }); return 'Devolvi as janelas.'; };
      return { diz: 'Minimizei tudo', desfaz: true };
    }
    if (e('pesquisa', 'procura')) {
      abrir('navegador');
      const t = pedido[1].replace(/^\s*\S+\s+(por\s+)?/, '').replace(/[.!?]+$/, '');
      janelas.get('navegador').texto.textContent = t;
      return { diz: `Pesquisei “${t}”` };
    }
    if (e('anota')) {
      const t = pedido[1].replace(/^\s*anota(\s+aí|\s+ai|\s+que)?[\s:,]*/i, '').replace(/[.]+$/, '').trim();
      if (!t) return { diz: 'O que eu anoto? Diga “Djow, anota aí: comprar tinta”.' };
      anotadas.unshift(t.charAt(0).toUpperCase() + t.slice(1));
      voltar = () => { anotadas.shift(); return 'Tirei da lista.'; };
      return { diz: 'Anotei em Loja', lista: anotadas.slice(0, 4), feliz: true };
    }
    if (e('o que eu anotei', 'o que anotei')) return anotadas.length ? { diz: 'Loja', lista: anotadas.slice(0, 4) } : { diz: 'Nada anotado. Diga “Djow, anota aí” e o que lembrar.' };
    if (e('aumenta o volume', 'abaixa o volume', 'volume')) return { diz: p.match(/\d+/) ? `Volume em ${Math.min(100, +p.match(/\d+/)[0])}%` : e('aumenta') ? 'Volume em 60%' : 'Volume em 40%' };
    if (e('envia', 'manda', 'aperta enter')) return { diz: 'Enviar é com você. Eu nunca aperto o Enter sozinha.' };
    return { diz: 'Esta simulação conhece poucos pedidos. Este eu levo a sério no programa de verdade: a lista está logo abaixo.' };
  }

  // --- A cena ---
  let vezDela = 0;
  async function dizer(fala) {
    const minha = ++vezDela;
    const balao = $('fala_dele');
    balao.hidden = false;
    balao.replaceChildren();
    const ouvindo = criar('p', 'ouvindo');
    balao.append(criar('small', '', 'Ouvindo'), ouvindo);
    boneco.classList.add('ouvindo');
    rosto.ficar('atento');
    const palavras = fala.split(/\s+/);
    for (let i = 1; i <= palavras.length && !calmo; i++) {
      ouvindo.textContent = palavras.slice(0, i).join(' ');
      rosto.falar(0.25 + Math.random() * 0.75);
      await espera(Math.min(150, 2600 / palavras.length));
      if (minha !== vezDela) return;
    }
    ouvindo.textContent = fala;
    if (!calmo) await espera(450);
    if (minha !== vezDela) return;
    boneco.classList.remove('ouvindo');
    rosto.falar(0);
    rosto.ficar('normal');
    const r = obedecer(fala);
    balao.replaceChildren(criar('p', '', r.diz));
    if (r.lista) {
      const u = criar('ul', '');
      u.append(...r.lista.map((t) => criar('li', '', t)));
      balao.append(u);
    }
    if (r.desfaz) {
      const b = criar('button', '', 'Desfazer');
      b.type = 'button';
      b.onclick = () => { balao.replaceChildren(criar('p', '', voltar?.() ?? 'Já desfiz.')); voltar = null; };
      balao.append(b);
    }
    if (r.feliz) rosto.comemorar(); else rosto.aprender();
  }
  $('frases').onclick = (e) => { const b = e.target.closest('button'); if (b) dizer(b.dataset.fala ?? b.textContent); };
  $('diga').onsubmit = (e) => {
    e.preventDefault();
    const t = $('frase').value.trim();
    if (t) { dizer(t); $('frase').value = ''; }
  };
  boneco.onclick = () => { const l = $('frases').children; dizer(l[Math.floor(Math.random() * l.length)].dataset.fala); };
  abrir('navegador');
  abrir('mensagem');
}
