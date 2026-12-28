/**
 * Theme switcher — Slate Ink Light / Dark mode.
 * Reads/writes `theme-preference` in localStorage, updates `<html data-theme>`
 * and `<meta name="theme-color">`, and dispatches `themechange` for ambient FX.
 */
(function () {
  'use strict';

  var THEME_KEY = 'theme-preference';
  var DARK = 'dark';
  var LIGHT = 'light';

  function getPreferredTheme() {
    try {
      var stored = localStorage.getItem(THEME_KEY);
      if (stored === DARK || stored === LIGHT) {
        return stored;
      }
    } catch (e) {}

    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return DARK;
    }
    return LIGHT;
  }

  function updateMetaThemeColor(theme) {
    var color = theme === DARK ? '#0b1018' : '#f8fafc';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', color);
    }
  }

  function applyTheme(theme, notify) {
    document.documentElement.setAttribute('data-theme', theme);
    updateMetaThemeColor(theme);

    var btn = document.getElementById('theme-toggle-btn');
    if (btn) {
      var nextLabel = theme === DARK ? 'Switch to light mode' : 'Switch to dark mode';
      btn.setAttribute('aria-label', nextLabel);
      btn.setAttribute('title', nextLabel);
    }

    if (notify) {
      try {
        window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: theme } }));
      } catch (e) {}
    }
  }

  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme') || LIGHT;
    var next = current === DARK ? LIGHT : DARK;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {}
    applyTheme(next, true);
  }

  function init() {
    applyTheme(getPreferredTheme(), false);

    var btn = document.getElementById('theme-toggle-btn');
    if (btn) {
      btn.addEventListener('click', toggleTheme);
    }

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function (e) {
        var hasManual = false;
        try {
          hasManual = !!localStorage.getItem(THEME_KEY);
        } catch (err) {}
        if (!hasManual) {
          applyTheme(e.matches ? DARK : LIGHT, true);
        }
      };
      if (mq.addEventListener) {
        mq.addEventListener('change', onChange);
      } else if (mq.addListener) {
        mq.addListener(onChange);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
