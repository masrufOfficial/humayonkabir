'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import CandidateIntroduction from '@/components/CandidateIntroduction';
import VisionMission from '@/components/VisionMission';
import DevelopmentPriorities from '@/components/DevelopmentPriorities';
import ContributionSection from '@/components/ContributionSection';
import CitizenFeedback from '@/components/CitizenFeedback';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#F5F8F4]">
      {/* Top Sticky Navigation */}
      <Navbar />

      {/* Hero Section */}
      <HeroSection />

      {/* Candidate Introduction */}
      <CandidateIntroduction />

      {/* Vision & Mission */}
      <VisionMission />

      {/* Development Priorities Grid */}
      <DevelopmentPriorities />

      {/* Public Contributions & Community Initiatives */}
      <ContributionSection />

      {/* Citizen Feedback & Proposal Form */}
      <CitizenFeedback />

      {/* Contact Section & Ward Coverage */}
      <ContactSection />

      {/* Campaign Footer */}
      <Footer />
    </main>
  );
}
