'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, PhoneCall, ChevronRight } from 'lucide-react';
import Emblem from './Emblem';
import { CAMPAIGN_DATA, NAV_LINKS } from '@/data/campaignData';
import type { PublicSiteData } from '@/modules/public/service';

interface NavbarProps {
  profile?: PublicSiteData['profile'];
}

export default function Navbar({ profile }: NavbarProps) {
  const name = profile?.nameBn || CAMPAIGN_DATA.name;
  const designation = profile?.designationBn || CAMPAIGN_DATA.designation;
  const theme = profile?.themeBn || CAMPAIGN_DATA.theme;
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      // Track active section for nav highlight
      const sections = ['home', 'about', 'vision', 'priorities', 'contributions', 'feedback', 'contact'];
      const scrollPos = window.scrollY + 120;
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#003B24]/95 backdrop-blur-md shadow-lg shadow-black/20 py-3 border-b border-[#36B34A]/20'
            : 'bg-gradient-to-b from-[#002818]/90 via-[#003B24]/60 to-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Left Brand with Emblem */}
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, '#home')}
              className="flex items-center gap-3.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#36B34A] rounded-lg p-1"
            >
              <Emblem size={44} />
              <div className="flex flex-col">
                <span className="text-white font-bold text-xl sm:text-2xl tracking-tight group-hover:text-[#36B34A] transition-colors">
                  {name}
                </span>
                <span className="text-[#36B34A] text-xs sm:text-sm font-medium tracking-wide">
                  {designation}
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="প্রধান নেভিগেশন">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.href.replace('#', '');
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#36B34A] ${
                      isActive
                        ? 'text-white bg-white/10'
                        : 'text-gray-200 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#D71920] rounded-full" />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Desktop Action CTA */}
            <div className="hidden lg:flex items-center gap-3">
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, '#contact')}
                className="campaign-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920]"
              >
                <PhoneCall className="w-4 h-4" />
                <span>যোগাযোগ করুন</span>
              </a>
            </div>

            {/* Mobile Hamburger Button */}
            <div className="flex lg:hidden items-center">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-lg text-gray-200 hover:text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#36B34A]"
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6 text-white" />
                ) : (
                  <Menu className="w-6 h-6 text-white" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer content */}
          <div className="fixed top-0 right-0 bottom-0 w-4/5 max-w-sm bg-[#002818] border-l border-[#36B34A]/20 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Header inside drawer */}
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <Emblem size={36} />
                  <div>
                    <h3 className="text-white font-bold text-lg leading-tight">{name}</h3>
                    <p className="text-[#36B34A] text-xs">{designation}</p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                  aria-label="মেনু বন্ধ করুন"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Links */}
              <nav className="mt-6 flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold text-gray-200 hover:text-white hover:bg-white/10 active:bg-white/15 transition-colors"
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </a>
                ))}
              </nav>
            </div>

            {/* Mobile Footer CTA */}
            <div className="pt-6 border-t border-white/10 flex flex-col gap-3">
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, '#contact')}
                className="w-full campaign-btn-primary inline-flex items-center justify-center gap-2 py-3 rounded-xl text-base font-bold shadow-md"
              >
                <PhoneCall className="w-4 h-4" />
                <span>যোগাযোগ করুন</span>
              </a>
              <p className="text-center text-xs text-gray-400">
                “{theme}”
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
