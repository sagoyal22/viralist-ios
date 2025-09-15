
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import WhyVirualistWorks from '@/components/WhyVirualistWorks';

import BusinessInsights from '@/components/BusinessInsights';
import FeaturesWall from '@/components/FeaturesWall';
import PricingContact from '@/components/PricingContact';
import HowItWorks from '@/components/HowItWorks';
import Footer from '@/components/Footer';

const Index = () => {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navigation />
      <Hero />
      <WhyVirualistWorks />
      <HowItWorks />
      <BusinessInsights />
      <FeaturesWall />
      <PricingContact />
      <Footer />
    </div>
  );
};

export default Index;
