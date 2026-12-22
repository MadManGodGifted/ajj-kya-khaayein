(function (globalScope) {
  "use strict";

  // Exact measured sprite bounding boxes in foods.png (256x256, 6x6 grid)
  const COL_BOUNDS = [
    [2, 41],
    [44, 84],
    [88, 126],
    [130, 169],
    [173, 211],
    [215, 254],
  ];

  const ROW_BOUNDS = [
    [5, 38],
    [48, 82],
    [91, 125],
    [133, 167],
    [175, 212],
    [217, 253],
  ];

  const SPRITE_RECTS = [];
  for (let r = 0; r < ROW_BOUNDS.length; r += 1) {
    for (let c = 0; c < COL_BOUNDS.length; c += 1) {
      SPRITE_RECTS.push({
        sx: COL_BOUNDS[c][0],
        sy: ROW_BOUNDS[r][0],
        sw: COL_BOUNDS[c][1] - COL_BOUNDS[c][0],
        sh: ROW_BOUNDS[r][1] - ROW_BOUNDS[r][0],
      });
    }
  }

  const GRAVITY = 135;
  const MAX_VY = 260;
  const MAX_VX = 320;
  const FORCE_RADIUS_DESKTOP = 115;
  const FORCE_RADIUS_MOBILE = 95;
  const FORCE_STRENGTH = 1850;
  const ROT_IMPULSE = 14;
  const MAX_DUST_PARTICLES = 180;
  const DUST_COLORS = [
    "#ffd166",
    "#f47b20",
    "#f7e8c8",
    "#c9ad80",
    "#824d2d",
    "#6b1d24",
  ];

  const canvas = document.getElementById("food-particles-canvas");
  let ctx = null;
  let width = 0;
  let height = 0;
  let maxParticles = 28;

  const spriteImage = new Image();
  let imageReady = false;
  spriteImage.onload = function () {
    imageReady = true;
  };
  spriteImage.src = "foods.png";

  const pointer = {
    x: -9999,
    y: -9999,
    active: false,
    isTouch: false,
  };

  // Pre-allocated particle pools to avoid per-frame allocations
  const pool = [];
  const dustPool = [];
  let running = false;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let spawnTimer = 0;
  let nextSpawnDelay = 0.15;
  let lastSpriteIndex = -1;

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function pickSpriteIndex() {
    let idx = Math.floor(Math.random() * SPRITE_RECTS.length);
    if (idx === lastSpriteIndex) {
      idx = (idx + 1 + Math.floor(Math.random() * 5)) % SPRITE_RECTS.length;
    }
    lastSpriteIndex = idx;
    return idx;
  }

  function createEmptyParticle() {
    return {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 36,
      depth: 1,
      angle: 0,
      vr: 0,
      driftAmp: 0,
      driftFreq: 1,
      driftPhase: 0,
      spriteIndex: 0,
      alpha: 1,
    };
  }

  function activateParticle(p, startInside) {
    const depth = randRange(0.72, 1.35);
    const size = Math.round(36 * depth);
    p.active = true;
    p.depth = depth;
    p.size = size;
    p.x = randRange(size * 0.6, Math.max(size, width - size * 0.6));
    p.y = startInside ? randRange(-size, height * 0.45) : -size - randRange(8, 36);
    p.vx = randRange(-26, 26);
    p.vy = randRange(48, 92) * depth;
    p.angle = randRange(0, Math.PI * 2);
    p.vr = randRange(-1.8, 1.8);
    p.driftAmp = randRange(12, 34);
    p.driftFreq = randRange(0.7, 1.6);
    p.driftPhase = randRange(0, Math.PI * 2);
    p.spriteIndex = pickSpriteIndex();
    p.alpha = 1;
  }

  function countActive() {
    let count = 0;
    for (let i = 0; i < pool.length; i += 1) {
      if (pool[i].active) {
        count += 1;
      }
    }
    return count;
  }

  function spawnOne(startInside) {
    if (countActive() >= maxParticles) {
      return;
    }
    for (let i = 0; i < pool.length; i += 1) {
      if (!pool[i].active) {
        activateParticle(pool[i], startInside);
        return;
      }
    }
    if (pool.length < maxParticles) {
      const p = createEmptyParticle();
      activateParticle(p, startInside);
      pool.push(p);
    }
  }

  function resize() {
    if (!canvas) {
      return;
    }
    width = canvas.clientWidth || globalScope.innerWidth;
    height = canvas.clientHeight || globalScope.innerHeight;
    canvas.width = width;
    canvas.height = height;
    maxParticles = width < 640 ? 16 : 28;
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
    }
  }

  function updatePointer(clientX, clientY, isTouch) {
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    pointer.x = clientX - rect.left;
    pointer.y = clientY - rect.top;
    pointer.active = true;
    pointer.isTouch = isTouch;
  }

  function createEmptyDust() {
    return {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      life: 0,
      maxLife: 0.6,
      color: "#ffd166",
      alpha: 1,
    };
  }

  function spawnDustBurst(x, y, baseSize) {
    const count = 22;
    for (let n = 0; n < count; n += 1) {
      let d = null;
      for (let i = 0; i < dustPool.length; i += 1) {
        if (!dustPool[i].active) {
          d = dustPool[i];
          break;
        }
      }
      if (!d && dustPool.length < MAX_DUST_PARTICLES) {
        d = createEmptyDust();
        dustPool.push(d);
      }
      if (!d) {
        break;
      }

      const angle = randRange(0, Math.PI * 2);
      const speed = randRange(55, 235);
      d.active = true;
      d.x = x + randRange(-baseSize * 0.25, baseSize * 0.25);
      d.y = y + randRange(-baseSize * 0.25, baseSize * 0.25);
      d.vx = Math.cos(angle) * speed;
      d.vy = Math.sin(angle) * speed - randRange(25, 85);
      d.size = Math.random() > 0.6 ? 6 : Math.random() > 0.3 ? 4 : 3;
      d.life = 0;
      d.maxLife = randRange(0.42, 0.78);
      d.color = DUST_COLORS[Math.floor(Math.random() * DUST_COLORS.length)];
      d.alpha = 1;
    }
  }

  function handleFoodClick(clientX, clientY) {
    if (!running || !canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;

    // Pick closest active food particle within generous hit radius
    let bestIdx = -1;
    let bestDistSq = Infinity;

    for (let i = 0; i < pool.length; i += 1) {
      const p = pool[i];
      if (!p.active || p.alpha <= 0.05) {
        continue;
      }
      const hitRadius = Math.max(26, p.size * 0.72);
      const dx = p.x - cx;
      const dy = p.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq <= hitRadius * hitRadius && distSq < bestDistSq) {
        bestDistSq = distSq;
        bestIdx = i;
      }
    }

    if (bestIdx !== -1) {
      const target = pool[bestIdx];
      target.active = false;
      spawnDustBurst(target.x, target.y, target.size);
      if (globalScope.MenuAudio) {
        globalScope.MenuAudio.playFoodDisintegrate();
      }
    }
  }

  function bindPointerEvents() {
    globalScope.addEventListener("mousemove", function (e) {
      updatePointer(e.clientX, e.clientY, false);
    });

    globalScope.addEventListener("mouseleave", function () {
      pointer.active = false;
    });

    globalScope.addEventListener("pointerdown", function (e) {
      if (e.target && e.target.closest && e.target.closest("button")) {
        return;
      }
      handleFoodClick(e.clientX, e.clientY);
    });

    globalScope.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches && e.touches.length > 0) {
          updatePointer(e.touches[0].clientX, e.touches[0].clientY, true);
        }
      },
      { passive: true }
    );

    globalScope.addEventListener(
      "touchmove",
      function (e) {
        if (e.touches && e.touches.length > 0) {
          updatePointer(e.touches[0].clientX, e.touches[0].clientY, true);
        }
      },
      { passive: true }
    );

    globalScope.addEventListener("touchend", function () {
      pointer.active = false;
    });

    globalScope.addEventListener("touchcancel", function () {
      pointer.active = false;
    });
  }

  function updateParticle(p, dt) {
    // Gravity scaled by depth for subtle parallax
    p.vy = Math.min(MAX_VY * p.depth, p.vy + GRAVITY * p.depth * dt);

    // Gentle sinusoidal horizontal drift
    const drift =
      Math.sin(elapsed * p.driftFreq + p.driftPhase) * p.driftAmp * dt;

    // Interactive circular force field repulsion
    if (pointer.active) {
      const radius = pointer.isTouch ? FORCE_RADIUS_MOBILE : FORCE_RADIUS_DESKTOP;
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const distSq = dx * dx + dy * dy;

      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const falloff = 1 - dist / radius;
        const smoothForce = falloff * falloff * FORCE_STRENGTH * dt;
        const nx = dx / dist;
        const ny = dy / dist;

        p.vx += nx * smoothForce;
        p.vy += ny * smoothForce * 0.72;

        // Playful rotational impulse based on side of cursor hit
        const spinDir = nx >= 0 ? 1 : -1;
        p.vr += spinDir * falloff * ROT_IMPULSE * dt;
      }
    }

    // Damping for smooth, non-chaotic motion
    const linearDamping = Math.pow(0.985, dt * 60);
    const angularDamping = Math.pow(0.975, dt * 60);
    p.vx = Math.max(-MAX_VX, Math.min(MAX_VX, p.vx * linearDamping));
    p.vr = Math.max(-7.5, Math.min(7.5, p.vr * angularDamping));

    p.x += p.vx * dt + drift;
    p.y += p.vy * dt;
    p.angle += p.vr * dt;

    // Soft horizontal wrap/bounce inside viewport bounds
    const half = p.size * 0.5;
    if (p.x < -half) {
      p.x = width + half;
    } else if (p.x > width + half) {
      p.x = -half;
    }

    // Gradual fade-out in the lower portion of the viewport before hitting bottom
    const fadeStartY = height * 0.68;
    const fadeEndY = height * 0.93;

    if (p.y >= fadeEndY) {
      p.alpha = 0;
      p.active = false;
      return;
    }

    if (p.y > fadeStartY) {
      const t = (p.y - fadeStartY) / Math.max(1, fadeEndY - fadeStartY);
      const eased = 1 - t * t;
      p.alpha = Math.max(0, Math.min(1, eased)) * (0.72 + 0.25 * (p.depth - 0.72));
    } else {
      p.alpha = 0.72 + 0.25 * (p.depth - 0.72);
    }
  }

  function updateDust(d, dt) {
    d.life += dt;
    if (d.life >= d.maxLife) {
      d.active = false;
      return;
    }
    const drag = Math.pow(0.92, dt * 60);
    d.vx *= drag;
    d.vy = d.vy * drag + 230 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    const progress = d.life / d.maxLife;
    d.alpha = Math.max(0, 1 - progress * progress);
  }

  function render() {
    if (!ctx || !imageReady) {
      return;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = false;

    for (let i = 0; i < pool.length; i += 1) {
      const p = pool[i];
      if (!p.active || p.alpha <= 0.01) {
        continue;
      }

      const rect = SPRITE_RECTS[p.spriteIndex];
      const drawW = p.size;
      const drawH = Math.round((rect.sh / rect.sw) * p.size);

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(Math.round(p.x), Math.round(p.y));
      ctx.rotate(p.angle);
      ctx.drawImage(
        spriteImage,
        rect.sx,
        rect.sy,
        rect.sw,
        rect.sh,
        Math.round(-drawW * 0.5),
        Math.round(-drawH * 0.5),
        drawW,
        drawH
      );
      ctx.restore();
    }

    for (let i = 0; i < dustPool.length; i += 1) {
      const d = dustPool[i];
      if (!d.active || d.alpha <= 0.01) {
        continue;
      }
      ctx.save();
      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = d.color;
      ctx.fillRect(Math.round(d.x), Math.round(d.y), d.size, d.size);
      ctx.restore();
    }
  }

  function tick(timestamp) {
    if (!running) {
      return;
    }

    if (!lastTime) {
      lastTime = timestamp;
    }
    const rawDt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    if (!document.hidden) {
      const dt = Math.min(rawDt, 0.05);
      elapsed += dt;

      spawnTimer += dt;
      if (spawnTimer >= nextSpawnDelay) {
        spawnTimer = 0;
        nextSpawnDelay = randRange(0.18, 0.42);
        spawnOne(false);
      }

      for (let i = 0; i < pool.length; i += 1) {
        if (pool[i].active) {
          updateParticle(pool[i], dt);
        }
      }

      for (let i = 0; i < dustPool.length; i += 1) {
        if (dustPool[i].active) {
          updateDust(dustPool[i], dt);
        }
      }

      render();
    }

    rafId = globalScope.requestAnimationFrame(tick);
  }

  function init() {
    if (!canvas || !canvas.getContext) {
      return;
    }
    ctx = canvas.getContext("2d");
    resize();
    globalScope.addEventListener("resize", resize);
    bindPointerEvents();

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) {
        lastTime = 0;
      }
    });
  }

  function start() {
    if (running || !canvas) {
      return;
    }
    if (!ctx) {
      init();
    }

    const prefersReducedMotion =
      globalScope.matchMedia &&
      globalScope.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      return;
    }

    running = true;
    lastTime = 0;

    // Seed a few initial falling items near the top so rain feels immediate
    const initialCount = Math.min(6, maxParticles);
    for (let i = 0; i < initialCount; i += 1) {
      spawnOne(false);
    }

    rafId = globalScope.requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) {
      globalScope.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
    }
  }

  init();

  globalScope.FoodParticles = {
    start: start,
    stop: stop,
    isRunning: function () {
      return running;
    },
    getSpriteRects: function () {
      return SPRITE_RECTS.slice();
    },
  };
})(window);
