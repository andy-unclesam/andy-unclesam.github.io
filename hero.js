/* Scroll-Hero auf andreas-hemmeter.de
   Beim Scrollen wandert der große Name hinter dem Porträt in die Überschrift,
   das AH-Logo zeichnet sich, das Porträt sinkt weg. Der Endzustand ist die
   schlichte Hero. Bei „weniger Bewegung“ oder ohne JS bleibt es statisch. */
(function () {
  var root = document.documentElement;
  var hero = document.getElementById('hero');
  if (!hero || !window.requestAnimationFrame) return;
  var buehne = hero.querySelector('.hero-buehne');
  var riese = hero.querySelector('.hero-riesenname');
  var portrait = hero.querySelector('.hero-portrait');
  var nameSpan = hero.querySelector('.hero-name span');
  var name = hero.querySelector('.hero-name');
  var logo = hero.querySelector('.hero-logo');
  var hTeile = logo.querySelectorAll('.h rect');
  var aTeile = logo.querySelectorAll('.a path');
  var rest = [hero.querySelector('.hero-inhalt .kicker'), hero.querySelector('.hero-inhalt .untertitel')];
  var kopf = document.querySelector('.kopf');
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Buchstaben einzeln für das Herausrollen beim Laden
  var text = riese.textContent;
  riese.textContent = '';
  for (var i = 0; i < text.length; i++) {
    var z = document.createElement('span');
    z.className = 'z';
    z.style.setProperty('--i', i);
    z.textContent = text[i] === ' ' ? ' ' : text[i];
    riese.appendChild(z);
  }
  for (i = 0; i < aTeile.length; i++) aTeile[i].setAttribute('pathLength', '1');

  var an = false, geplant = false, m = {};

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function messen() {
    root.style.setProperty('--kopf-h', (kopf ? kopf.offsetHeight : 0) + 'px');
    var b = buehne.getBoundingClientRect();
    var s = nameSpan.getBoundingClientRect();
    var w0 = riese.offsetWidth, h0 = riese.offsetHeight;
    var gross = Math.min(b.width * 0.94 / w0, b.height * 0.42 / h0);
    m = {
      w: b.width, h: b.height,
      s0: gross, x0: (b.width - w0 * gross) / 2, y0: b.height * 0.36 - (h0 * gross) / 2,
      s1: s.width / w0, x1: s.left - b.left, y1: s.top - b.top + (s.height - h0 * (s.width / w0)) / 2,
      lauf: hero.offsetHeight - b.height
    };
  }

  function zeichnen() {
    geplant = false;
    if (!an) return;
    var top = hero.getBoundingClientRect().top - (kopf ? kopf.offsetHeight : 0);
    var p = m.lauf > 0 ? clamp(-top / m.lauf) : 1;

    // Name: groß hinter dem Porträt → exakt auf die Überschrift
    var t = ease(seg(p, 0.08, 0.62));
    var sc = Math.exp(lerp(Math.log(m.s0), Math.log(m.s1), t));
    riese.style.transform = 'translate(' + lerp(m.x0, m.x1, t).toFixed(2) + 'px,' + lerp(m.y0, m.y1, t).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
    riese.style.setProperty('--mix', (t * 100).toFixed(1) + '%');
    var fertig = t >= 0.999;
    riese.style.opacity = fertig ? 0 : 1;
    name.style.opacity = fertig ? 1 : 0;

    // Porträt sinkt und verblasst
    var q = ease(seg(p, 0.12, 0.55));
    portrait.style.transform = 'translateX(-50%) translateY(' + (q * 45).toFixed(2) + '%) scale(' + (1 - q * 0.08).toFixed(4) + ')';
    portrait.style.opacity = (1 - seg(p, 0.25, 0.55)).toFixed(3);

    // Logo zeichnet sich: H-Balken wachsen, dann das A
    logo.style.opacity = seg(p, 0.4, 0.5).toFixed(3);
    var lh = ease(seg(p, 0.42, 0.68));
    hTeile[0].style.transform = hTeile[1].style.transform = 'scaleY(' + lh.toFixed(4) + ')';
    hTeile[2].style.transform = 'scaleX(' + ease(seg(p, 0.55, 0.72)).toFixed(4) + ')';
    hTeile[2].style.transformOrigin = '50% 50%';
    var la = ease(seg(p, 0.55, 0.82));
    aTeile[0].style.strokeDasharray = aTeile[1].style.strokeDasharray = '1 1';
    aTeile[0].style.strokeDashoffset = (1 - la).toFixed(4);
    aTeile[1].style.strokeDashoffset = (1 - ease(seg(p, 0.7, 0.86))).toFixed(4);

    // Kicker und Untertitel blenden ein
    for (var i = 0; i < rest.length; i++) {
      var r = ease(seg(p, 0.7 + i * 0.06, 0.9 + i * 0.06));
      rest[i].style.opacity = r.toFixed(3);
      rest[i].style.transform = 'translateY(' + ((1 - r) * 14).toFixed(1) + 'px)';
    }
  }

  function anstossen() { if (!geplant) { geplant = true; requestAnimationFrame(zeichnen); } }
  function neuMessen() { if (an) { messen(); anstossen(); } }

  function zuruecksetzen() {
    var els = [riese, portrait, name, logo, rest[0], rest[1]];
    for (var i = 0; i < els.length; i++) { els[i].style.transform = ''; els[i].style.opacity = ''; }
    for (i = 0; i < hTeile.length; i++) hTeile[i].style.transform = '';
    for (i = 0; i < aTeile.length; i++) { aTeile[i].style.strokeDasharray = ''; aTeile[i].style.strokeDashoffset = ''; }
  }

  function modus() {
    var soll = !mq.matches;
    if (soll === an) return;
    an = soll;
    if (an) {
      root.classList.add('hero-scroll');
      riese.classList.add('rollt');
      messen();
      zeichnen();
    } else {
      root.classList.remove('hero-scroll');
      zuruecksetzen();
    }
  }

  window.addEventListener('scroll', anstossen, { passive: true });
  window.addEventListener('resize', neuMessen);
  if (mq.addEventListener) mq.addEventListener('change', modus); else if (mq.addListener) mq.addListener(modus);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(neuMessen);
  window.addEventListener('load', neuMessen);
  modus();
})();
