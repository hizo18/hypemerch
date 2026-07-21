/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductImage as ProductImageType } from '../types';

interface ProductImageProps {
  imageUrl: string;
  icon: string;
  color?: string;
  alt: string;
  className?: string;
  iconClassName?: string;
  images?: ProductImageType[];
}

export default function ProductImage({
  imageUrl,
  icon,
  color = '#1a1a1a',
  alt,
  className = '',
  iconClassName = 'text-6xl',
  images = [],
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const hasMultipleImages = images && images.length > 0;
  
  const sortedImages = hasMultipleImages 
    ? [...images].sort((a, b) => (a.isPrimary === b.isPrimary ? 0 : a.isPrimary ? -1 : 1))
    : [];

  const currentImg = hasMultipleImages ? sortedImages[currentIndex].imagePath : imageUrl;

  let srcUrl = currentImg;
  if (currentImg && currentImg.startsWith('/storage/')) {
    srcUrl = `http://localhost:8000${currentImg}`;
  }

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasMultipleImages) return;
    setCurrentIndex((prev) => (prev === sortedImages.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasMultipleImages) return;
    setCurrentIndex((prev) => (prev === 0 ? sortedImages.length - 1 : prev - 1));
  };

  if (!failed && srcUrl) {
    return (
      <div className={`relative w-full h-full group/slider overflow-hidden ${className}`}>
        <img
          src={srcUrl}
          alt={alt}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500"
        />
        {hasMultipleImages && sortedImages.length > 1 && (
          <>
            <button 
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-white text-black opacity-0 group-hover/slider:opacity-100 transition-opacity z-10 shadow-sm cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-white text-black opacity-0 group-hover/slider:opacity-100 transition-opacity z-10 shadow-sm cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>

            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
              {sortedImages.map((_, idx) => (
                <div 
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-white scale-125' : 'bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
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
