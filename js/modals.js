(function () {
  'use strict';

  window.EdanPortfolio = window.EdanPortfolio || {};

  const getData = () => window.EdanPortfolio.data || {};

  // Lightbox Modal + Gallery Navigation
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbCounter = document.getElementById('lightboxCounter');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');
  const lbClose = document.getElementById('lightboxClose');

  // Project Extended Details Modal
  const projModal = document.getElementById('projectDetailsModal');
  const projModalTitle = document.getElementById('projModalTitle');
  const projModalOverview = document.getElementById('projModalOverview');
  const projModalFeatures = document.getElementById('projModalFeatures');
  const projModalNote = document.getElementById('projModalNote');
  const projModalRepo = document.getElementById('projModalRepo');
  const projModalClose = document.getElementById('projModalClose');

  // Language, Technology & Soft Skill Overview Modal
  const infoModal = document.getElementById('infoModal');
  const infoModalTitle = document.getElementById('infoModalTitle');
  const infoModalImg = document.getElementById('infoModalImg');
  const infoModalName = document.getElementById('infoModalName');
  const infoModalCat = document.getElementById('infoModalCat');
  const infoModalDesc = document.getElementById('infoModalDesc');
  const infoModalUsage = document.getElementById('infoModalUsage');
  const infoModalClose = document.getElementById('infoModalClose');

  const allModals = [lightbox, projModal, infoModal].filter(Boolean);
  const FOCUSABLE_SEL = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

  let lastFocusedEl = null;
  let activeGallery = [];
  let activeGalleryIdx = 0;

  const getOpenModal = () => allModals.find((m) => m.classList.contains('open')) || null;

  const syncBodyModalState = () => {
    const anyOpen = allModals.some((m) => m.classList.contains('open'));
    document.documentElement.classList.toggle('modal-open', anyOpen);
    document.body.classList.toggle('modal-open', anyOpen);
  };

  const focusModal = (modal, preferredBtn) => {
    if (!modal) return;
    const target = preferredBtn || modal.querySelector(FOCUSABLE_SEL);
    if (target && typeof target.focus === 'function') {
      requestAnimationFrame(() => target.focus());
    }
  };

  const restoreFocus = () => {
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      const el = lastFocusedEl;
      lastFocusedEl = null;
      requestAnimationFrame(() => el.focus());
    }
  };

  const renderLightboxSlide = () => {
    const item = activeGallery[activeGalleryIdx];
    if (!item || !lbImg || !lbTitle) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt || '';
    lbTitle.textContent = item.caption || item.alt || 'Preview';

    const multi = activeGallery.length > 1;
    if (lbPrev) lbPrev.hidden = !multi;
    if (lbNext) lbNext.hidden = !multi;
    if (lbCounter) {
      lbCounter.hidden = !multi;
      lbCounter.textContent = multi ? `${activeGalleryIdx + 1} / ${activeGallery.length}` : '';
    }
  };

  const stepLightbox = (delta) => {
    if (activeGallery.length < 2) return;
    activeGalleryIdx = (activeGalleryIdx + delta + activeGallery.length) % activeGallery.length;
    renderLightboxSlide();
  };

  const openLightbox = (src, alt, caption, gallery, startIndex) => {
    if (!lightbox || !lbImg || !lbTitle) return false;
    if (Array.isArray(gallery) && gallery.length) {
      activeGallery = gallery;
      activeGalleryIdx = Math.max(0, Math.min(startIndex || 0, gallery.length - 1));
    } else if (src) {
      activeGallery = [{ src, alt: alt || '', caption: caption || alt || 'Preview' }];
      activeGalleryIdx = 0;
    } else {
      return false;
    }

    if (!getOpenModal()) lastFocusedEl = document.activeElement;
    renderLightboxSlide();
    lightbox.classList.add('open');
    syncBodyModalState();
    focusModal(lightbox, lbClose);
    return true;
  };

  const closeModal = (modal) => {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    syncBodyModalState();
    if (!getOpenModal()) restoreFocus();
  };

  const closeLightbox = () => closeModal(lightbox);
  const closeProjModal = () => closeModal(projModal);
  const closeInfoModal = () => closeModal(infoModal);

  const closeAllModals = () => {
    const wasOpen = allModals.some((m) => m.classList.contains('open'));
    allModals.forEach((m) => m.classList.remove('open'));
    syncBodyModalState();
    if (wasOpen) restoreFocus();
    return wasOpen;
  };

  const openProjectModalByKey = (key) => {
    const { projectDetailsData } = getData();
    const item = projectDetailsData && projectDetailsData[key];
    if (!item || !projModal) return false;

    if (!getOpenModal()) lastFocusedEl = document.activeElement;
    projModalTitle.textContent = item.title;
    projModalOverview.textContent = item.overview;
    projModalFeatures.innerHTML = '';
    item.features.forEach(([lead, desc]) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = lead + ' ';
      li.appendChild(strong);
      li.appendChild(document.createTextNode(desc));
      projModalFeatures.appendChild(li);
    });
    projModalNote.textContent = item.note || '';
    if (item.repo) {
      projModalRepo.href = item.repo;
      projModalRepo.style.display = 'inline-flex';
    } else {
      projModalRepo.style.display = 'none';
    }
    projModal.classList.add('open');
    syncBodyModalState();
    focusModal(projModal, projModalClose);
    return true;
  };

  const openInfoModalByKey = (key) => {
    const { infoCatalog } = getData();
    const entry = infoCatalog && infoCatalog[key];
    if (!entry || !infoModal) return false;

    if (!getOpenModal()) lastFocusedEl = document.activeElement;
    infoModalTitle.textContent = entry.name + ' Overview';
    infoModalImg.src = entry.icon;
    infoModalImg.alt = entry.name + ' icon';
    infoModalName.textContent = entry.name;
    infoModalCat.textContent = entry.cat;
    infoModalDesc.textContent = entry.desc;
    infoModalUsage.textContent = entry.usage;
    infoModal.classList.add('open');
    syncBodyModalState();
    focusModal(infoModal, infoModalClose);
    return true;
  };

  // Close & gallery navigation controls
  if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  if (projModalClose) projModalClose.addEventListener('click', closeProjModal);
  if (projModal) {
    projModal.addEventListener('click', (e) => {
      if (e.target === projModal) closeProjModal();
    });
  }

  if (infoModalClose) infoModalClose.addEventListener('click', closeInfoModal);
  if (infoModal) {
    infoModal.addEventListener('click', (e) => {
      if (e.target === infoModal) closeInfoModal();
    });
  }

  // Trigger bindings
  document.querySelectorAll('[data-project-details]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModalByKey(btn.dataset.projectDetails));
  });

  document.querySelectorAll('[data-info]').forEach((trigger) => {
    trigger.addEventListener('click', () => openInfoModalByKey(trigger.dataset.info));
  });

  // Keyboard handling: Escape dismissal, Lightbox Left/Right navigation, and Tab focus trap
  window.addEventListener('keydown', (e) => {
    const openModal = getOpenModal();

    if (e.key === 'Escape') {
      const closedAny = closeAllModals();
      if (!closedAny) {
        const term = window.EdanPortfolio && window.EdanPortfolio.terminal;
        if (term && typeof term.isMaximized === 'function' && term.isMaximized()) {
          term.unmaximizeTerminal();
        }
      }
      return;
    }

    if (!openModal) return;

    if (openModal === lightbox && activeGallery.length > 1) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
        return;
      }
    }

    if (e.key === 'Tab') {
      const focusables = Array.from(openModal.querySelectorAll(FOCUSABLE_SEL)).filter(
        (el) => !el.hidden && el.offsetParent !== null
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  window.EdanPortfolio.modals = {
    openProjectModalByKey,
    openInfoModalByKey,
    openLightbox,
    closeLightbox,
    closeProjModal,
    closeInfoModal,
    closeAllModals
  };
})();
