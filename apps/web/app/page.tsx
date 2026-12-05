"use client";

import React from "react";
import { Hero } from "@/components/marketing/Hero";
import { CompanyLogos } from "@/components/marketing/CompanyLogos";
import { FeatureQuestionAssistant } from "@/components/marketing/FeatureQuestionAssistant";
import { FeatureSelectAnalyze } from "@/components/marketing/FeatureSelectAnalyze";
import { IndiaValueBanner } from "@/components/marketing/IndiaValueBanner";
import { DemoActionSection } from "@/components/marketing/DemoActionSection";
import { CandidateStories } from "@/components/marketing/CandidateStories";
import { PlatformIntegrations } from "@/components/marketing/PlatformIntegrations";
import { ResumeIntelligenceSection } from "@/components/marketing/ResumeIntelligenceSection";
import { WhyChooseSection } from "@/components/marketing/WhyChooseSection";
import { FAQSection } from "@/components/marketing/FAQSection";
import { ContactCTA } from "@/components/marketing/ContactCTA";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-medha-bg text-medha-text">
      {/* 1. Hero with Realtime AI Assistant Window */}
      <Hero />

      {/* 2. Top Companies Logos */}
      <CompanyLogos />

      {/* 3. Introducing Medha-One AI Question Assistant */}
      <FeatureQuestionAssistant />

      {/* 5. Select & Analyze - Code Copilot */}
      <FeatureSelectAnalyze />

      {/* 6. Indian Value & Transparent Pricing Banner */}
      <IndiaValueBanner />

      {/* 7. See Medha-One in Action - Interactive Demo */}
      <DemoActionSection />

      {/* 8. Candidate Success Stories */}
      <CandidateStories />

      {/* 9. Universal Platform Compatibility */}
      <PlatformIntegrations />

      {/* 10. Jobs Matched to Your Resume */}
      <ResumeIntelligenceSection />

      {/* 11. Why Job Seekers Choose Medha-One */}
      <WhyChooseSection />

      {/* 12. Frequently Asked Questions Accordion */}
      <FAQSection />

      {/* 13. Final Launch & Download CTA */}
      <ContactCTA />
    </div>
  );
}
