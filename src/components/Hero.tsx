import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import instagramIcon from '@/assets/instagram-icon.png';
import tiktokIcon from '@/assets/tiktok-icon.png';
import snapchatIcon from '@/assets/snapchat-icon.png';
import youtubeIcon from '@/assets/youtube-icon.png';
import capitolBg from '@/assets/capitol-bg.png';
import heroMobileBg from '@/assets/hero-mobile-bg.png';

const Hero = () => {
  const [scrollY, setScrollY] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const platforms = [
    { name: 'Instagram', icon: instagramIcon, gradient: 'from-purple-500 to-pink-500' },
    { name: 'TikTok', icon: tiktokIcon, gradient: 'from-gray-900 to-gray-800' },
    { name: 'Snapchat', icon: snapchatIcon, gradient: 'from-yellow-400 to-yellow-500', textDark: true },
    { name: 'YouTube Shorts', icon: youtubeIcon, gradient: 'from-red-500 to-red-600' },
  ];

  return (
    <section className="relative min-h-[100vh] md:min-h-[85vh] flex flex-col items-center justify-start md:justify-center overflow-hidden">
      {/* Hero background image - students photo on mobile, capitol on desktop */}
      <div className="absolute inset-0 z-0">
        {/* Mobile: students image */}
        <img 
          src={heroMobileBg} 
          alt="" 
          className="md:hidden w-full h-full object-cover object-top"
        />
        {/* Desktop: original background */}
        <div 
          className="hidden md:block w-full h-full bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/lovable-uploads/7f21f036-68c6-450f-b9c2-d71a0ea45a4e.png)' }}
        />
      </div>

      {/* Capitol Building Background - desktop only */}
      <div 
        className="absolute inset-0 hidden md:flex items-start justify-center z-0 opacity-90 pt-24 md:pt-32"
        style={{
          transform: `translateY(${scrollY * 0.4}px) scale(${1 + scrollY * 0.0002})`,
          transition: 'transform 0.1s ease-out'
        }}
      >
        <img 
          src={capitolBg} 
          alt="" 
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Gradient overlays */}
      {/* Mobile: light overlay at top fading to transparent, so image shows at bottom */}
      <div className="absolute inset-0 z-[1] md:hidden bg-gradient-to-b from-white via-white/80 via-40% to-transparent" />
      
      {/* Desktop overlays */}
      <div className="absolute inset-0 hidden md:block bg-gradient-to-b from-white/50 via-white/30 to-white/70 z-[1]" />
      
      {/* Animated gradient orbs - desktop only */}
      <div className="absolute top-20 left-10 w-32 md:w-72 h-32 md:h-72 bg-purple-400/[0.04] md:bg-purple-400/20 rounded-full blur-3xl animate-blob hidden md:block" />
      <div className="absolute bottom-20 right-10 w-40 md:w-96 h-40 md:h-96 bg-pink-400/[0.04] md:bg-pink-400/20 rounded-full blur-3xl animate-blob delay-300 hidden md:block" />
      
      {/* Bottom fade to white - both viewports */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-70% to-white/100 z-[2]" />
      
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 text-center mt-8 md:mt-4 relative z-10 pt-4 md:pt-0">
        {/* Main heading */}
        <h1 
          className={`font-bricolage font-bold text-[#1a1a1a] tracking-tight leading-[1.15] text-[1.75rem] sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl mx-auto mb-3 sm:mb-6 px-2 drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)] transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <span className="inline-block">Be the voice of </span>
          <span className="inline-block">your favorite spots</span>
          <span className="block sm:inline"> and get
            <span className="relative inline-block ml-1 sm:ml-2">
              <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent font-extrabold animate-gradient bg-[length:200%_200%]"> rewarded</span>
              <span className="absolute -bottom-0.5 sm:-bottom-1 left-0 w-full h-0.5 sm:h-1 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 rounded-full animate-pulse" />
            </span>
          </span>
        </h1>

        {/* Platform pills - desktop only */}
        <div 
          className={`hidden md:flex flex-wrap justify-center items-center gap-3 mb-6 glass px-5 py-5 rounded-2xl shadow-2xl max-w-fit mx-auto hover-glow transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <span className="text-lg font-semibold text-gray-800">for:</span>
          {platforms.map((platform, index) => (
            <div 
              key={platform.name}
              className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${platform.gradient} rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 hover:-translate-y-1 cursor-pointer group`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <img 
                src={platform.icon} 
                alt={platform.name} 
                className="w-5 h-5 group-hover:animate-wiggle" 
              />
              <span className={`${platform.textDark ? 'text-black' : 'text-white'} font-medium text-base`}>
                {platform.name}
              </span>
            </div>
          ))}
          <span className="text-gray-500 font-medium text-base">etc.</span>
        </div>
        
        {/* CTA Button */}
        <div 
          className={`mb-1 md:mb-2 px-4 sm:px-0 transition-all duration-700 delay-400 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <Button
            asChild
            size="lg"
            className="relative bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:from-purple-700 hover:via-pink-600 hover:to-orange-600 text-white font-bold px-6 sm:px-10 py-2 md:py-4 text-[13px] md:text-xl rounded-full transition-all duration-500 shadow-lg md:shadow-2xl hover:shadow-3xl active:scale-95 sm:hover:scale-105 w-full sm:w-auto md:animate-pulse-glow group overflow-hidden min-h-[40px] md:min-h-[48px]"
          >
            <Link to="/auth?type=influencer" className="inline-flex justify-center items-center gap-2 relative z-10">
              {/* Shimmer effect */}
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <span className="relative">Get started now</span>
              <ArrowRight className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-2 transition-transform duration-300" />
            </Link>
          </Button>
          <p className="mt-2 sm:mt-4 text-gray-700 text-[10px] md:text-sm font-semibold drop-shadow-[0_1px_3px_rgba(255,255,255,0.8)] flex items-center justify-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            No credit card required • Free to join
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
