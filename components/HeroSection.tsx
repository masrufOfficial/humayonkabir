'use client';

import React, { useState, useRef } from 'react';
import { ArrowRight, PhoneCall, CheckCircle2, Shield, HeartHandshake, Sparkles, Award } from 'lucide-react';
import { CAMPAIGN_DATA } from '@/data/campaignData';
import type { PublicSiteData } from '@/modules/public/service';

interface HeroSectionProps {
  profile?: PublicSiteData['profile'];
  section?: PublicSiteData['sections'][string];
}

export default function HeroSection({ profile, section }: HeroSectionProps) {
  const eyebrow = section?.badgeBn || profile?.eyebrowBn || 'আসন্ন পৌরসভা নির্বাচন ২০২৭ • পরিবর্তনের প্রত্যয়';
  const headline = profile?.heroHeadlineBn || CAMPAIGN_DATA.heroHeadline;
  const headlineAccent = profile?.heroHeadlineAccentBn || CAMPAIGN_DATA.heroHeadlineAccent;
  const name = profile?.nameBn || CAMPAIGN_DATA.name;
  const support = section?.subtitleBn || profile?.heroSupportBn || CAMPAIGN_DATA.heroSupport;
  const heroPortrait = profile?.heroPortraitUrl || CAMPAIGN_DATA.heroPortrait;
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Gentle mouse parallax for desktop
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 0, y: 0 });
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative hero-pattern flex items-center pt-20 sm:pt-24 pb-10 lg:py-16 overflow-hidden min-h-0 lg:min-h-screen"
    >
      {/* Decorative Background Lighting & Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Soft top-right ambient emerald glow */}
        <div className="absolute -top-32 -right-32 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-[#36B34A]/15 rounded-full blur-3xl" />
        {/* Soft bottom-left ambient red glow */}
        <div className="absolute -bottom-32 -left-32 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-[#D71920]/15 rounded-full blur-3xl" />
        
        {/* Thin vertical accent lines */}
        <div className="absolute left-[8%] top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-[#36B34A]/25 to-transparent hidden md:block" />
        <div className="absolute right-[8%] top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-white/10 to-transparent hidden md:block" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          {/* Main Content Column (7 cols on desktop) */}
          <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left z-20">
            
            {/* Clean Campaign Eyebrow Badge (No duplicate text) */}
            <div className="inline-flex items-center justify-center lg:justify-start mb-2.5 sm:mb-3">
              <span className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/10 border border-[#36B34A]/40 text-[#36B34A] text-[11px] sm:text-xs font-semibold tracking-wide backdrop-blur-md shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#D71920] animate-pulse" />
                {eyebrow}
              </span>
            </div>

            {/* Main Campaign Headline */}
            <h1 className="text-2xl sm:text-4xl lg:text-6xl xl:text-7xl font-extrabold text-white bangla-headline leading-tight tracking-tight mb-2 sm:mb-3">
              {headline} <br className="hidden sm:inline" />
              <span className="text-white drop-shadow-sm relative inline-block">
                {headlineAccent}
                <span className="absolute -bottom-1 left-0 right-0 h-1 sm:h-1.5 bg-[#D71920] rounded-full" />
              </span>
            </h1>

            {/* Candidate Identity Line (Unified, elegant badge) */}
            <div className="inline-flex items-center justify-center lg:justify-start gap-2 mb-2 sm:mb-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-xl bg-[#002818]/90 border border-[#36B34A]/40 text-white shadow-md">
                <Award className="w-4 h-4 text-[#36B34A]" />
                <span className="text-xs sm:text-sm font-bold text-gray-200">
                  মেয়র পদপ্রার্থী: <strong className="text-white font-extrabold">{name}</strong>
                </span>
              </div>
            </div>

            {/* Mobile-Only Pop-out Stage (Compact, Tight, No Huge Empty Gap!) */}
            <div className="block lg:hidden my-2">
              <div className="relative w-[280px] sm:w-[330px] h-[280px] sm:h-[330px] mx-auto flex items-center justify-center">
                <svg
                  viewBox="0 0 1000 1000"
                  className="w-full h-full drop-shadow-[0_15px_35px_rgba(0,0,0,0.65)] select-none"
                >
                  <defs>
                    <clipPath id="mobile-candidate-popout-clip">
                      {/* Clips bottom panjabi and other arm seamlessly to the circle curve */}
                      <circle cx="520" cy="590" r="375" />
                      {/* Preserves the entire raised fist, arm, sleeve, and head 100% naturally */}
                      <polygon points="-120,-60 720,-60 720,300 520,590 520,785 -120,785" />
                    </clipPath>
                  </defs>

                  {/* Ambient Rings */}
                  <circle cx="520" cy="590" r="410" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
                  <circle cx="520" cy="590" r="440" fill="none" stroke="rgba(54,179,74,0.3)" strokeWidth="3" strokeDasharray="10 10" />

                  {/* Solid Bangladesh Red Disc (Flawless circle, 1 color, no oval) */}
                  <circle cx="520" cy="590" r="375" fill="#D71920" />
                  <circle cx="520" cy="590" r="375" fill="none" stroke="#ba141a" strokeWidth="6" />

                  {/* Candidate image: Fist & Head pop out above & left, lower body & other arm blend into circle shape */}
                  <image
                    href={heroPortrait}
                    x="-75"
                    y="0"
                    width="1200"
                    height="1060"
                    preserveAspectRatio="xMidYMid meet"
                    clipPath="url(#mobile-candidate-popout-clip)"
                  />
                </svg>

                {/* Floating 3D Badge on Mobile */}
                <div className="absolute bottom-2 left-2 z-30 bg-[#002818]/95 backdrop-blur-md border border-[#36B34A]/60 text-white px-2.5 py-1 rounded-xl shadow-xl flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#36B34A] shadow-[0_0_8px_#36B34A] animate-pulse" />
                  <div className="text-left">
                    <p className="text-[9px] text-gray-300 leading-tight">মেয়র পদপ্রার্থী</p>
                    <p className="text-[11px] font-bold text-white leading-tight">বনপাড়া পৌরসভা</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Supporting Text */}
            <p className="text-xs sm:text-base lg:text-lg text-gray-200 bangla-body max-w-2xl mx-auto lg:mx-0 mb-4 sm:mb-5 font-normal leading-relaxed">
              {support}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 mb-5 sm:mb-7 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => scrollTo('priorities')}
                className="w-full sm:w-auto campaign-btn-primary px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl text-sm sm:text-base font-bold flex items-center justify-center gap-2.5 shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#D71920]"
              >
                <span>আমাদের পরিকল্পনা দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="w-full sm:w-auto campaign-btn-secondary px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl text-sm sm:text-base font-bold flex items-center justify-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white"
              >
                <PhoneCall className="w-4 h-4 text-[#36B34A]" />
                <span>যোগাযোগ করুন</span>
              </button>
            </div>

            {/* Campaign Pillar Badges - 100% crisp and unmasked text */}
            <div className="pt-3.5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-left">
              <div className="flex items-center gap-2 text-white bg-white/5 sm:bg-transparent p-2 sm:p-0 rounded-xl border border-white/10 sm:border-0">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#36B34A] shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold">জনসম্পৃক্ততা</span>
              </div>
              <div className="flex items-center gap-2 text-white bg-white/5 sm:bg-transparent p-2 sm:p-0 rounded-xl border border-white/10 sm:border-0">
                <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#36B34A] shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold">স্বচ্ছ প্রশাসন</span>
              </div>
              <div className="flex items-center gap-2 text-white bg-white/5 sm:bg-transparent p-2 sm:p-0 rounded-xl border border-white/10 sm:border-0">
                <HeartHandshake className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#36B34A] shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold">নাগরিক অধিকার</span>
              </div>
              <div className="flex items-center gap-2 text-white bg-white/5 sm:bg-transparent p-2 sm:p-0 rounded-xl border border-white/10 sm:border-0">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#36B34A] shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold">পরিকল্পিত নগর</span>
              </div>
            </div>

          </div>

          {/* Desktop-Only Candidate Stage:
              - Pure, solid, perfect circular Bangladesh Red disc (NO oval distortion, NO split two-tone color line).
              - The candidate is BIG and heroic.
              - The fist hand (left side) and head freely pop OUT of the circle on top-left.
              - The lower body and the other hand (right side) blend directly on the circle shape!
          */}
          <div 
            className="hidden lg:flex lg:col-span-5 relative items-center justify-center select-none py-2"
          >
            <div 
              ref={containerRef}
              className="relative w-[500px] xl:w-[560px] h-[500px] xl:h-[560px] flex items-center justify-center animate-float-3d"
              style={{
                transform: `translate(${mousePos.x * 10}px, ${mousePos.y * 8}px)`,
                transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <svg
                viewBox="0 0 1000 1000"
                className="w-full h-full drop-shadow-[0_25px_50px_rgba(0,0,0,0.7)] select-none"
              >
                <defs>
                  {/* Master Pop-Out Clip:
                      1. The circle clips the lower body and other arm seamlessly to the circle shape.
                      2. The polygon preserves the head and entire raised fist arm unclipped without any jagged cuts. */}
                  <clipPath id="desktop-candidate-popout-clip">
                    <circle cx="520" cy="590" r="375" />
                    <polygon points="-120,-60 720,-60 720,300 520,590 520,785 -120,785" />
                  </clipPath>
                </defs>

                {/* Ambient Concentric Rings */}
                <circle cx="520" cy="590" r="410" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
                <circle cx="520" cy="590" r="440" fill="none" stroke="rgba(54,179,74,0.3)" strokeWidth="3" strokeDasharray="10 10" />

                {/* Pure Solid Bangladesh Red Disc (Flawless 1:1 circle, 1 uniform color, no oval) */}
                <circle cx="520" cy="590" r="375" fill="#D71920" />
                <circle cx="520" cy="590" r="375" fill="none" stroke="#ba141a" strokeWidth="6" />

                {/* BIG Heroic Candidate Portrait:
                    - Raised fist hand & head pop OUT of the circle on top-left naturally!
                    - Lower body and other arm blend smoothly on the circle shape! */}
                <image
                  href="/images/humayonkabir.png"
                  x="-75"
                  y="0"
                  width="1200"
                  height="1060"
                  preserveAspectRatio="xMidYMid meet"
                  clipPath="url(#desktop-candidate-popout-clip)"
                />
              </svg>

              {/* Floating Identity Badge */}
              <div 
                className="absolute bottom-4 left-2 z-30 bg-[#002818]/95 backdrop-blur-md border border-[#36B34A]/60 text-white px-3.5 py-2 rounded-xl shadow-2xl flex items-center gap-2.5 pointer-events-auto"
                style={{
                  boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.7), 0 0 20px rgba(54, 179, 74, 0.3)',
                }}
              >
                <div className="w-3 h-3 rounded-full bg-[#36B34A] shadow-[0_0_10px_#36B34A] animate-pulse" />
                <div>
                  <p className="text-[10px] text-gray-300 font-medium leading-tight">মেয়র পদপ্রার্থী</p>
                  <p className="text-xs sm:text-sm font-bold text-white tracking-wide leading-tight">বনপাড়া পৌরসভা</p>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
