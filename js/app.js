(() => {
  const body = document.body;
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.site-menu-toggle');
  const enlaces = [...document.querySelectorAll('.site-navbar .menu a')];

  // scroll con inercia (si lenis no carga, queda el scroll normal)
  const quiereMenosMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lenis = window.Lenis && !quiereMenosMovimiento
    ? new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, autoRaf: true })
    : null;

  const irA = (destino) => {
    if (lenis) lenis.scrollTo(destino, { duration: 1.2 });
  };

  // menú
  const menu = (abrir) => {
    if (lenis) abrir ? lenis.stop() : lenis.start();
    body.classList.toggle('menu-open', abrir);
    toggle.classList.toggle('open', abrir);
    toggle.setAttribute('aria-expanded', abrir);
    toggle.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
  };
  const menuAbierto = () => body.classList.contains('menu-open');

  toggle.addEventListener('click', () => menu(!menuAbierto()));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuAbierto()) {
      menu(false);
      toggle.focus();
    }
  });

  // links internos: cierran menú / modal y el scroll lo hace el css
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;

    if (menuAbierto()) menu(false);
    const dlg = a.closest('dialog');
    if (dlg) {
      dlg.close();
      if (lenis) lenis.start();
    }

    if (lenis) {
      const destino = a.hash === '#top' ? 0 : document.querySelector(a.hash);
      if (destino === null) return;
      e.preventDefault();
      irA(destino);
      history.replaceState(null, '', a.hash === '#top' ? location.pathname + location.search : a.hash);
    } else if (a.hash === '#top') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      history.replaceState(null, '', location.pathname + location.search);
    }
  });

  // header con fondo al bajar
  let esperando = false;
  const alScrollear = () => {
    if (esperando) return;
    esperando = true;
    requestAnimationFrame(() => {
      header.classList.toggle('scrolled', window.scrollY > 60);
      esperando = false;
    });
  };
  window.addEventListener('scroll', alScrollear, { passive: true });
  alScrollear();

  // link activo según la sección visible
  const porSeccion = new Map();
  enlaces.forEach((a) => {
    const sec = a.hash === '#top' ? document.querySelector('.site-hero') : document.querySelector(a.hash);
    if (sec) porSeccion.set(sec, a.parentElement);
  });
  const spy = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      enlaces.forEach((a) => a.parentElement.classList.remove('active'));
      porSeccion.get(en.target).classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  porSeccion.forEach((_, sec) => spy.observe(sec));

  // aparecer al hacer scroll
  const reveal = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('visible');
      reveal.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

  // cerrar dialogs (botón x o click en el fondo)
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('close', () => lenis && lenis.start());
    d.querySelector('.cerrar').addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  });

  // detalle de habitación
  const detalle = document.getElementById('detalle');
  document.querySelectorAll('.js-detalle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hab = btn.closest('.site-block-half');
      const foto = hab.querySelector('.image img');
      detalle.querySelector('.detalle-foto').src = foto.currentSrc || foto.src;
      detalle.querySelector('.detalle-foto').alt = foto.alt;
      detalle.querySelector('h3').textContent = hab.querySelector('h2').textContent;
      detalle.querySelector('.detalle-desc').textContent = hab.querySelector('.text p').textContent;
      detalle.querySelector('.detalle-cap').textContent = hab.dataset.capacidad || '';
      lenis && lenis.stop();
      detalle.showModal();
    });
  });

  // visor de fotos
  const visor = document.getElementById('visor');
  const fotos = [...document.querySelectorAll('.gallery-grid a')];
  const imgVisor = visor.querySelector('img');
  const pie = visor.querySelector('figcaption');
  let actual = 0;

  const mostrar = (i) => {
    actual = (i + fotos.length) % fotos.length;
    const a = fotos[actual];
    imgVisor.src = a.href;
    imgVisor.alt = a.dataset.caption || '';
    pie.textContent = `${a.dataset.caption || ''} (${actual + 1}/${fotos.length})`;
    // precarga la siguiente
    new Image().src = fotos[(actual + 1) % fotos.length].href;
  };

  fotos.forEach((a, i) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      mostrar(i);
      lenis && lenis.stop();
      visor.showModal();
    });
  });
  visor.querySelector('.ant').addEventListener('click', () => mostrar(actual - 1));
  visor.querySelector('.sig').addEventListener('click', () => mostrar(actual + 1));
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
  });

  const anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();
})();
