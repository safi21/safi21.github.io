(function () {
  "use strict";

  var root = document.documentElement;

  /* Theme toggle: stored choice, otherwise the system setting (set in <head>). */
  var themeBtn = document.getElementById("themeToggle");
  function syncThemeButton() {
    if (themeBtn) themeBtn.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
  }
  syncThemeButton();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (_) {}
      syncThemeButton();
    });
  }

  /* Mobile menu */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  function setMenu(open) {
    if (!navToggle || !navLinks) return;
    navLinks.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      setMenu(navToggle.getAttribute("aria-expanded") !== "true");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("click", function (e) {
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        navToggle.focus();
      }
    });
  }

  /* Publication filter */
  var filters = document.querySelectorAll(".pub-filter");
  var pubs = document.querySelectorAll(".pub");
  var groups = document.querySelectorAll(".pub-group");
  var status = document.getElementById("pubStatus");

  function applyFilter(tag) {
    var shown = 0;
    pubs.forEach(function (pub) {
      var tags = (pub.getAttribute("data-tags") || "").split(/\s+/);
      var show = tag === "all" || tags.indexOf(tag) !== -1;
      pub.hidden = !show;
      if (show) shown++;
    });
    groups.forEach(function (g) {
      g.hidden = !g.querySelector(".pub:not([hidden])");
    });
    if (status) {
      status.textContent = tag === "all" ? "" : "Showing " + shown + " of " + pubs.length + " publications";
    }
  }

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filters.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      applyFilter(btn.getAttribute("data-filter"));
    });
  });

  /* Highlight the section in view: the last one whose top has passed under the header */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var spyQueued = false;
  function updateSpy() {
    spyQueued = false;
    var line = 120;
    var current = 0;
    targets.forEach(function (el, i) {
      if (el && el.getBoundingClientRect().top <= line) current = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = targets.length - 1;
    }
    links.forEach(function (a, i) {
      if (i === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  if (links.length) {
    window.addEventListener("scroll", function () {
      if (!spyQueued) { spyQueued = true; requestAnimationFrame(updateSpy); }
    }, { passive: true });
    window.addEventListener("resize", updateSpy);
    updateSpy();
  }
})();
