// ============================================
// Living Waters Incorporated — Site Scripts
// ============================================

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('main-nav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close menu after tapping a link (mobile)
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Nav dropdown (Our Wings) ---------- */
  var dropdownToggles = document.querySelectorAll('.dropdown-toggle');

  dropdownToggles.forEach(function (toggle) {
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      var parent = toggle.closest('.has-dropdown');
      if (!parent) return;
      var isOpen = parent.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  document.addEventListener('click', function (e) {
    document.querySelectorAll('.has-dropdown.open').forEach(function (parent) {
      if (!parent.contains(e.target)) {
        parent.classList.remove('open');
        var t = parent.querySelector('.dropdown-toggle');
        if (t) t.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* ---------- Floating social sidebar toggle ---------- */
  var socialFloat = document.getElementById('socialFloat');
  var socialToggle = document.getElementById('socialFloatToggle');

  if (socialFloat && socialToggle) {
    socialToggle.addEventListener('click', function () {
      var collapsed = socialFloat.classList.toggle('collapsed');
      socialToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    });
  }

  /* ---------- Pinned scroll-scrub gallery ---------- */
  function initScrubGalleries() {
    var sections = document.querySelectorAll('.scrub-gallery');
    if (!sections.length) return;

    var desktopMq = window.matchMedia('(min-width: 781px)');
    var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    sections.forEach(function (section) {
      var sticky = section.querySelector('.scrub-sticky');
      var track = section.querySelector('.scrub-track');
      var fill = section.querySelector('.scrub-progress-fill');
      if (!sticky || !track) return;

      function pinnedModeActive() {
        return desktopMq.matches && !reduceMq.matches;
      }

      function maxTranslate() {
        return Math.max(track.scrollWidth - sticky.clientWidth, 0);
      }

      function layout() {
        if (!pinnedModeActive()) {
          section.style.height = '';
          track.style.transform = '';
          if (fill) fill.style.width = '0%';
          return;
        }
        section.style.height = (window.innerHeight + maxTranslate()) + 'px';
      }

      function update() {
        if (!pinnedModeActive()) return;
        var rect = section.getBoundingClientRect();
        var scrollRoom = section.offsetHeight - window.innerHeight;
        var scrolledInto = -rect.top;
        var progress = scrollRoom > 0
          ? Math.min(Math.max(scrolledInto / scrollRoom, 0), 1)
          : 0;
        var translate = progress * maxTranslate();
        track.style.transform = 'translateX(' + (-translate) + 'px)';
        if (fill) fill.style.width = (progress * 100) + '%';
      }

      layout();
      update();

      window.addEventListener('resize', function () {
        layout();
        update();
      });

      window.addEventListener('scroll', function () {
        window.requestAnimationFrame(update);
      }, { passive: true });
    });
  }

  initScrubGalleries();

  /* ---------- Hero image slider (homepage only) ---------- */
  (function initHeroSlider() {
    var slider = document.getElementById('heroSlider');
    if (!slider) return;

    var slides = slider.querySelectorAll('.hs-slide');
    var pageButtons = slider.querySelectorAll('.hs-page');
    var prevBtn = document.getElementById('heroPrev');
    var nextBtn = document.getElementById('heroNext');
    var current = 0;
    var timer = null;
    var AUTOPLAY_MS = 5500;

    function goTo(index) {
      index = (index + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var isActive = i === index;
        s.classList.toggle('is-active', isActive);
        var video = s.querySelector('video');
        if (video) {
          if (isActive) {
            video.currentTime = 0;
            video.play().catch(function () { /* autoplay may be blocked; poster image still shows */ });
          } else {
            video.pause();
          }
        }
        if (s.heroYouTube) {
          if (isActive) s.heroYouTube.play(); else s.heroYouTube.pause();
        }
      });
      pageButtons.forEach(function (b, i) { b.classList.toggle('is-active', i === index); });
      current = index;
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    // A video marked data-advance-on-end plays to the finish, then the slider moves on.
    slides.forEach(function (s) {
      var v = s.querySelector('video[data-advance-on-end]');
      if (v) v.addEventListener('ended', function () { if (s.classList.contains('is-active')) { next(); } });
    });

    function holdingOnVideo() {
      if (slides[current] && slides[current].heroYouTube) return slides[current].heroYouTube.shouldHold();
      var v = slides[current] && slides[current].querySelector('video[data-advance-on-end]');
      return !!(v && !v.ended);
    }

    function startAutoplay() {
      stopAutoplay();
      timer = window.setInterval(function () { if (!holdingOnVideo()) next(); }, AUTOPLAY_MS);
    }
    function stopAutoplay() {
      if (timer) window.clearInterval(timer);
    }

    pageButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        goTo(parseInt(btn.getAttribute('data-index'), 10) || 0);
        startAutoplay();
      });
    });
    if (nextBtn) nextBtn.addEventListener('click', function () { next(); startAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { prev(); startAutoplay(); });

    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', startAutoplay);

    // A slide holding [data-youtube] streams a clip from YouTube, then the slider moves on.
    // Until it plays (or if YouTube is unreachable) the poster image shows instead.
    slides.forEach(function (slide) {
      var box = slide.querySelector('[data-youtube]');
      if (!box) return;
      var start = parseFloat(box.getAttribute('data-start')) || 0;
      var end = parseFloat(box.getAttribute('data-end')) || start + 15;
      var toggle = slide.querySelector('.hs-sound-toggle');
      var player = null;
      var ready = false;
      var startedAt = 0; // when the slide opened, then when playback began
      var playing = false;

      function isActive() { return slide.classList.contains('is-active'); }

      slide.heroYouTube = {
        play: function () { startedAt = Date.now(); playing = false; if (ready) player.loadVideoById({ videoId: box.getAttribute('data-youtube'), startSeconds: start }); },
        pause: function () { playing = false; box.classList.remove('is-playing'); if (ready) player.pauseVideo(); },
        // Hold the slide while the clip plays, and for up to 10 seconds while it loads.
        shouldHold: function () {
          var state = ready ? player.getPlayerState() : -1;
          if (state === 1 || state === 3) return true;
          return !playing && Date.now() - startedAt < 10000;
        }
      };

      function createPlayer() {
        player = new YT.Player(box.querySelector('.hs-yt-frame > div'), {
          videoId: box.getAttribute('data-youtube'),
          playerVars: { autoplay: 0, mute: 1, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, start: Math.floor(start) },
          events: {
            onReady: function () {
              ready = true;
              player.mute();
              var frame = player.getIframe();
              frame.setAttribute('tabindex', '-1');
              frame.setAttribute('title', slide.querySelector('.hs-caption-title').textContent);
              if (isActive()) slide.heroYouTube.play();
            },
            onStateChange: function (e) {
              if (e.data === 1) {
                if (player.unloadModule) player.unloadModule('captions'); // the lyrics are already in the video
                if (!isActive()) player.pauseVideo();
                else if (!playing) { playing = true; startedAt = Date.now(); }
              }
              if (e.data === 0 && isActive()) next();
            }
          }
        });
      }

      window.setInterval(function () {
        if (!ready || !isActive()) return;
        // Keep the poster up until YouTube's own title and buttons have faded out.
        if (playing && Date.now() - startedAt > 3800) box.classList.add('is-playing');
        var finished = player.getPlayerState() === 1 && player.getCurrentTime() >= end;
        // Never wait on a stalled stream for more than a few seconds past the clip length.
        var stalled = playing && Date.now() - startedAt > (end - start + 5) * 1000;
        if (finished || stalled) next();
      }, 250);

      if (toggle) toggle.addEventListener('click', function () {
        if (!ready) return;
        var turnOn = player.isMuted();
        if (turnOn) player.unMute(); else player.mute();
        toggle.setAttribute('aria-pressed', turnOn ? 'true' : 'false');
        toggle.setAttribute('aria-label', turnOn ? 'Turn sound off' : 'Turn sound on');
        toggle.querySelector('.hs-sound-icon').innerHTML = turnOn ? '&#128266;' : '&#128264;';
      });

      var previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (previousReady) previousReady();
        createPlayer();
      };
      var api = document.createElement('script');
      api.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(api);
    });

    goTo(0);
    startAutoplay();

    slides.forEach(function (slide) {
      var video = slide.querySelector('video');
      var toggle = slide.querySelector('.hs-sound-toggle');
      if (!video || !toggle) return;
      toggle.addEventListener('click', function () {
        video.muted = !video.muted;
        var isUnmuted = !video.muted;
        toggle.setAttribute('aria-pressed', isUnmuted ? 'true' : 'false');
        toggle.setAttribute('aria-label', isUnmuted ? 'Turn sound off' : 'Turn sound on');
        toggle.querySelector('.hs-sound-icon').innerHTML = isUnmuted ? '&#128266;' : '&#128264;';
        video.play().catch(function () { /* ignore */ });
      });
    });

    // A video marked data-chapters ("seconds|title;...") swaps its caption title as each part plays.
    slides.forEach(function (slide) {
      var video = slide.querySelector('video[data-chapters]');
      var titleEl = slide.querySelector('.hs-caption-title');
      if (!video || !titleEl) return;
      var chapters = video.getAttribute('data-chapters').split(';').map(function (c) {
        var parts = c.split('|');
        return { start: parseFloat(parts[0]), title: parts[1] };
      });
      var shown = 0;
      video.addEventListener('timeupdate', function () {
        var idx = 0;
        chapters.forEach(function (c, i) { if (video.currentTime >= c.start) idx = i; });
        if (idx === shown) return;
        shown = idx;
        titleEl.classList.add('is-swapping');
        window.setTimeout(function () {
          titleEl.textContent = chapters[idx].title;
          titleEl.classList.remove('is-swapping');
        }, 250);
      });
    });
  })();

  /* ---------- Sitewide scroll-reveal ---------- */
  (function initScrollReveal() {
    var selector = [
      '.section-head', '.about-image', '.about-copy',
      '.wing', '.value-card', '.join-copy', '.join-event',
      '.ad-card', '.event-card', '.site-form', '.info-card',
      '.voice-card', '.wing-detail-hero'
    ].join(', ');

    var els = document.querySelectorAll(selector);
    if (!els.length) return;

    els.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (Math.min(i % 5, 5) * 70) + 'ms';
    });

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    els.forEach(function (el) { observer.observe(el); });
  })();

  /* ---------- Animated stat counters ---------- */
  var statNumbers = document.querySelectorAll('.stat-number');

  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var duration = 1200;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(eased * target);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    window.requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && statNumbers.length) {
    var statsObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    statNumbers.forEach(function (el) { statsObserver.observe(el); });
  } else {
    // Fallback: just set the final numbers
    statNumbers.forEach(function (el) {
      el.textContent = el.getAttribute('data-count');
    });
  }

  /* ---------- Testimonial carousel controls ---------- */
  var voicesTrack = document.getElementById('voicesTrack');
  var voicesPrev = document.getElementById('voicesPrev');
  var voicesNext = document.getElementById('voicesNext');

  function scrollVoices(direction) {
    if (!voicesTrack) return;
    var card = voicesTrack.querySelector('.voice-card');
    var scrollAmount = card ? card.getBoundingClientRect().width + 24 : 300;
    voicesTrack.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
  }

  if (voicesPrev) voicesPrev.addEventListener('click', function () { scrollVoices(-1); });
  if (voicesNext) voicesNext.addEventListener('click', function () { scrollVoices(1); });

  /* ---------- Events carousel controls ---------- */
  var eventsCarousel = document.getElementById('eventsCarousel');
  var eventsPrev = document.getElementById('eventsPrev');
  var eventsNext = document.getElementById('eventsNext');

  function scrollEvents(direction) {
    if (!eventsCarousel) return;
    var card = eventsCarousel.querySelector('.event-card-poster');
    var scrollAmount = card ? card.getBoundingClientRect().width + 24 : 300;
    eventsCarousel.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
  }

  if (eventsPrev) eventsPrev.addEventListener('click', function () { scrollEvents(-1); });
  if (eventsNext) eventsNext.addEventListener('click', function () { scrollEvents(1); });

  /* ---------- Gallery lightbox (images + videos) ---------- */
  var galleryItems = document.querySelectorAll('.gallery-item');
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxVideo = document.getElementById('lightboxVideo');
  var lightboxClose = document.getElementById('lightboxClose');

  function openLightboxImage(src, alt) {
    if (!lightbox || !lightboxImg) return;
    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.removeAttribute('src');
      lightboxVideo.removeAttribute('poster');
      lightboxVideo.load();
      lightboxVideo.hidden = true;
    }
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightboxImg.hidden = false;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function openLightboxVideo(src, poster) {
    if (!lightbox || !lightboxVideo) return;
    lightboxImg.hidden = true;
    lightboxVideo.hidden = false;
    if (poster) {
      lightboxVideo.setAttribute('poster', poster);
    } else {
      lightboxVideo.removeAttribute('poster');
    }
    lightboxVideo.src = src;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxVideo.play().catch(function () { /* autoplay may be blocked; controls remain available */ });
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.removeAttribute('src');
      lightboxVideo.removeAttribute('poster');
      lightboxVideo.load();
    }
  }

  galleryItems.forEach(function (item) {
    item.addEventListener('click', function () {
      var videoSrc = item.getAttribute('data-video');
      if (videoSrc) {
        var posterImg = item.querySelector('img');
        openLightboxVideo(videoSrc, posterImg ? posterImg.src : '');
        return;
      }
      var full = item.getAttribute('data-full');
      var img = item.querySelector('img');
      openLightboxImage(full, img ? img.alt : '');
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------- Back to top button ---------- */
  var backToTop = document.getElementById('backToTop');

  function toggleBackToTop() {
    if (!backToTop) return;
    if (window.scrollY > 600) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  toggleBackToTop();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Newsletter form ---------- */
  var newsletterForm = document.getElementById('newsletterForm');
  var newsletterNote = document.getElementById('newsletterNote');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailInput = document.getElementById('newsletterEmail');
      if (!emailInput || !emailInput.value) return;

      var params = {
        form_type: 'Newsletter Signup',
        name: '',
        contact: emailInput.value,
        reply_to: emailInput.value,
        subject: 'New newsletter signup',
        message: 'Please add this address to the mailing list: ' + emailInput.value
      };

      submitViaEmailJS(params, newsletterForm, newsletterNote,
        'Thanks! We\u2019ll be in touch at ' + emailInput.value + '.');
    });
  }

  /* ---------- Member, booking and contact forms ---------- */
  function submitViaEmailJS(params, form, note, successMessage) {
    if (!EmailJSBridge.isConfigured()) {
      note.textContent = successMessage;
      form.reset();
      return;
    }

    var submitBtn = form.querySelector('button[type="submit"]');
    var originalLabel = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending\u2026'; }
    note.textContent = '';

    EmailJSBridge.send(params).then(function () {
      note.textContent = successMessage;
      form.reset();
      EmailJSBridge.sendAutoReply(params);
    }).catch(function (err) {
      note.textContent = 'Something went wrong sending that \u2014 please try again or email us directly.';
      if (window.console) console.error('EmailJS error:', err);
    }).finally(function () {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalLabel; }
    });
  }

  function wireEmailForm(formId, noteId, successMessage, buildParams) {
    var form = document.getElementById(formId);
    var note = document.getElementById(noteId);
    if (!form || !note) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submitViaEmailJS(buildParams(form), form, note, successMessage);
    });
  }

  wireEmailForm('memberForm', 'memberFormNote',
    'Thanks for your interest! We\u2019ll reach out soon about next steps.',
    function (form) {
      var wing = form.querySelector('#mWing').value;
      var contact = form.querySelector('#mContact').value;
      return {
        form_type: 'New Member Interest',
        name: form.querySelector('#mFullName').value,
        contact: contact,
        reply_to: contact,
        subject: 'New member interest: ' + wing,
        message: 'School: ' + form.querySelector('#mSchool').value
          + '\nWing: ' + wing
          + '\nMessage: ' + form.querySelector('#mMessage').value
      };
    });

  wireEmailForm('bookingForm', 'bookingFormNote',
    'Thanks! Your booking request has been received \u2014 we\u2019ll follow up shortly.',
    function (form) {
      var org = form.querySelector('#bOrg').value;
      var contact = form.querySelector('#bEmail').value;
      return {
        form_type: 'Performance Booking Request',
        name: form.querySelector('#bContactPerson').value,
        contact: contact,
        reply_to: contact,
        subject: 'Booking request from ' + org,
        message: 'Organisation: ' + org
          + '\nPreferred date: ' + form.querySelector('#bDate').value
          + '\nDetails: ' + form.querySelector('#bDetails').value
      };
    });

  wireEmailForm('contactForm', 'contactFormNote',
    'Thanks for reaching out! We\u2019ll get back to you soon.',
    function (form) {
      var subject = form.querySelector('#cSubject').value;
      var contact = form.querySelector('#cEmail').value;
      return {
        form_type: 'Contact Form',
        name: form.querySelector('#cName').value,
        contact: contact,
        reply_to: contact,
        subject: subject || 'Website contact form',
        message: form.querySelector('#cMessage').value
      };
    });

});
