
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

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="md:min-h-[75vh] min-h-[50vh] flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat pt-8 pb-6 md:pt-14 md:pb-16 relative overflow-hidden" style={{ backgroundImage: 'url(/lovable-uploads/7f21f036-68c6-450f-b9c2-d71a0ea45a4e.png)' }}>
      {/* Gradient overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/20 to-white/60 z-0"></div>
      
      {/* Capitol Building Background */}
      <div 
        className="absolute inset-0 flex items-start justify-center z-0 opacity-90 pt-24 md:pt-32"
        style={{
          transform: `translateY(${scrollY * 0.5}px)`,
          transition: 'transform 0.1s ease-out'
        }}
      >
        <img 
          src={capitolBg} 
          alt="" 
          className="w-full h-[100%] object-cover"
        />
      </div>
      
      {/* Gradient overlay for better contrast and smooth transition */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/100 z-0"></div>
      
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 text-center mt-4 relative z-10">
        {/* Main heading with animations */}
        <h1 className="font-bricolage font-bold text-[#1a1a1a] tracking-tight [text-wrap:balance] leading-[1.1] text-4xl sm:text-6xl md:text-7xl lg:text-8xl mx-auto mb-6 animate-fadeInUp drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)] bg-white/20 backdrop-blur-sm rounded-[2rem] py-4 pl-6 pr-2 max-w-4xl">
          <span className="inline-block">Be the voice of </span>
          <span className="inline-block whitespace-nowrap">your favorite spots</span>
          <span className="block sm:inline"> and get
            <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent font-extrabold animate-scaleIn"> rewarded</span>
          </span>
        </h1>
        
        {/* Platform tags with enhanced styling */}
        <div className="flex flex-wrap justify-center items-center gap-3 mb-6 text-gray-700 bg-white/95 backdrop-blur-md px-5 py-5 rounded-2xl shadow-2xl border border-white/40 max-w-fit mx-auto hover-lift">
          <span className="text-base sm:text-lg font-semibold text-gray-800">for:</span>
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <img src={instagramIcon} alt="Instagram" className="w-5 h-5" />
            <span className="text-white font-semibold text-sm sm:text-base">Instagram</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-black rounded-full text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <img src={tiktokIcon} alt="TikTok" className="w-5 h-5" />
            <span className="text-white font-semibold text-sm sm:text-base">TikTok</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full text-black shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <img src={snapchatIcon} alt="Snapchat" className="w-5 h-5" />
            <span className="text-black font-semibold text-sm sm:text-base">Snapchat</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 rounded-full text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <img src={youtubeIcon} alt="YouTube" className="w-5 h-5" />
            <span className="text-white font-semibold text-sm sm:text-base">YouTube Shorts</span>
          </div>
          <span className="text-gray-600 font-semibold text-sm sm:text-base">etc.</span>
        </div>
        
        {/* CTA Button with enhanced effects */}
        <div className="mb-2 animate-fadeInUp bg-white/20 backdrop-blur-sm rounded-3xl py-6 px-6 inline-block" style={{ animationDelay: '0.2s' }}>
          <Button
            asChild
            size="lg"
            className="relative bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:from-purple-700 hover:via-pink-600 hover:to-orange-600 text-white font-bold px-10 py-4 text-lg sm:text-xl rounded-full transition-all duration-500 shadow-2xl hover:shadow-3xl hover:scale-105 w-full sm:w-auto glow-effect group overflow-hidden"
          >
            <Link to="/auth?type=influencer" className="inline-flex justify-center items-center gap-2 relative z-10">
              <span>Get started now</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </Button>
          <p className="mt-4 text-gray-700 text-sm font-semibold drop-shadow-[0_1px_3px_rgba(255,255,255,0.8)]">No credit card required • Free to join</p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
