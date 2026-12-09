// Talleres Terol – interacciones de la web
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menú en móvil
  var boton = document.querySelector('.boton-menu');
  var menu = document.getElementById('menu');
  if (boton && menu) {
    boton.addEventListener('click', function () {
      var abierto = menu.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
  }

  // Antes y después por fases
  document.querySelectorAll('[data-fases]').forEach(function (bloque) {
    var botones = bloque.querySelectorAll('.fases button');
    var fotos = bloque.querySelectorAll('.visor img');
    var etiqueta = bloque.querySelector('.visor .pastilla');
    var actual = fotos.length - 1, tocado = false;
    function mostrar(i) {
      actual = i;
      fotos.forEach(function (f, n) { f.classList.toggle('activa', n === i); });
      botones.forEach(function (b, n) { b.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
      if (etiqueta) etiqueta.textContent = botones[i].textContent;
    }
    botones.forEach(function (b, n) { b.addEventListener('click', function () { tocado = true; mostrar(n); }); });
    mostrar(actual);
    if (!reduce) setInterval(function () { if (!tocado) mostrar((actual + 1) % fotos.length); }, 4500);
  });

  // Galería que avanza sola
  document.querySelectorAll('[data-galeria]').forEach(function (g) {
    var pista = g.querySelector('.galeria__pista');
    var items = pista.children.length;
    var contador = g.querySelector('[data-contador]');
    var barra = g.querySelector('.progreso span');
    var i = 0, pausa = false;
    function porVista() { return window.innerWidth <= 640 ? 1 : window.innerWidth <= 1024 ? 2 : 3; }
    function pasos() { return Math.max(1, items - porVista() + 1); }
    function ir(n) {
      var total = pasos();
      i = (n + total) % total;
      pista.style.transform = 'translateX(-' + (i * 100 / porVista()) + '%)';
      if (contador) contador.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
      if (barra) barra.style.width = ((i + 1) * 100 / total) + '%';
    }
    g.querySelector('[data-anterior]').addEventListener('click', function () { ir(i - 1); });
    g.querySelector('[data-siguiente]').addEventListener('click', function () { ir(i + 1); });
    g.addEventListener('mouseenter', function () { pausa = true; });
    g.addEventListener('mouseleave', function () { pausa = false; });
    window.addEventListener('resize', function () { ir(i); });
    ir(0);
    if (!reduce) setInterval(function () { if (!pausa) ir(i + 1); }, 4500);
  });

  // Filtros de trabajos
  var filtros = document.querySelectorAll('.filtros button');
  if (filtros.length) {
    var figuras = document.querySelectorAll('.rejilla-trabajos figure');
    var contadorFotos = document.querySelector('[data-mostradas]');
    filtros.forEach(function (b) {
      b.addEventListener('click', function () {
        var cat = b.dataset.cat, vistas = 0;
        filtros.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        figuras.forEach(function (f) {
          var ver = cat === 'todos' || f.dataset.cat === cat;
          f.hidden = !ver; if (ver) vistas++;
        });
        if (contadorFotos) contadorFotos.textContent = vistas + ' fotos';
      });
    });
  }

  // Vista previa de las fotos del presupuesto
  document.querySelectorAll('.subida input[type="file"]').forEach(function (input) {
    input.addEventListener('change', function () {
      var label = input.closest('label');
      var previa = label.querySelector('img');
      if (!input.files || !input.files[0]) return;
      if (!previa) { previa = document.createElement('img'); previa.alt = ''; label.appendChild(previa); }
      previa.src = URL.createObjectURL(input.files[0]);
    });
  });
})();

// Presupuesto: reduce las fotos del móvil antes de enviarlas (máx. 1600 px) para no pasar el límite de tamaño del envío
(function () {
  var form = document.querySelector('form[name="presupuesto"]');
  if (!form || !window.FormData || !window.fetch || !HTMLCanvasElement.prototype.toBlob) return;
  function reducir(file) {
    return new Promise(function (ok) {
      if (!file || !file.size || !/^image\//.test(file.type)) return ok(file);
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var max = 1600, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { ok(b ? new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file); }, 'image/jpeg', 0.82);
      };
      im.onerror = function () { URL.revokeObjectURL(url); ok(file); };
      im.src = url;
    });
  }
  var enviando = false;
  form.addEventListener('submit', function (e) {
    if (enviando) return;
    e.preventDefault();
    var boton = form.querySelector('[type="submit"]');
    if (boton) { boton.disabled = true; boton.textContent = 'Enviando…'; }
    var datos = new FormData(form), campos = form.querySelectorAll('input[type="file"]');
    Promise.all(Array.prototype.map.call(campos, function (i) { return reducir(i.files[0]).then(function (f) { if (f) datos.set(i.name, f); }); }))
      .then(function () { return fetch('/', { method: 'POST', body: datos }); })
      .then(function (r) { if (!r.ok) throw new Error(r.status); location.href = form.getAttribute('action') || 'gracias.html'; })
      .catch(function () { enviando = true; form.submit(); });
  });
})();

// Submenú de servicios, cierre del menú móvil y año del pie
(function () {
  document.querySelectorAll('.submenu').forEach(function (sub) {
    var boton = sub.querySelector('.submenu__boton');
    boton.addEventListener('click', function () {
      var abierto = sub.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!sub.contains(e.target)) { sub.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); }
    });
    sub.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { sub.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); boton.focus(); }
    });
  });
  var menu = document.getElementById('menu'), botonMenu = document.querySelector('.boton-menu');
  if (menu) menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      menu.classList.remove('abierto');
      if (botonMenu) botonMenu.setAttribute('aria-expanded', 'false');
    });
  });
  document.querySelectorAll('[data-anio]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();

// Movimiento: fotos de portada, frase que rota, cifras que cuentan, antes/después y aparición al hacer scroll
(function () {
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var observa = 'IntersectionObserver' in window;

  // Fotos de portada que se van cambiando
  var portada = document.querySelector('.portada__fotos');
  if (portada) {
    var fotos = portada.querySelectorAll('img');
    var puntos = document.querySelectorAll('.portada__puntos button');
    var actual = 0, reloj;
    var ver = function (n) {
      actual = (n + fotos.length) % fotos.length;
      fotos.forEach(function (f, k) { f.classList.toggle('activa', k === actual); });
      puntos.forEach(function (p, k) { p.setAttribute('aria-pressed', k === actual ? 'true' : 'false'); });
    };
    var arrancar = function () {
      if (quieto) return;
      clearInterval(reloj);
      reloj = setInterval(function () { ver(actual + 1); }, 6000);
    };
    puntos.forEach(function (p, k) { p.addEventListener('click', function () { ver(k); arrancar(); }); });
    arrancar();
  }

  // Frase que rota bajo el titular
  var rota = document.querySelectorAll('.rota span');
  if (rota.length > 1 && !quieto) {
    var r = 0;
    setInterval(function () {
      rota.forEach(function (x) { x.classList.remove('sale'); });
      rota[r].classList.remove('activa'); rota[r].classList.add('sale');
      r = (r + 1) % rota.length;
      rota[r].classList.add('activa');
    }, 2400);
  }

  // Cifras que cuentan al aparecer en pantalla
  var cifras = document.querySelectorAll('[data-contar]');
  var escribir = function (el, v) {
    var dec = Number(el.dataset.decimales || 0);
    el.textContent = (el.dataset.prefijo || '') + v.toFixed(dec).replace('.', ',');
  };
  var contar = function (el) {
    var fin = Number(el.dataset.contar), t0 = null;
    var paso = function (t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
      escribir(el, fin * e);
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  if (cifras.length && observa && !quieto) {
    var obsCifras = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { if (en.isIntersecting) { obsCifras.unobserve(en.target); contar(en.target); } });
    }, { threshold: 0.2 });
    cifras.forEach(function (el) { escribir(el, 0); obsCifras.observe(el); });
  }

  // Antes y después para arrastrar
  document.querySelectorAll('.comparar').forEach(function (caja) {
    var control = caja.querySelector('.comparar__control');
    var tocado = false;
    var poner = function (v) { caja.style.setProperty('--corte', v + '%'); };
    control.addEventListener('input', function () { tocado = true; poner(control.value); });
    // Pequeño vaivén la primera vez que se ve, para que se note que se puede arrastrar
    if (observa && !quieto) {
      var obsComp = new IntersectionObserver(function (entradas) {
        if (!entradas[0].isIntersecting) return;
        obsComp.disconnect();
        var t0 = null;
        var paso = function (t) {
          if (tocado) return;
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / 1800);
          var v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p);
          poner(v); control.value = v;
          if (p < 1) requestAnimationFrame(paso);
        };
        setTimeout(function () { requestAnimationFrame(paso); }, 400);
      }, { threshold: 0.5 });
      obsComp.observe(caja);
    }
  });

  // Bloques que aparecen suavemente al hacer scroll
  if (observa && !quieto) {
    var piezas = document.querySelectorAll('main .cabecera-seccion, .servicio, .opinion, .paso, .foto-trabajo, .figura, .relacionados > a, .valores > div, .cifras > div, .bloque-presu, .nosotros__fotos, .nosotros__texto, .cta, .rejilla-trabajos figure, .lista-pasos li, .faq details, .bloque-servicio, .dos-col > *, .aseguradoras, .fila, .linea-pasos li, .tarjeta-servicio');
    if (piezas.length) {
      document.documentElement.classList.add('js-revelar');
      var obsPiezas = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('visible'); obsPiezas.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      piezas.forEach(function (el) {
        if (el.closest('.portada')) return;
        var hermanos = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(hermanos, 4) * 90 + 'ms';
        el.classList.add('revelar');
        obsPiezas.observe(el);
      });
    }
  }
})();

