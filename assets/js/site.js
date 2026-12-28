/**
 * Site Interactions:
 * - Toast notification helper
 * - One-click email copy & BibTeX drawer / copy
 * - Mobile masthead drawer
 * - Standalone /blog/ EN/中文 switch, tag filter, live search, Posts/Archive view switch
 * - Post reader: paired translation switching, auto-generated right sticky TOC with
 *   scroll-spy, reading progress hairline bar, and code-block Copy buttons
 */
(function () {
  'use strict';

  var BLOG_LANG_KEY = 'blog-lang-preference';
  var toastTimer = null;

  function getBlogLang() {
    return document.documentElement.getAttribute('data-blog-lang') === 'zh' ? 'zh' : 'en';
  }

  function showToast(msg) {
    var el = document.getElementById('site-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.hidden = true;
    }, 2200);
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

  // Apply bilingual text & placeholder translations strictly on blog routes
  function applyBlogChromeLang(lang) {
    document.documentElement.setAttribute('data-blog-lang', lang);

    document.querySelectorAll('[data-set-blog-lang]').forEach(function (btn) {
      var active = btn.getAttribute('data-set-blog-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    document.querySelectorAll('[data-i18n-en][data-i18n-zh]').forEach(function (el) {
      var text = lang === 'zh' ? el.getAttribute('data-i18n-zh') : el.getAttribute('data-i18n-en');
      if (text !== null) el.textContent = text;
    });

    document.querySelectorAll('[data-placeholder-en][data-placeholder-zh]').forEach(function (el) {
      var ph = lang === 'zh' ? el.getAttribute('data-placeholder-zh') : el.getAttribute('data-placeholder-en');
      if (ph !== null) el.setAttribute('placeholder', ph);
    });

    document.querySelectorAll('.code-copy-btn').forEach(function (btn) {
      if (btn.getAttribute('data-copied') !== 'true') {
        btn.textContent = lang === 'zh' ? '复制' : 'Copy';
      }
    });

    try {
      window.dispatchEvent(new CustomEvent('bloglangchange', { detail: { lang: lang } }));
    } catch (e) {}
  }

  // 1. Copy Email & Generic Copy Buttons & BibTeX Toggles
  function initCopyAndBibtex() {
    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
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

    document.querySelectorAll('[data-bib-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-bib-toggle');
        var drawer = targetId ? document.getElementById(targetId) : null;
        if (!drawer) return;
        var nextHidden = !drawer.hidden;
        drawer.hidden = nextHidden;
        btn.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
      });
    });

    document.querySelectorAll('[data-copy-text]').forEach(function (btn) {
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

  // 3. Standalone /blog/ Language Switch, Filtering, Live Search & View Mode
  function initBlogIndex() {
    var postsView = document.getElementById('blog-view-posts');
    var archiveView = document.getElementById('blog-view-archive');
    if (!postsView && !archiveView) return;

    var viewBtns = document.querySelectorAll('[data-blog-view]');
    var tagTabs = document.querySelectorAll('[data-blog-tag]');
    var searchInput = document.getElementById('blog-search-input');
    var noResults = document.getElementById('blog-no-results');
    var otherLangHint = document.getElementById('blog-other-lang-hint');
    var langBtns = document.querySelectorAll('[data-set-blog-lang]');

    var activeView = 'posts';
    var activeTag = 'all';
    var activeLang = getBlogLang();
    var query = '';

    function parseTags(el) {
      return (el.getAttribute('data-tags') || '')
        .split(',')
        .map(function (t) { return t.trim(); })
        .filter(Boolean);
    }

    function updateTagTabsForLang() {
      if (!postsView) return;
      var langItems = Array.prototype.slice.call(postsView.querySelectorAll('[data-post-item]')).filter(function (item) {
        return (item.getAttribute('data-lang') || 'en') === activeLang;
      });

      var activeTagStillHasPosts = activeTag === 'all';
      tagTabs.forEach(function (tab) {
        var tag = tab.getAttribute('data-blog-tag') || 'all';
        var countEl = tab.querySelector('[data-tag-count]');
        if (tag === 'all') {
          if (countEl) countEl.textContent = String(langItems.length);
          tab.hidden = false;
          return;
        }
        var c = 0;
        langItems.forEach(function (item) {
          if (parseTags(item).indexOf(tag) !== -1) c += 1;
        });
        if (countEl) countEl.textContent = String(c);
        tab.hidden = c === 0;
        if (tag === activeTag && c > 0) activeTagStillHasPosts = true;
      });

      if (!activeTagStillHasPosts) {
        activeTag = 'all';
        tagTabs.forEach(function (t) {
          t.classList.toggle('is-active', t.getAttribute('data-blog-tag') === 'all');
        });
      }
    }

    function updateOtherLangHint() {
      if (!otherLangHint || !postsView) return;
      var allItems = Array.prototype.slice.call(postsView.querySelectorAll('[data-post-item]'));
      var currentTranslationIds = {};
      allItems.forEach(function (item) {
        if ((item.getAttribute('data-lang') || 'en') === activeLang) {
          var tid = item.getAttribute('data-translation-id');
          if (tid) currentTranslationIds[tid] = true;
        }
      });

      var otherLang = activeLang === 'zh' ? 'en' : 'zh';
      var untranslatedCount = 0;
      allItems.forEach(function (item) {
        if ((item.getAttribute('data-lang') || 'en') === otherLang) {
          var tid = item.getAttribute('data-translation-id');
          if (!tid || !currentTranslationIds[tid]) {
            untranslatedCount += 1;
          }
        }
      });

      if (untranslatedCount === 0) {
        otherLangHint.hidden = true;
        otherLangHint.innerHTML = '';
        return;
      }

      otherLangHint.hidden = false;
      otherLangHint.innerHTML = '';
      var msg = document.createElement('span');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'blog-lang-hint__btn';

      if (activeLang === 'zh') {
        msg.textContent = '另有 ' + untranslatedCount + ' 篇仅以英文发布的文章。';
        btn.textContent = '切换至 EN 查看 →';
      } else {
        msg.textContent = untranslatedCount === 1
          ? '1 additional post is available in Chinese only.'
          : untranslatedCount + ' additional posts are available in Chinese only.';
        btn.textContent = 'Switch to 中文 →';
      }

      btn.addEventListener('click', function () {
        setBlogLang(otherLang);
      });
      otherLangHint.appendChild(msg);
      otherLangHint.appendChild(btn);
    }

    function applyFilter() {
      var q = query.trim().toLowerCase();
      var visibleInPosts = 0;
      var visibleInArchive = 0;

      if (postsView) {
        postsView.querySelectorAll('[data-post-item]').forEach(function (item) {
          var langMatch = (item.getAttribute('data-lang') || 'en') === activeLang;
          var tags = parseTags(item);
          var title = item.getAttribute('data-title') || '';
          var summary = item.getAttribute('data-summary') || '';
          var tagMatch = activeTag === 'all' || tags.indexOf(activeTag) !== -1;
          var qMatch = !q || title.indexOf(q) !== -1 || summary.indexOf(q) !== -1 || tags.join(' ').toLowerCase().indexOf(q) !== -1;
          var show = langMatch && tagMatch && qMatch;
          item.hidden = !show;
          if (show) visibleInPosts += 1;
        });
      }

      if (archiveView) {
        archiveView.querySelectorAll('[data-archive-group]').forEach(function (group) {
          var groupVisible = 0;
          group.querySelectorAll('[data-post-item]').forEach(function (item) {
            var langMatch = (item.getAttribute('data-lang') || 'en') === activeLang;
            var tags = parseTags(item);
            var title = item.getAttribute('data-title') || '';
            var summary = item.getAttribute('data-summary') || '';
            var tagMatch = activeTag === 'all' || tags.indexOf(activeTag) !== -1;
            var qMatch = !q || title.indexOf(q) !== -1 || summary.indexOf(q) !== -1 || tags.join(' ').toLowerCase().indexOf(q) !== -1;
            var show = langMatch && tagMatch && qMatch;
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

    function setBlogLang(lang) {
      activeLang = lang === 'zh' ? 'zh' : 'en';
      try {
        localStorage.setItem(BLOG_LANG_KEY, activeLang);
      } catch (e) {}
      applyBlogChromeLang(activeLang);
      updateTagTabsForLang();
      updateOtherLangHint();
      applyFilter();
    }

    langBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.getAttribute('data-set-blog-lang');
        if (next && next !== activeLang) {
          setBlogLang(next);
        }
      });
    });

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

    applyBlogChromeLang(activeLang);
    updateTagTabsForLang();
    updateOtherLangHint();
    applyFilter();
  }

  // 4. Post Reader: Language Switching + TOC + Scroll Spy + Reading Progress + Code Copy
  function initPostReader() {
    var content = document.getElementById('post-content');
    if (!content) return;

    var article = document.querySelector('.post-article[data-post-lang]');
    var postLang = article ? (article.getAttribute('data-post-lang') || 'en') : 'en';
    var altUrl = article ? (article.getAttribute('data-alt-url') || '') : '';

    // Persist active language when clicking inline translation link
    document.querySelectorAll('[data-switch-post-lang]').forEach(function (link) {
      link.addEventListener('click', function () {
        var target = link.getAttribute('data-switch-post-lang');
        if (target === 'zh' || target === 'en') {
          try {
            localStorage.setItem(BLOG_LANG_KEY, target);
          } catch (e) {}
        }
      });
    });

    // Wire masthead EN / 中 toggle on post pages
    document.querySelectorAll('[data-set-blog-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-set-blog-lang');
        if (!target) return;
        try {
          localStorage.setItem(BLOG_LANG_KEY, target);
        } catch (e) {}

        if (target !== postLang && altUrl) {
          window.location.href = altUrl;
          return;
        }

        applyBlogChromeLang(target);
        if (target !== postLang && !altUrl) {
          showToast(
            target === 'zh'
              ? '本文暂无中文版本，已切换界面语言'
              : 'No English translation yet — switched UI to English'
          );
        }
      });
    });

    applyBlogChromeLang(getBlogLang());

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
      btn.textContent = getBlogLang() === 'zh' ? '复制' : 'Copy';
      btn.setAttribute('aria-label', 'Copy code snippet');
      btn.addEventListener('click', function () {
        var text = codeEl ? codeEl.innerText : '';
        copyToClipboard(text).then(function () {
          var zh = getBlogLang() === 'zh';
          btn.setAttribute('data-copied', 'true');
          btn.textContent = zh ? '已复制' : 'Copied';
          window.setTimeout(function () {
            btn.removeAttribute('data-copied');
            btn.textContent = getBlogLang() === 'zh' ? '复制' : 'Copy';
          }, 1500);
          showToast(zh ? '代码已复制' : 'Code copied');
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
