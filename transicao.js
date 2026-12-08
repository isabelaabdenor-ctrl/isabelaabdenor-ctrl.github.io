/* Cortina entre páginas: a mesma transição de quando se entra em Design Gráfico pela página inicial.
   Ao sair, a cor do destino sobe cobrindo a tela com o nome da página; ao chegar, a cortina já está
   fechada e sobe revelando a página. Carregado no <head> de todas as páginas do site. */
(function () {
  var EN = /\/en\//.test(location.pathname);
  // página: [nome PT, nome EN, cor de fundo, cor do texto]
  var P = {
    'index': ['Isabela Abdenor', 'Isabela Abdenor', '#161412', '#f2f2f2'],
    'ux': ['UX/UI', 'UX/UI', '#f2f2f2', '#111110'],
    'design': ['Design Gráfico', 'Graphic Design', '#ff4f12', '#161412'],
    'pme': ['PME Máquinas', 'PME Máquinas', '#0363a8', '#ffffff'],
    'minas-mais': ['Minas Mais', 'Minas Mais', '#e3121b', '#ffffff'],
    'eventpay': ['Eventpay', 'Eventpay', '#e0117f', '#ffffff'],
    'zei-eco': ['Zei Eco', 'Zei Eco', '#1859fb', '#ffffff'],
    'g1': ['g1', 'g1', '#c4170c', '#ffffff'],
    'aprova': ['Aprova', 'Aprova', '#111110', '#f2f2f2'],
    'pet': ['Hotel para Pet', 'Pet Hotel', '#111110', '#f2f2f2'],
    'zei': ['Zei', 'Zei', '#111110', '#f2f2f2']
  };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function chave(url) {
    var m = url.pathname.match(/([\w-]+)\.html$/);
    if (!m) return /\/(en\/)?$/.test(url.pathname) ? 'index' : null;
    return P[m[1]] ? m[1] : null;
  }
  function dados(k, en) { var p = P[k]; return { nome: en ? p[1] : p[0], cor: p[2], tinta: p[3] }; }

  var css = '.cortina-pg{position:fixed;inset:0;z-index:2147483000;pointer-events:none;display:grid;place-items:center;background:var(--cor);clip-path:inset(100% 0 0 0)}'
    + '.cortina-pg p{margin:0;padding:0 4vw;overflow:hidden;text-align:center;font-family:"Archivo",Arial,sans-serif;font-weight:900;font-stretch:115%;font-size:clamp(3rem,12vw,12rem);line-height:.9;letter-spacing:-.045em;color:var(--tinta)}'
    + '.cortina-pg p span{display:block;transform:translateY(110%)}'
    + '.cortina-pg.vai{transition:clip-path 1s cubic-bezier(.76,0,.24,1) .25s;clip-path:inset(0 0 0 0)}'
    + '.cortina-pg.vai p span{transition:transform .9s cubic-bezier(.2,.8,.2,1) .75s;transform:none}'
    + '.cortina-pg.chegou{clip-path:inset(0 0 0 0)}.cortina-pg.chegou p span{transform:none}'
    + '.cortina-pg.abre{transition:clip-path 1s cubic-bezier(.76,0,.24,1) .15s;clip-path:inset(0 0 100% 0)}'
    + '.cortina-pg.abre p span{transition:transform .7s cubic-bezier(.7,0,.84,0);transform:translateY(-110%)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (!document.querySelector('link[href*="family=Archivo"]')) {
    var f = document.createElement('link'); f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@115,900&display=swap'; document.head.appendChild(f);
  }

  function cria(d) {
    var c = document.createElement('div'); c.className = 'cortina-pg'; c.setAttribute('aria-hidden', 'true');
    c.style.setProperty('--cor', d.cor); c.style.setProperty('--tinta', d.tinta);
    var p = document.createElement('p'), s = document.createElement('span'); s.textContent = d.nome; p.appendChild(s); c.appendChild(p);
    return c;
  }

  // ---- chegada: a cortina que subiu na página anterior está fechada aqui e se abre
  var veio = null;
  try {
    veio = JSON.parse(sessionStorage.getItem('cortina-pg') || 'null');
    var antiga = sessionStorage.getItem('veio-da-entrada');   // a página inicial guarda só ux/gd
    if (!veio && antiga) veio = dados(antiga === 'ux' ? 'ux' : 'design', EN);
    sessionStorage.removeItem('cortina-pg'); sessionStorage.removeItem('veio-da-entrada');
  } catch (e) {}
  if (veio && !calmo) {
    // até a cortina entrar no corpo da página, a tela fica na cor dela (sem piscar a página por baixo)
    var cobre = document.createElement('style');
    cobre.textContent = 'html{background:' + veio.cor + '!important}html body{visibility:hidden}';
    document.head.appendChild(cobre);
    var ch = cria(veio); ch.classList.add('chegou');
    var poe = function () {
      document.body.appendChild(ch); ch.style.visibility = 'visible'; cobre.remove();
      requestAnimationFrame(function () { requestAnimationFrame(function () { ch.classList.add('abre'); }); });
      setTimeout(function () { ch.remove(); }, 1600);
    };
    if (document.body) poe(); else document.addEventListener('DOMContentLoaded', poe);
  }

  // ---- saída: ao clicar num link para outra página do site
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('hreflang')) return;
    var url; try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return;            // mesma página (âncora ou idioma igual)
    var k = chave(url); if (!k) return;
    var enDestino = /\/en\//.test(url.pathname);
    if (enDestino !== EN) return;                                // troca de idioma: sem cortina
    var d = dados(k, enDestino);
    e.preventDefault();
    try { sessionStorage.setItem('cortina-pg', JSON.stringify(d)); } catch (err) {}
    if (calmo) { location.href = url.href; return; }
    var c = cria(d); document.body.appendChild(c);
    requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('vai'); }); });
    setTimeout(function () { location.href = url.href; }, 1900);
  });
  addEventListener('pageshow', function (ev) {
    if (ev.persisted) document.querySelectorAll('.cortina-pg').forEach(function (c) { c.remove(); });
  });
})();
