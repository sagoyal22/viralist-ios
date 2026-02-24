import { Button } from '@/components/ui/button';
import { ArrowRight, Heart, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import instagramIcon from '@/assets/instagram-icon.png';
import tiktokIcon from '@/assets/tiktok-icon.png';
import snapchatIcon from '@/assets/snapchat-icon.png';
import youtubeIcon from '@/assets/youtube-icon.png';
import viralistLogo from '@/assets/viralist-logo-transparent.png';
import capitolBg from '@/assets/capitol-bg.png';
import heroMobileComposite from '@/assets/hero-mobile-composite.png';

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
    <>
      {/* MOBILE HERO - coded layout matching brand design */}
      <section className="md:hidden relative w-full min-h-[85vh] flex flex-col items-center justify-center px-6 py-16 bg-white overflow-hidden">
        {/* Grid background */}
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(to right, #a855f7 1px, transparent 1px), linear-gradient(to bottom, #a855f7 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        {/* Subtle radial glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-br from-purple-100/60 via-pink-100/40 to-orange-100/30 rounded-full blur-3xl" />

        {/* Floating badge - top left (speech bubble) */}
        <div className="absolute top-32 left-6 flex items-center gap-1.5 bg-gradient-to-r from-orange-400 to-pink-500 text-white px-4 py-2 rounded-2xl rounded-bl-sm shadow-lg text-base font-bold">
          <Heart className="w-5 h-5 fill-white" />
          1.2k
        </div>

        {/* Floating badge - top right (speech bubble) */}
        <div className="absolute top-36 right-8 bg-gradient-to-br from-orange-400 to-pink-500 text-white p-2.5 rounded-2xl rounded-br-sm shadow-lg">
          <Heart className="w-5 h-5 fill-white" />
        </div>

        {/* Floating badge - left lower (speech bubble) */}
        <div className="absolute bottom-32 left-12 bg-gradient-to-r from-purple-600 to-purple-500 text-white p-2.5 rounded-2xl rounded-bl-sm shadow-lg">
          <MessageCircle className="w-4 h-4 fill-white" />
        </div>

        {/* Floating badge - bottom right (speech bubble) */}
        <div className="absolute bottom-20 right-14 flex items-center gap-1.5 bg-gradient-to-r from-pink-500 to-orange-400 text-white px-4 py-2 rounded-2xl rounded-br-sm shadow-lg text-base font-bold">
          <Heart className="w-5 h-5 fill-white" />
          1.2k
        </div>

        {/* Viralist logo */}
        <div className="relative z-10 flex items-center gap-2 mb-8">
          <img src={viralistLogo} alt="Viralist Logo" className="h-8 w-8 object-contain" />
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent">Viralist</span>
        </div>

        {/* Heading */}
        <h1 className="relative z-10 font-bricolage font-bold text-[#1a1a1a] text-center text-[2.5rem] leading-[1.15] mb-10 whitespace-nowrap">
          Be the voice of<br />
          <span className="font-extrabold">your favorite spots</span><br />
          and get{' '}
          <span className="relative inline-block">
            <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent font-extrabold">rewarded</span>
            <span className="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 rounded-full" />
          </span>
        </h1>

        {/* CTA Button */}
        <div className="relative z-10 w-full max-w-xs mb-4">
          <Button
            asChild
            size="lg"
            className="w-full bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:from-purple-700 hover:via-pink-600 hover:to-orange-600 text-white font-bold px-8 py-6 text-lg rounded-full shadow-2xl"
          >
            <Link to="/auth?type=influencer" className="inline-flex justify-center items-center gap-2">
              Get started now
              <ArrowRight className="w-5 h-5" />
            </Link>
          </Button>
        </div>

        {/* Subtitle */}
        <p className="relative z-10 text-gray-600 text-sm font-medium flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          No credit card required • Free to join
        </p>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* DESKTOP HERO - unchanged */}
      <section className="hidden md:flex md:min-h-[85vh] flex-col items-center justify-center bg-cover bg-center bg-no-repeat pt-14 pb-16 relative overflow-hidden" style={{ backgroundImage: 'url(/lovable-uploads/7f21f036-68c6-450f-b9c2-d71a0ea45a4e.png)' }}>
        {/* Animated gradient orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-400/20 rounded-full blur-3xl animate-blob" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl animate-blob delay-300" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-300/10 rounded-full blur-3xl animate-blob delay-500" />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/30 to-white/70 z-0" />
        
        {/* Capitol Building Background */}
        <div 
          className="absolute inset-0 flex items-start justify-center z-0 opacity-90 pt-32"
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
        
        {/* Bottom fade */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-70% to-white/100 z-0" />
        
        <div className="mx-auto max-w-screen-xl px-6 lg:px-8 text-center relative z-10">
          <h1 
            className={`font-bricolage font-bold text-[#1a1a1a] tracking-tight leading-[1.15] text-5xl md:text-6xl lg:text-7xl xl:text-8xl mx-auto mb-6 px-2 drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)] transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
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

          {/* Platform pills */}
          <div 
            className={`flex flex-wrap justify-center items-center gap-3 mb-6 glass px-5 py-5 rounded-2xl shadow-2xl max-w-fit mx-auto hover-glow transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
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
            <p className="mt-4 text-gray-700 text-sm font-semibold drop-shadow-[0_1px_3px_rgba(255,255,255,0.8)] flex items-center justify-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              No credit card required • Free to join
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
