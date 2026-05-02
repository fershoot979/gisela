const envelopeBtn = document.getElementById("openLetterBtn");
const letterCard = document.getElementById("letterCard");
const musicBtn = document.getElementById("musicBtn");
const surpriseBtn = document.getElementById("surpriseBtn");
const surpriseBox = document.getElementById("surpriseBox");
const heartsContainer = document.getElementById("hearts-container");

let isLetterOpen = false;
let audioContext = null;
let musicInterval = null;
let musicPlaying = false;

const surpriseMessages = [
  "Mi lugar favorito siempre serás tú. 💕",
  "Si tú estás, cualquier día ya es bonito. 🌷",
  "Eres mi casualidad favorita y mi amor más bonito. 💖",
  "Contigo hasta el silencio se siente abrazadito. ✨",
  "Tu sonrisa tiene permiso de quedarse a vivir en mi corazón. 💘",
  "Te elegiría en esta vida, en otra, y en todas las que sigan. 💞"
];

function setLetterState(open) {
  isLetterOpen = open;
  envelopeBtn.classList.toggle("open", open);
  envelopeBtn.setAttribute("aria-expanded", String(open));
  letterCard.classList.toggle("is-visible", open);
  letterCard.setAttribute("aria-hidden", String(!open));

  if (open) {
    setTimeout(() => {
      letterCard.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }, 180);
  }
}

envelopeBtn.addEventListener("click", () => {
  setLetterState(!isLetterOpen);
});

surpriseBtn.addEventListener("click", () => {
  const randomIndex = Math.floor(Math.random() * surpriseMessages.length);
  surpriseBox.hidden = false;
  surpriseBox.innerHTML = `<p>${surpriseMessages[randomIndex]}</p>`;
});

function createFloatingHeart() {
  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = ["💗", "💖", "💘", "💞", "💕"][Math.floor(Math.random() * 5)];
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.animationDuration = `${5 + Math.random() * 4}s`;
  heart.style.fontSize = `${14 + Math.random() * 14}px`;
  heartsContainer.appendChild(heart);

  setTimeout(() => {
    heart.remove();
  }, 9500);
}

setInterval(createFloatingHeart, 650);

function playTone(freq, start, duration, gainValue = 0.018) {
  if (!audioContext) return;

  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.type = "sine";
  osc.frequency.value = freq;

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(audioContext.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function scheduleMelody() {
  if (!audioContext) return;

  const now = audioContext.currentTime + 0.05;

  const melody = [
    { f: 523.25, d: 0.32 },
    { f: 659.25, d: 0.32 },
    { f: 783.99, d: 0.4 },
    { f: 659.25, d: 0.32 },
    { f: 698.46, d: 0.32 },
    { f: 587.33, d: 0.45 },
    { f: 523.25, d: 0.55 }
  ];

  let cursor = now;
  for (const note of melody) {
    playTone(note.f, cursor, note.d);
    cursor += note.d + 0.06;
  }
}

async function toggleMusic() {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    if (!musicPlaying) {
      musicPlaying = true;
      musicBtn.textContent = "🎵 Apagar musiquita";
      scheduleMelody();
      musicInterval = setInterval(scheduleMelody, 2800);
    } else {
      musicPlaying = false;
      musicBtn.textContent = "🎵 Encender musiquita";

      if (musicInterval) {
        clearInterval(musicInterval);
        musicInterval = null;
      }
    }
  } catch (error) {
    console.error("No se pudo iniciar el audio:", error);
    musicBtn.textContent = "🎵 No se pudo iniciar";
  }
}

musicBtn.addEventListener("click", toggleMusic);

// Estado inicial
setLetterState(false);