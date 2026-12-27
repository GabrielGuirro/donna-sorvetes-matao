/* Donna Sorvetes Matão/SP — interações da vitrine
   Abas de sabores (cards), acordeão "Como comprar", lista de Ituzinhos e reveals. */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var canObserve = 'IntersectionObserver' in window;

  var toArray = function (list) { return Array.prototype.slice.call(list); };
  var revealAll = function (root) {
    if (!root) return;
    toArray(root.querySelectorAll('.reveal')).forEach(function (el) { el.classList.add('is-in'); });
  };

  /* ======================================================================
     1. SABORES — abas por categoria (Ituzinhos, Potes, Picolés e Totale)
     ====================================================================== */
  var sabores = document.querySelector('[data-sabores]');
  if (sabores) {
    var stabList = sabores.querySelector('[role="tablist"]');
    var stabs = toArray(sabores.querySelectorAll('[data-stab]'));
    var spanels = toArray(sabores.querySelectorAll('[data-spanel]'));

    var selectStab = function (tab, moveFocus, instantReveal) {
      var key = tab.getAttribute('data-stab');
      var activePanel = null;
      stabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-active', on);
      });
      spanels.forEach(function (p) {
        var on = p.getAttribute('data-spanel') === key;
        p.classList.toggle('is-active', on);
        if (on) {
          p.removeAttribute('hidden');
          activePanel = p;
        } else {
          p.setAttribute('hidden', '');
        }
      });
      if (moveFocus) tab.focus();
      if (instantReveal && activePanel) revealAll(activePanel);
    };

    stabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectStab(tab, false, true); });
    });

    if (stabList) {
      stabList.addEventListener('keydown', function (e) {
        var k = e.key;
        var idx = stabs.indexOf(document.activeElement);
        if (idx < 0) return;
        var next = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') next = (idx + 1) % stabs.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') next = (idx - 1 + stabs.length) % stabs.length;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = stabs.length - 1;
        if (next < 0) return;
        e.preventDefault();
        selectStab(stabs[next], true, true);
      });
    }

    /* estado inicial: só o painel da aba marcada fica visível
       (sem revelar os cards de imediato, para eles entrarem no scroll) */
    selectStab(sabores.querySelector('[data-stab][aria-selected="true"]') || stabs[0], false, false);

    /* pré-carrega as fotos das outras abas depois do carregamento */
    window.setTimeout(function () {
      spanels.forEach(function (p) {
        if (p.classList.contains('is-active')) return;
        toArray(p.querySelectorAll('img')).forEach(function (img) {
          var pre = new Image();
          pre.src = img.getAttribute('src');
        });
      });
    }, 1200);
  }

  /* ======================================================================
     2. LISTA DE ITUZINHOS — chips, painel, copiar/limpar e cards "Minha lista"
     ====================================================================== */
  var builder = document.querySelector('[data-builder]');
  var listSection = builder ? (builder.closest('.builder') || document) : null;
  var chips = builder ? toArray(builder.querySelectorAll('.chip')) : [];
  var addBtns = toArray(document.querySelectorAll('[data-add-sabor]'));
  var countEl = listSection ? listSection.querySelector('[data-count]') : null;
  var listEl = listSection ? listSection.querySelector('[data-list]') : null;
  var statusEl = listSection ? listSection.querySelector('[data-status]') : null;
  var copyBtn = listSection ? listSection.querySelector('[data-copy]') : null;
  var clearBtn = listSection ? listSection.querySelector('[data-clear]') : null;
  var EMPTY_COUNT = 'Nenhum sabor escolhido ainda.';
  var EMPTY_LIST = 'Os sabores que você marcar aparecem aqui, prontos para copiar ou mostrar no celular.';

  var chipName = function (chip) {
    return (chip.getAttribute('data-sabor') || chip.textContent).trim();
  };
  var findChip = function (name) {
    var key = String(name || '').toLowerCase();
    for (var i = 0; i < chips.length; i++) {
      if (chipName(chips[i]).toLowerCase() === key) return chips[i];
    }
    return null;
  };
  var chosen = function () {
    return chips
      .filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })
      .map(chipName);
  };
  var setStatus = function (msg) {
    if (statusEl) statusEl.textContent = msg;
  };
  var syncAddButtons = function () {
    addBtns.forEach(function (btn) {
      var chip = findChip(btn.getAttribute('data-add-sabor'));
      var on = !!chip && chip.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };
  var sync = function (keepStatus) {
    if (!builder) { syncAddButtons(); return; }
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
    syncAddButtons();
  };

  if (builder) {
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
        setStatus('Lista limpa.');
      });
    }

    sync(true);
  }

  /* botões "+ Minha lista" dos cards de Ituzinho */
  addBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var chip = findChip(btn.getAttribute('data-add-sabor'));
      if (!chip) return;
      var on = chip.getAttribute('aria-pressed') !== 'true';
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      sync(false);
    });
  });
  syncAddButtons();

  /* ======================================================================
     3. COMO COMPRAR — acordeão de painéis tingidos
     ====================================================================== */
  var stages = toArray(document.querySelectorAll('[data-stage]'));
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
     4. REVEALS POR SEÇÃO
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
