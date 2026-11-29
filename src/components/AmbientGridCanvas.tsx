import React, { useEffect, useRef } from 'react';

interface NodePoint {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

/**
 * Subtle interactive algorithmic lattice canvas for the Hero backdrop.
 * Nodes gently drift and bend toward pointer proximity with spring return,
 * drawing razor-thin emerald links when converging. Automatically pauses
 * when prefers-reduced-motion is enabled or tab is hidden.
 */
export const AmbientGridCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let nodes: NodePoint[] = [];
    let animId = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    const buildGrid = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = width < 640 ? 78 : 92;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const next: NodePoint[] = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = c * spacing;
          const by = r * spacing;
          next.push({
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            phase: (r * 0.7 + c * 0.45) % (Math.PI * 2),
          });
        }
      }
      nodes = next;
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(244, 246, 245, 0.14)';
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.fillRect(n.x - 1, n.y - 1, 2, 2);
      }
    };

    const tick = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.0006;
      const influenceRadius = 190;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const driftX = Math.sin(t + n.phase) * 3.5;
        const driftY = Math.cos(t * 0.9 + n.phase) * 3.5;

        let targetX = n.baseX + driftX;
        let targetY = n.baseY + driftY;

        if (pointer.active) {
          const dx = pointer.x - n.baseX;
          const dy = pointer.y - n.baseY;
          const dist = Math.hypot(dx, dy);
          if (dist < influenceRadius && dist > 0.1) {
            const force = (1 - dist / influenceRadius) * 22;
            targetX += (dx / dist) * force;
            targetY += (dy / dist) * force;
          }
        }

        n.vx += (targetX - n.x) * 0.08;
        n.vy += (targetY - n.y) * 0.08;
        n.vx *= 0.78;
        n.vy *= 0.78;
        n.x += n.vx;
        n.y += n.vy;
      }

      // Draw crisp proximity connections around cursor
      if (pointer.active) {
        ctx.lineWidth = 1;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const pd = Math.hypot(pointer.x - n.x, pointer.y - n.y);
          if (pd < influenceRadius) {
            const alpha = (1 - pd / influenceRadius) * 0.32;
            ctx.strokeStyle = `rgba(0, 230, 118, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw lattice points
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pd = pointer.active
          ? Math.hypot(pointer.x - n.x, pointer.y - n.y)
          : influenceRadius + 1;
        const near = pd < influenceRadius;
        if (near) {
          const ratio = 1 - pd / influenceRadius;
          ctx.fillStyle = `rgba(0, 230, 118, ${(0.22 + ratio * 0.65).toFixed(3)})`;
          ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
        } else {
          ctx.fillStyle = 'rgba(244, 246, 245, 0.12)';
          ctx.fillRect(n.x - 1, n.y - 1, 2, 2);
        }
      }

      animId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 &&
        pointer.x <= rect.width &&
        pointer.y >= 0 &&
        pointer.y <= rect.height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onResize = () => {
      buildGrid();
      if (reducedMotion) drawStatic();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(animId);
      } else if (!reducedMotion) {
        animId = window.requestAnimationFrame(tick);
      }
    };

    buildGrid();
    if (reducedMotion) {
      drawStatic();
    } else {
      animId = window.requestAnimationFrame(tick);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave);
      document.addEventListener('visibilitychange', onVisibilityChange);
    }
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
    />
  );
};
