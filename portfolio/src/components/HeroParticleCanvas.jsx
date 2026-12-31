import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const HALFTONE_OVERLAY = false;

/**
 * Canvas 2D dot-particle portrait engine + untouched <img> fallback.
 * - Samples brightness from src/assets/hero-portrait.jpg (top chest crop only)
 * - Load-in (~3s): flowing copper sine-wave ribbon -> white vertical scan shimmer -> resolves to crisp photo
 * - Idle: subtle low-opacity copper wave drift behind shoulders
 * - Desktop pointer: gentle spring repulsion near cursor
 * - Scroll: dissolves portrait back into the flowing copper wave as scrollProgress increases
 */
export default function HeroParticleCanvas({
  src,
  alt,
  isMotionDisabled,
  scrollProgressRef,
  photoParallaxStyle,
  waveParallaxStyle,
  onResolved,
}) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const isVisibleRef = useRef(true);
  const spotlightRef = useRef(null);
  const spotRef = useRef({
    raf: 0,
    running: false,
    curX: 50,
    curY: 34,
    curAlpha: 0,
    targetX: 50,
    targetY: 34,
    targetAlpha: 0,
    isFine: false,
  });
  const [imgLoaded, setImgLoaded] = useState(false);
  const [photoOpacity, setPhotoOpacity] = useState(isMotionDisabled ? 1 : 0);

  // Detect fine hover pointer (leave portrait untouched on touch devices)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => {
      spotRef.current.isFine = mq.matches;
      if (!mq.matches && spotlightRef.current) {
        spotlightRef.current.style.opacity = '0';
      }
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    return () => cancelAnimationFrame(spotRef.current.raf);
  }, []);

  const ensureSpotlightLoop = () => {
    const s = spotRef.current;
    if (s.running) return;
    s.running = true;

    const tick = () => {
      const el = spotlightRef.current;
      if (!el || isMotionDisabled || !s.isFine) {
        s.running = false;
        return;
      }

      const ease = 0.085;
      s.curX += (s.targetX - s.curX) * ease;
      s.curY += (s.targetY - s.curY) * ease;
      s.curAlpha += (s.targetAlpha - s.curAlpha) * ease;

      el.style.setProperty('--spot-x', `${s.curX.toFixed(2)}%`);
      el.style.setProperty('--spot-y', `${s.curY.toFixed(2)}%`);
      el.style.opacity = s.curAlpha.toFixed(3);

      const settled =
        Math.abs(s.targetX - s.curX) < 0.08 &&
        Math.abs(s.targetY - s.curY) < 0.08 &&
        Math.abs(s.targetAlpha - s.curAlpha) < 0.004;

      if (settled) {
        s.curX = s.targetX;
        s.curY = s.targetY;
        s.curAlpha = s.targetAlpha;
        el.style.opacity = String(s.targetAlpha);
        s.running = false;
        return;
      }

      s.raf = requestAnimationFrame(tick);
    };

    s.raf = requestAnimationFrame(tick);
  };

  // Subtle GPU-only spring hover animation (scale + micro cursor parallax, zero filters/glows)
  const hoverScaleTarget = useMotionValue(1);
  const hoverXTarget = useMotionValue(0);
  const hoverYTarget = useMotionValue(0);
  const hoverScale = useSpring(hoverScaleTarget, { stiffness: 180, damping: 24, mass: 0.6 });
  const hoverX = useSpring(hoverXTarget, { stiffness: 180, damping: 24, mass: 0.6 });
  const hoverY = useSpring(hoverYTarget, { stiffness: 180, damping: 24, mass: 0.6 });

  // Immediately show static photo when MOTION OFF or reduced-motion
  useEffect(() => {
    if (isMotionDisabled) {
      setPhotoOpacity(1);
      if (typeof onResolved === 'function') onResolved();
    }
  }, [isMotionDisabled, onResolved]);

  // Pause rAF when Hero is off-screen
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (isMotionDisabled || !imgLoaded) return undefined;

    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let rafId = 0;
    let cancelled = false;
    const startTime = performance.now();
    let resolvedNotified = false;

    const isMobile = window.innerWidth < 768;
    const canHover =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !isMobile;

    const sourceImg = new Image();
    sourceImg.src = src;

    const buildParticles = () => {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(240, Math.round(rect.width));
      const height = Math.max(220, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Offscreen brightness sampler matching object-cover object-top chest crop
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx || !sourceImg.naturalWidth) return [];

      const scale = width / sourceImg.naturalWidth;
      const drawW = width;
      const drawH = sourceImg.naturalHeight * scale;
      // Draws from y=0 (top center); bottom ~29% (sparkle mark) is outside offscreen height
      octx.drawImage(sourceImg, 0, 0, drawW, drawH);

      const imgData = octx.getImageData(0, 0, width, height).data;

      // Desktop ~15,000 dots; Mobile reduced by ~60% (~5,800 dots)
      const targetDots = isMobile ? 5800 : 15000;
      const step = Math.max(2.6, Math.sqrt((width * height) / targetDots));
      const particles = [];

      for (let py = 2; py < height - 2; py += step) {
        for (let px = 2; px < width - 2; px += step) {
          const ix = Math.floor(px);
          const iy = Math.floor(py);
          const idx = (iy * width + ix) * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Skip pure-black backdrop so silhouette blends organically
          if (lum < 0.065) continue;

          // Elliptical edge attenuation matching radial vignette (keeps chest/shoulders rich)
          const nx = (px / width - 0.5) / 0.49;
          const ny = (py / height - 0.48) / 0.48;
          const dist = Math.sqrt(nx * nx + ny * ny);
          if (dist > 1.02) continue;
          const edgeFade = dist < 0.62 ? 1 : Math.max(0, 1 - (dist - 0.62) / 0.4);

          const isShoulderZone = py > height * 0.58;
          const waveRow = (py / height - 0.65) * 46;
          const phase = px * 0.022 + (iy % 7) * 0.18;

          particles.push({
            tx: px,
            ty: py,
            x: px,
            y: py,
            vx: 0,
            vy: 0,
            lum,
            edgeFade,
            size: (isMobile ? 0.85 : 0.75) + lum * (isMobile ? 1.25 : 1.15),
            phase,
            waveRow,
            isShoulderZone,
            // Warm copper-red accent for wave/rims, ivory-grey for facial highlights
            isCopper: lum < 0.34 || isShoulderZone,
            jitter: ((ix * 31 + iy * 17) % 19) - 9,
          });
        }
      }

      return { particles, width, height };
    };

    let scene = null;

    const initAndRun = () => {
      if (cancelled) return;
      scene = buildParticles();

      const render = (now) => {
        if (cancelled) return;
        rafId = requestAnimationFrame(render);
        if (!isVisibleRef.current || !scene || !scene.particles.length) return;

        const { particles, width, height } = scene;
        const elapsed = (now - startTime) / 1000;
        const scrollP = scrollProgressRef?.current ?? 0;

        // Load progress: 0 -> 1 over 2.85 seconds
        const resolveRaw = Math.min(1, Math.max(0, (elapsed - 0.25) / 2.6));
        const resolveEased = 1 - Math.pow(1 - resolveRaw, 3);

        // Scroll dissolve: 0 -> 1 as scrollP moves 0.05 -> 0.68
        const scrollDissolve = Math.min(1, Math.max(0, (scrollP - 0.05) / 0.63));
        const scrollFade = scrollP > 0.65 ? Math.max(0, 1 - (scrollP - 0.65) / 0.22) : 1;

        // Combined dispersion: starts at 1 (sine wave), settles to 0 (portrait), then rises back to 1 on scroll
        const waveMix = Math.max(1 - resolveEased, scrollDissolve);

        // Cross-fade real untouched photo in as particles finish resolving, and fade out on scroll
        const nextPhotoOpacity =
          resolveRaw > 0.72
            ? Math.min(1, (resolveRaw - 0.72) / 0.28) * Math.max(0, 1 - scrollDissolve * 1.35)
            : 0;
        setPhotoOpacity(nextPhotoOpacity);

        if (!resolvedNotified && resolveRaw >= 0.72) {
          resolvedNotified = true;
          if (typeof onResolved === 'function') onResolved();
        }

        ctx.clearRect(0, 0, width, height);

        // White vertical scan band during initial 0.2s -> 1.65s
        const scanActive = elapsed >= 0.18 && elapsed <= 1.75 && scrollDissolve < 0.1;
        const scanProgress = scanActive ? (elapsed - 0.18) / 1.57 : -1;
        const scanY = scanProgress * height;

        const ptr = pointerRef.current;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Flowing horizontal copper sine-wave ribbon across neck & shoulders
          const waveY =
            height * 0.68 +
            p.waveRow +
            Math.sin(p.tx * 0.024 + elapsed * 1.45) * 18 +
            Math.cos(p.tx * 0.011 - elapsed * 0.9) * 10;

          const waveX =
            p.tx +
            Math.sin(elapsed * 0.9 + p.phase) * 14 +
            (isMobile ? 0 : scrollDissolve * 36);

          // Target position blends between flowing wave and portrait coordinate
          const baseX = p.tx + (waveX - p.tx) * waveMix;
          const baseY = p.ty + (waveY - p.ty) * waveMix;

          // Subtle scanline glitch shimmer
          let glitchX = 0;
          let inScanBand = false;
          if (scanActive && Math.abs(baseY - scanY) < 16) {
            inScanBand = true;
            glitchX = p.jitter * (1 - scanProgress * 0.4);
          }

          // Desktop pointer gentle spring repulsion
          if (canHover && ptr.active) {
            const dx = baseX - ptr.x;
            const dy = baseY - ptr.y;
            const d2 = dx * dx + dy * dy;
            const radius = 74;
            if (d2 < radius * radius && d2 > 0.1) {
              const dist = Math.sqrt(d2);
              const force = ((radius - dist) / radius) * 5.5;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.84;
          p.vy *= 0.84;
          p.x = baseX + glitchX + p.vx;
          p.y = baseY + p.vy;

          // Idle subtle low-opacity wave behind shoulders once photo is crisp
          let alpha = p.edgeFade * scrollFade;
          if (nextPhotoOpacity > 0.85) {
            if (!p.isShoulderZone) continue;
            alpha *= 0.22;
          } else {
            alpha *= 0.35 + p.lum * 0.65;
          }

          if (alpha < 0.02) continue;

          if (inScanBand) {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, alpha + 0.35)})`;
          } else if (p.isCopper && waveMix > 0.12) {
            ctx.fillStyle = `rgba(201, 104, 88, ${alpha})`;
          } else if (p.isShoulderZone && nextPhotoOpacity > 0.85) {
            ctx.fillStyle = `rgba(201, 104, 88, ${alpha})`;
          } else {
            const c = Math.round(165 + p.lum * 82);
            ctx.fillStyle = `rgba(${c}, ${Math.round(c * 0.94)}, ${Math.round(c * 0.9)}, ${alpha})`;
          }

          ctx.fillRect(p.x, p.y, p.size, p.size);
        }

        // Subtle white scan beam line
        if (scanActive) {
          const grad = ctx.createLinearGradient(0, scanY - 14, 0, scanY + 14);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.5, 'rgba(255,255,255,0.32)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, scanY - 14, width, 28);
        }
      };

      rafId = requestAnimationFrame(render);
    };

    if (sourceImg.complete && sourceImg.naturalWidth) {
      initAndRun();
    } else {
      sourceImg.onload = initAndRun;
    }

    const handleResize = () => {
      if (sourceImg.complete && sourceImg.naturalWidth) {
        scene = buildParticles();
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [src, isMotionDisabled, imgLoaded, scrollProgressRef, onResolved]);

  const handleMouseMove = (e) => {
    if (isMotionDisabled || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    pointerRef.current = {
      x: relX,
      y: relY,
      active: true,
    };

    if (spotRef.current.isFine) {
      const pctX = Math.min(92, Math.max(8, (relX / rect.width) * 100));
      const pctY = Math.min(92, Math.max(8, (relY / rect.height) * 100));
      const nx = (relX / rect.width - 0.5) * 2;
      const ny = (relY / rect.height - 0.5) * 2;
      hoverScaleTarget.set(1.035);
      hoverXTarget.set(nx * 5);
      hoverYTarget.set(ny * 4);

      spotRef.current.targetX = pctX;
      spotRef.current.targetY = pctY;
      spotRef.current.targetAlpha = 1;
      ensureSpotlightLoop();
    }
  };

  const handleMouseLeave = () => {
    pointerRef.current.active = false;
    hoverScaleTarget.set(1);
    hoverXTarget.set(0);
    hoverYTarget.set(0);

    spotRef.current.targetX = 50;
    spotRef.current.targetY = 34;
    spotRef.current.targetAlpha = 0;
    ensureSpotlightLoop();
  };

  return (
    <motion.div
      ref={stageRef}
      style={isMotionDisabled ? undefined : photoParallaxStyle}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-[min(92vw,460px)] sm:w-[min(60vh,576px)] lg:w-[min(62vh,620px)] aspect-[1/0.95] mx-auto select-none will-change-transform"
    >
      {/* Real Untouched Portrait (always in DOM for instant fallback & final crisp state) */}
      <motion.img
        src={src}
        alt={alt}
        loading="eager"
        decoding="sync"
        onLoad={() => setImgLoaded(true)}
        style={{
          opacity: isMotionDisabled ? 1 : photoOpacity,
          scale: isMotionDisabled ? 1 : hoverScale,
          x: isMotionDisabled ? 0 : hoverX,
          y: isMotionDisabled ? 0 : hoverY,
          transformOrigin: '50% 35%',
          transition: isMotionDisabled ? 'none' : 'opacity 180ms linear',
        }}
        className="absolute inset-0 w-full h-full object-cover object-top portrait-fade-mask will-change-transform"
      />

      {/* Soft Studio Lamp Cursor Spotlight (desktop fine pointer only, clipped to portrait shape) */}
      {!isMotionDisabled && (
        <motion.div
          aria-hidden="true"
          style={{
            opacity: photoOpacity,
            scale: hoverScale,
            x: hoverX,
            y: hoverY,
            transformOrigin: '50% 35%',
          }}
          className="absolute inset-0 pointer-events-none portrait-fade-mask will-change-transform"
        >
          <div
            ref={spotlightRef}
            data-portrait-spotlight="true"
            style={{
              opacity: 0,
              mixBlendMode: 'soft-light',
              background:
                'radial-gradient(circle 185px at var(--spot-x, 50%) var(--spot-y, 34%), rgba(255, 240, 226, 0.24) 0%, rgba(242, 89, 67, 0.08) 40%, transparent 74%)',
            }}
            className="w-full h-full"
          />
        </motion.div>
      )}

      {/* Optional subtle halftone overlay (default false) */}
      {HALFTONE_OVERLAY && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-[0.14] portrait-fade-mask"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.6) 0.7px, transparent 0.7px)',
            backgroundSize: '4px 4px',
          }}
        />
      )}

      {/* Dot-Particle Canvas Layer (middle layer with slight scroll wave drift) */}
      {!isMotionDisabled && (
        <motion.canvas
          ref={canvasRef}
          style={waveParallaxStyle}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none portrait-fade-mask will-change-transform"
        />
      )}
    </motion.div>
  );
}
