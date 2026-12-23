/* ==========================================================================
   Srees Beauty Clinic — Vanilla JavaScript
   Features:
   - Subtle drifting petals in hero (respects prefers-reduced-motion)
   - Selectable services with live running total & sticky bar
   - Occasion finder recommendations + one-tap apply
   - Gallery filtering + full-screen lightbox with swipe & keyboard support
   - Gentle bridal section scroll reveal
   - Booking form with past-date blocking, required service check & WhatsApp URL
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '919188085732';

  const SERVICES = [
    // Face
    {
      id: 'threading',
      group: 'face',
      name: 'Threading',
      price: 50,
      isFrom: false,
      priceOnRequest: false,
      note: 'Clean, gentle shaping'
    },
    {
      id: 'fruit-facial',
      group: 'face',
      name: 'Fruit facial',
      price: 450,
      isFrom: true,
      priceOnRequest: false,
      note: 'Fresh everyday glow'
    },
    {
      id: 'whitening-facial',
      group: 'face',
      name: 'Whitening facial',
      price: 650,
      isFrom: false,
      priceOnRequest: false,
      note: 'Brightening skin care'
    },
    {
      id: 'pearl-facial',
      group: 'face',
      name: 'Pearl facial',
      price: 750,
      isFrom: false,
      priceOnRequest: false,
      note: 'Luminous satin finish'
    },
    {
      id: 'detan-facial',
      group: 'face',
      name: 'De-tan facial',
      price: 750,
      isFrom: false,
      priceOnRequest: false,
      note: 'Removes sun dullness'
    },

    // Hair
    {
      id: 'haircut-wash',
      group: 'hair',
      name: 'Haircut with hair wash',
      price: 350,
      isFrom: false,
      priceOnRequest: false,
      note: 'Cleanse & tailored trim'
    },
    {
      id: 'hair-spa',
      group: 'hair',
      name: 'Hair spa',
      price: 500,
      isFrom: false,
      priceOnRequest: false,
      note: 'Deep conditioning care'
    },
    {
      id: 'dandruff-spa',
      group: 'hair',
      name: 'Dandruff spa',
      price: 750,
      isFrom: false,
      priceOnRequest: false,
      note: 'Clarifying scalp treatment'
    },
    {
      id: 'henna',
      group: 'hair',
      name: 'Henna (black or burgundy)',
      price: 250,
      isFrom: true,
      priceOnRequest: false,
      note: 'Natural shade finish'
    },
    {
      id: 'smoothening',
      group: 'hair',
      name: 'Smoothening',
      price: 3999,
      isFrom: true,
      priceOnRequest: false,
      note: 'Sleek, manageable finish'
    },

    // Bridal & Occasion
    {
      id: 'saree-draping',
      group: 'bridal',
      name: 'Saree draping',
      price: 500,
      isFrom: false,
      priceOnRequest: false,
      note: 'Neat pleats & comfortable fit'
    },
    {
      id: 'bridal-makeover',
      group: 'bridal',
      name: 'Bridal makeover (HD or glass)',
      price: 12000,
      isFrom: true,
      priceOnRequest: false,
      note: 'Complete wedding look'
    },
    {
      id: 'party-makeup',
      group: 'bridal',
      name: 'One-day party makeup',
      price: null,
      isFrom: false,
      priceOnRequest: true,
      note: 'Tailored to your event'
    }
  ];

  const OCCASIONS = {
    everyday: {
      title: 'Everyday Glow',
      description: 'Light, dependable upkeep to leave you feeling refreshed and put together.',
      serviceIds: ['threading', 'fruit-facial', 'haircut-wash']
    },
    brighten: {
      title: 'Fresh & Bright',
      description: 'A calming reset to lift sun tan, revive skin radiance, and soften dry hair.',
      serviceIds: ['detan-facial', 'pearl-facial', 'hair-spa']
    },
    hair: {
      title: 'Hair Refresh',
      description: 'Focus on scalp comfort, healthy shape, and a natural black or burgundy henna tint.',
      serviceIds: ['haircut-wash', 'dandruff-spa', 'henna']
    },
    smooth: {
      title: 'Smooth Finish',
      description: 'Pair long-lasting sleek smoothening with deep nourishment and brightening care.',
      serviceIds: ['smoothening', 'hair-spa', 'whitening-facial']
    },
    party: {
      title: 'Festive / Party',
      description: 'Ready for celebrations with event makeup, crisp saree draping, and a radiant base.',
      serviceIds: ['party-makeup', 'saree-draping', 'whitening-facial']
    },
    bridal: {
      title: 'Bridal Day',
      description: 'HD or glass bridal artistry with neat saree draping and luminous skin prep. Gold covered ornaments are also available.',
      serviceIds: ['bridal-makeover', 'saree-draping', 'pearl-facial']
    }
  };

  const GALLERY_ITEMS = Array.from({ length: 16 }, (_, idx) => {
    const num = idx + 1;
    const padded = String(num).padStart(2, '0');
    return {
      id: `look-${padded}`,
      src: `images/bm${num}.jpeg`,
      categoryLabel: 'Our Looks',
      title: `Look ${padded}`,
      description: 'Bridal makeup and beauty work by Srees Beauty Clinic.'
    };
  });

  // State
  const selectedIds = new Set();
  let activeOccasion = 'everyday';
  const visibleGallery = GALLERY_ITEMS.slice();
  let lightboxIndex = 0;
  let lastTriggerEl = null;
  let toastTimer = null;

  // Helpers
  const serviceMap = new Map(SERVICES.map((s) => [s.id, s]));
  const inrFormatter = new Intl.NumberFormat('en-IN');

  function formatRupees(amount) {
    return `₹${inrFormatter.format(amount)}`;
  }

  function formatServicePrice(service) {
    if (service.priceOnRequest) return 'Price on request';
    return service.isFrom ? `From ${formatRupees(service.price)}` : formatRupees(service.price);
  }

  function calculateTotals(ids) {
    let sum = 0;
    let hasFrom = false;
    let hasOnRequest = false;
    let numericCount = 0;

    ids.forEach((id) => {
      const s = serviceMap.get(id);
      if (!s) return;
      if (s.priceOnRequest) {
        hasOnRequest = true;
      } else {
        sum += s.price;
        numericCount += 1;
        if (s.isFrom) hasFrom = true;
      }
    });

    if (ids.length === 0) {
      return { display: '₹0', shortNote: 'No services selected yet.', sum: 0, hasFrom, hasOnRequest };
    }

    if (numericCount === 0 && hasOnRequest) {
      return {
        display: 'Price on request',
        shortNote: 'Confirmed on WhatsApp based on your look and event.',
        sum: 0,
        hasFrom,
        hasOnRequest
      };
    }

    const base = hasFrom ? `From ${formatRupees(sum)}` : formatRupees(sum);
    if (hasOnRequest) {
      return {
        display: `${base} + request`,
        shortNote: 'Includes a price-on-request service confirmed on WhatsApp.',
        sum,
        hasFrom,
        hasOnRequest
      };
    }

    return {
      display: base,
      shortNote: hasFrom
        ? 'Estimate includes starting prices; final quote confirmed on WhatsApp.'
        : 'Estimated total for the selected services.',
      sum,
      hasFrom,
      hasOnRequest
    };
  }

  function getLocalTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatDisplayDate(isoDate) {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3) return isoDate;
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    return dateObj.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function formatDisplayTime(timeStr) {
    if (!timeStr) return '';
    const [rawH, rawM] = timeStr.split(':').map(Number);
    if (Number.isNaN(rawH) || Number.isNaN(rawM)) return timeStr;
    const suffix = rawH >= 12 ? 'PM' : 'AM';
    const hour12 = rawH % 12 === 0 ? 12 : rawH % 12;
    return `${hour12}:${String(rawM).padStart(2, '0')} ${suffix}`;
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  // 1. Mobile navigation toggle
  function initNav() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      nav.classList.remove('is-open');
    }

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.setAttribute('aria-label', expanded ? 'Open navigation menu' : 'Close navigation menu');
      nav.classList.toggle('is-open', !expanded);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // 2. Hero drifting petals (lightweight & reduced-motion aware)
  function initPetals() {
    const layer = document.getElementById('petal-layer');
    if (!layer) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const count = window.innerWidth < 600 ? 8 : 13;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      const left = ((i * 9.3 + 5) % 94) + (Math.random() * 4 - 2);
      const size = 10 + (i % 4) * 3.5;
      const duration = 15 + (i % 5) * 3.2;
      const delay = -(i * 2.1);
      const sway = (i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 12);

      petal.style.left = `${Math.max(2, Math.min(96, left))}%`;
      petal.style.setProperty('--petal-size', `${size}px`);
      petal.style.setProperty('--petal-duration', `${duration}s`);
      petal.style.setProperty('--petal-delay', `${delay}s`);
      petal.style.setProperty('--petal-sway', `${sway}px`);
      fragment.appendChild(petal);
    }

    layer.appendChild(fragment);
  }

  // 3. Render service lists
  function renderServices() {
    const containers = {
      face: document.getElementById('service-list-face'),
      hair: document.getElementById('service-list-hair'),
      bridal: document.getElementById('service-list-bridal')
    };

    Object.values(containers).forEach((el) => {
      if (el) el.innerHTML = '';
    });

    SERVICES.forEach((service) => {
      const target = containers[service.group];
      if (!target) return;

      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'service-item-btn';
      btn.dataset.serviceId = service.id;
      btn.setAttribute('aria-pressed', String(selectedIds.has(service.id)));

      const check = document.createElement('span');
      check.className = 'service-check';
      check.setAttribute('aria-hidden', 'true');

      const textWrap = document.createElement('span');
      textWrap.className = 'service-text';

      const nameEl = document.createElement('span');
      nameEl.className = 'service-name';
      nameEl.textContent = service.name;

      const metaEl = document.createElement('span');
      metaEl.className = 'service-meta';
      metaEl.textContent = service.note;

      textWrap.append(nameEl, metaEl);

      const priceEl = document.createElement('span');
      priceEl.className = service.priceOnRequest
        ? 'service-price service-price--request'
        : 'service-price';
      priceEl.textContent = formatServicePrice(service);

      btn.append(check, textWrap, priceEl);
      btn.addEventListener('click', () => toggleService(service.id));

      li.appendChild(btn);
      target.appendChild(li);
    });
  }

  function toggleService(serviceId) {
    const service = serviceMap.get(serviceId);
    if (!service) return;

    if (selectedIds.has(serviceId)) {
      selectedIds.delete(serviceId);
      showToast(`Removed ${service.name}`);
    } else {
      selectedIds.add(serviceId);
      showToast(`Added ${service.name}`);
    }
    syncSelectionUI();
  }

  function clearAllServices() {
    if (selectedIds.size === 0) return;
    selectedIds.clear();
    syncSelectionUI();
    showToast('Cleared selected services');
  }

  function syncSelectionUI() {
    // Update service buttons
    document.querySelectorAll('.service-item-btn').forEach((btn) => {
      const id = btn.dataset.serviceId;
      btn.setAttribute('aria-pressed', String(selectedIds.has(id)));
    });

    const idsArray = Array.from(selectedIds);
    const totals = calculateTotals(idsArray);
    const countLabel =
      idsArray.length === 1 ? '1 service selected' : `${idsArray.length} services selected`;

    // Sticky bottom bar
    const stickyBar = document.getElementById('sticky-bar');
    const stickyCount = document.getElementById('sticky-count');
    const stickyTotal = document.getElementById('sticky-total');

    if (stickyBar && stickyCount && stickyTotal) {
      const hasItems = idsArray.length > 0;
      stickyBar.hidden = !hasItems;
      document.body.classList.toggle('has-sticky-bar', hasItems);
      stickyCount.textContent = countLabel;
      stickyTotal.textContent = totals.display;
    }

    // Booking summary card
    const summaryList = document.getElementById('booking-selected-list');
    const totalDisplay = document.getElementById('booking-total-display');
    const totalNote = document.getElementById('booking-total-note');
    const clearBtn = document.getElementById('booking-clear-btn');
    const errorServices = document.getElementById('error-services');

    if (summaryList) {
      summaryList.innerHTML = '';
      if (idsArray.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'summary-empty';
        empty.textContent = 'No services selected yet. Tap services above or pick an occasion to add suggestions.';
        summaryList.appendChild(empty);
      } else {
        idsArray.forEach((id) => {
          const s = serviceMap.get(id);
          if (!s) return;

          const row = document.createElement('div');
          row.className = 'summary-item';

          const main = document.createElement('div');
          main.className = 'summary-item-main';

          const nameSpan = document.createElement('span');
          nameSpan.className = 'summary-item-name';
          nameSpan.textContent = s.name;

          const priceSpan = document.createElement('span');
          priceSpan.className = 'summary-item-price';
          priceSpan.textContent = formatServicePrice(s);

          main.append(nameSpan, priceSpan);

          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'summary-remove';
          removeBtn.setAttribute('aria-label', `Remove ${s.name}`);
          removeBtn.innerHTML = '&times;';
          removeBtn.addEventListener('click', () => {
            selectedIds.delete(s.id);
            syncSelectionUI();
          });

          row.append(main, removeBtn);
          summaryList.appendChild(row);
        });
      }
    }

    if (totalDisplay) totalDisplay.textContent = totals.display;
    if (totalNote) {
      totalNote.textContent =
        idsArray.length === 0
          ? 'Select at least one service before sending your booking request.'
          : totals.shortNote;
    }
    if (clearBtn) clearBtn.hidden = idsArray.length === 0;
    if (errorServices && idsArray.length > 0) errorServices.textContent = '';
  }

  // 4. Bridal gentle reveal on scroll
  function initBridalReveal() {
    const bridalEl = document.getElementById('bridal-showcase');
    if (!bridalEl) return;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      bridalEl.classList.add('is-visible');
      return;
    }

    bridalEl.classList.add('js-reveal-ready');
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    observer.observe(bridalEl);
  }

  // 5. Occasion finder
  function initOccasionFinder() {
    const buttons = document.querySelectorAll('.occasion-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeOccasion = btn.dataset.occasion;
        buttons.forEach((b) =>
          b.setAttribute('aria-pressed', String(b.dataset.occasion === activeOccasion))
        );
        renderOccasionResult();
      });
    });

    renderOccasionResult();
  }

  function renderOccasionResult() {
    const container = document.getElementById('occasion-result');
    const data = OCCASIONS[activeOccasion];
    if (!container || !data) return;

    const totals = calculateTotals(data.serviceIds);

    container.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'occasion-result-head';

    const title = document.createElement('h3');
    title.className = 'occasion-result-title';
    title.textContent = `Suggested for ${data.title}`;

    const desc = document.createElement('p');
    desc.className = 'occasion-result-desc';
    desc.textContent = data.description;

    head.append(title, desc);

    const list = document.createElement('ul');
    list.className = 'occasion-suggested-list';
    data.serviceIds.forEach((id) => {
      const s = serviceMap.get(id);
      if (!s) return;
      const li = document.createElement('li');
      li.className = 'occasion-suggested-item';

      const name = document.createElement('span');
      name.textContent = s.name;

      const price = document.createElement('span');
      price.className = 'occasion-suggested-price';
      price.textContent = formatServicePrice(s);

      li.append(name, price);
      list.appendChild(li);
    });

    const footer = document.createElement('div');
    footer.className = 'occasion-result-footer';

    const est = document.createElement('div');
    est.className = 'occasion-est';
    est.append('Estimated pairing:');
    const strong = document.createElement('strong');
    strong.textContent = totals.display;
    est.appendChild(strong);

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'btn btn-primary';
    applyBtn.textContent = 'Select suggested services';
    applyBtn.addEventListener('click', () => {
      data.serviceIds.forEach((id) => selectedIds.add(id));
      syncSelectionUI();
      showToast(`Added ${data.title} services to your selection`);
    });

    footer.append(est, applyBtn);
    container.append(head, list, footer);
  }

  // 6. Our Looks gallery & full-screen lightbox with swipe & keyboard
  function initGallery() {
    renderGallery();
    initLightboxEvents();
  }

  function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;

    grid.innerHTML = '';

    visibleGallery.forEach((item, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-card';
      btn.setAttribute('aria-label', `Open ${item.title} from Our Looks in full-screen viewer`);

      const thumb = document.createElement('div');
      thumb.className = 'gallery-thumb';

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = `${item.title} — Srees Beauty Clinic`;
      img.width = 1066;
      img.height = 1600;
      img.loading = index < 4 ? 'eager' : 'lazy';
      thumb.appendChild(img);

      const meta = document.createElement('div');
      meta.className = 'gallery-card-meta';

      const title = document.createElement('span');
      title.className = 'gallery-card-title';
      title.textContent = item.title;

      meta.append(title);
      btn.append(thumb, meta);

      btn.addEventListener('click', () => openLightbox(index, btn));
      grid.appendChild(btn);
    });
  }

  function openLightbox(index, triggerEl) {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox || visibleGallery.length === 0) return;

    lastTriggerEl = triggerEl || document.activeElement;
    lightboxIndex = index;
    updateLightboxContent();

    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    document.getElementById('lightbox-close')?.focus();
  }

  function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function stepLightbox(delta) {
    if (visibleGallery.length === 0) return;
    lightboxIndex = (lightboxIndex + delta + visibleGallery.length) % visibleGallery.length;
    updateLightboxContent();
  }

  function updateLightboxContent() {
    const item = visibleGallery[lightboxIndex];
    if (!item) return;

    const img = document.getElementById('lightbox-image');
    const title = document.getElementById('lightbox-title');
    const desc = document.getElementById('lightbox-desc');
    const cat = document.getElementById('lightbox-category');
    const counter = document.getElementById('lightbox-counter');

    if (img) {
      img.src = item.src;
      img.alt = `${item.title} — Srees Beauty Clinic`;
    }
    if (title) title.textContent = item.title;
    if (desc) desc.textContent = item.description;
    if (cat) cat.textContent = item.categoryLabel;
    if (counter) counter.textContent = `${lightboxIndex + 1} / ${visibleGallery.length}`;
  }

  function initLightboxEvents() {
    const lightbox = document.getElementById('lightbox');
    const backdrop = document.getElementById('lightbox-backdrop');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const stage = document.getElementById('lightbox-stage');

    if (!lightbox) return;

    backdrop?.addEventListener('click', closeLightbox);
    closeBtn?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', () => stepLightbox(-1));
    nextBtn?.addEventListener('click', () => stepLightbox(1));

    // Keyboard navigation + focus trap inside modal
    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (e.key === 'Tab') {
        const focusable = [closeBtn, prevBtn, nextBtn].filter(Boolean);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Touch swipe support
    if (stage) {
      let startX = null;
      let startY = null;

      stage.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length !== 1) return;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
        },
        { passive: true }
      );

      stage.addEventListener(
        'touchend',
        (e) => {
          if (startX === null || startY === null || e.changedTouches.length !== 1) return;
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          startX = null;
          startY = null;

          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            stepLightbox(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );
    }
  }

  // 7. Booking form validation + WhatsApp prefill
  function initBookingForm() {
    const form = document.getElementById('booking-form');
    const nameInput = document.getElementById('client-name');
    const dateInput = document.getElementById('appointment-date');
    const timeInput = document.getElementById('appointment-time');
    const notesInput = document.getElementById('client-notes');

    const errorName = document.getElementById('error-name');
    const errorDate = document.getElementById('error-date');
    const errorTime = document.getElementById('error-time');
    const errorServices = document.getElementById('error-services');

    const readyCard = document.getElementById('whatsapp-ready');
    const previewEl = document.getElementById('whatsapp-preview');
    const fallbackLink = document.getElementById('whatsapp-fallback-link');

    if (!form || !dateInput) return;

    // Set min attribute dynamically to today (blocks past dates)
    const todayISO = getLocalTodayISO();
    dateInput.setAttribute('min', todayISO);

    dateInput.addEventListener('change', () => {
      const currentToday = getLocalTodayISO();
      if (dateInput.value && dateInput.value < currentToday) {
        errorDate.textContent = 'Please choose today or a future date.';
        dateInput.setAttribute('aria-invalid', 'true');
      } else {
        errorDate.textContent = '';
        dateInput.removeAttribute('aria-invalid');
      }
    });

    nameInput?.addEventListener('input', () => {
      if (nameInput.value.trim()) {
        errorName.textContent = '';
        nameInput.removeAttribute('aria-invalid');
      }
    });

    timeInput?.addEventListener('input', () => {
      if (timeInput.value) {
        errorTime.textContent = '';
        timeInput.removeAttribute('aria-invalid');
      }
    });

    document.getElementById('sticky-clear-btn')?.addEventListener('click', clearAllServices);
    document.getElementById('booking-clear-btn')?.addEventListener('click', clearAllServices);

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let valid = true;
      let firstInvalid = null;

      const nameVal = nameInput.value.trim();
      const dateVal = dateInput.value;
      const timeVal = timeInput.value;
      const notesVal = notesInput.value.trim();
      const currentToday = getLocalTodayISO();

      // Clear previous errors
      errorName.textContent = '';
      errorDate.textContent = '';
      errorTime.textContent = '';
      errorServices.textContent = '';
      nameInput.removeAttribute('aria-invalid');
      dateInput.removeAttribute('aria-invalid');
      timeInput.removeAttribute('aria-invalid');

      if (!nameVal) {
        errorName.textContent = 'Please enter your name.';
        nameInput.setAttribute('aria-invalid', 'true');
        valid = false;
        firstInvalid = firstInvalid || nameInput;
      }

      if (!dateVal) {
        errorDate.textContent = 'Please choose a preferred date.';
        dateInput.setAttribute('aria-invalid', 'true');
        valid = false;
        firstInvalid = firstInvalid || dateInput;
      } else if (dateVal < currentToday) {
        errorDate.textContent = 'Past dates cannot be booked. Please pick today or a future date.';
        dateInput.setAttribute('aria-invalid', 'true');
        valid = false;
        firstInvalid = firstInvalid || dateInput;
      }

      if (!timeVal) {
        errorTime.textContent = 'Please choose a preferred time.';
        timeInput.setAttribute('aria-invalid', 'true');
        valid = false;
        firstInvalid = firstInvalid || timeInput;
      }

      if (selectedIds.size === 0) {
        errorServices.textContent = 'Please select at least one service before booking.';
        valid = false;
      }

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const idsArray = Array.from(selectedIds);
      const totals = calculateTotals(idsArray);
      const serviceLines = idsArray.map((id) => {
        const s = serviceMap.get(id);
        return `• ${s.name} (${formatServicePrice(s)})`;
      });

      const lines = [
        'Hello Srees Beauty Clinic,',
        '',
        'I would like to request an appointment:',
        `Name: ${nameVal}`,
        `Date: ${formatDisplayDate(dateVal)}`,
        `Time: ${formatDisplayTime(timeVal)}`,
        '',
        'Services:',
        ...serviceLines,
        '',
        `Estimated Total: ${totals.display}`
      ];

      if (notesVal) {
        lines.push(`Notes: ${notesVal}`);
      }

      lines.push('', 'Please let me know if this slot is available. Thank you!');

      const message = lines.join('\n');
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      if (previewEl) previewEl.textContent = message;
      if (fallbackLink) fallbackLink.href = waUrl;
      if (readyCard) readyCard.hidden = false;

      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your booking details');
    });
  }

  // Initialize everything
  initNav();
  initPetals();
  renderServices();
  syncSelectionUI();
  initBridalReveal();
  initOccasionFinder();
  initGallery();
  initBookingForm();
})();
