/* =========================================================
   CIRCLE BEE GOLF STUDIO — main.js
   ========================================================= */
(function () {
  "use strict";

  var PHONE = "032-710-2477";
  var PHONE_TEL = "0327102477";
  var NAVER_RESERVE = "https://naver.me/54LpieNt";
  var PLACE_URL = "https://m.place.naver.com/place/1456263561/home";

  /* ---------- header state ---------- */
  var header = document.querySelector(".site-header");
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile drawer ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var drawer = document.querySelector(".drawer");

  function closeNav() {
    document.body.classList.remove("nav-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        var first = drawer.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      }
    });

    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        closeNav();
        if (toggle) toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080) closeNav();
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0 }
      );
      reveals.forEach(function (el) {
        io.observe(el);
      });
    } else {
      reveals.forEach(function (el) {
        el.classList.add("is-in");
      });
    }
  }

  /* ---------- lightbox ---------- */
  var galleryItems = Array.prototype.slice.call(
    document.querySelectorAll("[data-gallery]")
  );
  var lightbox = document.querySelector(".lightbox");

  if (galleryItems.length && lightbox) {
    var lbImg = lightbox.querySelector("img");
    var current = 0;

    var show = function (i) {
      current = (i + galleryItems.length) % galleryItems.length;
      var item = galleryItems[current];
      lbImg.src = item.getAttribute("data-gallery");
      lbImg.alt = item.getAttribute("data-alt") || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      var closeBtn = lightbox.querySelector(".lightbox__close");
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    };

    var hide = function () {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (galleryItems[current]) galleryItems[current].focus({ preventScroll: true });
    };

    galleryItems.forEach(function (item, i) {
      item.addEventListener("click", function () {
        show(i);
      });
    });

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) hide();
      if (e.target.closest(".lightbox__close")) hide();
      if (e.target.closest(".lightbox__nav--prev")) show(current - 1);
      if (e.target.closest(".lightbox__nav--next")) show(current + 1);
    });

    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") hide();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
  }

  /* ---------- inquiry form ---------- */
  var form = document.querySelector("[data-inquiry-form]");
  if (form) {
    var result = document.querySelector("[data-inquiry-result]");
    var summaryList = document.querySelector("[data-inquiry-summary]");
    var serviceSelect = form.querySelector("#service");
    var dateInput = form.querySelector("#date");

    // pre-select service from ?service=lesson|fitting|repair|grip|rental
    var params = new URLSearchParams(window.location.search);
    var preset = params.get("service");
    if (preset && serviceSelect) {
      Array.prototype.forEach.call(serviceSelect.options, function (opt) {
        if (opt.value === preset) serviceSelect.value = opt.value;
      });
    }

    // min date = today
    if (dateInput) {
      var today = new Date();
      var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
      dateInput.min = iso;
    }

    var setError = function (field, on, message) {
      var wrap = field.closest(".field") || field.closest(".check");
      if (!wrap) return;
      wrap.classList.toggle("has-error", !!on);
      if (on && message) {
        var err = wrap.querySelector(".field__error");
        if (err) err.textContent = message;
      }
    };

    var digits = function (v) {
      return (v || "").replace(/[^0-9]/g, "");
    };

    var validate = function () {
      var ok = true;
      var name = form.elements.name;
      var phone = form.elements.phone;
      var agree = form.elements.agree;

      if (!name.value.trim() || name.value.trim().length < 2) {
        setError(name, true, "성함을 2자 이상 입력해 주세요.");
        ok = false;
      } else {
        setError(name, false);
      }

      var d = digits(phone.value);
      if (d.length < 9 || d.length > 11) {
        setError(phone, true, "연락처를 정확히 입력해 주세요. (예: 010-1234-5678)");
        ok = false;
      } else {
        setError(phone, false);
      }

      if (!agree.checked) {
        setError(agree, true, "개인정보 수집·이용에 동의해 주세요.");
        ok = false;
      } else {
        setError(agree, false);
      }

      return ok;
    };

    // phone input formatting
    var phoneInput = form.elements.phone;
    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        var d = digits(this.value).slice(0, 11);
        var out = d;
        if (d.length > 3 && d.length <= 7) out = d.slice(0, 3) + "-" + d.slice(3);
        else if (d.length > 7)
          out = d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(-4);
        this.value = out;
      });
    }

    // clear error while typing
    form.addEventListener("input", function (e) {
      var t = e.target;
      if (t && (t.closest(".field") || t.closest(".check"))) {
        var wrap = t.closest(".field") || t.closest(".check");
        wrap.classList.remove("has-error");
      }
    });

    var buildSummary = function () {
      var get = function (n) {
        var el = form.elements[n];
        return el ? el.value.trim() : "";
      };
      var service = serviceSelect ? serviceSelect.options[serviceSelect.selectedIndex] : null;
      var rows = [
        ["성함", get("name")],
        ["연락처", get("phone")],
        ["희망 서비스", service && service.value ? service.text : "상담 후 결정"],
        ["희망 방문일", get("date") ? get("date") : "협의 가능"],
        ["문의 내용", get("message") ? get("message") : "-"],
      ];
      return rows;
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstError = form.querySelector(".has-error input, .has-error select, .has-error textarea");
        if (firstError) firstError.focus();
        return;
      }

      var rows = buildSummary();
      if (summaryList) {
        summaryList.innerHTML = "";
        rows.forEach(function (row) {
          var div = document.createElement("div");
          var dt = document.createElement("dt");
          var dd = document.createElement("dd");
          dt.textContent = row[0];
          dd.textContent = row[1];
          div.appendChild(dt);
          div.appendChild(dd);
          summaryList.appendChild(div);
        });
      }

      var text = rows
        .map(function (r) {
          return r[0] + ": " + r[1];
        })
        .join("\n");

      var copyBtn = result.querySelector("[data-copy]");
      if (copyBtn) copyBtn.setAttribute("data-copy-text", text);

      form.hidden = true;
      result.classList.add("is-visible");
      result.scrollIntoView({ behavior: "smooth", block: "center" });
      var heading = result.querySelector("h3");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    });

    // copy
    var copyBtn = result ? result.querySelector("[data-copy]") : null;
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var text = copyBtn.getAttribute("data-copy-text") || "";
        var done = function () {
          var original = copyBtn.getAttribute("data-label") || copyBtn.textContent.trim();
          copyBtn.setAttribute("data-label", original);
          copyBtn.textContent = "복사되었습니다";
          setTimeout(function () {
            copyBtn.textContent = original;
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {
            fallbackCopy(text, done);
          });
        } else {
          fallbackCopy(text, done);
        }
      });
    }

    var fallbackCopy = function (text, done) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch (err) {
        /* noop */
      }
      document.body.removeChild(ta);
    };

    // reset
    var resetBtn = result ? result.querySelector("[data-reset]") : null;
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        form.hidden = false;
        result.classList.remove("is-visible");
        form.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  /* ---------- footer year ---------- */
  var yearEls = document.querySelectorAll("[data-year]");
  var y = new Date().getFullYear();
  Array.prototype.forEach.call(yearEls, function (el) {
    el.textContent = y;
  });

  /* ---------- external links safety ---------- */
  Array.prototype.forEach.call(
    document.querySelectorAll('a[target="_blank"]'),
    function (a) {
      a.setAttribute("rel", "noopener noreferrer");
    }
  );
})();
