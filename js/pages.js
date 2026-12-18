// Páginas internas — complementa js/home.js (carregar junto).
(function () {
  // Borda no cabeçalho ao rolar
  var header = document.querySelector('.header.page');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Índice dos textos legais: marca a seção visível
  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var links = {};
    toc.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        toc.querySelectorAll('a.is-on').forEach(function (a) { a.classList.remove('is-on'); });
        var a = links[e.target.id];
        if (a) a.classList.add('is-on');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.prose h2[id]').forEach(function (h) { io.observe(h); });
  }

  // Formulário de contato: monta a mensagem e abre o WhatsApp
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var service = document.getElementById('service');
      var serviceText = service && service.value ? service.options[service.selectedIndex].text : '';
      var lines = [
        'Olá, Raul! Vim pela página de contato do site.',
        '',
        '*Nome:* ' + v('name'),
        '*E-mail:* ' + v('email')
      ];
      if (v('phone')) lines.push('*Telefone:* ' + v('phone'));
      if (serviceText) lines.push('*Interesse:* ' + serviceText);
      lines.push('', v('message'));
      var url = 'https://wa.me/5561992082577?text=' + encodeURIComponent(lines.join('\n'));

      if (typeof fbq !== 'undefined') fbq('track', 'Lead', { content_name: 'Formulário de contato' });
      if (window.dataLayer) window.dataLayer.push({ event: 'contact_form_submit' });

      var msg = document.getElementById('formMessage');
      if (msg) {
        msg.hidden = false;
        msg.innerHTML = 'Abrindo o WhatsApp com a sua mensagem. Se não abrir, <a href="' + url + '" target="_blank" rel="noopener noreferrer" style="color:#fff">toque aqui</a>.';
      }
      window.open(url, '_blank', 'noopener');
    });
  }
})();
