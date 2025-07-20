
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroRobot from '@/assets/hero-robot.png';

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
      {/* Pink gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/60 via-white to-pink-200/40"></div>
      
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-20">
        <div className="w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-pink-300/30 via-transparent to-transparent"></div>
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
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
              The humanoid companion that learns and adapts alongside you. Transform everyday social media users into brand ambassadors.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                asChild
                size="lg" 
                className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-medium px-8 py-4 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <Link 
                  to="/auth?type=influencer" 
                  className="no-underline"
                >
                  Request Access
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right image */}
          <div className="relative lg:flex justify-center items-center">
            <div className="relative">
              <img 
                src={heroRobot}
                alt="Viralist Robot"
                className="w-full max-w-md mx-auto lg:max-w-lg object-contain"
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