// Fotos que se amplían a pantalla completa
(function () {
  var imgs = Array.prototype.filter.call(document.querySelectorAll('main img'), function (img) {
    return !img.closest('.portada__fotos, .comparar, a, .visor, .tv-escena, .logos-cinta, .cabecera-foto');
  });
  var visores = Array.prototype.slice.call(document.querySelectorAll('main .visor'));
  if (!imgs.length && !visores.length) return;

  var grande = function (img) {
    var mejor = img.getAttribute('src'), ancho = 0;
    (img.getAttribute('srcset') || '').split(',').forEach(function (c) {
      var p = c.trim().split(/\s+/), w = parseInt(p[1], 10) || 0;
      if (p[0] && w > ancho) { ancho = w; mejor = p[0]; }
    });
    return mejor.replace(/-800\.jpg$/, '.jpg');
  };
  var pie = function (img) {
    var fig = img.closest('figure'), cap = fig && fig.querySelector('figcaption');
    var partes = cap ? Array.prototype.map.call(cap.childNodes, function (n) { return n.textContent.replace(/\s+/g, ' ').trim(); }).filter(Boolean) : [];
    var texto = partes.join(' · ');
    return texto && !/^Pulsa|^Arrastra/.test(texto) ? texto : img.alt;
  };

  var dialogo = document.createElement('dialog');
  dialogo.className = 'visor-fotos';
  dialogo.setAttribute('aria-label', 'Foto ampliada');
  dialogo.innerHTML =
    '<figure class="visor-fotos__figura"><img alt=""><figcaption class="visor-fotos__pie"><span></span><span class="visor-fotos__num"></span></figcaption></figure>' +
    '<button type="button" class="visor-fotos__ant" aria-label="Foto anterior"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>' +
    '<button type="button" class="visor-fotos__sig" aria-label="Foto siguiente"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>' +
    '<button type="button" class="visor-fotos__cerrar" aria-label="Cerrar"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  document.body.appendChild(dialogo);
  if (typeof dialogo.showModal !== 'function') return;

  var foto = dialogo.querySelector('img'), texto = dialogo.querySelector('.visor-fotos__pie span'), num = dialogo.querySelector('.visor-fotos__num');
  var lista = [], i = 0;
  var visibles = function () {
    return Array.prototype.filter.call(document.querySelectorAll('main img.ampliable, main .visor img'), function (img) {
      return !img.closest('[hidden]');
    });
  };
  var mostrar = function (n) {
    i = (n + lista.length) % lista.length;
    var img = lista[i];
    foto.classList.remove('entra'); void foto.offsetWidth; foto.classList.add('entra');
    foto.src = grande(img); foto.alt = img.alt;
    texto.textContent = pie(img);
    num.textContent = (i + 1) + ' / ' + lista.length;
    var varias = lista.length > 1;
    dialogo.querySelector('.visor-fotos__ant').hidden = !varias;
    dialogo.querySelector('.visor-fotos__sig').hidden = !varias;
  };
  var abrir = function (img) {
    lista = visibles();
    var n = lista.indexOf(img);
    mostrar(n < 0 ? 0 : n);
    dialogo.showModal();
  };

  dialogo.querySelector('.visor-fotos__ant').addEventListener('click', function () { mostrar(i - 1); });
  dialogo.querySelector('.visor-fotos__sig').addEventListener('click', function () { mostrar(i + 1); });
  dialogo.querySelector('.visor-fotos__cerrar').addEventListener('click', function () { dialogo.close(); });
  dialogo.addEventListener('click', function (e) { if (e.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') mostrar(i - 1);
    if (e.key === 'ArrowRight') mostrar(i + 1);
  });
  var x0 = null;
  dialogo.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  dialogo.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) mostrar(dx < 0 ? i + 1 : i - 1);
  });

  var activar = function (el, obtener) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.addEventListener('click', function () { abrir(obtener()); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(obtener()); }
    });
  };
  imgs.forEach(function (img) {
    img.classList.add('ampliable');
    img.setAttribute('aria-label', 'Ampliar foto: ' + img.alt);
    activar(img, function () { return img; });
  });
  visores.forEach(function (v) {
    v.classList.add('ampliable');
    v.setAttribute('aria-label', 'Ampliar las fotos de la restauración');
    activar(v, function () { return v.querySelector('img.activa') || v.querySelector('img'); });
  });
})();

