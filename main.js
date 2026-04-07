// ============================================
// BERNARDO HENRIQUES — MAIN JAVASCRIPT
// ============================================

/* ---- GLOBAL STATE ---- */
let currentLang = 'en';
let currentSlide = 0;
let totalSlides = 0;
let autoSlideInterval = null;

/* ---- DOM READY ---- */
document.addEventListener('DOMContentLoaded', () => {
  initProgressBar();
  initNavbar();
  initHero3D();
  initHeroAnimations();
  initScrollReveal();
  initSkillBars();
  initPortfolioFilter();
  initTestimonialCarousel();
  initContactForm();
  initLanguageToggle();
  initSmoothScroll();
  initHamburger();
  initFloatContact();
});

/* ============================================
   FLOATING CONTACT BUTTON
   ============================================ */
function initFloatContact() {
  const btn = document.getElementById('float-contact');
  if (!btn) return;

  const contact = document.getElementById('contact');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const showThreshold = 400;

    // Hide when near or inside the contact section
    let hideNearContact = false;
    if (contact) {
      const rect = contact.getBoundingClientRect();
      hideNearContact = rect.top < window.innerHeight * 0.8;
    }

    if (scrollY > showThreshold && !hideNearContact) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });
}

/* ============================================
   PROGRESS BAR
   ============================================ */
function initProgressBar() {
  const bar = document.createElement('div');
  bar.className = 'progress-bar';
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = progress + '%';
  });
}

/* ============================================
   NAVBAR
   ============================================ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Active link highlight
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.style.color = 'var(--accent-light)';
          }
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => observer.observe(s));
}

/* ============================================
   HAMBURGER MENU
   ============================================ */
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const navbar   = document.getElementById('navbar');

  function openMenu() {
    hamburger.classList.add('open');
    navLinks.classList.add('open');
    navbar.classList.add('menu-open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    navbar.classList.remove('menu-open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    if (hamburger.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ============================================
   HERO 3D CANVAS — THREE.JS PARTICLE FIELD
   ============================================ */
function initHero3D() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.parentElement.offsetWidth, canvas.parentElement.offsetHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.parentElement.offsetWidth / canvas.parentElement.offsetHeight, 0.1, 1000);
  camera.position.z = 50;

  // --- Particles ---
  const particleCount = 1800;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const colorA = new THREE.Color(0x6366f1); // accent
  const colorB = new THREE.Color(0x06b6d4); // cyan
  const colorC = new THREE.Color(0x8b5cf6); // purple

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 160;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 80;

    const t = Math.random();
    const c = t < 0.5
      ? colorA.clone().lerp(colorB, t * 2)
      : colorB.clone().lerp(colorC, (t - 0.5) * 2);
    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.4,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // --- Grid Mesh ---
  const gridHelper = new THREE.GridHelper(200, 40, 0x6366f1, 0x0c0c14);
  gridHelper.material.opacity = 0.08;
  gridHelper.material.transparent = true;
  gridHelper.position.y = -30;
  scene.add(gridHelper);

  // --- Glowing sphere ---
  const sphereGeo = new THREE.IcosahedronGeometry(12, 1);
  const wireframe = new THREE.WireframeGeometry(sphereGeo);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.15 });
  const sphereMesh = new THREE.LineSegments(wireframe, lineMat);
  sphereMesh.position.set(30, 0, -20);
  scene.add(sphereMesh);

  // Second sphere
  const sphereGeo2 = new THREE.IcosahedronGeometry(7, 2);
  const wf2 = new THREE.WireframeGeometry(sphereGeo2);
  const lm2 = new THREE.LineBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.1 });
  const sphere2 = new THREE.LineSegments(wf2, lm2);
  sphere2.position.set(-35, 10, -15);
  scene.add(sphere2);

  // Mouse interaction
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Resize
  window.addEventListener('resize', () => {
    const w = canvas.parentElement.offsetWidth;
    const h = canvas.parentElement.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });

  // Animate
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    particles.rotation.y = t * 0.04 + mouseX * 0.08;
    particles.rotation.x = mouseY * 0.04;

    sphereMesh.rotation.y = t * 0.3;
    sphereMesh.rotation.x = t * 0.15;
    sphere2.rotation.y = -t * 0.2;
    sphere2.rotation.z = t * 0.1;

    gridHelper.position.z = ((t * 5) % 20) - 10;

    camera.position.x += (mouseX * 3 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 2 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================
   HERO ANIMATIONS — GSAP
   ============================================ */
function initHeroAnimations() {
  if (typeof gsap === 'undefined') {
    // Fallback: show elements without animation
    document.querySelectorAll('.hero-badge, .hero-title, .hero-subtitle, .hero-desc, .hero-actions, .hero-stats').forEach(el => {
      el.style.opacity = '1';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const tl = gsap.timeline({ delay: 0.3 });

  tl.to('#hero-badge', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
    .to('#hero-title', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.3')
    .to('#hero-subtitle', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.5')
    .to('#hero-desc', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    .to('.hero-actions', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.3')
    .to('.hero-stats', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.2');
}

/* ============================================
   SCROLL REVEAL
   ============================================ */
function initScrollReveal() {
  const revealTargets = [
    '.section-header',
    '.service-card',
    '.skill-pill',
    '.skill-bar-item',
    '.portfolio-card',
    '.timeline-item',
    '.edu-card',
    '.beyond-card',
    '.pricing-card',
    '.testimonial-card',
    '.contact-info',
    '.contact-form',
    '.process-strip',
    '.skill-bars',
    '.beyond-tags',
    '.pricing-note',
    '.availability-strip',
  ];

  revealTargets.forEach(selector => {
    document.querySelectorAll(selector).forEach(el => {
      el.classList.add('reveal');
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ============================================
   SKILL BARS
   ============================================ */
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar-fill');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const width = entry.target.getAttribute('data-width');
        entry.target.style.width = width + '%';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  bars.forEach(bar => observer.observe(bar));
}

/* ============================================
   PORTFOLIO FILTER
   ============================================ */
function initPortfolioFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.portfolio-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      cards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        if (filter === 'all' || categories.includes(filter)) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeInUp 0.4s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ============================================
   TESTIMONIALS CAROUSEL
   ============================================ */
function initTestimonialCarousel() {
  const track = document.getElementById('testimonial-track');
  const cards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const dotsContainer = document.getElementById('carousel-dots');

  if (!track || cards.length === 0) return;

  // Determine cards per view
  function cardsPerView() {
    if (window.innerWidth < 769) return 1;
    if (window.innerWidth < 1025) return 2;
    return 3;
  }

  totalSlides = Math.max(1, cards.length - cardsPerView() + 1);

  // Build dots
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('div');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  function updateDots() {
    document.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === currentSlide);
    });
  }

  function getCardWidth() {
    if (cards.length === 0) return 0;
    const card = cards[0];
    const style = getComputedStyle(card);
    const gap = 24; // 1.5rem
    return card.offsetWidth + gap;
  }

  function goToSlide(index) {
    const maxSlide = Math.max(0, cards.length - cardsPerView());
    currentSlide = Math.max(0, Math.min(index, maxSlide));
    const offset = currentSlide * getCardWidth();
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

  // Auto-slide
  autoSlideInterval = setInterval(() => {
    const maxSlide = Math.max(0, cards.length - cardsPerView());
    goToSlide(currentSlide < maxSlide ? currentSlide + 1 : 0);
  }, 5000);

  // Pause on hover
  track.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
  track.addEventListener('mouseleave', () => {
    autoSlideInterval = setInterval(() => {
      const maxSlide = Math.max(0, cards.length - cardsPerView());
      goToSlide(currentSlide < maxSlide ? currentSlide + 1 : 0);
    }, 5000);
  });

  // Touch swipe
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
  });

  window.addEventListener('resize', () => goToSlide(0));
}

/* ============================================
   CONTACT FORM
   ============================================ */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const successMsg = document.getElementById('form-success');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('form-submit');
    btn.style.opacity = '0.7';
    btn.disabled = true;

    // Simulate send (replace with actual backend when ready)
    await new Promise(r => setTimeout(r, 1200));

    btn.style.opacity = '1';
    btn.disabled = false;
    successMsg.classList.add('show');
    form.reset();

    setTimeout(() => successMsg.classList.remove('show'), 5000);
  });

  // Floating label effect
  const inputs = form.querySelectorAll('input, textarea, select');
  inputs.forEach(input => {
    input.addEventListener('focus', () => {
      input.parentElement.querySelector('label').style.color = 'var(--accent-light)';
    });
    input.addEventListener('blur', () => {
      input.parentElement.querySelector('label').style.color = '';
    });
  });
}

/* ============================================
   LANGUAGE TOGGLE
   ============================================ */
function initLanguageToggle() {
  const btn = document.getElementById('lang-toggle');
  const label = document.getElementById('lang-label');
  if (!btn) return;

  // Detect browser language
  const browserLang = navigator.language?.split('-')[0];
  if (browserLang === 'pt') {
    currentLang = 'pt';
    label.textContent = 'PT';
    applyTranslations('pt');
  }

  btn.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'pt' : 'en';
    label.textContent = currentLang.toUpperCase();
    applyTranslations(currentLang);
    // flip animation
    btn.style.transform = 'scale(0.9)';
    setTimeout(() => btn.style.transform = '', 150);
  });

  // Nav CTA
  document.getElementById('nav-cta')?.addEventListener('click', () => {
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
  });
}

function applyTranslations(lang) {
  const t = translations[lang];
  if (!t) return;

  // Text content
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) {
      el.textContent = t[key];
    }
  });

  // Placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (t[key] !== undefined) {
      el.placeholder = t[key];
    }
  });

  // Update html lang attribute
  document.documentElement.lang = lang;
}

