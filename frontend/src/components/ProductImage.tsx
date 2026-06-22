/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ImageIcon } from 'lucide-react';

interface ProductImageProps {
  imageUrl: string;
  icon: string;
  color?: string;
  alt: string;
  className?: string;
  iconClassName?: string;
}

export default function ProductImage({
  imageUrl,
  icon,
  color = '#1a1a1a',
  alt,
  className = '',
  iconClassName = 'text-6xl',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!failed && imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center relative ${className}`}
      style={{ background: `radial-gradient(circle at 50% 70%, ${color}33 0%, #f8fafc 75%)` }}
    >
      <span className={`${iconClassName} drop-shadow-sm select-none`}>{icon}</span>
      <span className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 text-[9px] font-mono text-neutral-400 bg-white/80 px-2 py-0.5 rounded-full border border-neutral-200">
        <ImageIcon size={10} />
        Ganti gambar
      </span>
    </div>
  );
}
