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
    var piezas = document.querySelectorAll('main .cabecera-seccion, .servicio, .opinion, .paso, .foto-trabajo, .figura, .relacionados > a, .valores > div, .cifras > div, .bloque-presu, .nosotros__fotos, .nosotros__texto, .cta, .rejilla-trabajos figure, .lista-pasos li, .faq details, .bloque-servicio, .dos-col > *, .aseguradoras');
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
    return !img.closest('.portada__fotos, .comparar, a, .visor');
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
