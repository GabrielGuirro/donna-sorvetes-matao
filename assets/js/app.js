/* Donna Sorvetes Matão/SP — interações da vitrine
   Abas do showcase, acordeão "Como comprar", lista de Ituzinhos e reveals. */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var canObserve = 'IntersectionObserver' in window;

  /* ======================================================================
     1. SHOWCASE — abas Ituzinhos / Potes / Picolés
     ====================================================================== */
  var showcase = document.querySelector('[data-showcase]');
  if (showcase) {
    var PRODUCTS = {
      ituzinhos: {
        img: 'assets/img/showcase-ituzinhos.jpg',
        alt: 'Mão segurando um Ituzinho de iogurte com frutas vermelhas diante do freezer da Donna',
        title: 'Ituzinhos',
        desc: 'Pequenos, coloridos e cheios de sabor: os Ituzinhos são o ponto forte da Donna. Frutas, cremosos e recheados saem do freezer direto para o seu copo.',
        a1: { href: '#lista', text: 'Montar minha lista' },
        a2: { href: '#cardapio', text: 'Ver sabores' }
      },
      potes: {
        img: 'assets/img/showcase-potes.jpg',
        alt: 'Potes de açaí, chocolate e chocolate branco da Donna sobre a bancada, com picolés embalados na frente',
        title: 'Potes para levar',
        desc: 'Potes de 2 L, 3 L e 5 L na geladeira: açaí, chocolate, chocolate branco, ninho trufado e outros sabores para levar para casa. A disponibilidade varia por lote.',
        a1: { href: '#como-comprar', text: 'Como comprar' },
        a2: { href: '#cardapio', text: 'Ver tamanhos e sabores' }
      },
      picoles: {
        img: 'assets/img/showcase-picoles.jpg',
        alt: 'Mão com esmalte roxo segurando um picolé de chocolate da Donna diante da parede amarela com a marca',
        title: 'Picolés e Totale',
        desc: 'Picolés de frutas, cremosos e recheados, além da linha Totale, com casquinha grossa e recheio. Sabores do dia: confirme com a loja.',
        a1: { href: '#cardapio', text: 'Ver sabores' },
        a2: { href: '#como-comprar', text: 'Como comprar' }
      }
    };

    var tablist = showcase.querySelector('[role="tablist"]');
    var tabs = Array.prototype.slice.call(showcase.querySelectorAll('[data-tab]'));
    var fig = showcase.querySelector('[data-showcase-fig]');
    var img = showcase.querySelector('[data-showcase-img]');
    var panel = showcase.querySelector('#showcase-panel');
    var titleEl = showcase.querySelector('[data-showcase-title]');
    var descEl = showcase.querySelector('[data-showcase-desc]');
    var a1El = showcase.querySelector('[data-showcase-a1]');
    var a2El = showcase.querySelector('[data-showcase-a2]');
    var swapTimer = 0;
    var swapCount = 0;

    var applyProduct = function (tab) {
      var key = tab.getAttribute('data-tab');
      var d = PRODUCTS[key];
      if (!d) return;
      img.src = d.img;
      img.alt = d.alt;
      titleEl.textContent = d.title;
      descEl.textContent = d.desc;
      a1El.href = d.a1.href;
      a1El.textContent = d.a1.text;
      a2El.href = d.a2.href;
      a2El.textContent = d.a2.text;
      panel.setAttribute('aria-labelledby', tab.id);
    };

    var selectTab = function (tab, focusTab) {
      var key = tab.getAttribute('data-tab');
      var current = showcase.querySelector('[data-tab][aria-selected="true"]');
      if (!PRODUCTS[key]) return;
      if (focusTab) tab.focus();
      if (current === tab) return;
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      window.clearTimeout(swapTimer);
      if (reduceMotion) {
        applyProduct(tab);
        return;
      }
      swapCount += 1;
      window.clearTimeout(swapTimer);
      showcase.classList.add('is-swapping');
      swapTimer = window.setTimeout(function () {
        applyProduct(tab);
        showcase.classList.remove('is-swapping');
      }, 190);
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
    });

    if (tablist) {
      tablist.addEventListener('keydown', function (e) {
        var k = e.key;
        var idx = tabs.indexOf(document.activeElement);
        if (idx < 0) return;
        var next = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') next = (idx + 1) % tabs.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') next = (idx - 1 + tabs.length) % tabs.length;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = tabs.length - 1;
        if (next < 0) return;
        e.preventDefault();
        selectTab(tabs[next], true);
      });
    }

    /* pré-carrega as outras fotos para a troca de aba ser imediata */
    tabs.forEach(function (tab) {
      var d = PRODUCTS[tab.getAttribute('data-tab')];
      if (d) { var pre = new Image(); pre.src = d.img; }
    });
  }

  /* ======================================================================
     2. COMO COMPRAR — acordeão de painéis tingidos
     ====================================================================== */
  var stages = Array.prototype.slice.call(document.querySelectorAll('[data-stage]'));
  if (stages.length) {
    var openStage = function (stage, moveFocus) {
      stages.forEach(function (s) {
        var on = s === stage;
        s.classList.toggle('is-open', on);
        var btn = s.querySelector('.stage__tab');
        if (btn) btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      if (moveFocus) {
        var target = stage.querySelector('.stage__tab');
        if (target) target.focus();
      }
    };

    stages.forEach(function (stage, i) {
      var btn = stage.querySelector('.stage__tab');
      if (!btn) return;
      btn.addEventListener('click', function () {
        if (!stage.classList.contains('is-open')) openStage(stage, false);
      });
      btn.addEventListener('keydown', function (e) {
        var k = e.key;
        var dir = 0;
        if (k === 'ArrowDown' || k === 'ArrowRight') dir = 1;
        else if (k === 'ArrowUp' || k === 'ArrowLeft') dir = -1;
        else if (k === 'Home') {
          e.preventDefault();
          openStage(stages[0], true);
          return;
        } else if (k === 'End') {
          e.preventDefault();
          openStage(stages[stages.length - 1], true);
          return;
        }
        if (!dir) return;
        e.preventDefault();
        openStage(stages[(i + dir + stages.length) % stages.length], true);
      });
    });
  }

  /* ======================================================================
     3. MONTE SUA LISTA DE ITUZINHOS
     ====================================================================== */
  var builder = document.querySelector('[data-builder]');
  if (builder) {
    var section = builder.closest('.builder') || document;
    var chips = Array.prototype.slice.call(builder.querySelectorAll('.chip'));
    var countEl = section.querySelector('[data-count]');
    var listEl = section.querySelector('[data-list]');
    var statusEl = section.querySelector('[data-status]');
    var copyBtn = section.querySelector('[data-copy]');
    var clearBtn = section.querySelector('[data-clear]');
    var EMPTY_COUNT = 'Nenhum sabor escolhido ainda.';
    var EMPTY_LIST = 'Os sabores que você marcar aparecem aqui, prontos para copiar ou mostrar no celular.';

    var chosen = function () {
      return chips
        .filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })
        .map(function (c) { return c.textContent.trim(); });
    };

    var setStatus = function (msg) {
      if (statusEl) statusEl.textContent = msg;
    };

    var sync = function (keepStatus) {
      var items = chosen();
      var n = items.length;
      countEl.textContent = n === 0
        ? EMPTY_COUNT
        : (n === 1 ? '1 sabor escolhido.' : n + ' sabores escolhidos.');
      listEl.textContent = n === 0 ? EMPTY_LIST : items.join(' · ');
      listEl.classList.toggle('is-empty', n === 0);
      copyBtn.disabled = n === 0;
      clearBtn.disabled = n === 0;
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

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var on = chip.getAttribute('aria-pressed') === 'true';
        chip.setAttribute('aria-pressed', on ? 'false' : 'true');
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
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        sync(false);
        if (copyBtn) copyBtn.disabled = true;
        if (clearBtn) clearBtn.disabled = true;
        setStatus('Lista limpa.');
      });
    }

    sync(true);
  }

  /* ======================================================================
     4. REVEALS POR SEÇÃO
     Só esconde conteúdo se o IntersectionObserver existir e o movimento
     for permitido; sem JS ou com movimento reduzido tudo já está visível.
     ====================================================================== */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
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
