/* Esconde a barra do link: tela cheia no primeiro toque (o navegador exige um toque) */
(function () {
  var raiz = document.documentElement;
  var instalado = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  function telaCheia() {
    if (instalado || document.fullscreenElement || document.webkitFullscreenElement) return;
    var pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
    if (!pedir) return; /* iPhone: usar "Adicionar à Tela de Início" */
    try {
      var p = pedir.call(raiz, { navigationUI: 'hide' });
      if (p && p.then) p.then(function () {
        var o = screen.orientation;
        if (o && o.lock) o.lock('landscape').catch(function () {});
      }).catch(function () {});
    } catch (e) {}
  }
  ['porta', 'jogar', 'voltar'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', telaCheia);
  });
})();
