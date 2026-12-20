/* =========================================================
   ROOTS OF BEAUTY — interactions
   Locale-aware: injected strings follow <html lang> (en / ar).
   ========================================================= */
(function () {
  'use strict';

  var IS_AR = (document.documentElement.lang || '').toLowerCase().indexOf('ar') === 0;

  /* ---------- sticky header ---------- */
  // The homes now use the shared .site-header (site-header.js); this only runs
  // for markup that still has the old #header.
  var header = document.getElementById('header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 90) header.classList.add('is-stuck');
      else header.classList.remove('is-stuck');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- mobile nav ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    // backdrop, Escape and scroll lock: the drawer used to close only via the burger
    var scrim = document.createElement('div');
    scrim.className = 'nav-scrim';
    document.body.appendChild(scrim);
    var setNav = function (open) {
      burger.classList.toggle('is-open', open);
      nav.classList.toggle('is-open', open);
      scrim.classList.toggle('is-on', open);
      document.documentElement.classList.toggle('nav-locked', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
    scrim.addEventListener('click', function () { setNav(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
    nav.addEventListener('click', function (e) {
      var link = e.target.closest('.nav__link');
      if (link && window.matchMedia('(max-width:1280px)').matches) {
        var item = link.parentElement;
        if (item.querySelector('.dropdown')) {
          e.preventDefault();
          item.classList.toggle('is-open');
          return;
        }
      }
      if (e.target.closest('a[href^="#"]')) {
        setNav(false);
      }
    });
  }

  /* ---------- services accordion ---------- */
  var accordion = document.getElementById('accordion');
  if (accordion) {
    accordion.addEventListener('click', function (e) {
      var head = e.target.closest('.acc__head');
      if (!head) return;
      var item = head.parentElement;
      if (item.classList.contains('is-open')) return;
      accordion.querySelectorAll('.acc').forEach(function (a) { a.classList.remove('is-open'); });
      item.classList.add('is-open');
    });

    /* pinned, card by card (Nov 2026): while the reader scrolls, the section stays on screen and opens one
       item per stretch of scrolling; after the last item the page moves on. The section is wrapped in a taller
       box and made sticky; a section taller than the screen pins with its bottom on the screen's bottom, so
       the accordion is what stays in view. Without this script the page simply scrolls as before. */
    var accItems = Array.prototype.slice.call(accordion.querySelectorAll('.acc'));
    var accSec = accordion.closest('section');
    if (accItems.length > 1 && accSec && accSec.parentNode) {
      var pin = document.createElement('div');
      pin.className = 'acc-pin';
      accSec.parentNode.insertBefore(pin, accSec);
      pin.appendChild(accSec);
      var STEP = 0.6;          /* screen heights of scrolling per item */
      var accBand = -1, accTick = false, step = 0, top = 0;
      var accOpen = function (i) {
        if (accItems[i].classList.contains('is-open')) return;
        accItems.forEach(function (a, k) { a.classList.toggle('is-open', k === i); });
      };
      var layout = function () {
        var vh = window.innerHeight;
        var hdr = document.querySelector('.site-header');
        var hdrH = hdr && getComputedStyle(hdr).position === 'sticky' ? hdr.offsetHeight : 0;
        step = Math.round(vh * STEP);
        /* images keep their normal size. Pin with the accordion's top just under the header; if the accordion
           is taller than the space left, pin with its bottom on the screen's bottom instead */
        var accOff = accordion.getBoundingClientRect().top - accSec.getBoundingClientRect().top;
        var underHeader = hdrH + 12 - accOff;
        var toBottom = vh - 12 - (accOff + accordion.offsetHeight);
        top = Math.min(underHeader, Math.max(toBottom, underHeader - accordion.offsetHeight));
        if (accordion.offsetHeight + 24 <= vh - hdrH) top = underHeader;
        accSec.style.top = top + 'px';
        pin.style.height = (accSec.offsetHeight + step * accItems.length) + 'px';
      };
      var accOnScroll = function () {
        accTick = false;
        var scrolled = top - pin.getBoundingClientRect().top;   /* 0 when pinning starts */
        /* once pinned the whole accordion is on screen: show every item, even one its scroll-reveal has not reached */
        if (scrolled >= -40) accItems.forEach(function (a) { a.classList.add('is-in'); });
        var i = Math.max(0, Math.min(accItems.length - 1, Math.floor(scrolled / step)));
        if (i === accBand) return;
        accBand = i;
        accOpen(i);
      };
      layout(); accOnScroll();
      window.addEventListener('resize', function () { layout(); accOnScroll(); });
      window.addEventListener('scroll', function () {
        if (!accTick) { accTick = true; window.requestAnimationFrame(accOnScroll); }
      }, { passive: true });
    }
  }

  /* ---------- interactive face map ---------- */
  /* `img` = pack shot. Placeholders for now — swap in the real ReMedium
     product photography, same 1:1 crop. `months` drives the 0–24 scale. */
  var FACE_IMGS = {
    fine: '/assets/img/remedium-fine-thumb.webp',
    mid: '/assets/img/remedium-mid-thumb.webp',
    subq: '/assets/img/remedium-subq-thumb.webp'
  };

  var FACE_PRODUCTS = IS_AR ? {
    fine: { name: 'ReMedium® Fine', depth: 'مستوى الحقن: الأدمة', months: [9, 12], img: FACE_IMGS.fine },
    mid: { name: 'ReMedium® Mid', depth: 'مستوى الحقن: تحت الجلد', months: [12, 18], img: FACE_IMGS.mid },
    subq: { name: 'ReMedium® Sub-Q', depth: 'مستوى الحقن: تحت الجلد العميق', months: [18, 24], img: FACE_IMGS.subq }
  } : {
    fine: { name: 'ReMedium Fine', depth: 'Injection level: dermis', months: [9, 12], img: FACE_IMGS.fine },
    mid: { name: 'ReMedium Mid', depth: 'Injection level: subcutaneous', months: [12, 18], img: FACE_IMGS.mid },
    subq: { name: 'ReMedium Sub-Q', depth: 'Injection level: deep subcutaneous', months: [18, 24], img: FACE_IMGS.subq }
  };
  var DUR_MAX = 24; /* months — the end of the scale drawn in the popup */

  var L = IS_AR ? {
    duration: 'المدة المعتادة',
    months: function (a, b) { return a + '–' + b + ' شهرًا'; },
    scaleEnd: '24ش'
  } : {
    duration: 'Typical duration',
    months: function (a, b) { return a + '&ndash;' + b + ' months'; },
    scaleEnd: '24m'
  };

  var FACE_POINTS = IS_AR ? {
    glabella: {
      zone: 'أعلى الوجه',
      title: 'بين الحاجبين',
      text: 'خطوط عمودية بين الحاجبين تظهر مع العبوس، وقد تبقى ظاهرة والوجه في وضع الراحة.',
      products: ['fine']
    },
    temple: {
      zone: 'أعلى الوجه',
      title: 'الصدغان',
      text: 'فراغ في منطقة الصدغ يضيّق الثلث العلوي من الوجه ويمنح محيط العين مظهرًا مرهقًا، ويُعاد ملؤه لاستعادة الامتلاء الطبيعي.',
      products: ['mid', 'subq']
    },
    crowsfeet: {
      zone: 'محيط العين',
      title: 'التجاعيد عند طرف العين',
      text: 'خطوط دقيقة تتفرّع من الزاوية الخارجية للعين، حيث الجلد من الأرق في الوجه.',
      products: ['fine']
    },
    nose: {
      zone: 'منتصف الوجه',
      title: 'الأنف',
      text: 'تحسين استقامة جسر الأنف وتوازن ملامحه دون جراحة.',
      products: ['mid', 'subq']
    },
    cheekbone: {
      zone: 'منتصف الوجه',
      title: 'عظام الوجنتين',
      text: 'إبراز عظام الوجنتين ودعمها، فهي الأساس الذي يرتكز عليه أسفل الوجه.',
      products: ['subq']
    },
    cheek: {
      zone: 'منتصف الوجه',
      title: 'الخدود',
      text: 'استعادة امتلاء الخدود وانحنائها الناعم في منتصف الوجه.',
      products: ['mid']
    },
    nasolabial: {
      zone: 'منتصف الوجه',
      title: 'الخطوط الأنفية الشفوية',
      text: 'الطية الممتدة من جانب الأنف إلى زاوية الفم، تُملأ فتخفّ الطية ويبقى التعبير طبيعيًا.',
      products: ['mid', 'subq']
    },
    perioral: {
      zone: 'حول الفم',
      title: 'المنطقة حول الفم',
      text: 'خطوط دقيقة حول الفم وفوق الشفة العليا، تحتاج جلًا خفيفًا ينسجم مع حركة الفم.',
      products: ['fine']
    },
    corners: {
      zone: 'حول الفم',
      title: 'زوايا الشفاه',
      text: 'رفع زوايا الفم المنخفضة التي تمنح الوجه مظهرًا حزينًا أو متعبًا.',
      products: ['fine']
    },
    lips: {
      zone: 'حول الفم',
      title: 'الشفاه',
      text: 'تحديد حواف الشفة، وترطيب جسمها، وتوازن النسبة بين الشفة العليا والسفلى.',
      products: ['fine', 'mid']
    },
    marionette: {
      zone: 'أسفل الوجه',
      title: 'خطوط الماريونيت',
      text: 'خطوط تمتد من زاويتي الفم نحو الذقن، تُملأ لتخفيف مظهر التعب وتنعيم الانتقال نحو الذقن.',
      products: ['mid', 'subq']
    },
    chin: {
      zone: 'أسفل الوجه',
      title: 'الذقن',
      text: 'إبراز الذقن وتوازن الثلث السفلي من الوجه.',
      products: ['subq']
    },
    jaw: {
      zone: 'أسفل الوجه',
      title: 'خط الفك',
      text: 'زاوية فك محددة وانتقال أوضح نحو الرقبة.',
      products: ['subq']
    },
    contour: {
      zone: 'إطار الوجه',
      title: 'محيط الوجه',
      text: 'تحديد الإطار الخارجي للوجه من الوجنتين حتى الفك لملامح أوضح وأكثر تناسقًا.',
      products: ['subq']
    }
  } : {
    glabella: {
      zone: 'Upper face',
      title: 'Between the brows',
      text: 'Vertical lines between the brows that appear when frowning and can stay visible with the face at rest.',
      products: ['fine']
    },
    temple: {
      zone: 'Upper face',
      title: 'Temples',
      text: 'Hollowing at the temples narrows the upper third of the face and makes the eye area look tired; it is refilled to restore natural fullness.',
      products: ['mid', 'subq']
    },
    crowsfeet: {
      zone: 'Eye area',
      title: 'Crow\'s feet',
      text: 'Fine lines fanning out from the outer corner of the eye, where the skin is among the thinnest on the face.',
      products: ['fine']
    },
    nose: {
      zone: 'Mid face',
      title: 'Nose',
      text: 'Refining the line of the nasal bridge and the balance of its profile without surgery.',
      products: ['mid', 'subq']
    },
    cheekbone: {
      zone: 'Mid face',
      title: 'Cheekbones',
      text: 'Projecting and supporting the cheekbones, the framework the lower face rests on.',
      products: ['subq']
    },
    cheek: {
      zone: 'Mid face',
      title: 'Cheeks',
      text: 'Restoring fullness and a soft curve to the cheeks in the mid face.',
      products: ['mid']
    },
    nasolabial: {
      zone: 'Mid face',
      title: 'Nasolabial folds',
      text: 'The fold running from the side of the nose to the corner of the mouth, filled so it softens while the expression stays natural.',
      products: ['mid', 'subq']
    },
    perioral: {
      zone: 'Around the mouth',
      title: 'Around the mouth',
      text: 'Fine lines around the mouth and above the upper lip, which need a light gel that moves with the mouth.',
      products: ['fine']
    },
    corners: {
      zone: 'Around the mouth',
      title: 'Mouth corners',
      text: 'Lifting downturned mouth corners that make the face look sad or tired.',
      products: ['fine']
    },
    lips: {
      zone: 'Around the mouth',
      title: 'Lips',
      text: 'Defining the lip border, hydrating the body of the lip and balancing the upper and lower lip.',
      products: ['fine', 'mid']
    },
    marionette: {
      zone: 'Lower face',
      title: 'Marionette lines',
      text: 'Lines running from the corners of the mouth towards the chin, filled to soften a tired look and smooth the transition to the chin.',
      products: ['mid', 'subq']
    },
    chin: {
      zone: 'Lower face',
      title: 'Chin',
      text: 'Projecting the chin and balancing the lower third of the face.',
      products: ['subq']
    },
    jaw: {
      zone: 'Lower face',
      title: 'Jawline',
      text: 'A defined jaw angle and a cleaner transition into the neck.',
      products: ['subq']
    },
    contour: {
      zone: 'Face frame',
      title: 'Face contour',
      text: 'Defining the outer frame of the face from the cheekbones to the jaw for clearer, more balanced features.',
      products: ['subq']
    }
  };

  var faceMap = document.getElementById('faceMap');
  if (faceMap) {
    var pop = document.getElementById('facePop');
    var popClose = document.getElementById('fpopClose');
    var popZone = document.getElementById('fpopZone');
    var popTitle = document.getElementById('fpopTitle');
    var popText = document.getElementById('fpopText');
    var popProds = document.getElementById('fpopProds');
    var points = Array.prototype.slice.call(faceMap.querySelectorAll('.fpoint'));
    var regions = Array.prototype.slice.call(faceMap.querySelectorAll('.fregion'));
    var prodBtns = Array.prototype.slice.call(document.querySelectorAll('.fprod'));
    var activePoint = null;
    var isSheet = function () { return window.matchMedia('(max-width:992px)').matches; };

    var placePop = function (btn) {
      if (isSheet()) {
        /* the card sits in the flow below the face — drop any desktop offsets */
        pop.dataset.side = 'none';
        pop.style.left = '';
        pop.style.top = '';
        return;
      }
      var frameBox = faceMap.getBoundingClientRect();
      var boundsBox = (faceMap.closest('.fm-split__map') || faceMap.closest('.container')).getBoundingClientRect();
      var fh = faceMap.clientHeight;
      /* the point is centred on its --x/--y by a -50%/-50% transform, which
         offsetLeft/offsetTop do not see — so those values are the centre */
      var px = btn.offsetLeft;
      var py = btn.offsetTop;
      var pw = pop.offsetWidth;
      var ph = pop.offsetHeight;
      var gap = 26;
      /* the popup may travel anywhere inside the section container, in
         coordinates relative to the frame */
      var fw = faceMap.clientWidth;
      var min = boundsBox.left - frameBox.left;
      var max = boundsBox.right - frameBox.left - pw;
      /* park it clear of the photo on the nearer side, so the popup never
         covers the face it is describing — a leader line closes the gap */
      var near = px > fw / 2 ? 'right' : 'left';
      var far = near === 'right' ? 'left' : 'right';
      /* clear of the photo first, beside the point second, clamped last */
      var tries = [
        { side: near, left: near === 'right' ? fw + gap : -gap - pw },
        { side: far, left: far === 'right' ? fw + gap : -gap - pw },
        { side: near, left: near === 'right' ? px + gap : px - gap - pw },
        { side: far, left: far === 'right' ? px + gap : px - gap - pw }
      ];
      var fit = null;
      for (var i = 0; i < tries.length && !fit; i++) {
        if (tries[i].left >= min && tries[i].left <= max) fit = tries[i];
      }
      var side = fit ? fit.side : 'none';
      var left = fit ? fit.left : Math.max(min, Math.min(px - pw / 2, max));

      var top = Math.max(0, Math.min(py - ph / 2, fh - ph));
      pop.dataset.side = side;
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
      pop.style.setProperty('--tip', (py - top) + 'px');
      pop.style.setProperty('--lead',
        Math.max(0, side === 'right' ? left - px : px - (left + pw)) + 'px');
    };

    var renderPop = function (key) {
      var data = FACE_POINTS[key];
      if (!data) return;
      popZone.textContent = data.zone;
      popTitle.textContent = data.title;
      popText.textContent = data.text;
      popProds.innerHTML = data.products.map(function (id) {
        var p = FACE_PRODUCTS[id];
        var from = (p.months[0] / DUR_MAX) * 100;
        var to = (p.months[1] / DUR_MAX) * 100;
        return '<div class="fpop-prod fpop-prod--' + id + '">' +
          '<span class="fpop-prod__img">' +
            '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
            '<i class="fpop-prod__swatch"></i>' +
          '</span>' +
          '<div class="fpop-prod__body">' +
            '<b dir="ltr">' + p.name + '</b>' +
            '<span>' + p.depth + '</span>' +
          '</div>' +
          '<div class="fpop-dur">' +
            '<div class="fpop-dur__head">' +
              '<span>' + L.duration + '</span>' +
              '<b>' + L.months(p.months[0], p.months[1]) + '</b>' +
            '</div>' +
            '<div class="fpop-dur__track">' +
              '<span class="fpop-dur__fill" style="left:' + from + '%;right:' + (100 - to) + '%"></span>' +
            '</div>' +
            '<div class="fpop-dur__scale"><i>0</i><i>6</i><i>12</i><i>18</i><i>' + L.scaleEnd + '</i></div>' +
          '</div>' +
        '</div>';
      }).join('');
    };

    /* light up the drawn zone that belongs to a point */
    var markRegions = function (cls, key) {
      regions.forEach(function (r) {
        r.classList.toggle(cls, r.dataset.region === key);
      });
    };

    var closePop = function (refocus) {
      if (!activePoint) return;
      activePoint.classList.remove('is-on');
      activePoint.setAttribute('aria-expanded', 'false');
      if (refocus) activePoint.focus();
      activePoint = null;
      markRegions('is-on', null);
      pop.classList.remove('is-open');
      window.setTimeout(function () { if (!activePoint) pop.hidden = true; }, 300);
    };

    var openPop = function (btn) {
      if (activePoint === btn) { closePop(false); return; }
      points.forEach(function (p) {
        p.classList.remove('is-on');
        p.setAttribute('aria-expanded', 'false');
      });
      activePoint = btn;
      btn.classList.add('is-on');
      btn.setAttribute('aria-expanded', 'true');
      markRegions('is-on', btn.dataset.point);
      renderPop(btn.dataset.point);
      pop.hidden = false;
      placePop(btn);
      /* next frame, so the transition actually runs */
      requestAnimationFrame(function () {
        pop.classList.add('is-open');
        // on phones the card opens below the face, often past the fold
        if (isSheet()) pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    };

    points.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        openPop(btn);
      });
      /* previewing the zone before committing to a click */
      var preview = function () {
        if (!activePoint) markRegions('is-hover', btn.dataset.point);
      };
      var clear = function () { markRegions('is-hover', null); };
      btn.addEventListener('mouseenter', preview);
      btn.addEventListener('mouseleave', clear);
      btn.addEventListener('focus', preview);
      btn.addEventListener('blur', clear);
    });

    popClose.addEventListener('click', function () { closePop(true); });
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { closePop(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') closePop(true);
    });
    window.addEventListener('resize', function () {
      if (activePoint) placePop(activePoint);
    }, { passive: true });

    /* product key ↔ points */
    var filterBy = function (id) {
      faceMap.classList.toggle('is-filtered', !!id);
      var covers = function (key) {
        var data = FACE_POINTS[key];
        return !!id && !!data && data.products.indexOf(id) > -1;
      };
      points.forEach(function (p) {
        p.classList.toggle('is-match', covers(p.dataset.point));
      });
      /* the zones preview what the selected product actually treats */
      regions.forEach(function (r) {
        r.classList.toggle('is-match', covers(r.dataset.region));
      });
      prodBtns.forEach(function (b) {
        var on = b.dataset.product === id;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    };

    prodBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        filterBy(b.classList.contains('is-on') ? null : b.dataset.product);
      });
    });
  }

  /* ---------- process steps: chip <-> card sync ---------- */
  var stepsWrap = document.getElementById('steps');
  var stepsBar = document.getElementById('stepsBar');
  if (stepsWrap && stepsBar) {
    var stepEls = Array.prototype.slice.call(stepsWrap.querySelectorAll('.step'));
    var chipEls = Array.prototype.slice.call(stepsBar.querySelectorAll('.step-chip'));
    var DEFAULT_STEP = 1;

    var setStep = function (n) {
      stepEls.forEach(function (el, i) { el.classList.toggle('is-active', i === n); });
      chipEls.forEach(function (el, i) { el.classList.toggle('is-active', i === n); });
    };

    stepEls.forEach(function (el, i) {
      el.addEventListener('mouseenter', function () { setStep(i); });
    });
    chipEls.forEach(function (el, i) {
      el.addEventListener('mouseenter', function () { setStep(i); });
      el.addEventListener('focus', function () { setStep(i); });
      el.addEventListener('click', function () { setStep(i); });
    });

    // leaving the section restores the default highlighted step
    document.getElementById('process').addEventListener('mouseleave', function () {
      setStep(DEFAULT_STEP);
    });
    setStep(DEFAULT_STEP);
  }

  /* testimonials slider removed — section is off until real reviews are supplied */

  /* ---------- counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('.counter'));
  var runCounter = function (el) {
    var target = parseFloat(el.dataset.target);
    var from = parseFloat(el.dataset.from || 0);
    var suffix = el.dataset.suffix || '';
    var start = null;
    var dur = 1600;
    var tick = function (ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (target - from) * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- why beauty roots: three slides ---------- */
  /* The track is native scroll-snap, so this only adds arrows, dots, autoplay and keyboard support on top.
     Scroll positions are measured against the first slide, which makes the same arithmetic work in RTL
     (where scrollLeft runs negative) and LTR. */
  var whys = document.querySelector('[data-whys]');
  if (whys) {
    var wTrack = whys.querySelector('.whys__track');
    var wSlides = Array.prototype.slice.call(wTrack.querySelectorAll('.whys__slide'));
    var wDots = Array.prototype.slice.call(whys.querySelectorAll('.whys__dot'));
    var wCount = whys.querySelector('.whys__count b');
    var wCur = 0, wTimer = null, wStart = 0, wPaused = false;
    var W_HOLD = 6500;
    var wStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var wOffset = function (i) { return wSlides[i].offsetLeft - wSlides[0].offsetLeft; };
    var wShow = function (n) {
      wCur = (n + wSlides.length) % wSlides.length;
      wSlides.forEach(function (s, i) { s.classList.toggle('is-active', i === wCur); });
      wDots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === wCur);
        d.classList.toggle('is-done', i < wCur);
        d.setAttribute('aria-selected', i === wCur ? 'true' : 'false');
        d.style.setProperty('--p', 0);
      });
      if (wCount) wCount.textContent = (wCur < 9 ? '0' : '') + (wCur + 1);
      wStart = performance.now();
    };
    var wGo = function (n, smooth) {
      var i = (n + wSlides.length) % wSlides.length;
      wTrack.scrollTo({ left: wOffset(i), behavior: smooth === false ? 'auto' : 'smooth' });
      wShow(i);
    };
    /* the active dot fills over the hold time, then the next slide comes */
    var wTick = function (now) {
      if (!wPaused && !wStill) {
        var p = (now - wStart) / W_HOLD;
        if (p >= 1) { wGo(wCur + 1); p = 0; }
        wDots[wCur].style.setProperty('--p', Math.min(p, 1).toFixed(3));
      }
      wTimer = requestAnimationFrame(wTick);
    };
    /* a swipe or a scrollbar drag changes the slide without us: follow it */
    var wSyncing = null;
    wTrack.addEventListener('scroll', function () {
      clearTimeout(wSyncing);
      wSyncing = setTimeout(function () {
        var w = wSlides[0].offsetWidth || 1;
        var i = Math.round(Math.abs(wTrack.scrollLeft) / w);
        if (i !== wCur && i >= 0 && i < wSlides.length) wShow(i);
      }, 80);
    }, { passive: true });
    Array.prototype.forEach.call(whys.querySelectorAll('.whys__arrow'), function (b) {
      b.addEventListener('click', function () { wGo(wCur + parseInt(b.getAttribute('data-dir'), 10)); });
    });
    wDots.forEach(function (d, i) { d.addEventListener('click', function () { wGo(i); }); });
    wTrack.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var fwd = (e.key === 'ArrowRight') !== IS_AR;
      wGo(wCur + (fwd ? 1 : -1));
      e.preventDefault();
    });
    /* pause while the reader is on it, or while it is off screen */
    var wPause = function (on) { return function () { wPaused = on; if (!on) wStart = performance.now() - (parseFloat(wDots[wCur].style.getPropertyValue('--p')) || 0) * W_HOLD; }; };
    whys.addEventListener('mouseenter', wPause(true));
    whys.addEventListener('mouseleave', wPause(false));
    whys.addEventListener('focusin', wPause(true));
    whys.addEventListener('focusout', wPause(false));
    wTrack.addEventListener('touchstart', wPause(true), { passive: true });
    wTrack.addEventListener('touchend', function () { setTimeout(wPause(false), 2500); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var seen = entries[0].isIntersecting;
        if (seen && wTimer === null) { wStart = performance.now(); wTimer = requestAnimationFrame(wTick); }
        if (!seen && wTimer !== null) { cancelAnimationFrame(wTimer); wTimer = null; }
      }, { threshold: 0.35 }).observe(whys);
    } else {
      wTimer = requestAnimationFrame(wTick);
    }
    window.addEventListener('resize', function () { wTrack.scrollTo({ left: wOffset(wCur), behavior: 'auto' }); });
    wShow(0);
  }

  /* ---------- scroll reveal ---------- */
  var revealTargets = [
    '.sec-head', '.about__media', '.about__content', '.acc',
    '.facemap__stage', '.facemap__side', '.step', '.testi__media', '.testi__content',
    '.whys__slider', '.post', '.footer__cta', '.footer__col',
    '.certs__head', '.certs .rm-certs'
  ];
  document.querySelectorAll(revealTargets.join(',')).forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 90 + 'ms';
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        if (entry.target.classList.contains('counter')) runCounter(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });

    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    counters.forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
    counters.forEach(runCounter);
  }
})();
