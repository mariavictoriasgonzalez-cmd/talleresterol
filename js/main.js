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
