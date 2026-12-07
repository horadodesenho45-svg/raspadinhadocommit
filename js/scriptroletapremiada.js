// scriptroletapremiada.js

/* ======================================
   ELEMENTOS
====================================== */

const canvas = document.getElementById("scratchCanvas");
const ctx = canvas.getContext("2d");

const wrapper = document.querySelector(".scratch-wrapper");

const modal = document.getElementById("winModal");
const closeModal = document.getElementById("closeModal");

const premioImagem = document.getElementById("premioImagem");
const nextScratchBtn = document.getElementById("nextScratchBtn");

const premiosContador = document.getElementById("premiosContador");
const raspadinhasRestantes = document.getElementById("raspadinhasRestantes");

const modalTitulo = document.querySelector(".modal-header h2");
const modalSubtitulo = document.querySelector(".modal-header span");
const modalTexto = document.querySelector(".modal-body p");

/* ======================================
   QUANTIDADE VIA URL
====================================== */

const params = new URLSearchParams(window.location.search);
const quantidade = parseInt(params.get("qtd")) || 3;

/* ======================================
   PRÊMIOS
====================================== */

const premios = [
  { imagem: "images/roletapremio1.webp", titulo: "Você ganhou R$ 2,50", subtitulo: "Prêmio instantâneo encontrado.", texto: "Continue raspando para ganhar mais.", valor: 2.5, chance: 35 },
  { imagem: "images/roletapremio2.webp", titulo: "Você ganhou R$ 5", subtitulo: "Símbolos premiados encontrados.", texto: "Boa sorte nas próximas raspadinhas.", valor: 5, chance: 25 },
  { imagem: "images/roletapremio3.webp", titulo: "Você ganhou R$ 10", subtitulo: "Excelente raspadinha.", texto: "Continue jogando.", valor: 10, chance: 15 },
  { imagem: "images/roletapremio4.webp", titulo: "Você ganhou R$ 20", subtitulo: "Prêmio bônus desbloqueado.", texto: "Continue raspando.", valor: 20, chance: 10 },
  { imagem: "images/roletapremio5.webp", titulo: "Você ganhou R$ 50", subtitulo: "Prêmio especial encontrado.", texto: "Parabéns.", valor: 50, chance: 7 },
  { imagem: "images/roletapremio6.png", titulo: "Você ganhou 3 raspadinhas", subtitulo: "Bônus desbloqueado.", texto: "Você recebeu mais chances.", valor: 0, chance: 0 },
  { imagem: "images/roletapremio7.webp", titulo: "Você ganhou R$ 100", subtitulo: "Prêmio raro encontrado.", texto: "Continue tentando.", valor: 100, chance: 2 },
  { imagem: "images/roletapremio8.png", titulo: "Você ganhou R$ 500", subtitulo: "Prêmio extremamente raro.", texto: "Incrível.", valor: 500, chance: 0.8 },
  { imagem: "images/roletapremio9.png", titulo: "Você ganhou R$ 1.000", subtitulo: "Prêmio máximo desbloqueado.", texto: "Você teve muita sorte.", valor: 1000, chance: 0.2 }
];

/* ======================================
   SORTEIO
====================================== */

function sortearPremio() {
  const numero = Math.random() * 100;
  let acumulado = 0;

  for (const premio of premios) {
    acumulado += premio.chance;
    if (numero <= acumulado) return premio;
  }

  return premios[0];
}

/* ======================================
   GERAR RASPADINHAS
====================================== */

const raspadinhas = [];

for (let i = 0; i < quantidade; i++) {
  raspadinhas.push(sortearPremio());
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
  premiosContador.innerText = `R$ ${totalPremios.toFixed(2)}`;
  raspadinhasRestantes.innerText = quantidade - raspadinhaAtual;
}

atualizarStatus();

/* ======================================
   CANVAS SIZE
====================================== */

function resizeCanvas() {
  canvas.width = wrapper.offsetWidth;
  canvas.height = wrapper.offsetHeight;
}

window.addEventListener("resize", () => {
  resizeCanvas();
  criarCapa();
});

/* ======================================
   CAPA
====================================== */

const coverImage = new Image();
coverImage.src = "images/bilhete-roda-da-sorte-14out2024.webp";

function criarCapa() {
  revealed = false;
  podeAvancar = false;

  nextScratchBtn.disabled = true;
  nextScratchBtn.style.opacity = ".5";

  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.drawImage(coverImage, 0, 0, canvas.width, canvas.height);
}

coverImage.onload = () => {
  resizeCanvas();
  criarCapa();
};

/* ======================================
   POSIÇÃO
====================================== */

function getPosition(e) {
  const rect = canvas.getBoundingClientRect();

  let x, y;

  if (e.touches && e.touches.length > 0) {
    x = e.touches[0].clientX - rect.left;
    y = e.touches[0].clientY - rect.top;
  } else {
    x = e.clientX - rect.left;
    y = e.clientY - rect.top;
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
  if (!isDrawing || revealed) return;

  const pos = getPosition(e);

  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 45, 0, Math.PI * 2);
  ctx.fill();

  verificarPorcentagem();
}

/* ======================================
   VERIFICAR
====================================== */

function verificarPorcentagem() {
  if (revealed) return;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;

  let transparentes = 0;

  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] < 20) transparentes++;
  }

  const total = canvas.width * canvas.height;
  const porcentagem = (transparentes / total) * 100;

  if (porcentagem >= 40) {
    revealed = true;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    mostrarPremio();

    podeAvancar = true;
    nextScratchBtn.disabled = false;
    nextScratchBtn.style.opacity = "1";
  }
}

/* ======================================
   PRÊMIO
====================================== */

function mostrarPremio() {
  const premioAtual = raspadinhas[raspadinhaAtual];

  totalPremios += premioAtual.valor;
  atualizarStatus();

  modalTitulo.innerText = premioAtual.titulo;
  modalSubtitulo.innerText = premioAtual.subtitulo;
  modalTexto.innerText = premioAtual.texto;

  setTimeout(() => {
    modal.classList.add("show");
    iniciarConfete();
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

closeModal.addEventListener("click", () => {
  modal.classList.remove("show");
});

nextScratchBtn.addEventListener("click", () => {
  if (!podeAvancar) return;

  raspadinhaAtual++;
  atualizarStatus();

  if (raspadinhaAtual >= raspadinhas.length) {
    nextScratchBtn.disabled = true;
    nextScratchBtn.innerText = "REDIRECIONANDO...";
    nextScratchBtn.style.opacity = ".5";

    modal.classList.remove("show");

    setTimeout(() => {
      window.location.href = "/funil1";
    }, 3000);

    return;
  }

  premioImagem.src = raspadinhas[raspadinhaAtual].imagem;

  modal.classList.remove("show");

  resizeCanvas();
  criarCapa();
});

/* ======================================
   EVENTS
====================================== */

canvas.addEventListener("mousedown", startScratch);
canvas.addEventListener("mousemove", scratch);
window.addEventListener("mouseup", stopScratch);

canvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  startScratch(e);
}, { passive: false });

canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  scratch(e);
}, { passive: false });

canvas.addEventListener("touchend", (e) => {
  e.preventDefault();
  stopScratch();
}, { passive: false });