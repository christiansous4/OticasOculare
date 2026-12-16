import { ReactNode, useEffect, useRef } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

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
    let currentOpacity = 1;
    let currentY = 0;
    let initialized = false;

    const computeTargets = () => {
      const vh = window.innerHeight || 1;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const maxScroll = Math.max(0, docHeight - vh);
      const rect = el.getBoundingClientRect();

      if (hasFocusRef.current) {
        return { targetOpacity: 1, targetY: 0 };
      }

      // Gradual fade-out over a wide band near the top
      const topStart = 148;
      const topDistance = clamp(rect.height * 1.25, 320, vh * 0.78);
      let topProgress = 1;
      if (scrollY > 6 && rect.top < topStart) {
        topProgress = smootherstep(1 - (topStart - rect.top) / topDistance);
      }

      // Gradual fade-in / fade-out over a wide band near the bottom
      const bottomDistance = clamp(vh * 0.52, 300, 420);
      const staggerOffset = Math.min(delayMs * 0.25, 40);
      let bottomProgress = smootherstep((vh - rect.top - staggerOffset) / bottomDistance);

      // Keep elements near the bottom of the page smoothly visible at the end
      const remainingScroll = Math.max(0, maxScroll - scrollY);
      if (rect.top < vh - 20 && remainingScroll < 220) {
        const bottomEdgeBoost = smootherstep(1 - remainingScroll / 220);
        bottomProgress = Math.max(bottomProgress, bottomEdgeBoost);
      }

      if (scrollY <= 6 && rect.top < vh * 0.92) {
        bottomProgress = 1;
      }

      const targetOpacity = Math.min(topProgress, bottomProgress);

      let targetY = 0;
      if (topProgress < bottomProgress) {
        targetY = -(1 - topProgress) * 8;
      } else if (bottomProgress < 1) {
        targetY = (1 - bottomProgress) * 8;
      }

      return { targetOpacity, targetY };
    };

    const tick = () => {
      rafId = 0;
      const { targetOpacity, targetY } = computeTargets();

      if (!initialized) {
        currentOpacity = targetOpacity;
        currentY = targetY;
        initialized = true;
      } else {
        const ease = 0.085;
        currentOpacity += (targetOpacity - currentOpacity) * ease;
        currentY += (targetY - currentY) * ease;
      }

      const opacityDone = Math.abs(targetOpacity - currentOpacity) < 0.002;
      const yDone = Math.abs(targetY - currentY) < 0.08;

      if (opacityDone && yDone) {
        currentOpacity = targetOpacity;
        currentY = targetY;
      }

      el.style.opacity = currentOpacity.toFixed(3);
      el.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;

      if (!opacityDone || !yDone) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (rafId === 0) {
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

    tick();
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
