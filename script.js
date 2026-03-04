/**
 * MANGALAM HDPE PIPES — script.js
 * Interactions:
 *  1. Sticky bar + navbar push on scroll
 *  2. Product image carousel + thumbnail click
 *  3. Zoom lens + zoom result panel on main product image
 *  4. Applications carousel (prev/next)
 *  5. Applications card zoom on hover
 *  6. Process tab switching
 *  7. FAQ accordion
 *  8. Hamburger nav
 *  9. Form submit feedback
 */

/* ─────────────────────────────────────────────
   1. STICKY BAR + NAVBAR PUSH
────────────────────────────────────────────── */
(function () {
  const stickyBar = document.getElementById("stickyBar");
  const navbar = document.getElementById("navbar");
  if (!stickyBar || !navbar) return;

  let lastY = 0,
    ticking = false,
    closed = false;

  // Inject close button
  const closeBtn = document.createElement("button");
  closeBtn.className = "sticky-bar-close";
  closeBtn.setAttribute("aria-label", "Close");
  closeBtn.innerHTML = "&times;";
  stickyBar.appendChild(closeBtn);

  closeBtn.addEventListener("click", () => {
    closed = true;
    stickyBar.classList.remove("show");
    navbar.classList.remove("pushed");
  });

  const THRESHOLD = window.innerHeight * 0.8;

  function onScroll() {
    if (closed) {
      ticking = false;
      return;
    }
    const y = window.scrollY;

    if (y > THRESHOLD && y > lastY) {
      stickyBar.classList.add("show");
      navbar.classList.add("pushed");
    } else {
      stickyBar.classList.remove("show");
      navbar.classList.remove("pushed");
    }

    lastY = y;
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true },
  );
})();

/* ─────────────────────────────────────────────
   2. HAMBURGER
────────────────────────────────────────────── */
(function () {
  const btn = document.getElementById("hamburger");
  const links = document.getElementById("navLinks");
  if (!btn || !links) return;

  btn.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    btn.classList.toggle("open", open);
  });

  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      btn.classList.remove("open");
    }),
  );
})();

/* ─────────────────────────────────────────────
   3. PRODUCT GALLERY CAROUSEL + THUMBNAILS
────────────────────────────────────────────── */
(function () {
  const wrapper = document.getElementById("slidesWrapper");
  const box = document.getElementById("mainImgBox");
  const prevBtn = document.getElementById("galleryPrev");
  const nextBtn = document.getElementById("galleryNext");
  const thumbsEl = document.getElementById("thumbsRow");
  if (!wrapper) return;

  const slides = Array.from(wrapper.querySelectorAll(".slide"));
  let current = 0;

  function goTo(idx) {
    slides[current].classList.remove("active");
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add("active");

    // Update thumbs
    if (thumbsEl) {
      thumbsEl
        .querySelectorAll(".thumb")
        .forEach((t, i) => t.classList.toggle("active", i === current));
    }

    // Reset zoom
    resetZoom();
  }

  if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1));

  // Thumbnail click
  if (thumbsEl) {
    thumbsEl.querySelectorAll(".thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        goTo(parseInt(thumb.dataset.idx));
      });
    });
  }

  // Touch swipe
  let touchX = 0;
  if (wrapper) {
    wrapper.addEventListener(
      "touchstart",
      (e) => {
        touchX = e.touches[0].clientX;
      },
      { passive: true },
    );
    wrapper.addEventListener("touchend", (e) => {
      const diff = touchX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) goTo(diff > 0 ? current + 1 : current - 1);
    });
  }

  /* ── 3b. ZOOM LENS + RESULT PANEL ── */
  const lens = document.getElementById("zoomLens");
  const result = document.getElementById("zoomResult");

  function resetZoom() {
    if (result) result.style.backgroundImage = "";
  }

  if (box && lens && result) {
    box.addEventListener("mousemove", (e) => {
      const activeImg = slides[current].querySelector("img");
      if (!activeImg) return;

      const rect = box.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const lensW = lens.offsetWidth / 2;
      const lensH = lens.offsetHeight / 2;

      // Clamp lens inside image box
      const lx = Math.min(Math.max(mx, lensW), rect.width - lensW);
      const ly = Math.min(Math.max(my, lensH), rect.height - lensH);

      lens.style.left = lx + "px";
      lens.style.top = ly + "px";

      // Set zoom result background
      const imgSrc = activeImg.src;
      const ZOOM = 2.5;
      const bgW = rect.width * ZOOM;
      const bgH = rect.height * ZOOM;
      const bgX = -(lx * ZOOM - result.offsetWidth / 2);
      const bgY = -(ly * ZOOM - result.offsetHeight / 2);

      result.style.backgroundImage = `url(${imgSrc})`;
      result.style.backgroundSize = `${bgW}px ${bgH}px`;
      result.style.backgroundPosition = `${bgX}px ${bgY}px`;
      result.style.backgroundRepeat = "no-repeat";
    });

    box.addEventListener("mouseleave", resetZoom);
  }
})();

