import {useEffect, useRef} from 'react';

interface Ripple {
  x: number;
  y: number;
  startTime: number;
}

interface AlgerianZelligeBackdropProps {
  className?: string;
}

/**
 * Interactive Algerian Zellige geometric mosaic background.
 * Renders an authentic 8-pointed Khatam star & interlocking rosette tessellation
 * that responds smoothly to pointer proximity and click ripples.
 */
export function AlgerianZelligeBackdrop({className = ''}: AlgerianZelligeBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{x: number; y: number; active: boolean}>({
    x: -1000,
    y: -1000,
    active: false,
  });
  const ripplesRef = useRef<Ripple[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let width = 0;
    let height = 0;
    const tileSize = 86;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawEightPointStar = (
      cx: number,
      cy: number,
      outerR: number,
      innerR: number,
      rotation: number,
      fillAlpha: number,
      strokeAlpha: number,
      accentIndex: number
    ) => {
      const points = 16;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);

      // 8-pointed Khatam star polygon
      ctx.beginPath();
      for (let i = 0; i < points; i++) {
        const angle = (i * Math.PI) / 8;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Vibrant Algerian Flag-inspired Zellige ceramic glaze palette (Emerald, Crimson, Gold)
      const palette = [
        `rgba(0, 98, 51, ${fillAlpha})`,
        `rgba(210, 16, 52, ${fillAlpha * 0.85})`,
        `rgba(182, 134, 44, ${fillAlpha * 0.9})`,
      ];
      ctx.fillStyle = palette[accentIndex % 3];
      ctx.fill();

      ctx.strokeStyle =
        accentIndex % 4 === 0
          ? `rgba(210, 16, 52, ${strokeAlpha * 0.78})`
          : `rgba(0, 98, 51, ${strokeAlpha})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Inner rotated octagonal jewel rosette
      const jewelR = innerR * 0.52;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(angle) * jewelR;
        const py = Math.sin(angle) * jewelR;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(182, 134, 44, ${strokeAlpha * 1.15})`;
      ctx.lineWidth = 0.75;
      ctx.stroke();

      // Interlocking frame lines connecting Zellige tiles
      const box = outerR * 1.12;
      ctx.strokeStyle = `rgba(0, 98, 51, ${strokeAlpha * 0.35})`;
      ctx.lineWidth = 0.6;
      ctx.strokeRect(-box, -box, box * 2, box * 2);

      ctx.restore();
    };

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / tileSize) + 2;
      const rows = Math.ceil(height / tileSize) + 2;
      const pointer = pointerRef.current;

      // Prune finished ripples (> 1400ms)
      ripplesRef.current = ripplesRef.current.filter((rp) => now - rp.startTime < 1400);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cx = col * tileSize + (row % 2 === 1 ? tileSize * 0.5 : 0);
          const cy = row * tileSize;

          let proximityBoost = 0;
          if (pointer.active) {
            const dx = cx - pointer.x;
            const dy = cy - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 220) {
              proximityBoost = Math.pow(1 - dist / 220, 1.8);
            }
          }

          let rippleBoost = 0;
          for (const rp of ripplesRef.current) {
            const elapsed = (now - rp.startTime) / 1000;
            const waveRadius = elapsed * 360;
            const dist = Math.hypot(cx - rp.x, cy - rp.y);
            const band = Math.abs(dist - waveRadius);
            if (band < 75) {
              rippleBoost += (1 - band / 75) * (1 - elapsed / 1.4);
            }
          }

          const energy = Math.min(1, proximityBoost + rippleBoost);
          const baseFill = 0.032 + energy * 0.16;
          const baseStroke = 0.11 + energy * 0.34;
          const gentleRotation = prefersReducedMotion ? 0 : energy * 0.22;

          drawEightPointStar(
            cx,
            cy,
            tileSize * 0.38,
            tileSize * 0.19,
            gentleRotation,
            baseFill,
            baseStroke,
            row + col
          );
        }
      }

      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(render);
      }
    };

    resize();
    render(performance.now());

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        pointerRef.current = {x, y, active: true};
      } else {
        pointerRef.current.active = false;
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        ripplesRef.current.push({x, y, startTime: performance.now()});
        if (prefersReducedMotion) render(performance.now());
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, {passive: true});
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('click', handleClick);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
