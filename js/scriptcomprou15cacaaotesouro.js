// scriptroletapremiada.js

/* ======================================
   ELEMENTOS
====================================== */

const canvas =
  document.getElementById("scratchCanvas");

const ctx =
  canvas.getContext("2d");

const wrapper =
  document.querySelector(".scratch-wrapper");

const modal =
  document.getElementById("winModal");

const closeModal =
  document.getElementById("closeModal");

const premioImagem =
  document.getElementById("premioImagem");

const nextScratchBtn =
  document.getElementById("nextScratchBtn");

const premiosContador =
  document.getElementById("premiosContador");

const raspadinhasRestantes =
  document.getElementById("raspadinhasRestantes");

const modalTitulo =
  document.querySelector(".modal-header h2");

const modalSubtitulo =
  document.querySelector(".modal-header span");

const modalTexto =
  document.querySelector(".modal-body p");

/* ======================================
   TAMANHO FIXO DA RASPADINHA
====================================== */

const LARGURA_RASPADINHA = 736;
const ALTURA_RASPADINHA = 1104;

/* ======================================
   QUANTIDADE VIA URL
====================================== */

const params =
  new URLSearchParams(window.location.search);

const quantidade =
  parseInt(params.get("qtd")) || 3;

/* ======================================
   REDIRECIONAMENTOS
====================================== */

const redirecionamentos = {

  3: "/funil1.html",
  4: "/funil1.html",
  5: "/funil1.html",
  6: "/funil1.html",
  7: "/funil1.html",
  8: "/funil1.html",
  9: "/funil1.html",
  10: "/funil1.html",
  11: "/funil1.html",
  12: "/funil1.html",
  13: "/funil1.html",
  14: "/funil1.html",
  15: "/funil1.html"

};

/* ======================================
   PRÊMIOS
====================================== */

const premios = {

  perda1: {
    imagem:
      "images/cacapremio_perdeu1.webp",

    titulo:
      "Por pouco...",

    subtitulo:
      "Você encontrou 2 símbolos iguais, faltou 1.",

    texto:
      "Continue raspando para tentar novamente.",

    valor: 0
  },

  perda2: {
    imagem:
      "images/cacapremio_perdeu2.webp",

    titulo:
      "Muito perto",

    subtitulo:
      "Faltou apenas 1 símbolo de R$500 mil para você ganhar",

    texto:
      "Você ainda possui mais raspadinhas.",

    valor: 0
  },

  premio2: {
    imagem:
      "images/cacapremio1.webp",

    titulo:
      "Você ganhou R$ 2,50",

    subtitulo:
      "Prêmio instantâneo encontrado.",

    texto:
      "Continue raspando para ganhar mais.",

    valor: 2.5
  },

  premio5: {
    imagem:
      "images/cacapremio2.webp",

    titulo:
      "Você ganhou R$ 5",

    subtitulo:
      "Símbolos premiados encontrados.",

    texto:
      "Boa sorte nas próximas raspadinhas.",

    valor: 5
  },

  premio10: {
    imagem:
      "images/cacapremio3.webp",

    titulo:
      "Você ganhou R$ 10",

    subtitulo:
      "Excelente raspadinha.",

    texto:
      "Continue jogando.",

    valor: 10
  },

  premio20: {
    imagem:
      "images/cacapremio4.webp",

    titulo:
      "Você ganhou R$ 20",

    subtitulo:
      "Prêmio bônus desbloqueado.",

    texto:
      "Continue raspando.",

    valor: 20
  },

  premio50: {
    imagem:
      "images/cacapremio5.webp",

    titulo:
      "Você ganhou R$ 50",

    subtitulo:
      "Prêmio especial encontrado.",

    texto:
      "Parabéns.",

    valor: 50
  },

  premio100: {
    imagem:
      "images/cacapremio7.webp",

    titulo:
      "Você ganhou R$ 100",

    subtitulo:
      "Prêmio raro encontrado.",

    texto:
      "Continue tentando.",

    valor: 100
  },

  premio155: {
    imagem:
      "images/cacapremio8.webp",

    titulo:
      "Você ganhou R$ 155",

    subtitulo:
      "Prêmio especial desbloqueado.",

    texto:
      "Parabéns pela premiação.",

    valor: 155
  }

};

/* ======================================
   ORDEM FIXA
====================================== */

const ordemFixa = [

  premios.perda1,
  premios.perda2,
  premios.premio50,
  premios.perda1,
  premios.premio5,
  premios.premio10,
  premios.premio20,
  premios.perda1,
  premios.premio10,
  premios.premio155,
  premios.perda2,
  premios.premio2,
  premios.perda1,
  premios.perda1,
  premios.premio100,
  premios.perda2

];

/* ======================================
   GERAR RASPADINHAS
====================================== */

const raspadinhas = [];

for (let i = 0; i < quantidade; i++) {

  if (i < ordemFixa.length) {

    raspadinhas.push(
      ordemFixa[i]
    );

  } else {

    raspadinhas.push(
      ordemFixa[
        ordemFixa.length - 1
      ]
    );
  }
}

/* ======================================
   ESTADOS
====================================== */

let raspadinhaAtual = 0;

let totalPremios = 0;

let isDrawing = false;

let revealed = false;

let podeAvancar = false;

/* ======================================
   STATUS
====================================== */

function atualizarStatus() {

  premiosContador.innerText =
    `R$ ${totalPremios.toFixed(2)}`;

  raspadinhasRestantes.innerText =
    quantidade - raspadinhaAtual;
}

atualizarStatus();

/* ======================================
   CANVAS
====================================== */

