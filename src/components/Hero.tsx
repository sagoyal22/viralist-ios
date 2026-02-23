import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import instagramIcon from '@/assets/instagram-icon.png';
import tiktokIcon from '@/assets/tiktok-icon.png';
import snapchatIcon from '@/assets/snapchat-icon.png';
import youtubeIcon from '@/assets/youtube-icon.png';
import capitolBg from '@/assets/capitol-bg.png';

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
    <section className="md:min-h-[85vh] min-h-[50vh] flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat pt-4 pb-4 md:pt-14 md:pb-16 relative overflow-hidden" style={{ backgroundImage: 'url(/lovable-uploads/7f21f036-68c6-450f-b9c2-d71a0ea45a4e.png)' }}>
      {/* Animated gradient orbs - smaller on mobile */}
      <div className="absolute top-20 left-10 w-40 md:w-72 h-40 md:h-72 bg-purple-400/10 md:bg-purple-400/20 rounded-full blur-3xl animate-blob" />
      <div className="absolute bottom-20 right-10 w-52 md:w-96 h-52 md:h-96 bg-pink-400/10 md:bg-pink-400/20 rounded-full blur-3xl animate-blob delay-300" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-orange-300/5 md:bg-orange-300/10 rounded-full blur-3xl animate-blob delay-500" />
      
      {/* Gradient overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/30 to-white/70 z-0" />
      
      {/* Capitol Building Background with enhanced parallax */}
      <div 
        className="absolute inset-0 flex items-start justify-center z-0 opacity-90 pt-24 md:pt-32"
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
      
      {/* Gradient overlay for better contrast and smooth transition */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-70% to-white/100 z-0" />
      
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 text-center mt-2 md:mt-4 relative z-10">
        {/* Main heading with 2-line clamp on mobile */}
        <h1 
          className={`font-bricolage font-bold text-[#1a1a1a] tracking-tight leading-[1.15] text-[1.5rem] sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl mx-auto mb-2 sm:mb-6 px-2 drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)] transition-all duration-700 max-md:line-clamp-2 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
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

        {/* Social proof line - mobile only */}
        <p className={`md:hidden text-xs font-semibold text-gray-600 mb-3 transition-all duration-700 delay-100 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            50+ Madison creators already earning
          </span>
        </p>
        
        {/* Platform tags - compact on mobile */}
        <div 
          className={`flex flex-wrap justify-center items-center gap-1.5 md:gap-3 mb-3 sm:mb-6 glass px-2 py-2 md:px-5 md:py-5 rounded-xl sm:rounded-2xl shadow-lg md:shadow-2xl max-w-fit mx-auto hover-glow transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <span className="text-xs md:text-lg font-semibold text-gray-800">for:</span>
          {platforms.map((platform, index) => (
            <div 
              key={platform.name}
              className={`flex items-center gap-1 md:gap-2 px-2 py-1 md:px-4 md:py-2 bg-gradient-to-r ${platform.gradient} rounded-full shadow-md md:shadow-lg hover:shadow-xl transition-all duration-300 active:scale-95 sm:hover:scale-110 sm:hover:-translate-y-1 cursor-pointer group`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <img 
                src={platform.icon} 
                alt={platform.name} 
                className="w-3.5 h-3.5 md:w-5 md:h-5 group-hover:animate-wiggle" 
              />
              <span className={`${platform.textDark ? 'text-black' : 'text-white'} font-semibold text-[10px] md:text-base`}>
                {platform.name}
              </span>
            </div>
          ))}
          <span className="text-gray-600 font-semibold text-[10px] md:text-base">etc.</span>
        </div>
        
        {/* CTA Button */}
        <div 
          className={`mb-1 md:mb-2 px-4 sm:px-0 transition-all duration-700 delay-400 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          <Button
            asChild
            size="lg"
            className="relative bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:from-purple-700 hover:via-pink-600 hover:to-orange-600 text-white font-bold px-6 sm:px-10 py-2.5 md:py-4 text-sm md:text-xl rounded-full transition-all duration-500 shadow-xl md:shadow-2xl hover:shadow-3xl active:scale-95 sm:hover:scale-105 w-full sm:w-auto animate-pulse-glow group overflow-hidden min-h-[44px] md:min-h-[48px]"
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
