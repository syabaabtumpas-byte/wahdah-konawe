/* ============================================================
   DPD Wahdah Islamiyah Konawe — interactions v3
   ============================================================ */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- current year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- konten yang disimpan lewat panel admin ---------- */
  function renderTicker(text) {
    var words = text.split(",").map(function (word) { return word.trim(); }).filter(Boolean);
    if (!words.length) return;
    document.querySelectorAll("[data-ticker]").forEach(function (track) {
      var frag = document.createDocumentFragment();
      for (var pass = 0; pass < 2; pass++) {
        words.forEach(function (word) {
          var label = document.createElement("span");
          label.textContent = word;
          var star = document.createElement("i");
          star.textContent = "✦";
          frag.appendChild(label);
          frag.appendChild(star);
        });
      }
      track.textContent = "";
      track.appendChild(frag);
    });
  }

  function applyContent(fields) {
    Object.keys(fields).forEach(function (key) {
      var value = fields[key];
      if (typeof value !== "string" || !value) return;
      var targets = document.querySelectorAll('[data-field="' + key + '"]');
      Array.prototype.forEach.call(targets, function (el) {
        var attr = el.getAttribute("data-attr");
        if (attr) { el.setAttribute(attr, value); return; }
        if (el.tagName === "IMG") { el.setAttribute("src", value); return; }
        var hasHref = el.hasAttribute("data-href");
        var prefix = el.getAttribute("data-href") || "";
        if (hasHref) el.setAttribute("href", prefix + value);
        if (el.hasAttribute("data-href-only")) return;
        if (el.getAttribute("data-type") === "html") el.innerHTML = value;
        else el.textContent = value;
      });
    });
    if (fields["ticker.items"]) renderTicker(fields["ticker.items"]);
  }

  if (window.fetch) {
    fetch("content.json", { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (fields) { if (fields && typeof fields === "object") applyContent(fields); })
      .catch(function () { /* situs tetap memakai teks bawaan */ });
  }

  /* ---------- header + progress ---------- */
  var head = document.getElementById("siteHead");
  var bar = document.getElementById("progressBar");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (head) head.classList.toggle("is-scrolled", y > 40);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    }
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

  /* ---------- scroll reveal ---------- */
  var reveals = document.querySelectorAll("[data-reveal]");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- menu overlay ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var menuClose = document.getElementById("menuClose");
  var overlay = document.getElementById("menuOverlay");
  var lastFocus = null;

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (overlay) overlay.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) {
      lastFocus = document.activeElement;
      var first = overlay && overlay.querySelector("a, button");
      if (first) first.focus();
    } else if (lastFocus && lastFocus.focus) {
      lastFocus.focus();
    }
  }

  if (menuBtn && overlay) {
    menuBtn.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"));
    });
  }
  if (menuClose) menuClose.addEventListener("click", function () { setMenu(false); });
  if (overlay) {
    overlay.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) setMenu(false);
  });

  /* ---------- nav highlight ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-desk a"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.length > 1 ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    var navIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.setAttribute(
              "aria-current",
              link.getAttribute("href") === "#" + entry.target.id ? "true" : "false"
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (section) { navIO.observe(section); });
  }

  /* ---------- pilar: rail foto ---------- */
  var rail = document.getElementById("pilarRail");
  var railBar = document.getElementById("railBar");
  var railPrev = document.getElementById("railPrev");
  var railNext = document.getElementById("railNext");

  if (rail) {
    var cardWidth = function () {
      var card = rail.querySelector(".pilar-card");
      return card ? card.getBoundingClientRect().width + 16 : rail.clientWidth * 0.8;
    };

    var step = function (dir) {
      rail.scrollBy({ left: dir * cardWidth() * 1.05, behavior: "smooth" });
    };

    if (railPrev) railPrev.addEventListener("click", function () { step(-1); });
    if (railNext) railNext.addEventListener("click", function () { step(1); });

    var railTick = false;
    function updateRail() {
      var max = rail.scrollWidth - rail.clientWidth;
      var p = max > 0 ? Math.min(Math.max(rail.scrollLeft / max, 0), 1) : 0;
      if (railBar) railBar.style.width = 18 + p * 82 + "%";
      railTick = false;
    }
    rail.addEventListener(
      "scroll",
      function () {
        if (!railTick) {
          railTick = true;
          window.requestAnimationFrame(updateRail);
        }
      },
      { passive: true }
    );
    rail.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    updateRail();
  }

  /* ---------- YouTube: siaran langsung + video terbaru ---------- */
  var ytPlayer = document.getElementById("ytPlayer");
  if (ytPlayer && window.fetch) {
    var ytPlaceholder = document.getElementById("ytPlaceholder");
    var ytLive = document.getElementById("ytLive");
    var ytLiveTitle = document.getElementById("ytLiveTitle");
    var ytLiveNote = document.getElementById("ytLiveNote");
    var ytList = document.getElementById("ytList");
    var ytChannel = document.getElementById("ytChannel");
    var ytCurrent = null;

    var ytFrame = function (src) {
      if (!src || ytCurrent === src) return;
      ytCurrent = src;
      var previous = ytPlayer.querySelector("iframe");
      if (previous && previous.parentNode) previous.parentNode.removeChild(previous);
      if (ytPlaceholder && ytPlaceholder.parentNode) ytPlaceholder.parentNode.removeChild(ytPlaceholder);
      var frame = document.createElement("iframe");
      frame.src = src;
      frame.title = "Video YouTube DPD Wahdah Islamiyah Konawe";
      frame.loading = "lazy";
      frame.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      ytPlayer.appendChild(frame);
    };

    var ytFallback = function () {
      if (ytCurrent || !ytPlaceholder) return;
      ytPlaceholder.textContent = "";
      var mark = document.createElement("span");
      mark.className = "yt-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "▶";
      var label = document.createElement("strong");
      label.textContent = "Tonton di channel YouTube kami";
      var link = document.createElement("a");
      link.className = "yt-link";
      link.href = ytChannel ? ytChannel.href : "https://www.youtube.com/@wahdahkonawe";
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Buka channel ↗";
      ytPlaceholder.appendChild(mark);
      ytPlaceholder.appendChild(label);
      ytPlaceholder.appendChild(link);
    };

    var ytDate = function (iso) {
      var date = iso ? new Date(iso) : null;
      if (!date || isNaN(date.getTime())) return "";
      return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
    };

    var ytRenderList = function (videos) {
      if (!ytList) return;
      ytList.textContent = "";
      videos.slice(0, 4).forEach(function (video) {
        var item = document.createElement("li");
        var link = document.createElement("a");
        link.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(video.id);
        link.target = "_blank";
        link.rel = "noopener";

        var thumb = document.createElement("span");
        thumb.className = "yt-thumb";
        var img = document.createElement("img");
        img.src = video.thumbnail || "https://i.ytimg.com/vi/" + video.id + "/mqdefault.jpg";
        img.alt = "";
        img.loading = "lazy";
        thumb.appendChild(img);

        var body = document.createElement("span");
        body.className = "yt-item";
        var title = document.createElement("h3");
        title.textContent = video.title || "Video YouTube";
        var meta = document.createElement("span");
        meta.textContent = ytDate(video.published);
        body.appendChild(title);
        body.appendChild(meta);

        link.appendChild(thumb);
        link.appendChild(body);
        item.appendChild(link);
        ytList.appendChild(item);
      });
    };

    var ytRender = function (data) {
      var live = data.live || {};
      var videos = data.videos || [];
      var channel = data.channel || {};
      if (channel.url && ytChannel) ytChannel.href = channel.url;

      if (live.active) {
        if (ytLive) ytLive.setAttribute("data-live", "true");
        if (ytLiveTitle) ytLiveTitle.textContent = "Sedang siaran langsung";
        if (ytLiveNote) ytLiveNote.textContent = "Tonton sekarang — kami sedang mengudara di YouTube.";
        if (channel.id) {
          ytFrame(
            "https://www.youtube-nocookie.com/embed/live_stream?channel=" +
              encodeURIComponent(channel.id) + "&rel=0"
          );
        } else if (live.videoId) {
          ytFrame("https://www.youtube-nocookie.com/embed/" + live.videoId + "?rel=0");
        }
      } else {
        if (ytLive) ytLive.setAttribute("data-live", "false");
        if (ytLiveTitle) ytLiveTitle.textContent = "Belum ada siaran langsung";
        if (ytLiveNote) {
          ytLiveNote.textContent = videos.length
            ? "Sementara ini menampilkan video terbaru dari channel kami."
            : "Ikuti channel agar tidak ketinggalan siaran berikutnya.";
        }
        if (videos.length) {
          ytFrame("https://www.youtube-nocookie.com/embed/" + videos[0].id + "?rel=0");
        } else {
          ytFallback();
        }
      }
      ytRenderList(videos);
    };

    var ytTimer = null;
    var ytPending = 0;

    var ytSchedule = function (ms) {
      if (ytTimer) window.clearTimeout(ytTimer);
      ytTimer = window.setTimeout(ytLoad, ms);
    };

    var ytUnavailable = function () {
      if (ytLiveTitle) ytLiveTitle.textContent = "Status siaran belum tersedia";
      if (ytLiveNote) ytLiveNote.textContent = "Buka channel untuk melihat jadwal dan rekaman.";
      ytFallback();
    };

    /* Tanpa server (GitHub Pages): pakai snapshot statis assets/youtube.json. */
    var ytSnapshot = function () {
      fetch("assets/youtube.json", { cache: "no-cache" })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          if (!data || !data.channel) {
            ytUnavailable();
            return;
          }
          ytRender(data);
        })
        .catch(function () { ytUnavailable(); });
    };

    var ytLoad = function () {
      // Batas 8 detik di sisi browser supaya status tidak menggantung.
      var controller = window.AbortController ? new AbortController() : null;
      var abortTimer = controller
        ? window.setTimeout(function () { controller.abort(); }, 8000)
        : null;
      fetch("/api/youtube", {
        cache: "no-store",
        signal: controller ? controller.signal : undefined,
      })
        .then(function (res) { return res.ok ? res.json() : { ok: false, missing: res.status === 404 }; })
        .then(function (data) {
          if (data && data.missing) {
            // Tanpa server (mis. GitHub Pages): tampilkan snapshot video terbaru.
            ytSnapshot();
            return;
          }
          if (!data || data.pending) {
            // Server sedang menyiapkan data di latar belakang: coba lagi cepat.
            ytPending += 1;
            if (ytLiveTitle) ytLiveTitle.textContent = "Memeriksa siaran langsung…";
            if (ytLiveNote) ytLiveNote.textContent = "Menyiapkan video terbaru dari YouTube.";
            ytFallback();
            ytSchedule(ytPending <= 10 ? 2500 : 60000);
            return;
          }
          if (!data.ok || !data.channel) {
            ytUnavailable();
            ytSchedule(60000);
            return;
          }
          ytPending = 0;
          ytRender(data);
          ytSchedule(60000);
        })
        .catch(function () {
          ytUnavailable();
          ytSchedule(ytPending <= 10 && ytPending > 0 ? 5000 : 60000);
        })
        .then(function () {
          if (abortTimer) window.clearTimeout(abortTimer);
        });
    };

    ytLoad();
  }

  /* ---------- hero parallax ---------- */
  var heroImg = document.querySelector(".hero-bg img");
  if (heroImg && !reduceMotion) {
    var pTick = false;
    window.addEventListener(
      "scroll",
      function () {
        if (pTick) return;
        pTick = true;
        window.requestAnimationFrame(function () {
          var y = Math.min(window.scrollY || 0, window.innerHeight);
          heroImg.style.transform = "translateY(" + y * 0.12 + "px) scale(1.08)";
          pTick = false;
        });
      },
      { passive: true }
    );
  }
})();
