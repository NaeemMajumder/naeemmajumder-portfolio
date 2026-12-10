(function () {
  "use strict";
  var root = document.documentElement;

  // ---------- Theme toggle ----------
  function setTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch (e) {}
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    });
  }
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.setAttribute("aria-label", root.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    btn.addEventListener("click", function () {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
  });

  // ---------- Mobile menu ----------
  var menu = document.querySelector("[data-menu]");
  var openBtn = document.querySelector("[data-menu-open]");
  if (menu && openBtn) {
    var closeBtn = menu.querySelector("[data-menu-close]");
    var open = function () {
      menu.hidden = false;
      openBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    };
    var close = function () {
      menu.hidden = true;
      openBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      openBtn.focus();
    };
    openBtn.addEventListener("click", open);
    closeBtn.addEventListener("click", close);
    menu.addEventListener("click", function (e) {
      if (e.target === menu || e.target.closest("a")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) close();
    });
  }

  // ---------- Header border on scroll ----------
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---------- Desktop nav: one pill that slides between links ----------
  var nav = document.querySelector(".main-nav");
  if (nav) {
    var list = nav.querySelector("ul");
    var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
    var pill = document.createElement("span");
    pill.className = "nav-indicator";
    pill.setAttribute("aria-hidden", "true");
    list.appendChild(pill);
    nav.classList.add("has-indicator");

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var store = {
      get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
      set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
      del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} },
    };
    var pageIdx = links.findIndex(function (a) { return a.getAttribute("aria-current") === "page"; });
    var shownIdx = -1;

    var moveTo = function (idx, animate) {
      if (idx < 0 || !links[idx]) { pill.classList.remove("is-ready"); shownIdx = -1; return; }
      var a = links[idx].parentElement;
      pill.classList.toggle("no-anim", !animate || reduceMotion);
      pill.style.width = a.offsetWidth + "px";
      pill.style.height = a.offsetHeight + "px";
      pill.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
      pill.classList.add("is-ready");
      links.forEach(function (l, i) { l.classList.toggle("is-current", i === idx); });
      shownIdx = idx;
    };

    // Coming from another page: start where the pill was, then slide to this page
    var prev = parseInt(store.get("navIdx"), 10);
    var alreadyAnimated = store.get("navAnimated") === "1";
    store.del("navAnimated");
    if (!isNaN(prev) && prev !== pageIdx && !alreadyAnimated && pageIdx >= 0) {
      moveTo(prev, false);
      void pill.offsetWidth; // apply the start position before animating
      requestAnimationFrame(function () { moveTo(pageIdx, true); });
    } else {
      moveTo(pageIdx, false);
    }
    store.set("navIdx", String(pageIdx));

    // Clicking a link: slide first, then open the page
    links.forEach(function (a, i) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        var url = new URL(a.href, location.href);
        var samePage = url.pathname === location.pathname;
        moveTo(i, true);
        if (samePage) return; // e.g. "Contact" on the home page just scrolls
        if (reduceMotion) return;
        e.preventDefault();
        store.set("navIdx", String(i));
        store.set("navAnimated", "1");
        setTimeout(function () { location.href = a.href; }, 420);
      });
    });

    // Home page: pill follows the Contact section while scrolling
    var contact = document.getElementById("contact");
    var contactIdx = links.findIndex(function (a) { return /#contact$/.test(a.getAttribute("href")); });
    if (contact && contactIdx >= 0 && pageIdx >= 0 && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var inView = entries[0].isIntersecting;
        var target = inView ? contactIdx : pageIdx;
        if (target !== shownIdx) moveTo(target, true);
      }, { threshold: 0.35 }).observe(contact);
    }

    var replace = function () { if (shownIdx >= 0) moveTo(shownIdx, false); };
    window.addEventListener("resize", replace);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(replace);
  }

  // ---------- Back to top + scroll progress ring ----------
  var toTop = document.querySelector("[data-to-top]");
  if (toTop) {
    var ticking = false;
    var update = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      toTop.style.setProperty("--p", p.toFixed(4));
      toTop.classList.toggle("is-visible", window.scrollY > 300);
      toTop.classList.toggle("is-done", p > 0.995);
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
    toTop.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      var main = document.getElementById("main");
      if (main) { main.setAttribute("tabindex", "-1"); main.focus({ preventScroll: true }); }
    });
  }

  // ---------- Reveal on scroll ----------
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // ---------- Contact form: friendly messages before sending ----------
  var messages = {
    name: "Please write your name.",
    phone: "Please write a valid phone number.",
    email: "Please write a valid email.",
    subject: "Please write a subject.",
    message: "Please write a little more (at least 10 characters).",
  };
  document.querySelectorAll("form[data-validate]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      var firstBad = null;
      form.querySelectorAll("input:not([type=hidden]):not(#website), textarea").forEach(function (field) {
        var box = field.closest(".field");
        var old = box && box.querySelector(".field-error");
        if (old) old.remove();
        field.removeAttribute("aria-invalid");
        if (field.name === "phone" && field.value && !/^\+?[0-9][0-9\s-]{6,18}$/.test(field.value.trim())) {
          field.setCustomValidity("bad");
        } else {
          field.setCustomValidity("");
        }
        if (!field.checkValidity()) {
          var p = document.createElement("p");
          p.className = "field-error";
          p.id = field.name + "-error";
          p.textContent = messages[field.name] || "Please check this field.";
          box.appendChild(p);
          field.setAttribute("aria-invalid", "true");
          field.setAttribute("aria-describedby", p.id);
          if (!firstBad) firstBad = field;
        }
      });
      if (firstBad) {
        e.preventDefault();
        firstBad.focus();
      } else {
        var btn = form.querySelector("[type=submit]");
        if (btn) { btn.disabled = true; btn.firstChild.textContent = "Sending… "; }
      }
    });
  });

  // ---------- Confirm before deleting (admin) ----------
  document.querySelectorAll("form[data-confirm]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      if (!window.confirm(form.dataset.confirm)) e.preventDefault();
    });
  });
})();
