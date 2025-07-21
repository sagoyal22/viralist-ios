
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
// Using the uploaded image from public folder

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-pink-50/80 via-white to-pink-50/60 overflow-hidden">
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-5xl mx-auto">
          {/* Left content */}
          <div className="text-left">
            <div className="inline-flex items-center px-4 py-2 bg-pink-100 text-pink-700 rounded-full text-sm font-medium mb-6">
              <span className="mr-2">01</span>
              Purpose
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-gray-900">
              Viralist: Where 
              <span className="text-gradient block"> Influence Meets </span>
              Local Business
            </h1>
            
            <p className="text-lg text-gray-600 mb-8 max-w-xl leading-relaxed">
              With Viralist, you get to experience and enjoy your favorite local brands while helping them grow.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                asChild
                size="lg" 
                className="gradient-black-to-pink text-white font-medium px-8 py-4 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <Link 
                  to="/auth?type=influencer" 
                  className="no-underline"
                >
                  Start Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right image */}
          <div className="relative lg:flex justify-center items-center">
            <div className="relative overflow-hidden rounded-2xl">
              <img 
                src="/lovable-uploads/cf955cc3-a2cb-4de9-8098-03130839e2b6.png"
                alt="Influencer photographing food content with phone"
                className="w-full max-w-2xl lg:max-w-5xl object-cover object-top mx-auto"
                style={{ height: "750px" }}
              />
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-400/20 to-purple-600/20 rounded-full blur-3xl -z-10"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
