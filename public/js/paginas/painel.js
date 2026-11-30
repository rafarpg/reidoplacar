const ligaId = new URLSearchParams(location.search).get('id');
const el = (id) => document.getElementById(id);
let ultimo = '';
let souDono = false;

async function atualizar(forcar) {
  if (document.visibilityState === 'hidden') return;
  try {
    const d = await api.get('/ligas/' + ligaId + '/rodada-atual');
    const chave = d.rodada ? [d.rodada.id, d.rodada.status, d.jaPalpitaram, d.participantes].join() : 'nenhuma';
    if (!forcar && chave === ultimo) { el('erro').textContent = ''; return; }
    ultimo = chave;
    const liga = await api.get('/ligas/' + ligaId);
    souDono = liga.souDono;
    el('titulo').textContent = liga.nome;
    abasLiga(ligaId, souDono, 'painel', liga.nome);
    desenharFaixa(d, liga);
    desenharMeus(d);
    desenharGestao(d, liga);
    await desenharRanking(liga);
    el('erro').textContent = '';
  } catch (err) {
    el('erro').textContent = err.message === 'Failed to fetch' ? 'Sem conexão' : err.message;
  }
}

function desenharFaixa(d, liga) {
  const faixa = el('faixa');
  faixa.textContent = '';
  const topo = criar('div', null, 'faixa-topo');
  if (!d.rodada) {
    topo.appendChild(criar('span', 'O campeonato ainda não foi gerado · ' + liga.participantes + ' participante(s)'));
    faixa.appendChild(topo);
    return;
  }
  topo.appendChild(criar('span',
    'Rodada ' + d.rodada.numero + ' de ' + d.rodada.total + ' · ' + textoRodada[d.rodada.status]
    + ' · ' + d.jaPalpitaram + ' de ' + d.participantes + ' completaram os palpites'));
  if (d.rodada.status !== 'finalizada') {
    topo.appendChild(criar('span', 'Ao vivo', 'faixa-ao-vivo'));
  }
  faixa.appendChild(topo);

  const pct = d.participantes > 0 ? Math.min(100, Math.round((d.jaPalpitaram / d.participantes) * 100)) : 0;
  const barra = criar('div', null, 'barra-progresso');
  const preenchida = criar('div', null, 'barra-progresso-preenchida');
  preenchida.style.width = pct + '%';
  barra.appendChild(preenchida);
  faixa.appendChild(barra);
}

function desenharMeus(d) {
  const box = el('meus');
  box.textContent = '';
  box.appendChild(criar('h2', 'Meus palpites da rodada'));
  if (!d.rodada) { box.appendChild(criar('p', 'Sem rodada no momento.', 'info')); return; }
  d.partidas.forEach((p) => {
    const meio = criar('div', null, 'meio');
    if (p.golsCasa !== null) meio.appendChild(criar('div', p.golsCasa + ' × ' + p.golsFora, 'placar-oficial'));
    meio.appendChild(criar('div', p.meuPalpite ? 'Palpite: ' + p.meuPalpite.golsCasa + ' × ' + p.meuPalpite.golsFora : 'Sem palpite', 'palpite-texto'));
    if (p.meuPalpite && p.meuPalpite.pontos !== null) meio.appendChild(badgePontos(p.meuPalpite.pontos));
    box.appendChild(linhaJogo(p, meio));
  });
  if (d.rodada.status === 'aberta') {
    const a = criar('a', 'Palpitar / alterar palpites', 'link-acao');
    a.href = '/liga/rodada.html?id=' + ligaId;
    box.appendChild(a);
  }
}

function desenharGestao(d, liga) {
  const box = el('gestao');
  box.textContent = '';
  if (!souDono) return;
  const cartao = criar('div', null, 'cartao');
  cartao.appendChild(criar('h2', 'Gestão da rodada (Dono)'));
  if (!d.rodada) {
    cartao.appendChild(criar('p', 'Quando os participantes entrarem, gere a tabela de 7 rodadas para iniciar o bolão.'));
    const a = criar('a', 'Ir para gerar campeonato', 'botao');
    a.href = '/liga/gerenciar.html?id=' + ligaId;
    cartao.appendChild(a);
  } else if (d.rodada.status === 'aberta') {
    cartao.appendChild(botaoAcao('Iniciar rodada (travar palpites)', '/rodadas/' + d.rodada.id + '/iniciar', {
      titulo: 'Iniciar rodada',
      mensagem: 'Deseja iniciar a rodada? A partir deste momento os palpites serão encerrados para todos os participantes.',
      textoConfirmar: 'Iniciar rodada',
    }, 'Iniciando rodada...'));
  } else if (d.rodada.status === 'em_andamento') {
    cartao.appendChild(botaoAcao('Sortear e ver resultados', '/rodadas/' + d.rodada.id + '/resultados', null, 'Sorteando resultados...'));
  } else {
    cartao.appendChild(criar('p', 'Campeonato finalizado. Liga encerrada.'));
  }
  box.appendChild(cartao);
}

function botaoAcao(texto, caminho, confirmacao, textoCarregando) {
  const b = criar('button', texto, 'botao');
  b.type = 'button';
  b.onclick = async () => {
    if (confirmacao && !(await confirmarAcao(confirmacao))) return;
    await comCarregamento(b, textoCarregando || 'Aguarde...', async () => {
      try { await api.post(caminho); } catch (err) { el('erro').textContent = err.message; }
    });
    atualizar(true);
  };
  return b;
}

async function desenharRanking(liga) {
  const ranking = await api.get('/ligas/' + ligaId + '/ranking');
  el('campeao').textContent = '';
  if (liga.status === 'encerrada' && ranking.length) {
    el('campeao').appendChild(criar('div', 'Campeão: ' + ranking[0].nome + ' com ' + ranking[0].pontos + ' pontos!', 'campeao'));
  }
  const box = el('ranking');
  box.textContent = '';
  box.appendChild(tabelaRanking(ranking.slice(0, 5)));
  const a = criar('a', 'Ver ranking completo', 'link-acao');
  a.href = '/liga/ranking.html?id=' + ligaId;
  box.appendChild(a);
}

atualizar(true);
setInterval(() => atualizar(false), 3000);
document.addEventListener('visibilitychange', () => atualizar(false));
