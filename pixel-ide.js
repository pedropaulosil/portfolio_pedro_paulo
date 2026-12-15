// Pixel Art IDE Inside the Laptop
// === Configurações ===
const S = 2; // Scale factor para pixel art
const CW = 480 * S; // Canvas width
const CH = 270 * S; // Canvas height
const ctx = document.getElementById('c-ide')?.getContext('2d') || null;

// === Paleta Pixel Art ===
const COLORS = {
  // Paper/background
  paper: '#f5f5f1',
  ink: '#1f1f1d',  
  grey: '#8c8c87',
  line: '#e3e3dc',
  sky: '#2b8fee',
  
  // UI elements
  window_bg: '#d4c4b2',       // janela clara
  window_border: '#5a5a5a',   // border escuro
  title_bar: '#252526',       // barra de título
  title_text: '#ffffff',      // texto da título
  button_bg: '#e8e8e6',       // botões
  button_active: '#d0d0d0',   // botão ativo
  button_close: '#ff5f57',    // fechar (vermelho)
  button_min: '#ffff00',      // minimizar (amarelo)
  button_max: '#6cc200',      // maximizar (verde)
  
  // Text
  text_black: '#000000',
  text_green: '#00ff00',      // verde terminal
  text_cyan: '#00ffff',       // ciano terminal
  text_purple: '#bf00ff',     // roxo terminal
  
  // Editor syntax highlighting
  keyword: '#ff0000',         // red
  function: '#0000ff',        // blue
  string: '#00ff00',          // green
  comment: '#808080',         // gray
  number: '#ffa500',          // orange
};

// === Desenho do IDE dentro do laptop ===
function drawIde() {
  if (!ctx) return;
  
  ctx.clearRect(0, 0, CW, CH);
  ctx.imageRendering = 'pixelated';
  
  // === Fundo do laptop ===
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, CW, CH);
  
  // === Tela do computador (monitor) ===
  // Monitor fica na parte central do laptop
  const monitorX = 40 * S;
  const monitorY = 20 * S;
  const monitorW = 400 * S;
  const monitorH = 200 * S;
  
  // Contorno do monitor
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(monitorX, monitorY, monitorW, monitorH);
  
  // Área de visualização (onde vai o IDE)
  const viewX = monitorX + 4 * S;
  const viewY = monitorY + 4 * S;
  const viewW = monitorW - 8 * S;
  const viewH = monitorH - 8 * S;
  
  // Fundo da área de trabalho
  ctx.fillStyle = COLORS.window_bg;
  ctx.fillRect(viewX, viewY, viewW, viewH);
  
  // Barra de título
  const titleH = 20 * S;
  ctx.fillStyle = COLORS.title_bar;
  ctx.fillRect(viewX, viewY, viewW, titleH);
  
  // Texto da título
  ctx.fillStyle = COLORS.title_text;
  ctx.font = `${8 * S}px ${COLORS.pix}`;
  ctx.fillText('IDE - portfolio_pc', viewX + 4 * S, viewY + 14 * S);
  
  // Botões da janela
  const btnSize = 12 * S;
  const btnY = viewY + 4 * S;
  const btns = [
    {x: viewW - 28 * S, text: '▢', action: 'minimize'},
    {x: viewW - 16 * S, text: '□', action: 'maximize'},
    {x: viewW - 4 * S, text: '✕', action: 'close', color: COLORS.button_close}
  ];
  
  btns.forEach(btn => {
    ctx.fillStyle = btn.color || COLORS.button_bg;
    ctx.fillRect(viewX + btn.x, btnY, btnSize, btnSize);
    ctx.fillStyle = COLORS.title_text;
    ctx.font = `${10 * S}px ${COLORS.pix}`;
    ctx.fillText(btn.text, viewX + btn.x + 2 * S, btnY + 10 * S);
  });
  
  // Área de conteúdo do IDE
  const contentY = viewY + titleH + 2 * S;
  const contentH = viewH - titleH - 8 * S;
  
  // Editor de código (área principal)
  ctx.fillStyle = COLORS.window_border;
  ctx.fillRect(viewX, contentY, viewW, contentH);
  
  // Linhas de código pixel art
  const lineH = 12 * S;
  const codeLines = 15;
  
  for (let i = 0; i < codeLines; i++) {
    const y = contentY + 4 * S + i * lineH;
    // Linha de fundo alternada
    if (i % 2 === 0) {
      ctx.fillStyle = '#f0e8dc';
      ctx.fillRect(viewX + 2 * S, y, viewW - 4 * S, lineH);
    }
    
    // Alguns "tokens" de código pixel art
    if (i === 0 || i === 3 || i === 7 || i === 11) {
      // Linhas com código
      ctx.fillStyle = COLORS.comment;
      ctx.font = `${7 * S}px ${COLORS.pix}`;
      const codes = ['// arquivo:', 'style.css:', 'index.html:', 'art.js:', 'data.js:'];
      ctx.fillText(codes[i] || '// código', viewX + 4 * S, y + 6 * S);
    }
  }
  
  // Área de terminal/inferior
  const terminalY = contentY + contentH - 20 * S;
  const terminalH = 18 * S;
  
  ctx.fillStyle = COLORS.title_bar;
  ctx.fillRect(viewX, terminalY, viewW, terminalH);
  
  ctx.fillStyle = COLORS.text_green;
  ctx.font = `${7 * S}px ${COLORS.pix}`;
  ctx.fillText('> status: OK', viewX + 4 * S, terminalY + 12 * S);
  ctx.fillText('> escala: 40%', viewX + 4 * S, terminalY + 18 * S);
  ctx.fillText('> branch: BackLog', viewX + 4 * S, terminalY + 24 * S);
  
  // Barra lateral direita
  const sidebarW = 30 * S;
  const sidebarX = viewX + viewW - sidebarW;
  
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(sidebarX, viewY, sidebarW, viewH);
  
  // Ícones da sidebar
  ctx.fillStyle = COLORS.sky;
  ctx.fillRect(sidebarX + 4 * S, viewY + 4 * S, sidebarW - 8 * S, 20 * S);
  ctx.fillStyle = COLORS.title_text;
  ctx.font = `${8 * S}px ${COLORS.pix}`;
  ctx.fillText('PROJETOS', sidebarX + 4 * S, viewY + 16 * S);
  
  // Lista de projetos simples
  const projetos = ['HelpDesk', 'MAX SHOP', 'RotinApp', 'Fornecedores', 'Estoque', 'Gastos'];
  projetos.forEach((p, i) => {
    const py = viewY + 30 * S + i * 14 * S;
    ctx.fillStyle = i === 0 ? COLORS.text_green : COLORS.ink;
    ctx.fillText('● ' + p, sidebarX + 4 * S, py);
  });
}

// === Inicialização ===
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('c-ide');
  if (!canvas || !ctx) {
    console.error('Canvas c-ide não encontrado');
    return;
  }
  
  canvas.width = CW;
  canvas.height = CH;
  
  // Desenhar IDE inicial
  drawIde();
  
  // Redesenhar quando mudar o tamanho
  window.addEventListener('resize', () => {
    drawIde();
  });
});