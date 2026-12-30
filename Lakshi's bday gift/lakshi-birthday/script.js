(() => {
  "use strict";

  const screens = {
    welcome: document.getElementById("welcome-screen"),
    gift: document.getElementById("gift-screen"),
    envelope: document.getElementById("envelope-screen"),
    letter: document.getElementById("letter-screen")
  };

  const openSurprise = document.getElementById("open-surprise");
  const gift = document.getElementById("gift");
  const envelope = document.getElementById("envelope");
  const music = document.getElementById("birthday-music");
  const musicControl = document.getElementById("music-control");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = musicToggle.querySelector(".music-label");
  const musicIcon = musicToggle.querySelector(".music-icon");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let currentScreen = "welcome";
  let giftOpening = false;
  let envelopeOpening = false;
  let musicHasFailed = false;
  let musicManuallyPaused = false;
  let backgroundMusicPausedForVideo = false;

  function showScreen(name) {
    if (name === currentScreen) return;
    const active = document.querySelector(".screen.is-active");
    if (active) active.classList.remove("is-active");
    screens[name].classList.add("is-active");
    currentScreen = name;
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  async function startMusic() {
    if (musicHasFailed) return;
    try {
      await music.play();
      musicControl.hidden = false;
      updateMusicButton(false);
    } catch (error) {
      musicControl.hidden = false;
      updateMusicButton(true);
      musicHasFailed = true;
      console.info("Birthday audio could not play. The site remains fully usable.", error);
    }
  }

  function updateMusicButton(paused) {
    musicToggle.classList.toggle("is-paused", paused);
    musicToggle.setAttribute("aria-label", paused ? "Play birthday music" : "Pause birthday music");
    musicToggle.setAttribute("aria-pressed", String(!paused));
    musicLabel.textContent = paused ? "Music paused" : "Music on";
    musicIcon.textContent = paused ? "♪" : "♫";
  }

  openSurprise.addEventListener("click", () => {
    if (currentScreen !== "welcome") return;
    startMusic();
    launchConfetti(reducedMotion.matches ? 90 : 260);
    window.setTimeout(() => showScreen("gift"), reducedMotion.matches ? 80 : 650);
  });

  gift.addEventListener("click", () => {
    if (giftOpening || currentScreen !== "gift") return;
    giftOpening = true;
    gift.classList.add("is-opening");
    const delay = reducedMotion.matches ? 40 : 1500;
    window.setTimeout(() => showScreen("envelope"), delay);
  });

  envelope.addEventListener("click", () => {
    if (envelopeOpening || currentScreen !== "envelope") return;
    envelopeOpening = true;
    envelope.classList.add("is-opening");
    const delay = reducedMotion.matches ? 40 : 1650;
    window.setTimeout(() => showScreen("letter"), delay);
  });

  musicToggle.addEventListener("click", async () => {
    if (music.paused) {
      try {
        await music.play();
        musicManuallyPaused = false;
        musicHasFailed = false;
        updateMusicButton(false);
      } catch (error) {
        updateMusicButton(true);
        console.info("Birthday audio is unavailable.", error);
      }
    } else {
      music.pause();
      musicManuallyPaused = true;
      updateMusicButton(true);
    }
  });

  document.querySelectorAll(".polaroid img").forEach((image) => {
    const markMissing = () => image.closest(".polaroid").classList.add("photo-missing");
    image.addEventListener("error", markMissing);
    if (image.complete && image.naturalWidth === 0) markMissing();
  });

  const memoryVideo = document.getElementById("memory-video");
  const memoryVideoFrame = memoryVideo.closest(".memory-video");

  memoryVideo.addEventListener("play", () => {
    if (!music.paused && !musicManuallyPaused) {
      backgroundMusicPausedForVideo = true;
      music.pause();
      updateMusicButton(true);
    }
  });

  function resumeBackgroundMusicAfterVideo() {
    if (!backgroundMusicPausedForVideo) return;
    backgroundMusicPausedForVideo = false;
    if (musicManuallyPaused) return;
    music.play()
      .then(() => updateMusicButton(false))
      .catch((error) => {
        updateMusicButton(true);
        console.info("Birthday music could not resume after the video.", error);
      });
  }

  memoryVideo.addEventListener("pause", resumeBackgroundMusicAfterVideo);
  memoryVideo.addEventListener("ended", resumeBackgroundMusicAfterVideo);

  function showVideoPlaceholder() {
    memoryVideoFrame.classList.remove("is-ready");
  }

  function setVideoAspectRatio() {
    if (!memoryVideo.videoWidth || !memoryVideo.videoHeight) return;
    memoryVideoFrame.querySelector(".memory-video-shell").style.aspectRatio =
      `${memoryVideo.videoWidth} / ${memoryVideo.videoHeight}`;
    memoryVideoFrame.classList.add("is-ready");
  }

  memoryVideo.addEventListener("loadedmetadata", setVideoAspectRatio);
  if (memoryVideo.readyState >= 1) setVideoAspectRatio();
  memoryVideo.addEventListener("error", showVideoPlaceholder);
  memoryVideo.querySelector("source").addEventListener("error", showVideoPlaceholder);

  const canvas = document.getElementById("confetti-canvas");
  const context = canvas.getContext("2d");
  let particles = [];
  let animationFrame = null;

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function launchConfetti(count) {
    if (reducedMotion.matches) count = Math.min(count, 40);
    resizeCanvas();
    const colors = ["#d77c9f", "#a64f76", "#fff8e9", "#ffffff", "#efb2c9", "#765746"];
    particles = Array.from({ length: count }, () => {
      const angle = -Math.PI + Math.random() * Math.PI;
      const speed = 5 + Math.random() * 10;
      return {
        x: window.innerWidth / 2,
        y: window.innerHeight * 0.48,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        gravity: 0.12 + Math.random() * 0.08,
        drag: 0.985,
        size: 5 + Math.random() * 8,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.18,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        maxLife: 110 + Math.random() * 55
      };
    });

    if (animationFrame) cancelAnimationFrame(animationFrame);
    animateConfetti();
  }

  function animateConfetti() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((particle) => particle.life < particle.maxLife);

    particles.forEach((particle) => {
      particle.vx *= particle.drag;
      particle.vy = particle.vy * particle.drag + particle.gravity;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.spin;
      particle.life += 1;

      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.globalAlpha = Math.max(0, 1 - particle.life / particle.maxLife);
      context.fillStyle = particle.color;
      context.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2);
      context.restore();
    });

    if (particles.length) {
      animationFrame = requestAnimationFrame(animateConfetti);
    } else {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      animationFrame = null;
    }
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });
  resizeCanvas();
})();
