'use client';

import React, { useState } from 'react';
import { Send, MessageSquareQuote, CheckCircle, AlertCircle, Phone, MessageCircle } from 'lucide-react';
import { CAMPAIGN_DATA } from '@/data/campaignData';

interface FormState {
  name: string;
  area: string;
  contact: string;
  topic: string;
  message: string;
}

export default function CitizenFeedback() {
  const [formData, setFormData] = useState<FormState>({
    name: '',
    area: '',
    contact: '',
    topic: 'রাস্তা ও ড্রেনেজ সমস্যা',
    message: '',
  });

  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validate = () => {
    const newErrors: Partial<FormState> = {};
    if (!formData.name.trim()) {
      newErrors.name = 'অনুগ্রহ করে আপনার নাম লিখুন';
    }
    if (!formData.area.trim()) {
      newErrors.area = 'অনুগ্রহ করে আপনার এলাকার নাম বা ওয়ার্ড নম্বর লিখুন';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'অনুগ্রহ করে আপনার মতামত বা প্রস্তাব লিখুন';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'মতামতটি অন্তত ১০ অক্ষরের হতে হবে';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    // Simulate safe local handling with transparent user notice
    setTimeout(() => {
      // Store locally in browser for candidate review demonstration
      try {
        const stored = JSON.parse(localStorage.getItem('bonpara_feedback_demo') || '[]');
        stored.push({
          ...formData,
          date: new Date().toISOString(),
        });
        localStorage.setItem('bonpara_feedback_demo', JSON.stringify(stored));
      } catch (err) {
        // ignore localStorage errors in private mode
      }

      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 600);
  };

  const handleReset = () => {
    setFormData({
      name: '',
      area: '',
      contact: '',
      topic: 'রাস্তা ও ড্রেনেজ সমস্যা',
      message: '',
    });
    setErrors({});
    setIsSubmitted(false);
  };

  return (
    <section id="feedback" className="py-20 lg:py-28 bg-[#F5F8F4] relative subtle-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#004225]/10 text-[#004225] text-sm font-bold mb-3 border border-[#004225]/15">
            <MessageSquareQuote className="w-4 h-4 text-[#D71920]" />
            নাগরিক অংশগ্রহণ
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#173B2A] tracking-tight bangla-headline mb-4">
            আপনার মতামত, বনপাড়ার উন্নয়নের শক্তি
          </h2>
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto bangla-body">
            আপনার এলাকার সমস্যা, প্রয়োজন ও উন্নয়ন-সংক্রান্ত প্রস্তাব আমাদের জানান। নাগরিকদের মতামত স্থানীয় অগ্রাধিকার নির্ধারণে সহায়ক হতে পারে।
          </p>
          <div className="w-20 h-1.5 bg-[#D71920] mx-auto rounded-full mt-4" />
        </div>

        {/* Feedback Card Container */}
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-[#D8E5DC] relative overflow-hidden">
            
            {/* Top decorative banner */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#004225] via-[#36B34A] to-[#D71920]" />

            {isSubmitted ? (
              /* Success / Honest Disclosure State */
              <div className="py-8 text-center space-y-6">
                <div className="w-16 h-16 bg-[#36B34A]/15 text-[#004225] rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10 text-[#36B34A]" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-[#003B24]">
                    ধন্যবাদ, {formData.name}!
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto">
                    আপনার প্রস্তাবটি আমাদের ডিজিটাল নাগরিক মতামত ডায়রিতে সাময়িকভাবে সংরক্ষিত হয়েছে।
                  </p>
                </div>

                <div className="p-4 bg-[#F5F8F4] rounded-2xl border border-[#D8E5DC] text-xs sm:text-sm text-gray-600 max-w-lg mx-auto text-left space-y-2">
                  <p className="font-semibold text-[#004225] flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-[#D71920] shrink-0" />
                    স্বচ্ছতা বার্তা (ওয়েব পোর্টাল সংস্করণ):
                  </p>
                  <p>
                    এটি একটি অনলাইন মতামত প্রদর্শন পোর্টাল। আপনি সরাসরি নির্বাচনি প্রচার সেলের সাথে যোগাযোগ করতে বা জরুরি সমস্যা জানাতে নিচের মাধ্যমগুলো ব্যবহার করতে পারেন:
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href={`https://wa.me/${CAMPAIGN_DATA.contact.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      হোয়াটসঅ্যাপে পাঠান
                    </a>
                    <a
                      href={`tel:${CAMPAIGN_DATA.contact.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#004225] text-white text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      সরাসরি কল করুন
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-2.5 rounded-xl bg-[#004225] text-white text-sm font-bold hover:bg-[#003B24] transition-colors"
                >
                  আরেকটি মতামত পাঠান
                </button>
              </div>
            ) : (
              /* Feedback Form */
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Name field */}
                  <div>
                    <label htmlFor="fb-name" className="block text-sm font-bold text-[#173B2A] mb-2">
                      আপনার নাম <span className="text-[#D71920]">*</span>
                    </label>
                    <input
                      id="fb-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="যেমন: মো: রফিকুল ইসলাম"
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition-colors ${
                        errors.name
                          ? 'border-[#D71920] bg-red-50/50 focus:ring-1 focus:ring-[#D71920]'
                          : 'border-[#D8E5DC] focus:border-[#004225] focus:ring-1 focus:ring-[#004225]'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-[#D71920] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Area / Ward field */}
                  <div>
                    <label htmlFor="fb-area" className="block text-sm font-bold text-[#173B2A] mb-2">
                      এলাকার নাম / ওয়ার্ড নং <span className="text-[#D71920]">*</span>
                    </label>
                    <input
                      id="fb-area"
                      type="text"
                      value={formData.area}
                      onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                      placeholder="যেমন: ওয়ার্ড নং ৪, কালিকাপুর"
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition-colors ${
                        errors.area
                          ? 'border-[#D71920] bg-red-50/50 focus:ring-1 focus:ring-[#D71920]'
                          : 'border-[#D8E5DC] focus:border-[#004225] focus:ring-1 focus:ring-[#004225]'
                      }`}
                    />
                    {errors.area && (
                      <p className="mt-1 text-xs text-[#D71920] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.area}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Contact info (optional) */}
                  <div>
                    <label htmlFor="fb-contact" className="block text-sm font-bold text-[#173B2A] mb-2">
                      যোগাযোগের তথ্য <span className="text-gray-400 font-normal">(ঐচ্ছিক)</span>
                    </label>
                    <input
                      id="fb-contact"
                      type="text"
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      placeholder="মোবাইল নম্বর বা ইমেইল"
                      className="w-full px-4 py-3 rounded-xl border border-[#D8E5DC] text-sm focus:border-[#004225] focus:outline-none focus:ring-1 focus:ring-[#004225]"
                    />
                  </div>

                  {/* Topic field */}
                  <div>
                    <label htmlFor="fb-topic" className="block text-sm font-bold text-[#173B2A] mb-2">
                      বিষয়
                    </label>
                    <select
                      id="fb-topic"
                      value={formData.topic}
                      onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#D8E5DC] text-sm focus:border-[#004225] focus:outline-none focus:ring-1 focus:ring-[#004225] bg-white"
                    >
                      <option value="রাস্তা ও ড্রেনেজ সমস্যা">রাস্তা ও ড্রেনেজ সমস্যা</option>
                      <option value="পরিচ্ছন্নতা ও বর্জ্য ব্যবস্থাপনা">পরিচ্ছন্নতা ও বর্জ্য ব্যবস্থাপনা</option>
                      <option value="সড়কবাতি ও নিরাপত্তা">সড়কবাতি ও নিরাপত্তা</option>
                      <option value="নাগরিকসেবা ও সনদপ্রাপ্তি">নাগরিকসেবা ও সনদপ্রাপ্তি</option>
                      <option value="যুব উন্নয়ন ও কর্মসংস্থান">যুব উন্নয়ন ও কর্মসংস্থান</option>
                      <option value="সাধারণ পরামর্শ ও অন্যান্য">সাধারণ পরামর্শ ও অন্যান্য</option>
                    </select>
                  </div>
                </div>

                {/* Message field */}
                <div>
                  <label htmlFor="fb-message" className="block text-sm font-bold text-[#173B2A] mb-2">
                    আপনার মতামত বা প্রস্তাব <span className="text-[#D71920]">*</span>
                  </label>
                  <textarea
                    id="fb-message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="আপনার এলাকার সমস্যা বা বনপাড়া পৌরসভার উন্নয়নে আপনার মূল্যবান পরামর্শ বিস্তারিত লিখুন..."
                    className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition-colors resize-y ${
                      errors.message
                        ? 'border-[#D71920] bg-red-50/50 focus:ring-1 focus:ring-[#D71920]'
                        : 'border-[#D8E5DC] focus:border-[#004225] focus:ring-1 focus:ring-[#004225]'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-[#D71920] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.message}
                    </p>
                  )}
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full campaign-btn-primary py-4 rounded-xl text-base font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        যাচাই করা হচ্ছে...
                      </span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>মতামত পাঠান</span>
                      </>
                    )}
                  </button>
                  <p className="text-center text-xs text-gray-500 mt-3">
                    আপনার দেওয়া তথ্য গোপনীয়তার সাথে সংরক্ষিত থাকবে এবং শুধুমাত্র স্থানীয় পরিকল্পনা প্রণয়নে সহায়ক হিসেবে বিবেচিত হবে।
                  </p>
                </div>

              </form>
            )}

          </div>
        </div>

      </div>
    </section>
  );
}
