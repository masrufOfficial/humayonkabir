'use client';

import React, { useEffect } from 'react';
import { X, Calendar, MapPin, Tag, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ContributionItem } from '@/data/campaignData';

interface ContributionModalProps {
  item: ContributionItem | null;
  onClose: () => void;
}

export default function ContributionModal({ item, onClose }: ContributionModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (item) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#D8E5DC] p-6 sm:p-8 z-10 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#004225]"
          aria-label="বন্ধ করুন"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Category Pill */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#004225]/10 text-[#004225] text-xs font-bold mb-4">
          <Tag className="w-3.5 h-3.5 text-[#D71920]" />
          <span>{item.category}</span>
        </div>

        {/* Modal Title */}
        <h3 className="text-xl sm:text-2xl font-bold text-[#003B24] bangla-headline leading-snug mb-4 pr-6">
          {item.title}
        </h3>

        {/* Meta Info: Date and Location */}
        <div className="flex flex-wrap gap-4 py-3 border-y border-gray-100 mb-5 text-xs sm:text-sm text-gray-600">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#36B34A]" />
            <span>সময়কাল: {item.date}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#D71920]" />
            <span>স্থান: {item.location}</span>
          </div>
        </div>

        {/* Content Details */}
        <div className="space-y-4 mb-6">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
              কার্যক্রমের বিবরণ
            </h4>
            <p className="text-sm sm:text-base text-[#173B2A] leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="bg-[#F5F8F4] p-4 rounded-2xl border border-[#D8E5DC]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#004225] mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#36B34A]" />
              বাস্তবায়ন ও ফলাফল
            </h4>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              {item.details}
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <ShieldAlert className="w-4 h-4 text-[#36B34A]" />
            <span>{item.statusText}</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#004225] text-white text-xs sm:text-sm font-bold hover:bg-[#003B24] transition-colors"
          >
            ঠিক আছে
          </button>
        </div>

      </div>
    </div>
  );
}
