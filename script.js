document.addEventListener('DOMContentLoaded', () => {
  /* ================= 1. STICKY HEADER ================= */
  const siteHeader = document.getElementById('siteHeader');
  const onScrollHeader = () => {
    siteHeader.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ================= 2. MOBILE NAVIGATION DRAWER ================= */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileCloseBtn = document.getElementById('mobileCloseBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileBackdrop = document.getElementById('mobileBackdrop');

  const toggleMobileMenu = (open) => {
    mobileDrawer.classList.toggle('open', open);
    mobileBackdrop.classList.toggle('open', open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  mobileMenuBtn.addEventListener('click', () => toggleMobileMenu(true));
  mobileCloseBtn.addEventListener('click', () => toggleMobileMenu(false));
  mobileBackdrop.addEventListener('click', () => toggleMobileMenu(false));

  document.querySelectorAll('.mobile-accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      trigger.parentElement.classList.toggle('open');
    });
  });

  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  /* ================= 3. SEARCH OVERLAY & FILTER ================= */
  const searchOverlay = document.getElementById('searchOverlay');
  const searchOpenBtn = document.getElementById('searchOpenBtn');
  const searchCloseBtn = document.getElementById('searchCloseBtn');
  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchInput');
  const searchFeedback = document.getElementById('searchFeedback');

  const toggleSearch = (open) => {
    searchOverlay.classList.toggle('open', open);
    if (open) searchInput.focus();
  };

  searchOpenBtn.addEventListener('click', () => toggleSearch(true));
  searchCloseBtn.addEventListener('click', () => toggleSearch(false));
  searchOverlay.addEventListener('click', (e) => {
    if (e.target === searchOverlay) toggleSearch(false);
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim().toLowerCase();
    const cards = document.querySelectorAll('.product-card');
    let matches = 0;

    cards.forEach((card) => {
      const text = (card.textContent + ' ' + (card.dataset.keywords || '')).toLowerCase();
      const isMatch = !query || text.includes(query);
      card.style.display = isMatch ? 'flex' : 'none';
      if (isMatch) matches++;
    });

    searchFeedback.textContent = query
      ? `Showing ${matches} matching product categor${matches === 1 ? 'y' : 'ies'} for "${query}".`
      : 'Showing all product categories.';
    toggleSearch(false);
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  });

  /* ================= 4. HERO CAROUSEL ================= */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dotsContainer = document.getElementById('heroDots');
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');
  let currentSlide = 0;
  let slideInterval;

  slides.forEach((_, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `hero-dot${idx === 0 ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
    dot.addEventListener('click', () => goToSlide(idx));
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(document.querySelectorAll('.hero-dot'));

  const goToSlide = (index) => {
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
  };

  const startAutoplay = () => {
    slideInterval = setInterval(() => goToSlide(currentSlide + 1), 6000);
  };

  const resetAutoplay = () => {
    clearInterval(slideInterval);
    startAutoplay();
  };

  prevBtn.addEventListener('click', () => {
    goToSlide(currentSlide - 1);
    resetAutoplay();
  });

  nextBtn.addEventListener('click', () => {
    goToSlide(currentSlide + 1);
    resetAutoplay();
  });

  startAutoplay();

  /* ================= 5. ANIMATED METRIC COUNTERS ================= */
  const counters = document.querySelectorAll('.counter');
  const animateCounter = (el) => {
    const target = Number(el.dataset.target);
    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      el.textContent = Math.floor(progress * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));

  /* ================= 6. CERTIFICATES CAROUSEL & LIGHTBOX ================= */
  const certCards = Array.from(document.querySelectorAll('.cert-card'));
  const certLightbox = document.getElementById('certLightbox');
  const certLightboxImg = document.getElementById('certLightboxImg');
  const certLightboxTitle = document.getElementById('certLightboxTitle');
  const certLightboxClose = document.getElementById('certLightboxClose');
  let activeCert = 3; // Starts centered on ISO 9001:2015

  const getVisibleCertCount = () => {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 1024) return 3;
    return 5;
  };

  const renderCertCarousel = () => {
    const total = certCards.length;
    const visibleCount = getVisibleCertCount();
    const half = Math.floor(visibleCount / 2);

    certCards.forEach((card, idx) => {
      card.classList.remove('active');
      card.style.display = 'none';
      card.style.order = '0';
    });

    for (let offset = -half; offset <= half; offset++) {
      const idx = (activeCert + offset + total) % total;
      const card = certCards[idx];
      card.style.display = 'block';
      card.style.order = String(offset + half + 1);
      if (offset === 0) card.classList.add('active');
    }
  };

  document.getElementById('certPrev').addEventListener('click', () => {
    activeCert = (activeCert - 1 + certCards.length) % certCards.length;
    renderCertCarousel();
  });

  document.getElementById('certNext').addEventListener('click', () => {
    activeCert = (activeCert + 1) % certCards.length;
    renderCertCarousel();
  });

  certCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (idx !== activeCert) {
        activeCert = idx;
        renderCertCarousel();
        return;
      }
      const img = card.querySelector('img');
      certLightboxImg.src = img.src;
      certLightboxImg.alt = img.alt;
      certLightboxTitle.textContent = card.dataset.certTitle || img.alt;
      certLightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeCertLightbox = () => {
    certLightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  certLightboxClose.addEventListener('click', closeCertLightbox);
  certLightbox.addEventListener('click', (e) => {
    if (e.target === certLightbox) closeCertLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && certLightbox.classList.contains('open')) {
      closeCertLightbox();
    }
  });

  window.addEventListener('resize', renderCertCarousel);
  renderCertCarousel();

  /* ================= 7. SYNCED APPLICATION SHOWCASE ================= */
  const applicationData = [
    {
      tag: 'DEEP-CYCLE SERIES',
      title: '12.8V & 25.6V LiFePO4 Drop-In Replacement Batteries',
      desc: 'Engineered to replace lead-acid battery banks with 4x longer lifespan, 50% lighter weight, and built-in smart BMS protection for solar street lighting, telecom towers, RVs, and marine backup.',
      specs: [
        { label: 'Nominal Voltage', value: '12.8V / 25.6V' },
        { label: 'Charge / Float', value: '14.6V / 13.8V' },
        { label: 'Low-Volt Cutoff', value: '10.8V (12.4V Rec.)' },
        { label: 'Cycle Life', value: '4,000+ @ 80% DOD' }
      ],
      visualBg: '#0B192C',
      accent: '#00A86B',
      badge: '12.8V / 25.6V'
    },
    {
      tag: 'RESIDENTIAL BACKUP',
      title: 'Wall-Mounted & Rack Home Energy Storage Battery',
      desc: 'High-consistency prismatic LiFePO4 battery packs delivering silent, zero-emission daily power for homes and small offices—eliminating generator fuel costs and grid outage disruptions.',
      specs: [
        { label: 'System Voltage', value: '48V / 51.2V' },
        { label: 'Unit Capacity', value: '5.12kWh – 15.36kWh' },
        { label: 'Communication', value: 'CAN / RS485 / Wi-Fi' },
        { label: 'Design Life', value: '6,000+ Cycles' }
      ],
      visualBg: '#102A43',
      accent: '#38BDF8',
      badge: '5kWh – 15kWh'
    },
    {
      tag: 'PLUG & PLAY MODULAR',
      title: 'All-in-One Stackable Hybrid Solar & Battery System',
      desc: 'Combines a pure-sine-wave hybrid MPPT inverter and stackable LiFePO4 battery modules in one sleek vertical cabinet with concealed busbars and rapid tool-free expansion.',
      specs: [
        { label: 'Inverter Output', value: '5kW – 12kW Hybrid' },
        { label: 'Scalable Storage', value: '5kWh up to 30kWh' },
        { label: 'Switchover Time', value: '< 10ms UPS Grade' },
        { label: 'Protection Rating', value: 'IP54 Indoor/Outdoor' }
      ],
      visualBg: '#0F2922',
      accent: '#4ADE80',
      badge: 'STACKABLE AIO'
    },
    {
      tag: 'COMMERCIAL & UTILITY',
      title: 'Custom Containerized ESS (20ft & 40ft Turnkey)',
      desc: 'Pre-integrated megawatt-scale lithium battery containers equipped with HVAC thermal management, fire suppression, and EMS remote cloud monitoring for factories and rural mini-grids.',
      specs: [
        { label: 'Energy Capacity', value: '500kWh – 5MWh' },
        { label: 'Cooling System', value: 'Intelligent HVAC / Liquid' },
        { label: 'Fire Safety', value: 'Aerosol + Gas Detection' },
        { label: 'Grid Modes', value: 'On-Grid / Off-Grid / Peak Shaving' }
      ],
      visualBg: '#1E293B',
      accent: '#F59E0B',
      badge: '500kWh – 5MWh'
    }
  ];

  const appTabs = Array.from(document.querySelectorAll('.app-tab'));
  const appTag = document.getElementById('appTag');
  const appTitle = document.getElementById('appTitle');
  const appDesc = document.getElementById('appDesc');
  const appSpecs = document.getElementById('appSpecs');
  const appVisual = document.getElementById('appVisual');

  const renderApplication = (index) => {
    const item = applicationData[index];
    if (!item) return;

    appTabs.forEach((tab, idx) => {
      const isSelected = idx === index;
      tab.classList.toggle('active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    appTag.textContent = item.tag;
    appTitle.textContent = item.title;
    appDesc.textContent = item.desc;

    appSpecs.innerHTML = item.specs
      .map((s) => `<div class="spec-chip"><span>${s.label}</span><strong>${s.value}</strong></div>`)
      .join('');

    appVisual.innerHTML = `
      <svg viewBox="0 0 460 300" aria-hidden="true">
        <rect width="460" height="300" rx="14" fill="${item.visualBg}"/>
        <circle cx="380" cy="60" r="85" fill="${item.accent}" opacity="0.14"/>
        <rect x="45" y="45" width="370" height="210" rx="12" fill="rgba(255,255,255,0.04)" stroke="${item.accent}" stroke-width="2"/>
        <text x="75" y="110" fill="${item.accent}" font-size="13" font-weight="800" letter-spacing="1.5">JOYKOOK AFRICA SERIES</text>
        <text x="75" y="160" fill="#FFFFFF" font-size="30" font-weight="800">${item.badge}</text>
        <text x="75" y="198" fill="rgba(255,255,255,0.75)" font-size="14">Grade-A LiFePO4 &bull; Smart BMS &bull; High Cycle</text>
      </svg>
    `;
  };

  appTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => renderApplication(idx));
  });

  document.querySelectorAll('[data-tab-jump]').forEach((link) => {
    link.addEventListener('click', () => {
      const tabIndex = Number(link.dataset.tabJump);
      renderApplication(tabIndex);
    });
  });

  renderApplication(0);

  /* ================= 8. CONTACT FORM & MISC ================= */
  document.getElementById('factoryTourBtn').addEventListener('click', () => {
    document.getElementById('metrics').scrollIntoView({ behavior: 'smooth' });
  });

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('fullName').value.trim();
    const interest = document.getElementById('interest').value;
    formStatus.textContent = `Thank you, ${name}. Your inquiry regarding "${interest}" has been received by the Joykook Africa engineering desk.`;
    contactForm.reset();
  });

  document.getElementById('currentYear').textContent = new Date().getFullYear();
});