/* ══════════════════════════════════════════════════════════════════════
   Rudresh Tiwari — Portfolio
   Vanilla JS. No dependencies, no build step, no backend.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ── 1. Stagger delays ──────────────────────────────────────────────
     `data-delay="3"` becomes the CSS custom property `--d`, which both
     the hero entrance and the scroll-reveal transitions read.          */
  $$("[data-delay]").forEach(function (el) {
    el.style.setProperty("--d", el.getAttribute("data-delay"));
  });
  $$(".menu__link").forEach(function (el, i) { el.style.setProperty("--i", i); });

  /* ── 2. Hero entrance on load ─────────────────────────────────────── */
  window.addEventListener("load", function () {
    document.body.classList.add("is-loaded");
  });
  // Safety net: if `load` already fired (cached assets), start immediately.
  if (document.readyState === "complete") document.body.classList.add("is-loaded");

  /* ── 3. Scroll reveal ─────────────────────────────────────────────── */
  var revealables = $$("[data-reveal]");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);   // reveal once, then stop watching
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ── 4. Navigation: sticky state, auto-hide, scroll progress ──────── */
  var nav      = $("#nav");
  var progress = $("#navProgress");
  var lastY    = window.pageYOffset;
  var ticking  = false;

  function onScroll() {
    var y   = window.pageYOffset;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;

    nav.classList.toggle("is-stuck", y > 24);

    // Hide the bar while scrolling down past the hero, show it on the way up.
    var menuOpen = document.body.classList.contains("is-locked");
    if (!menuOpen && y > 420 && y > lastY + 6) {
      nav.classList.add("is-hidden");
    } else if (y < lastY - 6 || y <= 420) {
      nav.classList.remove("is-hidden");
    }

    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";

    lastY = y;
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScroll);
  }, { passive: true });
  onScroll();

  /* ── 5. Active section highlighting ───────────────────────────────── */
  var navLinks = $$(".nav__link");
  var sections = navLinks
    .map(function (link) { return document.getElementById(link.getAttribute("href").slice(1)); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(function (section) { spyObserver.observe(section); });
  }

  /* ── 6. Mobile menu ───────────────────────────────────────────────── */
  var burger = $("#burger");
  var menu   = $("#mobile-menu");
  var lastFocused = null;

  function openMenu() {
    lastFocused = document.activeElement;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Close menu");
    document.body.classList.add("is-locked");
    nav.classList.remove("is-hidden");
  }

  function closeMenu() {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("is-locked");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function menuIsOpen() { return menu.classList.contains("is-open"); }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      menuIsOpen() ? closeMenu() : openMenu();
    });

    // Close after picking a destination (native smooth scrolling handles the rest)
    $$("a", menu).forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (!menuIsOpen()) return;

      if (e.key === "Escape") { closeMenu(); return; }

      // Keep tabbing inside the open overlay
      if (e.key !== "Tab") return;
      var focusables = $$("a[href], button:not([disabled])", menu).concat([burger]);
      if (!focusables.length) return;

      var first = focusables[0];
      var last  = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    });

    // Leaving the mobile breakpoint with the menu open would strand it
    window.addEventListener("resize", function () {
      if (menuIsOpen() && window.innerWidth > 900) closeMenu();
    });
  }

  /* ── 7. Hero pointer glow (fine pointers only) ────────────────────── */
  var hero = $(".hero");
  var glow = $(".hero__glow");

  if (hero && glow && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var glowQueued = false;
    var mx = 70, my = 30;

    hero.addEventListener("mousemove", function (e) {
      var rect = hero.getBoundingClientRect();
      mx = ((e.clientX - rect.left) / rect.width) * 100;
      my = ((e.clientY - rect.top) / rect.height) * 100;

      if (glowQueued) return;
      glowQueued = true;
      window.requestAnimationFrame(function () {
        glow.style.setProperty("--mx", mx + "%");
        glow.style.setProperty("--my", my + "%");
        glowQueued = false;
      });
    });
  }

  /* ── 8. Project card spotlight ─────────────────────────────────────
     Feeds --cx / --cy to the card's ::after radial gradient so the glow
     tracks the cursor. Fine pointers only — pointless on touch.        */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    $$(".card, .proj").forEach(function (card) {
      var queued = false;
      var cx = 50, cy = 0;

      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        cx = ((e.clientX - rect.left) / rect.width) * 100;
        cy = ((e.clientY - rect.top) / rect.height) * 100;

        if (queued) return;
        queued = true;
        window.requestAnimationFrame(function () {
          card.style.setProperty("--cx", cx + "%");
          card.style.setProperty("--cy", cy + "%");
          queued = false;
        });
      });
    });
  }

  /* ── 9. Contact form validation ────────────────────────────────────
     The form posts straight to FormSubmit — this only guards against
     sending obviously incomplete messages and gives friendly errors.  */
  var form   = $("#contactForm");
  var status = $("#formStatus");

  if (form) {
    // After sending, FormSubmit redirects to `_next`. Point it at thanks.html
    // beside this page, so the redirect works on any domain without editing.
    // (Without JavaScript, FormSubmit shows its own thank-you page instead.)
    if (/^https?:$/.test(window.location.protocol)) {
      var next = document.createElement("input");
      next.type  = "hidden";
      next.name  = "_next";
      next.value = new URL("thanks.html", window.location.href).href;
      form.appendChild(next);
    }

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var rules = {
      name: function (v) {
        if (!v) return "Please tell me your name.";
        if (v.length < 2) return "That looks a little short.";
        return "";
      },
      email: function (v) {
        if (!v) return "I'll need an email to reply to.";
        if (!EMAIL_RE.test(v)) return "That doesn't look like a valid email address.";
        return "";
      },
      message: function (v) {
        if (!v) return "Let me know what you're working on.";
        if (v.length < 10) return "A few more words would help — at least 10 characters.";
        return "";
      }
    };

    function fieldOf(input) { return input.closest(".field"); }

    function setError(input, message) {
      var field = fieldOf(input);
      var errEl = $("#err-" + input.id);

      if (message) {
        field.classList.add("has-error");
        input.setAttribute("aria-invalid", "true");
        if (errEl) errEl.textContent = message;
      } else {
        field.classList.remove("has-error");
        input.removeAttribute("aria-invalid");
        if (errEl) errEl.textContent = "";
      }
      return !message;
    }

    function validateField(input) {
      var rule = rules[input.id];
      if (!rule) return true;
      return setError(input, rule(input.value.trim()));
    }

    // Validate on blur; clear the error as soon as they start fixing it
    Object.keys(rules).forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;

      input.addEventListener("blur", function () { validateField(input); });
      input.addEventListener("input", function () {
        if (fieldOf(input).classList.contains("has-error")) validateField(input);
      });
    });

    form.addEventListener("submit", function (e) {
      var firstInvalid = null;

      Object.keys(rules).forEach(function (id) {
        var input = document.getElementById(id);
        if (!input) return;
        if (!validateField(input) && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        e.preventDefault();
        status.textContent = "Please fix the highlighted fields and try again.";
        status.classList.add("is-error");
        status.classList.remove("is-ok");
        firstInvalid.focus();
        return;
      }

      // Valid — let the browser POST to FormSubmit normally.
      status.textContent = "Sending your message…";
      status.classList.remove("is-error");
      status.classList.add("is-ok");

      var submitBtn = $("button[type='submit']", form);
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = ".65";
      }
    });

    // Coming back with the Back button restores this page from the cache,
    // with the button still disabled. Reset it so the form works again.
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      var btn = $("button[type='submit']", form);
      if (btn) { btn.disabled = false; btn.style.opacity = ""; }
      status.textContent = "Usually replies within a day or two.";
      status.classList.remove("is-ok", "is-error");
    });
  }

  /* ── 10. Smooth scroll fallback for browsers without CSS support ──── */
  if (!("scrollBehavior" in document.documentElement.style)) {
    $$('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        var id = link.getAttribute("href");
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;

        e.preventDefault();
        window.scrollTo(0, target.getBoundingClientRect().top + window.pageYOffset - 90);
        history.replaceState(null, "", id);
      });
    });
  }

  /* ── 11. Project screenshots: lightbox ─────────────────────────────
     Every screenshot is a <button class="shot" data-index="n"> inside a
     project with [data-gallery]. The buttons that carry data-full (the
     filmstrip on the home page, the Screens grid on a project page) are
     the source of truth: each has the full-size file, a caption and its
     kind (web / mobile). Other .shot buttons just point at an index.

     Opening a screen shows the small thumbnail at once (already cached),
     then swaps in the HD file when it arrives — same aspect ratio, so the
     swap is seamless. Neighbours are preloaded so next / prev is instant. */
  var lb = $("#lightbox");

  if (lb) {
    var lbImg     = $(".lb__img", lb);
    var lbProject = $("#lbProject");
    var lbTitle   = $("#lbTitle");
    var lbCount   = $(".lb__count", lb);
    var lbFull    = $(".lb__full", lb);
    var lbThumbs  = $(".lb__thumbs", lb);
    var lbPrev    = $(".lb__prev", lb);
    var lbNext    = $(".lb__next", lb);
    var lbClose   = $(".lb__close", lb);

    var items = [];          // screens of the open project
    var current = 0;
    var lbOpener = null;     // element to hand focus back to on close
    var closeTimer = null;
    var loaded = {};         // full-size URLs the browser already has

    function readGallery(gallery) {
      var seen = {};
      return $$("[data-full]", gallery)
        .map(function (btn) {
          var img = $("img", btn);
          return {
            index:   parseInt(btn.getAttribute("data-index"), 10) || 0,
            full:    btn.getAttribute("data-full"),
            thumb:   img ? (img.currentSrc || img.src) : "",
            alt:     img ? img.alt : "",
            caption: btn.getAttribute("data-caption") || (img ? img.alt : ""),
            mobile:  btn.getAttribute("data-kind") === "mobile"
          };
        })
        .filter(function (item) {
          if (seen[item.index]) return false;
          seen[item.index] = true;
          return true;
        })
        .sort(function (a, b) { return a.index - b.index; });
    }

    function preload(url) {
      if (!url || loaded[url]) return;
      var im = new Image();
      im.onload = function () { loaded[url] = true; };
      im.src = url;
    }

    function buildThumbs() {
      lbThumbs.innerHTML = "";
      items.forEach(function (item, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "lb__thumb" + (item.mobile ? " lb__thumb--phone" : "");
        b.setAttribute("aria-label", "Screenshot " + (i + 1) + ": " + item.caption);
        b.setAttribute("data-to", i);
        var im = document.createElement("img");
        im.src = item.thumb;
        im.alt = "";
        im.decoding = "async";
        b.appendChild(im);
        lbThumbs.appendChild(b);
      });
    }

    function show(i) {
      var n = items.length;
      current = (i + n) % n;
      var item = items[current];

      lbTitle.textContent = item.caption;
      lbCount.textContent = (current + 1) + " / " + n;
      lbFull.href = item.full;
      lb.classList.toggle("is-portrait", item.mobile);

      $$(".lb__thumb", lbThumbs).forEach(function (t, k) {
        var on = k === current;
        t.classList.toggle("is-current", on);
        if (on) {
          t.setAttribute("aria-current", "true");
          if (t.scrollIntoView) t.scrollIntoView({ block: "nearest", inline: "nearest" });
        } else {
          t.removeAttribute("aria-current");
        }
      });

      // 1) cached thumbnail straight away, 2) the HD file once it lands
      var have = loaded[item.full];
      lbImg.classList.remove("is-ready");
      lbImg.alt = item.alt || item.caption;
      lbImg.src = have ? item.full : item.thumb;
      window.requestAnimationFrame(function () { lbImg.classList.add("is-ready"); });

      if (!have) {
        lb.classList.add("is-loading");
        var full = new Image();
        full.onload = function () {
          loaded[item.full] = true;
          if (items[current] !== item) return;   // user already moved on
          lbImg.src = item.full;
          lb.classList.remove("is-loading");
        };
        full.onerror = function () {
          if (items[current] === item) lb.classList.remove("is-loading");
        };
        full.src = item.full;
      } else {
        lb.classList.remove("is-loading");
      }

      if (n > 1) {
        preload(items[(current + 1) % n].full);
        preload(items[(current - 1 + n) % n].full);
      }
    }

    function openLightbox(gallery, index, opener) {
      items = readGallery(gallery);
      if (!items.length) return;

      window.clearTimeout(closeTimer);
      lbOpener = opener || document.activeElement;
      lbProject.textContent = gallery.getAttribute("data-gallery") || "";
      lb.classList.toggle("is-single", items.length < 2);
      lbPrev.hidden = lbNext.hidden = items.length < 2;
      buildThumbs();

      // Keep the page from jumping sideways when its scrollbar disappears
      var gutter = window.innerWidth - document.documentElement.clientWidth;
      if (gutter > 0) document.body.style.paddingRight = gutter + "px";
      document.body.classList.add("is-locked");

      lb.hidden = false;
      void lb.offsetWidth;                        // commit display before fading in
      lb.classList.add("is-open");
      show(Math.max(0, Math.min(index, items.length - 1)));
      lbClose.focus({ preventScroll: true });
    }

    function closeLightbox() {
      if (lb.hidden) return;
      lb.classList.remove("is-open", "is-loading");
      document.body.classList.remove("is-locked");
      document.body.style.paddingRight = "";
      closeTimer = window.setTimeout(function () {
        lb.hidden = true;
        lbImg.removeAttribute("src");
      }, reduceMotion ? 0 : 300);
      if (lbOpener && typeof lbOpener.focus === "function") lbOpener.focus({ preventScroll: true });
    }

    function lbIsOpen() { return !lb.hidden && lb.classList.contains("is-open"); }

    // Any screenshot in any project opens the viewer
    document.addEventListener("click", function (e) {
      var shot = e.target.closest && e.target.closest(".shot");
      if (!shot) return;
      var gallery = shot.closest("[data-gallery]");
      if (!gallery) return;
      e.preventDefault();
      openLightbox(gallery, parseInt(shot.getAttribute("data-index"), 10) || 0, shot);
    });

    lbPrev.addEventListener("click", function () { show(current - 1); });
    lbNext.addEventListener("click", function () { show(current + 1); });

    lb.addEventListener("click", function (e) {
      var to = e.target.closest("[data-to]");
      if (to) { show(parseInt(to.getAttribute("data-to"), 10)); return; }
      // Backdrop, close button, or the empty space around the picture
      var cl = e.target.classList;
      if (e.target.closest("[data-lb-close]") ||
          cl.contains("lb__figure") || cl.contains("lb__stage") ||
          cl.contains("lb__top") || cl.contains("lb__thumbs")) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!lbIsOpen()) return;

      if (e.key === "Escape")     { e.preventDefault(); closeLightbox(); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); return; }
      if (e.key === "ArrowLeft")  { e.preventDefault(); show(current - 1); return; }
      if (e.key === "Home")       { e.preventDefault(); show(0); return; }
      if (e.key === "End")        { e.preventDefault(); show(items.length - 1); return; }

      // Keep focus inside the dialog
      if (e.key !== "Tab") return;
      var focusables = $$("a[href], button:not([disabled])", lb).filter(function (el) {
        return !el.hidden && el.offsetParent !== null;
      });
      if (!focusables.length) return;
      var first = focusables[0];
      var last  = focusables[focusables.length - 1];
      if (!lb.contains(document.activeElement)) { e.preventDefault(); first.focus(); return; }
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    });

    // Swipe left / right on touch screens
    var stage = $(".lb__stage", lb);
    var sx = 0, sy = 0, tracking = false;

    stage.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });

    stage.addEventListener("touchend", function (e) {
      if (!tracking || items.length < 2) return;
      tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - sx;
      var dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ── 12. Project page: "On this page" highlighting ──────────────── */
  var tocLinks = $$(".cs-toc a");

  if (tocLinks.length && "IntersectionObserver" in window) {
    var tocTargets = tocLinks
      .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
      .filter(Boolean);

    var tocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });

    tocTargets.forEach(function (t) { tocObserver.observe(t); });
  }

})();
