'use client';

import React from 'react';
import { 
  Milestone, 
  Trash2, 
  Droplets, 
  FileCheck, 
  GraduationCap, 
  Trees, 
  Info, 
  CheckCircle2, 
  ArrowRight 
} from 'lucide-react';
import { DEVELOPMENT_PRIORITIES } from '@/data/campaignData';
import type { PublicSiteData } from '@/modules/public/service';

interface DevelopmentPrioritiesProps {
  priorities?: PublicSiteData['priorities'];
  section?: PublicSiteData['sections'][string];
}

export default function DevelopmentPriorities({ priorities, section }: DevelopmentPrioritiesProps) {
  const list = priorities?.length
    ? priorities
    : DEVELOPMENT_PRIORITIES.map((p) => ({
        id: String(p.id),
        titleBn: p.title,
        descriptionBn: p.description,
        icon: p.icon,
        detailsBn: p.details,
        imageUrl: null,
      }));
  const badge = section?.badgeBn || 'উন্নয়ন ভাবনা ও রূপরেখা';
  const heading = section?.titleBn || 'উন্নত বনপাড়া গড়ার পরিকল্পনা';
  const subtitle = section?.subtitleBn || 'নাগরিকদের দৈনন্দিন দুর্ভোগ লাঘব ও উন্নত জীবনমান নিশ্চিত করতে আমাদের প্রস্তাবিত ৬ দফা অগ্রাধিকার খাত।';
  const notice = section?.bodyBn || '* উল্লিখিত পরিকল্পনাগুলো বনপাড়া পৌরসভার সার্বিক উন্নয়নের লক্ষ্যে প্রস্তুতকৃত প্রস্তাবিত অগ্রাধিকার কর্মসূচি। প্রকল্পসমূহের বাস্তবায়ন স্থানীয় জনসাধারণের চাহিদা নির্ধারণ, সম্ভাব্যতা সমীক্ষা, বাজেট বরাদ্দ এবং প্রযোজ্য সরকারি কর্তৃপক্ষের আনুষ্ঠানিক নীতি ও অনুমোদনের সাপেক্ষে সম্পন্ন করা হবে।';
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Milestone':
        return <Milestone className="w-8 h-8 text-[#004225]" />;
      case 'Trash2':
        return <Trash2 className="w-8 h-8 text-[#004225]" />;
      case 'Droplets':
        return <Droplets className="w-8 h-8 text-[#004225]" />;
      case 'FileCheck':
        return <FileCheck className="w-8 h-8 text-[#004225]" />;
      case 'GraduationCap':
        return <GraduationCap className="w-8 h-8 text-[#004225]" />;
      case 'Trees':
        return <Trees className="w-8 h-8 text-[#004225]" />;
      default:
        return <CheckCircle2 className="w-8 h-8 text-[#004225]" />;
    }
  };

  return (
    <section id="priorities" className="py-20 lg:py-28 bg-[#F5F8F4] relative subtle-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#004225]/10 text-[#004225] text-sm font-bold mb-3 border border-[#004225]/15">
            <span className="w-2 h-2 rounded-full bg-[#D71920]" />
            {badge}
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#173B2A] tracking-tight bangla-headline mb-4">
            {heading}
          </h2>
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            {subtitle}
          </p>
          <div className="w-20 h-1.5 bg-[#D71920] mx-auto rounded-full mt-4" />
        </div>

        {/* Priority Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {list.map((priority, index) => (
            <div
              key={priority.id}
              className="priority-card bg-white rounded-2xl p-7 border border-[#D8E5DC] shadow-sm flex flex-col justify-between group hover:border-[#36B34A]"
            >
              <div>
                {priority.imageUrl && (
                  <div className="aspect-[16/9] rounded-xl overflow-hidden mb-5 bg-[#F5F8F4]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={priority.imageUrl} alt={priority.titleBn} className="w-full h-full object-cover" />
                  </div>
                )}
                {/* Header with Icon & Index Badge */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-14 h-14 rounded-xl bg-[#004225]/10 flex items-center justify-center group-hover:bg-[#004225] transition-colors duration-300">
                    <div className="group-hover:text-white transition-colors duration-300">
                      {getIcon(priority.icon)}
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold text-[#D8E5DC] group-hover:text-[#36B34A] transition-colors">
                    ০{index + 1}
                  </span>
                </div>

                {/* Bengali Title */}
                <h3 className="text-xl font-bold text-[#003B24] mb-3 group-hover:text-[#004225] transition-colors">
                  {priority.titleBn}
                </h3>

                {/* Main Bengali Description */}
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-5 font-normal">
                  {priority.descriptionBn}
                </p>

                {/* Key Bullet Highlights */}
                <div className="space-y-2 pt-4 border-t border-gray-100 mb-6">
                  {priority.detailsBn.map((detail, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-gray-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#36B34A] shrink-0 mt-1.5" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer Indicator */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-[#004225] font-semibold">
                <span>প্রস্তাবিত অগ্রাধিকার কর্মসূচি</span>
                <ArrowRight className="w-4 h-4 text-[#36B34A] group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimer / Transparency Box */}
        <div className="max-w-4xl mx-auto bg-white rounded-2xl p-5 sm:p-6 border border-[#D8E5DC] shadow-sm flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-[#004225]/10 text-[#004225] shrink-0 mt-0.5">
            <Info className="w-5 h-5 text-[#D71920]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#003B24] mb-1">
              স্বচ্ছতা ও নীতিগত স্পষ্টীকরণ
            </h4>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {notice}
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
