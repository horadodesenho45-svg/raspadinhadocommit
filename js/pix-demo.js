/*
 * Checkout PIX - Integracao Horizon
 * -----------------------------------------
 * Gera uma cobranca PIX real via backend serverless (/api/pix-create), que
 * guarda a chave secreta no servidor. Mostra o QR Code e o "copia e cola"
 * retornados pela Horizon e fica consultando o status (/api/pix-status) ate
 * o pagamento ser aprovado.
 *
 * Os dados do cliente (nome/CPF) sao lidos do localStorage preenchido pelo
 * fluxo de consulta de CPF do site.
 */
(function () {
  "use strict";

  var API_CREATE = "/api/pix-create";
  var API_STATUS = "/api/pix-status";
  var POLL_MS = 4000; // intervalo de checagem do status

  // ---- estilos do modal ----
  var css = ''
    + '.pixd-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);'
    + 'display:none;align-items:center;justify-content:center;z-index:99999;'
    + 'font-family:Arial,Helvetica,sans-serif;padding:16px;box-sizing:border-box}'
    + '.pixd-overlay.pixd-open{display:flex}'
    + '.pixd-box{background:#fff;width:100%;max-width:380px;max-height:calc(100vh - 32px);'
    + 'overflow-y:auto;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.3);'
    + 'transition:max-height .2s ease}'
    + '.pixd-head{background:#0070af;color:#fff;padding:14px 18px;display:flex;'
    + 'align-items:center;justify-content:space-between}'
    + '.pixd-head h3{margin:0;font-size:16px;font-weight:bold;color:#fff !important}'
    + '.pixd-close{background:none;border:none;color:#fff;font-size:22px;'
    + 'line-height:1;cursor:pointer}'
    + '.pixd-test{background:#e8f5e9;color:#1b7a2f;font-size:12px;text-align:center;'
    + 'padding:8px 12px;border-bottom:1px solid #c8e6c9;font-weight:bold}'
    + '.pixd-body{padding:18px;text-align:center}'
    + '.pixd-customer{padding:18px;text-align:left}'
    + '.pixd-customer label{display:block;margin:10px 0 5px;color:#444;font-size:13px;font-weight:bold}'
    + '.pixd-customer input{width:100%;padding:10px 12px;border:1px solid #ccc;border-radius:6px;'
    + 'box-sizing:border-box;font-size:15px;line-height:1.2;transition:border-color .15s ease,box-shadow .15s ease}'
    + '.pixd-customer input:focus{outline:none;border-color:#0070af;box-shadow:0 0 0 3px rgba(0,112,175,.15)}'
    + '.pixd-amount{font-size:26px;font-weight:bold;color:#0070af;margin:4px 0 2px}'
    + '.pixd-amount small{display:block;font-size:12px;color:#666;font-weight:normal}'
    + '.pixd-qr{margin:14px auto;width:200px;height:200px;border:1px solid #e2e2e2;'
    + 'border-radius:8px;padding:8px;box-sizing:border-box}'
    + '.pixd-qr img{width:100%;height:100%;display:block;object-fit:contain}'
    + '.pixd-label{font-size:12px;color:#555;margin-bottom:6px;text-align:left}'
    + '.pixd-code{display:flex;gap:6px}'
    + '.pixd-code textarea{flex:1;font-size:11px;resize:none;height:54px;'
    + 'border:1px solid #d6d6d6;border-radius:6px;padding:6px;color:#333;'
    + 'font-family:monospace}'
    + '.pixd-copy{background:#0070af;color:#fff;border:none;border-radius:6px;'
    + 'padding:0 12px;cursor:pointer;font-size:12px;font-weight:bold}'
    + '.pixd-timer{font-size:12px;color:#888;margin-top:12px}'
    + '.pixd-status{font-size:12px;color:#0070af;margin-top:6px;font-weight:bold}'
    + '.pixd-loading{padding:40px 18px;text-align:center;color:#555;font-size:14px}'
    + '.pixd-spin{width:38px;height:38px;border:4px solid #e2e2e2;border-top-color:#0070af;'
    + 'border-radius:50%;margin:0 auto 14px;animation:pixdspin 1s linear infinite}'
    + '@keyframes pixdspin{to{transform:rotate(360deg)}}'
    + '.pixd-err{padding:30px 18px;text-align:center;color:#c0392b;font-size:13px}'
    + '.pixd-retry{margin-top:14px;background:#0070af;color:#fff;border:none;border-radius:8px;'
    + 'padding:10px 16px;font-size:13px;font-weight:bold;cursor:pointer}'
    + '.pixd-submit{width:100%;margin-top:14px;background:#0070af;color:#fff;border:none;'
    + 'border-radius:8px;padding:12px;font-size:14px;font-weight:bold;cursor:pointer}'
    + '.pixd-ok{text-align:center;padding:30px 18px}'
    + '.pixd-ok .pixd-check{width:64px;height:64px;border-radius:50%;background:#21a038;'
    + 'color:#fff;font-size:38px;line-height:64px;margin:0 auto 12px}'
    + '.pixd-ok h4{margin:0 0 6px;color:#21a038;font-size:18px}'
    + '.pixd-ok p{margin:0;color:#555;font-size:13px}'
    + '.pixd-warn{position:fixed;left:50%;top:18px;transform:translate(-50%,-160%);'
    + 'background:#c0392b;color:#fff;padding:13px 20px;border-radius:8px;'
    + 'font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;'
    + 'box-shadow:0 8px 24px rgba(0,0,0,.3);z-index:100000;max-width:90%;text-align:center;'
    + 'transition:transform .35s ease}'
    + '.pixd-warn.pixd-warn-show{transform:translate(-50%,0)}'
    + '.pixd-warn.pixd-warn-show.pixd-warn-at-target{transform:translateY(0)}'
    + '@media(max-width:767px){.pixd-warn.pixd-warn-show.pixd-warn-at-target{'
    + 'left:50% !important;transform:translate(-50%,0);width:max-content;'
    + 'max-width:calc(100vw - 16px);box-sizing:border-box}}';

  var styleEl = document.createElement("style");
  styleEl.appendChild(document.createTextNode(css));
  document.head.appendChild(styleEl);

  // ---- helpers ----
  function onlyDigits(v) { return String(v || "").replace(/\D/g, ""); }

  // card que contem o botao de aposta clicado
  function getCard(btn) {
    return btn.closest(".mgkq-card-v2, .mgkq-card-auto, .mgkq-card-auto-v2, .mgkq-card-auto-v3");
  }

  // remove acentos e deixa em maiusculas
  function norm(s) {
    s = String(s || "").toUpperCase();
    return s.normalize ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : s;
  }

  // titulo do card -> slug usado no nome do arquivo comprou-<slug>-<qtd>.html
  function productSlug(title) {
    var t = norm(title).replace(/\s+/g, " ").trim();
    var products = {
      "ROLETA PREMIADA": "roletapremiada",
      "SO OURO": "soouro",
      "CACA AO TESOURO": "cacaaotesouro",
      "TREVO DA SORTE": "trevodasorte",
      "VIP": "vip",
    };
    return products[t] || "";
  }

  // le produto + quantidade do card e monta a pagina de destino
  function getPurchase(btn) {
    var card = getCard(btn);
    if (!card) return { slug: "", qty: 0, title: "", target: "" };
    var titleEl = card.querySelector('[class*="mgkq-title"]');
    var qtyEl = card.querySelector('[class*="mgkq-quantity"]');
    var title = titleEl ? titleEl.innerText.trim() : "";
    var slug = productSlug(title);
    var qty = qtyEl ? parseInt(onlyDigits(qtyEl.innerText), 10) : 0;
    var target = (slug && qty) ? ("comprou-" + slug + "-" + qty + ".html") : "";
    return { slug: slug, qty: qty, title: title, target: target };
  }

  // ---- login obrigatorio ----
  function getStoredCpf() {
    var cpf = localStorage.getItem("cpf") || localStorage.getItem("cpfUsuario") || "";
    if (!cpf) {
      try { cpf = JSON.parse(localStorage.getItem("dadosUsuario") || "{}").cpf || ""; } catch (e) {}
    }
    return onlyDigits(cpf);
  }

  function isLoggedIn() {
    return getStoredCpf().length === 11;
  }

  // elemento de login para onde rolar a pagina (caixinha de CPF ou link do topo)
  function findLoginTarget() {
    var accessButtons = document.querySelectorAll(".bx-access-btn");
    for (var i = 0; i < accessButtons.length; i++) {
      if (/acessar minha conta/i.test(accessButtons[i].textContent || "")) {
        return accessButtons[i];
      }
    }
    return document.getElementById("AcessoAConta")
      || document.getElementById("cpfInputPage")
      || null;
  }

  var warnEl = null;
  var warnTimer = null;
  function showLoginWarning(target) {
    if (!warnEl) {
      warnEl = document.createElement("div");
      warnEl.className = "pixd-warn";
      document.body.appendChild(warnEl);
    }
    warnEl.textContent = "Voce precisa fazer login para continuar.";
    // forca reflow para reanimar
    void warnEl.offsetWidth;
    warnEl.classList.add("pixd-warn-show");
    if (target) {
      var rect = target.getBoundingClientRect();
      warnEl.classList.add("pixd-warn-at-target");
      var left = rect.left + (rect.width - warnEl.offsetWidth) / 2;
      left = Math.max(8, Math.min(window.innerWidth - warnEl.offsetWidth - 8, left));
      warnEl.style.left = left + "px";
      warnEl.style.top = Math.max(8, rect.top - warnEl.offsetHeight - 8) + "px";
    } else {
      warnEl.style.left = "";
      warnEl.style.top = "";
      warnEl.classList.remove("pixd-warn-at-target");
    }
    if (warnTimer) clearTimeout(warnTimer);
    warnTimer = setTimeout(function () {
      warnEl.classList.remove("pixd-warn-show");
      warnEl.classList.remove("pixd-warn-at-target");
      warnEl.style.left = "";
      warnEl.style.top = "";
    }, 4000);
  }

  function requireLogin() {
    var el = findLoginTarget();
    if (el) {
      var top = el.getBoundingClientRect().top + window.pageYOffset - 110;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      setTimeout(function () {
        showLoginWarning(el);
      }, 650);
      if (el.focus) {
        setTimeout(function () { try { el.focus(); } catch (e) {} }, 650);
      }
    } else {
      showLoginWarning(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function getCustomer() {
    var nome = localStorage.getItem("name") ||
               localStorage.getItem("nomeUsuario") || "";
    var email = localStorage.getItem("email") || "";
    var cpf = localStorage.getItem("cpf") ||
              localStorage.getItem("cpfUsuario") || "";
    var tel = localStorage.getItem("telefone") ||
              localStorage.getItem("whatsapp") || "";

    if (!nome || !cpf) {
      try {
        var du = JSON.parse(localStorage.getItem("dadosUsuario") || "{}");
        if (!nome) nome = du.nome || "";
        if (!cpf) cpf = du.cpf || "";
        if (!email) email = du.email || "";
      } catch (e) {}
    }
    return {
      name: nome,
      email: email,
      document: onlyDigits(cpf),
      phone: onlyDigits(tel),
    };
  }

  // ---- modal ----
  var overlay = document.createElement("div");
  overlay.className = "pixd-overlay";
  overlay.innerHTML = ''
    + '<div class="pixd-box">'
    + '  <div class="pixd-head"><h3>Pagamento via PIX</h3>'
    + '    <button type="button" class="pixd-close" aria-label="Fechar">&times;</button></div>'
    + '  <div class="pixd-test">Aguardando pagamento</div>'
    + '  <div class="pixd-content"></div>'
    + '</div>';
  document.body.appendChild(overlay);

  var contentEl = overlay.querySelector(".pixd-content");
  var statusBar = overlay.querySelector(".pixd-test");
  var timerId = null;
  var pollId = null;
  var redirectId = null;
  var pollInFlight = false;
  var lastPurchase = null;
  var lastCustomer = null;
  var lastIdempotencyKey = null;

  function createIdempotencyKey() {
    if (window.crypto && window.crypto.randomUUID) {
      return window.crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === "x" ? r : (r & 3 | 8)).toString(16);
    });
  }

  function formatCents(amount) {
    return "R$ " + (Number(amount) / 100).toFixed(2).replace(".", ",");
  }

  // ---- mascaras (CPF/CNPJ e telefone) ----
  function maskDoc(v) {
    var d = onlyDigits(v).slice(0, 14);
    if (d.length <= 11) {
      return d
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    }
    return d
      .replace(/(\d{2})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
  }

  function maskPhone(v) {
    var d = onlyDigits(v).slice(0, 11);
    if (d.length <= 10) {
      return d
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{4})(\d)/, "$1-$2");
    }
    return d
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2");
  }

  // ajusta o campo ao conteudo: cresce com o texto (ate o limite do modal)
  // e nunca ultrapassa a largura disponivel. O modal acompanha a largura.
  function autoSizeField(input) {
    if (!input) return;
    input.style.width = "100%";
    input.style.maxWidth = "100%";
  }

  // reajusta o modal ao conteudo atual
  function resizeBox() {
    var box = overlay.querySelector(".pixd-box");
    if (!box) return;
    box.style.maxHeight = Math.max(260, window.innerHeight - 32) + "px";
  }

  function validateCustomer(customer) {
    return Boolean(
      customer.name &&
      customer.name.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) &&
      [11, 14].indexOf(onlyDigits(customer.document).length) >= 0 &&
      /^\d{10,13}$/.test(onlyDigits(customer.phone))
    );
  }

  function clearTimers() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (pollId) { clearInterval(pollId); pollId = null; }
    if (redirectId) { clearTimeout(redirectId); redirectId = null; }
  }

  function close() {
    overlay.classList.remove("pixd-open");
    clearTimers();
  }

  function renderLoading() {
    statusBar.textContent = "Gerando cobranca...";
    contentEl.innerHTML = ''
      + '<div class="pixd-loading">'
      + '  <div class="pixd-spin"></div>'
      + '  Gerando seu PIX, aguarde...'
      + '</div>';
    resizeBox();
  }

  function renderError(msg, retryWithNewKey) {
    clearTimers();
    statusBar.textContent = "Erro";
    contentEl.innerHTML = ''
      + '<div class="pixd-err">'
      + '  <p class="pixd-error-message"></p>'
      + '  <button type="button" class="pixd-retry">Tentar novamente</button>'
      + '</div>';
    contentEl.querySelector(".pixd-error-message").textContent =
      msg || "Nao foi possivel gerar o PIX.";
    contentEl.querySelector(".pixd-retry").addEventListener("click", function () {
      start(lastPurchase, lastCustomer,
        retryWithNewKey ? createIdempotencyKey() : lastIdempotencyKey);
    });
    resizeBox();
  }

  function renderCustomerForm() {
    statusBar.textContent = "Dados para a cobrança";
    contentEl.innerHTML = ''
      + '<form class="pixd-customer">'
      + '  <p>Confirme os dados obrigatórios para gerar a cobrança Pix.</p>'
      + '  <label for="pixd-name">Nome completo</label>'
      + '  <input id="pixd-name" name="name" autocomplete="name" required>'
      + '  <label for="pixd-email">E-mail</label>'
      + '  <input id="pixd-email" name="email" type="email" autocomplete="email" required>'
      + '  <label for="pixd-document">CPF/CNPJ</label>'
      + '  <input id="pixd-document" name="document" inputmode="numeric" required>'
      + '  <label for="pixd-phone">Telefone com DDD</label>'
      + '  <input id="pixd-phone" name="phone" inputmode="tel" autocomplete="tel" required>'
      + '  <label for="pixd-pix-key">Chave Pix para receber o prêmio</label>'
      + '  <input id="pixd-pix-key" name="pixKey" type="text" autocomplete="off">'
      + '  <p>Caso haja algum prêmio, será enviado a chave Pix informada acima.</p>'
      + '  <p class="pixd-error-message" role="alert"></p>'
      + '  <button class="pixd-submit" type="submit">Continuar para o Pix</button>'
      + '</form>';

    var form = contentEl.querySelector("form");
    form.elements.name.value = lastCustomer.name || "";
    form.elements.email.value = lastCustomer.email || "";
    form.elements.document.value = maskDoc(lastCustomer.document || "");
    form.elements.phone.value = maskPhone(lastCustomer.phone || "");
    form.elements.pixKey.value = lastCustomer.pixKey || "";

    // mascara + ajuste de largura ao digitar no CPF/CNPJ e telefone
    var docInput = form.elements.document;
    docInput.addEventListener("input", function () {
      var pos = this.selectionStart;
      var before = onlyDigits(this.value.slice(0, pos)).length;
      this.value = maskDoc(this.value);
      // reposiciona o cursor depois dos mesmos digitos
      var idx = 0, seen = 0;
      while (idx < this.value.length && seen < before) { if (/\d/.test(this.value[idx])) seen++; idx++; }
      try { this.setSelectionRange(idx, idx); } catch (e) {}
      autoSizeField(this);
      resizeBox();
    });
    var phoneInput = form.elements.phone;
    phoneInput.addEventListener("input", function () {
      var pos = this.selectionStart;
      var before = onlyDigits(this.value.slice(0, pos)).length;
      this.value = maskPhone(this.value);
      var idx = 0, seen = 0;
      while (idx < this.value.length && seen < before) { if (/\d/.test(this.value[idx])) seen++; idx++; }
      try { this.setSelectionRange(idx, idx); } catch (e) {}
      autoSizeField(this);
      resizeBox();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var customer = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        document: onlyDigits(form.elements.document.value),
        phone: onlyDigits(form.elements.phone.value),
        pixKey: form.elements.pixKey.value.trim(),
      };
      if (!validateCustomer(customer)) {
        form.querySelector(".pixd-error-message").textContent =
          "Confira nome, e-mail, CPF/CNPJ e telefone com DDD.";
        return;
      }
      lastCustomer = customer;
      start(lastPurchase, lastCustomer, lastIdempotencyKey);
    });
    resizeBox();
  }

  function renderCheckout(amountCents, data) {
    statusBar.textContent = "Aguardando pagamento";
    var payload = data.qr_code || "";
    var img = data.qr_code_base64 || "";
    if (/^[A-Za-z0-9+/=\r\n]+$/.test(img)) {
      img = "data:image/png;base64," + img;
    }
    if (!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=\r\n]+$/.test(img)) {
      img = "";
    }
    var amountStr = formatCents(amountCents);

    contentEl.innerHTML = ''
      + '<div class="pixd-body">'
      + '  <div class="pixd-amount">' + amountStr + '<small>Valor da aposta</small></div>'
      + (img ? '  <div class="pixd-qr"><img src="' + img + '" alt="QR Code PIX"></div>' : '')
      + '  <div class="pixd-label">PIX copia e cola:</div>'
      + '  <div class="pixd-code">'
      + '    <textarea readonly></textarea>'
      + '    <button type="button" class="pixd-copy">Copiar</button>'
      + '  </div>'
      + '  <div class="pixd-timer">Expira em <span class="pixd-cd">15:00</span></div>'
      + '  <div class="pixd-status">Aguardando confirmacao do pagamento...</div>'
      + '</div>';

    contentEl.querySelector("textarea").value = payload;
    var copyBtn = contentEl.querySelector(".pixd-copy");
    copyBtn.addEventListener("click", function () {
      var ta = contentEl.querySelector("textarea");
      ta.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(function () {
          copyBtn.innerText = "Copiado!";
          setTimeout(function () { copyBtn.innerText = "Copiar"; }, 1500);
        }).catch(function () {
          ta.focus();
          ta.select();
          copyBtn.innerText = "Selecione e copie";
        });
      } else {
        ta.focus();
        ta.select();
        copyBtn.innerText = document.execCommand("copy") ? "Copiado!" : "Selecione e copie";
      }
    });

    // contagem regressiva
    var total = 15 * 60;
    var cd = contentEl.querySelector(".pixd-cd");
    if (timerId) clearInterval(timerId);
    timerId = setInterval(function () {
      total--;
      if (total < 0) { clearInterval(timerId); timerId = null; return; }
      var mm = String(Math.floor(total / 60)).padStart(2, "0");
      var ss = String(total % 60).padStart(2, "0");
      cd.innerText = mm + ":" + ss;
    }, 1000);

    resizeBox();

    // polling de status
    startPolling(data.transaction_id, amountStr);
  }

  function startPolling(transactionId, amountStr) {
    if (pollId) clearInterval(pollId);
    pollId = setInterval(function () {
      if (pollInFlight) return;
      pollInFlight = true;
      fetch(API_STATUS + "?id=" + encodeURIComponent(transactionId))
        .then(function (r) {
          return r.json().then(function (data) {
            return { ok: r.ok, data: data };
          });
        })
        .then(function (result) {
          if (!result.ok) throw new Error("Falha na consulta de status.");
          var d = result.data;
          var st = (d && d.status) ? String(d.status).toLowerCase() : "";
          if (st === "approved") {
            renderSuccess(amountStr);
          } else if (st === "failed" || st === "refunded" || st === "chargeback") {
            renderError("Pagamento " + st + ". Tente novamente.", true);
          } else if (st === "pending" || st === "processing") {
            var status = contentEl.querySelector(".pixd-status");
            if (status) status.textContent = "Aguardando confirmação do pagamento...";
          }
        })
        .catch(function () {
          var status = contentEl.querySelector(".pixd-status");
          if (status) status.textContent =
            "Não foi possível consultar agora; continuaremos tentando.";
        })
        .then(function () { pollInFlight = false; });
    }, POLL_MS);
  }

  function renderSuccess(amountStr) {
    clearTimers();
    statusBar.textContent = "Pagamento aprovado";
    var target = (lastPurchase && lastPurchase.target) || "";
    contentEl.innerHTML = ''
      + '<div class="pixd-ok">'
      + '  <div class="pixd-check">&#10003;</div>'
      + '  <h4>Pagamento aprovado!</h4>'
      + '  <p>Recebemos seu pagamento de ' + amountStr + '.'
      + (target ? '<br>Redirecionando...' : '') + '</p>'
      + '</div>';
    if (target) {
      redirectId = setTimeout(function () {
        window.location.href = target + getUtmQuery();
      }, 1500);
    }
    resizeBox();
  }

  // -- UTMs: ler do localStorage (landed page) e da URL atual --
  function getTracking() {
    var utm = {};
    var qs = new URLSearchParams(window.location.search);
    ["source", "medium", "campaign", "content", "term"].forEach(function (key) {
      utm[key] = qs.get("utm_" + key) || "";
    });
    utm.src = qs.get("src") || "";
    utm.sck = qs.get("sck") || "";
    var xcod = qs.get("xcod") || "";
    try {
      var track = window.UTMTrack;
      if (track && typeof track.get === "function" &&
          typeof track.toHorizonUtm === "function") {
        var params = track.get();
        var savedUtm = track.toHorizonUtm(params) || {};
        Object.keys(utm).forEach(function (key) {
          if (savedUtm[key]) utm[key] = savedUtm[key];
        });
        xcod = params.xcod || xcod;
      }
    } catch (e) {}
    var clean = {};
    Object.keys(utm).forEach(function (k) {
      if (utm[k]) clean[k] = utm[k];
    });
    return { utm: clean, xcod: xcod };
  }

  function getPixKeyField() {
    if (!lastCustomer) return "";
    return lastCustomer.pixKey || "";
  }

  // query string com os UTMs salvos + os da URL atual (o location.search sozinho
  // vem vazio quando a compra acontece numa pagina interna)
  function getUtmQuery() {
    var tracking = getTracking();
    var qs = new URLSearchParams(window.location.search);
    ["source", "medium", "campaign", "content", "term"].forEach(function (key) {
      if (tracking.utm[key]) {
        qs.set("utm_" + key, tracking.utm[key]);
      }
    });
    // src e sck vao sem o prefixo utm_ (padrao UTMify)
    if (tracking.utm.src) qs.set("src", tracking.utm.src);
    if (tracking.utm.sck) qs.set("sck", tracking.utm.sck);
    if (tracking.xcod) qs.set("xcod", tracking.xcod);
    var query = qs.toString();
    return query ? "?" + query : "";
  }

  function start(purchase, customer, idempotencyKey) {
    if (purchase) lastPurchase = purchase;
    if (customer) lastCustomer = customer;
    if (!idempotencyKey) lastIdempotencyKey = createIdempotencyKey();
    else lastIdempotencyKey = idempotencyKey;

    overlay.classList.add("pixd-open");

    if (!lastPurchase || !lastPurchase.slug || !lastPurchase.qty || !lastPurchase.target) {
      renderError("Não foi possível identificar o produto e a quantidade.");
      return;
    }

    if (!validateCustomer(lastCustomer)) {
      renderCustomerForm();
      return;
    }

    renderLoading();
    var tracking = getTracking();
    fetch(API_CREATE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product: lastPurchase.slug,
        quantity: lastPurchase.qty,
        idempotencyKey: lastIdempotencyKey,
        customer: lastCustomer,
        pixKey: getPixKeyField(),
        utm: tracking.utm,
        xcod: tracking.xcod,
      }),
    })
      .then(function (r) {
        return r.json().then(function (d) {
          return { ok: r.ok, data: d };
        }).catch(function () {
          return { ok: false, data: {} };
        });
      })
      .then(function (res) {
        if (!res.ok) {
          renderError((res.data && res.data.error) || "Falha ao gerar o PIX.");
          return;
        }
        if (!res.data.transaction_id || res.data.target !== lastPurchase.target ||
            !Number.isInteger(Number(res.data.amount)) || !res.data.qr_code) {
          renderError("A resposta do pagamento está incompleta. Tente novamente.");
          return;
        }
        lastPurchase.target = res.data.target;
        renderCheckout(Number(res.data.amount), res.data);
      })
      .catch(function () {
        renderError("Erro de conexão. Verifique sua internet e tente novamente.");
      });
  }

  // fechar
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay || e.target.classList.contains("pixd-close")) close();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });

  // ---- liga os botoes de aposta ----
  function isBetButton(el) {
    if (!el) return false;
    if (el.id === "mgkqBetButtonV2") return true;
    var c = el.className || "";
    return typeof c === "string" && /mgkq-green-btn-auto/.test(c);
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("button");
    if (!btn || !isBetButton(btn)) return;
    e.preventDefault();
    e.stopPropagation();
    // exige login (CPF no localStorage) antes de gerar o PIX
    if (!isLoggedIn()) {
      requireLogin();
      return;
    }
    start(getPurchase(btn), getCustomer());
  }, true);
})();
