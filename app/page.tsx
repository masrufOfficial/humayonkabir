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
import { getPublicSiteData } from '@/modules/public/service';

export const revalidate = 60;

export default async function HomePage() {
  const site = await getPublicSiteData();

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F8F4]">
      {/* Top Sticky Navigation */}
      <Navbar profile={site.profile} />

      {/* Hero Section */}
      <HeroSection profile={site.profile} section={site.sections.hero} />

      {/* Candidate Introduction */}
      <CandidateIntroduction profile={site.profile} section={site.sections.about} />

      {/* Vision & Mission */}
      <VisionMission profile={site.profile} section={site.sections.vision} />

      {/* Development Priorities Grid */}
      <DevelopmentPriorities
        priorities={site.priorities}
        section={site.sections.priorities}
      />

      {/* Public Contributions, Community Initiatives & Gallery */}
      <ContributionSection
        activities={site.activities}
        gallery={site.gallery}
        section={site.sections.contributions}
      />

      {/* Citizen Feedback & Proposal Form */}
      <CitizenFeedback
        contact={site.contact}
        wards={site.wards}
        section={site.sections.feedback}
        privacyNoticeBn={site.privacyNoticeBn}
      />

      {/* Contact Section & Ward Coverage */}
      <ContactSection
        contact={site.contact}
        wards={site.wards}
        section={site.sections.contact}
      />

      {/* Campaign Footer */}
      <Footer profile={site.profile} section={site.sections.footer} />
    </main>
  );
}
