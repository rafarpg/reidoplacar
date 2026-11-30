async function carregar() {
  try {
    const ligas = await api.get('/ligas/minhas');
    const lista = document.getElementById('lista');
    const vazio = document.getElementById('vazio');
    lista.textContent = '';
    vazio.textContent = '';
    if (!ligas.length) {
      const box = criar('div', null, 'cartao cartao-vazio');
      box.appendChild(criar('p', 'Você ainda não participa de nenhuma liga. Crie a sua ou entre em uma liga pública!'));
      const acoes = criar('div', null, 'acoes');
      acoes.style.justifyContent = 'center';
      const criarBtn = criar('a', 'Criar liga', 'pequeno');
      criarBtn.href = '/criar-liga.html';
      const pubBtn = criar('a', 'Explorar ligas públicas', 'pequeno secundario');
      pubBtn.href = '/ligas.html';
      acoes.append(criarBtn, pubBtn);
      box.appendChild(acoes);
      lista.appendChild(box);
      return;
    }
    ligas.forEach((l) => lista.appendChild(cartao(l)));
  } catch (err) {
    document.getElementById('lista').textContent = '';
    document.getElementById('erro').textContent = err.message;
  }
}

function cartao(l) {
  const div = criar('div', null, 'cartao liga');
  const texto = criar('div', null, 'liga-corpo');
  const titulo = criar('h2', l.nome);
  titulo.appendChild(criar('span', l.souDono ? 'Dono' : 'Participante', 'etiqueta ' + (l.souDono ? 'dono' : 'membro')));
  titulo.appendChild(criar('span', textoStatus[l.status] || l.status, 'etiqueta status-' + l.status));
  texto.append(titulo, criar('p', 'Dono: ' + l.dono.nome, 'info'), criar('p', resumoLiga(l), 'info'));
  if (l.descricao) texto.appendChild(criar('p', l.descricao, 'info info-desc'));

  const acoes = criar('div', null, 'acoes');
  const abrir = criar('a', 'Abrir painel', 'pequeno');
  abrir.href = '/liga/painel.html?id=' + l.id;
  acoes.appendChild(abrir);
  if (l.souDono) {
    const a = criar('a', 'Gerenciar', 'pequeno secundario');
    a.href = '/liga/gerenciar.html?id=' + l.id;
    acoes.appendChild(a);
  } else {
    const b = criar('button', 'Sair da liga', 'pequeno perigo');
    b.type = 'button';
    b.onclick = async () => {
      const ok = await confirmarAcao({
        titulo: 'Sair da liga',
        mensagem: 'Sair da liga "' + l.nome + '"? Seus palpites nela serão apagados.',
        textoConfirmar: 'Sair da liga',
        perigo: true,
      });
      if (!ok) return;
      await comCarregamento(b, 'Saindo...', async () => {
        try { await api.del('/ligas/' + l.id + '/participar'); carregar(); }
        catch (err) { document.getElementById('erro').textContent = err.message; }
      });
    };
    acoes.appendChild(b);
  }
  div.append(texto, acoes);
  return div;
}

carregar();
