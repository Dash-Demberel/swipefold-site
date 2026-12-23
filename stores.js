/* Store buttons know where the visitor came from (download tracking, see the project doc "Download tracking links").
   Organic: reads ?s=<tag>. Paid ads: reads ?utm_source=…&utm_medium=…&utm_campaign=…&utm_content=… (paid wins over s).
   The tag is kept for this visit in sessionStorage and the two store links are rewritten.
   No cookies, no personal data: only the button links change. fbclid and other parameters are ignored. */
(function () {
  var PT = "129734689"; // App Store provider token from App Store Connect. Empty = links work, Apple just can't credit campaigns.
  var CAMPAIGN = "launch_dec26";
  var TAGS = { // s : [Google Play utm_source, App Store ct]
    ig: ["instagram", "ig_bio"],
    igs: ["instagram_story", "ig_story"],
    th: ["threads", "threads"],
    thr: ["threads_reply", "threads_reply"],
    fb: ["facebook", "fb_page"],
    dash: ["dash_personal", "dash_ig"],
    mn: ["facebook_mn", "fb_mongolian"]
  };
  var UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  function clean(v) { return String(v || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40); }
  function store(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }

  var q = null; try { q = new URLSearchParams(location.search); } catch (e) {}
  var paid = null, s = null;
  if (q && clean(q.get("utm_source"))) { // a paid ad link: these tags win and replace any earlier tag
    paid = {}; for (var i = 0; i < UTM.length; i++) paid[UTM[i]] = clean(q.get(UTM[i]));
    store("sf_utm", JSON.stringify(paid)); store("sf_s", null);
  } else {
    s = q ? (q.get("s") || "").toLowerCase() : "";
    if (s && TAGS[s]) { store("sf_s", s); store("sf_utm", null); } // a new organic link replaces an earlier one
    else {
      s = null;
      try { paid = JSON.parse(load("sf_utm") || "null"); } catch (e) { paid = null; }
      if (!paid || !paid.utm_source) { paid = null; s = load("sf_s"); if (!TAGS[s]) s = null; }
    }
  }

  var ref, ct;
  if (paid) {
    ref = "utm_source=" + paid.utm_source + "&utm_medium=" + (paid.utm_medium || "paid") + "&utm_campaign=" + (paid.utm_campaign || "paid") +
      (paid.utm_content ? "&utm_content=" + paid.utm_content : "");
    ct = (paid.utm_source + "_" + (paid.utm_content || paid.utm_campaign || "")).replace(/_$/, "").slice(0, 40);
  } else {
    ref = "utm_source=" + (s ? TAGS[s][0] : "website") + "&utm_medium=social&utm_campaign=" + CAMPAIGN;
    ct = s ? TAGS[s][1] : "website";
  }
  var play = "https://play.google.com/store/apps/details?id=app.swipefold&referrer=" + encodeURIComponent(ref);
  var apple = "https://apps.apple.com/app/apple-store/id6830370999?" + (PT ? "pt=" + encodeURIComponent(PT) + "&" : "") + "ct=" + encodeURIComponent(ct) + "&mt=8";
  /* Which phone: the visitor's own store button comes first and big, and phones get a "Get the app" bar at the bottom
     (18–21 Dec: 118 Android ad clicks, almost no store taps; on a phone the buttons were below the first screen). */
  var ua = navigator.userAgent || "", os = /android/i.test(ua) ? "android" : (/iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) ? "ios" : "";
  if (os) document.documentElement.setAttribute("data-os", os);

  /* Ad visitors see the thing the ad showed: utm_content naming a known video swaps the home page headline and shows that video. */
  var TOPICS = {
    calendar: { re: /calendar/, title: "Your 2026 as a <em>12\u2011month</em> calendar.", lede: "Pick a favourite photo for each month. Swipefold lays out the calendar, turns the pages and saves the video for Reels and Stories. All on your phone.", video: "img/ad/calendar.mp4", poster: "img/ad/calendar.jpg", alt: "A Christmas calendar video made in Swipefold, July page with friends in Galway" },
    river: { re: /river/, title: "Your photos as a slow <em>photo river</em>.", lede: "Add your favourite photos and Swipefold turns them into a slow, dreamy video for Reels and Stories. All on your phone.", video: "img/ad/photo-river.mp4", poster: "img/ad/photo-river.jpg", alt: "A photo river video made in Swipefold, travel photos drifting past" }
  };
  function topic() {
    if (!paid || !paid.utm_content) return null;
    var c = paid.utm_content.toLowerCase();
    for (var k in TOPICS) if (TOPICS[k].re.test(c)) return TOPICS[k];
    return null;
  }
  function showTopic() {
    var t = topic(), h = document.getElementById("heroTitle"), box = document.getElementById("heroAd");
    if (!t || !h || !box) return;
    h.innerHTML = t.title;
    var l = document.getElementById("heroLede"); if (l) l.textContent = t.lede;
    var e = document.getElementById("heroEyebrow"); if (e) e.textContent = "Free app for Android and iPhone";
    var v = document.getElementById("heroAdVideo");
    v.poster = t.poster; v.src = t.video; v.setAttribute("aria-label", t.alt);
    box.hidden = false; document.documentElement.classList.add("ad-topic");
    try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e2) {}
  }

  function bar() {
    if (!os || document.querySelector(".getbar")) return;
    var d = document.createElement("div"); d.className = "getbar"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = os === "android"
      ? '<span><b>Swipefold</b> · free</span><a class="store live play" href="' + play + '" tabindex="-1"><small>Get it on</small><b>Google Play</b></a>'
      : '<span><b>Swipefold</b> · free</span><a class="store live apple" href="' + apple + '" tabindex="-1"><small>Download on the</small><b>App Store</b></a>';
    document.body.appendChild(d);
    var first = document.querySelector(".hero .stores, .stores");
    function upd() { var show = true; if (first) { var r = first.getBoundingClientRect(); show = r.bottom < 0 || r.top > innerHeight; } d.classList.toggle("on", show); }
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  }

  function fix() {
    showTopic();
    bar();
    var a = document.querySelectorAll('a[href^="https://play.google.com/store/apps/details?id=app.swipefold"], a[href^="https://apps.apple.com/app/"]');
    for (var i = 0; i < a.length; i++) a[i].href = a[i].href.indexOf("play.google.com") > -1 ? play : apple;
  }
  /* Anonymous counts (23 Dec): a visit and each store-button tap add 1 to a counter on our own server for the day, the
     campaign tag above (ct), the phone type and the page. No cookies, no IDs, nothing about the visitor is sent or kept. */
  var HIT = "https://swipefold-pro.swipefold.workers.dev/hit";
  function hit(e) { try { var d = JSON.stringify({ e: e, c: ct, o: os || "other", p: location.pathname }); if (navigator.sendBeacon) navigator.sendBeacon(HIT, d); else fetch(HIT, { method: "POST", body: d, keepalive: true, mode: "no-cors" }); } catch (x) {} }
  if (location.hostname.replace(/^www\./, "") === "swipefold.app") {
    hit("view");
    document.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest && ev.target.closest('a[href*="play.google.com/store/apps/details?id=app.swipefold"], a[href*="apps.apple.com/app/"]');
      if (a) hit(a.href.indexOf("play.google.com") > -1 ? "tap_play" : "tap_apple");
    }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fix); else fix();
})();
