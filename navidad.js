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

  // cable en ondas con luces cálidas
  function luces() {
    var ancho = window.innerWidth, ondas = Math.max(2, Math.round(ancho / 260)), paso = ancho / ondas;
    var cable = 'M0 4', focos = '';
    for (var i = 0; i < ondas; i++) {
      var x = i * paso;
      cable += ' Q' + (x + paso / 2) + ' 60 ' + (x + paso) + ' 4';
      for (var k = 1; k < 7; k++) {
        var p = k / 7;
        focos += '<circle class="nv-luz" cx="' + (x + paso * p) + '" cy="' + (8 + 112 * p * (1 - p)) +
          '" r="3.2" style="animation-delay:-' + ((i + k) % 5) * 0.6 + 's"/>';
      }
    }
    return '<svg class="nv-luces"><path d="' + cable + '" fill="none" stroke="#2f4a3a" stroke-width="1.2"/>' + focos + '</svg>';
  }

  // rama de pino con esferas colgando
  function rama(lado) {
    var agujas = ['', ''];
    [[150, 62], [105, 112], [205, 22]].forEach(function (fin) {
      for (var i = 0; i < 34; i++) {
        var p = i / 34, x = fin[0] * p - 6, y = fin[1] * p - 4, largo = 30 - 18 * p;
        var base = Math.atan2(fin[1], fin[0]);
        [-0.75, 0.75].forEach(function (giro, n) {
          agujas[(i + n) % 2] += 'M' + x + ' ' + y + 'l' + Math.cos(base + giro) * largo + ' ' + Math.sin(base + giro) * largo;
        });
      }
    });
    function bola(x, y, r, color) {
      return '<g class="nv-bola"><path d="M' + x + ' 20V' + (y - r) + '" stroke="#c9a45c" stroke-width="1"/>' +
        '<rect x="' + (x - 4) + '" y="' + (y - r - 5) + '" width="8" height="6" rx="1.5" fill="#c9a45c"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>' +
        '<circle cx="' + (x - r * 0.35) + '" cy="' + (y - r * 0.35) + '" r="' + r * 0.22 + '" fill="#fff" opacity=".55"/></g>';
    }
    return '<svg class="nv-rama' + lado + '" viewBox="0 0 240 200">' +
      '<path d="' + agujas[0] + '" stroke="#1f5138" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="' + agujas[1] + '" stroke="#347653" stroke-width="2" stroke-linecap="round"/>' +
      bola(52, 128, 17, '#a8202c') + bola(96, 98, 13, '#d9a93f') + bola(142, 76, 10, '#a8202c') + '</svg>';
  }

  function decorar() {
    var css = crear('link', '', document.head);
    css.rel = 'stylesheet';
    css.href = 'navidad.css';
    css.onload = function () {
      var techo = crear('div', 'nv-techo', document.body);
      var nieve = crear('div', 'nv-nieve', document.body);
      techo.setAttribute('aria-hidden', 'true');
      nieve.setAttribute('aria-hidden', 'true');
      techo.innerHTML = luces() + rama('') + rama(' der');

      var copos = window.innerWidth < 600 ? 14 : 30;
      for (var j = 0; j < copos; j++) {
        var c = crear('span', 'nv-copo', nieve);
        var t = 2 + Math.random() * 3;
        c.style.cssText = 'width:' + t + 'px;height:' + t + 'px;left:' + Math.random() * 100 +
          '%;animation-duration:' + (12 + Math.random() * 12) + 's;animation-delay:-' + Math.random() * 24 + 's';
      }
    };
  }
})();
