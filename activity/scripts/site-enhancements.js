(function () {
  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function initTheme() {
    var html = document.documentElement;
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;

    function isDark() {
      return html.getAttribute("data-theme") === "dark";
    }

    function syncButton() {
      var dark = isDark();
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        dark ? "Switch to light theme" : "Switch to dark theme"
      );
    }

    syncButton();

    btn.addEventListener("click", function () {
      if (isDark()) {
        html.removeAttribute("data-theme");
        try {
          localStorage.setItem("ncf-theme", "light");
        } catch (e) {}
      } else {
        html.setAttribute("data-theme", "dark");
        try {
          localStorage.setItem("ncf-theme", "dark");
        } catch (e) {}
      }
      syncButton();
    });
  }

  function initHeaderCompact() {
    var header = document.querySelector("header");
    if (!header) return;
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle("header--compact", window.scrollY > 48);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initReveal() {
    if (prefersReducedMotion()) return;
    var sel =
      ".card, .page-intro, .activity-list > li, .step-list > li, .split > section, .hero-inner, .faq > h2, .faq-item";
    var els = document.querySelectorAll(sel);
    if (!els.length) return;
    els.forEach(function (el) {
      el.classList.add("reveal-on-scroll");
    });
    var io = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    els.forEach(function (el) {
      io.observe(el);
    });
  }

  function initPageExit() {
    if (prefersReducedMotion()) return;
    var root = document.getElementById("content");
    if (!root) return;

    root.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) return;
      if (a.target === "_blank") return;
      var hrefAttr = a.getAttribute("href");
      if (!hrefAttr || hrefAttr.startsWith("#") || hrefAttr.startsWith("mailto:"))
        return;
      if (a.hasAttribute("download")) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      var url;
      try {
        url = new URL(a.href, window.location.href);
      } catch (err) {
        return;
      }
      if (url.origin !== window.location.origin) return;

      e.preventDefault();
      document.body.classList.add("page-exiting");
      var dest = a.href;
      window.setTimeout(function () {
        window.location.href = dest;
      }, 320);
    });
  }

  function boot() {
    initTheme();
    initHeaderCompact();
    initReveal();
    initPageExit();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