// Presupuesto: móvil obligatorio y bien escrito, nombre y primera foto obligatorios
(function () {
  var form = document.querySelector('form[name="presupuesto"]');
  if (!form) return;
  var movil = form.querySelector('input[name="telefono"]');
  var ayuda = document.getElementById('movil-ayuda');
  var textoAyuda = ayuda ? ayuda.textContent : '';
  var revisar = function () {
    var cifras = movil.value.replace(/\D/g, '').replace(/^(0034|34)(?=\d{9}$)/, '');
    var msg = '';
    if (!movil.value.trim()) msg = 'Escribe tu móvil para poder enviarte el presupuesto.';
    else if (!/^[67]\d{8}$/.test(cifras)) msg = 'Escribe un móvil de 9 cifras que empiece por 6 o 7.';
    movil.setCustomValidity(msg);
    return msg;
  };
  var pintar = function () {
    var msg = revisar();
    movil.classList.toggle('mal', !!msg);
    if (ayuda) { ayuda.textContent = msg || textoAyuda; ayuda.classList.toggle('error', !!msg); }
  };
  if (movil) {
    revisar();
    movil.addEventListener('input', function () { if (movil.classList.contains('mal')) pintar(); else revisar(); });
    movil.addEventListener('blur', function () { if (movil.value.trim()) pintar(); });
    movil.addEventListener('invalid', pintar);
  }
  var nombre = form.querySelector('input[name="nombre"]');
  if (nombre) {
    nombre.addEventListener('invalid', function () { nombre.setCustomValidity(nombre.value.trim() ? '' : 'Escribe tu nombre.'); });
    nombre.addEventListener('input', function () { nombre.setCustomValidity(''); });
  }
  var foto1 = form.querySelector('input[name="foto1"]');
  if (foto1) {
    foto1.addEventListener('invalid', function () {
      foto1.closest('label').classList.add('falta');
      foto1.setCustomValidity(foto1.files && foto1.files.length ? '' : 'Sube al menos la foto general del daño.');
    });
    foto1.addEventListener('change', function () { foto1.setCustomValidity(''); foto1.closest('label').classList.remove('falta'); });
  }
})();

