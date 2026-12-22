import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface StartMenuProps {
  onStart: () => void;
}

type MenuPhase = 'black' | 'drop' | 'reveal';

interface SpriteRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

interface FoodParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  depth: number;
  angle: number;
  vr: number;
  driftAmp: number;
  driftFreq: number;
  driftPhase: number;
  spriteIndex: number;
  alpha: number;
}

interface DustParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  alpha: number;
}

const PHASE_BLACK_MS = 320;
const LETTER_STAGGER_MS = 52;
const LETTER_DROP_DURATION_MS = 680;
const TITLE_TEXT = 'Aaj Kya Khaein?';

const COL_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [2, 41],
  [44, 84],
  [88, 126],
  [130, 169],
  [173, 211],
  [215, 254],
];

const ROW_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [5, 38],
  [48, 82],
  [91, 125],
  [133, 167],
  [175, 212],
  [217, 253],
];

const SPRITE_RECTS: SpriteRect[] = [];
for (const [rStart, rEnd] of ROW_BOUNDS) {
  for (const [cStart, cEnd] of COL_BOUNDS) {
    SPRITE_RECTS.push({
      sx: cStart,
      sy: rStart,
      sw: cEnd - cStart,
      sh: rEnd - rStart,
    });
  }
}

const DUST_COLORS = ['#ffd166', '#f47b20', '#f7e8c8', '#c9ad80', '#824d2d', '#6b1d24'];

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export const StartMenu: React.FC<StartMenuProps> = ({ onStart }) => {
  const [phase, setPhase] = useState<MenuPhase>('black');
  const [muted, setMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const dhabaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const foodCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);
  const autoplayBlockedRef = useRef(false);
  const bgmStartedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const titleWords = useMemo(() => {
    let letterCounter = 0;
    return TITLE_TEXT.split(/\s+/).map((word) => {
      const chars = word.split('').map((ch) => {
        const idx = letterCounter;
        letterCounter += 1;
        const dir = idx % 2 === 0 ? -1 : 1;
        const tilt = 6 + (idx % 4) * 3;
        return {
          char: ch,
          idx,
          delay: `${idx * LETTER_STAGGER_MS}ms`,
          startRot: `${dir * tilt}deg`,
          overshootRot: `${-dir * 3}deg`,
          bounceRot: `${dir * 1.5}deg`,
        };
      });
      return { word, chars };
    });
  }, []);

  const totalLetters = useMemo(
    () => titleWords.reduce((sum, w) => sum + w.chars.length, 0),
    [titleWords]
  );

  const ensureAudioContext = useCallback((): AudioContext | null => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playLetterLand = useCallback(
    (letterIndex: number) => {
      if (mutedRef.current) return;
      const ctx = ensureAudioContext();
      if (!ctx || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const scaleOffsets = [0, 2, 4, 7, 9, 12];
      const semitone = scaleOffsets[letterIndex % scaleOffsets.length];
      const startFreq = 240 * Math.pow(2, semitone / 24);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(82, now + 0.085);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    },
    [ensureAudioContext]
  );

  const playFoodDisintegrate = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'square';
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
    filter.type = 'bandpass';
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
  }, [ensureAudioContext]);

  const startBgm = useCallback(() => {
    const bgmEl = bgmRef.current;
    if (!bgmEl || mutedRef.current) return;

    bgmEl.muted = false;
    bgmEl.volume = 0.42;
    const playPromise = bgmEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          bgmStartedRef.current = true;
          autoplayBlockedRef.current = false;
          setAutoplayBlocked(false);
        })
        .catch(() => {
          autoplayBlockedRef.current = true;
          setAutoplayBlocked(true);
          bgmEl.muted = true;
          bgmEl.play().catch(() => {});
        });
    } else {
      bgmStartedRef.current = true;
      autoplayBlockedRef.current = false;
      setAutoplayBlocked(false);
    }
  }, []);

  // Immediate BGM start + first-gesture unlock
  useEffect(() => {
    startBgm();

    const unlock = () => {
      ensureAudioContext();
      if (autoplayBlockedRef.current || !bgmStartedRef.current) {
        autoplayBlockedRef.current = false;
        setAutoplayBlocked(false);
        const bgmEl = bgmRef.current;
        if (bgmEl && !mutedRef.current) {
          bgmEl.muted = false;
          bgmEl.volume = 0.42;
          bgmEl
            .play()
            .then(() => {
              bgmStartedRef.current = true;
            })
            .catch(() => {});
        }
      }
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('click', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('click', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('click', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
  }, [ensureAudioContext, startBgm]);

  // 3-phase cinematic opening sequence
  useEffect(() => {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setPhase('reveal');
      return undefined;
    }

    const timers: number[] = [];
    setPhase('black');

    timers.push(
      window.setTimeout(() => {
        setPhase('drop');
      }, PHASE_BLACK_MS)
    );

    const impactOffset = Math.round(LETTER_DROP_DURATION_MS * 0.66);
    for (let i = 0; i < totalLetters; i += 1) {
      timers.push(
        window.setTimeout(() => {
          playLetterLand(i);
        }, PHASE_BLACK_MS + i * LETTER_STAGGER_MS + impactOffset)
      );
    }

    const totalDropTime =
      PHASE_BLACK_MS + Math.max(0, totalLetters - 1) * LETTER_STAGGER_MS + LETTER_DROP_DURATION_MS;

    timers.push(
      window.setTimeout(() => {
        setPhase('reveal');
      }, totalDropTime)
    );

    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, [playLetterLand, totalLetters]);

  // Ambient steam & warm embers on dhaba canvas (active during reveal)
  useEffect(() => {
    if (phase !== 'reveal') return undefined;
    const canvas = dhabaCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const PIXEL = 4;
    const snap = (v: number) => Math.round(v / PIXEL) * PIXEL;
    let width = 0;
    let height = 0;

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const steam = Array.from({ length: 24 }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * 90,
      y: height - 92 - Math.random() * 18,
      vx: (Math.random() - 0.5) * 8,
      vy: -(16 + Math.random() * 18),
      life: Math.random() * 2,
      maxLife: 1.8 + Math.random() * 1.4,
      size: Math.random() > 0.5 ? PIXEL * 2 : PIXEL,
    }));

    const embers = Array.from({ length: 18 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      vx: (Math.random() - 0.5) * 6,
      vy: -(6 + Math.random() * 10),
      life: Math.random() * 3,
      maxLife: 3.5 + Math.random() * 2.5,
      warm: Math.random() > 0.4,
    }));

    let rafId = 0;
    let lastTick = 0;

    const step = (ts: number) => {
      if (!lastTick) lastTick = ts;
      const dt = Math.min((ts - lastTick) / 1000, 0.1);
      lastTick = ts;

      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (const p of steam) {
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.x = width * 0.5 + (Math.random() - 0.5) * 90;
            p.y = height - 92 - Math.random() * 18;
            p.life = 0;
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
          }
          const alpha = (1 - p.life / p.maxLife) * 0.32;
          ctx.fillStyle = `rgba(247, 232, 200, ${alpha.toFixed(2)})`;
          ctx.fillRect(snap(p.x), snap(p.y), p.size, p.size);
        }

        for (const e of embers) {
          e.life += dt;
          if (e.life >= e.maxLife || e.y < 20) {
            e.x = Math.random() * width;
            e.y = height * 0.85;
            e.life = 0;
          } else {
            e.x += e.vx * dt;
            e.y += e.vy * dt;
          }
          const pulse = 0.25 + 0.35 * Math.sin((e.life / e.maxLife) * Math.PI);
          ctx.fillStyle = e.warm
            ? `rgba(255, 209, 102, ${pulse.toFixed(2)})`
            : `rgba(244, 123, 32, ${pulse.toFixed(2)})`;
          ctx.fillRect(snap(e.x), snap(e.y), PIXEL, PIXEL);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase]);

  // Falling food particle system (foods.png + mouse repulsion + click-to-disintegrate dust)
  useEffect(() => {
    if (phase !== 'reveal') return undefined;
    const canvas = foodCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    let width = 0;
    let height = 0;
    let maxParticles = 28;
    let lastSpriteIndex = -1;

    const spriteImage = new Image();
    let imageReady = false;
    spriteImage.onload = () => {
      imageReady = true;
    };
    spriteImage.src = '/foods.png';

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      maxParticles = width < 640 ? 16 : 28;
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    window.addEventListener('resize', resize);

    const pool: FoodParticle[] = [];
    const dustPool: DustParticle[] = [];
    const pointer = { x: -9999, y: -9999, active: false, isTouch: false };

    const pickSpriteIndex = () => {
      let idx = Math.floor(Math.random() * SPRITE_RECTS.length);
      if (idx === lastSpriteIndex) {
        idx = (idx + 1 + Math.floor(Math.random() * 5)) % SPRITE_RECTS.length;
      }
      lastSpriteIndex = idx;
      return idx;
    };

    const activateFood = (p: FoodParticle) => {
      const depth = randRange(0.72, 1.35);
      const size = Math.round(36 * depth);
      p.active = true;
      p.depth = depth;
      p.size = size;
      p.x = randRange(size * 0.6, Math.max(size, width - size * 0.6));
      p.y = -size - randRange(8, 36);
      p.vx = randRange(-26, 26);
      p.vy = randRange(48, 92) * depth;
      p.angle = randRange(0, Math.PI * 2);
      p.vr = randRange(-1.8, 1.8);
      p.driftAmp = randRange(12, 34);
      p.driftFreq = randRange(0.7, 1.6);
      p.driftPhase = randRange(0, Math.PI * 2);
      p.spriteIndex = pickSpriteIndex();
      p.alpha = 1;
    };

    const spawnOne = () => {
      let activeCount = 0;
      let free: FoodParticle | null = null;
      for (const p of pool) {
        if (p.active) activeCount += 1;
        else if (!free) free = p;
      }
      if (activeCount >= maxParticles) return;
      if (!free && pool.length < maxParticles) {
        free = {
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
        pool.push(free);
      }
      if (free) activateFood(free);
    };

    const spawnDustBurst = (x: number, y: number, baseSize: number) => {
      for (let n = 0; n < 22; n += 1) {
        let d = dustPool.find((item) => !item.active);
        if (!d && dustPool.length < 180) {
          d = {
            active: false,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            size: 4,
            life: 0,
            maxLife: 0.6,
            color: '#ffd166',
            alpha: 1,
          };
          dustPool.push(d);
        }
        if (!d) break;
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
    };

    for (let i = 0; i < Math.min(6, maxParticles); i += 1) {
      spawnOne();
    }

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      pointer.isTouch = false;
    };
    const onMouseLeave = () => {
      pointer.active = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.touches[0].clientX - rect.left;
        pointer.y = e.touches[0].clientY - rect.top;
        pointer.active = true;
        pointer.isTouch = true;
      }
    };
    const onTouchEnd = () => {
      pointer.active = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest('button')) return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      let best: FoodParticle | null = null;
      let bestDistSq = Infinity;
      for (const p of pool) {
        if (!p.active || p.alpha <= 0.05) continue;
        const hitRadius = Math.max(26, p.size * 0.72);
        const dx = p.x - cx;
        const dy = p.y - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq <= hitRadius * hitRadius && distSq < bestDistSq) {
          bestDistSq = distSq;
          best = p;
        }
      }

      if (best) {
        best.active = false;
        spawnDustBurst(best.x, best.y, best.size);
        playFoodDisintegrate();
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('touchstart', onTouchMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
    window.addEventListener('pointerdown', onPointerDown);

    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;
    let spawnTimer = 0;
    let nextSpawnDelay = 0.2;

    const tick = (ts: number) => {
      if (!lastTime) lastTime = ts;
      const rawDt = (ts - lastTime) / 1000;
      lastTime = ts;

      if (!document.hidden) {
        const dt = Math.min(rawDt, 0.05);
        elapsed += dt;
        spawnTimer += dt;
        if (spawnTimer >= nextSpawnDelay) {
          spawnTimer = 0;
          nextSpawnDelay = randRange(0.18, 0.42);
          spawnOne();
        }

        for (const p of pool) {
          if (!p.active) continue;
          p.vy = Math.min(260 * p.depth, p.vy + 135 * p.depth * dt);
          const drift = Math.sin(elapsed * p.driftFreq + p.driftPhase) * p.driftAmp * dt;

          if (pointer.active) {
            const radius = pointer.isTouch ? 95 : 115;
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < radius * radius) {
              const dist = Math.sqrt(distSq) || 0.001;
              const falloff = 1 - dist / radius;
              const smoothForce = falloff * falloff * 1850 * dt;
              const nx = dx / dist;
              const ny = dy / dist;
              p.vx += nx * smoothForce;
              p.vy += ny * smoothForce * 0.72;
              p.vr += (nx >= 0 ? 1 : -1) * falloff * 14 * dt;
            }
          }

          const linearDamp = Math.pow(0.985, dt * 60);
          const angDamp = Math.pow(0.975, dt * 60);
          p.vx = Math.max(-320, Math.min(320, p.vx * linearDamp));
          p.vr = Math.max(-7.5, Math.min(7.5, p.vr * angDamp));
          p.x += p.vx * dt + drift;
          p.y += p.vy * dt;
          p.angle += p.vr * dt;

          const half = p.size * 0.5;
          if (p.x < -half) p.x = width + half;
          else if (p.x > width + half) p.x = -half;

          const fadeStartY = height * 0.68;
          const fadeEndY = height * 0.93;
          if (p.y >= fadeEndY) {
            p.alpha = 0;
            p.active = false;
            continue;
          }
          if (p.y > fadeStartY) {
            const t = (p.y - fadeStartY) / Math.max(1, fadeEndY - fadeStartY);
            p.alpha = Math.max(0, Math.min(1, 1 - t * t)) * (0.72 + 0.25 * (p.depth - 0.72));
          } else {
            p.alpha = 0.72 + 0.25 * (p.depth - 0.72);
          }
        }

        for (const d of dustPool) {
          if (!d.active) continue;
          d.life += dt;
          if (d.life >= d.maxLife) {
            d.active = false;
            continue;
          }
          const drag = Math.pow(0.92, dt * 60);
          d.vx *= drag;
          d.vy = d.vy * drag + 230 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          const progress = d.life / d.maxLife;
          d.alpha = Math.max(0, 1 - progress * progress);
        }

        if (imageReady) {
          ctx.clearRect(0, 0, width, height);
          ctx.imageSmoothingEnabled = false;
          for (const p of pool) {
            if (!p.active || p.alpha <= 0.01) continue;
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

          for (const d of dustPool) {
            if (!d.active || d.alpha <= 0.01) continue;
            ctx.save();
            ctx.globalAlpha = d.alpha;
            ctx.fillStyle = d.color;
            ctx.fillRect(Math.round(d.x), Math.round(d.y), d.size, d.size);
            ctx.restore();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('touchstart', onTouchMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [phase, playFoodDisintegrate]);

  const handleToggleSound = () => {
    ensureAudioContext();
    if (autoplayBlocked && !muted) {
      startBgm();
      return;
    }
    const nextMuted = !muted;
    setMuted(nextMuted);
    const bgmEl = bgmRef.current;
    if (bgmEl) {
      bgmEl.muted = nextMuted;
      if (!nextMuted && !bgmStartedRef.current) {
        startBgm();
      }
    }
  };

  return (
    <section
      className={`start-menu start-menu--phase-${phase}`}
      aria-label="Aaj Kya Khaein? Title Screen"
    >
      <div className="dhaba-backdrop" aria-hidden="true">
        <div className="dhaba-wall-base" />
        <div className="dhaba-warm-tint" />
        <div className="dhaba-vignette" />

        <div className="ceiling-beam" />
        <div className="toran-row">
          <span className="toran-garland" />
          <span className="toran-garland" />
          <span className="toran-garland" />
          <span className="toran-garland" />
          <span className="toran-garland" />
          <span className="toran-garland" />
        </div>

        <div className="lantern lantern--left-outer">
          <div className="lantern-cord" />
          <div className="lantern-cap" />
          <div className="lantern-body" />
          <div className="lantern-tassel" />
          <div className="lantern-glow" />
        </div>
        <div className="lantern lantern--left-inner">
          <div className="lantern-cord" />
          <div className="lantern-cap" />
          <div className="lantern-body" />
          <div className="lantern-tassel" />
          <div className="lantern-glow" />
        </div>
        <div className="lantern lantern--right-inner">
          <div className="lantern-cord" />
          <div className="lantern-cap" />
          <div className="lantern-body" />
          <div className="lantern-tassel" />
          <div className="lantern-glow" />
        </div>
        <div className="lantern lantern--right-outer">
          <div className="lantern-cord" />
          <div className="lantern-cap" />
          <div className="lantern-body" />
          <div className="lantern-tassel" />
          <div className="lantern-glow" />
        </div>

        <div className="pixel-border-frame">
          <span className="corner-ornament corner-ornament--tl" />
          <span className="corner-ornament corner-ornament--tr" />
          <span className="corner-ornament corner-ornament--bl" />
          <span className="corner-ornament corner-ornament--br" />
        </div>

        <canvas ref={dhabaCanvasRef} className="dhaba-particles" />

        <div className="serving-counter">
          <div className="counter-prop-group">
            <div className="brass-handi">
              <div className="handi-lid" />
              <div className="handi-rim" />
              <div className="handi-pot" />
            </div>
            <div className="chai-kettle">
              <div className="kettle-handle" />
              <div className="kettle-spout" />
              <div className="kettle-body" />
            </div>
          </div>
          <div className="counter-ledge" />
          <div className="counter-front">
            <div className="counter-tile-pattern" />
          </div>
        </div>
      </div>

      <canvas ref={foodCanvasRef} className="food-particles-canvas" aria-hidden="true" />

      <button
        type="button"
        className={`sound-toggle-btn${muted ? ' is-muted' : ''}`}
        aria-label="Toggle sound"
        aria-pressed={muted}
        onClick={handleToggleSound}
      >
        <span aria-hidden="true">&#9835;</span>
        <span>{muted ? 'MUTED' : 'SFX ON'}</span>
      </button>

      {autoplayBlocked && !muted && (
        <div className="audio-unlock-hint">&#9835; CLICK ANYWHERE TO ENABLE MUSIC</div>
      )}

      <audio ref={bgmRef} src="/assets/bgm.mp3" loop preload="auto" />

      <div className="menu-centerpiece">
        <div className="title-signboard">
          <div className="signboard-chrome" aria-hidden="true">
            <div className="signboard-rivets">
              <span />
              <span />
            </div>
            <div className="title-kicker">
              <span className="pixel-star" />
              <span className="kicker-text">HOSTEL DHABA SIM</span>
              <span className="pixel-star" />
            </div>
          </div>

          <h1 className="game-title" aria-label={TITLE_TEXT}>
            {titleWords.map((wordObj, wIdx) => (
              <React.Fragment key={`${wordObj.word}-${wIdx}`}>
                <span className="title-word" aria-hidden="true">
                  {wordObj.chars.map((c) => (
                    <span
                      key={c.idx}
                      className={`title-letter${phase === 'drop' ? ' is-dropping' : ''}`}
                      style={
                        {
                          '--delay': c.delay,
                          '--start-rot': c.startRot,
                          '--overshoot-rot': c.overshootRot,
                          '--bounce-rot': c.bounceRot,
                        } as React.CSSProperties
                      }
                    >
                      {c.char}
                    </span>
                  ))}
                </span>
                {wIdx < titleWords.length - 1 && (
                  <span className="title-space" aria-hidden="true">
                    &nbsp;
                  </span>
                )}
              </React.Fragment>
            ))}
          </h1>

          <div className="title-divider" aria-hidden="true">
            <span className="divider-line" />
            <span className="divider-diamond" />
            <span className="divider-line" />
          </div>
        </div>

        <div className="menu-actions">
          <button type="button" className="pixel-btn-start" onClick={onStart}>
            <span className="btn-arrow" aria-hidden="true">
              &#9654;
            </span>
            <span className="btn-label">START GAME</span>
            <span className="btn-arrow btn-arrow--right" aria-hidden="true">
              &#9664;
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
