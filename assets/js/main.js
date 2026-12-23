/* ==========================================================================
   Ayurviveka Marma Chikitsa Kendra — Shared Interactive Logic
   Handles: Mobile navigation drawer, EN/ಕನ್ನಡ toggle (persisted),
            Interactive Marma point diagram, and Appointment booking form.
   ========================================================================== */

(function () {
  'use strict';

  var LANG_STORAGE_KEY = 'ayurviveka_lang';

  /* ---------- 1. Mobile Navigation Drawer ---------- */
  function initMobileMenu() {
    var menuBtn = document.getElementById('menu-toggle');
    var mobileNav = document.getElementById('mobile-nav');
    if (!menuBtn || !mobileNav) return;

    function setOpen(isOpen) {
      mobileNav.hidden = !isOpen;
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      var iconOpen = menuBtn.querySelector('[data-menu-icon="open"]');
      var iconClose = menuBtn.querySelector('[data-menu-icon="close"]');
      if (iconOpen && iconClose) {
        if (isOpen) {
          iconOpen.setAttribute('hidden', '');
          iconClose.removeAttribute('hidden');
        } else {
          iconOpen.removeAttribute('hidden');
          iconClose.setAttribute('hidden', '');
        }
      }
    }

    menuBtn.addEventListener('click', function () {
      setOpen(mobileNav.hidden);
    });

    // Close menu when a link is clicked (especially in-page anchors like #doctor)
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileNav.hidden) {
        setOpen(false);
        menuBtn.focus();
      }
    });

    // Reset if viewport grows to desktop nav breakpoint
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960 && !mobileNav.hidden) {
        setOpen(false);
      }
    });
  }

  /* ---------- 2. Bilingual EN / ಕನ್ನಡ Toggle ---------- */
  var currentLang = 'en';

  function getStoredLang() {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) === 'kn' ? 'kn' : 'en';
    } catch (_) {
      return 'en';
    }
  }

  function storeLang(lang) {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (_) {
      /* ignore storage errors in restricted contexts */
    }
  }

  function applyLanguage(lang) {
    currentLang = lang === 'kn' ? 'kn' : 'en';
    document.documentElement.lang = currentLang === 'kn' ? 'kn' : 'en';

    var translatable = document.querySelectorAll('[data-i18n-kn]');
    translatable.forEach(function (el) {
      if (!el.dataset.i18nEn) {
        el.dataset.i18nEn = el.textContent.trim();
      }
      el.textContent = currentLang === 'kn' ? el.dataset.i18nKn : el.dataset.i18nEn;
    });

    var label = document.getElementById('lang-label');
    if (label) {
      label.textContent = currentLang === 'kn' ? 'ಕನ್ನಡ / EN' : 'EN / ಕನ್ನಡ';
    }

    var toggle = document.getElementById('lang-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(currentLang === 'kn'));
    }

    // Notify interactive modules (e.g., marma diagram detail card)
    document.dispatchEvent(new CustomEvent('ayurviveka:langchange', { detail: { lang: currentLang } }));
  }

  function initLanguageToggle() {
    var toggle = document.getElementById('lang-toggle');
    currentLang = getStoredLang();
    if (currentLang === 'kn') {
      applyLanguage('kn');
    } else {
      // Cache English originals upfront
      document.querySelectorAll('[data-i18n-kn]').forEach(function (el) {
        if (!el.dataset.i18nEn) {
          el.dataset.i18nEn = el.textContent.trim();
        }
      });
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        var next = currentLang === 'kn' ? 'en' : 'kn';
        storeLang(next);
        applyLanguage(next);
      });
    }
  }

  /* ---------- 3. Interactive Marma Diagram (About Marma page) ---------- */
  function initMarmaDiagram() {
    var detailCard = document.getElementById('marma-detail-card');
    var regionEl = document.getElementById('marma-region');
    var titleEl = document.getElementById('marma-title');
    var descEl = document.getElementById('marma-desc');
    if (!detailCard || !regionEl || !titleEl || !descEl) return;

    var points = {
      adhipati: {
        en: {
          region: 'Crown of the Head',
          title: 'Adhipati Marma',
          desc: 'Located at the crown of the head. Gentle stimulation is traditionally used to support mental calm, ease tension headaches, and encourage restful sleep.'
        },
        kn: {
          region: 'ತಲೆಯ ಮೇಲ್ಭಾಗ (ನೆತ್ತಿ)',
          title: 'ಅಧಿಪತಿ ಮರ್ಮ',
          desc: 'ತಲೆಯ ಮೇಲ್ಭಾಗದಲ್ಲಿರುವ ಪ್ರಮುಖ ಮರ್ಮ ಬಿಂದು. ಸೌಮ್ಯ ಉತ್ತೇಜನೆಯು ಮನಸ್ಸಿನ ಶಾಂತಿ, ತಲೆನೋವು ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ನೆಮ್ಮದಿಯ ನಿದ್ರೆಗೆ ಸಹಕರಿಸುತ್ತದೆ.'
        }
      },
      sthapani: {
        en: {
          region: 'Between the Eyebrows',
          title: 'Sthapani Marma',
          desc: 'Situated between the eyebrows. Often included in Digital Detox and Mental Health sessions to relieve eye strain and promote relaxation.'
        },
        kn: {
          region: 'ಹುಬ್ಬುಗಳ ಮಧ್ಯಭಾಗ',
          title: 'ಸ್ಥಾಪನಿ ಮರ್ಮ',
          desc: 'ಹುಬ್ಬುಗಳ ನಡುವೆ ಇರುವ ಬಿಂದು. ಡಿಜಿಟಲ್ ಡಿಟಾಕ್ಸ್ ಮತ್ತು ಮಾನಸಿಕ ಆರೋಗ್ಯ ಚಿಕಿತ್ಸೆಯಲ್ಲಿ ಕಣ್ಣಿನ ಆಯಾಸ ನಿವಾರಣೆ ಮತ್ತು ವಿಶ್ರಾಂತಿಗಾಗಿ ಬಳಸಲಾಗುತ್ತದೆ.'
        }
      },
      amsa: {
        en: {
          region: 'Shoulder & Upper Back',
          title: 'Amsa Marma',
          desc: 'Located along the upper trapezius and shoulder region. Focused on easing neck stiffness, shoulder tightness, and desk posture fatigue.'
        },
        kn: {
          region: 'ಭುಜ ಮತ್ತು ಮೇಲ್ಬೆನ್ನು',
          title: 'ಅಂಸ ಮರ್ಮ',
          desc: 'ಭುಜ ಮತ್ತು ಕತ್ತಿನ ಮೇಲ್ಭಾಗದಲ್ಲಿರುವ ಬಿಂದು. ಕತ್ತಿನ ಬಿಗಿತ, ಭುಜದ ನೋವು ಮತ್ತು ದೀರ್ಘಕಾಲ ಕುಳಿತು ಕೆಲಸ ಮಾಡುವ ಆಯಾಸವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಸಹಾಯಕವಾಗಿದೆ.'
        }
      },
      hridaya: {
        en: {
          region: 'Center of the Chest',
          title: 'Hridaya Marma',
          desc: 'Situated at the center of the sternum. Gently addressed in stress-management care to support calm breathing and emotional steadiness.'
        },
        kn: {
          region: 'ಎದೆಯ ಮಧ್ಯಭಾಗ',
          title: 'ಹೃದಯ ಮರ್ಮ',
          desc: 'ಎದೆಯ ಮಧ್ಯಭಾಗದಲ್ಲಿರುವ ಸೂಕ್ಷ್ಮ ಬಿಂದು. ಒತ್ತಡ ನಿರ್ವಹಣೆಯಲ್ಲಿ ಶಾಂತ ಉಸಿರಾಟ ಮತ್ತು ಭಾವನಾತ್ಮಕ ಸಮತೋಲನಕ್ಕೆ ಬೆಂಬಲ ನೀಡುತ್ತದೆ.'
        }
      },
      nabhi: {
        en: {
          region: 'Abdominal Center',
          title: 'Nabhi Marma',
          desc: 'Located at the navel region, considered a central balancing point in Ayurveda for vitality and core comfort.'
        },
        kn: {
          region: 'ಹೊಟ್ಟೆಯ ಮಧ್ಯಭಾಗ (ಹೊಕ್ಕುಳ)',
          title: 'ನಾಭಿ ಮರ್ಮ',
          desc: 'ಹೊಕ್ಕುಳ ಭಾಗದಲ್ಲಿರುವ ಬಿಂದು. ಆಯುರ್ವೇದದಲ್ಲಿ ಇದನ್ನು ದೇಹದ ಶಕ್ತಿ ಮತ್ತು ಸಮತೋಲನದ ಕೇಂದ್ರವೆಂದು ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ.'
        }
      },
      kshipra: {
        en: {
          region: 'Hand (Thumb–Index Web)',
          title: 'Kshipra Marma',
          desc: 'Found in the webbing between the thumb and index finger. Used gently for upper-limb comfort and tension release.'
        },
        kn: {
          region: 'ಕೈ (ಹೆಬ್ಬೆರಳು–ತೋರುಬೆರಳು ನಡುವೆ)',
          title: 'ಕ್ಷಿಪ್ರ ಮರ್ಮ',
          desc: 'ಹೆಬ್ಬೆರಳು ಮತ್ತು ತೋರುಬೆರಳಿನ ನಡುವಿನ ಭಾಗದಲ್ಲಿರುತ್ತದೆ. ಕೈಗಳ ಆರಾಮ ಮತ್ತು ಒತ್ತಡ ನಿವಾರಣೆಗೆ ಸೌಮ್ಯವಾಗಿ ಬಳಸಲಾಗುತ್ತದೆ.'
        }
      },
      janu: {
        en: {
          region: 'Knee Joint',
          title: 'Janu Marma',
          desc: 'Located around the knee joint. Addressed in Pain Management sessions to support joint comfort and ease of movement.'
        },
        kn: {
          region: 'ಮೊಣಕಾಲು ಕೀಲು',
          title: 'ಜಾನು ಮರ್ಮ',
          desc: 'ಮೊಣಕಾಲಿನ ಸುತ್ತಲಿನ ಭಾಗದಲ್ಲಿರುತ್ತದೆ. ನೋವು ನಿರ್ವಹಣೆ ಚಿಕಿತ್ಸೆಯಲ್ಲಿ ಕೀಲುಗಳ ಆರಾಮ ಮತ್ತು ಸುಗಮ ಚಲನೆಗೆ ಸಹಕರಿಸುತ್ತದೆ.'
        }
      }
    };

    var activeKey = 'adhipati';
    var hotspots = document.querySelectorAll('.marma-hotspot');
    var tabs = document.querySelectorAll('.marma-tab');

    function renderPoint(key, animate) {
      var entry = points[key];
      if (!entry) return;
      activeKey = key;
      var content = entry[currentLang] || entry.en;

      if (animate) {
        detailCard.classList.add('is-updating');
        window.setTimeout(function () {
          regionEl.textContent = content.region;
          titleEl.textContent = content.title;
          descEl.textContent = content.desc;
          detailCard.classList.remove('is-updating');
        }, 90);
      } else {
        regionEl.textContent = content.region;
        titleEl.textContent = content.title;
        descEl.textContent = content.desc;
      }

      hotspots.forEach(function (g) {
        var isActive = g.dataset.point === key;
        g.classList.toggle('is-active', isActive);
        g.setAttribute('aria-pressed', String(isActive));
      });

      tabs.forEach(function (btn) {
        var isActive = btn.dataset.pointBtn === key;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }

    hotspots.forEach(function (el) {
      el.addEventListener('click', function () {
        renderPoint(el.dataset.point, true);
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderPoint(el.dataset.point, true);
        }
      });
    });

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderPoint(btn.dataset.pointBtn, true);
      });
    });

    document.addEventListener('ayurviveka:langchange', function () {
      renderPoint(activeKey, false);
    });

    renderPoint('adhipati', false);
  }

  /* ---------- 4. Appointment Form (Contact page) ---------- */
  function initBookingForm() {
    var form = document.getElementById('booking-form');
    if (!form) return;

    var nameInput = document.getElementById('patient-name');
    var phoneInput = document.getElementById('patient-phone');
    var concernSelect = document.getElementById('concern-select');
    var dateInput = document.getElementById('preferred-date');
    var slotSelect = document.getElementById('time-slot');
    var sundayNote = document.getElementById('sunday-note');
    var confirmation = document.getElementById('booking-confirmation');
    var summaryEl = document.getElementById('confirmation-summary');
    var waLinkEl = document.getElementById('confirmation-whatsapp');

    // Pre-select concern from URL query param (e.g., contact.html?concern=Digital%20Detox)
    if (concernSelect) {
      var params = new URLSearchParams(window.location.search);
      var concernParam = params.get('concern');
      if (concernParam) {
        var normalized = concernParam.trim().toLowerCase();
        Array.prototype.forEach.call(concernSelect.options, function (opt) {
          if (opt.value.toLowerCase() === normalized) {
            concernSelect.value = opt.value;
          }
        });
      }
    }

    // Prevent picking past dates
    if (dateInput) {
      var today = new Date();
      var yyyy = today.getFullYear();
      var mm = String(today.getMonth() + 1).padStart(2, '0');
      var dd = String(today.getDate()).padStart(2, '0');
      dateInput.min = yyyy + '-' + mm + '-' + dd;
    }

    function validateDate() {
      if (!dateInput || !sundayNote) return true;
      if (!dateInput.value) {
        sundayNote.hidden = true;
        dateInput.setCustomValidity('');
        dateInput.removeAttribute('aria-invalid');
        return true;
      }
      var parts = dateInput.value.split('-');
      var chosen = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      var isSunday = chosen.getDay() === 0;
      sundayNote.hidden = !isSunday;
      if (isSunday) {
        dateInput.setCustomValidity('Clinic is closed on Sundays. Please pick Monday–Saturday.');
        dateInput.setAttribute('aria-invalid', 'true');
        return false;
      }
      dateInput.setCustomValidity('');
      dateInput.removeAttribute('aria-invalid');
      return true;
    }

    if (dateInput) {
      dateInput.addEventListener('change', validateDate);
      dateInput.addEventListener('input', validateDate);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateDate()) {
        dateInput.reportValidity();
        return;
      }
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var name = nameInput ? nameInput.value.trim() : '';
      var phone = phoneInput ? phoneInput.value.trim() : '';
      var concern = concernSelect ? concernSelect.value : '';
      var dateVal = dateInput ? dateInput.value : '';
      var slot = slotSelect ? slotSelect.value : '';

      var formattedDate = dateVal;
      if (dateVal) {
        var p = dateVal.split('-');
        var dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        formattedDate = dt.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });
      }

      if (summaryEl) {
        summaryEl.textContent = name + ' • ' + concern + ' • ' + formattedDate + ' (' + slot + ')';
      }

      if (waLinkEl) {
        var message = 'Namaskara, I would like to request an appointment at Ayurviveka Marma Chikitsa Kendra.\n'
          + 'Name: ' + name + '\n'
          + 'Phone: ' + phone + '\n'
          + 'Concern: ' + concern + '\n'
          + 'Preferred Date: ' + formattedDate + '\n'
          + 'Time Slot: ' + slot;
        waLinkEl.href = 'https://wa.me/919187549118?text=' + encodeURIComponent(message);
      }

      if (confirmation) {
        confirmation.hidden = false;
        confirmation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  /* ---------- 5. Sticky Header Elevation & Scroll Progress Bar ---------- */
  function initHeaderScroll() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    // Create hairline scroll reading progress bar docked under header
    var progressWrap = document.createElement('div');
    progressWrap.className = 'scroll-progress';
    progressWrap.setAttribute('aria-hidden', 'true');
    var progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    progressWrap.appendChild(progressBar);
    header.appendChild(progressWrap);

    function update() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      header.classList.toggle('is-scrolled', scrollTop > 12);
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  /* ---------- 6. Directional Scroll-Reveal Animations ---------- */
  function initScrollReveal() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (!('IntersectionObserver' in window)) {
      return;
    }

    var targets = document.querySelectorAll(
      'main > section:not(.hero) .section-head, ' +
      'main > section:not(.hero) .section-head-row, ' +
      '.service-card, .condition-card, .step-card, ' +
      '.diagram-card, .timings-card, .callout-sage, ' +
      '.service-detail-media, .service-detail-body, ' +
      '.split-doctor .media-frame, .split-doctor .content-stack-lg, ' +
      '.split-grid .content-stack-lg, ' +
      '.accordion-item, .disclaimer-box, .form-card, .info-card'
    );

    if (!targets.length) return;

    // Assign crisp stagger & subtle directional glides on split layouts
    var parentCounts = new Map();
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

    function revealAll() {
      document.querySelectorAll('.js-reveal:not(.is-visible)').forEach(function (el) {
        el.classList.add('is-visible');
      });
    }

    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      // Above-the-fold items remain visible immediately
      if (rect.top < window.innerHeight * 0.96) {
        return;
      }
      var parent = el.parentElement;
      var idx = parentCounts.get(parent) || 0;
      parentCounts.set(parent, idx + 1);
      var delay = Math.min(idx * 90, 360);
      el.style.setProperty('--reveal-delay', delay + 'ms');

      // Subtle directional slide on wide split grids (desktop)
      if (window.innerWidth >= 1024) {
        if (el.matches('.split-doctor .media-frame, .service-detail-media')) {
          var isReversed = el.closest('.is-reversed');
          el.classList.add(isReversed ? 'reveal-right' : 'reveal-left');
        } else if (el.matches('.split-doctor .content-stack-lg, .service-detail-body')) {
          var isRevBody = el.closest('.is-reversed');
          el.classList.add(isRevBody ? 'reveal-left' : 'reveal-right');
        } else if (el.matches('.diagram-card')) {
          el.classList.add('reveal-right');
        } else if (el.matches('.split-grid .content-stack-lg')) {
          el.classList.add('reveal-left');
        }
      }

      el.classList.add('js-reveal');
      observer.observe(el);
    });

    // Safeguard for direct #anchor links or print
    if (window.location.hash) {
      window.setTimeout(revealAll, 150);
    }
    window.addEventListener('beforeprint', revealAll);
  }

  /* ---------- 0. Full-Screen Video Intro Overlay (Home page) ---------- */
  var INTRO_STORAGE_KEY = 'ayurviveka_intro_seen';

  function initIntroVideo() {
    var overlay = document.getElementById('intro-overlay');
    var video = document.getElementById('intro-video');
    var skipBtn = document.getElementById('intro-skip');
    var soundBtn = document.getElementById('intro-sound');
    var soundLabel = document.getElementById('intro-sound-label');
    var progressBar = document.getElementById('intro-progress-bar');
    var replayBtn = document.getElementById('replay-intro');
    if (!overlay || !video) return;

    var dismissed = false;
    var stallTimer = null;

    function markSeen() {
      try {
        sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
      } catch (_) {
        /* ignore storage errors */
      }
    }

    function clearStallTimer() {
      if (stallTimer) {
        window.clearTimeout(stallTimer);
        stallTimer = null;
      }
    }

    function setSoundUI(isUnmuted) {
      if (!soundBtn) return;
      soundBtn.setAttribute('aria-pressed', String(isUnmuted));
      soundBtn.setAttribute('aria-label', isUnmuted ? 'Mute intro audio' : 'Unmute intro audio');
      var mIcon = soundBtn.querySelector('[data-sound-icon="muted"]');
      var uIcon = soundBtn.querySelector('[data-sound-icon="unmuted"]');
      if (mIcon && uIcon) {
        if (isUnmuted) {
          mIcon.setAttribute('hidden', '');
          uIcon.removeAttribute('hidden');
        } else {
          mIcon.removeAttribute('hidden');
          uIcon.setAttribute('hidden', '');
        }
      }
      if (soundLabel) {
        soundLabel.textContent = isUnmuted ? 'Mute' : 'Sound On';
      }
    }

    function dismissIntro() {
      if (dismissed) return;
      dismissed = true;
      clearStallTimer();
      markSeen();
      if (progressBar) {
        progressBar.style.transform = 'scaleX(1)';
      }
      overlay.classList.add('is-leaving');
      document.documentElement.classList.remove('intro-active');
      window.setTimeout(function () {
        document.documentElement.classList.add('intro-skipped');
        overlay.classList.add('is-hidden');
        try {
          video.pause();
        } catch (_) {
          /* ignore */
        }
      }, 720);
    }

    function startIntro(shouldForce) {
      dismissed = false;
      clearStallTimer();
      if (progressBar) {
        progressBar.style.transform = 'scaleX(0)';
      }
      overlay.classList.remove('is-hidden', 'is-leaving');
      document.documentElement.classList.remove('intro-skipped');
      document.documentElement.classList.add('intro-active');

      video.muted = !shouldForce ? true : video.muted;
      setSoundUI(!video.muted);
      try {
        video.currentTime = 0;
      } catch (_) {
        /* ignore if not ready yet */
      }

      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          // Retry muted if browser blocked sound autoplay
          video.muted = true;
          setSoundUI(false);
          var retry = video.play();
          if (retry && typeof retry.catch === 'function') {
            retry.catch(function () {
              // If playback still cannot start, never trap the visitor
              dismissIntro();
            });
          }
        });
      }

      // Safety fallback only if video never begins advancing
      stallTimer = window.setTimeout(function () {
        if (!dismissed && video.currentTime === 0 && video.readyState < 2) {
          dismissIntro();
        }
      }, 4500);
    }

    // Wire events
    video.addEventListener('playing', clearStallTimer);
    video.addEventListener('ended', dismissIntro);
    video.addEventListener('error', dismissIntro);
    video.addEventListener('timeupdate', function () {
      if (progressBar && video.duration > 0) {
        var pct = Math.min(Math.max(video.currentTime / video.duration, 0), 1);
        progressBar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
      }
    });

    if (skipBtn) {
      skipBtn.addEventListener('click', dismissIntro);
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        video.muted = !video.muted;
        setSoundUI(!video.muted);
        if (!video.muted) {
          var p = video.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.documentElement.classList.contains('intro-active')) {
        dismissIntro();
      }
    });

    if (replayBtn) {
      replayBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'auto' });
        video.muted = false;
        setSoundUI(true);
        startIntro(true);
      });
    }

    // Initial page visit check
    if (document.documentElement.classList.contains('intro-active')) {
      startIntro(false);
    } else {
      overlay.classList.add('is-hidden');
      try {
        video.pause();
      } catch (_) {
        /* ignore */
      }
    }
  }

  /* ---------- Initialize ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initIntroVideo();
    initMobileMenu();
    initLanguageToggle();
    initMarmaDiagram();
    initBookingForm();
    initHeaderScroll();
    initScrollReveal();
  });
})();
