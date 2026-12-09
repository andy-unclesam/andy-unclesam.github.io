/* Intro-Hero auf andreas-hemmeter.de
   Läuft einmal automatisch beim Laden (ca. 3 s): Der Name rollt groß hinter
   dem Porträt heraus, fliegt dann auf die Überschrift, das AH-Logo zeichnet
   sich, das Porträt sinkt weg, Kicker und Text blenden ein. Der Endzustand
   ist die schlichte Hero. Bei „weniger Bewegung“ oder ohne JS bleibt es statisch. */
(function () {
  var root = document.documentElement;
  var hero = document.getElementById('hero');
  if (!hero || !window.requestAnimationFrame) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.remove('hero-intro'); return; }
  if (root.classList.contains('hero-fertig')) return;
  window.heroLaeuft = true;
  try { sessionStorage.setItem('hero-gesehen', '1'); } catch (e) {}

  var buehne = hero.querySelector('.hero-buehne');
  var riese = hero.querySelector('.hero-riesenname');
  var portrait = hero.querySelector('.hero-portrait');
  var nameSpan = hero.querySelector('.hero-name span');
  var name = hero.querySelector('.hero-name');
  var logo = hero.querySelector('.hero-logo');
  var hTeile = logo.querySelectorAll('.h rect');
  var aTeile = logo.querySelectorAll('.a path');
  var rest = [hero.querySelector('.hero-inhalt .kicker'), hero.querySelector('.hero-inhalt .untertitel')];

  var DAUER = 3200; // ms für den ganzen Ablauf
  var m = {}, start = 0;

  // Buchstaben einzeln für das Herausrollen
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

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function easeIO(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeBack(t) { var c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function messen() {
    var b = buehne.getBoundingClientRect();
    var s = nameSpan.getBoundingClientRect();
    var w0 = riese.offsetWidth, h0 = riese.offsetHeight;
    var gross = Math.min(b.width * 0.94 / w0, b.height * 0.36 / h0);
    var s1 = s.width / w0;
    m = {
      s0: gross, x0: (b.width - w0 * gross) / 2, y0: b.height * 0.40 - (h0 * gross) / 2,
      s1: s1, x1: s.left - b.left, y1: s.top - b.top + (s.height - h0 * s1) / 2
    };
  }

  function zeichnen(p) {
    // Name: groß hinter dem Porträt → fliegt auf die Überschrift
    var t = easeIO(seg(p, 0.36, 0.72));
    var sc = Math.exp(lerp(Math.log(m.s0), Math.log(m.s1), t));
    var bogen = Math.sin(t * Math.PI) * -18; // leichter Bogen nach oben
    riese.style.transform = 'translate(' + lerp(m.x0, m.x1, t).toFixed(2) + 'px,' + (lerp(m.y0, m.y1, t) + bogen).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
    riese.style.setProperty('--mix', (t * 100).toFixed(1) + '%');
    riese.style.filter = t > 0.05 && t < 0.95 ? 'blur(' + (Math.sin(t * Math.PI) * 1.2).toFixed(2) + 'px)' : '';
    var fertig = t >= 0.999;
    riese.style.opacity = fertig ? 0 : 1;
    name.style.opacity = fertig ? 1 : 0;

    // Porträt: steigt auf, verweilt, sinkt weg
    var auf = easeOut(seg(p, 0.0, 0.22));
    var ab = easeIO(seg(p, 0.42, 0.7));
    portrait.style.transform = 'translateX(-50%) translateY(' + ((1 - auf) * 35 + ab * 60).toFixed(2) + '%) scale(' + (0.94 + auf * 0.06 - ab * 0.06).toFixed(4) + ')';
    portrait.style.opacity = (auf * (1 - seg(p, 0.5, 0.7))).toFixed(3);

    // Logo zeichnet sich: H-Balken federn hoch, Querbalken, dann das A
    logo.style.opacity = seg(p, 0.5, 0.56).toFixed(3);
    var lh = easeBack(seg(p, 0.52, 0.7));
    hTeile[0].style.transform = 'scaleY(' + lh.toFixed(4) + ')';
    hTeile[1].style.transform = 'scaleY(' + easeBack(seg(p, 0.56, 0.74)).toFixed(4) + ')';
    hTeile[2].style.transform = 'scaleX(' + easeBack(seg(p, 0.64, 0.78)).toFixed(4) + ')';
    aTeile[0].style.strokeDasharray = aTeile[1].style.strokeDasharray = '1 1';
    aTeile[0].style.strokeDashoffset = (1 - easeIO(seg(p, 0.66, 0.86))).toFixed(4);
    aTeile[1].style.strokeDashoffset = (1 - easeOut(seg(p, 0.8, 0.9))).toFixed(4);

    // Kicker und Untertitel gleiten ein
    for (var i = 0; i < rest.length; i++) {
      var r = easeOut(seg(p, 0.74 + i * 0.06, 0.94 + i * 0.06));
      rest[i].style.opacity = r.toFixed(3);
      rest[i].style.transform = 'translateY(' + ((1 - r) * 12).toFixed(1) + 'px)';
    }
  }

  function aufraeumen() {
    root.classList.add('hero-fertig');
    var els = [name, logo, rest[0], rest[1]];
    for (var i = 0; i < els.length; i++) { els[i].style.transform = ''; els[i].style.opacity = ''; }
    for (i = 0; i < hTeile.length; i++) hTeile[i].style.transform = '';
    for (i = 0; i < aTeile.length; i++) { aTeile[i].style.strokeDasharray = ''; aTeile[i].style.strokeDashoffset = ''; }
  }

  function schritt(jetzt) {
    if (!start) start = jetzt;
    var p = clamp((jetzt - start) / DAUER);
    zeichnen(p);
    if (p < 1) requestAnimationFrame(schritt); else aufraeumen();
  }

  root.classList.add('hero-intro');
  messen();
  zeichnen(0);
  riese.classList.add('rollt');
  window.addEventListener('resize', function () { if (!root.classList.contains('hero-fertig')) messen(); });
  var los = function () { messen(); requestAnimationFrame(schritt); };
  // kurz auf die Schrift warten, damit die Endposition stimmt, aber nie lange
  if (document.fonts && document.fonts.ready) {
    var gestartet = false;
    var einmal = function () { if (!gestartet) { gestartet = true; los(); } };
    document.fonts.ready.then(einmal);
    setTimeout(einmal, 300);
  } else los();
})();
