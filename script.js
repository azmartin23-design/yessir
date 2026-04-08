/* ============================================
   VOIDWEAR — Cyberpunk Interactive Engine
   ============================================ */

(function () {
  'use strict';

  // ---------- Loading Screen ----------
  const loadingScreen = document.getElementById('loading-screen');

  function hideLoader() {
    loadingScreen.classList.add('hidden');
    document.body.style.overflow = '';
    initScrollReveal();
  }

  document.body.style.overflow = 'hidden';
  window.addEventListener('load', () => {
    setTimeout(hideLoader, 2200);
  });

  // ---------- Matrix Rain ----------
  const matrixCanvas = document.getElementById('matrix-rain');
  const matrixCtx = matrixCanvas.getContext('2d');

  function resizeMatrix() {
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;
  }
  resizeMatrix();
  window.addEventListener('resize', resizeMatrix);

  const matrixChars = 'VOIDWEAR01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
  const matrixFontSize = 14;
  let matrixColumns = Math.floor(matrixCanvas.width / matrixFontSize);
  let matrixDrops = new Array(matrixColumns).fill(1);

  function drawMatrix() {
    matrixCtx.fillStyle = 'rgba(5, 5, 8, 0.05)';
    matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    matrixCtx.fillStyle = '#00f0ff';
    matrixCtx.font = matrixFontSize + 'px monospace';

    for (let i = 0; i < matrixDrops.length; i++) {
      const char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
      const x = i * matrixFontSize;
      const y = matrixDrops[i] * matrixFontSize;

      matrixCtx.globalAlpha = Math.random() * 0.5 + 0.3;
      matrixCtx.fillText(char, x, y);
      matrixCtx.globalAlpha = 1;

      if (y > matrixCanvas.height && Math.random() > 0.975) {
        matrixDrops[i] = 0;
      }
      matrixDrops[i]++;
    }
  }

  setInterval(drawMatrix, 50);

  window.addEventListener('resize', () => {
    matrixColumns = Math.floor(matrixCanvas.width / matrixFontSize);
    const newDrops = new Array(matrixColumns).fill(1);
    for (let i = 0; i < Math.min(matrixDrops.length, newDrops.length); i++) {
      newDrops[i] = matrixDrops[i];
    }
    matrixDrops = newDrops;
  });

  // ---------- Particle System ----------
  const particleCanvas = document.getElementById('particles');
  const particleCtx = particleCanvas.getContext('2d');

  function resizeParticles() {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  }
  resizeParticles();
  window.addEventListener('resize', resizeParticles);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * particleCanvas.width;
      this.y = Math.random() * particleCanvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.hue = Math.random() > 0.5 ? 185 : 320; // cyan or magenta
      this.life = Math.random() * 200 + 100;
      this.maxLife = this.life;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life--;

      if (this.life <= 0 || this.x < 0 || this.x > particleCanvas.width || this.y < 0 || this.y > particleCanvas.height) {
        this.reset();
      }
    }

    draw() {
      const lifeRatio = this.life / this.maxLife;
      const alpha = this.opacity * lifeRatio;
      particleCtx.beginPath();
      particleCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      particleCtx.fillStyle = this.hue === 185
        ? `rgba(0, 240, 255, ${alpha})`
        : `rgba(255, 0, 170, ${alpha})`;
      particleCtx.fill();

      // Glow
      particleCtx.beginPath();
      particleCtx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
      particleCtx.fillStyle = this.hue === 185
        ? `rgba(0, 240, 255, ${alpha * 0.1})`
        : `rgba(255, 0, 170, ${alpha * 0.1})`;
      particleCtx.fill();
    }
  }

  const particles = [];
  const particleCount = 60;
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function drawParticles() {
    particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 150) {
          const alpha = (1 - dist / 150) * 0.08;
          particleCtx.beginPath();
          particleCtx.moveTo(particles[i].x, particles[i].y);
          particleCtx.lineTo(particles[j].x, particles[j].y);
          particleCtx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
          particleCtx.lineWidth = 0.5;
          particleCtx.stroke();
        }
      }
    }

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(drawParticles);
  }

  drawParticles();

  // ---------- Parallax Depth ----------
  function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-depth]');

    document.addEventListener('mousemove', (e) => {
      const mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      const mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

      parallaxElements.forEach(el => {
        const depth = parseFloat(el.dataset.depth);
        const moveX = mouseX * depth * 20;
        const moveY = mouseY * depth * 20;
        el.style.transform = `translate(${moveX}px, ${moveY}px)`;
      });
    });
  }

  initParallax();

  // ---------- HUD Navigation ----------
  const navToggle = document.getElementById('nav-toggle');
  const hudNav = document.getElementById('hud-nav');
  const hudItems = document.querySelectorAll('.hud-item');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    hudNav.classList.toggle('open');
  });

  // Smooth scroll to sections
  const sectionMap = {
    '01': 'collections',
    '02': 'lookbook',
    '03': 'manifesto',
    '04': 'neural-shop',
    '05': 'contact'
  };

  hudItems.forEach(item => {
    item.addEventListener('click', () => {
      const index = item.dataset.index;
      const targetId = sectionMap[index];
      const target = document.getElementById(targetId);

      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile nav
        navToggle.classList.remove('active');
        hudNav.classList.remove('open');
      }
    });
  });

  // Active nav tracking on scroll
  function updateActiveNav() {
    const scrollPos = window.scrollY + window.innerHeight / 3;

    Object.entries(sectionMap).forEach(([index, id]) => {
      const section = document.getElementById(id);
      if (!section) return;
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const item = document.querySelector(`.hud-item[data-index="${index}"]`);

      if (scrollPos >= top && scrollPos < bottom) {
        item.classList.add('active');
        item.querySelector('.hud-number').style.color = 'var(--neon-cyan)';
        item.querySelector('.hud-number').style.textShadow = 'var(--glow-cyan-intense)';
      } else {
        item.classList.remove('active');
        item.querySelector('.hud-number').style.color = '';
        item.querySelector('.hud-number').style.textShadow = '';
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // ---------- Scroll Reveal ----------
  function initScrollReveal() {
    const revealElements = [
      ...document.querySelectorAll('.section-header'),
      ...document.querySelectorAll('.collection-card'),
      ...document.querySelectorAll('.lookbook-item'),
      ...document.querySelectorAll('.shop-item'),
      ...document.querySelector('.manifesto-content') ? [document.querySelector('.manifesto-content')] : [],
      ...document.querySelector('.hero-image-block') ? [document.querySelector('.hero-image-block')] : [],
      ...document.querySelector('.hero-title-wrapper') ? [document.querySelector('.hero-title-wrapper')] : []
    ];

    revealElements.forEach(el => {
      el.classList.add('reveal');
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }

  // ---------- Binary Stream Generator ----------
  function generateBinaryStream() {
    const container = document.getElementById('binary-stream');
    if (!container) return;

    let stream = '';
    for (let i = 0; i < 2000; i++) {
      stream += Math.random() > 0.5 ? '1' : '0';
      if (i % 8 === 7) stream += ' ';
      if (i % 40 === 39) stream += '  ';
    }
    container.textContent = stream;
  }

  generateBinaryStream();
  setInterval(generateBinaryStream, 5000);

  // ---------- Colophon Timestamp ----------
  function updateTimestamp() {
    const el = document.getElementById('colophon-time');
    if (!el) return;

    const now = new Date();
    const year = 2089;
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ms = String(now.getMilliseconds()).padStart(3, '0');

    el.textContent = `${year}.${month}.${day} :: ${hours}:${minutes}:${seconds}.${ms}`;
  }

  updateTimestamp();
  setInterval(updateTimestamp, 50);

  // ---------- Colophon Hash Generator ----------
  function generateHash() {
    const el = document.getElementById('colophon-hash');
    if (!el) return;

    const chars = '0123456789abcdef';
    let hash = 'SHA-256: ';
    for (let i = 0; i < 32; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)];
      if (i % 8 === 7 && i < 31) hash += ':';
    }
    el.textContent = hash;
  }

  generateHash();
  setInterval(generateHash, 3000);

  // ---------- Random Glitch Burst ----------
  function triggerGlitchBurst() {
    const elements = document.querySelectorAll('.glitch-text');
    const randomEl = elements[Math.floor(Math.random() * elements.length)];
    if (!randomEl) return;

    randomEl.style.animation = 'none';
    randomEl.offsetHeight; // reflow
    randomEl.style.animation = '';

    // Brief intense glitch
    randomEl.style.textShadow = `
      -3px 0 rgba(255, 0, 170, 0.8),
      3px 0 rgba(0, 240, 255, 0.8),
      0 0 20px rgba(0, 240, 255, 0.6)
    `;

    setTimeout(() => {
      randomEl.style.textShadow = '';
    }, 100);
  }

  setInterval(triggerGlitchBurst, 4000);

  // ---------- Neon Flicker on Nav Logo ----------
  function triggerNeonFlicker() {
    const logoText = document.querySelector('.hud-logo-text');
    if (!logoText) return;

    const shouldFlicker = Math.random() > 0.7;
    if (!shouldFlicker) return;

    logoText.style.opacity = '0.4';
    logoText.style.textShadow = 'none';

    setTimeout(() => {
      logoText.style.opacity = '1';
      logoText.style.textShadow = '';
    }, 80);

    setTimeout(() => {
      logoText.style.opacity = '0.6';
      logoText.style.textShadow = '0 0 5px rgba(0, 240, 255, 0.3)';
    }, 160);

    setTimeout(() => {
      logoText.style.opacity = '1';
      logoText.style.textShadow = '';
    }, 250);
  }

  setInterval(triggerNeonFlicker, 3000);

  // ---------- VHS Glitch Effect on Image Hover ----------
  document.querySelectorAll('.image-cyber-filter').forEach(filter => {
    const parent = filter.closest('.holographic') || filter.closest('.collection-card') || filter.closest('.lookbook-item');
    if (!parent) return;

    parent.addEventListener('mouseenter', () => {
      filter.style.filter = 'contrast(1.2) brightness(0.85) saturate(1.3)';
      filter.style.transform = 'scale(1.02)';
      filter.style.transition = 'all 0.3s ease';
    });

    parent.addEventListener('mouseleave', () => {
      filter.style.filter = 'contrast(1.1) brightness(0.9)';
      filter.style.transform = 'scale(1)';
    });
  });

  // ---------- Random Scanline Jitter ----------
  const scanlineOverlay = document.querySelector('.scanline-overlay');

  function scanlineJitter() {
    if (!scanlineOverlay) return;

    if (Math.random() > 0.85) {
      const offset = (Math.random() - 0.5) * 4;
      scanlineOverlay.style.transform = `translateY(${offset}px)`;

      setTimeout(() => {
        scanlineOverlay.style.transform = '';
      }, 50);
    }
  }

  setInterval(scanlineJitter, 200);

  // ---------- HUD Label Hover Glitch ----------
  hudItems.forEach(item => {
    const label = item.querySelector('.hud-label');
    if (!label) return;

    item.addEventListener('mouseenter', () => {
      const originalText = label.getAttribute('data-text');
      const glitchChars = '!@#$%^&*()_+{}|:<>?';
      let iterations = 0;

      const interval = setInterval(() => {
        label.textContent = originalText
          .split('')
          .map((char, index) => {
            if (index < iterations) return originalText[index];
            return glitchChars[Math.floor(Math.random() * glitchChars.length)];
          })
          .join('');

        iterations += 1 / 2;
        if (iterations >= originalText.length) {
          label.textContent = originalText;
          clearInterval(interval);
        }
      }, 30);
    });

    item.addEventListener('mouseleave', () => {
      label.textContent = label.getAttribute('data-text');
    });
  });

  // ---------- Cursor Trail (Desktop Only) ----------
  if (window.matchMedia('(pointer: fine)').matches) {
    const cursorDot = document.createElement('div');
    cursorDot.style.cssText = `
      position: fixed;
      width: 6px;
      height: 6px;
      background: var(--neon-cyan);
      border-radius: 50%;
      pointer-events: none;
      z-index: 99999;
      box-shadow: 0 0 10px rgba(0, 240, 255, 0.6), 0 0 20px rgba(0, 240, 255, 0.3);
      transition: transform 0.1s ease;
      mix-blend-mode: screen;
    `;
    document.body.appendChild(cursorDot);

    const cursorTrail = document.createElement('div');
    cursorTrail.style.cssText = `
      position: fixed;
      width: 30px;
      height: 30px;
      border: 1px solid rgba(0, 240, 255, 0.3);
      border-radius: 50%;
      pointer-events: none;
      z-index: 99998;
      transition: all 0.15s ease;
      mix-blend-mode: screen;
    `;
    document.body.appendChild(cursorTrail);

    let mouseX = 0, mouseY = 0;
    let trailX = 0, trailY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX - 3 + 'px';
      cursorDot.style.top = mouseY - 3 + 'px';
    });

    function animateTrail() {
      trailX += (mouseX - trailX) * 0.15;
      trailY += (mouseY - trailY) * 0.15;
      cursorTrail.style.left = trailX - 15 + 'px';
      cursorTrail.style.top = trailY - 15 + 'px';
      requestAnimationFrame(animateTrail);
    }
    animateTrail();

    // Cursor interaction states
    const interactiveElements = document.querySelectorAll('a, button, .hud-item, .collection-card, .lookbook-item, .shop-item');

    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.style.transform = 'scale(2)';
        cursorDot.style.background = 'var(--neon-magenta)';
        cursorDot.style.boxShadow = '0 0 10px rgba(255, 0, 170, 0.6), 0 0 20px rgba(255, 0, 170, 0.3)';
        cursorTrail.style.width = '50px';
        cursorTrail.style.height = '50px';
        cursorTrail.style.left = trailX - 25 + 'px';
        cursorTrail.style.top = trailY - 25 + 'px';
        cursorTrail.style.borderColor = 'rgba(255, 0, 170, 0.4)';
      });

      el.addEventListener('mouseleave', () => {
        cursorDot.style.transform = 'scale(1)';
        cursorDot.style.background = 'var(--neon-cyan)';
        cursorDot.style.boxShadow = '0 0 10px rgba(0, 240, 255, 0.6), 0 0 20px rgba(0, 240, 255, 0.3)';
        cursorTrail.style.width = '30px';
        cursorTrail.style.height = '30px';
        cursorTrail.style.borderColor = 'rgba(0, 240, 255, 0.3)';
      });
    });
  }

  // ---------- Smooth Scroll with Holographic Transition ----------
  let lastScrollTop = 0;
  const heroSection = document.getElementById('hero');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const heroHeight = heroSection ? heroSection.offsetHeight : 0;

    // Parallax scroll for hero
    if (heroSection && scrollTop < heroHeight) {
      const heroContent = heroSection.querySelector('.hero-content');
      if (heroContent) {
        const progress = scrollTop / heroHeight;
        heroContent.style.transform = `translateY(${scrollTop * 0.3}px)`;
        heroContent.style.opacity = 1 - progress * 0.8;
      }
    }

    lastScrollTop = scrollTop;
  }, { passive: true });

  // ---------- Typewriter Effect for Manifesto ----------
  function initTypewriter() {
    const el = document.querySelector('.manifesto-lead');
    if (!el) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          el.style.animation = 'typewriterReveal 1.5s steps(60) forwards';
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(el);
  }

  // Add typewriter keyframes dynamically
  const style = document.createElement('style');
  style.textContent = `
    @keyframes typewriterReveal {
      0% { clip-path: inset(0 100% 0 0); }
      100% { clip-path: inset(0 0 0 0); }
    }
  `;
  document.head.appendChild(style);

  initTypewriter();

  // ---------- Console Easter Egg ----------
  console.log(
    '%c VOIDWEAR %c Neural Fashion Collective ',
    'background: #00f0ff; color: #050508; font-family: monospace; font-weight: bold; padding: 4px 8px;',
    'background: #050508; color: #00f0ff; font-family: monospace; padding: 4px 8px;'
  );
  console.log('%c NR-2089-Ω | PROTOCOL: VW-DARK-7.2.1 | UPLINK: ACTIVE', 'color: #8888aa; font-family: monospace;');

})();
