(function () {
  "use strict";

  try {
    boot();
  } catch (err) {
    console.error("Script error, revealing all content:", err);
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function boot() {
    var yearEl = document.getElementById("year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    /* ============================================
       Apple Finish Switcher (Space Black / Silver)
       ============================================ */
    var themeBtn = document.getElementById("theme-toggle-btn");
    var themeLabel = document.getElementById("theme-label");

    function syncThemeLabel(theme) {
      if (!themeLabel) return;
      // Show the finish you can switch TO (or current state clearly)
      themeLabel.textContent = theme === "light" ? "Space Black" : "Silver";
    }

    var currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    syncThemeLabel(currentTheme);

    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var active = document.documentElement.getAttribute("data-theme") || "dark";
        var next = active === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        syncThemeLabel(next);
        try {
          localStorage.setItem("kobe-apple-theme", next);
        } catch (e) {}
      });
    }

    /* ============================================
       Mobile Frosted Navigation Drawer
       ============================================ */
    var toggle = document.getElementById("nav-toggle-btn");
    var nav = document.getElementById("site-nav");

    function closeMenu() {
      if (!toggle || !nav) return;
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    }

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        nav.classList.toggle("is-open", !open);
      });

      nav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeMenu();
      });
    }

    /* ============================================
       Section Spy Highlight
       ============================================ */
    var sections = document.querySelectorAll("main section[id]");
    var navLinks = document.querySelectorAll(".site-nav a[href^='#']");

    if (sections.length && navLinks.length && "IntersectionObserver" in window) {
      var map = new Map();
      navLinks.forEach(function (link) {
        var id = link.getAttribute("href").slice(1);
        if (id) map.set(id, link);
      });

      var spyObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            var link = map.get(entry.target.id);
            if (!link || !entry.isIntersecting) return;
            navLinks.forEach(function (l) {
              l.classList.remove("active");
            });
            link.classList.add("active");
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );

      sections.forEach(function (section) {
        if (map.has(section.id)) spyObserver.observe(section);
      });
    }

    /* ============================================
       Save CV (PDF) Print Action
       ============================================ */
    var printBtn = document.getElementById("hero-print-btn");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    /* ============================================
       One-Click Copy (Credential IDs & Email)
       ============================================ */
    var toast = document.getElementById("apple-toast");
    var toastTimer = null;

    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add("is-shown");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toast.classList.remove("is-shown");
      }, 2200);
    }

    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-copy");
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            function () {
              showToast("Copied: " + text);
            },
            function () {
              fallbackCopy(text);
            }
          );
        } else {
          fallbackCopy(text);
        }
      });
    });

    function fallbackCopy(text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast("Copied: " + text);
      } catch (e) {}
      document.body.removeChild(ta);
    }

    /* ============================================
       Snappy Reveals & KPI Count-Up
       ============================================ */
    var reduceMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      document.documentElement.classList.add("reduce-motion");
    }

    function formatCount(n) {
      return n.toLocaleString("en-US");
    }

    function animateCount(el, duration) {
      var target = Number(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      if (!Number.isFinite(target)) return;

      var start = performance.now();
      function frame(now) {
        var t = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        var value = Math.round(target * eased);
        el.textContent = formatCount(value) + suffix;
        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          el.textContent = formatCount(target) + suffix;
        }
      }
      requestAnimationFrame(frame);
    }

    var revealEls = document.querySelectorAll(".reveal");
    var countEls = document.querySelectorAll(".stat-value[data-count]");
    var statsGrid = document.querySelector('[data-animate="stats"]');

    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -3% 0px", threshold: 0.05 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });

    var statsAnimated = false;
    function runStats() {
      if (statsAnimated) return;
      statsAnimated = true;
      countEls.forEach(function (el) {
        animateCount(el, 950);
      });
    }

    if (statsGrid && countEls.length) {
      var statsObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            runStats();
            statsObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.2 }
      );
      statsObserver.observe(statsGrid);
    }

    // Eagerly reveal anything already inside viewport on first paint
    requestAnimationFrame(function () {
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      revealEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.96 && r.bottom > 0) {
          el.classList.add("is-visible");
          revealObserver.unobserve(el);
        }
      });
      if (statsGrid) {
        var sr = statsGrid.getBoundingClientRect();
        if (sr.top < vh * 0.96 && sr.bottom > 0) {
          runStats();
        }
      }
    });
  }
})();
