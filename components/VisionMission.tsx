'use client';

import React from 'react';
import { Eye, Target, Sparkles, Check, ArrowUpRight } from 'lucide-react';
import { CAMPAIGN_DATA } from '@/data/campaignData';

export default function VisionMission() {
  return (
    <section id="vision" className="py-20 lg:py-24 bg-white relative overflow-hidden">
      
      {/* Decorative background aura */}
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#36B34A]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#D71920]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#004225]/10 text-[#004225] text-sm font-bold mb-3 border border-[#004225]/15">
            <Sparkles className="w-4 h-4 text-[#D71920]" />
            আমাদের লক্ষ্য ও অঙ্গীকার
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#173B2A] tracking-tight bangla-headline mb-4">
            ভবিষ্যৎ বনপাড়া বিনির্মাণে আমাদের দর্শন
          </h2>
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            একটি দায়িত্বশীল ও গণমুখী পৌর প্রশাসন নিশ্চিত করতে আমাদের সুনির্দিষ্ট দৃষ্টিভঙ্গি ও কার্যকর কর্মপরিকল্পনা।
          </p>
          <div className="w-20 h-1.5 bg-[#D71920] mx-auto rounded-full mt-4" />
        </div>

        {/* 2 Distinct Vision & Mission Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          
          {/* Card 1: Vision (আমাদের স্বপ্ন) - Deep Green Ambient Theme */}
          <div className="relative rounded-3xl bg-gradient-to-br from-[#003B24] to-[#004225] text-white p-8 sm:p-10 shadow-xl border border-[#36B34A]/30 flex flex-col justify-between overflow-hidden group">
            
            {/* Background design elements */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-60 h-60 rounded-full bg-white/5 pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 rounded-full bg-[#D71920]/20 blur-xl pointer-events-none" />
            <div className="absolute top-8 right-8 text-white/10 group-hover:text-white/20 transition-colors">
              <Eye className="w-24 h-24" />
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[#36B34A] text-xs sm:text-sm font-bold mb-6">
                <span className="w-2 h-2 rounded-full bg-[#36B34A]" />
                ভিশন / লক্ষ্য
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 flex items-center gap-3">
                <Eye className="w-7 h-7 text-[#36B34A]" />
                <span>{CAMPAIGN_DATA.vision.title}</span>
              </h3>

              <p className="text-base sm:text-lg text-gray-200 bangla-body mb-8 leading-relaxed font-normal">
                {CAMPAIGN_DATA.vision.text}
              </p>

              <div className="space-y-3 pt-4 border-t border-white/15">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#36B34A]/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-[#36B34A]" />
                  </div>
                  <span className="text-sm text-gray-200">পরিচ্ছন্ন ও পরিবেশবান্ধব সবুজ পৌর চত্বর</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#36B34A]/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-[#36B34A]" />
                  </div>
                  <span className="text-sm text-gray-200">দ্রুত ও নির্ভরযোগ্য ডিজিটাল নাগরিকসেবা</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#36B34A]/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-[#36B34A]" />
                  </div>
                  <span className="text-sm text-gray-200">সকল উন্নয়নমূলক কাজে নাগরিক অংশগ্রহণ</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-gray-300">
              <span>* প্রস্তাবিত উন্নয়ন লক্ষ্যমাত্রা</span>
              <span className="text-[#36B34A] font-medium flex items-center gap-1">
                বনপাড়া ২০৩০ ভিশন <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Card 2: Mission (আমাদের কর্মপরিকল্পনা) - Clean Light Green Theme */}
          <div className="relative rounded-3xl bg-[#F5F8F4] text-[#173B2A] p-8 sm:p-10 shadow-lg border-2 border-[#D8E5DC] hover:border-[#004225] transition-colors flex flex-col justify-between overflow-hidden group">
            
            {/* Background design elements */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-60 h-60 rounded-full bg-[#004225]/5 pointer-events-none" />
            <div className="absolute top-8 right-8 text-[#004225]/10 group-hover:text-[#004225]/20 transition-colors">
              <Target className="w-24 h-24" />
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#004225]/10 border border-[#004225]/20 text-[#004225] text-xs sm:text-sm font-bold mb-6">
                <span className="w-2 h-2 rounded-full bg-[#D71920]" />
                মিশন / কর্মপরিকল্পনা
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-[#003B24] mb-4 flex items-center gap-3">
                <Target className="w-7 h-7 text-[#D71920]" />
                <span>{CAMPAIGN_DATA.mission.title}</span>
              </h3>

              <p className="text-base sm:text-lg text-gray-700 bangla-body mb-8 leading-relaxed font-normal">
                {CAMPAIGN_DATA.mission.text}
              </p>

              <div className="space-y-3 pt-4 border-t border-[#D8E5DC]">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#D71920]/15 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-[#D71920]" />
                  </div>
                  <span className="text-sm text-gray-700">জবাবদিহিমূলক পৌর সেবা নিশ্চিতকরণ</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#D71920]/15 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-[#D71920]" />
                  </div>
                  <span className="text-sm text-gray-700">জরুরি নাগরিক সমস্যার অগ্রাধিকারভিত্তিক সমাধান</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#D71920]/15 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-[#D71920]" />
                  </div>
                  <span className="text-sm text-gray-700">স্থানীয় যুব ও প্রান্তিক নাগরিকদের ক্ষমতায়ন</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8 pt-6 border-t border-[#D8E5DC] flex items-center justify-between text-xs text-gray-500">
              <span>* প্রস্তাবিত বাস্তবায়ন কৌশল</span>
              <span className="text-[#004225] font-semibold flex items-center gap-1">
                জনগণের সক্রিয় অংশগ্রহণ <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
