import HeroSection from '@/components/HeroSection';
import YearlyForecastSection from '@/components/YearlyForecastSection';
import LinkedInSection from '@/components/LinkedInSection';
import TimelineSection from '@/components/TimelineSection';
import FeaturedWorkSection from '@/components/FeaturedWorkSection';
import ExpertiseSection from '@/components/ExpertiseSection';
import AboutSection from '@/components/AboutSection';
import ContactSection from '@/components/ContactSection';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <YearlyForecastSection />
      <LinkedInSection />
      <TimelineSection />
      <FeaturedWorkSection />
      <ExpertiseSection />
      <AboutSection />
      <ContactSection />
    </div>
  );
}