function resizeCanvas() {

  canvas.width =
    LARGURA_RASPADINHA;

  canvas.height =
    ALTURA_RASPADINHA;

  canvas.style.width =
    "100%";

  canvas.style.maxWidth =
    `${LARGURA_RASPADINHA}px`;

  canvas.style.height =
    "auto";
}

window.addEventListener(
  "resize",
  () => {

    resizeCanvas();

    criarCapa();
  }
);

/* ======================================
   IMAGEM ATUAL
====================================== */

function atualizarImagemPremioAtual() {

  const premioAtual =
    raspadinhas[
      raspadinhaAtual
    ];

  premioImagem.src =
    premioAtual.imagem;
}

/* ======================================
   CAPA
====================================== */

const coverImage = new Image();

coverImage.src =
  "images/bilhete-cacaaotesouro-14out2024.webp";

function criarCapa() {

  revealed = false;

  podeAvancar = false;

  nextScratchBtn.disabled = true;

  nextScratchBtn.style.opacity =
    ".5";

  ctx.globalCompositeOperation =
    "source-over";

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  ctx.drawImage(
    coverImage,
    0,
    0,
    canvas.width,
    canvas.height
  );
}

coverImage.onload = () => {

  resizeCanvas();

  atualizarImagemPremioAtual();

  criarCapa();
};

/* ======================================
   POSIÇÃO
====================================== */

function getPosition(e) {

  const rect =
    canvas.getBoundingClientRect();

  let x;
  let y;

  if (
    e.touches &&
    e.touches.length > 0
  ) {

    x =
      (
        (e.touches[0].clientX - rect.left) *
        canvas.width
      ) / rect.width;

    y =
      (
        (e.touches[0].clientY - rect.top) *
        canvas.height
      ) / rect.height;

  } else {

    x =
      (
        (e.clientX - rect.left) *
        canvas.width
      ) / rect.width;

    y =
      (
        (e.clientY - rect.top) *
        canvas.height
      ) / rect.height;
  }

  return { x, y };
}

/* ======================================
   SCRATCH
====================================== */

function startScratch(e) {

  if (revealed) return;

  isDrawing = true;

  scratch(e);
}

function stopScratch() {

  isDrawing = false;
}

function scratch(e) {

  if (
    !isDrawing ||
    revealed
  ) return;

  const pos =
    getPosition(e);

  ctx.globalCompositeOperation =
    "destination-out";

  ctx.beginPath();

  ctx.arc(
    pos.x,
    pos.y,
    45,
    0,
    Math.PI * 2
  );

  ctx.fill();

  verificarPorcentagem();
}

/* ======================================
   VERIFICAR
====================================== */

function verificarPorcentagem() {

  if (revealed) return;

  const imageData =
    ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );

  const pixels =
    imageData.data;

  let transparentes = 0;

  for (
    let i = 3;
    i < pixels.length;
    i += 4
  ) {

    if (pixels[i] < 20) {
      transparentes++;
    }
  }

  const total =
    canvas.width *
    canvas.height;

  const porcentagem =
    (transparentes / total) * 100;

  if (porcentagem >= 40) {

    revealed = true;

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    mostrarPremio();

    podeAvancar = true;

    nextScratchBtn.disabled =
      false;

    nextScratchBtn.style.opacity =
      "1";
  }
}

/* ======================================
   PRÊMIO
====================================== */

function mostrarPremio() {

  const premioAtual =
    raspadinhas[
      raspadinhaAtual
    ];

  totalPremios +=
    premioAtual.valor;

  atualizarStatus();

  modalTitulo.innerText =
    premioAtual.titulo;

  modalSubtitulo.innerText =
    premioAtual.subtitulo;

  modalTexto.innerText =
    premioAtual.texto;

  setTimeout(() => {

    modal.classList.add(
      "show"
    );

    if (
      premioAtual.valor > 0
    ) {

      iniciarConfete();
    }

  }, 500);
}

/* ======================================
   CONFETE
====================================== */

function iniciarConfete() {

  confetti({

    particleCount: 150,

    spread: 100,

    startVelocity: 40,

    scalar: 1,

    origin: { y: 0.6 }

  });
}

/* ======================================
   MODAL
====================================== */

closeModal.addEventListener(
  "click",
  () => {

    modal.classList.remove(
      "show"
    );
  }
);

nextScratchBtn.addEventListener(
  "click",
  () => {

    if (!podeAvancar) return;

    raspadinhaAtual++;

    atualizarStatus();

    if (
      raspadinhaAtual >=
      raspadinhas.length
    ) {

      nextScratchBtn.disabled =
        true;

      nextScratchBtn.innerText =
        "REDIRECIONANDO...";

      nextScratchBtn.style.opacity =
        ".5";

      modal.classList.remove(
        "show"
      );

      setTimeout(() => {

        const destino =
          redirecionamentos[
            quantidade
          ] || "/funil1";

        window.top.location.href =
          destino;

      }, 3000);

      return;
    }

    modal.classList.remove(
      "show"
    );

    atualizarImagemPremioAtual();

    resizeCanvas();

    criarCapa();
  }
);

/* ======================================
   EVENTS
====================================== */

canvas.addEventListener(
  "mousedown",
  startScratch
);

canvas.addEventListener(
  "mousemove",
  scratch
);

window.addEventListener(
  "mouseup",
  stopScratch
);

canvas.addEventListener(
  "touchstart",
  (e) => {

    e.preventDefault();

    startScratch(e);

  },
  { passive: false }
);

canvas.addEventListener(
  "touchmove",
  (e) => {

    e.preventDefault();

    scratch(e);

  },
  { passive: false }
);

canvas.addEventListener(
  "touchend",
  (e) => {

    e.preventDefault();

    stopScratch();

  },
  { passive: false }
);