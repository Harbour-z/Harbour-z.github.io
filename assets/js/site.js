/**
 * Site Interactions:
 * - Toast notification helper
 * - One-click email copy & BibTeX drawer / copy
 * - Mobile masthead drawer
 * - Standalone /blog/ tag filter, live search, and Posts/Archive view switch
 * - Post reader: auto-generated right sticky TOC with scroll-spy, reading progress
 *   hairline bar, and code-block Copy buttons
 */
(function () {
  'use strict';

  var toastTimer = null;

  function showToast(msg) {
    var el = document.getElementById('site-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.hidden = true;
    }, 2000);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  // 1. Copy Email & Generic Copy Buttons & BibTeX Toggles
  function initCopyAndBibtex() {
    var emailBtns = document.querySelectorAll('[data-copy-email]');
    emailBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var email = btn.getAttribute('data-copy-email');
        if (!email) return;
        copyToClipboard(email).then(function () {
          var label = btn.querySelector('.profile__email-text');
          if (label) {
            var original = label.textContent;
            label.textContent = 'Copied to clipboard';
            window.setTimeout(function () {
              label.textContent = original;
            }, 1600);
          }
          showToast('Email copied: ' + email);
        });
      });
    });

    var bibToggles = document.querySelectorAll('[data-bib-toggle]');
    bibToggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-bib-toggle');
        var drawer = targetId ? document.getElementById(targetId) : null;
        if (!drawer) return;
        var nextHidden = !drawer.hidden;
        drawer.hidden = nextHidden;
        btn.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
      });
    });

    var copyTextBtns = document.querySelectorAll('[data-copy-text]');
    copyTextBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy-text');
        if (!text) return;
        copyToClipboard(text).then(function () {
          var prev = btn.textContent;
          btn.textContent = 'Copied';
          window.setTimeout(function () {
            btn.textContent = prev;
          }, 1500);
          showToast('Copied to clipboard');
        });
      });
    });
  }

  // 2. Mobile Navigation Drawer
  function initMobileDrawer() {
    var menuBtn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-nav-drawer');
    if (!menuBtn || !drawer) return;

    function setOpen(open) {
      drawer.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    menuBtn.addEventListener('click', function () {
      setOpen(drawer.hidden);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
      }
    });
  }

  // 3. Standalone /blog/ Filtering, Live Search & View Mode
  function initBlogIndex() {
    var postsView = document.getElementById('blog-view-posts');
    var archiveView = document.getElementById('blog-view-archive');
    if (!postsView && !archiveView) return;

    var viewBtns = document.querySelectorAll('[data-blog-view]');
    var tagTabs = document.querySelectorAll('[data-blog-tag]');
    var searchInput = document.getElementById('blog-search-input');
    var noResults = document.getElementById('blog-no-results');

    var activeView = 'posts';
    var activeTag = 'all';
    var query = '';

    function applyFilter() {
      var q = query.trim().toLowerCase();
      var visibleInPosts = 0;
      var visibleInArchive = 0;

      if (postsView) {
        postsView.querySelectorAll('[data-post-item]').forEach(function (item) {
          var tags = (item.getAttribute('data-tags') || '').split(',').map(function (t) { return t.trim(); });
          var title = item.getAttribute('data-title') || '';
          var summary = item.getAttribute('data-summary') || '';
          var tagMatch = activeTag === 'all' || tags.indexOf(activeTag) !== -1;
          var qMatch = !q || title.indexOf(q) !== -1 || summary.indexOf(q) !== -1 || tags.join(' ').toLowerCase().indexOf(q) !== -1;
          var show = tagMatch && qMatch;
          item.hidden = !show;
          if (show) visibleInPosts += 1;
        });
      }

      if (archiveView) {
        archiveView.querySelectorAll('[data-archive-group]').forEach(function (group) {
          var groupVisible = 0;
          group.querySelectorAll('[data-post-item]').forEach(function (item) {
            var tags = (item.getAttribute('data-tags') || '').split(',').map(function (t) { return t.trim(); });
            var title = item.getAttribute('data-title') || '';
            var summary = item.getAttribute('data-summary') || '';
            var tagMatch = activeTag === 'all' || tags.indexOf(activeTag) !== -1;
            var qMatch = !q || title.indexOf(q) !== -1 || summary.indexOf(q) !== -1 || tags.join(' ').toLowerCase().indexOf(q) !== -1;
            var show = tagMatch && qMatch;
            item.hidden = !show;
            if (show) {
              groupVisible += 1;
              visibleInArchive += 1;
            }
          });
          group.hidden = groupVisible === 0;
        });
      }

      var count = activeView === 'posts' ? visibleInPosts : visibleInArchive;
      if (postsView) postsView.hidden = activeView !== 'posts' || count === 0;
      if (archiveView) archiveView.hidden = activeView !== 'archive' || count === 0;
      if (noResults) noResults.hidden = count > 0;
    }

    viewBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeView = btn.getAttribute('data-blog-view') || 'posts';
        viewBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        applyFilter();
      });
    });

    tagTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeTag = tab.getAttribute('data-blog-tag') || 'all';
        tagTabs.forEach(function (t) {
          t.classList.toggle('is-active', t === tab);
        });
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        query = searchInput.value || '';
        applyFilter();
      });
    }

    applyFilter();
  }

  // 4. Post Reader: TOC + Scroll Spy + Reading Progress + Code Copy Buttons
  function initPostReader() {
    var content = document.getElementById('post-content');
    if (!content) return;

    // 4a. Reading Progress Hairline
    var bar = document.getElementById('reading-progress-bar');
    if (bar) {
      var ticking = false;
      var updateBar = function () {
        ticking = false;
        var doc = document.documentElement;
        var maxScroll = doc.scrollHeight - window.innerHeight;
        var pct = maxScroll > 0 ? Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100)) : 0;
        bar.style.width = pct.toFixed(1) + '%';
      };
      window.addEventListener('scroll', function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateBar);
        }
      }, { passive: true });
      updateBar();
    }

    // 4b. Auto-generate Sticky Right TOC from h2 / h3
    var tocAside = document.getElementById('post-toc');
    var tocNav = document.getElementById('post-toc-nav');
    if (tocAside && tocNav) {
      var headings = Array.prototype.slice.call(content.querySelectorAll('h2, h3'));
      if (headings.length >= 2) {
        var usedIds = {};
        var tocLinks = [];

        headings.forEach(function (h, idx) {
          if (!h.id) {
            var base = h.textContent
              .toLowerCase()
              .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
              .replace(/^-+|-+$/g, '') || ('section-' + (idx + 1));
            var slug = base;
            var n = 2;
            while (usedIds[slug] || document.getElementById(slug)) {
              slug = base + '-' + n;
              n += 1;
            }
            h.id = slug;
          }
          usedIds[h.id] = true;

          var a = document.createElement('a');
          a.href = '#' + h.id;
          a.textContent = h.textContent;
          a.className = 'toc-link' + (h.tagName === 'H3' ? ' toc-link--h3' : '');
          tocNav.appendChild(a);
          tocLinks.push({ id: h.id, el: h, link: a });
        });

        tocAside.hidden = false;

        var updateActiveToc = function () {
          var current = tocLinks[0];
          var offset = 110;
          for (var i = 0; i < tocLinks.length; i++) {
            if (tocLinks[i].el.getBoundingClientRect().top <= offset) {
              current = tocLinks[i];
            } else {
              break;
            }
          }
          tocLinks.forEach(function (entry) {
            entry.link.classList.toggle('is-active', entry === current);
          });
        };

        var tocTicking = false;
        window.addEventListener('scroll', function () {
          if (!tocTicking) {
            tocTicking = true;
            window.requestAnimationFrame(function () {
              tocTicking = false;
              updateActiveToc();
            });
          }
        }, { passive: true });
        updateActiveToc();
      }
    }

    // 4c. Code-Block Copy Buttons
    var codeBlocks = content.querySelectorAll('div.highlighter-rouge, figure.highlight');
    var handledPres = new Set();

    function attachCopyBtn(container, codeEl) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy-btn';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy code snippet');
      btn.addEventListener('click', function () {
        var text = codeEl ? codeEl.innerText : '';
        copyToClipboard(text).then(function () {
          btn.textContent = 'Copied';
          window.setTimeout(function () {
            btn.textContent = 'Copy';
          }, 1500);
          showToast('Code copied');
        });
      });
      container.appendChild(btn);
    }

    codeBlocks.forEach(function (block) {
      var pre = block.querySelector('pre');
      if (pre) handledPres.add(pre);
      attachCopyBtn(block, block.querySelector('code') || pre);
    });

    content.querySelectorAll('pre').forEach(function (pre) {
      if (handledPres.has(pre)) return;
      var wrap = document.createElement('div');
      wrap.className = 'code-block-wrap';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      attachCopyBtn(wrap, pre.querySelector('code') || pre);
    });
  }

  function init() {
    initCopyAndBibtex();
    initMobileDrawer();
    initBlogIndex();
    initPostReader();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
