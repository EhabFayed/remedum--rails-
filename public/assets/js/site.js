/* ROOTS OF BEAUTY — inner pages behaviour */
(function () {
  'use strict';

  /* product page tabs */
  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = root.querySelectorAll('.tab');
    var panels = root.querySelectorAll('.tab-panel');
    /* on phones the tab strip scrolls sideways (see .hf-tabs in site.css): keep the chosen tab in view */
    var revealTab = function (tab) {
      var strip = tab.parentNode;
      if (!strip || strip.scrollWidth <= strip.clientWidth + 1) return;
      var s = strip.getBoundingClientRect(), t = tab.getBoundingClientRect();
      strip.scrollBy({ left: (t.left + t.width / 2) - (s.left + s.width / 2), behavior: 'smooth' });
    };
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
        panels.forEach(function (p) { p.hidden = p.dataset.panel !== tab.dataset.tab; });
        revealTab(tab);
      });
    });
  });
  /* a link like brands/ha-filler#derm-plus (site search) opens that tab */
  var openTabFromHash = function () {
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (!id) return;
    var tab = document.querySelector('[data-tabs] .tab[data-tab="' + id.replace(/"/g, '') + '"]');
    if (!tab) return;
    tab.click();
    (tab.closest('section') || tab).scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  openTabFromHash();
  window.addEventListener('hashchange', openTabFromHash);

  /* contact page "how to start" steps: chip <-> card sync (same behaviour the home page had) */
  var stepsWrap = document.getElementById('stepsGrid');
  var stepsBar = document.getElementById('stepsBar');
  if (stepsWrap && stepsBar) {
    var stepEls = Array.prototype.slice.call(stepsWrap.querySelectorAll('.step'));
    var chipEls = Array.prototype.slice.call(stepsBar.querySelectorAll('.step-chip'));
    var DEFAULT_STEP = 1;
    var setStep = function (n) {
      stepEls.forEach(function (el, i) { el.classList.toggle('is-active', i === n); });
      chipEls.forEach(function (el, i) { el.classList.toggle('is-active', i === n); });
    };
    stepEls.forEach(function (el, i) { el.addEventListener('mouseenter', function () { setStep(i); }); });
    chipEls.forEach(function (el, i) {
      el.addEventListener('mouseenter', function () { setStep(i); });
      el.addEventListener('focus', function () { setStep(i); });
      el.addEventListener('click', function () { setStep(i); });
    });
    document.getElementById('steps').addEventListener('mouseleave', function () { setStep(DEFAULT_STEP); });
    setStep(DEFAULT_STEP);
  }


  /* ReMedium comparison table: every column shows (phones scroll it sideways, see site.css), desktop highlights the hovered column */
  var cmp = document.querySelector('[data-cmp]');
  var cmpPicker = document.querySelector('[data-cmp-picker]');
  if (cmp && cmpPicker) {
    var cmpCells = Array.prototype.slice.call(cmp.querySelectorAll('[data-col]'));
    var cmpChips = Array.prototype.slice.call(cmpPicker.querySelectorAll('[data-pick]'));
    var showCol = function (key) {
      cmpCells.forEach(function (c) { c.classList.toggle('is-shown', key === 'all' || c.dataset.col === key); });
      cmpChips.forEach(function (ch) { ch.classList.toggle('is-active', ch.dataset.pick === key); });
    };
    cmpChips.forEach(function (ch) { ch.addEventListener('click', function () { showCol(ch.dataset.pick); }); });
    showCol('all');
    cmpCells.forEach(function (c) {
      c.addEventListener('mouseenter', function () { cmpCells.forEach(function (x) { x.classList.toggle('is-hot', x.dataset.col === c.dataset.col && x.tagName === 'TD'); }); });
    });
    cmp.addEventListener('mouseleave', function () { cmpCells.forEach(function (x) { x.classList.remove('is-hot'); }); });
  }

  /* medical gate: checkbox enables the button; entry reveals gated content */
  var gate = document.querySelector('[data-gate]');
  if (gate) {
    var check = gate.querySelector('input[type="checkbox"]');
    var enter = gate.querySelector('[data-gate-enter]');
    var gated = document.querySelectorAll('.gated');
    var open = function () {
      gate.hidden = true;
      gated.forEach(function (el) { el.hidden = false; });
    };
    if (sessionStorage.getItem('rb-gate') === '1') open();
    if (check && enter) {
      enter.disabled = true;
      check.addEventListener('change', function () { enter.disabled = !check.checked; });
      enter.addEventListener('click', function () {
        sessionStorage.setItem('rb-gate', '1');
        open();
      });
    }
  }

  /* choice chips — a chip group is a radio set unless it carries data-multi */
  document.querySelectorAll('.choice-chips').forEach(function (group) {
    var multi = group.hasAttribute('data-multi');
    group.querySelectorAll('.cchip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        if (!multi) group.querySelectorAll('.cchip').forEach(function (c) { c.classList.remove('is-on'); });
        chip.classList.toggle('is-on');
      });
    });
  });

  /* quote form → POST /leads */
  var form = document.querySelector('[data-quote-form]');
  if (form) {
    var IS_AR = (document.documentElement.lang || '').toLowerCase().indexOf('ar') === 0;
    var val = function (name) {
      var el = form.querySelector('[name="' + name + '"]');
      return el ? el.value.trim() : '';
    };
    var picked = function (key) {
      var g = form.querySelector('[data-field="' + key + '"]');
      if (!g) return [];
      return Array.prototype.map.call(g.querySelectorAll('.cchip.is-on'), function (c) {
        return c.textContent.trim();
      });
    };
    var checked = function (name) {
      var el = form.querySelector('[name="' + name + '"]');
      return !!(el && el.checked);
    };
    var say = function (msg, bad) {
      var box = form.querySelector('[data-form-error]');
      if (!box) return;
      box.hidden = false;
      box.textContent = msg;
      box.style.color = bad ? '#B4736B' : '';
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var consent = form.querySelector('[data-consent]');
      if (consent && !consent.checked) {
        consent.closest('.checkbox-row').style.color = '#B4736B';
        say(IS_AR ? 'يلزم الموافقة على سياسة الخصوصية قبل الإرسال.'
                  : 'Please agree to the Privacy Policy before sending.', true);
        return;
      }
      if (!val('name') || (!val('phone') && !val('email'))) {
        say(IS_AR ? 'الاسم ووسيلة تواصل واحدة على الأقل مطلوبان.'
                  : 'A name and at least one way to reply are required.', true);
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; }
      say(IS_AR ? 'جارٍ الإرسال…' : 'Sending…', false);

      var token = document.querySelector('meta[name="csrf-token"]');
      fetch('/leads', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-Token': token ? token.content : ''
        },
        body: JSON.stringify({
          locale: IS_AR ? 'ar' : 'en',
          source_path: location.pathname,
          company_website: val('company_website'),
          lead: {
            source: 'quote',
            name: val('name'),
            facility: val('facility'),
            city: val('city'),
            phone: val('phone'),
            email: val('email'),
            message: val('notes'),
            facility_type: picked('facility_type')[0] || '',
            volume: picked('volume')[0] || '',
            existing_client: (picked('existing')[0] || '') === (IS_AR ? 'نعم' : 'Yes'),
            visit_requested: checked('visit'),
            eligibility_ack: checked('eligibility'),
            products: picked('products')
          }
        })
      }).then(function (r) {
        return r.json().catch(function () { return { ok: false }; });
      }).then(function (d) {
        if (!d.ok) throw new Error((d.errors && d.errors[0]) || d.message || '');
        form.querySelector('[data-form-body]').hidden = true;
        form.querySelector('[data-form-thanks]').hidden = false;
        window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
      }).catch(function (err) {
        if (btn) btn.disabled = false;
        say((err && err.message) || (IS_AR ? 'تعذّر الإرسال. حاول مرة أخرى أو راسلنا على واتساب.'
                                           : 'Could not send. Try again, or reach us on WhatsApp.'), true);
      });
    });
  }

  /* footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

/* ---------------------------------------------------------------------
   Product face maps ("Where does Sub-Q / Mid / Fine work?")
   The same interactive map as the home page (خريطة الوجه التفاعلية):
   drawn treatment zones, pulsing points and the detail card, limited to
   the zones this product treats. The data block below is copied from
   main.js so both maps always say the same thing — keep them in sync.
   --------------------------------------------------------------------- */
