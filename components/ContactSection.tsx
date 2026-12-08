'use client';

import React, { useState } from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Facebook, 
  Youtube, 
  MessageCircle, 
  Share2, 
  ExternalLink 
} from 'lucide-react';
import { CAMPAIGN_DATA } from '@/data/campaignData';
import type { PublicSiteData } from '@/modules/public/service';

interface ContactSectionProps {
  contact?: PublicSiteData['contact'];
  wards?: PublicSiteData['wards'];
  section?: PublicSiteData['sections'][string];
}

export default function ContactSection({ contact, wards, section }: ContactSectionProps) {
  const [selectedWard, setSelectedWard] = useState<PublicSiteData['wards'][number] | null>(null);

  const c = contact || {
    candidateNameBn: CAMPAIGN_DATA.contact.candidateName,
    officeTitleBn: 'কেন্দ্রীয় প্রচারণা কার্যালয়',
    officeSubtitleBn: 'বনপাড়া পৌরসভা নির্বাচনি হেডকোয়ার্টার',
    officeAddressBn: CAMPAIGN_DATA.contact.officeAddress,
    officeHoursBn: 'প্রতিদিন সকাল ৯:০০ টা থেকে রাত ১০:০০ টা (সার্বক্ষণিক সহায়তা হটলাইন চালু)',
    officeInfoBn:
      'নির্বাচনি প্রচার সেল, পরামর্শ গ্রহণ কেন্দ্র অথবা সরাসরি প্রার্থীর প্রতিনিধির সাথে কথা বলতে যেকোনো সময় যোগাযোগ করতে পারেন।',
    phone: CAMPAIGN_DATA.contact.phone,
    phoneDisplay: CAMPAIGN_DATA.contact.phoneDisplay,
    emergencyHotline: null,
    email: CAMPAIGN_DATA.contact.email,
    whatsapp: CAMPAIGN_DATA.contact.whatsapp,
    googleMapsUrl: null,
    facebookUrl: CAMPAIGN_DATA.contact.facebookUrl,
    youtubeUrl: CAMPAIGN_DATA.contact.youtubeUrl,
  };

  const badge = section?.badgeBn || 'যোগাযোগ ও মতবিনিময়';
  const heading = section?.titleBn || 'আমাদের সাথে যোগাযোগ করুন';
  const subtitle = section?.subtitleBn || c.officeInfoBn;

  const wardList: PublicSiteData['wards'] = wards?.length
    ? wards
    : [1, 2, 3, 4, 5, 6, 7, 8, 9].map((w) => ({
        id: `w-${w}`,
        wardNumber: w,
        nameBn: `ওয়ার্ড ০${w}`,
        nameEn: `Ward 0${w}`,
        descriptionBn: null,
        infoBn: null,
        publicServicesBn: null,
        imageUrl: null,
      }));
  return (
    <section id="contact" className="py-20 lg:py-28 bg-white relative overflow-hidden">
      
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#004225]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#D71920]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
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

        {/* Contact Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
          
          {/* Left Column: Direct Info Cards (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            
            <div className="bg-[#F5F8F4] rounded-3xl p-6 sm:p-8 border border-[#D8E5DC] shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-[#004225] text-white flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-[#36B34A]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#003B24]">
                    {c.officeTitleBn}
                  </h3>
                  <p className="text-xs text-gray-500">{c.officeSubtitleBn}</p>
                </div>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-[#173B2A]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#D71920] shrink-0 mt-1" />
                  <div>
                    <strong className="block text-xs uppercase tracking-wider text-gray-500">ঠিকানা</strong>
                    <span>{c.officeAddressBn}</span>
                    {c.googleMapsUrl && (
                      <a
                        href={c.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#004225] hover:text-[#D71920]"
                      >
                        <span>গুগল ম্যাপে দিকনির্দেশনা দেখুন</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-[#D8E5DC]">
                  <Clock className="w-5 h-5 text-[#36B34A] shrink-0 mt-1" />
                  <div>
                    <strong className="block text-xs uppercase tracking-wider text-gray-500">সাক্ষাতের সময়</strong>
                    <span>{c.officeHoursBn}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Hotline Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Phone Action */}
              <a
                href={`tel:${c.phone}`}
                className="bg-white rounded-2xl p-5 border border-[#D8E5DC] hover:border-[#004225] hover:shadow-md transition-all group flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#004225]/10 text-[#004225] group-hover:bg-[#004225] group-hover:text-white flex items-center justify-center transition-colors">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">সরাসরি কল করুন</span>
                  <span className="text-base font-bold text-[#003B24] tracking-wide">
                    {c.phoneDisplay}
                  </span>
                </div>
              </a>

              {/* WhatsApp Action */}
              <a
                href={`https://wa.me/${c.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white rounded-2xl p-5 border border-[#D8E5DC] hover:border-[#25D366] hover:shadow-md transition-all group flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#25D366]/10 text-[#25D366] group-hover:bg-[#25D366] group-hover:text-white flex items-center justify-center transition-colors">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">হোয়াটসঅ্যাপ চ্যাট</span>
                  <span className="text-base font-bold text-[#173B2A] tracking-wide">
                    মেসেজ পাঠান
                  </span>
                </div>
              </a>

              {/* Email Action */}
              <a
                href={`mailto:${c.email}`}
                className="bg-white rounded-2xl p-5 border border-[#D8E5DC] hover:border-[#004225] hover:shadow-md transition-all group flex items-center gap-4 sm:col-span-2"
              >
                <div className="w-12 h-12 rounded-xl bg-[#004225]/10 text-[#004225] group-hover:bg-[#004225] group-hover:text-white flex items-center justify-center transition-colors">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">অফিসিয়াল ইমেইল</span>
                  <span className="text-base font-bold text-[#003B24]">
                    {c.email}
                  </span>
                </div>
              </a>

            </div>

          </div>

          {/* Right Column: Ward Overview & Social Campaign Card (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            
            <div className="bg-gradient-to-br from-[#003B24] to-[#002818] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-[#36B34A]/30 h-full flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#36B34A] text-xs font-bold mb-4">
                  পৌরসভা সীমানা ও ওয়ার্ড রূপরেখা
                </span>

                <h3 className="text-2xl font-bold text-white mb-3">
                  বনপাড়া পৌরসভা এলাকা
                </h3>

                <p className="text-sm text-gray-300 leading-relaxed mb-6 font-normal">
                  ১ থেকে ৯ নং ওয়ার্ডের প্রতিটি পাড়া-মহল্লায় আমরা পৌঁছাতে সচেষ্ট। যেকোনো এলাকার রাস্তা, লাইট বা বর্জ্য সংক্রান্ত জরুরি পরামর্শের জন্য আমাদের প্রচারকর্মীরা প্রস্তুত রয়েছেন।
                </p>

                {/* Interactive Ward List Pills */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {wardList.map((w) => {
                    const isSelected = selectedWard?.wardNumber === w.wardNumber;
                    return (
                      <button
                        type="button"
                        key={w.wardNumber}
                        onClick={() => setSelectedWard(isSelected ? null : w)}
                        className={`p-2.5 rounded-xl border text-center transition-colors ${
                          isSelected
                            ? 'bg-[#36B34A] border-[#36B34A] text-white'
                            : 'bg-white/10 border-white/10 hover:bg-white/20 text-white'
                        }`}
                      >
                        <span className="text-xs text-gray-300 block">ওয়ার্ড</span>
                        <span className="text-base font-bold">০{w.wardNumber}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedWard && (
                  <div className="mb-5 p-3.5 rounded-2xl bg-white/10 border border-white/15 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <strong className="text-sm text-white">{selectedWard.nameBn}</strong>
                      <button
                        type="button"
                        onClick={() => setSelectedWard(null)}
                        className="text-gray-300 hover:text-white"
                      >
                        ✕
                      </button>
                    </div>
                    {selectedWard.descriptionBn && (
                      <p className="text-gray-200 leading-relaxed">{selectedWard.descriptionBn}</p>
                    )}
                    {selectedWard.publicServicesBn && (
                      <p className="text-[#36B34A] font-medium">{selectedWard.publicServicesBn}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Social Media Links */}
              <div className="pt-6 border-t border-white/15">
                <span className="text-xs text-gray-400 block mb-3 font-semibold">
                  অফিসিয়াল সামাজিক যোগাযোগ মাধ্যম:
                </span>
                <div className="flex items-center gap-3">
                  <a
                    href={c.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                    <span>Facebook পেজ</span>
                  </a>
                  <a
                    href={c.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition-colors"
                  >
                    <Youtube className="w-4 h-4" />
                    <span>YouTube চ্যানেল</span>
                  </a>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
