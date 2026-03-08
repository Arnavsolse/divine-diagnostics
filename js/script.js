/* ============================================
   DIVINE DIAGNOSTICS — SCRIPT.JS
   Interactions: Scroll, Nav, FAQ, Animations
   ============================================ */

'use strict';

/* ── SCROLL PROGRESS BAR ── */
const progressBar = document.getElementById('progress-bar');
function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (progressBar) progressBar.style.width = progress + '%';
}

/* ── STICKY HEADER SHADOW ── */
const header = document.getElementById('site-header');
function updateHeader() {
  if (!header) return;
  if (window.scrollY > 60) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}

/* ── ACTIVE NAV LINK ON SCROLL ── */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.site-nav a');

function updateActiveNav() {
  const scrollPos = window.scrollY + 100;
  sections.forEach(section => {
    const top    = section.offsetTop;
    const height = section.offsetHeight;
    const id     = section.getAttribute('id');
    if (scrollPos >= top && scrollPos < top + height) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + id) link.classList.add('active');
      });
    }
  });
}

/* ── THROTTLE UTILITY ── */
function throttle(fn, wait) {
  let last = 0;
  return function(...args) {
    const now = Date.now();
    if (now - last >= wait) { last = now; fn.apply(this, args); }
  };
}

const onScroll = throttle(() => {
  updateProgress();
  updateHeader();
  updateActiveNav();
  revealElements();
}, 16);

window.addEventListener('scroll', onScroll, { passive: true });

/* ── MOBILE HAMBURGER MENU ── */
const hamburger = document.getElementById('hamburger');
const mobileNav  = document.getElementById('mobile-nav');
const overlay    = document.getElementById('nav-overlay');

function openMobileNav() {
  hamburger.classList.add('open');
  mobileNav.classList.add('open');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  hamburger.setAttribute('aria-expanded', 'true');
}

window.closeMobileNav = function() {
  hamburger.classList.remove('open');
  mobileNav.classList.remove('open');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  hamburger.setAttribute('aria-expanded', 'false');
};

if (hamburger) {
  hamburger.addEventListener('click', () => {
    if (mobileNav.classList.contains('open')) {
      closeMobileNav();
    } else {
      openMobileNav();
    }
  });
}

if (overlay) {
  overlay.addEventListener('click', closeMobileNav);
}

// Close on ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mobileNav.classList.contains('open')) closeMobileNav();
});

/* ── SMOOTH SCROLL FOR ANCHOR LINKS ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const headerH = header ? header.offsetHeight + 10 : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── FAQ ACCORDION ── */
window.toggleFaq = function(btn) {
  const item   = btn.closest('.faq-item');
  const answer = item.querySelector('.faq-answer');
  const isOpen = item.classList.contains('open');

  // Close all other items
  document.querySelectorAll('.faq-item.open').forEach(openItem => {
    if (openItem !== item) {
      openItem.classList.remove('open');
      openItem.querySelector('.faq-answer').classList.remove('open');
      openItem.querySelector('button').setAttribute('aria-expanded', 'false');
    }
  });

  // Toggle clicked item
  if (isOpen) {
    item.classList.remove('open');
    answer.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  } else {
    item.classList.add('open');
    answer.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
};

/* ── SCROLL REVEAL (INTERSECTION OBSERVER) ── */
function revealElements() {
  // Fallback for browsers without IntersectionObserver
  const elements = document.querySelectorAll('.fade-up:not(.visible)');
  elements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight - 60) {
      el.classList.add('visible');
    }
  });
}

// Prefer IntersectionObserver for performance
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
} else {
  // Fallback: just show them all
  document.querySelectorAll('.fade-up').forEach(el => el.classList.add('visible'));
}

/* ── BENTO CARD CLICK RIPPLE ── */
document.querySelectorAll('.bento-card').forEach(card => {
  card.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    ripple.style.cssText = `
      position:absolute;
      width:8px;height:8px;
      background:rgba(255,255,255,.4);
      border-radius:50%;
      left:${e.clientX - rect.left}px;
      top:${e.clientY - rect.top}px;
      transform:translate(-50%,-50%) scale(0);
      animation:ripple .6s ease-out forwards;
      pointer-events:none;
    `;
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
});

// Inject ripple keyframe
const style = document.createElement('style');
style.textContent = `@keyframes ripple{to{transform:translate(-50%,-50%) scale(40);opacity:0}}`;
document.head.appendChild(style);

/* ── FAST TRACK HOVER ENHANCEMENT ── */
document.querySelectorAll('.fast-track-item').forEach(item => {
  item.addEventListener('mouseenter', function() {
    this.querySelector('.fast-track-icon').style.transform = 'scale(1.1)';
  });
  item.addEventListener('mouseleave', function() {
    this.querySelector('.fast-track-icon').style.transform = 'scale(1)';
  });
});

/* ── TESTIMONIAL AUTO-ROTATE HIGHLIGHT ── */
let currentTestimonial = 0;
const testimonials = document.querySelectorAll('.testimonial-card');

function rotateTestimonial() {
  if (testimonials.length < 2) return;
  testimonials.forEach(t => t.style.opacity = '0.7');
  testimonials[currentTestimonial].style.opacity = '1';
  testimonials[currentTestimonial].style.transform = 'translateY(-2px)';
  setTimeout(() => {
    testimonials[currentTestimonial].style.transform = 'translateY(0)';
  }, 500);
  currentTestimonial = (currentTestimonial + 1) % testimonials.length;
}

if (testimonials.length > 0) {
  setInterval(rotateTestimonial, 3000);
}

/* ── PHONE NUMBER CLICK TRACKING (console) ── */
document.querySelectorAll('a[href^="tel:"]').forEach(link => {
  link.addEventListener('click', () => {
    console.log('[Divine Diagnostics] Phone call initiated:', link.href);
  });
});

document.querySelectorAll('a[href^="https://wa.me"]').forEach(link => {
  link.addEventListener('click', () => {
    console.log('[Divine Diagnostics] WhatsApp booking initiated');
  });
});

/* ── INIT ── */
updateProgress();
updateHeader();

// Open first FAQ on load for discoverability
const firstFaq = document.querySelector('.faq-item');
if (firstFaq) {
  setTimeout(() => {
    const btn = firstFaq.querySelector('.faq-question');
    if (btn) toggleFaq(btn);
  }, 1200);
}
