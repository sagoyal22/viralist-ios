
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import WhyVirualistWorks from '@/components/WhyVirualistWorks';
import ValueProposition from '@/components/ValueProposition';
import BusinessInsights from '@/components/BusinessInsights';
import HowItWorks from '@/components/HowItWorks';
import Footer from '@/components/Footer';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <Hero />
      <WhyVirualistWorks />
      <ValueProposition />
      <BusinessInsights />
      <HowItWorks />
      <Footer />
    </div>
  );
};

export default Index;
