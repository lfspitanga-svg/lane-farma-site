// Lane Farma — interações do site

// Menu mobile
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => nav.classList.toggle('aberto'));
  nav.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => nav.classList.remove('aberto'))
  );
}

// Busca de doenças — autocomplete que aparece embaixo da barra
const buscaInput = document.querySelector('#busca-doenca');
const buscaLista = document.querySelector('#busca-resultados');

if (buscaInput && buscaLista) {
  // tira acentos pra busca ficar tolerante ("hipertensao" acha "hipertensão")
  const normalizar = t => (t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

  // monta o índice a partir dos próprios cards da página (fonte única)
  const itens = Array.from(document.querySelectorAll('a.card-doenca')).map(card => ({
    href: card.getAttribute('href'),
    nome: (card.querySelector('h3')?.textContent || '').trim(),
    emoji: (card.querySelector('.card-icone')?.textContent || '').trim(),
    chave: normalizar((card.dataset.busca || '') + ' ' + (card.querySelector('h3')?.textContent || ''))
  }));

  let ativo = -1;

  const fechar = () => { buscaLista.hidden = true; buscaLista.innerHTML = ''; ativo = -1; };

  const render = termo => {
    const t = normalizar(termo).trim();
    if (!t) { fechar(); return; }

    const achados = itens.filter(i => i.chave.includes(t)).slice(0, 8);
    ativo = -1;

    if (achados.length === 0) {
      buscaLista.innerHTML = '<li class="busca-vazio">Nenhuma condição encontrada</li>';
      buscaLista.hidden = false;
      return;
    }

    buscaLista.innerHTML = achados.map(i =>
      `<li><a href="${i.href}"><span class="emo">${i.emoji}</span> ${i.nome}</a></li>`
    ).join('');
    buscaLista.hidden = false;
  };

  buscaInput.addEventListener('input', e => render(e.target.value));

  // teclado: setas pra navegar, Enter pra abrir, Esc pra fechar
  buscaInput.addEventListener('keydown', e => {
    const links = Array.from(buscaLista.querySelectorAll('a'));
    if (e.key === 'Escape') { fechar(); return; }
    if (!links.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); ativo = (ativo + 1) % links.length; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); ativo = (ativo - 1 + links.length) % links.length; }
    else if (e.key === 'Enter') {
      if (ativo >= 0) { e.preventDefault(); window.location.href = links[ativo].href; }
      else if (links.length === 1) { e.preventDefault(); window.location.href = links[0].href; }
      return;
    } else { return; }
    links.forEach((l, idx) => l.classList.toggle('ativo', idx === ativo));
  });

  // fecha ao clicar fora
  document.addEventListener('click', e => {
    if (!e.target.closest('.busca-wrap')) fechar();
  });
}
