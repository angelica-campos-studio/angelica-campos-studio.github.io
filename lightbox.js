// 11 dic 2026 · Ver en grande al hacer clic, como en cargo. Pantalla blanca; controles = círculo azul del carrusel; fundido suave al abrir, cerrar y pasar;
// Esc o clic fuera para cerrar, flechas del teclado para pasar; recorre las imágenes y los vídeos del mismo proyecto.
// 29 dic 2026 · marco fijo: al pasar solo hay fundido, sin desplazamiento ni cambio de escala; los vídeos también se amplían.
(function () {
  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Image viewer');
  box.hidden = true;
  box.innerHTML = '<div class="lb-s"></div><button class="lb-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' +
    '<button class="lb-p" aria-label="Previous image"><svg viewBox="0 0 24 48" aria-hidden="true"><path d="M20 4 4 24l16 20"/></svg></button>' +
    '<button class="lb-n" aria-label="Next image"><svg viewBox="0 0 24 48" aria-hidden="true"><path d="m4 4 16 20L4 44"/></svg></button>' +
    '<div class="lb-c" aria-live="polite"></div>';
  document.body.appendChild(box);
  var stage = box.querySelector('.lb-s'), list = [], k = 0, back = null, cur = null, turn = 0, paused = [];

  function best(im) {
    if (im.tagName === 'VIDEO') return im.currentSrc || im.src;
    var s = im.getAttribute('srcset');
    if (!s) return im.getAttribute('src');
    var top = s.split(',').map(function (p) { p = p.trim().split(/\s+/); return { u: p[0], w: parseInt(p[1]) || 0 }; })
      .sort(function (a, b) { return b.w - a.w; })[0];
    return top.u;
  }
  // La versión justa para esta pantalla: la más pequeña que llena el marco sin perder nitidez
  function fit(im) {
    var s = im.getAttribute('srcset'); if (!s) return best(im);
    var a = (im.getAttribute('width') || 4) / (im.getAttribute('height') || 3);
    var need = Math.min(innerWidth * .97, innerHeight * .96 * a) * (window.devicePixelRatio || 1);
    var all = s.split(',').map(function (p) { p = p.trim().split(/\s+/); return { u: p[0], w: parseInt(p[1]) || 0 }; }).sort(function (x, y) { return x.w - y.w; });
    return (all.filter(function (o) { return o.w >= need * .92; })[0] || all[all.length - 1]).u;
  }
  var ready = {};   // vecinas ya decodificadas, para que el fundido arranque al momento
  function imgsOf(section) {
    var seen = {}, out = [];
    section.querySelectorAll('img, video').forEach(function (im) {
      var u = best(im);
      if (!seen[u]) { seen[u] = 1; out.push(im); }
    });
    return out;
  }
  // Crea la pieza en grande y avisa cuando ya se puede pintar, para que nunca se vea un hueco en blanco
  function make(src, done) {
    var el;
    if (src.tagName === 'VIDEO') {
      el = document.createElement('video');
      el.muted = el.loop = el.playsInline = true;
      el.setAttribute('aria-label', src.getAttribute('aria-label') || '');
      el.poster = src.poster;
      el.src = best(src);
      el.addEventListener('loadeddata', function () {
        try { el.currentTime = src.currentTime; } catch (e) {}
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { var p = el.play(); if (p) p.catch(function () {}); } else el.controls = true;
        done();
      }, { once: true });
      el.addEventListener('error', done, { once: true });
    } else {
      var u = fit(src);
      el = ready[u] && !ready[u].parentNode ? ready[u] : new Image();
      delete ready[u];
      el.className = ''; el.alt = src.alt;
      if (!el.src) el.src = u;
      if (el.decode) el.decode().then(done, done); else el.onload = el.onerror = done;
    }
    // Si la versión grande tarda, entra ya con la que se ve en la página, en el mismo sitio y tamaño
    var small = src.tagName === 'VIDEO' ? src.poster : src.complete && src.naturalWidth && src.currentSrc;
    if (small) { el.style.background = 'url("' + small + '") center / contain no-repeat'; setTimeout(done, 200); }
    return el;
  }
  function ratio(m) { return (m.getAttribute('width') || m.naturalWidth || m.videoWidth) / (m.getAttribute('height') || m.naturalHeight || m.videoHeight); }
  function ahead(d) {
    var n = list[(k + d + list.length) % list.length]; if (!n || n.tagName !== 'IMG') return;
    var u = fit(n); if (ready[u]) return;
    var im = ready[u] = new Image(); im.src = u; if (im.decode) im.decode().catch(function () {});
  }
  function show() {
    var mine = ++turn, el = make(list[k], function () {
      if (mine !== turn || el.parentNode) return;
      var old = cur, r = ratio(list[k]); cur = el; el._r = r;
      stage.appendChild(el);
      void el.offsetWidth;
      el.classList.add('on');
      if (old) {
        if (!(Math.abs(old._r - r) < .01)) old.classList.remove('on');   // misma proporción: la anterior aguanta debajo y no hay parpadeo
        var out = function () { if (old.pause) old.pause(); old.remove(); };
        el.addEventListener('transitionend', out, { once: true }); setTimeout(out, 2000);   // se quita cuando la nueva ya ha entrado del todo
      }
      ahead(1); ahead(-1);
    });
    var many = list.length > 1, c = box.querySelector('.lb-c');
    box.querySelector('.lb-p').hidden = !many;
    box.querySelector('.lb-n').hidden = !many;
    c.hidden = !many;
    c.textContent = ('0' + (k + 1)).slice(-2) + ' / ' + ('0' + list.length).slice(-2);
  }
  function open(im) {
    var sec = im.closest('.project');
    list = imgsOf(sec);
    var u = best(im);
    k = Math.max(0, list.findIndex(function (x) { return best(x) === u; }));
    back = document.activeElement;
    show();
    paused = [].filter.call(document.querySelectorAll('.project video'), function (v) { return !v.paused; });
    paused.forEach(function (v) { v.pause(); });
    box.hidden = false;
    void box.offsetWidth;
    setTimeout(function () { box.classList.add('open'); }, 20);
    document.documentElement.style.paddingRight = (innerWidth - document.documentElement.clientWidth) + 'px';   // la página no se ensancha al irse la barra
    document.documentElement.classList.add('lb-on');
    box.querySelector('.lb-x').focus();
  }
  function close() {
    turn++;
    box.classList.remove('open');
    paused.forEach(function (v) { var p = v.play(); if (p) p.catch(function () {}); }); paused = [];
    document.documentElement.classList.remove('lb-on');
    document.documentElement.style.paddingRight = '';
    setTimeout(function () { if (!box.classList.contains('open')) { box.hidden = true; stage.textContent = ''; cur = null; ready = {}; } }, 520);
    if (back && back.focus) back.focus();
  }
  function step(d) { k = (k + d + list.length) % list.length; show(); }

  document.addEventListener('click', function (e) {
    var im = e.target.closest && e.target.closest('.project img, .project video');
    if (!im || box.contains(im) || im.closest('[data-play]')) return;   // data-play: el enlace abre su vídeo
    e.preventDefault();
    open(im);
  });
  box.querySelector('.lb-x').addEventListener('click', close);
  box.querySelector('.lb-p').addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
  box.querySelector('.lb-n').addEventListener('click', function (e) { e.stopPropagation(); step(1); });
  box.addEventListener('click', function (e) { if (e.target === box || stage.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'Tab') {   // el foco se queda dentro del visor
      var b = [].filter.call(box.querySelectorAll('button'), function (x) { return !x.hidden; }), at = b.indexOf(document.activeElement);
      e.preventDefault(); b[(at + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });
  var x0 = 0;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  });
})();
