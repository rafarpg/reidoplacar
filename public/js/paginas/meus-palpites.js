const ligaId = new URLSearchParams(location.search).get('id');
let rodadasCache = [];
let filtroRodada = 'todas';

function desenharFiltros() {
  const bar = document.getElementById('filtros-rodada');
  const pills = document.getElementById('pills-rodada');
  pills.textContent = '';
  if (rodadasCache.length <= 1) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;

  const addPill = (valor, texto) => {
    const b = criar('button', texto, filtroRodada === valor ? 'ativo' : '');
    b.type = 'button';
    b.onclick = () => {
      filtroRodada = valor;
      desenharFiltros();
      desenharLista();
    };
    pills.appendChild(b);
  };

  addPill('todas', 'Todas');
  rodadasCache.forEach((r) => addPill(String(r.numero), 'R' + r.numero));
}

function desenharLista() {
  const lista = document.getElementById('lista');
  lista.textContent = '';
  if (!rodadasCache.length) {
    const box = criar('div', null, 'cartao cartao-vazio');
    box.appendChild(criar('p', 'Ainda não há rodadas disponíveis nesta liga.'));
    lista.appendChild(box);
    return;
  }

  const visiveis = (filtroRodada === 'todas'
    ? [...rodadasCache].reverse()
    : rodadasCache.filter((r) => String(r.numero) === filtroRodada));

  visiveis.forEach((r) => {
    const cartao = criar('div', null, 'cartao');
    cartao.appendChild(criar('h2', 'Rodada ' + r.numero + ' · ' + textoRodada[r.status]
      + (r.status === 'finalizada' ? ' · ' + r.pontos + ' pts' : '')));
    r.jogos.forEach((j) => {
      const meio = criar('div', null, 'meio');
      if (j.golsCasa !== null) meio.appendChild(criar('div', j.golsCasa + ' × ' + j.golsFora, 'placar-oficial'));
      meio.appendChild(criar('div', j.meuPalpite ? 'Palpite: ' + j.meuPalpite.golsCasa + ' × ' + j.meuPalpite.golsFora : 'Sem palpite', 'palpite-texto'));
      if (j.meuPalpite && j.meuPalpite.pontos !== null) meio.appendChild(badgePontos(j.meuPalpite.pontos));
      cartao.appendChild(linhaJogo(j, meio));
    });
    lista.appendChild(cartao);
  });
}

async function carregar() {
  try {
    const liga = await api.get('/ligas/' + ligaId);
    abasLiga(ligaId, liga.souDono, 'meus-palpites', liga.nome);
    rodadasCache = await api.get('/ligas/' + ligaId + '/meus-palpites');
    desenharFiltros();
    desenharLista();
  } catch (err) {
    document.getElementById('lista').textContent = '';
    document.getElementById('erro').textContent = err.message;
  }
}

carregar();