(function () {
  'use strict';
  var faceMap = document.querySelector('.facemap__frame[data-product]');
  if (!faceMap) return;
  var IS_AR = (document.documentElement.lang || '').toLowerCase().indexOf('ar') === 0;
  var PRODUCT = faceMap.getAttribute('data-product');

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

  /* zone geometry and point positions — identical to the home page map */
  var REGIONS = {
    glabella: '<ellipse class="fzone" cx="50.5" cy="55" rx="2.4" ry="3.4"/>',
    temple: '<ellipse class="fzone" cx="73.5" cy="52.6" rx="4.2" ry="6" transform="rotate(12 73.5 52.6)"/><ellipse class="fzone" cx="26.5" cy="52.6" rx="4.2" ry="6" transform="rotate(-12 26.5 52.6)"/>',
    crowsfeet: '<ellipse class="fzone" cx="30.2" cy="60.4" rx="2.6" ry="4.2" transform="rotate(-18 30.2 60.4)"/><ellipse class="fzone" cx="71.2" cy="60.4" rx="2.6" ry="4.2" transform="rotate(18 71.2 60.4)"/>',
    nose: '<ellipse class="fzone" cx="51.4" cy="67.5" rx="2.6" ry="7.6"/>',
    cheekbone: '<ellipse class="fzone" cx="31" cy="67.2" rx="5.4" ry="2.5" transform="rotate(-14 31 67.2)"/><ellipse class="fzone" cx="71.4" cy="67.2" rx="5.4" ry="2.5" transform="rotate(14 71.4 67.2)"/>',
    cheek: '<ellipse class="fzone" cx="37.6" cy="73" rx="5" ry="4.2"/><ellipse class="fzone" cx="65" cy="73" rx="5" ry="4.2"/>',
    nasolabial: '<ellipse class="fzone" cx="42.4" cy="79.4" rx="2" ry="4.6" transform="rotate(-14 42.4 79.4)"/><ellipse class="fzone" cx="60.4" cy="79.4" rx="2" ry="4.6" transform="rotate(14 60.4 79.4)"/>',
    perioral: '<ellipse class="fzone" cx="51.6" cy="80.9" rx="5.6" ry="1.3"/><ellipse class="fzone" cx="51.6" cy="90.2" rx="4.6" ry="1.1"/>',
    corners: '<ellipse class="fzone" cx="42.6" cy="85.6" rx="1.5" ry="1.5"/><ellipse class="fzone" cx="60.6" cy="85.6" rx="1.5" ry="1.5"/>',
    lips: '<ellipse class="fzone" cx="51.6" cy="85.4" rx="7.4" ry="3.2"/>',
    marionette: '<ellipse class="fzone" cx="43.6" cy="91.4" rx="1.5" ry="3.4" transform="rotate(14 43.6 91.4)"/><ellipse class="fzone" cx="59.6" cy="91.4" rx="1.5" ry="3.4" transform="rotate(-14 59.6 91.4)"/>',
    chin: '<ellipse class="fzone" cx="51.4" cy="95.4" rx="4.8" ry="3.2"/>',
    jaw: '<path class="fzone fzone--band" d="M29.5 82C31 88.4 34.6 93.2 41 96.2 45 98 48.4 98.4 51 98.4c2.6 0 6-.4 10-2.2 6.4-3 10-7.8 11.5-14.2"/>',
    contour: '<path class="fzone fzone--band" d="M26.6 64.5C26.4 70.5 27.2 75.6 29.2 80.6"/><path class="fzone fzone--band" d="M75.2 64.5C75.4 70.5 74.6 75.6 72.6 80.6"/>'
  };
  var POINTS = [
    ['glabella', 50.5, 45.6],
    ['temple', 73.5, 43.8],
    ['crowsfeet', 30.2, 50.3],
    ['nose', 51.4, 56.6],
    ['cheekbone', 71.4, 56],
    ['cheek', 37.6, 60.8],
    ['nasolabial', 60.6, 66],
    ['perioral', 51.6, 67.4],
    ['corners', 42.6, 71.3],
    ['lips', 51.6, 71.8],
    ['marionette', 59.6, 76.2],
    ['chin', 51.4, 79.6],
    ['jaw', 33.6, 76.4],
    ['contour', 75.6, 63]
  ];
  var tone = function (key) {
    var ps = FACE_POINTS[key].products;
    /* two products: Mid + Sub-Q = 'duo', Fine + Mid = 'duo-fm' (half-and-half dot) */
    if (ps.length === 1) return ps[0];
    return ps.indexOf('fine') > -1 ? 'duo-fm' : 'duo';
  };
  /* data-product="all" (ReMedium brand page) = the full home-page map; a product key keeps only its zones */
  var mine = PRODUCT === 'all' ? POINTS.slice() : POINTS.filter(function (p) {
    var d = FACE_POINTS[p[0]]; return d && d.products.indexOf(PRODUCT) > -1;
  });

  /* ---- build the map ---- */
  var svg = '<svg class="fregions" viewBox="0 0 100 120" aria-hidden="true">' +
    mine.map(function (p) {
      return '<g class="fregion fregion--' + tone(p[0]) + '" data-region="' + p[0] + '">' + REGIONS[p[0]] + '</g>';
    }).join('') + '</svg>';
  var btns = mine.map(function (p, i) {
    var d = FACE_POINTS[p[0]];
    return '<button type="button" class="fpoint fpoint--' + tone(p[0]) + '" data-point="' + p[0] + '"' +
      ' style="--x:' + p[1] + '%;--y:' + p[2] + '%;--d:' + (i * 0.3) + 's" aria-expanded="false"' +
      ' aria-label="' + d.title + '"><span class="fpoint__dot"></span><span class="fpoint__label">' + d.title + '</span></button>';
  }).join('');
  var popHtml = '<div class="fpop" role="dialog" aria-labelledby="pmapTitle" data-side="right" hidden>' +
    '<button type="button" class="fpop__close" aria-label="' + (IS_AR ? 'إغلاق' : 'Close') + '">' +
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<span class="fpop__zone"></span><h3 class="fpop__title" id="pmapTitle"></h3>' +
    '<p class="fpop__text"></p><div class="fpop__prods"></div></div>';
  faceMap.insertAdjacentHTML('beforeend', svg + btns);
  /* like the home map, the card is the frame's sibling: beside the face on
     desktop, in the flow below it on smaller screens */
  faceMap.insertAdjacentHTML('afterend', popHtml);
  var hint = document.createElement('p');
  hint.className = 'facemap__hint';
  hint.innerHTML = '<i></i> ' + (IS_AR ? 'اضغطي أي نقطة على الوجه' : 'Tap any point on the face');
  faceMap.parentNode.appendChild(hint);

  var pop = faceMap.parentNode.querySelector('.fpop');
  var popClose = pop.querySelector('.fpop__close');
  var popZone = pop.querySelector('.fpop__zone');
  var popTitle = pop.querySelector('.fpop__title');
  var popText = pop.querySelector('.fpop__text');
  var popProds = pop.querySelector('.fpop__prods');
  var points = Array.prototype.slice.call(faceMap.querySelectorAll('.fpoint'));
  var regions = Array.prototype.slice.call(faceMap.querySelectorAll('.fregion'));
  var activePoint = null;
  var isSheet = function () { return window.matchMedia('(max-width:992px)').matches; };

  /* same placement rules as the home map: beside the face on desktop,
     below it on smaller screens */
  var placePop = function (btn) {
    if (isSheet()) {
      pop.dataset.side = 'none'; pop.style.left = ''; pop.style.top = '';
      return;
    }
    var frameBox = faceMap.getBoundingClientRect();
    var boundsBox = faceMap.closest('.container').getBoundingClientRect();
    var fh = faceMap.clientHeight, fw = faceMap.clientWidth;
    var px = btn.offsetLeft, py = btn.offsetTop;
    var pw = pop.offsetWidth, ph = pop.offsetHeight, gap = 26;
    var min = boundsBox.left - frameBox.left;
    var max = boundsBox.right - frameBox.left - pw;
    var near = px > fw / 2 ? 'right' : 'left';
    var far = near === 'right' ? 'left' : 'right';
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
    pop.style.setProperty('--lead', Math.max(0, side === 'right' ? left - px : px - (left + pw)) + 'px');
  };

  var renderPop = function (key) {
    var data = FACE_POINTS[key];
    popZone.textContent = data.zone;
    popTitle.textContent = data.title;
    popText.textContent = data.text;
    /* this page's product first, then any other product that treats the zone */
    var ids = data.products.slice().sort(function (a, b) { return (b === PRODUCT) - (a === PRODUCT); });
    popProds.innerHTML = ids.map(function (id) {
      var p = FACE_PRODUCTS[id];
      var from = (p.months[0] / DUR_MAX) * 100, to = (p.months[1] / DUR_MAX) * 100;
      return '<div class="fpop-prod fpop-prod--' + id + '">' +
        '<span class="fpop-prod__img"><img src="' + p.img + '" alt="' + p.name + '" loading="lazy"><i class="fpop-prod__swatch"></i></span>' +
        '<div class="fpop-prod__body"><b dir="ltr">' + p.name + '</b><span>' + p.depth + '</span></div>' +
        '<div class="fpop-dur"><div class="fpop-dur__head"><span>' + L.duration + '</span><b>' + L.months(p.months[0], p.months[1]) + '</b></div>' +
        '<div class="fpop-dur__track"><span class="fpop-dur__fill" style="left:' + from + '%;right:' + (100 - to) + '%"></span></div>' +
        '<div class="fpop-dur__scale"><i>0</i><i>6</i><i>12</i><i>18</i><i>' + L.scaleEnd + '</i></div></div>' +
      '</div>';
    }).join('');
  };

  var markRegions = function (cls, key) {
    regions.forEach(function (r) { r.classList.toggle(cls, r.dataset.region === key); });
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
    points.forEach(function (p) { p.classList.remove('is-on'); p.setAttribute('aria-expanded', 'false'); });
    activePoint = btn;
    btn.classList.add('is-on');
    btn.setAttribute('aria-expanded', 'true');
    markRegions('is-on', btn.dataset.point);
    renderPop(btn.dataset.point);
    pop.hidden = false;
    placePop(btn);
    requestAnimationFrame(function () {
      pop.classList.add('is-open');
      if (isSheet()) pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  };

  points.forEach(function (btn) {
    btn.addEventListener('click', function (e) { e.stopPropagation(); openPop(btn); });
    var preview = function () { if (!activePoint) markRegions('is-hover', btn.dataset.point); };
    var clear = function () { markRegions('is-hover', null); };
    btn.addEventListener('mouseenter', preview);
    btn.addEventListener('mouseleave', clear);
    btn.addEventListener('focus', preview);
    btn.addEventListener('blur', clear);
  });
  popClose.addEventListener('click', function () { closePop(true); });
  pop.addEventListener('click', function (e) { e.stopPropagation(); });
  document.addEventListener('click', function () { closePop(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Esc') closePop(true); });
  window.addEventListener('resize', function () { if (activePoint) placePop(activePoint); }, { passive: true });
})();

/* ReMedium compare grid: on phones the product header row sticks under the site header, whose height
   depends on the viewport, so it is measured rather than hard-coded. */
(function () {
  'use strict';
  var grid = document.querySelector('.cmpg'), header = document.querySelector('.site-header');
  if (!grid || !header) return;
  var set = function () { grid.style.setProperty('--hdr', header.offsetHeight + 'px'); };
  set();
  window.addEventListener('resize', set, { passive: true });
})();

/* Quality & supply chain page: the four-slide "quality management" slider ([data-qslider]).
   The track is native scroll-snap, so a swipe works with no JS; this adds the arrows, dots, the counter
   and keyboard arrows. Scroll positions are measured against the first slide, which makes the same
   arithmetic work in RTL (where scrollLeft runs negative) and LTR. No autoplay. */
(function () {
  'use strict';
  var IS_RTL = (document.documentElement.dir || '').toLowerCase() === 'rtl';
  Array.prototype.forEach.call(document.querySelectorAll('[data-qslider]'), function (root) {
    var track = root.querySelector('.qslider__track');
    var slides = track ? Array.prototype.slice.call(track.querySelectorAll('.qslider__slide')) : [];
    if (slides.length < 2) return;
    var dots = Array.prototype.slice.call(root.querySelectorAll('.qslider__dot'));
    var count = root.querySelector('.qslider__count b');
    var cur = 0, syncing = null;
    var offset = function (i) { return slides[i].offsetLeft - slides[0].offsetLeft; };
    var show = function (i) {
      cur = i;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      dots.forEach(function (d, k) {
        d.classList.toggle('is-active', k === cur);
        d.setAttribute('aria-selected', k === cur ? 'true' : 'false');
      });
      if (count) count.textContent = (cur < 9 ? '0' : '') + (cur + 1);
    };
    var go = function (n, smooth) {
      var i = (n + slides.length) % slides.length;
      track.scrollTo({ left: offset(i), behavior: smooth === false ? 'auto' : 'smooth' });
      show(i);
    };
    /* a swipe or a scrollbar drag moves the track without us: follow it (nearest slide to the scroll position) */
    track.addEventListener('scroll', function () {
      clearTimeout(syncing);
      syncing = setTimeout(function () {
        var x = track.scrollLeft, best = 0, dist = Infinity;
        slides.forEach(function (_, i) { var d = Math.abs(offset(i) - x); if (d < dist) { dist = d; best = i; } });
        if (best !== cur) show(best);
      }, 80);
    }, { passive: true });
    Array.prototype.forEach.call(root.querySelectorAll('.qslider__arrow'), function (b) {
      b.addEventListener('click', function () { go(cur + parseInt(b.getAttribute('data-dir'), 10)); });
    });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    track.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var fwd = (e.key === 'ArrowRight') !== IS_RTL;
      go(cur + (fwd ? 1 : -1));
      e.preventDefault();
    });
    window.addEventListener('resize', function () { track.scrollTo({ left: offset(cur), behavior: 'auto' }); }, { passive: true });
    show(0);
  });
})();
