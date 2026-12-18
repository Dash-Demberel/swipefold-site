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
  function fix() {
    var a = document.querySelectorAll('a[href^="https://play.google.com/store/apps/details?id=app.swipefold"], a[href^="https://apps.apple.com/app/"]');
    for (var i = 0; i < a.length; i++) a[i].href = a[i].href.indexOf("play.google.com") > -1 ? play : apple;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fix); else fix();
})();
