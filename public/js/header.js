(function () {
  const usuario = sessao.usuario();
  const h = document.createElement('header');
  const hInner = document.createElement('div');
  hInner.className = 'header-inner';

  const logo = document.createElement('img');
  logo.src = '/img/logo.png?v=2';
  logo.alt = 'ReiDoPlacar';
  const inicio = document.createElement('a');
  inicio.href = '/minhas-ligas.html';
  inicio.className = 'logo-link';
  inicio.appendChild(logo);

  const espaco = document.createElement('span');
  espaco.className = 'espaco';
  const nome = document.createElement('a');
  nome.href = '/perfil.html';
  nome.className = 'btn-usuario';
  nome.title = 'Ver meu perfil';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '17');
  svg.setAttribute('height', '17');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');
  const cabeca = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  cabeca.setAttribute('cx', '12');
  cabeca.setAttribute('cy', '8');
  cabeca.setAttribute('r', '4');
  const ombros = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  ombros.setAttribute('d', 'M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z');
  svg.append(cabeca, ombros);
  const texto = document.createElement('span');
  texto.textContent = usuario ? usuario.nome : '';
  nome.append(svg, texto);

  const sair = document.createElement('button');
  sair.className = 'btn-sair';
  sair.type = 'button';
  sair.textContent = 'Sair';
  sair.onclick = () => { sessao.sair(); location.href = '/index.html'; };

  hInner.append(inicio, espaco, nome, sair);
  h.appendChild(hInner);

  const menu = document.createElement('nav');
  menu.className = 'menu';
  menu.setAttribute('aria-label', 'Navegação principal');
  const menuInner = document.createElement('div');
  menuInner.className = 'menu-inner';
  [['Minhas ligas', '/minhas-ligas.html'], ['Ligas públicas', '/ligas.html'], ['Criar liga', '/criar-liga.html']]
    .forEach(([rotulo, url]) => {
      const a = document.createElement('a');
      a.href = url;
      a.textContent = rotulo;
      if (location.pathname === url) a.className = 'ativa';
      menuInner.appendChild(a);
    });
  menu.appendChild(menuInner);

  document.body.prepend(menu);
  document.body.prepend(h);
})();
