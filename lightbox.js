// 11 dic 2026 · Ver en grande al hacer clic, como en cargo. Pantalla blanca, flechas en el azul del sitio,
// Esc o clic fuera para cerrar, flechas del teclado para pasar; recorre las imágenes del mismo proyecto.
(function () {
  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Image viewer');
  box.hidden = true;
  box.innerHTML = '<img alt=""><button class="lb-x" aria-label="Close">&times;</button>' +
    '<button class="lb-p" aria-label="Previous image"><svg viewBox="0 0 24 48" aria-hidden="true"><path d="M20 4 4 24l16 20"/></svg></button>' +
    '<button class="lb-n" aria-label="Next image"><svg viewBox="0 0 24 48" aria-hidden="true"><path d="m4 4 16 20L4 44"/></svg></button>';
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
  function show() {
    var im = list[k];
    big.src = best(im);
    big.alt = im.alt;
    var many = list.length > 1;
    box.querySelector('.lb-p').hidden = !many;
    box.querySelector('.lb-n').hidden = !many;
  }
  function open(im) {
    var sec = im.closest('.project');
    list = imgsOf(sec);
    var u = best(im);
    k = Math.max(0, list.findIndex(function (x) { return best(x) === u; }));
    back = document.activeElement;
    show();
    box.hidden = false;
    document.documentElement.classList.add('lb-on');
    box.querySelector('.lb-x').focus();
  }
  function close() {
    box.hidden = true;
    big.removeAttribute('src');
    document.documentElement.classList.remove('lb-on');
    if (back && back.focus) back.focus();
  }
  function step(d) { k = (k + d + list.length) % list.length; show(); }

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
