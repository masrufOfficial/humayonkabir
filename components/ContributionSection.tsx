'use client';

import React, { useState } from 'react';
import { Sparkles, Layers, ShieldCheck, HeartHandshake } from 'lucide-react';
import ContributionCard from './ContributionCard';
import ContributionModal from './ContributionModal';
import { 
  CONTRIBUTIONS_DATA, 
  CONTRIBUTION_CATEGORIES, 
  ContributionItem 
} from '@/data/campaignData';
import type { PublicSiteData } from '@/modules/public/service';

interface ContributionSectionProps {
  activities?: PublicSiteData['activities'];
  gallery?: PublicSiteData['gallery'];
  section?: PublicSiteData['sections'][string];
}

export default function ContributionSection({ activities, gallery, section }: ContributionSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('সবগুলো');
  const [activeModalItem, setActiveModalItem] = useState<ContributionItem | null>(null);

  const items: ContributionItem[] = activities?.length
    ? activities.map((a, idx) => ({
        id: idx + 1,
        title: a.titleBn,
        date: a.dateLabelBn,
        location: a.locationBn,
        category: a.categoryBn as ContributionItem['category'],
        description: a.descriptionBn,
        details: a.detailsBn,
        imageUrl: a.imageUrl || undefined,
        isVerified: a.isVerified,
        statusText: a.statusTextBn,
      }))
    : CONTRIBUTIONS_DATA;

  const categories = Array.from(
    new Set(['সবগুলো', ...CONTRIBUTION_CATEGORIES.slice(1), ...items.map((i) => i.category)])
  );

  const filteredItems = selectedCategory === 'সবগুলো'
    ? items
    : items.filter((item) => item.category === selectedCategory);

  const badge = section?.badgeBn || 'সামাজিক সম্পৃক্ততা ও কার্যক্রম';
  const heading = section?.titleBn || 'মানুষের জন্য কাজ, বনপাড়ার অগ্রযাত্রা';
  const subtitle = section?.subtitleBn || 'বনপাড়া পৌরসভার বিভিন্ন ওয়ার্ডে গৃহীত ইতিবাচক সামাজিক উদ্যোগ, সেবামূলক কার্যক্রম ও জনসম্পৃক্ততার চিত্র।';

  return (
    <section id="contributions" className="py-20 lg:py-28 bg-white relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#004225]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#004225]/10 text-[#004225] text-sm font-bold mb-3 border border-[#004225]/15">
            <HeartHandshake className="w-4 h-4 text-[#D71920]" />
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

        {/* Category Filters */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-12">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#004225] ${
                  isActive
                    ? 'bg-[#004225] text-white shadow-md'
                    : 'bg-[#F5F8F4] text-[#173B2A] hover:bg-[#EBF2EC] border border-[#D8E5DC]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Grid of Contribution Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-14">
          {filteredItems.map((item) => (
            <ContributionCard
              key={item.id}
              item={item}
              onSelect={(it) => setActiveModalItem(it)}
            />
          ))}
        </div>

        {/* Published Photo Gallery (Managed from Admin Panel) */}
        {gallery && gallery.length > 0 && (
          <div className="mb-14">
            <h3 className="text-2xl font-bold text-[#003B24] text-center mb-6">
              প্রচারণা ও কার্যক্রম গ্যালারি
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {gallery.slice(0, 6).map((img) => (
                <div
                  key={img.id}
                  className="bg-[#F5F8F4] rounded-2xl overflow-hidden border border-[#D8E5DC] shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.imageUrl}
                      alt={img.altTextBn || img.titleBn}
                      className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-bold text-[#004225] bg-[#004225]/10 px-2.5 py-0.5 rounded-full">
                      {img.categoryNameBn}
                    </span>
                    <h4 className="text-base font-bold text-[#003B24] mt-2">{img.titleBn}</h4>
                    {img.descriptionBn && (
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">{img.descriptionBn}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Verified Notice / Policy */}
        <div className="max-w-3xl mx-auto text-center bg-[#F5F8F4] p-5 rounded-2xl border border-[#D8E5DC]">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#004225] mb-1">
            <ShieldCheck className="w-4 h-4 text-[#36B34A]" />
            <span>সততা ও তথ্য নির্ভুলতার অঙ্গীকার</span>
          </div>
          <p className="text-xs text-gray-500 max-w-xl mx-auto">
            আমরা কোনো অতিরঞ্জিত পরিসংখ্যান বা অলীক কৃতিত্বের দাবি করি না। এখানে প্রদর্শিত প্রতিটি কার্যক্রম প্রার্থীর প্রকৃত সামাজিক সম্পৃক্ততা ও এলাকার মানুষের সাথে কাজ করার বাস্তব অভিজ্ঞতা ভিত্তিক।
          </p>
        </div>

      </div>

      {/* Details Modal */}
      <ContributionModal
        item={activeModalItem}
        onClose={() => setActiveModalItem(null)}
      />
    </section>
  );
}
