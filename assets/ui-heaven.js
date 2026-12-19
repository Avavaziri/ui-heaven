/* UI heaven: ten high-craft transitions. No dependencies. Works without it: every control still does its plain job. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  var clamp = function (v, m) { return Math.max(-m, Math.min(m, v)); };
  var each = function (root, sel, fn) {
    var list = [];
    if (root.matches && root.matches(sel)) list.push(root);
    list.push.apply(list, root.querySelectorAll(sel));
    list.forEach(function (el) {
      var key = 'uh' + sel.replace(/[^a-z]/gi, '');
      if (el[key]) return;
      el[key] = true;
      fn(el);
    });
  };
  var wrapLabel = function (el) {
    var label = el.querySelector(':scope > .uh-label');
    if (!label) {
      label = document.createElement('span');
      label.className = 'uh-label';
      while (el.firstChild) label.appendChild(el.firstChild);
      el.appendChild(label);
    }
    var fill = document.createElement('span');
    fill.className = 'uh-fill';
    fill.setAttribute('aria-hidden', 'true');
    el.insertBefore(fill, label);
    return { label: label, fill: fill, html: label.innerHTML };
  };
  var emit = function (el, name, detail) {
    el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail || {} }));
  };

  /* 2 Hold to confirm. On completion: submits its form, or follows its link, or fires uh:confirm. */
  function hold(el) {
    var ms = parseInt(el.getAttribute('data-uh-hold'), 10) || 1200;
    var doneText = el.getAttribute('data-uh-done');
    var p = wrapLabel(el), start = 0, raf = 0, timer = 0, held = false, done = false, passClick = false;
    if (!el.hasAttribute('aria-description')) el.setAttribute('aria-description', 'Press and hold to confirm');
    function finish() {
      if (done) return;
      cancelAnimationFrame(raf);
      p.fill.style.width = '100%';
      done = true;
      el.classList.add('uh-done');
      if (doneText) p.label.textContent = doneText;
      emit(el, 'uh:confirm');
      passClick = true;
      if (el.form && el.type !== 'button') {
        if (el.form.requestSubmit) el.form.requestSubmit(el); else el.form.submit();
      } else if (el.href) {
        location.href = el.href;
      }
      passClick = false;
      setTimeout(reset, 2400);
    }
    function step(t) {
      var k = Math.min(1, (t - start) / ms);
      p.fill.style.width = k * 100 + '%';
      if (k < 1) raf = requestAnimationFrame(step);
    }
    function go(e) {
      if (done || held || el.disabled) return;
      if (e && e.button) return;
      held = true;
      p.fill.style.transition = 'none';
      start = performance.now();
      raf = requestAnimationFrame(step);
      timer = setTimeout(finish, ms);
    }
    function stop() {
      held = false;
      if (done) return;
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      p.fill.style.transition = 'width .25s';
      p.fill.style.width = '0';
    }
    function reset() {
      done = false;
      el.classList.remove('uh-done');
      p.fill.style.transition = 'width .25s';
      p.fill.style.width = '0';
      p.label.innerHTML = p.html;
    }
    el.addEventListener('click', function (e) { if (!passClick) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    el.addEventListener('pointerdown', go);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, stop); });
    el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(); } });
    el.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') stop(); });
    el.addEventListener('contextmenu', function (e) { if (held) e.preventDefault(); });
  }

  /* 3 Magnetic button. Off on touch screens and with reduced motion. */
  function magnetic(el) {
    if (reduce || coarse) return;
    var reach = parseInt(el.getAttribute('data-uh-magnetic'), 10) || 80;
    var pull = 0.3;
    document.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var cur = (el.style.translate || '0px 0px').split(' ').map(parseFloat);
      var cx = r.left + r.width / 2 - (cur[0] || 0), cy = r.top + r.height / 2 - (cur[1] || 0);
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var near = Math.abs(dx) < r.width / 2 + reach && Math.abs(dy) < r.height / 2 + reach;
      el.style.translate = near ? clamp(dx * pull, 24) + 'px ' + clamp(dy * pull, 16) + 'px' : '';
    }, { passive: true });
  }

  /* 4 Tap pill glide. The active child is the one with aria-selected, aria-current, aria-pressed or .is-active. */
  function pills(el) {
    var pill = document.createElement('span');
    pill.className = 'uh-pill';
    pill.setAttribute('aria-hidden', 'true');
    el.insertBefore(pill, el.firstChild);
    var items = function () { return Array.prototype.filter.call(el.children, function (c) { return c !== pill; }); };
    // data-uh-pills="line": an underline glides instead of a filled pill (tabs that are underlined already).
    var line = el.getAttribute('data-uh-pills') === 'line';
    var current = function (x) { return x && x.getAttribute('aria-current') && x.getAttribute('aria-current') !== 'false'; };
    var isActive = function (c) {
      return c.getAttribute('aria-selected') === 'true' || c.getAttribute('aria-pressed') === 'true' || current(c) ||
        current(c.querySelector(':scope > [aria-current]')) || c.classList.contains('is-active') || c.classList.contains('is-open');
    };
    function place(c, instant) {
      if (!c) return;
      items().forEach(function (x) { x.classList.toggle('uh-active', x === c); });
      if (instant) pill.style.transition = 'none';
      pill.style.width = c.offsetWidth + 'px';
      if (line) {
        pill.style.translate = c.offsetLeft + 'px ' + (c.offsetTop + c.offsetHeight - pill.offsetHeight) + 'px';
      } else {
        pill.style.translate = c.offsetLeft + 'px ' + c.offsetTop + 'px';
        pill.style.height = c.offsetHeight + 'px';
      }
      if (instant) { void pill.offsetWidth; pill.style.transition = ''; }
    }
    el.addEventListener('click', function (e) {
      var c = items().filter(function (x) { return x.contains(e.target); })[0];
      if (!c || c.disabled) return;
      if (c.tagName === 'BUTTON') {
        items().forEach(function (x) {
          if (x.hasAttribute('aria-selected')) x.setAttribute('aria-selected', x === c);
          else if (x.tagName === 'BUTTON') x.setAttribute('aria-pressed', x === c);
        });
      }
      place(c);
      emit(el, 'uh:select', { item: c });
    });
    place(items().filter(isActive)[0] || items()[0], true);
    el.classList.add('uh-pills-on');
    if (window.ResizeObserver) new ResizeObserver(function () { place(el.querySelector('.uh-active'), true); }).observe(el);
  }

  /* 5 Skeleton handoff. Call UIHeaven.handoff(el) when the real content is in, or give data-uh-src to fetch it. */
  function skeleton(el) {
    var real = el.querySelector(':scope > .uh-real');
    if (!real) return;
    if (!el.querySelector(':scope > .uh-skel')) {
      var n = parseInt(el.getAttribute('data-uh-rows'), 10) || Math.max(3, real.children.length) || 3;
      var sk = document.createElement('div');
      sk.className = 'uh-skel';
      sk.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < n; i++) {
        var bar = document.createElement('i');
        bar.style.width = [82, 64, 74, 56, 70][i % 5] + '%';
        sk.appendChild(bar);
      }
      el.insertBefore(sk, real);
    }
    var src = el.getAttribute('data-uh-src');
    if (src) {
      el.setAttribute('data-uh-loading', '');
      el.setAttribute('aria-busy', 'true');
      fetch(src, { credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.text() : Promise.reject(r.status); })
        .then(function (html) { real.innerHTML = html; handoff(el); })
        .catch(function () { handoff(el); });
    } else if (el.hasAttribute('data-uh-loading')) {
      el.setAttribute('aria-busy', 'true');
    }
  }
  function handoff(el) {
    var real = el.querySelector(':scope > .uh-real');
    if (real) Array.prototype.forEach.call(real.children, function (c, i) { c.style.setProperty('--uh-i', Math.min(i, 8)); });
    void el.offsetWidth;
    el.removeAttribute('data-uh-loading');
    el.removeAttribute('aria-busy');
  }
  // For content swapped in by the project's own code: its children fade up one after another.
  function reveal(el) {
    if (!el || reduce) return;
    Array.prototype.forEach.call(el.children, function (c, i) { c.style.setProperty('--uh-i', Math.min(i, 8)); });
    el.classList.add('uh-reveal');
  }

  /* 6 Button to progress. Plain form submit: creeps to 90% until the next page. Script: UIHeaven.progress(btn, promise).
     A download link (<a href data-uh-progress>): fetched, then saved under the server's file name. If the answer is
     not a file (an error page, a sign-in redirect), the link is followed as normal. */
  function download(href) {
    return fetch(href, { credentials: 'same-origin' }).then(function (res) {
      var type = res.headers.get('Content-Type') || '';
      if (!res.ok || res.redirected || /text\/html/i.test(type)) throw new Error('not a file');
      var cd = res.headers.get('Content-Disposition') || '';
      var m = /filename\*=UTF-8''([^;]+)/i.exec(cd) || /filename="([^"]+)"/i.exec(cd) || /filename=([^;]+)/i.exec(cd);
      var name = m ? decodeURIComponent(m[1].trim()) : (href.split('/').pop().split('?')[0] || 'download');
      return res.blob().then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      });
    });
  }
  function progressInit(el) {
    el.uhParts = wrapLabel(el);
    if (el.tagName === 'A' && el.href && window.fetch && window.URL && URL.createObjectURL) {
      el.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (el.classList.contains('uh-busy')) return;
        var href = el.href;
        run(el, download(href)).catch(function () { location.href = href; });
      });
    } else if (el.form && el.type !== 'button') {
      el.form.addEventListener('submit', function (e) {
        if (e.defaultPrevented || e.submitter !== el) return;
        run(el, null);
      });
    }
  }
  function run(el, promise) {
    var p = el.uhParts || (el.uhParts = wrapLabel(el));
    if (el.classList.contains('uh-busy')) return promise;
    var keepW = el.offsetWidth;
    el.style.width = keepW + 'px';
    el.classList.add('uh-busy');
    el.setAttribute('aria-busy', 'true');
    p.fill.style.transition = 'none';
    p.fill.style.width = '0';
    void p.fill.offsetWidth;
    p.fill.style.transition = 'width 8s cubic-bezier(.1,.6,.3,1)';
    setTimeout(function () { p.fill.style.width = '90%'; }, 300);
    if (!promise) return null;
    var end = function (ok) {
      p.fill.style.transition = 'width .3s';
      p.fill.style.width = '100%';
      setTimeout(function () {
        el.classList.remove('uh-busy');
        el.removeAttribute('aria-busy');
        if (ok) {
          el.classList.add('uh-done');
          p.label.textContent = el.getAttribute('data-uh-done') || 'Done';
        } else {
          p.fill.style.width = '0';
          p.label.textContent = el.getAttribute('data-uh-failed') || 'Try again';
        }
        setTimeout(function () {
          el.classList.remove('uh-done');
          p.fill.style.width = '0';
          p.label.innerHTML = p.html;
          el.style.width = '';
        }, 2200);
      }, 350);
    };
    return Promise.resolve(promise).then(function (v) { end(true); return v; }, function (err) { end(false); throw err; });
  }

  /* 7 Origin aware menu. The menu grows out of the corner nearest its button and flips up when there is no room below. */
  var openMenu = null;
  function closeMenu(focusBack) {
    if (!openMenu) return;
    var m = openMenu.menu, t = openMenu.trigger;
    m.classList.remove('uh-open');
    t.setAttribute('aria-expanded', 'false');
    setTimeout(function () { if (!m.classList.contains('uh-open')) m.hidden = true; }, reduce ? 0 : 200);
    if (focusBack) t.focus();
    openMenu = null;
  }
  function menuTrigger(t) {
    var m = document.getElementById(t.getAttribute('data-uh-menu-for'));
    if (!m) return;
    t.setAttribute('aria-haspopup', 'true');
    t.setAttribute('aria-expanded', 'false');
    t.setAttribute('aria-controls', m.id);
    t.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (openMenu && openMenu.menu === m) { closeMenu(); return; }
      closeMenu();
      originFrom(m, t, true);
      t.setAttribute('aria-expanded', 'true');
      openMenu = { menu: m, trigger: t };
      var first = m.querySelector('a,button,[tabindex]');
      if (first && e.detail === 0) first.focus();
    });
  }
  // Which corner of the shown panel m is nearest its trigger t: { up, right } and the CSS transform-origin.
  // placed: m already sits where it will open (a panel the project positions itself), so read where it is.
  function origin(m, t, placed) {
    var host = m.offsetParent || document.body;
    var hr = host.getBoundingClientRect(), tr = t.getBoundingClientRect();
    var mh = m.offsetHeight, mw = m.offsetWidth, right, up;
    if (placed) {
      var mr = m.getBoundingClientRect();
      right = mr.left + mr.width / 2 < tr.left + tr.width / 2;
      up = mr.top + mr.height / 2 < tr.top + tr.height / 2;
    } else {
      right = tr.left + tr.width / 2 > hr.left + hr.width / 2;
      if (right && tr.right - mw < 8) right = false;
      else if (!right && tr.left + mw > window.innerWidth - 8) right = true;
      up = tr.bottom + mh + 8 > window.innerHeight && tr.top - mh - 8 > 0;
    }
    return { up: up, right: right, host: hr, trigger: tr, height: mh, width: mw, css: (up ? 'bottom ' : 'top ') + (right ? 'right' : 'left') };
  }
  function originFrom(m, t, place) {
    m.hidden = false;
    m.classList.remove('uh-open');
    m.style.transition = 'none';
    var o = origin(m, t, place === false), hr = o.host, tr = o.trigger;
    if (place !== false) {
      m.style.top = (o.up ? tr.top - hr.top - o.height - 4 : tr.bottom - hr.top + 4) + 'px';
      m.style.left = (o.right ? tr.right - hr.left - o.width : tr.left - hr.left) + 'px';
    }
    m.style.transformOrigin = o.css;
    void m.offsetWidth;
    m.style.transition = '';
    requestAnimationFrame(function () { m.classList.add('uh-open'); });
  }
  document.addEventListener('click', function (e) {
    if (openMenu && (!openMenu.menu.contains(e.target) || e.target.closest('a,button'))) closeMenu();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });

  /* 8 Search expand. Opens on click or focus, closes on Escape or blur when empty. Optional data-uh-key="/" shortcut. */
  function search(el) {
    var input = el.querySelector('input');
    var btn = el.querySelector('button');
    if (!input) return;
    var open = function () { el.classList.add('uh-open'); };
    var shut = function () { if (!input.value) el.classList.remove('uh-open'); };
    if (input.value) open();
    // A click anywhere on the closed box (its icon, its padding) opens it.
    el.addEventListener('click', function (e) {
      if (el.classList.contains('uh-open') || e.target === input || (btn && btn.contains(e.target))) return;
      open(); input.focus();
    });
    if (btn) btn.addEventListener('click', function (e) {
      if (!el.classList.contains('uh-open') || !input.value) { e.preventDefault(); open(); input.focus(); }
    });
    input.addEventListener('focus', open);
    input.addEventListener('blur', function () { setTimeout(function () { if (!el.contains(document.activeElement)) shut(); }, 0); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { input.value = ''; input.blur(); shut(); } });
    var key = el.getAttribute('data-uh-key');
    if (key) document.addEventListener('keydown', function (e) {
      var tag = (document.activeElement || {}).tagName;
      if (e.key === key && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' &&
          !(document.activeElement && document.activeElement.isContentEditable) && !document.querySelector('dialog[open]')) {
        e.preventDefault(); open(); input.focus();
      }
    });
  }

  /* 9 Velocity tilt. Uses the separate rotate and translate properties, so it sits on top of a drag library's transform. */
  function tilt(el) {
    if (reduce) return;
    var drag = el.getAttribute('data-uh-tilt') === 'drag';
    var max = 22, x = 0, y = 0, rot = 0, vx = 0, lx = 0, ly = 0, lt = 0, down = false, raf = 0;
    function loop() {
      if (!down && drag) { x *= 0.85; y *= 0.85; }
      vx *= 0.85;
      rot += (clamp(vx * 1.6, max) - rot) * 0.25;
      el.style.rotate = rot.toFixed(2) + 'deg';
      if (drag) el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      if (down || Math.abs(rot) > 0.2 || Math.abs(x) + Math.abs(y) > 0.5) raf = requestAnimationFrame(loop);
      else { raf = 0; el.style.rotate = ''; if (drag) el.style.translate = ''; }
    }
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      down = true;
      el.classList.add('uh-dragging');
      if (drag) el.setPointerCapture(e.pointerId);
      lx = e.clientX; ly = e.clientY; lt = performance.now();
      if (!raf) raf = requestAnimationFrame(loop);
    });
    (drag ? el : document).addEventListener('pointermove', function (e) {
      if (!down) return;
      var t = performance.now(), dx = e.clientX - lx, dy = e.clientY - ly;
      if (drag) { x = clamp(x + dx, 90); y = clamp(y + dy, 40); }
      vx = dx / Math.max(1, t - lt) * 16;
      lx = e.clientX; ly = e.clientY; lt = t;
    });
    ['pointerup', 'pointercancel'].forEach(function (n) {
      (drag ? el : document).addEventListener(n, function () { down = false; el.classList.remove('uh-dragging'); });
    });
  }

  /* 10 Liquid heart. Fires uh:change with { on }. */
  var heartPath = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
  var heartN = 0;
  function heart(el) {
    var id = 'uh-heart-clip-' + (++heartN);
    if (!el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', 'false');
    if (!el.hasAttribute('type') && el.tagName === 'BUTTON') el.type = 'button';
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<defs><clipPath id="' + id + '"><path d="' + heartPath + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + ')"><g class="uh-liq"><path class="uh-wave" fill="var(--uh-heart)" d="M-24 2q3-2 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0V26H-24z"/></g></g>' +
      '<path d="' + heartPath + '" fill="none" stroke="var(--uh-heart)" stroke-width="1.6"/>';
    el.insertBefore(svg, el.firstChild);
    el.addEventListener('click', function () {
      var on = el.getAttribute('aria-pressed') !== 'true';
      el.setAttribute('aria-pressed', on);
      el.classList.remove('uh-pop');
      void el.offsetWidth;
      if (!reduce) el.classList.add('uh-pop');
      emit(el, 'uh:change', { on: on });
    });
  }

  function init(root) {
    root = root || document;
    each(root, '[data-uh-hold]', hold);
    each(root, '[data-uh-magnetic]', magnetic);
    each(root, '[data-uh-pills]', pills);
    each(root, '[data-uh-skeleton]', skeleton);
    each(root, '[data-uh-progress]', progressInit);
    each(root, '[data-uh-menu-for]', menuTrigger);
    each(root, '[data-uh-search]', search);
    each(root, '[data-uh-tilt]', tilt);
    each(root, '[data-uh-heart]', heart);
  }

  window.UIHeaven = { init: init, handoff: handoff, reveal: reveal, progress: run, origin: function (m, t) { return origin(m, t, true).css; }, originFrom: originFrom, closeMenu: closeMenu };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
})();
