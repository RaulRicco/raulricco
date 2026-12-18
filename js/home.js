// Home — rastreamento dos CTAs, entradas ao rolar, CTA fixo e relógio.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Rastreamento dos CTAs (GTM/GA4 e Meta Pixel, quando carregados) ──
  document.querySelectorAll('.cta-button, .cta-header').forEach(function (el) {
    el.addEventListener('click', function () {
      var label = el.textContent.replace(/\s+/g, ' ').trim();
      if (typeof gtag !== 'undefined') gtag('event', 'click', { event_category: 'CTA', event_label: label });
      if (typeof fbq !== 'undefined') fbq('track', 'Lead', { content_name: label });
    });
  });

  // ── Entradas ao rolar ──
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ── Hero no celular: a foto cabe entre o logo e o texto, rosto ao centro ──
  // Da imagem, 28% (acima da cabeça) a 80% (mãos no teclado) ocupam o espaço livre.
  var heroEl = document.querySelector('.hero');
  var heroHead = heroEl && heroEl.querySelector('.header');
  var heroBody = document.querySelector('.hero-body');
  var heroLeft = document.querySelector('.hero-left');
  if (heroEl && heroHead && heroBody && heroLeft) {
    var fitPhoto = function () {
      var top = heroHead.offsetHeight + 4;
      var bottom = heroBody.offsetTop + heroLeft.offsetTop - 12;
      // Em telas baixas a foto não encolhe abaixo de 85% da largura: as mãos passam por trás do título, o rosto nunca.
      var h = Math.max((bottom - top) / 0.52, heroEl.offsetWidth * 0.85 / 0.5625);
      heroEl.style.setProperty('--foto-h', Math.round(h) + 'px');
      heroEl.style.setProperty('--foto-top', Math.round(top - 0.28 * h) + 'px');
    };
    fitPhoto();
    window.addEventListener('resize', fitPhoto);
    window.addEventListener('load', fitPhoto);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPhoto);
  }

  // ── CTA fixo: aparece depois da abertura ──
  var fab = document.querySelector('.fab');
  var hero = document.querySelector('.hero');
  var contact = document.querySelector('.contact');
  if (fab && hero) {
    var onScroll = function () {
      var pastHero = window.scrollY > hero.offsetHeight * 0.8;
      var atContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.7;
      fab.classList.toggle('is-on', pastHero && !atContact);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ── Relógio de Brasília no rodapé ──
  var clock = document.getElementById('clock');
  if (clock) {
    var fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
    var draw = function () { clock.textContent = fmt.format(new Date()); };
    draw(); setInterval(draw, 15000);
  }

})();
