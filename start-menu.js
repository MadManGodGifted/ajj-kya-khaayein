(function (globalScope) {
  "use strict";

  const PIXEL_SIZE = 4;
  const MAX_STEAM_PARTICLES = 24;
  const MAX_EMBER_PARTICLES = 18;

  const PHASE_BLACK_MS = 320;
  const LETTER_STAGGER_MS = 52;
  const LETTER_DROP_DURATION_MS = 680;

  const menuEl = document.getElementById("start-menu");
  const titleEl = document.getElementById("game-title");
  const startBtn = document.getElementById("start-game-btn");
  const dhabaCanvas = document.getElementById("dhaba-particles");

  let animFrameId = null;
  let lastTick = 0;
  let particlesInitialized = false;
  let phaseTimers = [];

  function clearPhaseTimers() {
    for (let i = 0; i < phaseTimers.length; i += 1) {
      globalScope.clearTimeout(phaseTimers[i]);
    }
    phaseTimers = [];
  }

  function buildLetterSpans() {
    if (!titleEl) {
      return [];
    }

    const rawText = (titleEl.textContent || "Aaj Kya Khaein?").trim();
    titleEl.textContent = "";

    const words = rawText.split(/\s+/);
    const letterSpans = [];
    let letterIndex = 0;

    for (let w = 0; w < words.length; w += 1) {
      const wordSpan = document.createElement("span");
      wordSpan.className = "title-word";
      wordSpan.setAttribute("aria-hidden", "true");

      const chars = words[w].split("");
      for (let c = 0; c < chars.length; c += 1) {
        const span = document.createElement("span");
        span.className = "title-letter";
        span.textContent = chars[c];

        const dir = letterIndex % 2 === 0 ? -1 : 1;
        const tilt = 6 + (letterIndex % 4) * 3;
        span.style.setProperty("--delay", letterIndex * LETTER_STAGGER_MS + "ms");
        span.style.setProperty("--start-rot", dir * tilt + "deg");
        span.style.setProperty("--overshoot-rot", -dir * 3 + "deg");
        span.style.setProperty("--bounce-rot", dir * 1.5 + "deg");

        wordSpan.appendChild(span);
        letterSpans.push(span);
        letterIndex += 1;
      }

      titleEl.appendChild(wordSpan);

      if (w < words.length - 1) {
        const spaceSpan = document.createElement("span");
        spaceSpan.className = "title-space";
        spaceSpan.setAttribute("aria-hidden", "true");
        spaceSpan.innerHTML = "&nbsp;";
        titleEl.appendChild(spaceSpan);
      }
    }

    return letterSpans;
  }

  function setPhase(phaseClass) {
    if (!menuEl) {
      return;
    }
    menuEl.classList.remove(
      "start-menu--phase-black",
      "start-menu--phase-drop",
      "start-menu--phase-reveal"
    );
    menuEl.classList.add(phaseClass);
  }

  function runOpeningSequence(letterSpans) {
    clearPhaseTimers();

    const prefersReducedMotion =
      globalScope.matchMedia &&
      globalScope.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setPhase("start-menu--phase-reveal");
      return;
    }

    // Phase 1: Completely black screen
    setPhase("start-menu--phase-black");
    for (let i = 0; i < letterSpans.length; i += 1) {
      letterSpans[i].classList.remove("is-dropping");
    }

    // Phase 2: Staggered individual title letter drop + landing SFX
    const dropTimer = globalScope.setTimeout(function () {
      setPhase("start-menu--phase-drop");
      for (let i = 0; i < letterSpans.length; i += 1) {
        letterSpans[i].classList.add("is-dropping");
      }
    }, PHASE_BLACK_MS);
    phaseTimers.push(dropTimer);

    const impactOffset = Math.round(LETTER_DROP_DURATION_MS * 0.66);
    for (let i = 0; i < letterSpans.length; i += 1) {
      (function (idx) {
        const sfxTimer = globalScope.setTimeout(function () {
          if (globalScope.MenuAudio) {
            globalScope.MenuAudio.playLetterLand(idx);
          }
        }, PHASE_BLACK_MS + idx * LETTER_STAGGER_MS + impactOffset);
        phaseTimers.push(sfxTimer);
      })(i);
    }

    // Phase 3: Menu reveal + start BGM & falling food particle rain
    const totalDropTime =
      PHASE_BLACK_MS +
      Math.max(0, letterSpans.length - 1) * LETTER_STAGGER_MS +
      LETTER_DROP_DURATION_MS;

    const revealTimer = globalScope.setTimeout(function () {
      setPhase("start-menu--phase-reveal");
      initDhabaParticles();
      if (globalScope.FoodParticles) {
        globalScope.FoodParticles.start();
      }
    }, totalDropTime);
    phaseTimers.push(revealTimer);
  }

  function snapToPixel(value) {
    return Math.round(value / PIXEL_SIZE) * PIXEL_SIZE;
  }

  function createSteamParticle(width, height) {
    const centerSpread = (Math.random() - 0.5) * 90;
    return {
      x: width * 0.5 + centerSpread,
      y: height - 92 - Math.random() * 18,
      vx: (Math.random() - 0.5) * 8,
      vy: -(16 + Math.random() * 18),
      life: 0,
      maxLife: 1.8 + Math.random() * 1.4,
      size: Math.random() > 0.5 ? PIXEL_SIZE * 2 : PIXEL_SIZE,
    };
  }

  function createEmberParticle(width, height, randomY) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height * 0.85 : height * 0.85,
      vx: (Math.random() - 0.5) * 6,
      vy: -(6 + Math.random() * 10),
      life: Math.random() * 3,
      maxLife: 3.5 + Math.random() * 2.5,
      warm: Math.random() > 0.4,
    };
  }

  function initDhabaParticles() {
    if (particlesInitialized || !dhabaCanvas || !dhabaCanvas.getContext) {
      return;
    }

    const prefersReducedMotion =
      globalScope.matchMedia &&
      globalScope.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      return;
    }

    particlesInitialized = true;
    const ctx = dhabaCanvas.getContext("2d");
    let width = 0;
    let height = 0;
    const steam = [];
    const embers = [];

    function resize() {
      width = dhabaCanvas.clientWidth || globalScope.innerWidth;
      height = dhabaCanvas.clientHeight || globalScope.innerHeight;
      dhabaCanvas.width = width;
      dhabaCanvas.height = height;
    }

    resize();
    globalScope.addEventListener("resize", resize);

    for (let i = 0; i < MAX_STEAM_PARTICLES; i += 1) {
      const p = createSteamParticle(width, height);
      p.life = Math.random() * p.maxLife;
      p.y += p.vy * p.life;
      steam.push(p);
    }

    for (let i = 0; i < MAX_EMBER_PARTICLES; i += 1) {
      embers.push(createEmberParticle(width, height, true));
    }

    function step(timestamp) {
      if (!lastTick) {
        lastTick = timestamp;
      }
      const dt = Math.min((timestamp - lastTick) / 1000, 0.1);
      lastTick = timestamp;

      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < steam.length; i += 1) {
          const p = steam[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            steam[i] = createSteamParticle(width, height);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const progress = p.life / p.maxLife;
          const alpha = (1 - progress) * 0.32;
          ctx.fillStyle = "rgba(247, 232, 200, " + alpha.toFixed(2) + ")";
          ctx.fillRect(snapToPixel(p.x), snapToPixel(p.y), p.size, p.size);
        }

        for (let i = 0; i < embers.length; i += 1) {
          const e = embers[i];
          e.life += dt;
          if (e.life >= e.maxLife || e.y < 20) {
            embers[i] = createEmberParticle(width, height, false);
            continue;
          }
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          const pulse = 0.25 + 0.35 * Math.sin((e.life / e.maxLife) * Math.PI);
          ctx.fillStyle = e.warm
            ? "rgba(255, 209, 102, " + pulse.toFixed(2) + ")"
            : "rgba(244, 123, 32, " + pulse.toFixed(2) + ")";
          ctx.fillRect(
            snapToPixel(e.x),
            snapToPixel(e.y),
            PIXEL_SIZE,
            PIXEL_SIZE
          );
        }
      }

      animFrameId = globalScope.requestAnimationFrame(step);
    }

    animFrameId = globalScope.requestAnimationFrame(step);
  }

  let cachedLetters = [];

  function boot() {
    if (globalScope.MenuAudio) {
      globalScope.MenuAudio.startBgm();
    }
    cachedLetters = buildLetterSpans();
    runOpeningSequence(cachedLetters);
  }

  // Expose modular hook for future integration without wiring game start yet.
  globalScope.StartMenu = {
    element: menuEl,
    getStartButton: function () {
      return startBtn;
    },
    show: function () {
      if (menuEl) {
        menuEl.hidden = false;
      }
      if (globalScope.FoodParticles) {
        globalScope.FoodParticles.start();
      }
    },
    hide: function () {
      clearPhaseTimers();
      if (menuEl) {
        menuEl.hidden = true;
      }
      if (animFrameId) {
        globalScope.cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      if (globalScope.FoodParticles) {
        globalScope.FoodParticles.stop();
      }
    },
    replayIntro: function () {
      if (globalScope.FoodParticles) {
        globalScope.FoodParticles.stop();
      }
      runOpeningSequence(cachedLetters);
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
