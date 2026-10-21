'use client';

import React from 'react';
import Image from 'next/image';

interface EmblemProps {
  size?: number;
  className?: string;
  usePanjabi?: boolean;
}

export default function Emblem({ size = 46, className = '', usePanjabi = false }: EmblemProps) {
  const imageSrc = usePanjabi ? '/images/humayonkabir.png' : '/images/poster.jpeg';

  return (
    <div 
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full group cursor-pointer transition-transform duration-300 hover:scale-105 ${className}`}
      style={{ width: size, height: size }}
      aria-label="মো: হুমায়ুন কবীর - নির্বাচনি লোগো"
      title="মো: হুমায়ুন কবীর | মেয়র প্রার্থী, বনপাড়া পৌরসভা"
    >
      {/* Outer Gradient Ring (Bangladesh Red & Green) */}
      <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#003B24] via-[#36B34A] to-[#D71920] shadow-md opacity-90 group-hover:opacity-100 transition-opacity" />

      {/* White Trim Ring */}
      <div className="relative w-full h-full rounded-full p-[2px] bg-white overflow-hidden shadow-inner flex items-center justify-center">
        {/* Candidate Photo */}
        <div className="relative w-full h-full rounded-full overflow-hidden bg-[#003B24]">
          <Image
            src={imageSrc}
            alt="মো: হুমায়ুন কবীর"
            fill
            sizes={`${size}px`}
            className="object-cover object-top scale-110"
            priority
          />
        </div>
      </div>

      {/* Mini Bangladesh Red Disc Badge at Bottom Right */}
      <div 
        className="absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-white bg-[#D71920] shadow-sm flex items-center justify-center pointer-events-none"
        style={{ width: Math.max(14, size * 0.32), height: Math.max(14, size * 0.32) }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
      </div>
    </div>
  );
}