// El taller en marcha: reparación paso a paso con zoom de cámara, revelado en círculo y barrido final
(function () {
  var raiz = document.querySelector('.taller-vivo');
  if (!raiz) return;
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return raiz.querySelector(s); };
  var escena = $('.tv-escena'), camara = $('.tv-camara'), foto = $('.tv-camara .tv-foto'), fondo = $('.tv-camara .tv-fondo');
  var revela = $('.tv-revela'), revImg = $('.tv-revela .tv-foto'), revFondo = $('.tv-revela .tv-fondo');
  var marca = $('.tv-marca'), marcaTxt = $('.tv-marca__texto');
  var pie = $('.tv-pie'), pieNum = $('.tv-pie__num'), pieTxt = $('.tv-pie__texto');
  var flecha = $('.tv-flecha'), entrega = $('.tv-entrega'), entCoche = $('.tv-entrega__coche'), entImg = $('.tv-entrega__coche img');
  var entTit = $('.tv-entrega__titulo'), fichasCaja = $('.tv-fichas');
  var tabs = Array.prototype.slice.call(raiz.querySelectorAll('.tv-tabs [role="tab"]'));
  var pastilla = $('.tv-pastilla'), siguiente = $('.tv-siguiente');
  var botonesCoche = Array.prototype.slice.call(raiz.querySelectorAll('.tv-coches button'));

  var NOTA = '4,9 ★ con 46 reseñas en Google';
  var COCHES = [
    { pasos: [
        { tab: 'Así llegó', img: 'img/golpe-antes.jpg', ajuste: 'contain', alt: 'Coche plateado con el frontal destrozado por un golpe', foco: [0.5, 0.58], texto: 'Llega con el frontal destrozado tras un accidente.' },
        { tab: 'Diagnóstico', img: 'img/golpe-antes.jpg', ajuste: 'contain', alt: 'Detalle del frontal dañado', foco: [0.5, 0.64], zoom: 1.7, marca: 'Capó, paragolpes y faro', texto: 'Localizamos todo el daño antes de darte el presupuesto.' },
        { tab: 'Reparado', img: 'img/golpe-despues.jpg', ajuste: 'contain', alt: 'El mismo coche con el frontal reparado y pintado', foco: [0.55, 0.5], texto: 'Bancada, chapa y pintura en cabina con horno. Como el primer día.' },
        { tab: 'Entrega' }
      ],
      entrega: { img: 'img/golpe-despues.jpg', titulo: 'Golpe frontal, reparado', fichas: [['Trabajo', 'Chapa y pintura del frontal'], ['Equipo', 'Bancada universal y cabina con horno'], ['Presupuesto', 'Gratis, con fotos o en el taller'], ['Clientes', NOTA]] } },
    { pasos: [
        { tab: 'Así llegó', img: 'img/clasico-antes.jpg', alt: 'Furgoneta clásica con la pintura verde gastada', foco: [0.38, 0.62], texto: 'Una furgoneta clásica con la pintura verde gastada por los años.' },
        { tab: 'Desmontaje', img: 'img/clasico-durante.jpg', alt: 'La furgoneta desmontada en el taller', foco: [0.52, 0.55], texto: 'La desmontamos para trabajar la chapa a fondo, pieza a pieza.' },
        { tab: 'Restaurado', img: 'img/clasico-despues.jpg', alt: 'La furgoneta restaurada en azul cielo', foco: [0.62, 0.66], texto: 'Chapa y pintura recuperadas: de verde gastado a azul cielo.' },
        { tab: 'Entrega' }
      ],
      entrega: { img: 'img/clasico-despues.jpg', titulo: 'Clásico restaurado', fichas: [['Trabajo', 'Restauración de chapa y pintura'], ['Color', 'De verde gastado a azul cielo'], ['Equipo', 'Cabina de pintura con horno'], ['Clientes', NOTA]] } }
  ];
  var ENTREGA = 3;

  // Motor de animación: cada tween va con requestAnimationFrame y performance.now()
  var outCubic = function (t) { return 1 - Math.pow(1 - t, 3); };
  var inOutCubic = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var inOutQuart = function (t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; };
  var tabla = function (puntos) {
    return function (t) {
      for (var i = 1; i < puntos.length; i++) {
        if (t <= puntos[i][0]) {
          var a = puntos[i - 1], b = puntos[i];
          return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
        }
      }
      return 1;
    };
  };
  var barrido = tabla([[0, 0], [0.03, 0.03], [0.086, 0.26], [0.157, 0.53], [0.229, 0.68], [0.3, 0.77], [0.371, 0.85], [0.443, 0.895], [0.57, 0.945], [0.72, 0.975], [1, 1]]);
  var RADIOS = [[0, 9], [0.07, 14], [0.15, 19], [0.22, 25], [0.28, 29], [0.37, 38], [0.43, 62], [0.52, 110], [0.58, 200], [0.65, 330]];
  var radio = function (t) { // interpolado en escala logarítmica
    for (var i = 1; i < RADIOS.length; i++) {
      if (t <= RADIOS[i][0]) {
        var a = RADIOS[i - 1], b = RADIOS[i], k = (t - a[0]) / (b[0] - a[0]);
        return Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * k);
      }
    }
    return 330;
  };
  var tween = function (ms, cada, ease, retraso) {
    return new Promise(function (fin) {
      var arranca = function () {
        if (quieto || ms <= 0) { cada(1); fin(); return; }
        var t0 = performance.now();
        var paso = function (ahora) {
          var p = Math.min(1, (ahora - t0) / ms);
          cada(ease ? ease(p) : p);
          if (p < 1) requestAnimationFrame(paso); else fin();
        };
        requestAnimationFrame(paso);
      };
      if (retraso && !quieto) setTimeout(arranca, retraso); else arranca();
    });
  };

  // Precarga de fotos para que las transiciones no esperen
  var medidas = {};
  var cargar = function (src) {
    if (medidas[src]) return medidas[src].promesa;
    var im = new Image();
    var promesa = new Promise(function (ok) {
      im.onload = function () { medidas[src].w = im.naturalWidth; medidas[src].h = im.naturalHeight; (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(ok); };
      im.onerror = ok;
    });
    medidas[src] = { w: 1600, h: 1200, promesa: promesa };
    im.src = src;
    return promesa;
  };
  var AJUSTE = {};
  COCHES.forEach(function (c) { c.pasos.forEach(function (p) { if (p.img) { cargar(p.img); AJUSTE[p.img] = p.ajuste || 'cover'; } }); });
  var ponerFoto = function (img, fon, src) {
    var contener = AJUSTE[src] === 'contain';
    img.src = src; img.style.objectFit = contener ? 'contain' : 'cover';
    fon.style.display = contener ? 'block' : 'none';
    if (contener) fon.src = src;
  };

  // Cámara: zoom z sobre el foco f (coordenadas de la foto, 0-1), llevando el foco hacia el centro según a
  var coche = 0, paso = 0;
  var cam = { src: COCHES[0].pasos[0].img, z: 1, f: [0.5, 0.5], a: 0, dx: 0 };
  var tam = function () { return { W: escena.clientWidth, H: escena.clientHeight }; };
  var puntoFoto = function (src, f) {
    var t = tam(), m = medidas[src] || { w: 1600, h: 1200 };
    var s = AJUSTE[src] === 'contain' ? Math.min(t.W / m.w, t.H / m.h) : Math.max(t.W / m.w, t.H / m.h);
    return { x: (t.W - m.w * s) / 2 + f[0] * m.w * s, y: (t.H - m.h * s) / 2 + f[1] * m.h * s };
  };
  var transformar = function () {
    var t = tam(), p = puntoFoto(cam.src, cam.f);
    var objX = p.x + (t.W / 2 - p.x) * cam.a, objY = p.y + (t.H * 0.46 - p.y) * cam.a;
    var tx = Math.min(0, Math.max(t.W - cam.z * t.W, objX - cam.z * p.x));
    var ty = Math.min(0, Math.max(t.H - cam.z * t.H, objY - cam.z * p.y));
    return { tx: tx, ty: ty, enPantalla: { x: tx + cam.z * p.x, y: ty + cam.z * p.y } };
  };
  var aplicar = function () {
    var r = transformar();
    camara.style.transform = 'translate(' + (r.tx + cam.dx) + 'px,' + r.ty + 'px) scale(' + cam.z + ')';
    marca.style.transform = 'translate(' + r.enPantalla.x + 'px,' + r.enPantalla.y + 'px)';
    return r.enPantalla;
  };

  var ponerPie = function (num, texto) {
    pie.classList.add('cambia');
    setTimeout(function () { pieNum.textContent = num; pieTxt.textContent = texto; pie.classList.remove('cambia'); }, quieto ? 0 : 300);
  };
  var moverPastilla = function (i, retraso) {
    var desde = parseFloat(pastilla.dataset.i || 0);
    pastilla.dataset.i = i;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
    return tween(600, function (k) { pastilla.style.transform = 'translateX(' + (desde + (i - desde) * k) * 100 + '%)'; }, outCubic, retraso);
  };
  var etiquetasCoche = function () {
    COCHES[coche].pasos.forEach(function (p, i) { tabs[i].textContent = p.tab; });
    botonesCoche.forEach(function (b, i) { b.setAttribute('aria-pressed', i === coche ? 'true' : 'false'); });
  };
  var textoSiguiente = function () {
    siguiente.firstChild.nodeValue = paso === ENTREGA ? 'Ver el otro coche ' : 'Siguiente paso ';
  };

  // Círculo que se abre en el punto p mostrando la foto nueva, que se aleja de ~3× a 1×
  var revelar = function (src, alt, p) {
    return cargar(src).then(function () {
      ponerFoto(revImg, revFondo, src);
      var t = tam();
      var lejos = Math.max(Math.hypot(p.x, p.y), Math.hypot(t.W - p.x, p.y), Math.hypot(p.x, t.H - p.y), Math.hypot(t.W - p.x, t.H - p.y)) * 1.02;
      revela.style.clipPath = 'circle(0px at ' + p.x + 'px ' + p.y + 'px)';
      revela.style.visibility = 'visible';
      var z0 = cam.z;
      var empuje = tween(900, function (k) { cam.z = z0 * (1 + 0.15 * k); aplicar(); }, outCubic);
      var circulo = tween(900, function (k) {
        var v = radio(k * 0.65);
        var esc = Math.pow(Math.max(1, 330 / v), 0.45);
        revela.style.clipPath = 'circle(' + (v / 330 * lejos) + 'px at ' + p.x + 'px ' + p.y + 'px)';
        revImg.style.transform = revFondo.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) scale(' + esc + ') translate(' + (-p.x) + 'px,' + (-p.y) + 'px)';
      }, null, 150);
      return Promise.all([empuje, circulo]).then(function () {
        ponerFoto(foto, fondo, src); foto.alt = alt;
        cam.src = src;
        return (foto.decode ? foto.decode() : Promise.resolve()).catch(function () {});
      }).then(function () {
        revela.style.visibility = 'hidden';
        revela.style.clipPath = 'none';
        revImg.style.transform = revFondo.style.transform = 'none';
      });
    });
  };

  // Ir a un paso del coche actual
  var irA = function (destino) {
    destino = Math.max(0, Math.min(ENTREGA, destino));
    if (destino === paso) return Promise.resolve();
    var c = COCHES[coche], desde = paso;
    paso = destino;
    textoSiguiente();
    var pastillaLista = moverPastilla(destino, 50);

    if (destino === ENTREGA) return Promise.all([pastillaLista, abrirEntrega()]);
    var d = c.pasos[destino];
    ponerPie('0' + (destino + 1), d.texto);
    if (desde === ENTREGA) { prepararEscena(d); return Promise.all([pastillaLista, cerrarEntrega()]); }

    marca.classList.remove('ver');
    var accion;
    if (d.img === cam.src) {
      // Misma foto: solo se mueve la cámara (zoom al daño o vuelta atrás)
      var z0 = cam.z, a0 = cam.a, f0 = cam.f.slice(), z1 = d.zoom || 1, a1 = d.zoom ? 1 : 0;
      cam.f = d.foco;
      if (z0 === 1) f0 = d.foco;
      accion = tween(1200, function (k) {
        cam.z = z0 + (z1 - z0) * k; cam.a = a0 + (a1 - a0) * k;
        cam.f = [f0[0] + (d.foco[0] - f0[0]) * k, f0[1] + (d.foco[1] - f0[1]) * k];
        aplicar();
      }, inOutQuart);
    } else {
      var p = cam.z > 1 ? transformar().enPantalla : puntoFoto(cam.src, c.pasos[desde].foco || [0.5, 0.5]);
      accion = revelar(d.img, d.alt, p).then(function () {
        cam.z = 1.06; cam.a = 0; cam.f = d.foco; aplicar();
        if (d.zoom) {
          return tween(1200, function (k) { cam.z = 1 + (d.zoom - 1) * k; cam.a = k; aplicar(); }, inOutQuart);
        }
        return tween(380, function (k) { cam.z = 1.06 - 0.06 * k; aplicar(); }, outCubic);
      });
    }
    return Promise.all([pastillaLista, accion]).then(function () {
      if (d.marca) { marcaTxt.textContent = d.marca; aplicar(); marca.classList.add('ver'); }
    });
  };

  var prepararEscena = function (d) {
    ponerFoto(foto, fondo, d.img); foto.alt = d.alt; cam.src = d.img;
    cam.z = d.zoom || 1; cam.a = d.zoom ? 1 : 0; cam.f = d.foco;
    aplicar();
    if (d.marca) { marcaTxt.textContent = d.marca; marca.classList.add('ver'); } else marca.classList.remove('ver');
  };

  // Entrega: panel claro que barre desde la derecha con el coche deslizándose
  var abrirEntrega = function () {
    var e = COCHES[coche].entrega, t = tam();
    marca.classList.remove('ver');
    entImg.src = e.img; entImg.alt = COCHES[coche].pasos[2].alt;
    entTit.textContent = e.titulo;
    fichasCaja.textContent = '';
    var fichas = e.fichas.map(function (f) {
      var div = document.createElement('div'); div.className = 'tv-ficha';
      var et = document.createElement('span'); et.textContent = f[0];
      var va = document.createElement('strong'); va.textContent = f[1];
      div.appendChild(et); div.appendChild(va); fichasCaja.appendChild(div);
      return div;
    });
    entrega.style.visibility = 'visible';
    entrega.setAttribute('aria-hidden', 'false');
    pie.classList.add('cambia');
    var desliz = t.W * (t.W <= 900 ? 0.16 : 0.31);
    var a = tween(1400, function (k) { entrega.style.clipPath = 'inset(0 0 0 ' + (1 - barrido(k)) * 100 + '%)'; });
    var b = tween(1800, function (k) { entCoche.style.transform = 'translateX(' + (-desliz * (1 - k)) + 'px)'; }, outCubic);
    var c = Promise.all(fichas.map(function (f, i) {
      return tween(380, function (k) { f.style.opacity = k; f.style.transform = 'translateY(' + 10 * (1 - k) + 'px)'; }, outCubic, 450 + i * 90);
    }));
    return Promise.all([a, b, c]);
  };
  var cerrarEntrega = function () {
    var t = tam(), desliz = t.W * (t.W <= 900 ? 0.16 : 0.31);
    entrega.setAttribute('aria-hidden', 'true');
    var a = tween(1400, function (k) { entrega.style.clipPath = 'inset(0 ' + barrido(k) * 100 + '% 0 0)'; });
    var b = tween(1800, function (k) { cam.dx = desliz * (1 - k); aplicar(); }, outCubic);
    return Promise.all([a, b]).then(function () {
      entrega.style.visibility = 'hidden';
      entrega.style.clipPath = 'inset(0 0 0 100%)';
      cam.dx = 0; aplicar();
    });
  };

  // Cambiar de coche: el nuevo aparece en un círculo desde el centro de la escena
  var irACoche = function (n) {
    if (n === coche) return Promise.resolve();
    coche = n;
    var desde = paso, d = COCHES[coche].pasos[0];
    paso = 0;
    etiquetasCoche(); textoSiguiente();
    var pastillaLista = moverPastilla(0, 50);
    ponerPie('01', d.texto);
    if (desde === ENTREGA) { prepararEscena(d); return Promise.all([pastillaLista, cerrarEntrega()]); }
    marca.classList.remove('ver');
    var t = tam();
    return Promise.all([pastillaLista, revelar(d.img, d.alt, { x: t.W / 2, y: t.H * 0.5 }).then(function () {
      cam.z = 1.06; cam.a = 0; cam.f = d.foco; aplicar();
      return tween(380, function (k) { cam.z = 1.06 - 0.06 * k; aplicar(); }, outCubic);
    })]);
  };

  // Cola de peticiones: si llega una mientras otra se anima, espera (solo la última)
  var ocupado = false, pendiente = null;
  var pedir = function (fn) {
    if (ocupado) { pendiente = fn; return; }
    ocupado = true;
    Promise.resolve().then(fn).catch(function () {}).then(function () {
      ocupado = false;
      if (pendiente) { var p = pendiente; pendiente = null; pedir(p); }
    });
  };

  tabs.forEach(function (t, i) { t.addEventListener('click', function () { pedir(function () { return irA(i); }); }); });
  raiz.querySelector('.tv-tabs').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    var i = Math.max(0, Math.min(ENTREGA, paso + (e.key === 'ArrowRight' ? 1 : -1)));
    tabs[i].focus();
    pedir(function () { return irA(i); });
  });
  botonesCoche.forEach(function (b, i) { b.addEventListener('click', function () { pedir(function () { return irACoche(i); }); }); });
  siguiente.addEventListener('click', function () {
    pedir(function () { return paso === ENTREGA ? irACoche((coche + 1) % COCHES.length) : irA(paso + 1); });
  });
  escena.addEventListener('click', function (e) {
    if (paso === ENTREGA || e.target.closest('a, button')) return;
    var r = escena.getBoundingClientRect();
    var ir = e.clientX - r.left < r.width / 2 ? -1 : 1;
    pedir(function () { return irA(paso + ir); });
  });
  escena.addEventListener('keydown', function (e) {
    if (e.target !== escena) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); pedir(function () { return irA(paso + 1); }); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); pedir(function () { return irA(paso - 1); }); }
  });

  // Flecha roja que sigue al ratón y apunta hacia donde irá el clic
  if (!quieto && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var fx = 0, fy = 0, ox = 0, oy = 0, giro = 0, vis = 0, dentro = false, bucle = 0;
    var mover = function () {
      var r = escena.getBoundingClientRect();
      fx += (ox + 16 - fx) * 0.22; fy += (oy + 14 - fy) * 0.22;
      giro += ((ox < r.width / 2 ? 180 : 0) - giro) * 0.18;
      vis += ((dentro && paso !== ENTREGA ? 1 : 0) - vis) * 0.12;
      flecha.style.opacity = vis.toFixed(3);
      flecha.style.transform = 'translate(' + fx + 'px,' + fy + 'px) rotate(' + giro + 'deg)';
      if (dentro || vis > 0.01) bucle = requestAnimationFrame(mover); else { bucle = 0; flecha.style.opacity = 0; }
    };
    escena.addEventListener('pointermove', function (e) {
      var r = escena.getBoundingClientRect();
      ox = e.clientX - r.left; oy = e.clientY - r.top;
      if (!dentro) { dentro = true; if (vis < 0.01) { fx = ox + 16; fy = oy + 14; } }
      if (!bucle) bucle = requestAnimationFrame(mover);
    });
    escena.addEventListener('pointerleave', function () { dentro = false; });
  }

  // Arranque
  cam.f = COCHES[0].pasos[0].foco;
  pastilla.style.transform = 'translateX(0%)';
  tabs.forEach(function (t, k) { t.tabIndex = k === 0 ? 0 : -1; });
  cargar(cam.src).then(aplicar);
  window.addEventListener('resize', aplicar);
})();
