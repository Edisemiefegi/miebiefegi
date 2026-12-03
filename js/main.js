/* Miebi Efegi — site behaviour. Content lives in content.js. */
(function () {
  "use strict";

  var SITE = window.SITE || {};
  var PROJECTS = window.PROJECTS || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null) return;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "html") n.innerHTML = v;
      else n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  /* =======================================================
     VIDEO EMBEDS — any link plays inside the site
     ======================================================= */
  var TIKTOK_PARAMS = "music_info=0&description=0&rel=0&controls=1&progress_bar=1&play_button=1&volume_control=1&fullscreen_button=1&timestamp=1&closed_caption=1&native_context_menu=0";
  var embedCache = {};

  function resolveEmbed(url) {
    if (!url) return Promise.resolve(null);
    if (embedCache[url]) return embedCache[url];
    var m, p;

    if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url)) {
      p = Promise.resolve({ kind: "video", src: url });
    } else if (/tiktok\.com/i.test(url)) {
      m = url.match(/\/(?:video|embed\/v2|player\/v1)\/(\d{8,})/);
      if (m) p = Promise.resolve(tiktok(m[1]));
      else {
        // Short links (vt.tiktok.com / vm.tiktok.com): ask TikTok's oEmbed for the video id
        var key = "tt:" + url;
        var cached = null;
        try { cached = sessionStorage.getItem(key); } catch (e) {}
        p = cached ? Promise.resolve(tiktok(cached)) :
          fetch("https://www.tiktok.com/oembed?url=" + encodeURIComponent(url))
            .then(function (r) { return r.json(); })
            .then(function (d) {
              var id = d.embed_product_id || ((d.html || "").match(/player\/v1\/(\d+)/) || [])[1] || ((d.html || "").match(/data-video-id="(\d+)"/) || [])[1];
              if (!id) throw new Error("no id");
              try { sessionStorage.setItem(key, id); } catch (e) {}
              return tiktok(id);
            })
            .catch(function () { return null; });
      }
    } else if ((m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/))) {
      p = Promise.resolve({ kind: "iframe", provider: "youtube", src: "https://www.youtube-nocookie.com/embed/" + m[1] + "?rel=0&modestbranding=1&playsinline=1&enablejsapi=1", shape: /shorts\//.test(url) ? "vertical" : "wide" });
    } else if ((m = url.match(/instagram\.com\/(?:[\w.]+\/)?(?:reel|reels|p|tv)\/([\w-]+)/))) {
      p = Promise.resolve({ kind: "iframe", provider: "instagram", src: "https://www.instagram.com/p/" + m[1] + "/embed/" });
    } else if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) {
      p = Promise.resolve({ kind: "iframe", provider: "vimeo", src: "https://player.vimeo.com/video/" + m[1] + "?dnt=1", shape: "wide" });
    } else {
      p = Promise.resolve(null);
    }
    embedCache[url] = p;
    return p;

    function tiktok(id) { return { kind: "iframe", provider: "tiktok", src: "https://www.tiktok.com/player/v1/" + id + "?" + TIKTOK_PARAMS }; }
  }

  function placeholder() {
    return el("div", { class: "ph" }, [
      el("span", { class: "ph-icon", "aria-hidden": "true" }),
      el("span", { text: "Video coming soon" }),
      el("small", { text: "Add the link in js/content.js" })
    ]);
  }

  function shapeOf(p, embed) {
    return p.shape || (embed && embed.shape) || "vertical";
  }

  function applyShape(box, shape) {
    box.classList.toggle("is-wide", shape === "wide");
    box.classList.toggle("is-square", shape === "square");
  }

  // Mount a project's video into a .phone box
  function mountPlayer(box, p, opts) {
    opts = opts || {};
    box.innerHTML = "";
    applyShape(box, p.shape || "vertical");
    if (!p.video) { box.appendChild(placeholder()); return; }

    box.appendChild(el("div", { class: "loading", text: "Loading video…" }));
    resolveEmbed(p.video).then(function (embed) {
      box.innerHTML = "";
      applyShape(box, shapeOf(p, embed));
      if (!embed) {
        box.appendChild(el("div", { class: "ph" }, [
          el("span", { text: "Preview unavailable" }),
          el("a", { href: p.video, target: "_blank", rel: "noopener", text: "Watch the original ↗" })
        ]));
        return;
      }
      if (embed.kind === "video") {
        var v = el("video", { src: embed.src, controls: "", playsinline: "", preload: "metadata", poster: p.poster || null });
        v.addEventListener("play", function () { pauseAll(v); });
        box.appendChild(v);
      } else {
        box.appendChild(el("iframe", {
          src: embed.src,
          title: p.title + " — video",
          loading: opts.eager ? "eager" : "lazy",
          allow: "autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write; web-share",
          allowfullscreen: "",
          referrerpolicy: "strict-origin-when-cross-origin",
          "data-provider": embed.provider
        }));
      }
    });
  }

  // Only one video plays at a time
  function pauseAll(except) {
    $$("video").forEach(function (v) { if (v !== except && !v.paused) v.pause(); });
    $$("iframe[data-provider]").forEach(function (f) {
      if (f === except || !f.contentWindow) return;
      var prov = f.getAttribute("data-provider");
      try {
        if (prov === "tiktok") f.contentWindow.postMessage({ type: "pause", value: null, "x-tiktok-player": true }, "*");
        else if (prov === "youtube") f.contentWindow.postMessage(JSON.stringify({ event: "command", func: "pauseVideo", args: [] }), "*");
        else if (prov === "vimeo") f.contentWindow.postMessage(JSON.stringify({ method: "pause" }), "*");
      } catch (e) {}
    });
  }
  window.addEventListener("message", function (e) {
    if (!/tiktok\.com$/.test(new URL(e.origin || "http://x").hostname)) return;
    var d = e.data;
    if (typeof d === "string") { try { d = JSON.parse(d); } catch (err) { return; } }
    if (d && d["x-tiktok-player"] && d.type === "onStateChange" && d.value === 1) {
      var src = $$("iframe[data-provider=tiktok]").filter(function (f) { return f.contentWindow === e.source; })[0];
      pauseAll(src);
    }
  });

  /* =======================================================
     RENDER
     ======================================================= */
  function tags(p) {
    return el("div", { class: "tags" }, [
      el("span", { class: "tag", text: p.category }),
      el("span", { class: "tag tag-accent", text: p.platform || "Platform TBC" })
    ]);
  }

  function renderHero() {
    var i = PROJECTS.findIndex(function (p) { return p.featured && p.video; });
    var box = $("#hero-player");
    if (i < 0) { box.appendChild(placeholder()); return; }
    mountPlayer(box, PROJECTS[i], { eager: true });
  }

  function renderWork() {
    var brand = $("#work-brand"), creative = $("#work-creative");
    var n = 0;
    PROJECTS.forEach(function (p, i) {
      n++;
      var box = el("div", { class: "phone" });
      var more = el("button", { class: "more", type: "button", "data-open": i, text: "Details" });
      var node;
      if (p.type === "brand") {
        node = el("article", { class: "feature reveal", "data-type": p.type, id: "project-" + p.id }, [
          box,
          el("div", { class: "feature-info" }, [
            el("span", { class: "feature-num", text: pad(n) }),
            el("h3", { class: "feature-title", text: p.title }),
            tags(p),
            el("p", { class: "feature-desc", text: p.summary }),
            more
          ])
        ]);
        brand.appendChild(node);
      } else {
        node = el("article", { class: "card reveal", "data-type": p.type, id: "project-" + p.id }, [
          box,
          el("div", { class: "card-info" }, [
            el("div", null, [
              el("h3", { class: "card-title", text: p.title }),
              el("p", { class: "card-sub", text: p.category + " · " + (p.platform || "Platform TBC") })
            ]),
            more
          ])
        ]);
        creative.appendChild(node);
      }
      mountPlayer(box, p);
    });

    $("#work").addEventListener("click", function (e) {
      var b = e.target.closest("[data-open]");
      if (b) openProject(Number(b.getAttribute("data-open")), b);
    });
  }

  function initFilters() {
    var buttons = $$(".filter");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        buttons.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        pauseAll();
        $("#work-brand").classList.toggle("is-hidden", f === "creative");
        $("#work-creative").classList.toggle("is-hidden", f === "brand");
        $("#work-creative").classList.toggle("is-solo", f === "creative");
      });
    });
  }

  function renderServices() {
    var list = $("#services-list");
    (window.SERVICES || []).forEach(function (s, i) {
      var id = "svc-" + i;
      var chips = el("ul", { class: "chips" });
      s.items.forEach(function (t) { chips.appendChild(el("li", { text: t })); });
      var btn = el("button", { class: "service-btn", type: "button", "aria-expanded": "false", "aria-controls": id }, [
        el("span", { class: "service-num", text: pad(i + 1) }),
        el("span", null, [el("span", { class: "service-name", text: s.name }), el("span", { class: "service-line", text: s.line })]),
        el("span", { class: "service-plus", "aria-hidden": "true" })
      ]);
      btn.addEventListener("click", function () {
        btn.setAttribute("aria-expanded", btn.getAttribute("aria-expanded") === "true" ? "false" : "true");
      });
      list.appendChild(el("li", { class: "service reveal" }, [btn, el("div", { class: "service-panel", id: id, role: "region" }, [el("div", null, [chips])])]));
    });
  }

  function renderStrategy() {
    var pillars = $("#pillars");
    (window.PILLARS || []).forEach(function (p, i) {
      pillars.appendChild(el("li", { class: "pillar reveal" }, [
        el("span", { class: "pillar-num", text: pad(i + 1) }),
        el("h3", { class: "pillar-name", text: p.name }),
        el("p", { class: "pillar-desc", text: p.desc })
      ]));
    });
    var flow = $("#flow");
    (window.PHILOSOPHY || []).forEach(function (w, i) {
      if (i) flow.appendChild(el("li", { class: "arrow", "aria-hidden": "true", text: "→" }));
      flow.appendChild(el("li", { text: w }));
    });
  }

  function renderContact() {
    var handle = function (u) { return u ? "@" + u.replace(/\/$/, "").split("/").pop().replace(/^@/, "") : ""; };
    var rows = [
      ["Email", SITE.email && "mailto:" + SITE.email, SITE.email, false],
      ["TikTok", SITE.tiktok, handle(SITE.tiktok), true]
    ];
    var ul = $("#contact-links");
    rows.forEach(function (r) {
      ul.appendChild(el("li", null, [
        r[1] ? el("a", { href: r[1], target: r[3] ? "_blank" : null, rel: r[3] ? "noopener" : null }, [r[0] + " — " + r[2]])
             : el("span", { class: "ph-link" }, [r[0], el("small", { text: "to be added" })])
      ]));
    });

    var social = $("#footer-social");
    [["TikTok", SITE.tiktok], ["Email", SITE.email && "mailto:" + SITE.email]].forEach(function (s) {
      if (s[1]) social.appendChild(el("li", null, [el("a", { href: s[1], target: s[0] !== "Email" ? "_blank" : null, rel: "noopener", text: s[0] })]));
    });

    var frame = $('[data-portrait="about"]');
    if (frame && SITE.aboutPortrait) {
      frame.innerHTML = "";
      frame.appendChild(el("img", { src: SITE.aboutPortrait, alt: "Portrait of Miebi Efegi", loading: "lazy" }));
    }
    $("#year").textContent = new Date().getFullYear();
  }

  /* =======================================================
     PROJECT MODAL
     ======================================================= */
  var modal = $("#project-modal");
  var current = 0, lastTrigger = null;

  function fillModal(i) {
    var p = PROJECTS[i];
    current = i;
    mountPlayer($("#modal-player"), p, { eager: true });
    $("#modal-kicker").textContent = pad(i + 1) + " — " + (p.type === "brand" ? "Brand collaboration" : "Creative project");
    $("#modal-title").textContent = p.title;
    var t = $("#modal-tags"); t.innerHTML = ""; t.appendChild(tags(p));
    $("#modal-desc").textContent = p.summary;
    var d = $("#modal-deliverables"); d.innerHTML = "";
    (p.deliverables || []).forEach(function (x) { d.appendChild(el("li", { text: x })); });
    var src = $("#modal-source"); src.innerHTML = "";
    if (p.video && /^https?:/.test(p.video)) src.appendChild(el("a", { href: p.video, target: "_blank", rel: "noopener", text: "View on " + (p.platform || "original platform") + " ↗" }));
    else src.textContent = "Original link to be added";
  }

  function openProject(i, trigger) {
    lastTrigger = trigger || null;
    pauseAll();
    fillModal(i);
    modal.showModal();
    document.body.classList.add("modal-open");
  }

  function initModal() {
    $(".modal-close", modal).addEventListener("click", function () { modal.close(); });
    modal.addEventListener("close", function () {
      $("#modal-player").innerHTML = "";               // stops playback
      document.body.classList.remove("modal-open");
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    });
    modal.addEventListener("click", function (e) {
      if (e.target === modal) modal.close();
      var s = e.target.closest(".modal-step");
      if (s) fillModal((current + Number(s.getAttribute("data-step")) + PROJECTS.length) % PROJECTS.length);
    });
    var m = location.hash.match(/^#project-(.+)$/);
    if (m) {
      var idx = PROJECTS.findIndex(function (p) { return p.id === m[1]; });
      if (idx > -1) setTimeout(function () { openProject(idx); }, 300);
    }
  }

  /* =======================================================
     FORM
     ======================================================= */
  function initForm() {
    var form = $("#contact-form"), status = $("#form-status");
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var rules = {
      name: function (v) { return v.length >= 2 ? "" : "Please enter your name."; },
      email: function (v) { return !v ? "Please enter your email." : emailRe.test(v) ? "" : "Please enter a valid email."; },
      subject: function (v) { return v.length >= 3 ? "" : "Please add a subject."; },
      message: function (v) { return v.length >= 20 ? "" : "Tell me a bit more (20+ characters)."; }
    };
    function check(f) {
      var input = form.elements[f], msg = rules[f](input.value.trim());
      input.closest(".field").classList.toggle("has-error", !!msg);
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      $("#e-" + f).textContent = msg;
      return !msg;
    }
    Object.keys(rules).forEach(function (f) {
      form.elements[f].addEventListener("blur", function () { if (this.value) check(f); });
      form.elements[f].addEventListener("input", function () { if (this.closest(".field").classList.contains("has-error")) check(f); });
    });
    function say(type, text) { status.className = "form-status is-" + type; status.textContent = text; }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      Object.keys(rules).forEach(function (f) { if (!check(f) && !bad) bad = form.elements[f]; });
      if (bad) { say("error", "Please check the highlighted fields."); bad.focus(); return; }
      if (form.elements._gotcha.value) return;

      var data = {};
      ["name", "email", "subject", "message"].forEach(function (f) { data[f] = form.elements[f].value.trim(); });
      var first = data.name.split(" ")[0];
      var btn = $("button[type=submit]", form);

      if (SITE.formEndpoint) {
        btn.disabled = true; say("info", "Sending…");
        fetch(SITE.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw 0; form.reset(); say("success", "Thanks, " + first + "! Your message is on its way. I'll be in touch soon."); })
          .catch(function () { say("error", "Something went wrong. Please try again" + (SITE.email ? " or email " + SITE.email : "") + "."); })
          .finally(function () { btn.disabled = false; });
      } else if (SITE.email) {
        location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent(data.subject) + "&body=" + encodeURIComponent(data.message + "\n\n— " + data.name + " (" + data.email + ")");
        say("success", "Your email app should open with your message ready to send.");
      } else {
        say("info", "Thanks, " + first + "! (Setup note: the form isn't connected yet — add a form endpoint or email in js/content.js.)");
      }
    });
  }

  /* =======================================================
     NAV + REVEAL
     ======================================================= */
  function initNav() {
    var toggle = $(".nav-toggle"), nav = $("#site-nav");
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    }
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); } });
    window.addEventListener("resize", function () { if (innerWidth > 900) setOpen(false); });

    var links = $$('.site-nav a[href^="#"]');
    if (!("IntersectionObserver" in window)) return;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["work", "services", "approach", "about", "contact"].forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  function initReveal() {
    var t = $$(".reveal, .flow");
    if (reduceMotion || !("IntersectionObserver" in window)) { t.forEach(function (x) { x.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    t.forEach(function (x) { io.observe(x); });
  }

  renderHero();
  renderWork();
  renderServices();
  renderStrategy();
  renderContact();
  initFilters();
  initModal();
  initForm();
  initNav();
  initReveal();
})();