/* ============================================
   SMOOTH SCROLL
   ============================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; // navbar height clearance
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ============================================
   CURSOR GLOW (optional enhancement)
   ============================================ */
(function initCursorGlow() {
  if (window.innerWidth < 768) return; // desktop only

  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed; pointer-events: none; z-index: 9999;
    width: 300px; height: 300px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: opacity 0.3s ease;
    top: 0; left: 0;
  `;
  document.body.appendChild(glow);

  let ax = window.innerWidth / 2, ay = window.innerHeight / 2;
  let cx = ax, cy = ay;

  document.addEventListener('mousemove', e => { ax = e.clientX; ay = e.clientY; });

  function smooth() {
    cx += (ax - cx) * 0.08;
    cy += (ay - cy) * 0.08;
    glow.style.left = cx + 'px';
    glow.style.top  = cy + 'px';
    requestAnimationFrame(smooth);
  }
  smooth();
})();

/* ============================================
   COUNTER ANIMATION (hero stats)
   ============================================ */
function initCounters() {
  const counters = document.querySelectorAll('.stat-number');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const raw = el.textContent;
      const numMatch = raw.match(/[\d.]+/);
      if (!numMatch) return;
      const target = parseFloat(numMatch[0]);
      const suffix = raw.replace(numMatch[0], '');
      let start = 0;
      const dur = 1500;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / dur, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target * 10) / 10;
        el.textContent = (Number.isInteger(target) ? Math.round(current) : current) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

document.addEventListener('DOMContentLoaded', initCounters);
