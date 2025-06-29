
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import Features from '@/components/Features';
import HowItWorks from '@/components/HowItWorks';
import BusinessInfluencers from '@/components/BusinessInfluencers';
import Footer from '@/components/Footer';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <Hero />
      <Features />
      <HowItWorks />
      <div id="community">
        <BusinessInfluencers />
      </div>
      <Footer />
    </div>
  );
};

export default Index;
