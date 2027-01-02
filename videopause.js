// Boton de pausa del clip de VELA (WCAG 2.2.2: el clip dura mas de 5 s y se repite).
(function () {
  document.querySelectorAll('.has-pause').forEach(function (f) {
    var v = f.querySelector('video'), b = f.querySelector('.vpause');
    function label() { var p = v.paused; b.textContent = p ? 'Play' : 'Pause'; b.setAttribute('aria-label', p ? 'Play the video' : 'Pause the video'); }
    b.addEventListener('click', function () { if (v.paused) { var q = v.play(); if (q) q.catch(label); } else v.pause(); });
    v.addEventListener('play', label); v.addEventListener('pause', label);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.autoplay = false; v.pause(); }
    label();
  });
})();
