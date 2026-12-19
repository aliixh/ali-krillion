'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  // No glow in the admin dashboard
  const isAdmin = usePathname()?.startsWith('/admin') ?? false;

  useEffect(() => {
    if (isAdmin) return;
    let rafId: number;
    let targetX = -300;
    let targetY = -300;
    let currentX = -300;
    let currentY = -300;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate(${currentX - 110}px, ${currentY - 110}px)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <div
      ref={glowRef}
      className="fixed top-0 left-0 pointer-events-none"
      aria-hidden="true"
      style={{
        width: 220,
        height: 220,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,212,71,0.07) 0%, rgba(183,156,255,0.05) 45%, transparent 70%)',
        zIndex: 60,
        willChange: 'transform',
      }}
    />
  );
}
