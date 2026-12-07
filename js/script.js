// script.js

// ======================================
// ELEMENTOS
// ======================================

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

const resetBtn =
  document.getElementById("resetBtn");

const shareBtn =
  document.getElementById("shareBtn");

// MODAL BLOQUEIO
const lockModal =
  document.getElementById("lockModal");

const closeLockModal =
  document.getElementById("closeLockModal");

// ======================================
// ESTADOS
// ======================================

let isDrawing = false;

let revealed = false;

let unlocked = false;

// ======================================
// TAMANHO CANVAS
// ======================================

function resizeCanvas() {

  canvas.width =
    wrapper.offsetWidth;

  canvas.height =
    wrapper.offsetHeight;

}

resizeCanvas();

window.addEventListener("resize", () => {

  resizeCanvas();

  initScratch();

});

// ======================================
// IMAGEM CAPA
// ======================================

const coverImage = new Image();

coverImage.crossOrigin =
  "anonymous";

coverImage.src =
  "images/bilhete-trevo-da-sorte-14out2024.webp";

// ======================================
// INICIAR RASPADINHA
// ======================================

function initScratch() {

  revealed = false;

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

  initScratch();

};

// ======================================
// PEGAR POSIÇÃO
// ======================================

function getPosition(e) {

  const rect =
    canvas.getBoundingClientRect();

  let x;
  let y;

  // MOBILE
  if (
    e.touches &&
    e.touches.length > 0
  ) {

    x =
      e.touches[0].clientX -
      rect.left;

    y =
      e.touches[0].clientY -
      rect.top;

  } else {

    // DESKTOP
    x =
      e.clientX -
      rect.left;

    y =
      e.clientY -
      rect.top;

  }

  return { x, y };

}

// ======================================
// COMEÇAR RASPAR
// ======================================

function startScratch(e) {

  // BLOQUEIO
  if (!unlocked) {

    lockModal.classList.add("show");

    return;

  }

  if (revealed) return;

  isDrawing = true;

  scratch(e);

}

// ======================================
// PARAR
// ======================================

function stopScratch() {

  isDrawing = false;

}

// ======================================
// RASPAR
// ======================================

function scratch(e) {

  if (!isDrawing || revealed)
    return;

  const pos =
    getPosition(e);

  ctx.globalCompositeOperation =
    "destination-out";

  ctx.beginPath();

  ctx.arc(
    pos.x,
    pos.y,
    40,
    0,
    Math.PI * 2
  );

  ctx.fill();

  checkScratch();

}

// ======================================
// DETECTAR %
// ======================================

function checkScratch() {

  if (revealed) return;

  try {

    const imageData =
      ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      );

    const pixels =
      imageData.data;

    let transparentPixels = 0;

    for (
      let i = 3;
      i < pixels.length;
      i += 4
    ) {

      if (pixels[i] < 20) {

        transparentPixels++;

      }

    }

    const totalPixels =
      canvas.width *
      canvas.height;

    const percent =
      (
        transparentPixels /
        totalPixels
      ) * 100;

    console.log(
      percent.toFixed(2) + "%"
    );

    // NECESSÁRIO PARA GANHAR
    if (percent >= 40) {

      revealed = true;

      ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      showPrize();

    }

  } catch (error) {

    console.log(error);

  }

}

// ======================================
// MOSTRAR PRÊMIO
// ======================================

function showPrize() {

  setTimeout(() => {

    modal.classList.add("show");

    startConfetti();

  }, 1500);

}

// ======================================
// CONFETE
// ======================================

function startConfetti() {

  // EXPLOSÃO PRINCIPAL
  confetti({

    particleCount: 200,

    spread: 100,

    startVelocity: 45,

    scalar: 1.1,

    origin: {
      y: 0.6
    }

  });

  // CONTÍNUO
  const duration = 2500;

  const end =
    Date.now() + duration;

  const interval =
    setInterval(() => {

      if (
        Date.now() > end
      ) {

        clearInterval(
          interval
        );

        return;

      }

      confetti({

        particleCount: 10,

        angle: 60,

        spread: 60,

        origin: {
          x: 0
        }

      });

      confetti({

        particleCount: 10,

        angle: 120,

        spread: 60,

        origin: {
          x: 1
        }

      });

    }, 200);

}

// ======================================
// FECHAR MODAL PRÊMIO
// ======================================

closeModal.addEventListener(
  "click",
  () => {

    modal.classList.remove(
      "show"
    );

  }
);

// ======================================
// FECHAR MODAL BLOQUEIO
// ======================================

closeLockModal.addEventListener(
  "click",
  () => {

    lockModal.classList.remove(
      "show"
    );

  }
);

// ======================================
// RESET
// ======================================

resetBtn.addEventListener(
  "click",
  () => {

    modal.classList.remove(
      "show"
    );

    initScratch();

  }
);

// ======================================
// WHATSAPP SHARE
// ======================================

shareBtn.addEventListener(
  "click",
  () => {

    const texto =
      "Acabei de jogar essa raspadinha 🎉";

    const url =
      "https://seusite.com";

    const whatsappUrl =
      `https://wa.me/?text=${encodeURIComponent(
        texto + " " + url
      )}`;

    // ABRE WHATSAPP
    window.open(
      whatsappUrl,
      "_blank"
    );

    // DESBLOQUEIA
    unlocked = true;

    // FECHA MODAL BLOQUEIO
    lockModal.classList.remove(
      "show"
    );

    // ALTERA BOTÃO
    shareBtn.innerText =
      "Raspadinha desbloqueada ✅";

    shareBtn.style.opacity =
      ".7";

    shareBtn.style.cursor =
      "default";

  }
);

// ======================================
// DESKTOP
// ======================================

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

// ======================================
// MOBILE
// ======================================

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