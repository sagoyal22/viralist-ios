import { useCallback } from 'react';
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import WhyVirualistWorks from '@/components/WhyVirualistWorks';
import BusinessInsights from '@/components/BusinessInsights';
import FeaturesWall from '@/components/FeaturesWall';
import PricingContact from '@/components/PricingContact';
import HowItWorks from '@/components/HowItWorks';
import Footer from '@/components/Footer';
import PullToRefresh from '@/components/PullToRefresh';
import StickyMobileCTA from '@/components/StickyMobileCTA';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { useScrollDepth } from '@/hooks/useScrollDepth';

const Index = () => {
  useScrollDepth('home');
  const whySection = useScrollAnimation({ threshold: 0.15 });
  const howSection = useScrollAnimation({ threshold: 0.15 });
  const insightsSection = useScrollAnimation({ threshold: 0.15 });
  const featuresSection = useScrollAnimation({ threshold: 0.15 });
  const pricingSection = useScrollAnimation({ threshold: 0.15 });

  const handleRefresh = useCallback(async () => {
    // Simulate a refresh - you can add actual data fetching here
    await new Promise(resolve => setTimeout(resolve, 1000));
    window.location.reload();
  }, []);

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="min-h-screen overflow-x-hidden scroll-smooth">
        <Navigation />
        <Hero />
        {/* Desktop: Why → How (unchanged) */}
        <div className="hidden md:block">
          <div 
            ref={whySection.ref} 
            className={`transition-all duration-700 ${whySection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
          >
            <WhyVirualistWorks />
          </div>
          <div className="h-4 md:h-0" />
          <div 
            ref={howSection.ref} 
            className={`transition-all duration-700 ${howSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
          >
            <HowItWorks />
          </div>
        </div>

        {/* Mobile: How → Why (reversed for better onboarding flow) */}
        <div className="md:hidden">
          <HowItWorks />
          <div className="h-4" />
          <WhyVirualistWorks />
        </div>
        <div className="h-4 md:h-0" />
        <div 
          ref={insightsSection.ref} 
          className={`transition-all duration-700 ${insightsSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <BusinessInsights />
        </div>
        <div 
          ref={featuresSection.ref} 
          className={`transition-all duration-700 ${featuresSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <FeaturesWall />
        </div>
        <div 
          ref={pricingSection.ref} 
          className={`transition-all duration-700 ${pricingSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <PricingContact />
        </div>
        <Footer />
        <StickyMobileCTA />
      </div>
    </PullToRefresh>
  );
};

export default Index;
