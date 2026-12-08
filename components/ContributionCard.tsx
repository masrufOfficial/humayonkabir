'use client';

import React from 'react';
import { Calendar, MapPin, Tag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ContributionItem } from '@/data/campaignData';

interface ContributionCardProps {
  item: ContributionItem;
  onSelect: (item: ContributionItem) => void;
}

export default function ContributionCard({ item, onSelect }: ContributionCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#D8E5DC] shadow-sm hover:border-[#36B34A] hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
      <div>
        {item.imageUrl && (
          <div className="aspect-[16/9] rounded-xl overflow-hidden mb-4 bg-[#F5F8F4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
          </div>
        )}
        {/* Top Badges: Category & Status */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#004225]/10 text-[#004225] text-xs font-bold">
            <Tag className="w-3 h-3 text-[#D71920]" />
            {item.category}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#36B34A] bg-[#36B34A]/10 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            নথিভুক্ত
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg sm:text-xl font-bold text-[#003B24] mb-3 group-hover:text-[#004225] transition-colors leading-snug">
          {item.title}
        </h3>

        {/* Meta Info */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-gray-500 mb-4 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <span>{item.date}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#D71920]" />
            <span className="truncate">{item.location}</span>
          </div>
        </div>

        {/* Short Description */}
        <p className="text-sm text-gray-600 leading-relaxed mb-6">
          {item.description}
        </p>
      </div>

      {/* Action Footer */}
      <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
        <span className="text-xs text-gray-400">{item.statusText}</span>
        <button
          type="button"
          onClick={() => onSelect(item)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#004225] group-hover:text-[#D71920] transition-colors focus:outline-none focus:underline"
        >
          <span>বিস্তারিত দেখুন</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
