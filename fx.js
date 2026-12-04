/* Garantia: todo bloco que já entrou ou passou pela tela aparece, mesmo com rolagem muito rápida ou pulo pelo índice. */
(function () {
  const revelar = () => {
    const h = innerHeight;
    document.querySelectorAll('.reveal:not(.in), .wordmark:not(.in), .mask:not(.in), .head:not(.in)').forEach(el => {
      if (el.getBoundingClientRect().top < h * .95) el.classList.add('in');
    });
  };
  let pedido = false;
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; revelar(); }); } }, { passive: true });
  addEventListener('load', () => setTimeout(revelar, 600));
  addEventListener('hashchange', () => setTimeout(revelar, 400));
})();

/* Nome gigante do rodapé sempre cabe na largura: diminui até não cortar (depois que as fontes carregam e ao redimensionar). */
(function () {
  const ajustar = () => document.querySelectorAll('.wordmark').forEach(el => {
    el.style.fontSize = '';
    let tam = parseFloat(getComputedStyle(el).fontSize), voltas = 0;
    while (el.scrollWidth > el.clientWidth + 1 && voltas++ < 60) { tam *= .97; el.style.fontSize = tam.toFixed(1) + 'px'; }
  });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(ajustar);
  addEventListener('load', ajustar);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(ajustar, 120); });
})();

/* Textos sem palavra sozinha na última linha (reforço para navegadores antigos):
   junta a última palavra à anterior com um espaço que não quebra. */
(function () {
  const sel = 'p, li, dd, h1, h2, h3, h4, .desc, .meta, .lead, .sub, .texto, figcaption, blockquote';
  document.querySelectorAll(sel).forEach(el => {
    if (el.closest('svg, script, style, .marquee, .reel')) return;
    if ((el.textContent || '').trim().split(/\s+/).length < 4) return;
    const textos = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) textos.push(w.currentNode);
    for (let i = textos.length - 1; i >= 0; i--) {
      const t = textos[i], v = t.nodeValue;
      const m = v.match(/^([\s\S]*\S)([ \t\n]+)(\S{1,14}\s*)$/);
      if (m) { t.nodeValue = m[1] + '\u00a0' + m[3]; break; }
      if (/\S/.test(v) && /\s\S/.test(v) === false && i < textos.length - 1) continue;
    }
  });
})();

/* Efeitos comuns a todas as páginas do portfólio:
   1. cortina escura ao trocar de página (sai cobrindo, a próxima abre descobrindo);
   2. rolagem suave com inércia (biblioteca Lenis), só em computador com mouse.
   Tudo desligado para quem pede menos movimento no aparelho. */

(function () {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calmo) return;

  // ---------- cortina ----------
  const css = document.createElement('style');
  css.textContent = `
    .fx-cortina { position: fixed; inset: 0; z-index: 90; pointer-events: none; background: #111110;
      transform: translateY(100%); border-radius: 50% 50% 0 0 / 14vh 14vh 0 0; }
    .fx-cortina.cobre { transform: none; border-radius: 0; transition: transform .7s cubic-bezier(.76, 0, .24, 1), border-radius .7s cubic-bezier(.76, 0, .24, 1); }
    .fx-cortina.abre { transform: translateY(-100%); border-radius: 0 0 50% 50% / 0 0 14vh 14vh; transition: transform .9s cubic-bezier(.76, 0, .24, 1) .05s, border-radius .9s cubic-bezier(.76, 0, .24, 1) .05s; }
    .fx-cortina.sem { transition: none; }
    html.lenis, html.lenis body { height: auto; }
    .lenis.lenis-smooth { scroll-behavior: auto !important; }
    .lenis.lenis-stopped { overflow: hidden; }`;
  document.head.append(css);

  const cortina = document.createElement('div');
  cortina.className = 'fx-cortina';
  cortina.setAttribute('aria-hidden', 'true');
  document.body.append(cortina);

  // chegando de outra página do site: começa coberta e abre
  let veio = false;
  try { veio = sessionStorage.getItem('fx-troca') === '1'; sessionStorage.removeItem('fx-troca'); } catch (e) {}
  if (veio) {
    cortina.classList.add('sem', 'cobre');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      cortina.classList.remove('sem', 'cobre');
      cortina.classList.add('abre');
    }));
  }

  // saindo para outra página do site: cobre e depois navega
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.protocol !== location.protocol || url.host !== location.host) return;
    if (!/\.html$|\/$/.test(url.pathname)) return;                       // só páginas, não PDFs
    if (url.pathname === location.pathname && url.hash) return;          // âncora na mesma página
    e.preventDefault();
    try { sessionStorage.setItem('fx-troca', '1'); } catch (err) {}
    cortina.classList.remove('abre', 'sem');
    cortina.classList.add('cobre');
    setTimeout(() => { location.href = url.href; }, 650);
  });
  // voltando pelo botão "voltar" do navegador: não deixar a tela coberta
  addEventListener('pageshow', ev => { if (ev.persisted) cortina.className = 'fx-cortina'; });

  // ---------- rolagem suave ----------
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const s = document.createElement('script');
  s.src = 'https://unpkg.com/lenis@1.1.13/dist/lenis.min.js';
  s.onload = () => {
    if (typeof Lenis !== 'function') return;
    const lenis = new Lenis({ lerp: .1, wheelMultiplier: 1 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    // links para seções da mesma página também deslizam
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      const alvo = document.querySelector(a.getAttribute('href'));
      if (!alvo) return;
      e.preventDefault();
      lenis.scrollTo(alvo, { offset: -72 });
    });
    window.fxLenis = lenis;
  };
  document.head.append(s);
})();
