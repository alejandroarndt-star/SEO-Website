/* Kontor: Aufrufzähler für die Video-Seiten /fuer/<slug>/ (17.12.2026). Keine Cookies, keine personenbezogenen Daten:
   schickt nur Seite + Ereignis (geladen, Video gestartet, halb gesehen, zu Ende) an das Kontor-Apps-Script.
   Eigene Aufrufe nicht zählen: Seite mit ?me öffnen. */
(function () {
  var m = location.pathname.match(/\/fuer\/([a-z0-9-]+)/); if (!m || /[?&]me\b/.test(location.search)) return;
  var el = document.querySelector("[data-api]"); if (!el) return;
  var api = el.getAttribute("data-api"), done = {};
  function ping(e) {
    if (done[e]) return; done[e] = 1;
    var body = JSON.stringify({ a: "view", s: m[1], e: e });
    try { if (navigator.sendBeacon && navigator.sendBeacon(api, new Blob([body], { type: "text/plain" }))) return; } catch (x) {}
    fetch(api, { method: "POST", mode: "no-cors", body: body, keepalive: true });
  }
  ping("load");
  var v = document.querySelector("video"); if (!v) return;
  v.addEventListener("play", function () { ping("play"); });
  v.addEventListener("timeupdate", function () { if (v.duration && v.currentTime > v.duration / 2) ping("half"); });
  v.addEventListener("ended", function () { ping("end"); });
})();
