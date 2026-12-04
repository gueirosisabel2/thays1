(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.reading-progress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  // Reinicia em 3 horas a cada nova abertura ou atualização da página.
  const countdownParts = {
    hours: document.querySelector('[data-countdown-hours]'),
    minutes: document.querySelector('[data-countdown-minutes]'),
    seconds: document.querySelector('[data-countdown-seconds]')
  };
  const countdownEnd = Date.now() + (3 * 60 * 60 * 1000);

  const updateCountdown = () => {
    const remainingSeconds = Math.max(0, Math.ceil((countdownEnd - Date.now()) / 1000));
    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;
    if (countdownParts.hours) countdownParts.hours.textContent = String(hours).padStart(2, '0');
    if (countdownParts.minutes) countdownParts.minutes.textContent = String(minutes).padStart(2, '0');
    if (countdownParts.seconds) countdownParts.seconds.textContent = String(seconds).padStart(2, '0');
  };

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const heroVideoFrame = document.querySelector('.youtube-video-frame');
  const heroVideo = heroVideoFrame?.querySelector('iframe[data-video-src]');
  if (heroVideo) {
    if (window.location.protocol === 'file:') {
      heroVideoFrame.classList.add('is-local-preview');
    } else {
      heroVideoFrame.classList.add('is-poster');
      let videoRequested = false;

      const loadHeroVideo = () => {
        if (videoRequested) return;
        videoRequested = true;
        heroVideo.addEventListener('load', () => {
          heroVideoFrame.classList.remove('is-poster');
        }, { once: true });
        heroVideo.src = heroVideo.dataset.videoSrc;
      };

      // A capa aparece imediatamente; o player pesado entra após o carregamento
      // principal ou antes, caso a pessoa interaja com o vídeo.
      heroVideoFrame.addEventListener('pointerdown', loadHeroVideo, { once: true, passive: true });
      heroVideoFrame.addEventListener('keydown', loadHeroVideo, { once: true });
      heroVideoFrame.querySelector('.video-local-fallback')?.addEventListener('click', (event) => {
        event.preventDefault();
        loadHeroVideo();
      });

      const scheduleVideo = () => window.setTimeout(loadHeroVideo, 1400);
      if (document.readyState === 'complete') scheduleVideo();
      else window.addEventListener('load', scheduleVideo, { once: true });
    }
  }

  const updateScrollUI = () => {
    const top = window.scrollY || root.scrollTop;
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, top / max)})`;
    if (header) header.classList.toggle('is-stuck', top > 72);
  };

  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });

  const scrollAnimatedItems = document.querySelectorAll([
    '.section-intro',
    '.video-proof',
    '.story-art',
    '.story-copy',
    '.module-stage',
    '.outcome-grid article',
    '.context-layout > *',
    '.comparison article',
    '.turn-gallery > *',
    '.journey-step',
    '.bonus-card',
    '.caro-item',
    '.manifesto-punch',
    '.manifesto-bottom',
    '.deliver-card',
    '.checkout-card',
    '.guarantee-layout > *',
    '.faq-items details',
    '.footer-main > *'
  ].join(','));

  scrollAnimatedItems.forEach((item, index) => {
    item.classList.add('reveal', 'scroll-reveal');
    item.style.setProperty('--reveal-delay', `${(index % 3) * 70}ms`);
  });

  const revealItems = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const comparison = document.querySelector('.comparison');
  if (comparison) {
    const comparisonCards = [...comparison.querySelectorAll('article')];
    if (reducedMotion || !('IntersectionObserver' in window)) {
      comparison.classList.add('checks-visible');
      comparisonCards.forEach((card) => card.classList.add('items-visible'));
    } else {
      const checkObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('items-visible');
          comparison.classList.add('checks-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.32, rootMargin: '0px 0px -8% 0px' });
      comparisonCards.forEach((card) => checkObserver.observe(card));
    }
  }

  const moduleNames = [
    'Comece por aqui',
    'Boas-vindas',
    'Setores do mercado',
    'Melhores indicadores',
    'Investindo na prática',
    'Comunidade no WhatsApp'
  ];
  const moduleCovers = [
    'assets/modulo-00-comece.webp',
    'assets/modulo-01-boas-vindas.webp',
    'assets/modulo-02-setores.webp',
    'assets/modulo-03-indicadores.webp',
    'assets/modulo-04-pratica.webp',
    'assets/comunidade-whatsapp.webp'
  ];
  const moduleButtons = [...document.querySelectorAll('.module-item[data-module]')];
  const moduleList = document.querySelector('.module-list');
  const moduleIndex = document.querySelector('.module-index');
  const moduleCover = document.querySelector('#module-cover');
  const moduleSubtitle = document.querySelector('#module-subtitle');
  const moduleAccessLabel = document.querySelector('#module-access-label');
  let activeModule = 0;

  const selectModule = (index) => {
    if (!moduleButtons.length) return;
    activeModule = (index + moduleButtons.length) % moduleButtons.length;
    moduleButtons.forEach((button, buttonIndex) => {
      const active = buttonIndex === activeModule;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const isExtra = activeModule === moduleButtons.length - 1;
    const number = String(activeModule).padStart(2, '0');
    const label = moduleNames[activeModule] || moduleButtons[activeModule].textContent.trim();
    if (moduleIndex) {
      moduleIndex.classList.toggle('is-extra', isExtra);
      moduleIndex.innerHTML = isExtra
        ? '<b>EXTRA</b><span>INCLUSO</span>'
        : `<b>${number}</b><span>/ 04</span>`;
    }
    if (moduleCover) {
      moduleCover.src = moduleCovers[activeModule];
      moduleCover.alt = isExtra ? 'Capa da comunidade P24 no WhatsApp' : `Capa do Módulo ${number} — ${label}`;
    }
    if (moduleSubtitle) moduleSubtitle.textContent = isExtra ? 'EXTRA — Grupo no WhatsApp' : `${number} — ${label}`;
    if (moduleAccessLabel) moduleAccessLabel.textContent = isExtra ? '● COMUNIDADE INCLUSA' : '● ACESSO IMEDIATO';
    if (moduleList && window.innerWidth <= 760) {
      const activeButton = moduleButtons[activeModule];
      moduleList.scrollTo({
        left: activeButton.offsetLeft - ((moduleList.clientWidth - activeButton.clientWidth) / 2),
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    }
  };

  moduleButtons.forEach((button, index) => button.addEventListener('click', () => selectModule(index)));
  document.querySelector('#module-prev')?.addEventListener('click', () => selectModule(activeModule - 1));
  document.querySelector('#module-next')?.addEventListener('click', () => selectModule(activeModule + 1));
  selectModule(0);

  const preloadModuleCovers = () => moduleCovers.slice(1).forEach((src) => {
    const image = new Image();
    image.src = src;
  });
  if ('requestIdleCallback' in window) window.requestIdleCallback(preloadModuleCovers);
  else window.setTimeout(preloadModuleCovers, 1800);

  window.setInterval(() => {
    if (window.innerWidth <= 760 && !reducedMotion) selectModule(activeModule + 1);
  }, 3400);

  const proofCarousel = document.querySelector('.hero-proofs');
  const proofSlides = proofCarousel ? [...proofCarousel.querySelectorAll('.proof-pill')] : [];
  let proofSlide = 0;

  const advanceProofCarousel = () => {
    if (!proofCarousel || proofSlides.length < 2 || window.innerWidth > 760 || reducedMotion) return;
    proofSlide = (proofSlide + 1) % proofSlides.length;
    proofCarousel.scrollTo({
      left: proofSlides[proofSlide].offsetLeft - proofCarousel.offsetLeft,
      behavior: 'smooth'
    });
  };

  window.setInterval(advanceProofCarousel, 2600);

  const faqItems = [...document.querySelectorAll('.faq-items details')];
  faqItems.forEach((item) => item.addEventListener('toggle', () => {
    if (!item.open) return;
    faqItems.forEach((other) => {
      if (other !== item) other.open = false;
    });
  }));

  const trackedParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'src', 'sck', 'fbclid', 'gclid', 'ttclid'];
  const currentParams = new URLSearchParams(window.location.search);
  document.querySelectorAll('[data-checkout]').forEach((link) => {
    try {
      const checkout = new URL(link.href);
      trackedParams.forEach((key) => {
        const value = currentParams.get(key);
        if (value) checkout.searchParams.set(key, value);
      });
      link.href = checkout.toString();
    } catch (_) {
      // Mantém o link original se a URL estiver incompleta durante uma prévia local.
    }
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });
})();