/* ─────────────────────────────────────────────
   4. APPLICATIONS CAROUSEL
────────────────────────────────────────────── */
(function () {
  const track = document.getElementById("appsTrack");
  const prevBtn = document.getElementById("appsPrev");
  const nextBtn = document.getElementById("appsNext");
  if (!track) return;

  const cards = Array.from(track.children);
  let pos = 0;

  function visibleCount() {
    if (window.innerWidth <= 768) return 1.1;
    if (window.innerWidth <= 1024) return 3;
    return 4;
  }

  function maxPos() {
    return Math.max(0, cards.length - Math.floor(visibleCount()));
  }

  function slide(dir) {
    pos = Math.max(0, Math.min(pos + dir, maxPos()));
    const cardW = cards[0].getBoundingClientRect().width + 16;
    track.style.transform = `translateX(-${pos * cardW}px)`;
  }

  if (prevBtn) prevBtn.addEventListener("click", () => slide(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => slide(1));

  // Touch support
  let touchX = 0;
  track.addEventListener(
    "touchstart",
    (e) => {
      touchX = e.touches[0].clientX;
    },
    { passive: true },
  );
  track.addEventListener("touchend", (e) => {
    const d = touchX - e.changedTouches[0].clientX;
    if (Math.abs(d) > 40) slide(d > 0 ? 1 : -1);
  });

  window.addEventListener("resize", () => {
    pos = 0;
    track.style.transform = "translateX(0)";
  });
})();

/* ─────────────────────────────────────────────
   5. APP CARD ZOOM ON HOVER (mouse tracking)
────────────────────────────────────────────── */
(function () {
  document.querySelectorAll(".app-img-wrap").forEach((wrap) => {
    const zoomImg = wrap.querySelector(".app-zoom-box img");
    if (!zoomImg) return;
    const ZOOM = 1.5;

    wrap.addEventListener("mousemove", (e) => {
      const r = wrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const maxX = r.width * (ZOOM - 1);
      const maxY = r.height * (ZOOM - 1);
      zoomImg.style.transform = `translate(-${px * maxX}px, -${py * maxY}px)`;
    });

    wrap.addEventListener("mouseleave", () => {
      zoomImg.style.transform = "translate(0,0)";
    });
  });
})();

/* ─────────────────────────────────────────────
   6. PROCESS TABS
────────────────────────────────────────────── */
(function () {
  const tabs = document.querySelectorAll(".ptab");
  const contents = document.querySelectorAll(".pcontent");
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = tab.dataset.tab;

      tabs.forEach((t) => t.classList.remove("active"));
      contents.forEach((c) => c.classList.remove("active"));

      tab.classList.add("active");
      const target = document.querySelector(`.pcontent[data-c="${idx}"]`);
      if (target) target.classList.add("active");
    });
  });
})();

/* ─────────────────────────────────────────────
   7. FAQ ACCORDION
────────────────────────────────────────────── */
(function () {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      // Close all
      items.forEach((i) => {
        i.classList.remove("open");
        const icon = i.querySelector(".faq-icon");
        if (icon) icon.style.transform = "";
      });

      // Open clicked if not already open
      if (!isOpen) {
        item.classList.add("open");
      }
    });
  });
})();

/* ─────────────────────────────────────────────
   8. FORM SUBMIT FEEDBACK
────────────────────────────────────────────── */
(function () {
  const btn = document.getElementById("submitBtn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const orig = btn.textContent;
    btn.textContent = "Sending…";
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = "✓ Request Sent!";
      btn.style.background = "#16A34A";
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.background = "";
        btn.disabled = false;
      }, 3000);
    }, 1200);
  });
})();

/* ─────────────────────────────────────────────
   9. SCROLL REVEAL (subtle fade-in)
────────────────────────────────────────────── */
(function () {
  const els = document.querySelectorAll(
    ".feat-card, .port-card, .testi-card, .app-card, .faq-item, .res-row, .specs-table tr",
  );

  els.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(16px)";
    el.style.transition = "opacity .45s ease, transform .45s ease";
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const allEls = Array.from(els);
          const delay = (allEls.indexOf(entry.target) % 4) * 70;
          setTimeout(() => {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
          }, delay);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 },
  );

  els.forEach((el) => io.observe(el));
})();
