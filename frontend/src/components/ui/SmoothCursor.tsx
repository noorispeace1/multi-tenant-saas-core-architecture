'use client';

import { useEffect, useRef } from 'react';

export function SmoothCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hovered = false;
    let pressed = false;
    let rafId = 0;

    const interactiveSelector =
      'a, button, [role="button"], input, select, textarea, label, summary';

    const updateClasses = () => {
      ring.style.opacity = visible ? '1' : '0';
      dot.style.opacity = visible ? '1' : '0';

      const scale = pressed ? 0.82 : hovered ? 1.45 : 1;
      ring.style.width = hovered ? '38px' : '30px';
      ring.style.height = hovered ? '38px' : '30px';
      ring.style.borderColor = hovered
        ? 'rgba(16, 185, 129, 0.7)'
        : 'rgba(79, 70, 229, 0.45)';
      ring.style.backgroundColor = hovered
        ? 'rgba(16, 185, 129, 0.08)'
        : 'rgba(79, 70, 229, 0.03)';
      ring.dataset.scale = String(scale);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
        updateClasses();
      }
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest(interactiveSelector));
      if (isInteractive !== hovered) {
        hovered = isInteractive;
        updateClasses();
      }
    };

    const onMouseDown = () => {
      pressed = true;
      updateClasses();
    };

    const onMouseUp = () => {
      pressed = false;
      updateClasses();
    };

    const onMouseLeave = () => {
      visible = false;
      updateClasses();
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      const scale = ring.dataset.scale || '1';
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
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
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden rounded-full border-[1.5px] opacity-0 transition-[width,height,border-color,background-color,opacity] duration-200 ease-out md:block"
        style={{
          width: '30px',
          height: '30px',
          willChange: 'transform',
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden h-1.5 w-1.5 rounded-full bg-indigo-600/80 opacity-0 transition-opacity duration-150 md:block"
        style={{
          willChange: 'transform',
        }}
      />
    </>
  );
}
