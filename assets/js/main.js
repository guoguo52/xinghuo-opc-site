/* 星火聚落 OPC · 共享交互脚本 */

(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 顶部导航：滚动状态（IntersectionObserver） ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var sentinel = document.createElement("div");
    sentinel.className = "scroll-sentinel";
    document.body.prepend(sentinel);
    var headerObserver = new IntersectionObserver(
      function (entries) {
        header.classList.toggle("scrolled", !entries[0].isIntersecting);
      },
      { threshold: 0 }
    );
    headerObserver.observe(sentinel);
  }

  /* ---------- 移动端菜单 ---------- */
  var burger = document.querySelector(".nav-burger");
  var mobileMenu = document.querySelector(".mobile-menu");
  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      var bars = burger.querySelectorAll("span");
      bars[0].style.transform = open ? "translateY(5px) rotate(45deg)" : "";
      bars[1].style.opacity = open ? "0" : "";
      bars[2].style.transform = open ? "translateY(-5px) rotate(-45deg)" : "";
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.querySelectorAll("span").forEach(function (s) {
          s.style.transform = "";
          s.style.opacity = "";
        });
      });
    });
  }

  /* ---------- 首页功能切入窗口 ---------- */
  var homeLink = document.querySelector('.main-nav > a[href="index.html"]');
  if (homeLink) {
    var homeMenu = document.createElement("div");
    homeMenu.className = "nav-home-menu";
    homeMenu.innerHTML =
      '<button class="nav-home-trigger' + (homeLink.classList.contains("active") ? " active" : "") + '" type="button" aria-expanded="false" aria-controls="home-mega-panel" aria-haspopup="true">' +
        '<span>首页</span><span class="nav-chev" aria-hidden="true"></span>' +
      '</button>' +
      '<div class="home-mega" id="home-mega-panel" aria-label="首页功能入口" aria-hidden="true">' +
        '<a class="home-mega-feature" href="index.html#portals">' +
          '<div class="home-mega-feature-media"><img src="assets/img/cases/case-08.webp" alt="液态星火概念人像"></div>' +
          '<div class="home-mega-feature-copy">' +
            '<span class="home-mega-kicker">ONE PLATFORM / EIGHT ENTRIES</span>' +
            '<h2>从灵感到项目合作</h2>' +
            '<p>按你当下要做的事进入，不必先理解整套系统。</p>' +
          '</div>' +
          '<span class="home-mega-feature-link"><span>查看首页功能总览</span><span>↗</span></span>' +
        '</a>' +
        '<div class="home-mega-col">' +
          '<h3>生产与工具</h3>' +
          '<a class="mega-link" href="workbench.html"><strong>AI 短视频工作台</strong><small>剧本、角色、成片、配音、剪辑</small><i>↗</i></a>' +
          '<a class="mega-link" href="tools.html"><strong>AI 生产工具</strong><small>按创作阶段找到七类工具</small><i>↗</i></a>' +
          '<a class="mega-link" href="directory.html"><strong>AI 工具导航</strong><small>常用 AI 工具与第三方模型入口</small><i>↗</i></a>' +
          '<a class="mega-link" href="academy.html"><strong>星火学院</strong><small>从课程、实训到作品交付</small><i>↗</i></a>' +
          '<a class="mega-link" href="distribution.html"><strong>矩阵分销</strong><small>内容切片、账号分发与收益回流</small><i>↗</i></a>' +
        '</div>' +
        '<div class="home-mega-col">' +
          '<h3>社区与机会</h3>' +
          '<a class="mega-link" href="opc.html"><strong>星火 OPC</strong><small>社区、资源与产业孵化</small><i>↗</i></a>' +
          '<a class="mega-link" href="works.html"><strong>作品案例</strong><small>查看平台与创作者代表作品</small><i>↗</i></a>' +
          '<a class="mega-link" href="insights.html"><strong>资讯中心</strong><small>行业观察、方法教程与社区动态</small><i>↗</i></a>' +
          '<a class="mega-link" href="opportunities.html"><strong>项目协作广场</strong><small>找项目、找服务、找创作伙伴</small><i>↗</i></a>' +
        '</div>' +
      '</div>';
    homeLink.replaceWith(homeMenu);

    var homeTrigger = homeMenu.querySelector(".nav-home-trigger");
    var homePanel = homeMenu.querySelector(".home-mega");
    var closeTimer = null;
    var pinned = false;

    function setHomeMenu(open) {
      homeMenu.classList.toggle("is-open", open);
      homeTrigger.setAttribute("aria-expanded", open ? "true" : "false");
      homePanel.setAttribute("aria-hidden", open ? "false" : "true");
    }

    homeTrigger.addEventListener("click", function (event) {
      event.stopPropagation();
      pinned = true;
      setHomeMenu(true);
    });
    homeMenu.addEventListener("pointerenter", function () {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      setHomeMenu(true);
    });
    homeMenu.addEventListener("pointerleave", function () {
      if (pinned) {
        return;
      }
      closeTimer = setTimeout(function () {
        setHomeMenu(false);
      }, 120);
    });
    homeMenu.addEventListener("focusin", function () {
      setHomeMenu(true);
    });
    homeMenu.addEventListener("focusout", function (event) {
      if (!pinned && !homeMenu.contains(event.relatedTarget)) {
        setHomeMenu(false);
      }
    });
    homeMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        pinned = false;
        setHomeMenu(false);
      });
    });
    document.addEventListener("click", function (event) {
      if (!homeMenu.contains(event.target)) {
        pinned = false;
        setHomeMenu(false);
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && homeMenu.classList.contains("is-open")) {
        pinned = false;
        homeTrigger.focus();
        setHomeMenu(false);
      }
    });
  }

  /* ---------- 更多菜单 ---------- */
  var navMore = document.querySelector(".nav-more");
  if (navMore) {
    var moreTrigger = navMore.querySelector(".nav-more-trigger");
    var morePinned = false;
    var moreCloseTimer = null;
    function setMoreMenu(open) {
      navMore.classList.toggle("is-open", open);
      if (moreTrigger) moreTrigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open) morePinned = false;
    }
    if (moreTrigger) {
      moreTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        if (morePinned) {
          morePinned = false;
          setMoreMenu(false);
        } else {
          morePinned = true;
          setMoreMenu(true);
        }
      });
    }
    navMore.addEventListener("pointerenter", function () {
      if (moreCloseTimer) { clearTimeout(moreCloseTimer); moreCloseTimer = null; }
      setMoreMenu(true);
    });
    navMore.addEventListener("pointerleave", function () {
      if (morePinned) return;
      moreCloseTimer = setTimeout(function () { setMoreMenu(false); }, 120);
    });
    navMore.addEventListener("focusin", function () { setMoreMenu(true); });
    navMore.addEventListener("focusout", function (e) {
      if (!navMore.contains(e.relatedTarget)) setMoreMenu(false);
    });
    document.addEventListener("click", function (e) {
      if (!navMore.contains(e.target)) setMoreMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMoreMenu(false);
    });
  }

  /* 移动端补齐资讯与项目协作入口 */
  if (mobileMenu) {
    var mobileAbout = mobileMenu.querySelector('a[href="about.html"]');
    if (mobileAbout) {
      var extraLinks = "";
      if (!mobileMenu.querySelector('a[href="insights.html"]')) {
        extraLinks += '<a href="insights.html">资讯中心</a>';
      }
      if (!mobileMenu.querySelector('a[href="opportunities.html"]')) {
        extraLinks += '<a href="opportunities.html">项目协作广场</a>';
      }
      if (extraLinks) mobileAbout.insertAdjacentHTML("beforebegin", extraLinks);
    }
  }

  /* ---------- 滚动进场 ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- 首屏鼠标跟随光晕 ---------- */
  var hero = document.querySelector(".editorial-hero");
  if (hero && !reduced && window.matchMedia("(pointer: fine)").matches) {
    var raf = null;
    hero.addEventListener("pointermove", function (e) {
      if (raf) {
        return;
      }
      raf = requestAnimationFrame(function () {
        var rect = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", e.clientX - rect.left + "px");
        hero.style.setProperty("--my", e.clientY - rect.top + "px");
        raf = null;
      });
    });
  }

  /* ---------- 数字滚动 ---------- */
  var counters = document.querySelectorAll("[data-count]");
  var numberCounters = Array.prototype.filter.call(counters, function (el) {
    return !el.closest("[data-carousel]");
  });
  if (reduced || !("IntersectionObserver" in window)) {
    numberCounters.forEach(function (el) {
      el.textContent = el.getAttribute("data-count");
    });
  } else {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }
          cio.unobserve(entry.target);
          var target = parseInt(entry.target.getAttribute("data-count"), 10) || 0;
          var suffix = entry.target.getAttribute("data-suffix") || "";
          var start = null;
          var dur = 1400;
          function step(ts) {
            if (!start) {
              start = ts;
            }
            var p = Math.min((ts - start) / dur, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            entry.target.textContent = Math.round(target * eased) + suffix;
            if (p < 1) {
              requestAnimationFrame(step);
            }
          }
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.4 }
    );
    numberCounters.forEach(function (el) {
      cio.observe(el);
    });
  }

  /* ---------- 通用自动轮播 / 滑块 ---------- */
  function initCarousel(root) {
    var slides = root.querySelectorAll(".stage-slide, .module-panel");
    if (!slides.length) {
      return;
    }
    var section = root.closest("section") || root;
    var track = root.querySelector("[data-track]");
    var dots = section.querySelectorAll(".stage-dots [data-dot], .stage-thumbs [data-dot], .module-dots [data-dot]");
    var countEl = section.querySelector(".stage-count, .slider-count");
    var progress = root.querySelector(".stage-progress i");
    var autoSeconds = parseFloat(root.getAttribute("data-auto") || "0");
    var total = slides.length;
    var index = 0;
    var timer = null;
    var paused = false;
    var hoverZone = root.closest(".hero-visual") || root;

    function pad(n) {
      return String(n).padStart(2, "0");
    }

    function restartProgress() {
      if (!progress) {
        return;
      }
      progress.classList.remove("is-running");
      progress.style.setProperty("--stage-duration", autoSeconds + "s");
      void progress.offsetWidth;
      if (!reduced && autoSeconds > 0 && !paused) {
        progress.classList.add("is-running");
      }
    }

    function render() {
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === index);
        slide.setAttribute("aria-hidden", i === index ? "false" : "true");
      });
      if (track) {
        track.style.transform = "translateX(-" + index * 100 + "%)";
      }
      dots.forEach(function (dot) {
        dot.classList.toggle("is-active", parseInt(dot.getAttribute("data-dot"), 10) === index);
      });
      if (countEl) {
        countEl.textContent = pad(index + 1) + " / " + pad(total);
      }
      restartProgress();
    }

    function go(next) {
      index = (next + total) % total;
      render();
      resetTimer();
    }

    function resetTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (!reduced && autoSeconds > 0 && !paused) {
        timer = setInterval(function () {
          go(index + 1);
        }, autoSeconds * 1000);
      }
    }

    section.querySelectorAll("[data-prev]").forEach(function (btn) {
      if (!root.contains(btn) && !section.contains(btn)) {
        return;
      }
      btn.addEventListener("click", function () {
        go(index - 1);
      });
    });
    section.querySelectorAll("[data-next]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        go(index + 1);
      });
    });
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        go(parseInt(dot.getAttribute("data-dot"), 10) || 0);
      });
    });

    hoverZone.addEventListener("mouseenter", function () {
      paused = true;
      resetTimer();
      if (progress) {
        progress.classList.remove("is-running");
      }
    });
    hoverZone.addEventListener("mouseleave", function () {
      paused = false;
      restartProgress();
      resetTimer();
    });
    hoverZone.addEventListener("focusin", function () {
      paused = true;
      resetTimer();
    });
    hoverZone.addEventListener("focusout", function () {
      paused = false;
      resetTimer();
    });

    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(index - 1);
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(index + 1);
      }
    });

    var startX = null;
    root.addEventListener("pointerdown", function (e) {
      startX = e.clientX;
    });
    root.addEventListener("pointerup", function (e) {
      if (startX === null) {
        return;
      }
      var delta = e.clientX - startX;
      startX = null;
      if (Math.abs(delta) > 42) {
        go(index + (delta < 0 ? 1 : -1));
      }
    });
    root.addEventListener("pointercancel", function () {
      startX = null;
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      } else {
        resetTimer();
      }
    });

    root.setAttribute("tabindex", "0");
    render();
    resetTimer();
  }

  document.querySelectorAll("[data-carousel]").forEach(initCarousel);

  /* ---------- 园区信息橱窗 ---------- */
  var winStage = document.getElementById("win-stage");
  if (winStage) {
    var winItems = document.querySelectorAll(".win-item");
    var stageImg = document.getElementById("win-stage-img");
    var stageKicker = document.getElementById("win-stage-kicker");
    var stageTitle = document.getElementById("win-stage-title");
    var stageCap = document.getElementById("win-stage-cap");

    winItems.forEach(function (item) {
      item.addEventListener("click", function () {
        winItems.forEach(function (entry) {
          entry.classList.remove("is-active");
          entry.setAttribute("aria-selected", "false");
        });
        item.classList.add("is-active");
        item.setAttribute("aria-selected", "true");
        stageImg.src = item.getAttribute("data-win-img");
        stageImg.alt = item.getAttribute("data-win-alt") || "";
        stageKicker.textContent = item.getAttribute("data-win-kicker") || "";
        stageTitle.textContent = item.getAttribute("data-win-title") || "";
        stageCap.textContent = item.getAttribute("data-win-cap") || "";
        winStage.setAttribute("href", item.getAttribute("data-win-href") || "insights.html");
      });
    });
  }

  /* ---------- AI 工具导航：站内搜索与分类计数 ---------- */
  var dirSearchInput = document.getElementById("dir-search");
  if (dirSearchInput) {
    var dirGroups = Array.prototype.slice.call(document.querySelectorAll(".dir-group[data-dir-cat]"));
    var dirTotalEl = document.querySelector("[data-dir-total]");
    var dirEmptyEl = document.getElementById("dir-empty");
    var dirCardsByCat = {};

    dirGroups.forEach(function (group) {
      var cat = group.getAttribute("data-dir-cat");
      dirCardsByCat[cat] = Array.prototype.slice.call(group.querySelectorAll(".dir-card"));
      dirCardsByCat[cat].forEach(function (card) {
        card.setAttribute("data-dir-key", (card.textContent || "").toLowerCase());
      });
      var countEl = document.querySelector('[data-dir-count="' + cat + '"]');
      if (countEl) {
        countEl.textContent = String(dirCardsByCat[cat].length).padStart(2, "0");
      }
    });

    function renderDirectory() {
      var q = dirSearchInput.value.trim().toLowerCase();
      var visibleTotal = 0;
      dirGroups.forEach(function (group) {
        var cat = group.getAttribute("data-dir-cat");
        var shown = 0;
        dirCardsByCat[cat].forEach(function (card) {
          var hit = !q || card.getAttribute("data-dir-key").indexOf(q) !== -1;
          card.classList.toggle("is-dir-hit", !hit);
          if (hit) {
            shown += 1;
          }
        });
        var countEl = document.querySelector('[data-dir-count="' + cat + '"]');
        if (countEl) {
          countEl.textContent = String(shown).padStart(2, "0");
        }
        group.classList.toggle("is-hidden", shown === 0);
        visibleTotal += shown;
      });
      if (dirTotalEl) {
        dirTotalEl.textContent = String(visibleTotal).padStart(2, "0") + " TOOLS";
      }
      if (dirEmptyEl) {
        dirEmptyEl.hidden = visibleTotal !== 0;
      }
    }

    dirSearchInput.addEventListener("input", renderDirectory);
    renderDirectory();
  }

  /* ---------- 工具预览界面 ---------- */
  var previewTabs = document.querySelectorAll("[data-preview-tab]");
  if (previewTabs.length) {
    var previewPanels = document.querySelectorAll("[data-preview-panel]");

    previewPanels.forEach(function (panel) {
      var out = panel.querySelector(".pv-out");
      if (out) {
        var status = document.createElement("div");
        status.className = "pv-status";
        status.setAttribute("aria-hidden", "true");
        status.innerHTML = "<i></i><span>GENERATING / 模拟生成中</span>";
        panel.insertBefore(status, out);
      }
    });

    function selectPreview(key) {
      previewTabs.forEach(function (tab) {
        var on = tab.getAttribute("data-preview-tab") === key;
        tab.classList.toggle("on", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
      });
      previewPanels.forEach(function (panel) {
        var on = panel.getAttribute("data-preview-panel") === key;
        panel.classList.toggle("is-active", on);
        panel.hidden = !on;
      });
    }

    previewTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        selectPreview(tab.getAttribute("data-preview-tab"));
      });
    });

    document.querySelectorAll("[data-preview-run]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = btn.closest("[data-preview-panel]");
        if (!panel || panel.classList.contains("is-running")) {
          return;
        }
        panel.classList.remove("is-done");
        if (reduced) {
          panel.classList.add("is-done");
          return;
        }
        panel.classList.add("is-running");
        setTimeout(function () {
          panel.classList.remove("is-running");
          panel.classList.add("is-done");
        }, 1100);
      });
    });

    document.querySelectorAll(".preview-stage .pv-chips").forEach(function (group) {
      group.addEventListener("click", function (event) {
        var chip = event.target.closest(".pv-chip");
        if (!chip) {
          return;
        }
        group.querySelectorAll(".pv-chip").forEach(function (item) {
          item.classList.remove("on");
        });
        chip.classList.add("on");
      });
    });

    selectPreview(previewTabs[0].getAttribute("data-preview-tab"));
  }

  /* ---------- 园区影像图集 ---------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll("[data-park-lightbox]"));
  var galleryDialog = document.getElementById("park-lightbox");
  if (galleryDialog && galleryItems.length) {
    var galleryImage = galleryDialog.querySelector("[data-lightbox-image]");
    var galleryCategory = galleryDialog.querySelector("[data-lightbox-category]");
    var galleryTitle = galleryDialog.querySelector("[data-lightbox-title]");
    var galleryCaption = galleryDialog.querySelector("[data-lightbox-caption]");
    var galleryCount = galleryDialog.querySelector("[data-lightbox-count]");
    var galleryClose = galleryDialog.querySelector("[data-lightbox-close]");
    var galleryPrev = galleryDialog.querySelector("[data-lightbox-prev]");
    var galleryNext = galleryDialog.querySelector("[data-lightbox-next]");
    var galleryIndex = 0;
    var galleryTrigger = null;

    function padNumber(value) {
      return String(value).padStart(2, "0");
    }

    function renderGallery(index) {
      galleryIndex = (index + galleryItems.length) % galleryItems.length;
      var item = galleryItems[galleryIndex];
      galleryImage.src = item.getAttribute("data-src");
      galleryImage.alt = item.getAttribute("data-alt") || "";
      galleryCategory.textContent = item.getAttribute("data-category") || "园区场景";
      galleryTitle.textContent = item.getAttribute("data-title") || "";
      galleryCaption.textContent = item.getAttribute("data-caption") || "";
      galleryCount.textContent =
        padNumber(galleryIndex + 1) + " / " + padNumber(galleryItems.length);
    }

    function openGallery(index, trigger) {
      renderGallery(index);
      galleryTrigger = trigger || null;
      if (typeof galleryDialog.showModal === "function") {
        if (!galleryDialog.open) {
          galleryDialog.showModal();
        }
      } else {
        galleryDialog.setAttribute("open", "");
      }
      galleryClose.focus();
    }

    function closeGallery() {
      if (galleryDialog.open && typeof galleryDialog.close === "function") {
        galleryDialog.close();
      } else {
        galleryDialog.removeAttribute("open");
      }
      if (galleryTrigger) {
        galleryTrigger.focus();
      }
    }

    galleryItems.forEach(function (item, index) {
      item.addEventListener("click", function () {
        openGallery(index, item);
      });
    });
    var galleryOpenButton = document.querySelector("[data-gallery-open]");
    if (galleryOpenButton) {
      galleryOpenButton.addEventListener("click", function () {
        openGallery(0, galleryOpenButton);
      });
    }
    galleryClose.addEventListener("click", closeGallery);
    galleryPrev.addEventListener("click", function () {
      renderGallery(galleryIndex - 1);
    });
    galleryNext.addEventListener("click", function () {
      renderGallery(galleryIndex + 1);
    });
    galleryDialog.addEventListener("click", function (event) {
      if (event.target === galleryDialog) {
        closeGallery();
      }
    });
    galleryDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeGallery();
    });
    galleryDialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderGallery(galleryIndex - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        renderGallery(galleryIndex + 1);
      }
    });
  }

  /* ---------- 作品筛选 ---------- */
  var filterBar = document.querySelector(".filter-bar");
  if (filterBar) {
    var buttons = filterBar.querySelectorAll(".filter-btn");
    var items = document.querySelectorAll(".work-item");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.remove("on");
        });
        btn.classList.add("on");
        var key = btn.getAttribute("data-filter");
        items.forEach(function (item) {
          var match = key === "all" || item.getAttribute("data-cat") === key;
          item.classList.toggle("show", match);
        });
      });
    });
  }

  /* ---------- 资讯 / 项目协作通用筛选 ---------- */
  document.querySelectorAll("[data-filter-bar]").forEach(function (bar) {
    var filterRoot = bar.closest("[data-filter-scope]") || bar.parentElement;
    var filterItems = filterRoot.querySelectorAll("[data-filter-item]");
    var filterButtons = bar.querySelectorAll("[data-filter]");
    var filterCount = filterRoot.querySelector("[data-filter-count]");

    function applyFilter(key) {
      var visible = 0;
      filterRoot.setAttribute("data-active-filter", key);
      filterItems.forEach(function (item) {
        var match = key === "all" || item.getAttribute("data-cat") === key;
        item.classList.toggle("is-filtered-out", !match);
        item.setAttribute("aria-hidden", match ? "false" : "true");
        if (match) {
          visible += 1;
        }
      });
      if (filterCount) {
        filterCount.textContent = String(visible).padStart(2, "0") + " ITEMS";
      }
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        filterButtons.forEach(function (item) {
          item.classList.remove("on");
        });
        button.classList.add("on");
        applyFilter(button.getAttribute("data-filter"));
      });
    });

    var requestedFilter = new URLSearchParams(window.location.search).get("filter");
    if (requestedFilter) {
      var requestedButton = Array.prototype.find.call(filterButtons, function (button) {
        return button.getAttribute("data-filter") === requestedFilter;
      });
      if (requestedButton) {
        filterButtons.forEach(function (button) {
          button.classList.remove("on");
        });
        requestedButton.classList.add("on");
        applyFilter(requestedFilter);
      }
    }
  });

  /* ---------- 联系表单 ---------- */
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = document.getElementById("form-msg");
      if (msg) {
        msg.classList.add("show");
        msg.textContent = "感谢填写。当前站点尚未接入表单后端，请通过园区服务入口与我们联系，完成正式提交。";
      }
      contactForm.reset();
    });
  }

  /* ---------- 页脚年份 ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- 大模型终点站 ---------- */
  var modelRoot = document.getElementById("model-terminal");
  var modelData = window.MODEL_TERMINAL_DATA;
  if (modelRoot && modelData) {
    var state = { cat: "all", q: "" };
    var vendorGrid = document.getElementById("vendor-grid");
    var vendorCount = document.getElementById("vendor-count");
    var vendorEmpty = document.getElementById("vendor-empty");
    var officialGrid = document.getElementById("official-grid");
    var officialCount = document.getElementById("official-count");
    var officialEmpty = document.getElementById("official-empty");
    var thirdGrid = document.getElementById("third-grid");
    var thirdCount = document.getElementById("third-count");
    var thirdEmpty = document.getElementById("third-empty");

    function esc(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    function iconFor(name, domain) {
      var icons = window.MODEL_ICONS || {};
      return icons[name] || (domain ? icons[domain] : "") || "";
    }

    function iconTile(name, domain) {
      var icon = iconFor(name, domain);
      return icon
        ? '<span class="icon-tile"><img class="model-icon" src="' + esc(icon) + '" alt="" loading="lazy" decoding="async"></span>'
        : '<span class="icon-tile fallback">' + esc(name.slice(0, 2)) + '</span>';
    }

    function renderVendors() {
      var q = state.q;
      var list = modelData.vendors.filter(function (v) {
        var hitCat = state.cat === "all" || v.cat === state.cat;
        var hitQ = !q || (v.name + " " + v.tag).toLowerCase().indexOf(q) > -1;
        return hitCat && hitQ;
      });
      vendorGrid.innerHTML = list.map(function (v) {
        var domain = (modelData.vendorSites || {})[v.name] || "";
        var body = iconTile(v.name, domain) +
          '<span class="model-body"><b>' + esc(v.name) + '</b><span class="vc-count">' +
          v.count + ' 个模型 · ' + esc(v.tag) + '</span></span>';
        return domain
          ? '<a class="vendor-card" data-cat="' + v.cat + '" href="https://' + esc(domain) + '" target="_blank" rel="noopener">' + body + '</a>'
          : '<div class="vendor-card" data-cat="' + v.cat + '">' + body + '</div>';
      }).join("");
      vendorCount.textContent = list.length + " / " + modelData.vendors.length;
      vendorEmpty.hidden = list.length > 0;
    }

    function renderApis(list, grid, countEl, emptyEl) {
      var q = state.q;
      var filtered = list.filter(function (a) {
        return !q || (a.name + " " + a.domain).toLowerCase().indexOf(q) > -1;
      });
      grid.innerHTML = filtered.map(function (a) {
        var url = a.url || (a.domain && a.domain.indexOf(".") > -1 ? "https://" + a.domain : null);
        var body = iconTile(a.name, a.domain) + '<span class="model-body"><b>' + esc(a.name) +
          '</b><span>' + esc(a.domain) + '</span></span>';
        return url
          ? '<a class="api-card" href="' + esc(url) + '" target="_blank" rel="noopener">' + body + '</a>'
          : '<div class="api-card">' + body + '</div>';
      }).join("");
      countEl.textContent = filtered.length + " / " + list.length;
      emptyEl.hidden = filtered.length > 0;
    }

    function renderAll() {
      renderVendors();
      renderApis(modelData.official, officialGrid, officialCount, officialEmpty);
      renderApis(modelData.third, thirdGrid, thirdCount, thirdEmpty);
    }

    var totalModels = modelData.vendors.reduce(function (sum, v) { return sum + v.count; }, 0);
    document.getElementById("stat-vendors").textContent = modelData.vendors.length;
    document.getElementById("stat-models").textContent = totalModels;
    document.getElementById("stat-official").textContent = modelData.official.length;
    document.getElementById("stat-third").textContent = modelData.third.length;

    var searchInput = document.getElementById("model-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.q = this.value.trim().toLowerCase();
        renderAll();
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll(".mt-filters button"), function (btn) {
      btn.addEventListener("click", function () {
        Array.prototype.forEach.call(document.querySelectorAll(".mt-filters button"), function (b) {
          b.classList.remove("on");
        });
        this.classList.add("on");
        state.cat = this.getAttribute("data-cat");
        renderVendors();
      });
    });

    renderAll();
  }

  /* ---------- 封面资讯滚屏 ---------- */
  var newsCover = document.querySelector("[data-news-cover]");
  if (newsCover) {
    var coverSection = newsCover.closest(".news-cover");
    var coverSlides = Array.prototype.slice.call(newsCover.querySelectorAll(".nc-slide"));
    var coverItems = Array.prototype.slice.call(newsCover.querySelectorAll(".nc-item"));
    var coverDots = Array.prototype.slice.call(coverSection.querySelectorAll(".nc-dots button"));
    var coverCount = coverSection.querySelector("[data-nc-count]");
    var coverIndex = 0;
    var coverTimer = null;
    var COVER_DELAY = 5000;

    function setCover(i) {
      var len = coverSlides.length;
      coverIndex = (i + len) % len;
      coverSlides.forEach(function (s, n) { s.classList.toggle("is-active", n === coverIndex); });
      coverItems.forEach(function (s, n) { s.classList.toggle("is-active", n === coverIndex); });
      coverDots.forEach(function (s, n) { s.classList.toggle("is-active", n === coverIndex); });
      if (coverCount) {
        coverCount.textContent = String(coverIndex + 1).padStart(2, "0") + " / " + String(len).padStart(2, "0");
      }
      coverSection.classList.remove("is-running");
      void newsCover.offsetWidth;
      coverSection.classList.add("is-running");
    }

    function startCoverTimer() {
      if (reduced) return;
      clearInterval(coverTimer);
      coverTimer = setInterval(function () {
        setCover(coverIndex + 1);
      }, COVER_DELAY);
    }

    coverItems.concat(coverDots).forEach(function (btn) {
      btn.addEventListener("click", function () {
        setCover(parseInt(btn.getAttribute("data-nc-to"), 10) || 0);
        startCoverTimer();
      });
    });

    var touchStartX = null;
    newsCover.addEventListener("touchstart", function (e) {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    newsCover.addEventListener("touchend", function (e) {
      if (touchStartX === null) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        setCover(coverIndex + (dx < 0 ? 1 : -1));
        startCoverTimer();
      }
      touchStartX = null;
    }, { passive: true });
    coverSection.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { setCover(coverIndex - 1); startCoverTimer(); }
      if (e.key === "ArrowRight") { setCover(coverIndex + 1); startCoverTimer(); }
    });

    setCover(0);
    startCoverTimer();
  }

  /* ---------- 全站服务台浮窗 ---------- */
  if (!document.querySelector(".service-dock")) {
    var dock = document.createElement("div");
    dock.className = "service-dock";
    dock.innerHTML =
      '<div class="service-dock-links">' +
      '<a href="services.html">政务服务</a>' +
      '<a href="orders.html">OPC 订单</a>' +
      '<a href="enterprises.html">企业与合作</a>' +
      '<a href="admin.html">运营后台</a>' +
      '<a href="mobile.html">微信移动版</a>' +
      '<a href="design.html">OpenDesign 设计台</a>' +
      "</div>" +
      '<button type="button" class="service-dock-toggle" aria-expanded="false">服务台 +</button>';
    document.body.appendChild(dock);
    var dockToggle = dock.querySelector(".service-dock-toggle");
    dockToggle.addEventListener("click", function () {
      var open = dock.classList.toggle("open");
      dockToggle.setAttribute("aria-expanded", open ? "true" : "false");
      dockToggle.textContent = open ? "收起 ×" : "服务台 +";
    });
  }

  /* ---------- 阅读进度与回到顶部 ---------- */
  var scrollProgress = document.createElement("div");
  scrollProgress.className = "scroll-progress";
  document.body.appendChild(scrollProgress);
  var backTop = document.createElement("button");
  backTop.type = "button";
  backTop.className = "back-top";
  backTop.setAttribute("aria-label", "回到顶部");
  backTop.textContent = "↑";
  document.body.appendChild(backTop);
  backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  var scrollTicking = false;
  function updateScrollUI() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    scrollProgress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    backTop.classList.toggle("show", window.scrollY > 600);
    scrollTicking = false;
  }
  window.addEventListener("scroll", function () {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  /* ---------- 合作方光标微互动 ---------- */
  var partnerGrid = document.querySelector(".partner-grid");
  if (partnerGrid && window.matchMedia("(hover: hover)").matches && !reduced) {
    var lastChip = 0;
    partnerGrid.addEventListener("mousemove", function (e) {
      var cell = e.target.closest(".partner-cell");
      if (!cell) return;
      var now = Date.now();
      if (now - lastChip < 90) return;
      lastChip = now;
      var label = cell.querySelector("b");
      var chip = document.createElement("span");
      chip.className = "partner-cursor-chip";
      chip.textContent = label ? label.textContent.trim().slice(0, 1) : "·";
      chip.style.left = e.clientX + "px";
      chip.style.top = e.clientY + "px";
      chip.style.setProperty("--r", (Math.random() * 16 - 8).toFixed(1) + "deg");
      document.body.appendChild(chip);
      setTimeout(function () { chip.classList.add("fade"); }, 30);
      setTimeout(function () { chip.remove(); }, 900);
    });
  }

  /* ---------- 工作台 · OEM 引擎探测 ----------
     用 no-cors 探测本地引擎 /health：能收到响应（即使 opaque）即视为在线。
     127.0.0.1 属于浏览器豁免混合内容的回环地址，https 页面下也可探测。 */
  var oemShell = document.querySelector("[data-oem-shell]");
  if (oemShell) {
    var oemUrl = oemShell.getAttribute("data-oem-url") || "http://127.0.0.1:8080";
    var oemFrame = oemShell.querySelector("[data-oem-frame]");
    var oemFallback = oemShell.querySelector("[data-oem-fallback]");
    var oemLoading = oemShell.querySelector("[data-oem-loading]");
    oemShell.querySelectorAll("[data-oem-open], .oem-actions a[href]").forEach(function (a) {
      if (/^https?:/.test(a.getAttribute("href"))) a.setAttribute("href", oemUrl);
    });

    function probeEngine(url) {
      return new Promise(function (resolve) {
        var timer = setTimeout(function () { resolve(false); }, 3000);
        try {
          fetch(url.replace(/\/$/, "") + "/health", { mode: "no-cors", cache: "no-store" })
            .then(function () { clearTimeout(timer); resolve(true); })
            .catch(function () { clearTimeout(timer); resolve(false); });
        } catch (e) {
          clearTimeout(timer);
          resolve(false);
        }
      });
    }

    function connectOem() {
      probeEngine(oemUrl).then(function (online) {
        if (!oemShell || !document.body.contains(oemShell)) return;
        oemLoading.hidden = true;
        if (online) {
          oemFrame.addEventListener("load", function () { oemLoading.hidden = true; }, { once: true });
          oemFrame.src = oemUrl + "/";
        } else {
          oemFallback.hidden = false;
        }
      });
    }

    /* 只有滚动到工作台附近才探测本地引擎，避免一进页就发失败请求。 */
    if (!("IntersectionObserver" in window)) {
      connectOem();
    } else {
      var oemObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          oemObserver.disconnect();
          connectOem();
        }
      }, { rootMargin: "240px 0px" });
      oemObserver.observe(oemShell);
    }
  }
})();
