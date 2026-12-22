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

    // 1b) «Focus pull» al asomar (MOTION.md §5): un desenfoque corto que se aclara una sola vez,
    //     con su propio tiempo (no va atado al scroll), así en reposo la imagen nunca queda borrosa.
    //     Solo toca filter: la escala y la opacidad de arriba no cambian.
    gsap.fromTo(img,
      { filter: 'blur(12px)' },
      {
        filter: 'blur(0px)',
        duration: 0.7,
        ease: 'expo.out',
        clearProps: 'filter',
        scrollTrigger: { trigger: item, start: 'top 85%', once: true }
      });

    // 2) Profundidad: mientras la página avanza D px, la imagen avanza 0.8·D px,
    //    o sea, se desplaza 0.2·D px en sentido contrario dentro de su marco.
    gsap.fromTo(depth,
      { y: function () { return -recorrido(); } },
      {
        y: function () { return recorrido(); },
        ease: 'none',          // atado al scroll: tiene que ser proporcional para que vaya justo al 80 %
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
