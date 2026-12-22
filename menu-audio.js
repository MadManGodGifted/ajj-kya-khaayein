(function (globalScope) {
  "use strict";

  const bgmEl = document.getElementById("menu-bgm");
  const toggleBtn = document.getElementById("sound-toggle-btn");
  const toggleLabel = toggleBtn ? toggleBtn.querySelector(".sound-label") : null;
  const unlockHintEl = document.getElementById("audio-unlock-hint");

  const AudioCtx = globalScope.AudioContext || globalScope.webkitAudioContext;
  let audioCtx = null;
  let muted = false;
  let bgmStarted = false;
  let autoplayBlocked = false;
  let unlockArmed = false;

  if (bgmEl) {
    bgmEl.volume = 0.42;
  }

  function ensureContext() {
    if (!AudioCtx) {
      return null;
    }
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function setHintVisible(visible) {
    if (unlockHintEl) {
      unlockHintEl.hidden = !visible;
    }
  }

  function updateToggleUI() {
    if (!toggleBtn) {
      return;
    }
    toggleBtn.classList.toggle("is-muted", muted);
    toggleBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    if (toggleLabel) {
      toggleLabel.textContent = muted ? "MUTED" : "SFX ON";
    }
  }

  function startBgm() {
    if (!bgmEl || muted) {
      return;
    }
    bgmEl.muted = false;
    bgmEl.volume = 0.42;
    const playPromise = bgmEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(function () {
          bgmStarted = true;
          autoplayBlocked = false;
          setHintVisible(false);
        })
        .catch(function () {
          // Browser blocked unmuted autoplay before user gesture:
          // start muted silently so playback is ready, and unmute on first gesture.
          autoplayBlocked = true;
          setHintVisible(true);
          bgmEl.muted = true;
          bgmEl.play().catch(function () {});
          armAutoplayUnlock();
        });
    } else {
      bgmStarted = true;
      autoplayBlocked = false;
      setHintVisible(false);
    }
  }

  function armAutoplayUnlock() {
    if (unlockArmed) {
      return;
    }
    unlockArmed = true;

    function unlock() {
      ensureContext();
      autoplayBlocked = false;
      setHintVisible(false);
      if (bgmEl && !muted) {
        bgmEl.muted = false;
        bgmEl.volume = 0.42;
        bgmEl
          .play()
          .then(function () {
            bgmStarted = true;
          })
          .catch(function () {});
      }
      globalScope.removeEventListener("pointerdown", unlock, true);
      globalScope.removeEventListener("click", unlock, true);
      globalScope.removeEventListener("keydown", unlock, true);
    }

    globalScope.addEventListener("pointerdown", unlock, { capture: true, passive: true });
    globalScope.addEventListener("click", unlock, { capture: true, passive: true });
    globalScope.addEventListener("keydown", unlock, { capture: true, passive: true });
  }

  function playLetterLand(letterIndex) {
    if (muted) {
      return;
    }
    const ctx = ensureContext();
    if (!ctx || ctx.state !== "running") {
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const scaleOffsets = [0, 2, 4, 7, 9, 12];
    const semitone = scaleOffsets[letterIndex % scaleOffsets.length];
    const startFreq = 240 * Math.pow(2, semitone / 24);

    osc.type = "triangle";
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.085);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.095);
  }

  function playFoodDisintegrate() {
    if (muted) {
      return;
    }
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
    oscGain.gain.setValueAtTime(0.11, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    const bufferSize = Math.floor(ctx.sampleRate * 0.11);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.2, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.16, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.11);
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (bgmEl) {
      bgmEl.muted = muted;
      if (!muted && (!bgmStarted || autoplayBlocked)) {
        startBgm();
      }
    }
    updateToggleUI();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      ensureContext();
      if (autoplayBlocked && !muted) {
        startBgm();
        return;
      }
      setMuted(!muted);
    });
  }

  armAutoplayUnlock();
  updateToggleUI();

  globalScope.MenuAudio = {
    startBgm: startBgm,
    playLetterLand: playLetterLand,
    playFoodDisintegrate: playFoodDisintegrate,
    setMuted: setMuted,
    isMuted: function () {
      return muted;
    },
  };
})(window);
