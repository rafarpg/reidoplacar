let todasLigas = [];
let filtroStatus = 'todas';
let termoBusca = '';

async function carregar() {
  try {
    todasLigas = await api.get('/ligas');
    document.getElementById('filtros').hidden = todasLigas.length === 0;
    desenhar();
  } catch (err) {
    document.getElementById('lista').textContent = '';
    document.getElementById('erro').textContent = err.message;
  }
}

function desenhar() {
  const lista = document.getElementById('lista');
  const vazio = document.getElementById('vazio');
  lista.textContent = '';
  vazio.textContent = '';

  if (!todasLigas.length) {
    const box = criar('div', null, 'cartao cartao-vazio');
    box.appendChild(criar('p', 'Nenhuma liga criada ainda. Seja o primeiro a inaugurar um campeonato!'));
    const criarBtn = criar('a', 'Criar primeira liga', 'pequeno');
    criarBtn.href = '/criar-liga.html';
    box.appendChild(criarBtn);
    lista.appendChild(box);
    return;
  }

  const termo = termoBusca.trim().toLowerCase();
  const filtradas = todasLigas.filter((l) => {
    if (filtroStatus !== 'todas' && l.status !== filtroStatus) return false;
    if (termo) {
      const alvo = (l.nome + ' ' + l.dono.nome + ' ' + (l.descricao || '')).toLowerCase();
      if (!alvo.includes(termo)) return false;
    }
    return true;
  });

  if (!filtradas.length) {
    const box = criar('div', null, 'cartao cartao-vazio');
    box.appendChild(criar('p', 'Nenhuma liga encontrada com os filtros selecionados.'));
    lista.appendChild(box);
    return;
  }

  filtradas.forEach((l) => lista.appendChild(cartao(l)));
}

function cartao(l) {
  const div = criar('div', null, 'cartao liga');
  const texto = criar('div', null, 'liga-corpo');
  const titulo = criar('h2', l.nome);
  titulo.appendChild(criar('span', textoStatus[l.status] || l.status, 'etiqueta status-' + l.status));
  texto.append(titulo, criar('p', 'Dono: ' + l.dono.nome, 'info'), criar('p', resumoLiga(l), 'info'));
  if (l.descricao) texto.appendChild(criar('p', l.descricao, 'info info-desc'));

  const acoes = criar('div', null, 'acoes');
  if (l.souMembro) {
    acoes.appendChild(criar('span', 'Você participa', 'etiqueta membro'));
    const abrir = criar('a', 'Abrir', 'pequeno secundario');
    abrir.href = '/liga/painel.html?id=' + l.id;
    acoes.appendChild(abrir);
  } else {
    const b = criar('button', l.status === 'encerrada' ? 'Encerrada' : 'Participar', 'pequeno');
    b.type = 'button';
    if (l.status === 'encerrada') {
      b.disabled = true;
    } else {
      b.onclick = async () => {
        await comCarregamento(b, 'Entrando...', async () => {
          try { await api.post('/ligas/' + l.id + '/participar'); carregar(); }
          catch (err) { document.getElementById('erro').textContent = err.message; }
        });
      };
    }
    acoes.appendChild(b);
  }
  div.append(texto, acoes);
  return div;
}

document.getElementById('busca').addEventListener('input', (e) => {
  termoBusca = e.target.value;
  desenhar();
});

document.querySelectorAll('#filtros .filtros-pills button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#filtros .filtros-pills button').forEach((b) => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    filtroStatus = btn.dataset.status;
    desenhar();
  });
});

carregar();
