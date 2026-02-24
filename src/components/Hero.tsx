import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

const Hero = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <section className="min-h-[85vh] flex flex-col items-center justify-center pt-14 pb-16 relative overflow-hidden bg-white">
      {/* Animated gradient orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-400/20 rounded-full blur-3xl animate-blob" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl animate-blob delay-300" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-300/10 rounded-full blur-3xl animate-blob delay-500" />
      
      <div className="mx-auto max-w-screen-xl px-6 lg:px-8 text-center relative z-10">
        <h1 
          className={`font-bricolage font-bold text-[#1a1a1a] tracking-tight leading-[1.15] text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl mx-auto mb-6 px-2 transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <span className="inline-block">Be the voice of </span>
          <span className="inline-block">your favorite spots</span>
          <span className="inline"> and get
            <span className="relative inline-block ml-2">
              <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent font-extrabold animate-gradient bg-[length:200%_200%]"> rewarded</span>
              <span className="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 rounded-full animate-pulse" />
            </span>
          </span>
        </h1>


        {/* CTA Button */}
        <div 
          className={`mb-2 transition-all duration-700 delay-400 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <Button
            asChild
            size="lg"
            className="relative bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:from-purple-700 hover:via-pink-600 hover:to-orange-600 text-white font-bold px-10 py-4 text-xl rounded-full transition-all duration-500 shadow-2xl hover:shadow-3xl sm:hover:scale-105 w-auto animate-pulse-glow group overflow-hidden min-h-[48px]"
          >
            <Link to="/auth?type=influencer" className="inline-flex justify-center items-center gap-2 relative z-10">
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <span className="relative">Get started now</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
            </Link>
          </Button>
          <p className="mt-4 text-gray-700 text-sm font-semibold flex items-center justify-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            No credit card required • Free to join
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
