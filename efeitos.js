/* Efeitos de animação — Bezerra Strategic (JS puro, sem bibliotecas)
   1) Scroll reveal: elementos com a classe .reveal ganham .visible ao entrar na tela (uma vez só).
   2) Parallax do fundo do hero (.hero-bg), desligado no mobile e com movimento reduzido.
   Para desativar o reveal: remova a classe "fx" do <html> (ou os .reveal do HTML).
   Para desativar o parallax: remova o <div class="hero-bg"> ou apague o bloco "PARALLAX" abaixo. */
(function () {
  'use strict';
  window.__fxReady = true;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- SCROLL REVEAL ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function showAll() { items.forEach(function (el) { el.classList.add('visible'); }); }

  if (!items.length) {
    /* nada a fazer */
  } else if (reduce.matches || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var STAGGER = 80; /* ms entre cards que entram juntos */
    function onIntersect(entries, obs) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.sort(function (a, b) {
        var ra = a.boundingClientRect, rb = b.boundingClientRect;
        return (ra.top - rb.top) || (ra.left - rb.left);
      });
      batch.forEach(function (entry, i) {
        var el = entry.target, delay = i * STAGGER;
        obs.unobserve(el); /* dispara uma vez só */
        if (delay) el.style.transitionDelay = delay + 'ms';
        el.classList.add('visible');
        /* limpa o atraso depois da entrada para não atrasar o hover */
        setTimeout(function () { el.style.transitionDelay = ''; }, delay + 800);
      });
    }
    var io = new IntersectionObserver(onIntersect, { threshold: 0.15 });
    /* blocos muito altos (mais de 4x a janela) nunca chegam a 15% visível: threshold 0 */
    var ioTall = new IntersectionObserver(onIntersect, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (el) {
      (el.offsetHeight > window.innerHeight * 4 ? ioTall : io).observe(el);
    });
  }

  /* ---------- PARALLAX ---------- */
  var bg = document.querySelector('.hero-bg');
  if (!bg) return;
  var hero = bg.parentElement;
  var mobile = window.matchMedia('(max-width: 760px)');
  var RATE = 0.3, MAX = 240; /* o fundo anda 30% da rolagem; o hero-bg tem 260px de folga no topo */
  var ticking = false, active = false;

  function paint() {
    ticking = false;
    var top = hero.getBoundingClientRect().top;
    var y = Math.max(0, Math.min(MAX, -top * RATE));
    bg.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(paint); }
  }
  function sync() {
    var should = !mobile.matches && !reduce.matches;
    if (should && !active) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      active = true; paint();
    } else if (!should && active) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      active = false; bg.style.transform = '';
    }
  }
  function listen(mq) {
    if (mq.addEventListener) mq.addEventListener('change', sync); else mq.addListener(sync);
  }
  listen(mobile); listen(reduce); sync();
})();
