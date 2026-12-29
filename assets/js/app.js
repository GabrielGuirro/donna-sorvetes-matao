/* Donna Sorvetes · Matão/SP — interações
   Lista de Ituzinhos (botões "+ Minha lista" dos cartões + copiar/limpar) e reveals por seção. */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var canObserve = 'IntersectionObserver' in window;
  var toArray = function (list) { return Array.prototype.slice.call(list); };

  /* ======================================================================
     1. LISTA DE ITUZINHOS
     ====================================================================== */
  var addBtns = toArray(document.querySelectorAll('[data-add-sabor]'));
  var countEl = document.querySelector('[data-count]');
  var listEl = document.querySelector('[data-list]');
  var statusEl = document.querySelector('[data-status]');
  var copyBtn = document.querySelector('[data-copy]');
  var clearBtn = document.querySelector('[data-clear]');
  var EMPTY_COUNT = 'Nenhum sabor escolhido ainda.';
  var EMPTY_LIST = 'Os sabores que você marcar nos cartões aparecem aqui, prontos para copiar ou mostrar no celular.';

  var isOn = function (btn) { return btn.getAttribute('aria-pressed') === 'true'; };
  var labelOf = function (btn) {
    return (btn.getAttribute('data-rotulo') || btn.getAttribute('data-add-sabor') || '').trim();
  };
  var chosen = function () {
    return addBtns.filter(isOn).map(labelOf);
  };
  var setStatus = function (msg) {
    if (statusEl) statusEl.textContent = msg;
  };
  var sync = function (keepStatus) {
    var items = chosen();
    var n = items.length;
    if (countEl) {
      countEl.textContent = n === 0
        ? EMPTY_COUNT
        : (n === 1 ? '1 sabor escolhido.' : n + ' sabores escolhidos.');
    }
    if (listEl) {
      listEl.textContent = n === 0 ? EMPTY_LIST : items.join(' · ');
      listEl.classList.toggle('is-empty', n === 0);
    }
    if (copyBtn) copyBtn.disabled = n === 0;
    if (clearBtn) clearBtn.disabled = n === 0;
    if (!keepStatus) setStatus('');
  };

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

  addBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.setAttribute('aria-pressed', isOn(btn) ? 'false' : 'true');
      sync(false);
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var items = chosen();
      if (!items.length) return;
      var text = 'Minha lista de Ituzinhos na Donna: ' + items.join(', ') + '.';
      var selectList = function () {
        try {
          var range = document.createRange();
          range.selectNodeContents(listEl);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        } catch (err) { /* seleção é só um extra */ }
      };
      var done = function (ok) {
        if (ok) {
          setStatus('Lista copiada. Confirme sabores e valores com a loja.');
          return;
        }
        selectList();
        setStatus('Não deu para copiar sozinho. O texto da lista ficou selecionado: copie ou anote.');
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
      addBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      sync(true);
      setStatus('Lista limpa.');
    });
  }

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
    if (cur) return { state: 'open', text: 'Aberto agora · fecha às ' + timeFrom(cur.close) };
    var future = [];
    spans.forEach(function (s) { future.push(s.open, s.open + WEEK_MIN); });
    future = future.filter(function (o) { return o > now.minutes; }).sort(function (a, b) { return a - b; });
    if (!future.length) return null;
    var next = future[0];
    var day = Math.floor((next % WEEK_MIN) / DAY_MIN);
    return { state: 'closed', text: 'Fechado agora · abre ' + SHORT_DAY[day] + ' às ' + timeFrom(next) };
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
