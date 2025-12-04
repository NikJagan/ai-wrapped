import { HeroSection } from "@/components/landing/hero-section";
import { HowToUseSection } from "@/components/landing/how-to-use-section";
import { FAQSection } from "@/components/landing/faq-section";
import { Footer } from "@/components/landing/footer-section";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-white dark:bg-[#191b1a]">
      <HeroSection />
      <HowToUseSection />
      <FAQSection />
      <Footer />
    </div>
  );
}
