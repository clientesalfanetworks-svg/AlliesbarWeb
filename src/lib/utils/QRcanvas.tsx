import React, { useEffect, useRef } from 'react';

const QRCanvas: React.FC<{ src?: string | null; size?: number; className?: string }> = ({ src, size = 40, className }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !src) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const dpr = Math.max(window.devicePixelRatio || 1, 1);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      // Desactivar smoothing para mantener los píxeles del QR nítidos
      // @ts-ignore
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.onerror = () => {
      // si falla, limpiamos canvas
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, size]);

  return <canvas ref={ref} className={className} aria-hidden={true} />;
};
export default QRCanvas;
