import { FAQ_ITEMS } from "@/components/landing/faqData";
import { LandingContent } from "@/components/landing/LandingContent";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Hours",
      description:
        "Hours is a skill and service exchange platform that enables individuals and organizations to exchange knowledge, skills, and services through a credit-based system.",
    },
    {
      "@type": "WebApplication",
      name: "Hours",
      applicationCategory: "CommunityApplication",
      operatingSystem: "Web",
      description:
        "Share Your Time, Get Your Time. Help someone, earn time credits, and spend them when you need help yourself.",
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LandingContent />
    </>
  );
}
