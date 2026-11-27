'use client';

import { useEffect, useRef } from 'react';

export function SmoothCursor() {
  const pointerRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const rippleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const pointer = pointerRef.current;
    const aura = auraRef.current;
    const ripple = rippleRef.current;
    if (!pointer || !aura || !ripple) return;

    document.documentElement.classList.add('custom-cursor-active');

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let auraX = -100;
    let auraY = -100;
    let visible = false;
    let hovered = false;
    let pressed = false;
    let rafId = 0;

    const interactiveSelector =
      'a, button, [role="button"], input, select, textarea, label, summary';

    const updateState = () => {
      const op = visible ? '1' : '0';
      pointer.style.opacity = op;
      aura.style.opacity = op;

      const scale = pressed ? 0.86 : hovered ? 1.14 : 1;
      const rotate = pressed ? -8 : hovered ? -4 : 0;
      pointer.dataset.scale = String(scale);
      pointer.dataset.rotate = String(rotate);
      pointer.dataset.hover = hovered ? 'true' : 'false';

      aura.style.background = hovered
        ? 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0) 70%)'
        : 'radial-gradient(circle, rgba(79,70,229,0.22) 0%, rgba(79,70,229,0) 70%)';
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        curX = mouseX;
        curY = mouseY;
        auraX = mouseX;
        auraY = mouseY;
        visible = true;
        updateState();
      }

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest(interactiveSelector));
      if (isInteractive !== hovered) {
        hovered = isInteractive;
        updateState();
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      pressed = true;
      updateState();

      ripple.style.transition = 'none';
      ripple.style.opacity = '0.7';
      ripple.style.borderColor = hovered
        ? 'rgba(16, 185, 129, 0.85)'
        : 'rgba(79, 70, 229, 0.75)';
      ripple.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(0.35)`;
      void ripple.offsetWidth;
      ripple.style.transition =
        'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease-out';
      ripple.style.opacity = '0';
      ripple.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(1.9)`;
    };

    const onMouseUp = () => {
      pressed = false;
      updateState();
    };

    const onMouseLeave = () => {
      visible = false;
      updateState();
    };

    const tick = () => {
      // Responsive smooth glide for the mouse pointer arrow
      curX += (mouseX - curX) * 0.42;
      curY += (mouseY - curY) * 0.42;
      auraX += (mouseX - auraX) * 0.14;
      auraY += (mouseY - auraY) * 0.14;

      const scale = pointer.dataset.scale || '1';
      const rotate = pointer.dataset.rotate || '0';
      pointer.style.transform = `translate3d(${curX}px, ${curY}px, 0) scale(${scale}) rotate(${rotate}deg)`;
      aura.style.transform = `translate3d(${auraX}px, ${auraY}px, 0) translate(-50%, -50%)`;

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <>
      {/* Subtle Ambient Aura behind mouse */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9997] hidden h-12 w-12 rounded-full opacity-0 blur-md transition-opacity duration-200 md:block"
        style={{ willChange: 'transform' }}
      />

      {/* Click Pulse Ripple */}
      <div
        ref={rippleRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9998] hidden h-6 w-6 rounded-full border-[1.5px] opacity-0 md:block"
        style={{ willChange: 'transform, opacity' }}
      />

      {/* Sleek Mouse Pointer Arrow SVG */}
      <div
        ref={pointerRef}
        aria-hidden="true"
        className="group pointer-events-none fixed left-0 top-0 z-[9999] hidden opacity-0 transition-opacity duration-150 md:block"
        style={{
          transformOrigin: 'top left',
          willChange: 'transform',
          filter: 'drop-shadow(0 3px 6px rgba(15, 23, 42, 0.28))',
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="-ml-[2px] -mt-[2px]"
        >
          <defs>
            <linearGradient id="mouseGradDefault" x1="2" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
            <linearGradient id="mouseGradHover" x1="2" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#0d9488" />
            </linearGradient>
          </defs>
          <path
            d="M4.2 2.8L19.6 10.6C20.5 11.05 20.38 12.37 19.4 12.66L13.15 14.5L10.35 20.35C9.92 21.25 8.6 21.12 8.35 20.15L3.1 4.1C2.86 3.22 3.38 2.38 4.2 2.8Z"
            fill="url(#mouseGradDefault)"
            stroke="#ffffff"
            strokeWidth="1.7"
            strokeLinejoin="round"
            className="transition-all duration-150 group-data-[hover=true]:fill-[url(#mouseGradHover)]"
          />
        </svg>
      </div>
    </>
  );
}
