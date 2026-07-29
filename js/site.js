/* Kcee Construction Limited — site interactivity
   No external UI framework: native <details> for accordions,
   IntersectionObserver for reveals, fetch() for form submission. */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Sticky header shadow ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Scroll progress bar ---------- */
  var progress = document.querySelector('.scroll-progress');
  if (progress) {
    document.addEventListener('scroll', function () {
      var h = document.documentElement;
      var scrolled = h.scrollTop;
      var max = h.scrollHeight - h.clientHeight;
      progress.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + '%';
    }, { passive: true });
  }

  /* ---------- Mobile nav toggle ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { links.classList.remove('is-open'); });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    var lbImg = lightbox.querySelector('img');
    var lbCaption = lightbox.querySelector('figcaption');
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox-src]'));
    var current = 0;

    function openAt(index) {
      current = index;
      var t = triggers[current];
      lbImg.src = t.getAttribute('data-lightbox-src');
      lbImg.alt = t.getAttribute('data-lightbox-alt') || '';
      lbCaption.textContent = t.getAttribute('data-lightbox-alt') || '';
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }
    function step(dir) {
      current = (current + dir + triggers.length) % triggers.length;
      openAt(current);
    }

    triggers.forEach(function (t, i) {
      t.addEventListener('click', function () { openAt(i); });
    });
    var closeBtn = lightbox.querySelector('.lightbox-close');
    var prevBtn = lightbox.querySelector('.lightbox-prev');
    var nextBtn = lightbox.querySelector('.lightbox-next');
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  /* ---------- Gallery filters ---------- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length) {
    var items = document.querySelectorAll('.gallery-item');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var cat = btn.getAttribute('data-filter');
        items.forEach(function (item) {
          var show = cat === 'all' || item.getAttribute('data-category') === cat;
          item.style.display = show ? '' : 'none';
        });
      });
    });
  }

  /* ---------- Generic AJAX form handler (contact + subscribe) ---------- */
  function handleForm(form) {
    var status = form.querySelector('.form-status');
    var submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // simple client-side validation
      var valid = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        var errorEl = form.querySelector('[data-error-for="' + field.name + '"]');
        var ok = field.value.trim() !== '';
        if (ok && field.type === 'email') {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        }
        if (errorEl) errorEl.textContent = ok ? '' : (field.type === 'email' ? 'Enter a valid email address.' : 'This field is required.');
        if (!ok) valid = false;
      });
      if (!valid) return;

      if (submitBtn) { submitBtn.disabled = true; submitBtn.dataset.originalText = submitBtn.textContent; submitBtn.textContent = 'Sending…'; }

      fetch(form.getAttribute('action'), {
        method: 'POST',
        body: new FormData(form)
      })
        .then(function (res) { return res.text(); })
        .then(function (text) {
          if (status) {
            status.textContent = text;
            status.classList.remove('success', 'error');
            status.classList.add(/success|thank you|sent successfully/i.test(text) ? 'success' : 'error');
            status.classList.add('is-visible');
          }
          if (/success|thank you|sent successfully/i.test(text)) form.reset();
        })
        .catch(function () {
          if (status) {
            status.textContent = 'Something went wrong sending this. Please try again, or reach us directly by phone or WhatsApp.';
            status.classList.remove('success');
            status.classList.add('error', 'is-visible');
          }
        })
        .finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitBtn.dataset.originalText; }
        });
    });
  }
  document.querySelectorAll('form[data-ajax]').forEach(handleForm);

  /* ---------- Prefill contact message from estimator handoff ---------- */
  var messageField = document.querySelector('#message');
  if (messageField) {
    var prefill = sessionStorage.getItem('kcl_estimate_summary');
    if (prefill) {
      messageField.value = prefill;
      sessionStorage.removeItem('kcl_estimate_summary');
    }
  }

  /* ---------- Project scope tool (estimator) ---------- */
  var estimatorForm = document.querySelector('#estimator-form');
  if (estimatorForm) {
    var summaryBox = document.querySelector('#estimator-summary');
    var waBtn = document.querySelector('#estimator-whatsapp');
    var emailBtn = document.querySelector('#estimator-email');

    estimatorForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(estimatorForm);
      var type = data.get('project_type');
      var size = data.get('size');
      var finish = data.get('finish');
      var location = data.get('location') || 'not specified';
      var timeframe = data.get('timeframe');

      var summaryText =
        'Project enquiry from the website scope tool:\n' +
        '- Project type: ' + type + '\n' +
        '- Approx. size: ' + size + ' sqm\n' +
        '- Finish level: ' + finish + '\n' +
        '- Location: ' + location + '\n' +
        '- Target start: ' + timeframe + '\n\n' +
        'Please send me an indicative quote for this scope.';

      document.querySelector('#es-type').textContent = type;
      document.querySelector('#es-size').textContent = size + ' sqm';
      document.querySelector('#es-finish').textContent = finish;
      document.querySelector('#es-location').textContent = location;
      document.querySelector('#es-timeframe').textContent = timeframe;

      summaryBox.classList.add('is-visible');
      summaryBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      var waNumber = '2348074987533';
      waBtn.href = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(summaryText);

      emailBtn.addEventListener('click', function () {
        sessionStorage.setItem('kcl_estimate_summary', summaryText);
        window.location.href = 'contact.html#contact-form';
      });
    });
  }
});
