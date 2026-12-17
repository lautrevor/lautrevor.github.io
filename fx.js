// Pixel effects for the whole site: starfield, page wipe, scroll-in, click bursts, title glitch.
// Everything turns off for people who ask their system for reduced motion.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAL = ['#ffb454', '#8affb0', '#b9a6ff', '#ff7a6b', '#7fe0ff', '#ff9ec4', '#ffd87a'];

  var css = document.createElement('style');
  css.textContent =
    '#fx-sky{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;image-rendering:pixelated}' +
    '#root{position:relative;z-index:1}' +
    '#fx-scan{position:fixed;inset:0;z-index:2;pointer-events:none;background:repeating-linear-gradient(to bottom,rgba(0,0,0,.07) 0 1px,transparent 1px 3px)}' +
    '#fx-wipe{position:fixed;inset:0;z-index:50;pointer-events:none;display:grid;grid-template-columns:repeat(16,1fr);grid-auto-rows:1fr}' +
    '#fx-wipe i{background:#14121f;opacity:1;transition:opacity 0ms}' +
    '#fx-wipe i.off{opacity:0}' +
    '.fx-in{opacity:0}' +
    '.fx-shown{animation:fxUp .45s steps(5) both}' +
    '@keyframes fxUp{0%{opacity:0;transform:translateY(18px)}100%{opacity:1;transform:none}}' +
    '.fx-glitch{animation:fxGlitch .6s steps(6) 1}' +
    '@keyframes fxGlitch{0%{text-shadow:3px 0 #ff7a6b,-3px 0 #7fe0ff;transform:translateX(-2px)}33%{text-shadow:-3px 0 #ff7a6b,3px 0 #7fe0ff;transform:translateX(2px)}66%{text-shadow:2px 0 #ffb454,-2px 0 #8affb0}100%{text-shadow:none;transform:none}}' +
    'h1:hover{animation:fxGlitch .5s steps(5) 1}' +
    '.fx-bit{position:fixed;width:6px;height:6px;z-index:60;pointer-events:none}' +
    'button:active,a:active{transform:translateY(2px)}' +
    '@media (prefers-reduced-motion: reduce){.fx-in{opacity:1}.fx-shown,.fx-glitch,h1:hover{animation:none}button:active,a:active{transform:none}}';
  document.head.appendChild(css);


  // ---- One type system: pixel font for headings, buttons, nav and big numbers; Inter for everything else ----
  css.textContent +=
    '.t-px{font-family:"Jersey 10",monospace!important;font-weight:400!important;letter-spacing:.02em}' +
    '[style*="Jersey"],.t-px,.dlg-lab,.fc-go,.scene-tag,.fx-stat b,.fx-tape span,.fx-mini-say,.w-tap{font-size-adjust:cap-height .7;font-synthesis:none}' +
    '.t-body,.t-eyebrow{font-size-adjust:none}' +
    '.t-body{font-family:Inter,sans-serif!important;font-weight:600!important;letter-spacing:.02em}' +
    '.t-eyebrow{font-family:Inter,sans-serif!important;font-weight:600!important;text-transform:uppercase;letter-spacing:.08em;font-size:13px!important}';
  function typeset() {
    var root = document.getElementById('root'); if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('*'), function (el) {
      if (el.closest('svg') || el.classList.contains('t-px')) return;
      var tag = el.tagName, cs = getComputedStyle(el), size = parseFloat(cs.fontSize);
      var px = /Jersey/.test(el.getAttribute('style') || '');
      var buttonish = tag === 'BUTTON' || (tag === 'A' && (el.closest('nav') || /background:|border: ?\d/.test(el.getAttribute('style') || '')));
      if (buttonish && !el.closest('.walker') && !el.classList.contains('watch') && !el.classList.contains('fx-mini')) el.classList.add('fx-btn');
      if (/^H[1-4]$/.test(tag) || buttonish) { el.classList.add('t-px'); return; }
      if (!px) return;
      if (el.closest('button')) return;
      if (size >= 26) { el.classList.add('t-px'); return; }
      el.classList.add(size <= 16 ? 't-eyebrow' : 't-body');
    });
  }
  typeset();

  // ---- Shared look: RPG dialogue box for step captions, pixel hover on buttons ----
  css.textContent +=
    '.dlg{position:relative;display:grid;margin-top:16px;background:#0f0d1a;border:4px solid #f2eefc;box-shadow:inset 0 0 0 3px #4a4270,6px 6px 0 rgba(74,66,112,.6);padding:16px 22px 24px;color:#f2eefc;font-family:Inter,sans-serif;font-weight:400;font-size:17px;line-height:1.55;cursor:default}' +
    '.dlg-gap,.dlg-live{grid-area:1/1;display:flex;flex-direction:column;gap:6px;min-width:0}' +
    '.dlg-gap{visibility:hidden}' +
    '.dlg-lab{font-family:"Jersey 10",monospace;font-weight:400;font-size:19px;color:#ffc56b;letter-spacing:.02em}' +
    '.dlg-lab span{color:#8a85a3;font-size:14px;margin-left:6px}' +
    '.dlg-body{display:grid}.dlg-src,.dlg-type{grid-area:1/1}' +
    '.dlg.typing .dlg-src{color:transparent}' +
    '.dlg-arrow{position:absolute;right:12px;bottom:6px;font-size:12px;color:#ffb454;animation:dlgBob .8s steps(2) infinite}' +
    '@keyframes dlgBob{50%{transform:translateY(3px)}}' +
    '.fx-btn{transition:transform .12s steps(2),box-shadow .12s steps(2)}' +
    '.fx-btn:hover{transform:translate(-2px,-2px);box-shadow:4px 4px 0 #4a4270}' +
    '.fx-btn:active{transform:translate(1px,1px);box-shadow:none}' +
    '@media (prefers-reduced-motion: reduce){.dlg-arrow{animation:none}.fx-btn,.fx-btn:hover,.fx-btn:active{transition:none;transform:none}}';

  // Let the sky show through the page's own dark background.
  var page = document.querySelector('#root > div');
  if (page) page.style.background = 'transparent';

  // ---- Starfield with the odd shooting star ----
  var sky = document.createElement('canvas');
  sky.id = 'fx-sky';
  document.body.insertBefore(sky, document.body.firstChild);
  var ctx = sky.getContext('2d'), stars = [], shoot = null, W = 0, H = 0, S = 3;
  function size() {
    W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S);
    sky.width = W; sky.height = H;
    stars = [];
    for (var i = 0; i < Math.round(W * H / 700); i++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random() < 0.15 ? 2 : 1,
        c: Math.random() < 0.2 ? PAL[i % PAL.length] : '#4a4270', t: Math.random() * 6 });
    }
  }
  function draw(time) {
    ctx.fillStyle = '#14121f'; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!reduce) { s.y += 0.02 * s.z; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }
      var on = reduce || Math.sin(time / 700 + s.t) > -0.6;
      if (on) { ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.z, s.z); }
    }
    if (!reduce) {
      if (!shoot && Math.random() < 0.003) shoot = { x: Math.random() * W * 0.6, y: Math.random() * H * 0.4, l: 0 };
      if (shoot) {
        for (var k = 0; k < 6; k++) {
          ctx.fillStyle = k === 0 ? '#f2eefc' : '#7fe0ff';
          ctx.globalAlpha = 1 - k / 6;
          ctx.fillRect(Math.round(shoot.x - k * 2), Math.round(shoot.y - k), 2, 1);
        }
        ctx.globalAlpha = 1;
        shoot.x += 2; shoot.y += 1; shoot.l++;
        if (shoot.l > 60) shoot = null;
      }
    }
  }
  size(); draw(0);
  addEventListener('resize', function () { size(); draw(performance.now()); });
  if (!reduce) {
    (function loop(t) { if (!document.hidden) draw(t); requestAnimationFrame(loop); })(0);
  }

  // ---- Faint CRT scanlines ----
  var scan = document.createElement('div');
  scan.id = 'fx-scan';
  document.body.appendChild(scan);

  // ---- Solid top bar that stays put while you scroll ----
  var nav = document.querySelector('#root nav[aria-label="Pages"]');
  if (nav && nav.parentElement) {
    var bar = nav.parentElement;
    bar.classList.add('fx-bar');
    if (bar.parentElement) bar.parentElement.style.paddingTop = '0';
  }
  css.textContent +=
    'html,body{overflow-x:clip}' +
    'a,button,[role=button]{-webkit-tap-highlight-color:transparent}' +
    'a:focus:not(:focus-visible),button:focus:not(:focus-visible){outline:none}' +
    '.fx-bar{position:sticky;top:0;z-index:60;padding:14px 0}' +
    '.fx-bar::before{content:"";position:absolute;top:0;bottom:0;left:50%;width:100vw;transform:translateX(-50%);background:#14121f;border-bottom:4px solid #4a4270;box-shadow:0 4px 0 rgba(0,0,0,.35);z-index:-1}' +
    '@media (max-width: 640px){.fx-bar{padding:8px 0;row-gap:4px!important}.fx-bar>a:first-child{font-size:22px!important}.fx-bar nav{flex-wrap:nowrap!important;overflow-x:auto;width:100%;scrollbar-width:none}.fx-bar nav::-webkit-scrollbar{display:none}.fx-bar nav a{flex:0 0 auto;padding:8px 10px!important;font-size:17px!important}}';

  // ---- Results tiles, charts and caution tape on project pages ----
  css.textContent +=
    '.fx-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px}' +
    '.fx-stat{display:flex;flex-direction:column;gap:6px;border:4px solid #4a4270;background:#1d1933;padding:14px 16px;box-shadow:5px 5px 0 rgba(74,66,112,.6);min-width:0}' +
    '.fx-stat b{font-family:"Jersey 10",monospace;font-weight:400;font-size:44px;line-height:1}' +
    '.fx-stat span{font-size:15px;line-height:1.35;color:#bdb7d4}' +
    '.fx-figs{display:flex;flex-direction:column;gap:24px;margin-top:12px}' +
    '.fx-fig{margin:0;display:flex;flex-direction:column;gap:10px}' +
    '.fx-fig img{display:block;width:100%;height:auto;border:4px solid #4a4270;background:#1d1933}' +
    '.fx-fig figcaption{font-size:17px;line-height:1.45}' +
    '.fx-fig figcaption span{display:block;margin-top:4px;font-size:14px;color:#8a85a3}' +
    '.fx-tape{position:relative;display:flex;align-items:center;justify-content:center;height:34px;background:repeating-linear-gradient(-45deg,#ffd000 0 14px,#14121f 14px 28px);border-top:3px solid #14121f;border-bottom:3px solid #14121f;box-shadow:0 4px 0 rgba(0,0,0,.35);pointer-events:none;user-select:none}' +
    '.fx-tape span{background:#ffd000;color:#14121f;border:3px solid #14121f;padding:0 12px;font-family:"Jersey 10",monospace;font-size:18px;line-height:22px;letter-spacing:.14em;white-space:nowrap}' +
    '.fx-tape-page{transform:rotate(-1deg);margin:-8px -6px 0}' +
    '.cart .fx-tape{margin:-20px -20px 2px;height:28px}.cart .fx-tape span{font-size:15px;line-height:18px}';

  // ---- Mini Trevor walks along one box. Poke him and he falls over and cries. ----
  var mbox = document.querySelector('#root [data-mini]');
  if (mbox) {
    // Mini Trevor sits on the top edge of one box, swinging his legs. Poke him and he falls over and cries, then climbs back up.
    css.textContent +=
      '.fx-mini{position:absolute;bottom:calc(100% - 9px);right:18px;z-index:5;width:30px;height:42px;padding:0;background:none;border:0;cursor:pointer}' +
      '.fx-mini::before{content:"";position:absolute;inset:-8px -8px -4px}' +
      '.fx-mini svg{display:block;overflow:visible}' +
      '.fx-mini .sa,.fx-mini .sb{transform-box:fill-box;transform-origin:50% 0}' +
      '.fx-mini .sa{animation:fxSwing 1s steps(2) infinite}.fx-mini .sb{animation:fxSwing 1s steps(2) -.5s infinite}' +
      '.fx-mini .eye{animation:fxBlink 4s steps(1) infinite}' +
      '.fx-mini .ow,.fx-mini .tear{display:none}' +
      '.fx-mini-body{display:block;transform-origin:50% 100%;transition:transform .45s steps(4)}' +
      '.fx-mini.hurt .sa,.fx-mini.hurt .sb,.fx-mini.hurt .eye{animation:none}' +
      '.fx-mini.hurt .ow{display:inline}' +
      '.fx-mini.down .fx-mini-body{transform:translate(-4px,22px) rotate(-90deg)}' +
      '.fx-mini.down .tear{display:inline;animation:fxTear .6s steps(3) infinite}' +
      '.fx-mini-say{position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%);display:none;padding:0 8px;background:#f2eefc;color:#14121f;border:3px solid #14121f;font-family:"Jersey 10",monospace;font-size:20px;line-height:24px;white-space:nowrap;pointer-events:none}' +
      '.fx-mini-say::after{content:"";position:absolute;left:50%;top:100%;width:6px;height:6px;margin-left:-3px;background:#14121f}' +
      '.fx-mini.say .fx-mini-say{display:block}' +
      '@keyframes fxSwing{0%{transform:rotate(18deg)}50%{transform:rotate(-18deg)}}' +
      '@keyframes fxBlink{0%,94%{opacity:1}95%,100%{opacity:0}}' +
      '@keyframes fxTear{0%{transform:translateY(0)}100%{transform:translateY(3px);opacity:.2}}' +
      '@media (max-width: 600px){.fx-mini{right:10px}}' +
      '@media (prefers-reduced-motion: reduce){.fx-mini .sa,.fx-mini .sb,.fx-mini .eye,.fx-mini.down .tear{animation:none}.fx-mini-body{transition:none}}';
    if (getComputedStyle(mbox).position === 'static') mbox.style.position = 'relative';
    var R = function (x, y, w, h, c, k) { return '<rect' + (k ? ' class="' + k + '"' : '') + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; };
    var mini = document.createElement('button');
    mini.type = 'button';
    mini.className = 'fx-mini';
    mini.setAttribute('aria-label', 'Poke mini Trevor');
    mini.innerHTML = '<span class="fx-mini-say" aria-hidden="true">Ouch!</span><span class="fx-mini-body"><svg viewBox="0 0 10 14" width="30" height="42" shape-rendering="crispEdges" aria-hidden="true">' +
      R(2, 0, 6, 2, '#241823') + R(1, 1, 2, 3, '#241823') + R(8, 1, 1, 2, '#241823') +
      R(3, 2, 5, 4, '#f2bd92') + R(4, 3, 1, 1, '#14121f', 'eye') + R(7, 3, 1, 1, '#14121f', 'eye') + R(5, 5, 2, 1, '#8a2f3b', 'ow') +
      R(4, 4, 1, 1, '#7fe0ff', 'tear') + R(7, 4, 1, 1, '#7fe0ff', 'tear') +
      R(2, 6, 6, 4, '#3c3c49') + R(4, 6, 2, 1, '#fff4f6') + R(1, 6, 1, 3, '#3c3c49') + R(8, 6, 1, 3, '#3c3c49') + R(1, 9, 1, 1, '#f2bd92') + R(8, 9, 1, 1, '#f2bd92') +
      R(2, 10, 6, 1, '#1a1a20') +
      '<g class="sa">' + R(3, 11, 1, 2, '#1a1a20') + R(2, 13, 2, 1, '#fff4f6') + '</g>' +
      '<g class="sb">' + R(6, 11, 1, 2, '#1a1a20') + R(6, 13, 2, 1, '#fff4f6') + '</g>' +
      '</svg></span>';
    mbox.appendChild(mini);
    var busy = false;
    mini.addEventListener('click', function () {
      if (busy) return; busy = true;
      mini.classList.add('hurt', 'say');
      setTimeout(function () { mini.classList.add('down'); }, 600);
      setTimeout(function () { mini.classList.remove('say'); }, 1800);
      setTimeout(function () { mini.classList.remove('down'); }, 4200);
      setTimeout(function () { mini.classList.remove('hurt'); busy = false; }, 4700);
    });
  }

  // ---- Copy-to-clipboard buttons (the email address on Contact) ----
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy]'); if (!b) return;
    var text = b.getAttribute('data-copy'), lab = b.querySelector('[data-copy-label]');
    function done(ok) { if (!lab) return; lab.textContent = ok ? 'Copied!' : 'Select it'; setTimeout(function () { lab.textContent = 'Copy'; }, 1600); }
    function legacy() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (x) {} ta.remove(); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, legacy);
    else legacy();
  });

  if (reduce) return;

  // ---- Pixel wipe in on load, out on internal links ----
  var wipe = document.createElement('div');
  wipe.id = 'fx-wipe';
  var cells = [];
  for (var i = 0; i < 16 * 10; i++) { var c = document.createElement('i'); wipe.appendChild(c); cells.push(c); }
  document.body.appendChild(wipe);
  wipe.style.gridTemplateRows = 'repeat(10,1fr)';
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // The wipe only covers the page below the top bar, so the bar never flickers between pages.
  function under() { var b = document.querySelector('.fx-bar'); wipe.style.top = b ? Math.max(0, Math.round(b.getBoundingClientRect().bottom)) + 'px' : '0'; }
  under();
  function run(show, done) {
    under();
    var order = shuffle(cells), n = 0, per = Math.ceil(order.length / 8);
    var id = setInterval(function () {
      order.slice(n, n + per).forEach(function (c) { c.classList.toggle('off', !show); });
      n += per;
      if (n >= order.length) { clearInterval(id); if (done) done(); }
    }, 35);
  }
  requestAnimationFrame(function () { run(false); });
  addEventListener('pageshow', function (e) { if (e.persisted) cells.forEach(function (c) { c.classList.add('off'); }); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank') return;
    var href = a.getAttribute('href');
    if (!/^[\w-]+\.html(#.*)?$/.test(href)) return;
    e.preventDefault();
    wipe.style.pointerEvents = 'auto';
    run(true, function () { location.href = href; });
  });

  // ---- Click bursts ----
  document.addEventListener('pointerdown', function (e) {
    var t = e.target.closest && e.target.closest('a,button');
    if (!t) return;
    for (var i = 0; i < 10; i++) {
      var b = document.createElement('div');
      b.className = 'fx-bit';
      b.style.left = (e.clientX - 3) + 'px'; b.style.top = (e.clientY - 3) + 'px';
      b.style.background = PAL[i % PAL.length];
      document.body.appendChild(b);
      var ang = (Math.PI * 2 * i) / 10, d = 28 + Math.random() * 22;
      var anim = b.animate([
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: 'translate(' + Math.round(Math.cos(ang) * d / 3) * 3 + 'px,' + Math.round(Math.sin(ang) * d / 3) * 3 + 'px)', opacity: 0 }
      ], { duration: 420, easing: 'steps(6)' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(b);
    }
  });

  // ---- Title glitch on load ----
  var h1 = document.querySelector('h1');
  if (h1) { h1.classList.add('fx-glitch'); setTimeout(function () { h1.classList.remove('fx-glitch'); }, 700); }

  // ---- Step captions type out like a game's dialogue box. Click the box to skip. ----
  Array.prototype.forEach.call(document.querySelectorAll('.dlg'), function (box) {
    var src = box.querySelector('.dlg-src'); if (!src) return;
    var body = document.createElement('span'); body.className = 'dlg-body';
    src.parentNode.insertBefore(body, src); body.appendChild(src);
    var out = document.createElement('span'); out.className = 'dlg-type'; out.setAttribute('aria-hidden', 'true'); body.appendChild(out);
    var timer = null, last = src.textContent;
    function stop() { clearInterval(timer); box.classList.remove('typing'); out.textContent = ''; }
    new MutationObserver(function () {
      var full = src.textContent; if (full === last) return; last = full;
      clearInterval(timer); var i = 0; box.classList.add('typing'); out.textContent = '';
      timer = setInterval(function () { i += 2; out.textContent = full.slice(0, i); if (i >= full.length) stop(); }, 16);
    }).observe(src, { characterData: true, childList: true, subtree: true });
    box.addEventListener('click', stop);
  });

  // ---- Panels marked fx-replay flash in again whenever their text changes ----
  Array.prototype.forEach.call(document.querySelectorAll('.fx-replay'), function (el) {
    new MutationObserver(function () {
      el.classList.remove('fx-pop'); void el.offsetWidth; el.classList.add('fx-pop');
    }).observe(el, { characterData: true, childList: true, subtree: true });
  });

  // ---- Big numbers on cards count up like a score the first time they show ----
  var nums = [];
  Array.prototype.forEach.call(document.querySelectorAll('#root .pop *, #root .cart *, #root .fx-stat *'), function (el) {
    if (el.children.length || el.closest('svg')) return;
    var t = el.textContent.trim(), m = t.match(/^(\d[\d,]*(?:\.\d+)?)([^\d\s]{0,2})$/);
    if (!m || parseFloat(getComputedStyle(el).fontSize) < 26) return;
    if ('IntersectionObserver' in window) el.textContent = '0' + (m[2] || '');
    nums.push({ el: el, end: parseFloat(m[1].replace(/,/g, '')), comma: m[1].indexOf(',') >= 0, dec: (m[1].split('.')[1] || '').length, suf: m[2], text: t });
  });
  if (nums.length && 'IntersectionObserver' in window) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return; nio.unobserve(en.target);
        var n = nums.filter(function (x) { return x.el === en.target; })[0], k = 0;
        var id = setInterval(function () {
          k++; var v = n.end * k / 12;
          var s = n.dec ? v.toFixed(n.dec) : String(Math.round(v));
          if (n.comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          n.el.textContent = k >= 12 ? n.text : s + n.suf;
          if (k >= 12) clearInterval(id);
        }, 45);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { nio.observe(n.el); });
  }

  // ---- Blocks step in as they scroll into view ----
  if (!('IntersectionObserver' in window)) return;
  var picks = document.querySelectorAll('#root section, #root article, #root .pop, #root .cart');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.remove('fx-in'); en.target.classList.add('fx-shown');
      io.unobserve(en.target);
      en.target.addEventListener('animationend', function () { en.target.classList.remove('fx-shown'); }, { once: true });
    });
  }, { threshold: 0.12 });
  Array.prototype.forEach.call(picks, function (el) {
    if (el.parentElement && el.parentElement.closest('section, article, .pop, .cart')) return;
    if (el.offsetParent === null) return;
    el.classList.add('fx-in'); io.observe(el);
  });
})();
