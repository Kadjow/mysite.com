// Veste a janela com o tema escolhido. "windows" acompanha o sistema.
const claroNoSistema = matchMedia('(prefers-color-scheme: light)');
let temaEscolhido = 'escuro';
function vestir(tema = temaEscolhido) {
  temaEscolhido = tema;
  const claro = tema === 'claro' || (tema === 'windows' && claroNoSistema.matches);
  document.documentElement.dataset.tema = claro ? 'claro' : 'escuro';
}
claroNoSistema.addEventListener('change', () => vestir());
