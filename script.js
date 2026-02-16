(function () {
  const navbar = document.getElementById("navbar");

  const mobileRoot = document.getElementById("mobileMenuRoot");
  const overlay = document.getElementById("mobileMenuOverlay");
  const panel = document.getElementById("mobileMenuPanel");
  const openBtn = document.getElementById("openMenuBtn");
  const closeBtn = document.getElementById("closeMenuBtn");

  const desktopLinks = Array.from(document.querySelectorAll("#desktopNav .nav-link"));
  const mobileLinks = Array.from(document.querySelectorAll("#mobileNav .mobile-link"));

  // Navbar scroll state
  function onScroll() {
    if (!navbar) return;
    const scrolled = window.scrollY > 20;
    navbar.classList.toggle("navbar--scrolled", scrolled);
    navbar.classList.toggle("navbar--top", !scrolled);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu open/close
  function openMenu() {
    if (!mobileRoot) return;
    mobileRoot.classList.add("is-open");
    mobileRoot.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    if (!mobileRoot) return;
    mobileRoot.classList.remove("is-open");
    mobileRoot.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (openBtn) openBtn.addEventListener("click", openMenu);
  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  if (overlay) overlay.addEventListener("click", closeMenu);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  mobileLinks.forEach((a) => a.addEventListener("click", closeMenu));
  if (panel) panel.addEventListener("click", (e) => e.stopPropagation());

  // Active link highlighting (hash router style)
  function getCurrentRoute() {
    return window.location.hash || "#/";
  }

  function setActiveLinks() {
    const route = getCurrentRoute();
    [...desktopLinks, ...mobileLinks].forEach((a) => {
      const target = a.getAttribute("data-href");
      a.classList.toggle("is-active", target === route);
    });
  }

  window.addEventListener("hashchange", setActiveLinks);
  setActiveLinks();

  // Hero background slideshow
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  let current = 0;

  function showSlide(idx) {
    slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
  }

  if (slides.length > 1) {
    setInterval(() => {
      current = (current + 1) % slides.length;
      showSlide(current);
    }, 8000);
  }

  // Reveal on scroll (replaces framer useInView)
  function initScrollReveals() {
    const reveals = Array.from(document.querySelectorAll(".reveal"));
    if (!reveals.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target;
          const delay = Number(el.getAttribute("data-delay") || "0");

          window.setTimeout(() => {
            el.classList.add("is-visible");

            // Animate progress bars inside this revealed block
            const fills = el.querySelectorAll(".progress-fill[data-progress]");
            fills.forEach((fill) => {
              const pct = Number(fill.getAttribute("data-progress") || "0");
              fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
            });
          }, delay);

          io.unobserve(el);
        });
      },
      {
        root: null,
        rootMargin: "-100px 0px",
        threshold: 0.08,
      }
    );

    reveals.forEach((el) => io.observe(el));
  }

  // FAQ accordion (single open at a time)
  function initFAQ() {
    const root = document.querySelector("[data-faq]");
    if (!root) return;

    const items = Array.from(root.querySelectorAll(".faq-item"));
    if (!items.length) return;

    function closeItem(item) {
      const btn = item.querySelector(".faq-q");
      const panelEl = item.querySelector(".faq-a");
      if (!btn || !panelEl) return;

      item.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      panelEl.style.maxHeight = "0px";
    }

    function openItem(item) {
      const btn = item.querySelector(".faq-q");
      const panelEl = item.querySelector(".faq-a");
      if (!btn || !panelEl) return;

      item.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      panelEl.style.maxHeight = panelEl.scrollHeight + "px";
    }

    // Initial state
    items.forEach((item) => {
      const panelEl = item.querySelector(".faq-a");
      const btn = item.querySelector(".faq-q");
      if (!panelEl || !btn) return;

      const open = item.classList.contains("is-open");
      panelEl.style.maxHeight = open ? panelEl.scrollHeight + "px" : "0px";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Click handling
    items.forEach((item) => {
      const btn = item.querySelector(".faq-q");
      if (!btn) return;

      btn.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        items.forEach(closeItem);
        if (!isOpen) openItem(item);
      });
    });

    // Keep height correct on resize
    window.addEventListener("resize", () => {
      items.forEach((item) => {
        if (!item.classList.contains("is-open")) return;
        const panelEl = item.querySelector(".faq-a");
        if (!panelEl) return;
        panelEl.style.maxHeight = panelEl.scrollHeight + "px";
      });
    });
  }

  // Footer year + scroll-to-top
  function initFooter() {
    const yearEl = document.getElementById("footerYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const scrollTopBtn = document.getElementById("scrollTopBtn");
    if (!scrollTopBtn) return;

    function toggleScrollBtn() {
      scrollTopBtn.classList.toggle("is-visible", window.scrollY > 600);
    }

    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", toggleScrollBtn, { passive: true });
    toggleScrollBtn();
  }

  function initProjectDetailsLightbox() {
    const lb = document.getElementById("pdLightbox");
    if (!lb) return;

    const img = lb.querySelector(".pd-lightbox-img");
    if (!img) return;

    const closeEls = Array.from(lb.querySelectorAll("[data-pd-close]"));
    const thumbs = Array.from(document.querySelectorAll(".pd-thumb[data-lightbox-src]"));
    if (!thumbs.length) return;

    function open(src, alt) {
      img.src = src;
      img.alt = alt || "Project image preview";
      lb.classList.add("is-open");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function close() {
      lb.classList.remove("is-open");
      lb.setAttribute("aria-hidden", "true");
      img.src = "";
      img.alt = "";
      document.body.style.overflow = "";
    }

    thumbs.forEach((btn) => {
      btn.addEventListener("click", () => {
        open(btn.getAttribute("data-lightbox-src"), btn.getAttribute("data-lightbox-alt"));
      });
    });

    closeEls.forEach((el) => el.addEventListener("click", close));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lb.classList.contains("is-open")) close();
    });
  }

  function initAll() {
    initScrollReveals();
    initProjectDetailsLightbox();
    initFAQ();
    initFooter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();