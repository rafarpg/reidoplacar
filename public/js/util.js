function criar(tag, texto, classe) {
  const e = document.createElement(tag);
  if (texto != null) e.textContent = texto;
  if (classe) e.className = classe;
  return e;
}

const textoStatus = { aguardando: 'Aguardando campeonato', em_andamento: 'Em andamento', encerrada: 'Encerrada' };

function resumoLiga(l) {
  const rodada = l.rodadaAtual ? 'Rodada ' + l.rodadaAtual + ' de 7 · ' : '';
  return rodada + textoStatus[l.status] + ' · ' + l.participantes + ' participante(s)';
}

const ESTILO_ESCUDOS = {
  FLA: { tipo: 'listras-h', cor1: '#d90429', cor2: '#111111', texto: '#ffffff', borda: '#991b1b' },
  PAL: { tipo: 'solido', cor1: '#006437', cor2: '#004d2a', texto: '#ffffff', borda: '#0f8a43' },
  CRU: { tipo: 'solido', cor1: '#0d47a1', cor2: '#092e6b', texto: '#ffffff', borda: '#3b82f6' },
  FLU: { tipo: 'tricolor-v', cor1: '#8b1e3f', cor2: '#ffffff', cor3: '#006a4e', texto: '#ffffff', borda: '#7f1d1d' },
  CAP: { tipo: 'diagonal', cor1: '#c8102e', cor2: '#18181b', texto: '#ffffff', borda: '#991b1b' },
  BAH: { tipo: 'tricolor-h', cor1: '#1d4ed8', cor2: '#ffffff', cor3: '#dc2626', texto: '#ffffff', borda: '#1e3a8a' },
  CAM: { tipo: 'listras-v', cor1: '#111111', cor2: '#ffffff', texto: '#ffffff', borda: '#27272a' },
  SAN: { tipo: 'faixa', cor1: '#ffffff', cor2: '#111111', texto: '#ffffff', borda: '#334155' },
};

let escudoUid = 0;

function escudo(time) {
  const wrap = criar('span', null, 'escudo-svg');
  const ns = 'http://www.w3.org/2000/svg';
  const cfg = ESTILO_ESCUDOS[time.sigla] || { tipo: 'solido', cor1: '#475569', cor2: '#1e293b', texto: '#ffffff', borda: '#334155' };
  const clipId = 'escudo-clip-' + (++escudoUid);
  const pathEscudo = 'M24 2 L44 8 V24 C44 37 35 45 24 50 C13 45 4 37 4 24 V8 Z';

  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 48 52');
  svg.setAttribute('aria-hidden', 'true');

  const defs = document.createElementNS(ns, 'defs');
  const clip = document.createElementNS(ns, 'clipPath');
  clip.setAttribute('id', clipId);
  const clipPath = document.createElementNS(ns, 'path');
  clipPath.setAttribute('d', pathEscudo);
  clip.appendChild(clipPath);
  defs.appendChild(clip);
  svg.appendChild(defs);

  const g = document.createElementNS(ns, 'g');
  g.setAttribute('clip-path', 'url(#' + clipId + ')');

  const rect = (x, y, w, h, fill) => {
    const r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', x); r.setAttribute('y', y);
    r.setAttribute('width', w); r.setAttribute('height', h);
    r.setAttribute('fill', fill);
    return r;
  };

  if (cfg.tipo === 'listras-h') {
    g.appendChild(rect(0, 0, 48, 52, cfg.cor1));
    for (let y = 10; y < 52; y += 16) g.appendChild(rect(0, y, 48, 8, cfg.cor2));
  } else if (cfg.tipo === 'listras-v') {
    g.appendChild(rect(0, 0, 48, 52, cfg.cor1));
    for (let x = 8; x < 48; x += 14) g.appendChild(rect(x, 0, 7, 52, cfg.cor2));
  } else if (cfg.tipo === 'tricolor-v') {
    g.append(rect(0, 0, 17, 52, cfg.cor1), rect(17, 0, 14, 52, cfg.cor2), rect(31, 0, 17, 52, cfg.cor3));
  } else if (cfg.tipo === 'tricolor-h') {
    g.append(rect(0, 0, 48, 18, cfg.cor1), rect(0, 18, 48, 16, cfg.cor2), rect(0, 34, 48, 18, cfg.cor3));
  } else if (cfg.tipo === 'diagonal') {
    g.appendChild(rect(0, 0, 48, 52, cfg.cor2));
    const poly = document.createElementNS(ns, 'polygon');
    poly.setAttribute('points', '0,0 48,0 0,48');
    poly.setAttribute('fill', cfg.cor1);
    g.appendChild(poly);
  } else if (cfg.tipo === 'faixa') {
    g.appendChild(rect(0, 0, 48, 52, cfg.cor1));
    g.appendChild(rect(0, 17, 48, 18, cfg.cor2));
  } else {
    g.appendChild(rect(0, 0, 48, 52, cfg.cor1));
  }

  // Faixa central escura sutil para garantir contraste perfeito da sigla
  const faixa = rect(0, 17, 48, 18, 'rgba(0, 0, 0, 0.56)');
  g.appendChild(faixa);
  svg.appendChild(g);

  const contorno = document.createElementNS(ns, 'path');
  contorno.setAttribute('d', pathEscudo);
  contorno.setAttribute('fill', 'none');
  contorno.setAttribute('stroke', cfg.borda);
  contorno.setAttribute('stroke-width', '2.5');
  svg.appendChild(contorno);

  const txt = document.createElementNS(ns, 'text');
  txt.setAttribute('x', '24');
  txt.setAttribute('y', '30');
  txt.setAttribute('text-anchor', 'middle');
  txt.setAttribute('fill', cfg.texto);
  txt.setAttribute('font-size', '12');
  txt.setAttribute('font-weight', '800');
  txt.setAttribute('font-family', 'Inter, Arial, sans-serif');
  txt.textContent = time.sigla;
  svg.appendChild(txt);

  wrap.appendChild(svg);
  return wrap;
}

