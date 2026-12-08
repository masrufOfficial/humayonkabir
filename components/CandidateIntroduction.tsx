'use client';

import React from 'react';
import Image from 'next/image';
import { Users, ShieldCheck, Compass, Quote, CheckCircle, MapPin, Award } from 'lucide-react';
import { CAMPAIGN_DATA } from '@/data/campaignData';
import type { PublicSiteData } from '@/modules/public/service';

interface CandidateIntroductionProps {
  profile?: PublicSiteData['profile'];
  section?: PublicSiteData['sections'][string];
}

export default function CandidateIntroduction({ profile, section }: CandidateIntroductionProps) {
  const badge = section?.badgeBn || 'প্রার্থীর পরিচিতি';
  const bioHeading = section?.titleBn || profile?.bioHeadingBn || CAMPAIGN_DATA.bioHeading;
  const formalPortrait = profile?.formalPortraitUrl || CAMPAIGN_DATA.formalPortrait;
  const name = profile?.nameBn || CAMPAIGN_DATA.name;
  const bioSubtitle = profile?.bioSubtitleBn || 'জনপ্রতিনিধিত্ব নয়, একজন সেবক হিসেবে বনপাড়ার মানুষের পাশে থাকতে চাই';
  const bioText = profile?.bioTextBn || CAMPAIGN_DATA.bioText;
  const bioParagraph2 = profile?.bioParagraph2Bn || CAMPAIGN_DATA.bioParagraph2;
  const specialMessage = profile?.specialMessageBn || 'বনপাড়া একটি সম্ভাবনাময় পৌরসভা। সঠিক পরিকল্পনা, স্বচ্ছ বাজেট বণ্টন এবং আধুনিক জনসেবা প্ল্যাটফর্মের মাধ্যমে এটিকে উত্তরবঙ্গের অন্যতম মডেল পৌরসভায় রূপান্তর করা সম্ভব।';
  const credoQuote = profile?.credoQuoteBn || 'বনপাড়ার উন্নয়ন হবে প্রতিটি নাগরিকের মতামত ও সম্মানের ভিত্তিতে।';
  const values = profile?.values?.length ? profile.values : CAMPAIGN_DATA.values;
  return (
    <section id="about" className="py-20 lg:py-28 bg-[#F5F8F4] relative subtle-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#004225]/10 text-[#004225] text-sm font-bold mb-3 border border-[#004225]/15">
            <span className="w-2 h-2 rounded-full bg-[#D71920]" />
            {badge}
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#173B2A] tracking-tight bangla-headline mb-4">
            {bioHeading}
          </h2>
          <div className="w-20 h-1.5 bg-[#D71920] mx-auto rounded-full" />
        </div>

        {/* Editorial Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          
          {/* Candidate Portrait Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md">
              
              {/* Outer Decorative Frame */}
              <div className="absolute -inset-3 bg-gradient-to-tr from-[#004225] via-[#36B34A] to-[#D71920] rounded-3xl opacity-20 blur-lg" />
              
              <div className="relative bg-white rounded-3xl p-4 shadow-xl border border-[#D8E5DC] overflow-hidden">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gray-100">
                  <Image
                    src={formalPortrait}
                    alt={`${name} - প্রার্থীর আনুষ্ঠানিক প্রতিকৃতি`}
                    fill
                    className="object-cover object-top hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#003B24]/70 via-transparent to-transparent" />
                  
                  {/* Overlay Name on Image */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-xs bg-[#D71920] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      প্রার্থী
                    </span>
                    <h3 className="text-xl font-bold mt-1">{name}</h3>
                    <p className="text-xs text-gray-200 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#36B34A]" />
                      বনপাড়া পৌরসভা, নাটোর
                    </p>
                  </div>
                </div>

                {/* Candidate Credo Box */}
                <div className="p-4 bg-[#F5F8F4] rounded-xl mt-4 border border-[#D8E5DC] flex items-center gap-3">
                  <Quote className="w-8 h-8 text-[#004225] shrink-0 opacity-80" />
                  <p className="text-xs sm:text-sm font-semibold text-[#173B2A] italic">
                    “{credoQuote}”
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Editorial Biography */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="prose prose-lg max-w-none text-[#173B2A]">
              <div className="flex items-center gap-2 mb-3">
                <Award className="w-5 h-5 text-[#36B34A]" />
                <span className="text-sm font-bold text-[#004225] uppercase tracking-wider">
                  সুশাসনের অঙ্গীকার ও উন্নয়ন ভাবনা
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-[#003B24] mb-5 leading-snug">
                {bioSubtitle}
              </h3>

              <p className="text-base sm:text-lg text-[#173B2A] bangla-body mb-5 font-normal">
                {bioText}
              </p>

              <p className="text-base sm:text-lg text-gray-700 bangla-body mb-6 font-normal">
                {bioParagraph2}
              </p>

              <div className="p-4 rounded-xl bg-white border-l-4 border-[#004225] shadow-sm mb-6">
                <p className="text-sm text-gray-600 font-medium">
                  <strong className="text-[#004225]">বিশেষ বার্তা:</strong> {specialMessage}
                </p>
              </div>

              {/* Verified Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-5 h-5 text-[#36B34A] shrink-0" />
                  <span className="text-sm font-semibold text-[#173B2A]">সার্বক্ষণিক নাগরিক পরামর্শ গ্রহণের প্রত্যয়</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-5 h-5 text-[#36B34A] shrink-0" />
                  <span className="text-sm font-semibold text-[#173B2A]">দল-মত নির্বিশেষে সার্বজনীন সেবা</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-5 h-5 text-[#36B34A] shrink-0" />
                  <span className="text-sm font-semibold text-[#173B2A]">পৌর প্রশাসনিক কাজে শতভাগ স্বচ্ছতা</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-5 h-5 text-[#36B34A] shrink-0" />
                  <span className="text-sm font-semibold text-[#173B2A]">টেকসই ও পরিবেশবান্ধব উন্নয়ন দর্শন</span>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* 3 Compact Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((val, idx) => {
            const icons = [
              <Users key="1" className="w-7 h-7 text-[#004225]" />,
              <ShieldCheck key="2" className="w-7 h-7 text-[#004225]" />,
              <Compass key="3" className="w-7 h-7 text-[#004225]" />
            ];

            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 sm:p-7 shadow-sm border border-[#D8E5DC] hover:border-[#36B34A] hover:shadow-md transition-all duration-300 relative group"
              >
                <div className="w-14 h-14 rounded-xl bg-[#004225]/10 flex items-center justify-center mb-5 group-hover:bg-[#004225] group-hover:text-white transition-colors duration-300">
                  <div className="group-hover:text-white transition-colors">
                    {icons[idx % icons.length]}
                  </div>
                </div>
                <span className="text-xs font-bold text-[#D71920] uppercase tracking-wider block mb-1">
                  প্রস্তাবিত অগ্রাধিকার ০{idx + 1}
                </span>
                <h4 className="text-xl font-bold text-[#003B24] mb-2.5">
                  {val.title}
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {val.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
