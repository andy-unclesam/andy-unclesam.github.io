/* Besucherzähler andreas-hemmeter.de
   Zählt nur Seitenaufrufe: Unterseite, Herkunfts-Domain, Gerätetyp.
   Keine Cookies, keine Kennung, keine IP-Speicherung, kein Wiedererkennen.
   Eigene Aufrufe auf einem Gerät abschalten:  https://andreas-hemmeter.de/?zaehler=aus
   wieder einschalten:                        https://andreas-hemmeter.de/?zaehler=an      */
(function () {
  'use strict';
  var ZIEL = 'https://fvveqsyqdtdajkldfdtd.supabase.co/rest/v1/webseite_aufrufe';
  var SCHLUESSEL = 'sb_publishable_PywcwPeTEdk0-mzDZQTIFg_0dFfxWPw'; // öffentlich, darf nur eintragen

  try {
    var l = window.location, n = window.navigator;

    // Eigene Aufrufe ausschließen (Schalter nur auf diesem Gerät, wird nicht übertragen)
    var schalter = new URLSearchParams(l.search).get('zaehler');
    if (schalter === 'aus') { localStorage.setItem('zaehler_aus', '1'); alertFrei('Zähler auf diesem Gerät AUS'); }
    if (schalter === 'an')  { localStorage.removeItem('zaehler_aus');   alertFrei('Zähler auf diesem Gerät AN'); }
    if (localStorage.getItem('zaehler_aus') === '1') return;

    if (l.hostname !== 'andreas-hemmeter.de') return;            // keine lokalen Vorschauen
    if (n.webdriver) return;                                      // automatisierte Browser
    if (/bot|crawl|spider|slurp|preview|headless/i.test(n.userAgent)) return;

    var pfad = l.pathname.replace(/index\.html?$/i, '') || '/';
    try { pfad = decodeURIComponent(pfad); } catch (e) {}
    pfad = pfad.slice(0, 200);

    var herkunft = null;
    if (document.referrer) {
      try {
        var h = new URL(document.referrer).hostname.replace(/^www\./, '');
        // gleiche Dienste zusammenfassen (App, mobile Seite, Länder-Domains)
        if (/linkedin|(^|\.)lnkd\.in$/.test(h)) h = 'linkedin.com';
        else if (/(^|\.)google\.[a-z.]+$|^com\.google\./.test(h)) h = 'google';
        else if (/instagram/.test(h)) h = 'instagram.com';
        else if (/(^|\.)facebook\.com$|^com\.facebook\./.test(h)) h = 'facebook.com';
        if (h && h !== l.hostname && h !== 'andy-unclesam.github.io') herkunft = h.slice(0, 100);
      } catch (e) {}
    }

    var ua = n.userAgent, geraet = 'desktop';
    if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobi/i.test(ua))) geraet = 'tablet';
    else if (/Mobi|iPhone|iPod|Android/i.test(ua)) geraet = 'mobil';

    fetch(ZIEL, {
      method: 'POST',
      keepalive: true,
      headers: { 'apikey': SCHLUESSEL, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
      body: JSON.stringify({ pfad: pfad, herkunft: herkunft, geraet: geraet })
    }).catch(function () {});
  } catch (e) { /* Zähler darf die Seite nie stören */ }

  // kleiner Hinweis ohne Dialogfenster
  function alertFrei(text) {
    document.addEventListener('DOMContentLoaded', function () {
      var d = document.createElement('div');
      d.textContent = text;
      d.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#1f4e79;color:#fff;padding:10px 18px;border-radius:8px;font:15px system-ui,sans-serif;z-index:9999';
      document.body.appendChild(d);
      setTimeout(function () { d.remove(); }, 4000);
    });
  }
})();