function abasLiga(ligaId, souDono, ativa, nomeLiga) {
  const main = document.querySelector('main');
  const antigoCtx = document.querySelector('.liga-contexto');
  if (antigoCtx) antigoCtx.remove();
  const antigo = document.querySelector('nav.abas');
  if (antigo) antigo.remove();

  const nav = criar('nav', null, 'abas');
  nav.setAttribute('aria-label', 'Navegação da liga');
  const itens = [['painel', 'Painel'], ['rodada', 'Rodada'], ['ranking', 'Ranking'], ['meus-palpites', 'Meus palpites']];
  if (souDono) itens.push(['gerenciar', 'Gerenciar']);
  itens.forEach(([pagina, texto]) => {
    const a = criar('a', texto, pagina === ativa ? 'ativa' : '');
    a.href = '/liga/' + pagina + '.html?id=' + ligaId;
    nav.appendChild(a);
  });

  const ctx = criar('div', null, 'liga-contexto');
  const voltar = criar('a', '← Minhas ligas', 'voltar-ligas');
  voltar.href = '/minhas-ligas.html';
  ctx.appendChild(voltar);
  if (nomeLiga) {
    ctx.appendChild(criar('span', nomeLiga, 'nome-liga-chip'));
  }

  main.prepend(nav);
  main.prepend(ctx);
}

function linhaJogo(partida, meio) {
  const div = criar('div', null, 'jogo');
  const lado = (time) => {
    const t = criar('div', null, 'time');
    t.append(escudo(time), criar('span', time.nome));
    return t;
  };
  div.append(lado(partida.casa), meio, lado(partida.fora));
  return div;
}

const textoRodada = { futura: 'Aguardando', aberta: 'Palpites abertos', em_andamento: 'Em andamento (palpites encerrados)', finalizada: 'Finalizada' };

const dicaPontos = {
  10: 'Acertou o placar exato',
  7: 'Acertou o vencedor (ou empate) e os gols de um time',
  5: 'Acertou só o vencedor (ou empate)',
  2: 'Acertou só os gols de um time',
};

function badgePontos(pontos) {
  const classe = pontos === 10 ? 'pontos pts-10' : (pontos === 0 ? 'pontos pts-0' : 'pontos');
  return criar('div', '+' + pontos + ' pts', classe);
}

function legendaPontuacao() {
  const div = criar('div', null, 'legenda-pontos');
  [
    ['10', 'Placar exato'],
    ['7', 'Resultado + gols de 1 time'],
    ['5', 'Só resultado'],
    ['2', 'Gols de 1 time'],
  ].forEach(([pts, desc]) => {
    const item = criar('span');
    item.append(criar('strong', pts), document.createTextNode(desc));
    div.appendChild(item);
  });
  return div;
}

