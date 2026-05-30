(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ----- Mobile navigation (royal blue strip) ----- */
  var navStrip = document.querySelector("[data-nav-strip]");
  var toggle = document.querySelector(".nav-strip__toggle");
  var menu = document.getElementById("nav-menu");

  function setMenuOpen(open) {
    if (!navStrip || !toggle || !menu) return;
    navStrip.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (toggle && menu && navStrip) {
    toggle.addEventListener("click", function () {
      setMenuOpen(!navStrip.classList.contains("is-open"));
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 1024px)").matches) {
          setMenuOpen(false);
        }
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024) {
        setMenuOpen(false);
      }
    });
  }

  /* ----- Smooth scroll: same-page #hash only (skip other.html#id) ----- */
  var header = document.querySelector(".site-header");
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY;
      var offset = header ? header.offsetHeight : 0;
      window.scrollTo({ top: top - offset - 6, behavior: "smooth" });
    });
  });

  /* ----- Scroll reveal ----- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length && "IntersectionObserver" in window) {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealEls.forEach(function (el) {
        io.observe(el);
      });
    }
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ----- Hero slider ----- */
  function initTrackSlider(root, trackSel, prevSel, nextSel, dotsSel, slideSel) {
    if (!root) return;
    var track = root.querySelector(trackSel);
    var prevBtn = root.querySelector(prevSel);
    var nextBtn = root.querySelector(nextSel);
    var dotsWrap = root.querySelector(dotsSel);
    var slides = track ? Array.from(track.querySelectorAll(slideSel)) : [];
    if (!track || !slides.length || !dotsWrap) return;

    var index = 0;
    var touchStartX = 0;

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      slides.forEach(function (slide, j) {
        slide.classList.toggle("is-active", j === index);
      });
      dotsWrap.querySelectorAll(".hero-slider__dot").forEach(function (dot, j) {
        dot.setAttribute("aria-selected", j === index ? "true" : "false");
      });
    }

    slides.forEach(function (_, j) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "hero-slider__dot";
      dot.setAttribute("aria-label", "Slide " + (j + 1));
      dot.addEventListener("click", function () {
        goTo(j);
      });
      dotsWrap.appendChild(dot);
    });

    goTo(0);

    if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); });

    track.addEventListener(
      "touchstart",
      function (e) {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    track.addEventListener(
      "touchend",
      function (e) {
        var dx = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(dx) > 45) goTo(dx < 0 ? index + 1 : index - 1);
      },
      { passive: true }
    );

    var timer = window.setInterval(function () {
      if (document.hidden) return;
      goTo(index + 1);
    }, 6000);
    root.addEventListener("mouseenter", function () {
      window.clearInterval(timer);
    });
  }

  initTrackSlider(
    document.querySelector("[data-hero-slider]"),
    "[data-hero-track]",
    "[data-hero-prev]",
    "[data-hero-next]",
    "[data-hero-dots]",
    ".hero-slider__slide"
  );

  /* ----- Infrastructure carousel (arrows may live outside [data-infra-carousel]) ----- */
  (function () {
    var root = document.querySelector("[data-infra-carousel]");
    if (!root) return;
    var track = root.querySelector("[data-infra-track]");
    var prevBtn = document.querySelector("[data-infra-prev]");
    var nextBtn = document.querySelector("[data-infra-next]");
    var slides = track ? Array.from(track.querySelectorAll(".infra-carousel__slide")) : [];
    if (!track || slides.length < 2) return;

    var idx = 0;
    function go(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + idx * 100 + "%)";
      slides.forEach(function (s, j) {
        s.classList.toggle("is-active", j === idx);
      });
    }

    go(0);
    if (prevBtn) prevBtn.addEventListener("click", function () { go(idx - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(idx + 1); });

    window.setInterval(function () {
      if (!document.hidden) go(idx + 1);
    }, 8000);
  })();

  /* ----- Testimonials slider ----- */
  var slider = document.querySelector("[data-slider]");
  if (slider) {
    var track = slider.querySelector("[data-slider-track]");
    var prevBtn = slider.querySelector("[data-slider-prev]");
    var nextBtn = slider.querySelector("[data-slider-next]");
    var dotsWrap = slider.querySelector("[data-slider-dots]");
    var slides = track ? Array.from(track.querySelectorAll(".slider__slide")) : [];

    if (track && slides.length && dotsWrap) {
      var index = 0;
      var touchStartX = 0;

      function goTo(i) {
        index = (i + slides.length) % slides.length;
        track.style.transform = "translateX(-" + index * 100 + "%)";
        slides.forEach(function (slide, j) {
          slide.classList.toggle("is-active", j === index);
        });
        dotsWrap.querySelectorAll(".slider__dot").forEach(function (dot, j) {
          dot.setAttribute("aria-selected", j === index ? "true" : "false");
        });
      }

      slides.forEach(function (_, j) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slider__dot";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", "Testimonial " + (j + 1));
        dot.addEventListener("click", function () {
          goTo(j);
        });
        dotsWrap.appendChild(dot);
      });

      goTo(0);

      if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); });
      if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); });

      track.addEventListener(
        "touchstart",
        function (e) {
          touchStartX = e.changedTouches[0].screenX;
        },
        { passive: true }
      );
      track.addEventListener(
        "touchend",
        function (e) {
          var dx = e.changedTouches[0].screenX - touchStartX;
          if (Math.abs(dx) > 50) goTo(dx < 0 ? index + 1 : index - 1);
        },
        { passive: true }
      );

      var autoAdvance = window.setInterval(function () {
        if (!document.hidden) goTo(index + 1);
      }, 7000);
      slider.addEventListener("mouseenter", function () {
        window.clearInterval(autoAdvance);
      });
    }
  }

  /* ----- Registration enquiry form ----- */
  var form = document.getElementById("enquiry-form");
  var statusEl = document.getElementById("enquiry-status");

  if (form && statusEl) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      statusEl.classList.remove("is-success", "is-error");
      statusEl.textContent = "";

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var summary = [];
      data.forEach(function (value, key) {
        summary.push(key + ": " + String(value).slice(0, 200));
      });
      console.log("[Demo] Enquiry (no server):\n" + summary.join("\n"));

      statusEl.textContent =
        "Thank you — your enquiry has been recorded for this demo. Our office will contact you on the number provided.";
      statusEl.classList.add("is-success");
      form.reset();
    });
  }

  var fb = document.getElementById("feedback-form");
  var fbStatus = document.getElementById("fb-status");
  if (fb && fbStatus) {
    fb.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fb.checkValidity()) {
        fb.reportValidity();
        return;
      }
      fbStatus.textContent = "Thank you — demo only; no message was sent.";
      fb.reset();
    });
  }
})();