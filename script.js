(() => {
  "use strict";

  const canvas = document.getElementById("sky");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const palette = ["#facc15", "#f472b6", "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#ffffff"];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let rockets = [];
  let particles = [];
  let lastAutoLaunch = 0;
  let celebrated = false;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const starCount = Math.min(190, Math.max(90, Math.floor(width * height / 8500)));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.92,
      r: Math.random() * 1.45 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.02
    }));
  }

  function launch(x = width * (0.14 + Math.random() * 0.72), targetY = height * (0.16 + Math.random() * 0.34)) {
    const color = palette[Math.floor(Math.random() * palette.length)];
    rockets.push({
      x,
      y: height + 12,
      targetY,
      vy: -(height * 0.014 + Math.random() * 3.2),
      vx: (Math.random() - 0.5) * 1.1,
      color,
      trail: []
    });
  }

  function explode(x, y, color) {
    const count = reduceMotion ? 46 : 92 + Math.floor(Math.random() * 55);
    const shape = Math.random();
    for (let i = 0; i < count; i++) {
      let angle = (Math.PI * 2 * i) / count;
      let speed = 1.4 + Math.random() * 4.7;

      if (shape > 0.78) { // Anillo
        speed = 3.7 + Math.random() * 0.45;
      } else if (shape > 0.58) { // Palma / sauce
        angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.25;
        speed = 2.2 + Math.random() * 4.4;
      }

      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.035 + Math.random() * 0.025,
        drag: 0.986,
        life: 1,
        decay: 0.008 + Math.random() * 0.011,
        size: 1 + Math.random() * 2.15,
        color: Math.random() < 0.22 ? palette[Math.floor(Math.random() * palette.length)] : color,
        twinkle: Math.random() * Math.PI * 2
      });
    }
  }

  function finale(amount = 14) {
    for (let i = 0; i < amount; i++) {
      window.setTimeout(() => launch(), i * 170);
    }
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      star.phase += star.speed;
      const alpha = 0.35 + Math.abs(Math.sin(star.phase)) * 0.65;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#bae6fd";
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    rockets = rockets.filter((rocket) => {
      rocket.trail.push({ x: rocket.x, y: rocket.y });
      if (rocket.trail.length > 14) rocket.trail.shift();
      rocket.x += rocket.vx;
      rocket.y += rocket.vy;
      rocket.vy *= 0.992;

      ctx.beginPath();
      rocket.trail.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.strokeStyle = rocket.color;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2;
      ctx.shadowBlur = 14;
      ctx.shadowColor = rocket.color;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      if (rocket.y <= rocket.targetY || rocket.vy > -2.2) {
        explode(rocket.x, rocket.y, rocket.color);
        return false;
      }
      return true;
    });

    particles = particles.filter((particle) => {
      particle.vx *= particle.drag;
      particle.vy = particle.vy * particle.drag + particle.gravity;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life -= particle.decay;
      particle.twinkle += 0.22;
      if (particle.life <= 0) return false;

      const flicker = 0.72 + Math.abs(Math.sin(particle.twinkle)) * 0.28;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = Math.max(0, particle.life) * flicker;
      ctx.shadowBlur = 13;
      ctx.shadowColor = particle.color;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      return true;
    });

    if (!reduceMotion && time - lastAutoLaunch > 2400 && Math.random() < 0.018) {
      launch();
      lastAutoLaunch = time;
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize, { passive: true });
  resize();
  requestAnimationFrame(draw);
  window.setTimeout(() => finale(5), 650);

  document.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button, a, input, textarea, .constellation")) return;
    launch(event.clientX, Math.max(70, event.clientY));
  });

  document.getElementById("launchButton").addEventListener("click", () => launch());
  document.getElementById("finaleButton").addEventListener("click", () => finale(16));

  // Cuenta regresiva local: 1 de enero de 2027 a las 00:00 en el dispositivo de cada visitante.
  const target = new Date(2027, 0, 1, 0, 0, 0);
  const fields = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
    message: document.getElementById("countdownMessage")
  };

  function updateCountdown() {
    const diff = target.getTime() - Date.now();
    if (diff <= 0) {
      fields.days.textContent = "20";
      fields.hours.textContent = "27";
      fields.minutes.textContent = "✦";
      fields.seconds.textContent = "✦";
      fields.message.textContent = "¡Feliz Año Nuevo! Que comience tu mejor capítulo.";
      if (!celebrated) {
        celebrated = true;
        finale(22);
      }
      return;
    }
    const totalSeconds = Math.floor(diff / 1000);
    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };
    Object.entries(values).forEach(([key, value]) => {
      fields[key].textContent = String(value).padStart(2, "0");
    });
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Deseos iniciales + deseos guardados en este dispositivo.
  const starterWishes = [
    { name: "Para ti", text: "Que tengas salud para disfrutar todo lo bueno que viene.", x: 14, y: 24 },
    { name: "Para tu familia", text: "Que nunca falten la unión, la risa y una mesa compartida.", x: 34, y: 14 },
    { name: "Para tus sueños", text: "Que este año des el paso que llevas tanto tiempo imaginando.", x: 55, y: 28 },
    { name: "Para tu corazón", text: "Que encuentres paz sin dejar de perseguir lo que amas.", x: 76, y: 16 },
    { name: "Para tu camino", text: "Que cada caída te enseñe una ruta mejor.", x: 88, y: 42 },
    { name: "Para tu futuro", text: "Que construyas con paciencia la vida que hoy solo sueñas.", x: 67, y: 58 },
    { name: "Para tu valentía", text: "Que el miedo nunca decida por ti.", x: 42, y: 68 },
    { name: "Para tu luz", text: "Que tu alegría ilumine también a quienes te rodean.", x: 18, y: 72 }
  ];

  const storageKey = "constelacion-deseos-2027";
  let personalWishes = [];
  try {
    personalWishes = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(personalWishes)) personalWishes = [];
  } catch (_) {
    personalWishes = [];
  }

  const constellation = document.getElementById("constellation");
  const wishCard = document.getElementById("wishCard");

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    }[char]));
  }

  function showWish(wish) {
    wishCard.innerHTML = `<span>✦</span><p>${escapeHtml(wish.text)}<small>${escapeHtml(wish.name || "Un deseo sin firma")}</small></p>`;
  }

  function renderConstellation() {
    const wishes = [...starterWishes, ...personalWishes];
    const lines = wishes.slice(1).map((wish, index) => {
      const previous = wishes[index];
      return `<line x1="${previous.x}%" y1="${previous.y}%" x2="${wish.x}%" y2="${wish.y}%"></line>`;
    }).join("");

    constellation.innerHTML = `<svg aria-hidden="true">${lines}</svg>`;
    wishes.forEach((wish, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `star-button${index >= starterWishes.length ? " personal" : ""}`;
      button.textContent = "✦";
      button.style.left = `${wish.x}%`;
      button.style.top = `${wish.y}%`;
      button.style.animationDelay = `${(index % 7) * 0.23}s`;
      button.setAttribute("aria-label", `Leer deseo de ${wish.name || "una persona"}`);
      button.addEventListener("click", () => showWish(wish));
      constellation.appendChild(button);
    });
  }
  renderConstellation();

  const form = document.getElementById("wishForm");
  const nameInput = document.getElementById("wishName");
  const wishInput = document.getElementById("wishText");
  const charCount = document.getElementById("charCount");
  const wishStatus = document.getElementById("wishStatus");

  wishInput.addEventListener("input", () => {
    charCount.textContent = `${wishInput.value.length} / 140`;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = wishInput.value.trim();
    if (!text) return;

    const wish = {
      name: nameInput.value.trim() || "Mi deseo",
      text,
      x: 10 + Math.random() * 80,
      y: 12 + Math.random() * 76
    };
    personalWishes.push(wish);
    try { localStorage.setItem(storageKey, JSON.stringify(personalWishes)); } catch (_) {}
    renderConstellation();
    showWish(wish);
    wishStatus.textContent = "Tu deseo ya forma parte de esta constelación en tu dispositivo. ✨";
    wishInput.value = "";
    charCount.textContent = "0 / 140";
    finale(7);
    document.querySelector(".constellation-panel").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });

  // Música ambiental generada en el navegador; no necesita archivos ni pagos.
  const musicButton = document.getElementById("musicButton");
  let audioContext = null;
  let musicNodes = [];
  let musicTimer = null;
  let musicOn = false;

  function playChord() {
    if (!audioContext || !musicOn) return;
    const chords = [
      [261.63, 329.63, 392.00, 493.88],
      [220.00, 261.63, 329.63, 392.00],
      [174.61, 220.00, 261.63, 349.23],
      [196.00, 246.94, 293.66, 392.00]
    ];
    const chord = chords[Math.floor(Math.random() * chords.length)];
    const now = audioContext.currentTime;
    chord.forEach((frequency) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 1.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.8);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 6);
      musicNodes.push(oscillator);
    });
  }

  musicButton.addEventListener("click", async () => {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();
    musicOn = !musicOn;
    musicButton.classList.toggle("active", musicOn);
    musicButton.setAttribute("aria-label", musicOn ? "Apagar música ambiental" : "Activar música ambiental");
    if (musicOn) {
      playChord();
      musicTimer = window.setInterval(playChord, 5200);
      showToast("Música ambiental activada ♪");
    } else {
      window.clearInterval(musicTimer);
      musicNodes.forEach((node) => { try { node.stop(); } catch (_) {} });
      musicNodes = [];
      showToast("Música apagada");
    }
  });

  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  document.getElementById("shareButton").addEventListener("click", async () => {
    const shareData = {
      title: "Constelación de Deseos 2027 🎆",
      text: "Te comparto un cielo de deseos para recibir el 2027. Toca la pantalla, lanza fuegos y deja tu estrella. ✨",
      url: window.location.href
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Enlace copiado para compartir ✨");
      }
    } catch (error) {
      if (error && error.name !== "AbortError") showToast("Copia el enlace desde la barra del navegador.");
    }
  });
})();