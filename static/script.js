// KRISTALLIT — интерактивность цифрового пространства
const typingElement = document.getElementById("typing");
const phrases = ["АВТОМЕХАНИК", "VIBE CODER", "КИБЕРБЕЗОПАСНОСТЬ", "МУЗЫКАНТ", "КРИСТАЛЛИТ"];
let phraseIndex = 0, charIndex = 0, deleting = false;

function typeText() {
  if (!typingElement) return;
  const phrase = phrases[phraseIndex];
  typingElement.textContent = phrase.substring(0, charIndex);
  if (!deleting && charIndex < phrase.length) {
    charIndex++;
    setTimeout(typeText, 95);
  } else if (!deleting) {
    deleting = true;
    setTimeout(typeText, 1450);
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(typeText, 42);
  } else {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    setTimeout(typeText, 350);
  }
}
typeText();

// Мобильная навигация
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle?.addEventListener("click", () => {
  const opened = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(opened));
  menuToggle.textContent = opened ? "✕" : "☰";
});
mainNav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
  if (menuToggle) menuToggle.textContent = "☰";
}));

// Интерактивный терминал — безопасно выводит только текст, без выполнения команд ОС.
const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");
const terminalOutput = document.getElementById("terminalOutput");
const terminalBody = document.getElementById("terminalBody");

const commandResponses = {
  help: ["ДОСТУПНЫЕ КОМАНДЫ:", "help — список команд", "about — кто такой Кристаллит", "skills — направления и интересы", "music — открыть музыкальную секцию", "clear — очистить терминал"],
  about: ["КРИСТАЛЛИТ — цифровая личность.", "Механика, технологии, кибербезопасность и музыка.", "Статус: продолжаю учиться и создавать."],
  skills: ["CORE MODULES:", "01 / AUTOMOTIVE — диагностика и ремонт", "02 / VIBE CODING — программирование и эксперименты", "03 / CYBERSECURITY — изучение цифровой безопасности", "04 / MUSIC — тексты, звук и атмосфера"],
  music: ["Открываю звуковую библиотеку..."]
};
terminalForm?.addEventListener("submit", event => {
  event.preventDefault();
  const command = terminalInput.value.trim().toLowerCase();
  if (!command) return;
  const echo = document.createElement("p");
  echo.textContent = `guest@kristallit:~$ ${command}`;
  terminalOutput.appendChild(echo);

  if (command === "clear") {
    terminalOutput.textContent = "";
  } else if (commandResponses[command]) {
    commandResponses[command].forEach(line => {
      const row = document.createElement("p");
      row.textContent = `> ${line}`;
      terminalOutput.appendChild(row);
    });
    if (command === "music") document.getElementById("music")?.scrollIntoView({ behavior: "smooth" });
  } else {
    const row = document.createElement("p");
    row.textContent = `> Команда "${command}" не найдена. Введи help для списка команд.`;
    terminalOutput.appendChild(row);
  }
  terminalInput.value = "";
  terminalBody.scrollTop = terminalBody.scrollHeight;
});

// Оригинальная мелодия «Цифровая тишина»
let audioContext = null;
let masterGain = null;
let playing = false;
let scheduler = null;
let nextNoteTime = 0;
let noteIndex = 0;
const toggle = document.getElementById("musicToggle");
const equalizer = document.getElementById("equalizer");
const musicHint = document.getElementById("musicHint");
const notes = [130.81, 164.81, 196.00, 164.81, 146.83, 174.61, 220.00, 174.61, 110.00, 164.81, 196.00, 146.83];

function createTone(frequency, start, duration, volume) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  filter.type = "lowpass";
  filter.frequency.value = 650;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.1);
}

function scheduleMusic() {
  if (!audioContext || !playing) return;
  while (nextNoteTime < audioContext.currentTime + 1) {
    const frequency = notes[noteIndex % notes.length];
    createTone(frequency, nextNoteTime, 3.5, 0.09);
    createTone(frequency * 2, nextNoteTime, 2.8, 0.018);
    if (noteIndex % 4 === 0) createTone(frequency / 2, nextNoteTime, 4, 0.045);
    nextNoteTime += 2.4;
    noteIndex++;
  }
}

async function startMusic() {
  try {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("AudioContext не поддерживается этим браузером");
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioContext.destination);
    }
    await audioContext.resume();
    clearInterval(scheduler);
    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setTargetAtTime(0.65, audioContext.currentTime, 1.5);
    nextNoteTime = audioContext.currentTime + 0.2;
    noteIndex = 0;
    playing = true;
    scheduleMusic();
    scheduler = setInterval(scheduleMusic, 250);
    toggle.textContent = "Ⅱ";
    toggle.setAttribute("aria-label", "Остановить музыку");
    toggle.setAttribute("aria-pressed", "true");
    equalizer.classList.add("active");
    musicHint.textContent = "Сейчас играет: «Цифровая тишина».";
  } catch (error) {
    console.error("Не удалось запустить музыку:", error);
    musicHint.textContent = "Не удалось запустить аудио. Проверь поддержку звука в браузере.";
  }
}

async function stopMusic() {
  if (!audioContext || !playing) return;
  masterGain.gain.cancelScheduledValues(audioContext.currentTime);
  masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.35);
  clearInterval(scheduler);
  playing = false;
  toggle.textContent = "▶";
  toggle.setAttribute("aria-label", "Включить музыку");
  toggle.setAttribute("aria-pressed", "false");
  equalizer.classList.remove("active");
  musicHint.textContent = "Мелодия на паузе.";
}
toggle?.addEventListener("click", () => playing ? stopMusic() : startMusic());

// Ненавязчивый цифровой дождь на canvas
const canvas = document.getElementById("matrix");
const ctx = canvas?.getContext("2d");
let drops = [];
const glyphs = "01アイウエオカキクケコ";
function resizeMatrix() {
  if (!canvas || !ctx) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const columns = Math.ceil(window.innerWidth / 24);
  drops = Array.from({ length: columns }, () => Math.random() * -40);
}
function drawMatrix() {
  if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.font = "10px monospace";
  ctx.fillStyle = "rgba(0, 217, 255, .55)";
  drops.forEach((y, index) => {
    const char = glyphs[Math.floor(Math.random() * glyphs.length)];
    ctx.fillText(char, index * 24, y * 18);
    drops[index] = y * 18 > window.innerHeight + 40 && Math.random() > .975 ? -2 : y + .24;
  });
  requestAnimationFrame(drawMatrix);
}
if (canvas && ctx) {
  resizeMatrix();
  window.addEventListener("resize", resizeMatrix);
  drawMatrix();
}
