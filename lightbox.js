// 11 dic 2026 · Ver en grande al hacer clic, como en cargo. Pantalla blanca; controles = círculo azul del carrusel; fundido suave al abrir, cerrar y pasar;
// Esc o clic fuera para cerrar, flechas del teclado para pasar; recorre las imágenes del mismo proyecto.
(function () {
  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Image viewer');
  box.hidden = true;
  box.innerHTML = '<img alt=""><button class="lb-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' +
    '<button class="lb-p" aria-label="Previous image"><svg viewBox="0 0 24 48" aria-hidden="true"><path d="M20 4 4 24l16 20"/></svg></button>' +
    '<button class="lb-n" aria-label="Next image"><svg viewBox="0 0 24 48" aria-hidden="true"><path d="m4 4 16 20L4 44"/></svg></button>' +
    '<div class="lb-c" aria-live="polite"></div>';
  document.body.appendChild(box);
  var big = box.querySelector('img'), list = [], k = 0, back = null;

  function best(im) {
    var s = im.getAttribute('srcset');
    if (!s) return im.getAttribute('src');
    var top = s.split(',').map(function (p) { p = p.trim().split(/\s+/); return { u: p[0], w: parseInt(p[1]) || 0 }; })
      .sort(function (a, b) { return b.w - a.w; })[0];
    return top.u;
  }
  function imgsOf(section) {
    var seen = {}, out = [];
    section.querySelectorAll('img').forEach(function (im) {
      var u = best(im);
      if (!seen[u]) { seen[u] = 1; out.push(im); }
    });
    return out;
  }
  big.addEventListener('load', function () { big.classList.remove('swap'); });
  big.addEventListener('error', function () { big.classList.remove('swap'); });
  function show(first, dir) {
    var im = list[k], src = best(im), alt = im.alt, d = dir || 0;
    big.style.setProperty('--dx', (-d * 14) + 'px');
    big.classList.add('swap');
    setTimeout(function () {
      big.style.transition = 'none';
      big.style.setProperty('--dx', (d * 14) + 'px');
      void big.offsetWidth;
      big.style.transition = '';
      big.src = src; big.alt = alt;
    }, first ? 0 : 180);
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
    show(true);
    box.hidden = false;
    void box.offsetWidth;
    setTimeout(function () { box.classList.add('open'); }, 20);
    document.documentElement.classList.add('lb-on');
    box.querySelector('.lb-x').focus();
  }
  function close() {
    box.classList.remove('open');
    document.documentElement.classList.remove('lb-on');
    setTimeout(function () { if (!box.classList.contains('open')) { box.hidden = true; big.removeAttribute('src'); } }, 360);
    if (back && back.focus) back.focus();
  }
  function step(d) { k = (k + d + list.length) % list.length; show(false, d); }

  document.addEventListener('click', function (e) {
    var im = e.target.closest && e.target.closest('.project img');
    if (!im || box.contains(im)) return;
    e.preventDefault();
    open(im);
  });
  box.querySelector('.lb-x').addEventListener('click', close);
  box.querySelector('.lb-p').addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
  box.querySelector('.lb-n').addEventListener('click', function (e) { e.stopPropagation(); step(1); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target === big) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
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
