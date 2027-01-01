// Veeradeepak A — Portfolio Website Interactions (Vanilla JS, Zero Dependencies)
// Includes accessible Light/Dark theme persistence, OS preference sync, mobile nav,
// active section tracking, scroll reveals, QC filter tabs, copy buttons & Web3Forms contact form.

(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-theme";
  var rootEl = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var themeMeta = document.getElementById("theme-color-meta");

  function safeGetTheme() {
    try {
      var val = localStorage.getItem(STORAGE_KEY);
      return val === "light" || val === "dark" ? val : null;
    } catch (e) {
      return null;
    }
  }

  function safeSaveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Storage unavailable (private mode / restricted context) — fail silently.
    }
  }

  function getSystemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    var resolved = theme === "dark" ? "dark" : "light";
    rootEl.setAttribute("data-theme", resolved);
    if (themeMeta) {
      themeMeta.setAttribute("content", resolved === "dark" ? "#0B1320" : "#0F2740");
    }
    if (themeToggle) {
      var isDark = resolved === "dark";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode (currently dark mode)" : "Switch to dark mode (currently light mode)"
      );
      themeToggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  // Sync initial accessible state with head pre-paint theme script
  applyTheme(rootEl.getAttribute("data-theme") || safeGetTheme() || getSystemTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = rootEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = current === "dark" ? "light" : "dark";
      safeSaveTheme(next);
      applyTheme(next);
    });
  }

  // Follow OS theme changes when user has not set a manual preference
  if (window.matchMedia) {
    var mql = window.matchMedia("(prefers-color-scheme: dark)");
    var handleSystemChange = function (e) {
      if (!safeGetTheme()) {
        applyTheme(e.matches ? "dark" : "light");
      }
    };
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", handleSystemChange);
    } else if (typeof mql.addListener === "function") {
      mql.addListener(handleSystemChange);
    }
  }

  // Dynamic copyright year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Sticky header shadow
  var header = document.querySelector(".site-header");
  function syncHeader() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  // Mobile navigation drawer
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("primary-nav");
  if (toggle && menu) {
    function closeMenu() {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  // Active section nav highlighting
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-menu a[href^="#"]'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = "#" + entry.target.id;
          navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === id); });
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
    sections.forEach(function (s) { secObs.observe(s); });
  }

  // Scroll reveal & animated bar fills
  function fillBars(container) {
    container.querySelectorAll(".bar-fill[data-width]").forEach(function (bar) {
      bar.style.width = bar.getAttribute("data-width");
    });
  }
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          fillBars(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(function (el) { obs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in-view"); fillBars(el); });
  }

  // Quality Control source filter tabs
  var filterBtns = document.querySelectorAll(".filter-btn");
  var qcCards = document.querySelectorAll(".qc-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      qcCards.forEach(function (card) {
        var match = filter === "all" || card.getAttribute("data-source") === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // Copy-to-clipboard buttons
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-copy");
      if (!val || !navigator.clipboard) return;
      navigator.clipboard.writeText(val).then(function () {
        var orig = btn.textContent;
        btn.textContent = "Copied";
        btn.classList.add("copied");
        setTimeout(function () {
          btn.textContent = orig;
          btn.classList.remove("copied");
        }, 1600);
      }).catch(function () {});
    });
  });

  // Web3Forms asynchronous contact form
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  var submitBtn = document.getElementById("submit-btn");
  var isSubmitting = false;

  var MSG_SENDING = "Sending your message...";
  var MSG_SUCCESS = "Thank you! Your message has been sent successfully. Veeradeepak will get back to you.";
  var MSG_ERROR = "Unable to send your message. Please try again later or contact directly by email.";

  function setStatus(message, state) {
    if (!status) return;
    status.textContent = message;
    status.classList.remove("is-sending", "is-success", "is-error");
    if (state) status.classList.add("is-" + state);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function setFieldValidity(field, isValid) {
    if (!field) return;
    if (isValid) {
      field.removeAttribute("aria-invalid");
    } else {
      field.setAttribute("aria-invalid", "true");
    }
  }

  if (form) {
    var nameInput = document.getElementById("f-name");
    var emailInput = document.getElementById("f-email");
    var companyInput = document.getElementById("f-company");
    var msgInput = document.getElementById("f-msg");
    var botcheckInput = document.getElementById("f-botcheck");
    var defaultBtnText = submitBtn ? submitBtn.textContent : "Send Message \u2192";

    [nameInput, emailInput, msgInput].forEach(function (field) {
      if (!field) return;
      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") {
          setFieldValidity(field, true);
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (isSubmitting) return;

      // Honeypot spam check: silently ignore automated bot submissions
      if (botcheckInput && botcheckInput.checked) return;

      var name = nameInput ? nameInput.value.trim() : "";
      var email = emailInput ? emailInput.value.trim() : "";
      var company = companyInput ? companyInput.value.trim() : "";
      var msg = msgInput ? msgInput.value.trim() : "";

      var nameValid = name.length > 0;
      var emailValid = email.length > 0 && isValidEmail(email);
      var msgValid = msg.length > 0;

      setFieldValidity(nameInput, nameValid);
      setFieldValidity(emailInput, emailValid);
      setFieldValidity(msgInput, msgValid);

      if (!nameValid || !emailValid || !msgValid) {
        var firstInvalid = !nameValid ? nameInput : (!emailValid ? emailInput : msgInput);
        if (!nameValid) {
          setStatus("Please enter your full name.", "error");
        } else if (!email) {
          setStatus("Please enter your email address.", "error");
        } else if (!emailValid) {
          setStatus("Please enter a valid email address.", "error");
        } else {
          setStatus("Please enter your message before sending.", "error");
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var accessKeyInput = form.querySelector('input[name="access_key"]');
      var subjectInput = form.querySelector('input[name="subject"]');
      var fromNameInput = form.querySelector('input[name="from_name"]');

      var payload = {
        access_key: accessKeyInput ? accessKeyInput.value.trim() : "",
        subject: subjectInput ? subjectInput.value.trim() : "New Portfolio Inquiry - Veeradeepak A",
        from_name: fromNameInput ? fromNameInput.value.trim() : "Veeradeepak A Portfolio",
        replyto: email,
        name: name,
        email: email,
        company: company,
        message: msg,
        botcheck: ""
      };

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute("aria-busy", "true");
        submitBtn.textContent = "Sending...";
      }
      setStatus(MSG_SENDING, "sending");

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response.json().then(function (data) {
            return { ok: response.ok, data: data };
          }).catch(function () {
            return { ok: false, data: null };
          });
        })
        .then(function (result) {
          if (result.ok && result.data && result.data.success === true) {
            setStatus(MSG_SUCCESS, "success");
            form.reset();
            [nameInput, emailInput, msgInput].forEach(function (field) {
              setFieldValidity(field, true);
            });
          } else {
            setStatus(MSG_ERROR, "error");
          }
        })
        .catch(function () {
          setStatus(MSG_ERROR, "error");
        })
        .finally(function () {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.removeAttribute("aria-busy");
            submitBtn.textContent = defaultBtnText;
          }
        });
    });
  }
})();
