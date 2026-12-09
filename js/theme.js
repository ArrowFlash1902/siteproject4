(function () {
  "use strict";

  var storageKey = "vasif-portfolio-theme";
  var root = document.documentElement;
  var savedTheme;

  try {
    savedTheme = window.localStorage.getItem(storageKey);
  } catch (error) {
    savedTheme = null;
  }

  var initialTheme = savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var button = document.querySelector(".theme-toggle");
    if (button) {
      var nextTheme = theme === "dark" ? "light" : "dark";
      button.setAttribute("aria-label", "Switch to " + nextTheme + " theme");
      button.setAttribute("aria-pressed", String(theme === "dark"));
      button.querySelector(".theme-label").textContent = nextTheme === "dark" ? "Dark mode" : "Light mode";
    }
  }

  applyTheme(initialTheme);

  document.addEventListener("DOMContentLoaded", function () {
    var button = document.querySelector(".theme-toggle");
    var year = document.querySelector("[data-current-year]");

    if (year) {
      year.textContent = String(new Date().getFullYear());
    }

    if (!button) {
      return;
    }

    button.addEventListener("click", function () {
      var nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        window.localStorage.setItem(storageKey, nextTheme);
      } catch (error) {
        button.setAttribute("title", "Theme changed for this page only; browser storage is unavailable.");
      }
    });
  });
}());
