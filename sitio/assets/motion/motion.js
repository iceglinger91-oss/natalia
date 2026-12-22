/*
  Natalia · aparición al entrar en pantalla (motion.css). Sin GSAP: IntersectionObserver.
  Marcas en el HTML:
    data-m="focus"  el elemento entra con «focus pull» (blur 12→0, opacidad, y 20→0)
    data-m="head"   cada hijo (título y entrada) entra con focus pull, con desfase
    data-m="list"   cada hijo sin data-m propio entra subiendo, con desfase de 60 ms
    data-m="rise"   un bloque (una ilustración, una tarjeta) sube y aparece
    data-m-swap     su contenido, al cambiar, hace un relevo corto (el precio mensual / anual)
  Cada pieza aparece una sola vez. Con «reducir movimiento» o sin IntersectionObserver no se oculta nada.
*/
(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function swaps() {
    if (reduced || !window.MutationObserver) return;
    document.querySelectorAll('[data-m-swap]').forEach(function (el) {
      new MutationObserver(function () {
        el.classList.remove('m-swap'); void el.offsetWidth; el.classList.add('m-swap');
      }).observe(el, { childList: true, characterData: true, subtree: true });
      el.addEventListener('animationend', function () { el.classList.remove('m-swap'); });
    });
  }

  function reveal() {
    if (reduced || !('IntersectionObserver' in window)) return;
    var targets = [];
    var mark = function (el, kind) { if (!el.hasAttribute('data-m-k')) { el.setAttribute('data-m-k', kind); targets.push(el); } };
    document.querySelectorAll('[data-m]').forEach(function (el) {
      var m = el.getAttribute('data-m');
      if (m === 'focus' || m === 'rise') mark(el, m);
      else if (m === 'head') Array.prototype.forEach.call(el.children, function (c) { mark(c, 'focus'); });
      else if (m === 'list') Array.prototype.forEach.call(el.children, function (c) { if (!c.hasAttribute('data-m')) mark(c, 'item'); });
    });
    if (!targets.length) return;

    // al terminar su transición, la pieza vuelve a ser normal (sin transición ni retraso que estorben)
    var done = function (el) {
      var t = setTimeout(function () { el.removeAttribute('data-m-k'); el.style.removeProperty('--i'); }, 1400);
      el.addEventListener('transitionend', function end(e) {
        if (e.target !== el || e.propertyName !== 'translate') return;
        el.removeEventListener('transitionend', end); clearTimeout(t);
        el.removeAttribute('data-m-k'); el.style.removeProperty('--i');
      });
    };
    var show = function (el, i) { el.style.setProperty('--i', String(Math.min(i, 8))); el.classList.add('m-in'); done(el); };

    var io = new IntersectionObserver(function (entries) {
      // las que asoman juntas se desfasan en el orden del documento
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      batch.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      batch.forEach(function (el, i) { io.unobserve(el); show(el, i); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

    root.classList.add('m-io');
    targets.forEach(function (el) { io.observe(el); });

    // al imprimir o si el visitante salta con el teclado a una pieza oculta, se muestra todo
    var all = function () { targets.forEach(function (el) { if (!el.classList.contains('m-in')) { io.unobserve(el); el.classList.add('m-in'); el.removeAttribute('data-m-k'); } }); };
    window.addEventListener('beforeprint', all);
    document.addEventListener('focusin', function (e) {
      var el = e.target.closest && e.target.closest('[data-m-k]:not(.m-in)');
      if (el) { io.unobserve(el); show(el, 0); }
    });
  }

  function init() { reveal(); swaps(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
