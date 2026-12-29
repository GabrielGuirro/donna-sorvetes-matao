/* Donna Sorvetes · Matão/SP — interações
   Lista (Ituzinhos, picolés, potes e açaí: botões "+ Minha lista", quantidade, total e gaveta flutuante),
   horário de funcionamento, avaliações do Google, ano do rodapé e reveals por seção. */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var canObserve = 'IntersectionObserver' in window;
  var toArray = function (list) { return Array.prototype.slice.call(list); };

  /* ======================================================================
     1. LISTA (Ituzinhos, picolés, potes e açaí) + BOTÃO FLUTUANTE / GAVETA
     ====================================================================== */
  var addBtns = toArray(document.querySelectorAll('[data-add-sabor]'));
  var countEl = document.querySelector('[data-count]');
  var listEl = document.querySelector('[data-list]');
  var emptyEl = document.querySelector('[data-drawer-empty]');
  var statusEl = document.querySelector('[data-status]');
  var copyBtn = document.querySelector('[data-copy]');
  var clearBtn = document.querySelector('[data-clear]');
  var badgeEl = document.querySelector('[data-list-badge]');
  var badgeNum = document.querySelector('[data-list-badge-num]');
  var fabBtn = document.querySelector('[data-list-open]');
  var drawerEl = document.querySelector('[data-drawer]');
  var totalRowEl = document.querySelector('[data-totalrow]');
  var totalEl = document.querySelector('[data-total]');
  var EMPTY_COUNT = 'Nenhum item escolhido ainda.';
  var MAX_QTY = 99;
  var STORE_KEY = 'donna-lista-v1';

  var labelOf = function (btn) {
    return (btn.getAttribute('data-rotulo') || btn.getAttribute('data-add-sabor') || '').trim();
  };
  var unitsText = function (n) {
    return n + (n === 1 ? ' unidade' : ' unidades');
  };
  var brl = function (cents) {
    var reais = Math.floor(cents / 100);
    var cent = cents % 100;
    var s = String(reais);
    if (s.length > 3) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return 'R$ ' + s + ',' + (cent < 10 ? '0' : '') + cent;
  };
  var priceCentsFrom = function (text) {
    var m = String(text || '').replace(/\s/g, '').match(/R\$([\d.]+),(\d{2})/);
    if (!m) return 0;
    return parseInt(m[1].replace(/\./g, ''), 10) * 100 + parseInt(m[2], 10);
  };

  var entries = [];
  var byKey = Object.create(null);

  var applyEntry = function (e) {
    var n = e.qty;
    e.btn.setAttribute('aria-pressed', n > 0 ? 'true' : 'false');
    e.btn.hidden = n > 0;
    e.stepper.hidden = n === 0;
    if (!n) return;
    e.num.textContent = String(n);
    e.plus.disabled = n >= MAX_QTY;
    e.minus.setAttribute('aria-label', n === 1
      ? 'Remover ' + e.label + ' da lista'
      : 'Diminuir a quantidade de ' + e.label + ' na lista');
    e.plus.setAttribute('aria-label', 'Aumentar a quantidade de ' + e.label + ' na lista');
  };

  var setQty = function (e, n) {
    e.qty = Math.max(0, Math.min(MAX_QTY, n));
    applyEntry(e);
  };

  var pickedItems = function () {
    return entries.filter(function (e) { return e.qty > 0; });
  };
  var totalUnits = function (items) {
    return items.reduce(function (sum, e) { return sum + e.qty; }, 0);
  };
  /* o valor de cada item vem do selo de preço do próprio cartão (ex.: "R$ 2,75", "R$ 80,00") */
  var totalCents = function (items) {
    return items.reduce(function (sum, e) { return sum + e.price * e.qty; }, 0);
  };
  var setStatus = function (msg) {
    if (statusEl) statusEl.textContent = msg;
  };
  /* a lista fica guardada no navegador (localStorage) para sobreviver ao recarregar a página */
  var readStore = function () {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      return data && data.v === 1 && data.qty && typeof data.qty === 'object' ? data.qty : null;
    } catch (err) {
      return null;
    }
  };
  var writeStore = function (items) {
    try {
      if (!items.length) {
        window.localStorage.removeItem(STORE_KEY);
        return;
      }
      var qtyMap = {};
      items.forEach(function (e) { qtyMap[e.key] = e.qty; });
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, qty: qtyMap }));
    } catch (err) { /* sem armazenamento: a lista vale só para esta visita */ }
  };

  /* cada cartão: o botão "+ Minha lista" dá lugar a um seletor − 1 + quando o item entra na lista */
  addBtns.forEach(function (btn) {
    var key = btn.getAttribute('data-add-sabor') || '';
    var label = labelOf(btn);
    var card = btn.closest ? btn.closest('.card') : null;
    var img = card ? card.querySelector('.card__img') : null;
    var thumb = img ? (img.getAttribute('src') || '') : '';
    var priceEl = card ? card.querySelector('.card__price') : null;
    var price = priceEl ? priceCentsFrom(priceEl.textContent) : 0;
    var stepper = document.createElement('div');
    stepper.className = 'chip-qty';
    stepper.hidden = true;
    stepper.setAttribute('role', 'group');
    stepper.setAttribute('aria-label', 'Quantidade de ' + label + ' na lista');
    var minus = document.createElement('button');
    minus.type = 'button';
    minus.className = 'chip-qty__btn';
    minus.setAttribute('data-chip-minus', '');
    minus.textContent = '−';
    var num = document.createElement('span');
    num.className = 'chip-qty__num';
    num.setAttribute('data-chip-num', '');
    num.textContent = '1';
    var plus = document.createElement('button');
    plus.type = 'button';
    plus.className = 'chip-qty__btn';
    plus.setAttribute('data-chip-plus', '');
    plus.textContent = '+';
    stepper.appendChild(minus);
    stepper.appendChild(num);
    stepper.appendChild(plus);
    btn.parentNode.insertBefore(stepper, btn.nextSibling);

    var entry = { key: key, label: label, thumb: thumb, price: price, qty: 0, btn: btn, stepper: stepper, minus: minus, num: num, plus: plus };
    entries.push(entry);
    byKey[key] = entry;

    btn.addEventListener('click', function () {
      setQty(entry, 1);
      sync(false);
      entry.plus.focus();
    });
    minus.addEventListener('click', function () {
      var had = entry.qty;
      setQty(entry, had - 1);
      sync(false);
      (had <= 1 ? entry.btn : entry.minus).focus();
    });
    plus.addEventListener('click', function () {
      setQty(entry, entry.qty + 1);
      sync(false);
      (entry.plus.disabled ? entry.minus : entry.plus).focus();
    });
  });

  var sync = function (keepStatus) {
    var items = pickedItems();
    var n = items.length;
    var units = totalUnits(items);
    var total = totalCents(items);
    writeStore(items);
    if (countEl) {
      countEl.textContent = n === 0
        ? EMPTY_COUNT
        : (n === 1 ? '1 item escolhido' : n + ' itens escolhidos') +
          (units > n ? ' · ' + unitsText(units) + ' no total.' : '.');
    }
    if (totalRowEl) totalRowEl.hidden = n === 0;
    if (totalEl) totalEl.textContent = brl(total);
    if (badgeEl && badgeNum) {
      badgeNum.textContent = String(units);
      badgeEl.hidden = units === 0;
    }
    if (fabBtn) {
      fabBtn.setAttribute('aria-label', units === 0
        ? 'Abrir sua lista'
        : 'Abrir sua lista (' + unitsText(units) + (n > 1 ? ' em ' + n + ' itens' : '') + ')');
    }
    if (listEl) {
      listEl.textContent = '';
      listEl.hidden = n === 0;
      items.forEach(function (e) {
        var li = document.createElement('li');
        li.className = 'ditem';
        li.setAttribute('data-key', e.key);
        var thumb = document.createElement('span');
        thumb.className = 'ditem__thumb';
        thumb.setAttribute('aria-hidden', 'true');
        if (e.thumb) thumb.style.backgroundImage = 'url("' + e.thumb.replace(/"/g, '%22') + '")';
        var main = document.createElement('div');
        main.className = 'ditem__main';
        var top = document.createElement('div');
        top.className = 'ditem__top';
        var names = document.createElement('div');
        names.className = 'ditem__names';
        var name = document.createElement('p');
        name.className = 'ditem__name';
        name.textContent = e.label;
        names.appendChild(name);
        if (e.price > 0) {
          var unit = document.createElement('p');
          unit.className = 'ditem__unit';
          unit.textContent = brl(e.price) + ' cada';
          names.appendChild(unit);
        }
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'ditem__remove';
        remove.setAttribute('data-list-remove', '');
        remove.setAttribute('aria-label', 'Remover ' + e.label + ' da lista');
        remove.textContent = '×';
        top.appendChild(names);
        top.appendChild(remove);
        var bottom = document.createElement('div');
        bottom.className = 'ditem__bottom';
        var qtyBox = document.createElement('span');
        qtyBox.className = 'qty';
        qtyBox.setAttribute('role', 'group');
        qtyBox.setAttribute('aria-label', 'Quantidade de ' + e.label);
        var minus = document.createElement('button');
        minus.type = 'button';
        minus.className = 'qty__btn';
        minus.setAttribute('data-list-minus', '');
        minus.setAttribute('aria-label', e.qty === 1
          ? 'Remover ' + e.label + ' da lista'
          : 'Diminuir a quantidade de ' + e.label + ' na lista');
        minus.textContent = '−';
        var num = document.createElement('span');
        num.className = 'qty__num';
        num.textContent = String(e.qty);
        var plus = document.createElement('button');
        plus.type = 'button';
        plus.className = 'qty__btn';
        plus.setAttribute('data-list-plus', '');
        plus.setAttribute('aria-label', 'Aumentar a quantidade de ' + e.label + ' na lista');
        plus.disabled = e.qty >= MAX_QTY;
        plus.textContent = '+';
        qtyBox.appendChild(minus);
        qtyBox.appendChild(num);
        qtyBox.appendChild(plus);
        bottom.appendChild(qtyBox);
        if (e.price > 0) {
          var subtotal = document.createElement('span');
          subtotal.className = 'ditem__subtotal';
          subtotal.setAttribute('data-subtotal', '');
          subtotal.textContent = brl(e.price * e.qty);
          bottom.appendChild(subtotal);
        }
        main.appendChild(top);
        main.appendChild(bottom);
        li.appendChild(thumb);
        li.appendChild(main);
        listEl.appendChild(li);
      });
    }
    if (emptyEl) emptyEl.hidden = n > 0;
    if (copyBtn) copyBtn.disabled = n === 0;
    if (clearBtn) clearBtn.disabled = n === 0;
    if (!keepStatus) setStatus('');
  };

  /* quantidade e remoção dentro da gaveta "Sua lista" */
  if (listEl) {
    listEl.addEventListener('click', function (ev) {
      var target = ev.target;
      var btn = target && target.closest ? target.closest('button') : null;
      if (!btn || !listEl.contains(btn)) return;
      var isPlus = btn.hasAttribute('data-list-plus');
      var isMinus = btn.hasAttribute('data-list-minus');
      var isRemove = btn.hasAttribute('data-list-remove');
      if (!isPlus && !isMinus && !isRemove) return;
      var row = btn.closest('.ditem');
      var e = row ? byKey[row.getAttribute('data-key')] : null;
      if (!e) return;
      setQty(e, isRemove ? 0 : e.qty + (isPlus ? 1 : -1));
      sync(false);
      /* devolve o foco ao mesmo controle (ou ao primeiro que sobrou, se o item saiu da lista) */
      var rows = listEl.querySelectorAll('.ditem');
      var next = null;
      if (!isRemove && e.qty > 0) {
        for (var i = 0; i < rows.length; i++) {
          if (rows[i].getAttribute('data-key') === e.key) {
            next = rows[i].querySelector(isPlus ? '[data-list-plus]' : '[data-list-minus]');
            break;
          }
        }
      }
      if (!next && rows.length) next = rows[0].querySelector('[data-list-minus]');
      if (!next && drawerEl) next = drawerEl.querySelector('.drawer__close');
      if (next) next.focus();
    });
  }

  var legacyCopy = function (text) {
    try {
      var ta = document.createElement('textarea');
      ta.className = 'copy-buf';
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var items = pickedItems();
      if (!items.length) return;
      var units = totalUnits(items);
      var total = totalCents(items);
      var text = 'Minha lista na Donna Sorvetes (' + unitsText(units) + '): ' +
        items.map(function (e) { return e.qty + 'x ' + e.label; }).join(', ') +
        (total > 0 ? '. Total: ' + brl(total) + '.' : '.');
      var done = function (ok) {
        setStatus(ok
          ? 'Lista copiada. Confirme sabores e valores com a loja.'
          : 'Não deu para copiar sozinho. Confira a lista e anote os itens.');
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
      } else {
        done(legacyCopy(text));
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      entries.forEach(function (e) { setQty(e, 0); });
      sync(true);
      setStatus('Lista limpa.');
    });
  }

  /* gaveta flutuante: abrir/fechar, Esc, foco preso no painel e rolagem travada */
  (function () {
    if (!drawerEl || !fabBtn) return;
    var panel = drawerEl.querySelector('.drawer__panel');
    if (!panel) return;
    var focusables = function () {
      return toArray(panel.querySelectorAll('button:not([disabled]), a[href]'))
        .filter(function (el) { return !el.hidden && el.getClientRects().length > 0; });
    };
    var openDrawer = function () {
      drawerEl.hidden = false;
      html.classList.add('is-locked');
      fabBtn.setAttribute('aria-expanded', 'true');
      setStatus('');
      var close = panel.querySelector('.drawer__close');
      (close || panel).focus();
    };
    var closeDrawer = function () {
      if (drawerEl.hidden) return;
      drawerEl.hidden = true;
      html.classList.remove('is-locked');
      fabBtn.setAttribute('aria-expanded', 'false');
      fabBtn.focus();
    };
    fabBtn.setAttribute('aria-expanded', 'false');
    fabBtn.addEventListener('click', openDrawer);
    drawerEl.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest('[data-drawer-close]')) closeDrawer();
    });
    document.addEventListener('keydown', function (ev) {
      if (drawerEl.hidden) return;
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        ev.preventDefault();
        closeDrawer();
        return;
      }
      if (ev.key === 'Tab') {
        var f = focusables();
        if (!f.length) { ev.preventDefault(); panel.focus(); return; }
        var first = f[0];
        var last = f[f.length - 1];
        var active = document.activeElement;
        if (ev.shiftKey && (active === first || active === panel)) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && active === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    });
  })();

  /* recupera a lista guardada no navegador (ignora chaves desconhecidas e quantidades inválidas) */
  (function restoreList() {
    var saved = readStore();
    if (!saved) return;
    Object.keys(saved).forEach(function (key) {
      var n = parseInt(saved[key], 10);
      var e = byKey[key];
      if (e && isFinite(n) && n >= 1) setQty(e, n);
    });
  })();

  sync(true);

  /* ======================================================================
     2. ANO DO COPYRIGHT NO RODAPÉ
     ====================================================================== */
  var yearEls = toArray(document.querySelectorAll('[data-year]'));
  if (yearEls.length) {
    var thisYear = String(new Date().getFullYear());
    yearEls.forEach(function (el) { el.textContent = thisYear; });
  }

  /* ======================================================================
     3. HORÁRIO DE FUNCIONAMENTO (Google)
     Aberto/fechado calculado no navegador, no fuso da loja (America/Sao_Paulo).
     ====================================================================== */
  var WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var SHORT_DAY = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
  var DAY_MIN = 24 * 60;
  var WEEK_MIN = 7 * DAY_MIN;
  var pad2 = function (v) { return (v < 10 ? '0' : '') + v; };
  var timeFrom = function (minutes) {
    var m = ((minutes % DAY_MIN) + DAY_MIN) % DAY_MIN;
    return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
  };
  var nowInZone = function (tz) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      var get = function (type) {
        var p = parts.find(function (x) { return x.type === type; });
        return p ? p.value : '';
      };
      var day = WEEKDAY[get('weekday')];
      if (day === undefined) return null;
      var hour = Number(get('hour')) % 24;
      return { day: day, minutes: day * DAY_MIN + hour * 60 + Number(get('minute')) };
    } catch (err) {
      return null;
    }
  };
  var currentStatus = function (periods, now) {
    if (!periods.length) return null;
    var spans = periods.map(function (p) {
      var open = p.open.day * DAY_MIN + p.open.hour * 60 + p.open.minute;
      var close = p.close.day * DAY_MIN + p.close.hour * 60 + p.close.minute;
      if (close <= open) close += WEEK_MIN;
      return { open: open, close: close };
    });
    var cur = spans.find(function (s) {
      return (now.minutes >= s.open && now.minutes < s.close) ||
        (now.minutes + WEEK_MIN >= s.open && now.minutes + WEEK_MIN < s.close);
    });
    if (cur) return { state: 'open', text: 'Aberto · fecha às ' + timeFrom(cur.close) };
    var future = [];
    spans.forEach(function (s) { future.push(s.open, s.open + WEEK_MIN); });
    future = future.filter(function (o) { return o > now.minutes; }).sort(function (a, b) { return a - b; });
    if (!future.length) return null;
    var next = future[0];
    var day = Math.floor((next % WEEK_MIN) / DAY_MIN);
    return { state: 'closed', text: 'Fechado · abre ' + SHORT_DAY[day] + ' às ' + timeFrom(next) };
  };
  toArray(document.querySelectorAll('[data-hours]')).forEach(function (root) {
    var periods = [];
    try { periods = JSON.parse(root.getAttribute('data-periods') || '[]'); } catch (err) { periods = []; }
    var statusEl = root.querySelector('[data-hours-status]');
    var now = nowInZone(root.getAttribute('data-tz') || 'America/Sao_Paulo');
    if (!periods.length || !now) return;
    var st = currentStatus(periods, now);
    if (st && statusEl) {
      statusEl.textContent = st.text;
      statusEl.setAttribute('data-state', st.state);
    }
    toArray(root.querySelectorAll('[data-day]')).forEach(function (row) {
      if (Number(row.getAttribute('data-day')) === now.day) row.setAttribute('data-today', '');
    });
  });

  /* ======================================================================
     4. AVALIAÇÕES DO GOOGLE
     Lidas de assets/js/google-data.js (nenhuma chamada de API no navegador).
     Sem dados, a seção continua oculta e o <noscript> mostra o resumo.
     ====================================================================== */
  var googleData = window.DONNA_GOOGLE;
  var reviewsRoot = document.querySelector('[data-reviews]');
  if (googleData && reviewsRoot && Number(googleData.rating) > 0) {
    var minRating = Number(googleData.minRating) || 0;
    var googleReviews = (Array.isArray(googleData.reviews) ? googleData.reviews : []).filter(function (r) {
      return r && Number(r.rating) >= minRating && String(r.text || '').trim().length > 0;
    });
    if (googleReviews.length) {
      var mapsUrl = googleData.mapsUrl || 'https://www.google.com/maps';
      var fmt1 = function (n) { return Number(n).toFixed(1).replace('.', ','); };
      var gradeLabel = googleData.rating >= 4.5 ? 'Excelente' : googleData.rating >= 3.5 ? 'Muito bom' : 'Bom';
      var svgNS = 'http://www.w3.org/2000/svg';

      var makeStars = function (value, label) {
        var wrap = document.createElement('span');
        wrap.className = 'stars';
        wrap.setAttribute('role', 'img');
        wrap.setAttribute('aria-label', label);
        for (var i = 1; i <= 5; i++) {
          var star = document.createElement('span');
          star.className = 'star';
          var fill = document.createElement('span');
          fill.className = 'star__fill';
          var pct = Math.max(0, Math.min(1, value - i + 1));
          fill.style.width = Math.round(pct * 100) + '%';
          star.appendChild(fill);
          wrap.appendChild(star);
        }
        return wrap;
      };
      var googleMark = function (size) {
        var svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 48 48');
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        [
          ['#EA4335', 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z'],
          ['#4285F4', 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z'],
          ['#FBBC05', 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19Z'],
          ['#34A853', 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z']
        ].forEach(function (d) {
          var path = document.createElementNS(svgNS, 'path');
          path.setAttribute('fill', d[0]);
          path.setAttribute('d', d[1]);
          svg.appendChild(path);
        });
        return svg;
      };

      /* resumo: nota, estrelas, total e link para o Google */
      var summaryEl = reviewsRoot.querySelector('[data-reviews-summary]');
      if (summaryEl) {
        summaryEl.textContent = '';
        var grade = document.createElement('p');
        grade.className = 'reviews__grade';
        grade.textContent = gradeLabel;
        summaryEl.appendChild(grade);
        summaryEl.appendChild(makeStars(googleData.rating, 'Média ' + fmt1(googleData.rating) + ' de 5 estrelas'));
        var count = document.createElement('p');
        count.className = 'reviews__count';
        count.appendChild(document.createTextNode('Com base em '));
        var totalStrong = document.createElement('strong');
        totalStrong.textContent = String(googleData.total);
        count.appendChild(totalStrong);
        count.appendChild(document.createTextNode(googleData.total === 1 ? ' avaliação' : ' avaliações'));
        summaryEl.appendChild(count);
        var brand = document.createElement('a');
        brand.className = 'reviews__brand';
        brand.href = mapsUrl;
        brand.target = '_blank';
        brand.rel = 'noopener noreferrer';
        brand.setAttribute('aria-label', 'Ver o perfil da Donna Sorvetes no Google (abre em nova aba)');
        brand.appendChild(googleMark(22));
        var brandText = document.createElement('span');
        brandText.className = 'reviews__brand-text';
        brandText.textContent = 'Google';
        brand.appendChild(brandText);
        summaryEl.appendChild(brand);
      }

      /* cartões de avaliação */
      var reviewsListEl = reviewsRoot.querySelector('[data-reviews-list]');
      if (reviewsListEl) {
        reviewsListEl.textContent = '';
        googleReviews.forEach(function (r, index) {
          var li = document.createElement('li');
          li.className = 'review';
          var head = document.createElement('div');
          head.className = 'review__head';
          var avatar = document.createElement('span');
          avatar.className = 'review__avatar review__avatar--' + (index % 4);
          avatar.setAttribute('aria-hidden', 'true');
          avatar.textContent = String(r.authorName || '?').trim().charAt(0);
          var who = document.createElement('div');
          who.className = 'review__who';
          var name = document.createElement('p');
          name.className = 'review__name';
          name.textContent = r.authorName;
          who.appendChild(name);
          if (r.relativeTime) {
            var time = document.createElement('p');
            time.className = 'review__time';
            time.textContent = r.relativeTime;
            who.appendChild(time);
          }
          var gmark = document.createElement('span');
          gmark.className = 'review__g';
          gmark.setAttribute('aria-hidden', 'true');
          head.appendChild(avatar);
          head.appendChild(who);
          head.appendChild(gmark);
          li.appendChild(head);
          li.appendChild(makeStars(Number(r.rating), r.rating + ' de 5 estrelas'));
          var text = document.createElement('p');
          text.className = 'review__text';
          text.textContent = r.text;
          li.appendChild(text);
          if (String(r.text).trim().length > 140) {
            text.classList.add('is-clamped');
            var more = document.createElement('button');
            more.type = 'button';
            more.className = 'review__more';
            more.textContent = 'Leia mais';
            more.setAttribute('aria-expanded', 'false');
            more.addEventListener('click', function () {
              var open = text.classList.toggle('is-open');
              more.textContent = open ? 'Leia menos' : 'Leia mais';
              more.setAttribute('aria-expanded', open ? 'true' : 'false');
            });
            li.appendChild(more);
          }
          reviewsListEl.appendChild(li);
        });

        /* carrossel: setas rolam o trilho (scroll-snap); no celular, arrasta com o dedo */
        var trackEl = reviewsRoot.querySelector('[data-reviews-track]');
        var prevBtn = reviewsRoot.querySelector('[data-reviews-prev]');
        var nextBtn = reviewsRoot.querySelector('[data-reviews-next]');
        if (trackEl && prevBtn && nextBtn) {
          var navStep = function () {
            var card = trackEl.querySelector('.review');
            return (card ? card.getBoundingClientRect().width : 300) + 16;
          };
          var syncNav = function () {
            var max = trackEl.scrollWidth - trackEl.clientWidth;
            prevBtn.disabled = trackEl.scrollLeft <= 2;
            nextBtn.disabled = max <= 2 || trackEl.scrollLeft >= max - 2;
          };
          prevBtn.addEventListener('click', function () {
            trackEl.scrollBy({ left: -navStep(), behavior: reduceMotion ? 'auto' : 'smooth' });
          });
          nextBtn.addEventListener('click', function () {
            trackEl.scrollBy({ left: navStep(), behavior: reduceMotion ? 'auto' : 'smooth' });
          });
          trackEl.addEventListener('scroll', syncNav, { passive: true });
          window.addEventListener('resize', syncNav);
          syncNav();
        }
      }
      reviewsRoot.hidden = false;
    }
  }

  /* ======================================================================
     5. REVEALS POR SEÇÃO
     Só esconde conteúdo se o IntersectionObserver existir e o movimento
     for permitido; sem JS ou com movimento reduzido tudo já está visível.
     ====================================================================== */
  var reveals = toArray(document.querySelectorAll('.reveal'));
  if (reveals.length && canObserve && !reduceMotion) {
    html.classList.add('js-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    reveals.forEach(function (el) { io.observe(el); });

    /* rede de segurança: se algo não cruzou o observador, aparece depois */
    window.setTimeout(function () {
      reveals.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
      });
    }, 2500);
  }
})();
