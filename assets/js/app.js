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
     2. REVEALS POR SEÇÃO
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
