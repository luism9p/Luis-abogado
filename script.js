(() => {
  'use strict';

  // ---------- Lenis Virtual Smooth Scroll ----------
  // Se inicializa con un lerp bajo (0.05) para esa sensación pesada y premium
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Curva de easing similar a la CSS
    lerp: 0.05,
    smoothWheel: true,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // ---------- Graceful image fallback ----------
  // Hides <img> tags that fail to load (e.g. placeholder assets not yet
  // supplied) so their container's background color shows instead of a
  // broken-image icon.
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.style.display = 'none';
    }, { once: true });
  });

  // ---------- Mobile nav ----------
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- FAQ accordion ----------
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-item__q');
    question.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-item__q').setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ---------- Reviews carousel ----------
  const reviews = [
    {
      quote: 'Luis fue exactamente el abogado que necesitaba: profesional, paciente y genuinamente comprometido con mi caso. Me explicó cada paso con claridad y me hizo sentir acompañada durante un momento muy difícil. No pude haber tenido mejor representación.',
      name: 'Sarah Mitchell',
      role: 'Dueña de pequeña empresa',
    },
    {
      quote: 'Desde la primera consulta, Luis me dio una asesoría honesta y una estrategia clara. Luchó con todo por mi familia y logró un resultado mucho mejor del que esperaba. Confío en él completamente.',
      name: 'David Reyes',
      role: 'Cliente de Derecho de Familia',
    },
    {
      quote: 'Tranquilo, agudo y siempre preparado. Luis convirtió una disputa corporativa estresante en un proceso simple. Su atención al detalle es inigualable y su comunicación fue impecable.',
      name: 'Elena Novak',
      role: 'Directora de Empresa',
    },
  ];

  const quoteEl = document.getElementById('reviewQuote');
  const nameEl = document.getElementById('reviewName');
  const roleEl = document.getElementById('reviewRole');
  let reviewIndex = 0;

  function renderReview() {
    const r = reviews[reviewIndex];
    if (!quoteEl) return;
    quoteEl.style.opacity = '0';
    window.setTimeout(() => {
      quoteEl.textContent = r.quote;
      nameEl.textContent = r.name;
      roleEl.textContent = r.role;
      quoteEl.style.opacity = '1';
    }, 120);
  }

  document.getElementById('reviewPrev')?.addEventListener('click', () => {
    reviewIndex = (reviewIndex - 1 + reviews.length) % reviews.length;
    renderReview();
  });
  document.getElementById('reviewNext')?.addEventListener('click', () => {
    reviewIndex = (reviewIndex + 1) % reviews.length;
    renderReview();
  });
  renderReview();

  // ---------- Contact form ----------
  const form = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    formNote.textContent = 'Gracias — tu mensaje ha sido recibido. Me pondré en contacto contigo muy pronto.';
    form.reset();
  });
  // ---------- Scroll Reveal (Cinematic Animations) ----------
  // Se excluyó explícitamente el contenedor .about, .stat y #reviews del observador global
  const revealElements = document.querySelectorAll('.section:not(#about):not(#reviews), .expertise__row, .video-cta, .review-card, .image-reveal-wrapper');
  
  // Use Intersection Observer for scroll animations
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
  });

  revealElements.forEach((el) => {
    if (!el.classList.contains('image-reveal-wrapper')) {
      el.classList.add('fade-in-up');
    }
    
    // Add staggered delay for expertise rows to create a cascade effect
    if (el.classList.contains('expertise__row')) {
      const parent = el.parentElement;
      const siblings = Array.from(parent.children);
      const index = siblings.indexOf(el);
      // 0.15s delay between items for a heavier, elegant feel
      el.style.transitionDelay = `${index * 0.15}s`;
    }

    revealObserver.observe(el);
  });

  // ---------- Dynamic Footer Reveal Offset ----------
  const mainContent = document.querySelector('.main-content');
  const footer = document.querySelector('.footer');

  function updateFooterReveal() {
    if (mainContent && footer) {
      mainContent.style.marginBottom = `${footer.offsetHeight}px`;
    }
  }

  window.addEventListener('load', updateFooterReveal);
  window.addEventListener('resize', updateFooterReveal);

  // ---------- Hover Image Reveal ----------
  // Wrapped in DOMContentLoaded because <img id="hover-cursor-img"> is
  // declared further down in the HTML, after this <script> tag — without
  // waiting, getElementById would run before that element exists and
  // silently find null.
  document.addEventListener('DOMContentLoaded', () => {
    const expertiseRows = document.querySelectorAll('.expertise-row');
    const hoverImg = document.getElementById('hover-cursor-img');

    if (!hoverImg) console.error("Falta la etiqueta <img id='hover-cursor-img'> en el HTML");
    if (expertiseRows.length === 0) console.error("No se encontraron elementos con la clase .expertise-row");

    if (hoverImg && expertiseRows.length > 0) {
      expertiseRows.forEach(row => {
        row.addEventListener('mouseenter', () => {
          const imgSrc = row.getAttribute('data-image');
          if (imgSrc) {
            hoverImg.src = imgSrc;
            hoverImg.classList.add('active');
          }
        });

        row.addEventListener('mousemove', (e) => {
          hoverImg.style.left = `${e.clientX}px`;
          hoverImg.style.top = `${e.clientY}px`;
        });

        row.addEventListener('mouseleave', () => {
          hoverImg.classList.remove('active');
        });
      });
    }
  });
})();
