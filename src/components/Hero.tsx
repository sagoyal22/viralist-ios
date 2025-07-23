
import { Button } from '@/components/ui/button';
import { ArrowRight, Star, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/hero-influencers.jpg';

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-pink-50/80 via-white to-pink-50/60 overflow-hidden">
      {/* Floating elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 animate-bounce">
          <Star className="w-6 h-6 text-pink-400 opacity-60" />
        </div>
        <div className="absolute top-40 right-20 animate-pulse" style={{ animationDelay: '1s' }}>
          <Sparkles className="w-8 h-8 text-purple-400 opacity-50" />
        </div>
        <div className="absolute bottom-40 left-20 animate-bounce" style={{ animationDelay: '2s' }}>
          <Star className="w-4 h-4 text-pink-300 opacity-70" />
        </div>
        <div className="absolute top-60 left-1/3 animate-pulse" style={{ animationDelay: '0.5s' }}>
          <Sparkles className="w-5 h-5 text-purple-300 opacity-40" />
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-5xl mx-auto">
          {/* Left content */}
          <div className="text-left animate-fade-in">
            <div className="inline-flex items-center px-4 py-2 bg-pink-100 text-pink-700 rounded-full text-base font-medium mb-6 hover-scale">
              <span className="mr-2">01</span>
              Purpose
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-gray-900 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Viralist: Where 
              <span className="text-gradient block animate-fade-in" style={{ animationDelay: '0.4s' }}> Influence Meets </span>
              <span className="animate-fade-in" style={{ animationDelay: '0.6s' }}>Local Business</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-xl leading-relaxed animate-fade-in" style={{ animationDelay: '0.8s' }}>
              With Viralist, you get to experience and enjoy your favorite local brands while helping them grow.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: '1s' }}>
              <Button 
                asChild
                size="lg" 
                className="gradient-black-to-pink text-white font-medium px-12 py-6 text-xl rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 group"
              >
                <Link 
                  to="/auth?type=influencer" 
                  className="no-underline"
                >
                  Start Now
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right image */}
          <div className="relative lg:flex justify-center items-center -mt-8 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <div className="relative overflow-hidden rounded-3xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border border-pink-100 group">
              {/* Animated background glow */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-pink-100 to-purple-100 opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
              
              {/* Floating particles */}
              <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
                <div className="absolute top-4 right-4 w-2 h-2 bg-pink-400 rounded-full animate-pulse opacity-60"></div>
                <div className="absolute bottom-8 left-8 w-3 h-3 bg-purple-400 rounded-full animate-bounce opacity-50" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/3 left-4 w-1.5 h-1.5 bg-pink-300 rounded-full animate-pulse opacity-70" style={{ animationDelay: '2s' }}></div>
              </div>
              
              <img 
                src={heroImage}
                alt="Diverse group of influencers collaborating with local businesses"
                className="relative z-10 w-full h-auto max-w-2xl lg:max-w-none object-cover rounded-3xl mx-auto group-hover:scale-105 transition-transform duration-500"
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
