import React, { useEffect, useState } from 'react';
import { generateQrDataUrl } from '../utils/pdfGenerator';

interface QrCodeImageProps {
  value: string;
  size?: number;
  className?: string;
}

export const QrCodeImage: React.FC<QrCodeImageProps> = ({ value, size = 120, className = '' }) => {
  const [src, setSrc] = useState<string>('');

  useEffect(() => {
    let active = true;
    generateQrDataUrl(value).then((url) => {
      if (active) setSrc(url);
    });
    return () => {
      active = false;
    };
  }, [value]);

  if (!src) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-slate-100 animate-pulse rounded-lg ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={`QR ${value}`}
      style={{ width: size, height: size }}
      className={`rounded-lg block ${className}`}
    />
  );
};
