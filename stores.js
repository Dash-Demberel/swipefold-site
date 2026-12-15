/* Store buttons know where the visitor came from (download tracking, see the project doc "Download tracking links").
   Reads ?s=<tag> from the address, keeps it for this visit in sessionStorage, and rewrites the two store links.
   No cookies, no personal data: only the button links change. */
(function () {
  var PT = "129734689"; // App Store provider token from App Store Connect (Dash adds it). Empty = links work, Apple just can't credit campaigns.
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
  var s = null;
  try { s = (new URLSearchParams(location.search).get("s") || "").toLowerCase(); } catch (e) {}
  if (s && TAGS[s]) { try { sessionStorage.setItem("sf_s", s); } catch (e) {} }
  else { s = null; try { s = sessionStorage.getItem("sf_s"); } catch (e) {} if (!TAGS[s]) s = null; }
  var src = s ? TAGS[s][0] : "website", ct = s ? TAGS[s][1] : "website";
  var play = "https://play.google.com/store/apps/details?id=app.swipefold&referrer=" +
    encodeURIComponent("utm_source=" + src + "&utm_medium=social&utm_campaign=" + CAMPAIGN);
  var apple = "https://apps.apple.com/app/apple-store/id6830370999?" + (PT ? "pt=" + encodeURIComponent(PT) + "&" : "") + "ct=" + encodeURIComponent(ct) + "&mt=8";
  function fix() {
    var a = document.querySelectorAll('a[href^="https://play.google.com/store/apps/details?id=app.swipefold"], a[href^="https://apps.apple.com/app/"]');
    for (var i = 0; i < a.length; i++) a[i].href = a[i].href.indexOf("play.google.com") > -1 ? play : apple;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fix); else fix();
})();
