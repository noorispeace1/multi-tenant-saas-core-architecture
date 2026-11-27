'use client';

import { useEffect, useRef } from 'react';

export function SmoothCursor() {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const rippleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const glow = glowRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const ripple = rippleRef.current;
    if (!glow || !ring || !dot || !ripple) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let glowX = -100;
    let glowY = -100;
    let visible = false;
    let hovered = false;
    let pressed = false;
    let rafId = 0;

    const interactiveSelector =
      'a, button, [role="button"], input, select, textarea, label, summary';

    const updateStyle = () => {
      const op = visible ? '1' : '0';
      glow.style.opacity = op;
      ring.style.opacity = op;
      dot.style.opacity = op;

      const scale = pressed ? 0.78 : hovered ? 1.32 : 1;
      ring.dataset.scale = String(scale);
      ring.style.width = hovered ? '42px' : '32px';
      ring.style.height = hovered ? '42px' : '32px';
      ring.style.borderColor = hovered
        ? 'rgba(16, 185, 129, 0.85)'
        : 'rgba(99, 102, 241, 0.55)';
      ring.style.backgroundColor = hovered
        ? 'rgba(16, 185, 129, 0.10)'
        : 'rgba(99, 102, 241, 0.04)';
      ring.style.boxShadow = hovered
        ? '0 0 22px rgba(16, 185, 129, 0.30), inset 0 0 10px rgba(16, 185, 129, 0.14)'
        : '0 0 16px rgba(99, 102, 241, 0.18)';

      glow.style.background = hovered
        ? 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0) 70%)'
        : 'radial-gradient(circle, rgba(99,102,241,0.22) 0%, rgba(139,92,246,0) 70%)';

      dot.style.background = hovered
        ? 'linear-gradient(135deg, #10b981, #14b8a6)'
        : 'linear-gradient(135deg, #4f46e5, #7c3aed)';
      dot.style.boxShadow = hovered
        ? '0 0 12px rgba(16, 185, 129, 0.65)'
        : '0 0 10px rgba(79, 70, 229, 0.55)';
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        glowX = mouseX;
        glowY = mouseY;
        visible = true;
        updateStyle();
      }
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${pressed ? 0.8 : 1})`;

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest(interactiveSelector));
      if (isInteractive !== hovered) {
        hovered = isInteractive;
        updateStyle();
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      pressed = true;
      updateStyle();

      // Trigger subtle expanding click ripple
      ripple.style.transition = 'none';
      ripple.style.opacity = '0.75';
      ripple.style.borderColor = hovered
        ? 'rgba(16, 185, 129, 0.85)'
        : 'rgba(99, 102, 241, 0.75)';
      ripple.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(0.5)`;
      // Force layout for restart
      void ripple.offsetWidth;
      ripple.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out';
      ripple.style.opacity = '0';
      ripple.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(2.2)`;
    };

    const onMouseUp = () => {
      pressed = false;
      updateStyle();
    };

    const onMouseLeave = () => {
      visible = false;
      updateStyle();
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.17;
      ringY += (mouseY - ringY) * 0.17;
      glowX += (mouseX - glowX) * 0.1;
      glowY += (mouseY - glowY) * 0.1;

      const scale = ring.dataset.scale || '1';
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <>
      {/* Ambient Soft Aura */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9997] hidden h-16 w-16 rounded-full opacity-0 blur-md transition-opacity duration-300 md:block"
        style={{ willChange: 'transform' }}
      />
      {/* Frosted Luminous Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9998] hidden rounded-full border-[1.5px] opacity-0 backdrop-blur-[0.5px] transition-[width,height,border-color,background-color,box-shadow,opacity] duration-200 ease-out md:block"
        style={{ width: '32px', height: '32px', willChange: 'transform' }}
      />
      {/* Click Pulse Ripple */}
      <div
        ref={rippleRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9998] hidden h-7 w-7 rounded-full border-[1.5px] opacity-0 md:block"
        style={{ willChange: 'transform, opacity' }}
      />
      {/* Precision Jewel Center Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden h-2 w-2 rounded-full opacity-0 ring-2 ring-white/90 transition-[background,box-shadow,opacity] duration-150 md:block"
        style={{ willChange: 'transform' }}
      />
    </>
  );
}