function tabelaRanking(linhas) {
  const wrap = criar('div', null, 'tabela-wrap');
  const t = criar('table', null, 'tabela');
  const comDica = (tag, texto, chave) => {
    const e = criar(tag, texto, 'dica');
    e.title = dicaPontos[chave];
    return e;
  };
  const thead = criar('thead');
  const cab = criar('tr');
  cab.append(criar('th', '#'), criar('th', 'Participante', 'nome'),
    comDica('th', '10', 10), comDica('th', '7', 7), comDica('th', '5', 5), comDica('th', '2', 2), criar('th', 'Pts'));
  thead.appendChild(cab);
  t.appendChild(thead);

  const tbody = criar('tbody');
  linhas.forEach((l) => {
    const tr = criar('tr', null, l.souEu ? 'eu' : '');
    const tdPos = criar('td');
    const posClasse = l.posicao <= 3 ? 'pos-badge pos-' + l.posicao : 'pos-badge';
    tdPos.appendChild(criar('span', l.posicao, posClasse));
    tr.append(
      tdPos,
      criar('td', l.nome + (l.souEu ? ' (você)' : ''), 'nome'),
      comDica('td', l.exatos, 10),
      comDica('td', l.setes, 7),
      comDica('td', l.cincos, 5),
      comDica('td', l.dois, 2),
      criar('td', l.pontos, 'col-pontos')
    );
    tbody.appendChild(tr);
  });
  t.appendChild(tbody);
  wrap.appendChild(t);
  return wrap;
}

async function comCarregamento(botao, textoCarregando, fn) {
  if (!botao) return fn();
  const textoOriginal = botao.textContent;
  botao.disabled = true;
  botao.textContent = textoCarregando;
  try {
    return await fn();
  } finally {
    botao.disabled = false;
    botao.textContent = textoOriginal;
  }
}

function confirmarAcao({ titulo, mensagem, textoConfirmar = 'Confirmar', perigo = false }) {
  return new Promise((resolve) => {
    const dialog = criar('dialog', null, 'modal-confirmacao');
    const corpo = criar('div', null, 'modal-corpo');
    corpo.append(criar('h2', titulo || 'Confirmar ação'), criar('p', mensagem));

    const acoes = criar('div', null, 'modal-acoes');
    const cancelar = criar('button', 'Cancelar', 'pequeno secundario');
    cancelar.type = 'button';
    const confirmar = criar('button', textoConfirmar, perigo ? 'pequeno perigo' : 'pequeno');
    confirmar.type = 'button';

    let resolvido = false;
    const fechar = (valor) => {
      if (resolvido) return;
      resolvido = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(valor);
    };

    cancelar.onclick = () => fechar(false);
    confirmar.onclick = () => fechar(true);
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); fechar(false); });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) fechar(false); });

    acoes.append(cancelar, confirmar);
    dialog.append(corpo, acoes);
    document.body.appendChild(dialog);
    dialog.showModal();
    confirmar.focus();
  });
}

function iconeOlho(visivel) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const p1 = document.createElementNS(ns, 'path');
  p1.setAttribute('d', 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z');
  const c = document.createElementNS(ns, 'circle');
  c.setAttribute('cx', '12'); c.setAttribute('cy', '12'); c.setAttribute('r', '3');
  svg.append(p1, c);

  if (visivel) {
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', '3'); l.setAttribute('y1', '3');
    l.setAttribute('x2', '21'); l.setAttribute('y2', '21');
    svg.appendChild(l);
  }
  return svg;
}

function ativarOlhoSenha() {
  document.querySelectorAll('input[type="password"]').forEach((input) => {
    if (input.parentElement && input.parentElement.classList.contains('campo-senha')) return;
    const wrap = criar('div', null, 'campo-senha');
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);

    const btn = criar('button', null, 'btn-olho');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Mostrar senha');
    btn.appendChild(iconeOlho(false));
    btn.onclick = () => {
      const mostrando = input.type === 'text';
      input.type = mostrando ? 'password' : 'text';
      btn.setAttribute('aria-label', mostrando ? 'Mostrar senha' : 'Ocultar senha');
      btn.textContent = '';
      btn.appendChild(iconeOlho(!mostrando));
    };
    wrap.appendChild(btn);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', ativarOlhoSenha);
} else {
  ativarOlhoSenha();
}
