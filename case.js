  // moldura de iPhone moderno em volta de cada tela (telas soltas, tela lado a lado e o comparador antes/depois)
  document.querySelectorAll('.screens li > img, .split > img, .compare-frame').forEach(el => {
    if (el.closest('.iph')) return;
    const w = document.createElement('span'); w.className = 'iph';
    el.parentNode.insertBefore(w, el); w.appendChild(el);
    const raiz = location.pathname.includes('/en/') ? '../' : '';
    w.insertAdjacentHTML('beforeend', `<img class="moldura" src="${raiz}img/ux-cenas/iphone-moldura.webp" alt="">`);
  });

  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // antes e depois: a barra move o recorte da proposta
  document.querySelectorAll('.compare-frame').forEach(frame => {
    const range = frame.querySelector('input');
    const set = () => frame.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', set);
    set();
  });

  // blocos aparecem ao rolar
  const blocos = document.querySelectorAll('.doc section > *, .next, .contact');
  blocos.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  blocos.forEach(el => io.observe(el));

  // índice lateral marca a parte que está sendo lida
  const links = [...document.querySelectorAll('.toc a')];
  const partes = links.map(a => document.querySelector(a.getAttribute('href')));
  const marcarParte = () => {
    let atual = partes[0];
    partes.forEach(p => { if (p.getBoundingClientRect().top < innerHeight * .35) atual = p; });
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + atual.id));
  };

  // a barra ganha uma linha quando a página rola
  const bar = document.querySelector('.bar');
  const aoRolar = () => { bar.classList.toggle('scrolled', scrollY > 8); marcarParte(); };
  addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  // ---------- movimentos sutis (mesma linguagem da página de UX/UI) ----------

  // linha de progresso da leitura, na cor do case
  const prog = document.createElement('div');
  prog.className = 'progress'; prog.setAttribute('aria-hidden', 'true');
  document.body.prepend(prog);
  const progresso = () => prog.style.setProperty('--p', (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
  addEventListener('scroll', progresso, { passive: true }); progresso();

  // título do case e títulos das seções sobem palavra por palavra, por trás de uma máscara
  document.querySelectorAll('.case-top h1, .doc h2').forEach(h => {
    let k = 0;
    const embrulhar = el => [...el.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const l = document.createElement('span'); l.className = 'l';
          const i = document.createElement('span'); i.textContent = t; i.style.setProperty('--k', k++);
          l.append(i); frag.append(l);
        });
        n.replaceWith(frag);
      } else embrulhar(n);
    });
    h.setAttribute('aria-label', h.textContent);
    embrulhar(h);
    h.classList.add('mask');
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { h.classList.add('in'); o.disconnect(); } }), { threshold: .2 }).observe(h);
  });

  // números do topo contam até o valor (só os que são número simples)
  if (!calmo) {
    document.querySelectorAll('.numbers b').forEach(b => {
      const txt = b.textContent.trim();
      if (!/^\d+$/.test(txt)) return;
      const alvo = +txt;
      new IntersectionObserver((es, o) => es.forEach(e => {
        if (!e.isIntersecting) return; o.disconnect();
        const t0 = performance.now();
        const passo = t => { const k = Math.min(1, (t - t0) / 1100); b.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(passo); };
        b.textContent = '0'; requestAnimationFrame(passo);
      }), { threshold: .6 }).observe(b);
    });
  }

  // imagens grandes abrem de baixo para cima e assentam
  document.querySelectorAll('.cover, .figure, .screens, .split, .compare').forEach(el => el.classList.add('abre'));

  // texto que rola ao passar o mouse nos links do topo e nos botões
  document.querySelectorAll('.bar nav a, .btn').forEach(el => {
    if (el.children.length) return;
    const t = el.textContent.trim();
    el.setAttribute('aria-label', t);
    el.innerHTML = '<span class="roll" aria-hidden="true"><span></span><span></span></span>';
    el.querySelectorAll('.roll > span').forEach(s => { s.textContent = t; });
  });

  // ---------- abertura do case: painel na cor do case com o nome, depois sobe ----------
  (function () {
    if (calmo) return;
    const h1 = document.querySelector('.case-top h1'), tag = document.querySelector('.case-top .seal');
    if (!h1) return;
    const ab = document.createElement('div');
    ab.className = 'abertura'; ab.setAttribute('aria-hidden', 'true');
    ab.innerHTML = '<svg class="" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gAg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".1" stop-color="#fff"/><stop offset=".34" stop-color="#fff" stop-opacity=".62"/><stop offset=".58" stop-color="#fff" stop-opacity=".22"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="gA" x="0" y="0" width="1600" height="1000" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="7" result="r"/><feColorMatrix in="r" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="ra"/><feComposite in="SourceGraphic" in2="ra" operator="arithmetic" k1="0" k2="1.05" k3="-.62" k4=".14" result="m"/><feComponentTransfer in="m" result="p"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer><feFlood flood-color="#ff4f12"/><feComposite in2="p" operator="in"/></filter></defs><g filter="url(#gA)"><g class="giro"><g class="forma"><rect style="--a:-74deg; animation-delay:0.10s, -0.0s" x="760" y="40" width="200" height="1320" rx="100" fill="url(#gAg)"/></g><g class="forma"><rect style="--a:-60deg; animation-delay:0.18s, -1.2s" x="760" y="30" width="200" height="1330" rx="100" fill="url(#gAg)"/></g><g class="forma"><rect style="--a:-46deg; animation-delay:0.26s, -2.4s" x="760" y="20" width="200" height="1340" rx="100" fill="url(#gAg)"/></g><g class="forma"><rect style="--a:-32deg; animation-delay:0.34s, -3.6s" x="760" y="10" width="200" height="1350" rx="100" fill="url(#gAg)"/></g><g class="forma"><rect style="--a:-18deg; animation-delay:0.42s, -4.8s" x="760" y="0" width="200" height="1360" rx="100" fill="url(#gAg)"/></g><g class="forma"><rect style="--a:-4deg; animation-delay:0.50s, -6.0s" x="760" y="-10" width="200" height="1370" rx="100" fill="url(#gAg)"/></g><g class="forma"><rect style="--a:10deg; animation-delay:0.58s, -7.2s" x="760" y="-20" width="200" height="1380" rx="100" fill="url(#gAg)"/></g></g></g></svg><small><span></span></small><b><span></span></b>';
    ab.querySelector('small span').textContent = tag ? tag.textContent.trim() : '';
    ab.querySelector('b span').textContent = h1.getAttribute('aria-label') || h1.textContent.trim();
    document.body.append(ab);
    document.documentElement.classList.add('abrindo');
    setTimeout(() => { ab.classList.add('sai'); document.documentElement.classList.remove('abrindo'); }, 1900);
    setTimeout(() => ab.remove(), 3000);
    ab.addEventListener('click', () => { ab.classList.add('sai'); document.documentElement.classList.remove('abrindo'); });
  })();
