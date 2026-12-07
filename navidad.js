// Decoración navideña: se prende o apaga desde data/navidad.json
(function () {
  fetch('data/navidad.json', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (cfg) { if (cfg.activa) decorar(); })
    .catch(function () {});

  function crear(tag, clase, padre) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    padre.appendChild(el);
    return el;
  }

  function decorar() {
    var css = crear('link', '', document.head);
    css.rel = 'stylesheet';
    css.href = 'navidad.css';
    css.onload = function () {
      var capa = crear('div', 'nv-capa', document.body);
      capa.setAttribute('aria-hidden', 'true');

      var luces = crear('div', 'nv-luces', capa);
      var colores = ['#e5484d', '#f7b733', '#3fb97f', '#fff1c9'];
      var total = Math.floor(window.innerWidth / 38);
      for (var i = 0; i < total; i++) {
        crear('i', '', luces).style.setProperty('--c', colores[i % 4]);
      }

      var copos = window.innerWidth < 600 ? 18 : 40;
      for (var j = 0; j < copos; j++) {
        var c = crear('span', 'nv-copo', capa);
        var t = 3 + Math.random() * 4;
        c.style.cssText = 'width:' + t + 'px;height:' + t + 'px;left:' + Math.random() * 100 +
          '%;animation-duration:' + (9 + Math.random() * 10) + 's;animation-delay:-' + Math.random() * 19 + 's';
      }

      crear('div', 'nv-saludo', document.body).textContent = '🎄 ¡Felices fiestas!';
    };
  }
})();
