import { ReactNode, useEffect, useRef } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Quintic smootherstep — zero slope and zero curvature at both 0 and 1
 * so opacity never starts or stops abruptly.
 */
function smootherstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const hasFocusRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }

    let rafId = 0;
    let lastTime = 0;
    let currentOpacity = 1;
    let currentY = 0;
    let initialized = false;

    const computeTargets = () => {
      const vh = window.innerHeight || 1;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const maxScroll = Math.max(0, docHeight - vh);
      const rect = el.getBoundingClientRect();

      // Remove our own transform offset so measurements never feedback-oscillate
      const rawTop = rect.top - currentY;
      const rawBottom = rect.bottom - currentY;

      if (hasFocusRef.current) {
        return { targetOpacity: 1, targetY: 0 };
      }

      // 1. Top fade-out: driven by the trailing edge (rawBottom), not rawTop,
      //    so tall sections stay crisp while you are reading or interacting with them
      //    and only dissolve softly as they genuinely leave above the header.
      const topExitEnd = vh < 520 ? 28 : 52;
      const topExitBand = clamp(vh * 0.36, 120, 340);
      const topExitStart = topExitEnd + topExitBand;
      const topProgress =
        rawBottom >= topExitStart
          ? 1
          : smootherstep((rawBottom - topExitEnd) / topExitBand);

      // 2. Bottom fade-in / fade-out: wide, gentle band rising from just beneath
      //    the viewport so fast drags feel velvety rather than popping in.
      const bottomEnterStart = vh + 40;
      const bottomEnterBand = clamp(vh * 0.48, 160, 460);
      const staggerOffset = Math.min(delayMs * 0.35, 52);
      let bottomProgress = smootherstep(
        (bottomEnterStart - rawTop - staggerOffset) / bottomEnterBand
      );

      // Smoothly ensure elements near the document end settle at full visibility
      const remainingScroll = Math.max(0, maxScroll - scrollY);
      if (rawTop < vh && remainingScroll < 280) {
        const bottomEdgeBoost = smootherstep(1 - remainingScroll / 280);
        bottomProgress = Math.max(bottomProgress, bottomEdgeBoost);
      }

      const targetOpacity = clamp(Math.min(topProgress, bottomProgress), 0, 1);

      // Minimalist drift: quiet vertical glide without distracting travel
      let targetY = 0;
      if (bottomProgress < topProgress) {
        targetY = (1 - bottomProgress) * 6;
      } else if (topProgress < 1) {
        targetY = -(1 - topProgress) * 4;
      }

      return { targetOpacity, targetY };
    };

    const tick = (now: number) => {
      rafId = 0;
      const { targetOpacity, targetY } = computeTargets();

      if (!initialized) {
        currentOpacity = targetOpacity;
        currentY = targetY;
        lastTime = now;
        initialized = true;
      } else {
        const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
        lastTime = now;
        // Frame-rate independent exponential smoothing for identical silkiness at 60/120Hz
        const factor = 1 - Math.exp(-5.0 * dt);
        currentOpacity += (targetOpacity - currentOpacity) * factor;
        currentY += (targetY - currentY) * factor;
      }

      const opacityDone = Math.abs(targetOpacity - currentOpacity) < 0.0015;
      const yDone = Math.abs(targetY - currentY) < 0.04;

      if (opacityDone && yDone) {
        currentOpacity = targetOpacity;
        currentY = targetY;
      }

      el.style.opacity = currentOpacity.toFixed(3);
      el.style.transform =
        Math.abs(currentY) < 0.02 ? 'translate3d(0, 0, 0)' : `translate3d(0, ${currentY.toFixed(2)}px, 0)`;

      if (!opacityDone || !yDone) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (rafId === 0) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleFocusIn = () => {
      hasFocusRef.current = true;
      scheduleTick();
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        hasFocusRef.current = el.contains(document.activeElement);
        scheduleTick();
      }, 0);
    };

    tick(performance.now());
    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });
    el.addEventListener('focusin', handleFocusIn);
    el.addEventListener('focusout', handleFocusOut);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
      el.removeEventListener('focusin', handleFocusIn);
      el.removeEventListener('focusout', handleFocusOut);
    };
  }, [delayMs]);

  return (
    <div ref={ref} className={`will-change-[opacity,transform] ${className}`}>
      {children}
    </div>
  );
}

