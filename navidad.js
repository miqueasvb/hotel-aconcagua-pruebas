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

  // estrella y esfera colgando en cada sección después del inicio
  function adornarSecciones() {
    var svg = '<svg viewBox="0 0 96 150" width="100%" height="100%">' +
      '<g class="nv-bola"><path d="M28 0V82" stroke="#c9a45c"/>' +
      '<path d="M28 80l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="#d9a93f"/></g>' +
      '<g class="nv-bola" style="animation-delay:-2s"><path d="M68 0V45" stroke="#c9a45c"/>' +
      '<rect x="64" y="42" width="8" height="6" rx="1.5" fill="#c9a45c"/>' +
      '<circle cx="68" cy="62" r="15" fill="#a8202c"/><circle cx="63" cy="57" r="3.5" fill="#fff" opacity=".55"/></g></svg>';

    var mirar = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        e.target.querySelector('.nv-colgante').classList.toggle('visible', e.isIntersecting);
      });
    });

    var secciones = Array.prototype.filter.call(document.querySelectorAll('section'), function (s) {
      return s.id !== 'inicio';
    });
    secciones.forEach(function (sec, i) {
      if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
      var ad = crear('div', 'nv-colgante' + (i % 2 ? ' izq' : ''), sec);
      ad.setAttribute('aria-hidden', 'true');
      ad.innerHTML = svg;
      mirar.observe(sec);
    });
  }

  function gorroYArbol() {
    // el gorrito va sobre la H del título de bienvenida
    var titulo = document.querySelector('.bienvenida h2');
    if (titulo) {
      var texto = titulo.textContent.trim();
      titulo.textContent = texto.slice(1);
      var letra = document.createElement('span');
      letra.className = 'nv-letra';
      letra.textContent = texto.charAt(0);
      titulo.insertBefore(letra, titulo.firstChild);
      // la primera palabra no se parte entre la H y el resto
      var palabra = document.createElement('span');
      palabra.style.whiteSpace = 'nowrap';
      var resto = titulo.lastChild, corte = (resto.textContent + ' ').indexOf(' ');
      titulo.insertBefore(palabra, letra);
      palabra.appendChild(letra);
      palabra.appendChild(document.createTextNode(resto.textContent.slice(0, corte)));
      resto.textContent = resto.textContent.slice(corte);
      letra.insertAdjacentHTML('beforeend', '<svg class="nv-gorro" viewBox="0 0 120 100" aria-hidden="true">' +
        '<path d="M18 76C24 38 48 10 72 12c22 2 32 22 34 44-10-12-18-16-24-14 8 10 11 22 12 34z" fill="#b51f2e"/>' +
        '<path d="M72 12c22 2 32 22 34 44-10-12-18-16-24-14-2-14-8-24-10-30z" fill="#8f1724"/>' +
        '<rect x="10" y="70" width="92" height="22" rx="11" fill="#fff" stroke="#ddd"/>' +
        '<circle cx="106" cy="59" r="11" fill="#fff" stroke="#ddd"/></svg>');
    }

    var franja = document.querySelector('.cta-reserva');
    if (franja) {
      var luz = [[50, 52], [68, 70], [38, 88], [60, 100], [82, 112], [30, 120], [55, 128]].map(function (p, i) {
        return '<circle class="nv-luz" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" style="animation-delay:-' + i * 0.4 + 's"/>';
      }).join('');
      franja.insertAdjacentHTML('beforeend', '<svg class="nv-arbol" viewBox="0 0 120 160" aria-hidden="true">' +
        '<rect x="52" y="134" width="16" height="16" fill="#6b4426"/><rect x="40" y="148" width="40" height="12" rx="2" fill="#a8202c"/>' +
        '<path d="M60 18L90 64H76l26 36H86l26 38H8l26-38H18l26-36H30z" fill="#23603f" stroke="#c9a45c" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M60 2l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="#f2c14e"/>' + luz + '</svg>');
    }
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

      adornarSecciones();
      gorroYArbol();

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
