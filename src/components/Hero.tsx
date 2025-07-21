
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
            <div className="inline-flex items-center px-4 py-2 bg-pink-100 text-pink-700 rounded-full text-base font-medium mb-6">
              <span className="mr-2">01</span>
              Purpose
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight text-gray-900">
              Viralist: Where 
              <span className="text-gradient block"> Influence Meets </span>
              Local Business
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-xl leading-relaxed">
              With Viralist, you get to experience and enjoy your favorite local brands while helping them grow.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                asChild
                size="lg" 
                className="gradient-black-to-pink text-white font-medium px-10 py-5 text-lg rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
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
          <div className="relative lg:flex justify-center items-center -mt-8">
            <div className="relative overflow-hidden rounded-3xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border border-pink-100 group">
              {/* Animated background glow */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-pink-100 to-purple-100 opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
              
              <img 
                src="/lovable-uploads/cf955cc3-a2cb-4de9-8098-03130839e2b6.png"
                alt="Influencer photographing food content with phone"
                className="relative z-10 w-full max-w-2xl lg:max-w-5xl object-cover object-top mx-auto group-hover:scale-105 transition-transform duration-500"
                style={{ height: "700px" }}
              />
              
              {/* Hover indicator */}
              <div className="absolute bottom-0 left-1/2 w-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full group-hover:left-0 transition-all duration-500 rounded-t-full"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
