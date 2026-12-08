/**
 * LOLO CAFÉ — VANILLA JAVASCRIPT INTERACTIONS
 * Handles navigation, mobile drawer, scroll animations,
 * Experience photo/reel toggle, Gallery filter + Lightbox,
 * address clipboard copy, and image error fallbacks.
 */

(function () {
  'use strict';

  var config = window.CAFE_CONFIG || {};
  var galleryItems = config.galleryItems || [];
  var experienceItems = config.experienceItems || [];

  // -------------------------------------------------------------------------
  // 1. Dynamic Footer Year
  // -------------------------------------------------------------------------
  var yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // -------------------------------------------------------------------------
  // 2. Scroll-Responsive Sticky Header & Smooth Scrolling
  // -------------------------------------------------------------------------
  var header = document.getElementById('site-header');
  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // -------------------------------------------------------------------------
  // 3. Mobile Navigation Drawer
  // -------------------------------------------------------------------------
  var mobileDrawer = document.getElementById('mobile-drawer');
  var openMenuBtn = document.getElementById('mobile-menu-open');
  var closeMenuBtn = document.getElementById('mobile-menu-close');

  function syncBodyLock() {
    var lightbox = document.getElementById('gallery-lightbox');
    var drawerOpen = mobileDrawer && !mobileDrawer.hidden;
    var lightboxOpen = lightbox && !lightbox.hidden;
    document.body.classList.toggle('is-modal-open', Boolean(drawerOpen || lightboxOpen));
  }

  function openMobileDrawer() {
    if (!mobileDrawer || !openMenuBtn) return;
    mobileDrawer.hidden = false;
    openMenuBtn.setAttribute('aria-expanded', 'true');
    syncBodyLock();
    if (closeMenuBtn) closeMenuBtn.focus();
  }

  function closeMobileDrawer() {
    if (!mobileDrawer || !openMenuBtn) return;
    mobileDrawer.hidden = true;
    openMenuBtn.setAttribute('aria-expanded', 'false');
    syncBodyLock();
  }

  if (openMenuBtn) {
    openMenuBtn.addEventListener('click', openMobileDrawer);
  }
  if (closeMenuBtn) {
    closeMenuBtn.addEventListener('click', closeMobileDrawer);
  }

  // Smooth anchor scrolling across header, mobile drawer, hero, and footer
  var scrollLinks = document.querySelectorAll('[data-scroll-link]');
  scrollLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        closeMobileDrawer();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // -------------------------------------------------------------------------
  // 4. Image Error Fallback Handler
  // -------------------------------------------------------------------------
  function attachImageFallback(img) {
    if (!img || img.dataset.fallbackBound) return;
    img.dataset.fallbackBound = 'true';
    img.addEventListener('error', function () {
      var label = img.getAttribute('data-fallback-label') || img.getAttribute('alt') || 'LOLO Café';
      var isLight = img.hasAttribute('data-fallback-light');
      var fallback = document.createElement('div');
      fallback.className = 'media-fallback' + (isLight ? ' is-light' : '');
      fallback.textContent = label;
      if (img.parentNode) {
        img.parentNode.replaceChild(fallback, img);
      }
    });
  }

  document.querySelectorAll('img[data-fallback-label]').forEach(attachImageFallback);

  // -------------------------------------------------------------------------
  // 5. Scroll-Triggered Reveal Animations (IntersectionObserver)
  // -------------------------------------------------------------------------
  var revealNodes = document.querySelectorAll('[data-reveal]');
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function observeReveal(node) {
    if (!node) return;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      node.classList.add('is-visible');
      return;
    }
    revealObserver.observe(node);
  }

  var revealObserver =
    !prefersReducedMotion && 'IntersectionObserver' in window
      ? new IntersectionObserver(
          function (entries, observer) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { rootMargin: '0px 0px -60px 0px', threshold: 0.05 }
        )
      : null;

  revealNodes.forEach(observeReveal);

  // -------------------------------------------------------------------------
  // 6. Experience Section: Photo / Behind-the-Bar Reel Toggle
  // -------------------------------------------------------------------------
  var playSvg =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3" /></svg>';
  var imageSvg =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>';

  var reelToggles = document.querySelectorAll('[data-reel-toggle]');
  reelToggles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = Number(btn.getAttribute('data-reel-toggle'));
      var item = experienceItems[idx];
      var frame = document.querySelector('[data-experience-media="' + idx + '"]');
      if (!item || !frame) return;

      var showingReel = btn.getAttribute('aria-pressed') === 'true';
      if (showingReel) {
        btn.setAttribute('aria-pressed', 'false');
        btn.innerHTML = playSvg + '<span>Watch Behind-the-Bar Reel</span>';
        frame.className = 'experience-media-frame ' + item.aspectClass;
        frame.innerHTML = '';
        var img = document.createElement('img');
        img.src = item.photoSrc;
        img.alt = item.photoAlt;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.setAttribute('data-fallback-label', item.number + ' — ' + item.title);
        attachImageFallback(img);
        frame.appendChild(img);
      } else {
        btn.setAttribute('aria-pressed', 'true');
        btn.innerHTML = imageSvg + '<span>View Still Photo</span>';
        frame.className = 'experience-media-frame is-reel-active';
        frame.innerHTML = '';
        var video = document.createElement('video');
        video.src = item.videoSrc;
        video.poster = item.videoPoster;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.controls = true;
        frame.appendChild(video);
      }
    });
  });

  // -------------------------------------------------------------------------
  // 7. Gallery Category Filter & Asymmetric Bento Rendering + Lightbox
  // -------------------------------------------------------------------------
  var galleryGrid = document.getElementById('gallery-grid');
  var filterTabs = document.querySelectorAll('#gallery-filters [data-filter]');
  var lightbox = document.getElementById('gallery-lightbox');
  var lightboxDialog = document.getElementById('lightbox-dialog');
  var lightboxStage = document.getElementById('lightbox-stage');
  var lightboxCat = document.getElementById('lightbox-category');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxCounter = document.getElementById('lightbox-counter');
  var lightboxCloseBtn = document.getElementById('lightbox-close');
  var lightboxPrevBtn = document.getElementById('lightbox-prev');
  var lightboxNextBtn = document.getElementById('lightbox-next');

  var activeFilter = 'All';
  var selectedId = null;

  var expandIconSvg =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" x2="14" y1="3" y2="10" /><line x1="3" x2="10" y1="21" y2="14" /></svg>';
  var reelPlaySvg =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true" class="reel-badge-icon"><polygon points="6 3 20 12 6 21 6 3" /></svg>';

  function getFilteredItems() {
    if (activeFilter === 'All') return galleryItems;
    return galleryItems.filter(function (item) {
      return item.category === activeFilter;
    });
  }

  function renderGallery() {
    if (!galleryGrid) return;
    var items = getFilteredItems();
    galleryGrid.innerHTML = '';

    items.forEach(function (item, idx) {
      var tile = document.createElement('button');
      tile.type = 'button';
      tile.setAttribute('aria-label', 'View ' + item.title);
      tile.setAttribute('data-reveal', '');

      var aspectClass = '';
      if (item.aspect === 'wide' && idx % 3 === 0) {
        aspectClass = ' is-wide-span';
      } else if (item.aspect === 'wide') {
        aspectClass = ' is-wide';
      }
      tile.className = 'gallery-tile' + aspectClass;

      var mediaWrap = document.createElement('div');
      mediaWrap.className = 'gallery-tile-media';

      var img = document.createElement('img');
      img.src = item.type === 'video' ? item.poster || item.src : item.src;
      img.alt = item.title;
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.setAttribute('data-fallback-label', item.title);
      img.setAttribute('data-fallback-light', '');
      attachImageFallback(img);
      mediaWrap.appendChild(img);

      if (item.type === 'video') {
        var badge = document.createElement('div');
        badge.className = 'reel-badge';
        badge.innerHTML = reelPlaySvg + '<span>Reel</span>';
        mediaWrap.appendChild(badge);
      }

      var scrim = document.createElement('div');
      scrim.className = 'gallery-tile-scrim';
      scrim.setAttribute('aria-hidden', 'true');

      var captionBar = document.createElement('div');
      captionBar.className = 'gallery-tile-caption';

      var textBlock = document.createElement('div');
      var catP = document.createElement('p');
      catP.className = 'gallery-tile-cat';
      catP.textContent = item.category;
      var titleP = document.createElement('p');
      titleP.className = 'gallery-tile-title';
      titleP.textContent = item.title;
      textBlock.appendChild(catP);
      textBlock.appendChild(titleP);

      var expandSpan = document.createElement('span');
      expandSpan.className = 'gallery-tile-expand';
      expandSpan.innerHTML = expandIconSvg;

      captionBar.appendChild(textBlock);
      captionBar.appendChild(expandSpan);

      tile.appendChild(mediaWrap);
      tile.appendChild(scrim);
      tile.appendChild(captionBar);

      tile.addEventListener('click', function () {
        openLightbox(item.id);
      });

      galleryGrid.appendChild(tile);
      observeReveal(tile);
    });
  }

  function renderLightbox() {
    if (!lightbox || !lightboxStage) return;
    var items = getFilteredItems();
    var idx = items.findIndex(function (it) {
      return it.id === selectedId;
    });

    if (idx < 0) {
      closeLightbox();
      return;
    }

    var item = items[idx];
    lightbox.setAttribute('aria-label', item.title);
    if (lightboxCat) lightboxCat.textContent = item.category;
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
    if (lightboxCounter) lightboxCounter.textContent = idx + 1 + ' / ' + items.length;

    lightboxStage.innerHTML = '';
    if (item.type === 'photo') {
      var img = document.createElement('img');
      img.src = item.src;
      img.alt = item.title;
      img.referrerPolicy = 'no-referrer';
      lightboxStage.appendChild(img);
    } else {
      var video = document.createElement('video');
      video.src = item.src;
      if (item.poster) video.poster = item.poster;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      lightboxStage.appendChild(video);
    }
  }

  function openLightbox(id) {
    if (!lightbox) return;
    selectedId = id;
    lightbox.hidden = false;
    syncBodyLock();
    renderLightbox();
    if (lightboxCloseBtn) lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    selectedId = null;
    lightbox.hidden = true;
    if (lightboxStage) lightboxStage.innerHTML = '';
    syncBodyLock();
  }

  function stepLightbox(delta) {
    var items = getFilteredItems();
    if (!items.length || !selectedId) return;
    var idx = items.findIndex(function (it) {
      return it.id === selectedId;
    });
    if (idx < 0) return;
    var nextIdx = (idx + delta + items.length) % items.length;
    selectedId = items[nextIdx].id;
    renderLightbox();
  }

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeFilter = tab.getAttribute('data-filter') || 'All';
      filterTabs.forEach(function (t) {
        var isSel = t === tab;
        t.setAttribute('aria-selected', String(isSel));
        t.classList.toggle('is-active', isSel);
      });
      renderGallery();
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', closeLightbox);
  }
  if (lightboxDialog) {
    lightboxDialog.addEventListener('click', function (e) {
      e.stopPropagation();
    });
  }
  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', closeLightbox);
  }
  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', function () {
      stepLightbox(-1);
    });
  }
  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', function () {
      stepLightbox(1);
    });
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (mobileDrawer && !mobileDrawer.hidden) {
        closeMobileDrawer();
      }
    } else if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    }
  });

  renderGallery();

  // -------------------------------------------------------------------------
  // 8. Copy Address Button Feedback
  // -------------------------------------------------------------------------
  var copyBtn = document.getElementById('copy-address-btn');
  var copyIconSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>';
  var checkIconSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>';
  var copyTimer = null;

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var addr =
        (config.location && config.location.fullAddress) ||
        'CWF7+F8Q, Avas Vikas, Sector Number 2, Yojna-3, Jhusi, Prayagraj, Uttar Pradesh 211019, India';

      function showCopied() {
        copyBtn.innerHTML = checkIconSvg + '<span>Address Copied</span>';
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyBtn.innerHTML = copyIconSvg + '<span>Copy Address</span>';
        }, 2200);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(showCopied).catch(function () {});
      }
    });
  }

  // -------------------------------------------------------------------------
  // 9. Customer Love / Google Reviews Sync from CAFE_CONFIG
  // -------------------------------------------------------------------------
  var testimonialsGrid = document.getElementById('testimonials-grid');
  var reviewItems = config.reviews;

  if (testimonialsGrid && Array.isArray(reviewItems) && reviewItems.length > 0) {
    var starSvg =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>';

    testimonialsGrid.innerHTML = '';
    reviewItems.forEach(function (rev) {
      var rating = Math.max(1, Math.min(5, Number(rev.rating) || 5));
      var card = document.createElement('article');
      card.className = 'review-card';
      card.setAttribute('data-reveal', '');

      var top = document.createElement('div');
      top.className = 'review-card-top';

      var meta = document.createElement('div');
      meta.className = 'review-card-meta';

      var label = document.createElement('span');
      label.className = 'review-label';
      label.appendChild(document.createTextNode('Google Review'));
      if (rev.timeAgo) {
        label.appendChild(document.createTextNode(' · '));
        var timeSpan = document.createElement('span');
        timeSpan.className = 'review-time';
        timeSpan.textContent = rev.timeAgo;
        label.appendChild(timeSpan);
      }

      var stars = document.createElement('div');
      stars.className = 'review-stars';
      stars.setAttribute('aria-label', rating + ' out of 5 stars');
      stars.innerHTML = new Array(rating + 1).join(starSvg);

      meta.appendChild(label);
      meta.appendChild(stars);

      var quote = document.createElement('blockquote');
      quote.className = 'review-quote';
      quote.textContent = '“' + (rev.quote || '') + '”';

      top.appendChild(meta);
      top.appendChild(quote);

      if (Array.isArray(rev.subRatings) && rev.subRatings.length > 0) {
        var breakdown = document.createElement('p');
        breakdown.className = 'review-breakdown tabular-nums';
        breakdown.textContent = rev.subRatings.join(' · ');
        top.appendChild(breakdown);
      }

      var footer = document.createElement('footer');
      footer.className = 'review-footer';

      var authorEl = document.createElement('p');
      authorEl.className = 'review-author';
      authorEl.textContent = rev.author || 'Guest';

      var contextEl = document.createElement('p');
      contextEl.className = 'review-context';
      contextEl.textContent = rev.meta || 'Verified Google Review';

      footer.appendChild(authorEl);
      footer.appendChild(contextEl);

      card.appendChild(top);
      card.appendChild(footer);
      testimonialsGrid.appendChild(card);
      observeReveal(card);
    });
  }
})();
