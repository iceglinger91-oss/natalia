// Parallax con GSAP + ScrollTrigger.
// Cada imagen: escala 0.7 → 1.2 y opacidad 0 → 1 a lo largo de 600 px de scroll (ease power2.out),
// y se mueve verticalmente un 20 % más lento que el scroll.
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;            // si no cargó la CDN, la página sigue normal
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray('.parallax__item').forEach(function (item) {
    var depth = item.querySelector('.parallax__depth');
    var img = item.querySelector('.parallax__img');
    var recorrido = function () { return 0.1 * (window.innerHeight + item.offsetHeight); };

    // La capa de profundidad se hace más alta que su marco justo lo necesario,
    // para que al desplazarse nunca se vea el borde.
    var medir = function () { var m = Math.ceil(recorrido()) + 4; depth.style.top = -m + 'px'; depth.style.bottom = -m + 'px'; };
    medir();
    ScrollTrigger.addEventListener('refreshInit', medir);

    // 1) Escala y opacidad: 600 px de recorrido desde que la imagen asoma por abajo
    gsap.fromTo(img,
      { scale: 0.7, opacity: 0 },
      {
        scale: 1.2,
        opacity: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: item,
          start: 'top bottom',   // empieza cuando el borde superior entra por abajo
          end: '+=600',          // termina 600 px de scroll después
          scrub: true
        }
      });

    // 2) Profundidad: mientras la página avanza D px, la imagen avanza 0.8·D px,
    //    o sea, se desplaza 0.2·D px en sentido contrario dentro de su marco.
    gsap.fromTo(depth,
      { y: function () { return -recorrido(); } },
      {
        y: function () { return recorrido(); },
        ease: 'none',
        scrollTrigger: {
          trigger: item,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true
        }
      });
  });
})();
