'use client';

import React from 'react';
import { ArrowUp, Heart, Shield } from 'lucide-react';
import Emblem from './Emblem';
import { CAMPAIGN_DATA, NAV_LINKS } from '@/data/campaignData';
import type { PublicSiteData } from '@/modules/public/service';

interface FooterProps {
  profile?: PublicSiteData['profile'];
  section?: PublicSiteData['sections'][string];
}

export default function Footer({ profile, section }: FooterProps) {
  const name = profile?.nameBn || CAMPAIGN_DATA.name;
  const designation = profile?.designationBn || CAMPAIGN_DATA.designation;
  const theme = profile?.themeBn || CAMPAIGN_DATA.theme;
  const footerNote =
    section?.subtitleBn ||
    'বনপাড়া পৌরসভাকে একটি আধুনিক, পরিকল্পিত, সুশাসিত ও নাগরিকবান্ধব নগরীতে রূপান্তর করতে আমরা সকলের দোয়া, সমর্থন ও প্রত্যক্ষ সহযোগিতা প্রত্যাশা করছি।';
  const privacyPolicy =
    section?.bodyBn ||
    'নাগরিক মতামত ফরমে সংগৃহীত তথ্য শুধুমাত্র নির্বাচনি উন্নয়ন পরিকল্পনা ও স্থানীয় অগ্রাধিকার মূল্যায়নে ব্যবহৃত হবে। কোনো বাণিজ্যিক উদ্দেশ্যে তথ্য প্রকাশ করা হবে না।';
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#002818] text-white pt-16 pb-12 border-t border-[#36B34A]/20 relative overflow-hidden">
      
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-1 bg-gradient-to-r from-transparent via-[#D71920] to-transparent opacity-80" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10 items-start">
          
          {/* Brand Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <Emblem size={48} />
              <div>
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  {name}
                </h3>
                <p className="text-[#36B34A] text-sm font-semibold">
                  {designation}
                </p>
              </div>
            </div>

            <p className="text-xl sm:text-2xl font-extrabold text-white bangla-headline leading-snug pt-2">
              “{theme}”
            </p>

            <p className="text-sm text-gray-300 leading-relaxed max-w-md font-normal">
              {footerNote}
            </p>
          </div>

          {/* Quick Links (4 cols) */}
          <div className="lg:col-span-4">
            <h4 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D71920]" />
              দ্রুত লিঙ্কসমূহ
            </h4>
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-300">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="hover:text-[#36B34A] hover:translate-x-1 transition-all py-1 inline-block"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Transparency & Disclaimer Box (3 cols) */}
          <div className="lg:col-span-3 bg-white/5 rounded-2xl p-5 border border-white/10 text-xs text-gray-300 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold">
              <Shield className="w-4 h-4 text-[#36B34A]" />
              <span>নীতিমালা ও গোপনীয়তা</span>
            </div>
            <p className="leading-relaxed">
              {privacyPolicy}
            </p>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <div>
            <p>© ২০২৭ {name} নির্বাচনি প্রচারণা। সর্বস্বত্ব সংরক্ষিত।</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-gray-300">
              বনপাড়ার সেবায় নিবেদিত <Heart className="w-3.5 h-3.5 text-[#D71920] fill-[#D71920]" />
            </span>
            <button
              onClick={scrollToTop}
              className="p-2.5 rounded-full bg-white/10 hover:bg-[#36B34A] hover:text-[#002818] text-white transition-all shadow-md focus:outline-none"
              aria-label="পৃষ্ঠার শীর্ষে ফিরে যান"
              title="শীর্ষে যান"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
