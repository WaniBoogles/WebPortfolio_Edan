(function () {
  'use strict';

  window.EdanPortfolio = window.EdanPortfolio || {};

  // 1. Project Slideshows (4s auto cross-fade, keyboard accessible, full gallery lightbox)
  document.querySelectorAll('.slideshow-window').forEach((win) => {
    const slides = Array.from(win.querySelectorAll('.slide-item'));
    const dots = Array.from(win.querySelectorAll('.slide-dot'));
    const captionEl = win.querySelector('.slide-caption');
    const intervalMs = parseInt(win.dataset.interval || '4000', 10);
    let current = 0;
    let timer = null;

    const showSlide = (idx) => {
      if (!slides.length) return;
      current = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === current));
      dots.forEach((d, i) => {
        const isActive = i === current;
        d.classList.toggle('active', isActive);
        d.setAttribute('aria-selected', String(isActive));
      });
      if (captionEl && slides[current]) {
        captionEl.textContent = slides[current].dataset.caption || '';
      }
    };

    const startAuto = () => {
      if (timer || slides.length < 2) return;
      timer = setInterval(() => {
        if (!document.hidden) showSlide(current + 1);
      }, intervalMs);
    };

    const stopAuto = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const openGallery = () => {
      const gallery = slides
        .map((s) => {
          const img = s.querySelector('img');
          if (!img) return null;
          return {
            src: img.currentSrc || img.src,
            alt: img.alt || '',
            caption: s.dataset.caption || img.alt || 'Preview'
          };
        })
        .filter(Boolean);
      if (!gallery.length) return;
      const modals = window.EdanPortfolio.modals;
      if (modals && typeof modals.openLightbox === 'function') {
        const active = gallery[current] || gallery[0];
        modals.openLightbox(active.src, active.alt, active.caption, gallery, current);
      }
    };

    dots.forEach((dot, i) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        showSlide(i);
        stopAuto();
        startAuto();
      });
    });

    win.addEventListener('pointermove', (e) => {
      const rect = win.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rx = ((e.clientX - rect.left) / rect.width) * 100;
      const ry = ((e.clientY - rect.top) / rect.height) * 100;
      win.style.setProperty('--ox', rx.toFixed(1) + '%');
      win.style.setProperty('--oy', ry.toFixed(1) + '%');
    });

    win.addEventListener('mouseenter', stopAuto);
    win.addEventListener('mouseleave', () => {
      win.style.setProperty('--ox', '50%');
      win.style.setProperty('--oy', '50%');
      startAuto();
    });

    win.addEventListener('click', openGallery);
    win.addEventListener('keydown', (e) => {
      if (e.target !== win) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openGallery();
      }
    });

    startAuto();
  });

  // 2. 1-Click Copy Email Button (works on HTTPS and local file://)
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyEmailLabel = document.getElementById('copyEmailLabel');
  if (copyEmailBtn && copyEmailLabel) {
    let copyTimer = null;
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || 'rhonyuane@gmail.com';
      let ok = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          ok = true;
        } catch (_) {}
      }
      if (!ok) {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand('copy'); } catch (_) {}
        ta.remove();
      }
      if (ok) {
        copyEmailBtn.classList.add('copied');
        copyEmailLabel.textContent = 'Copied!';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copyEmailBtn.classList.remove('copied');
          copyEmailLabel.textContent = 'Copy Email';
        }, 2200);
      }
    });
  }

  // 3. Floating Back-to-Top Button
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    const toggleBackToTop = () => {
      backToTopBtn.classList.toggle('visible', window.scrollY > 420);
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 4. Navbar ScrollSpy (IntersectionObserver)
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    const linkMap = new Map();
    const sections = [];
    navLinks.forEach((a) => {
      const id = (a.getAttribute('href') || '').slice(1);
      const sec = id ? document.getElementById(id) : null;
      if (sec) {
        linkMap.set(id, a);
        sections.push(sec);
      }
    });

    const setActive = (id) => {
      navLinks.forEach((a) => {
        const active = a.getAttribute('href') === '#' + id;
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
  }
})();
