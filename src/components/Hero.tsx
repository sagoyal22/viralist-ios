
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import instagramIcon from '@/assets/instagram-icon.png';
import tiktokIcon from '@/assets/tiktok-icon.png';
import snapchatIcon from '@/assets/snapchat-icon.png';
import youtubeIcon from '@/assets/youtube-icon.png';
// Using the uploaded image from public folder

const Hero = () => {
  return (
    <section className="h-[70vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat pt-8 relative overflow-hidden" style={{ backgroundImage: 'url(/lovable-uploads/7f21f036-68c6-450f-b9c2-d71a0ea45a4e.png)' }}>
      
      {/* Floating Profile Icons */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top Left Profile */}
        <div className="absolute top-20 left-10 lg:left-20 animate-float" style={{ animationDelay: '0s' }}>
          <div className="relative">
            {/* Location pin shape */}
            <div className="w-16 h-20 bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] rounded-full rounded-bl-none transform rotate-45 shadow-lg relative">
              <div className="absolute inset-1 bg-white rounded-full rounded-bl-none">
                <div className="w-full h-full rounded-full overflow-hidden transform -rotate-45 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1494790108755-2616b9567edf?w=100&h=100&fit=crop&crop=face" alt="Profile" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
            {/* Country flag */}
            <div className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center border border-gray-100 text-xs">
              US
            </div>
          </div>
        </div>

        {/* Top Right Profile */}
        <div className="absolute top-32 right-10 lg:right-20 animate-float" style={{ animationDelay: '1s' }}>
          <div className="relative">
            <div className="w-14 h-18 bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] rounded-full rounded-bl-none transform rotate-45 shadow-lg relative">
              <div className="absolute inset-1 bg-white rounded-full rounded-bl-none">
                <div className="w-full h-full rounded-full overflow-hidden transform -rotate-45 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" alt="Profile" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-2 -right-1 w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              GB
            </div>
          </div>
        </div>

        {/* Bottom Left Profile */}
        <div className="absolute bottom-32 left-16 lg:left-32 animate-float" style={{ animationDelay: '2s' }}>
          <div className="relative">
            <div className="w-12 h-15 bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] rounded-full rounded-bl-none transform rotate-45 shadow-lg relative">
              <div className="absolute inset-1 bg-white rounded-full rounded-bl-none">
                <div className="w-full h-full rounded-full overflow-hidden transform -rotate-45 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face" alt="Profile" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-2 -right-1 w-4 h-4 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              IT
            </div>
          </div>
        </div>

        {/* Bottom Right Profile */}
        <div className="absolute bottom-20 right-16 lg:right-32 animate-float" style={{ animationDelay: '3s' }}>
          <div className="relative">
            <div className="w-14 h-18 bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] rounded-full rounded-bl-none transform rotate-45 shadow-lg relative">
              <div className="absolute inset-1 bg-white rounded-full rounded-bl-none">
                <div className="w-full h-full rounded-full overflow-hidden transform -rotate-45 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face" alt="Profile" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-2 -right-1 w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              FR
            </div>
          </div>
        </div>

        {/* Middle Left Profile */}
        <div className="absolute top-1/2 left-8 transform -translate-y-1/2 animate-float" style={{ animationDelay: '4s' }}>
          <div className="relative">
            <div className="w-10 h-13 bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] rounded-full rounded-bl-none transform rotate-45 shadow-lg relative">
              <div className="absolute inset-1 bg-white rounded-full rounded-bl-none">
                <div className="w-full h-full rounded-full overflow-hidden transform -rotate-45 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=100&h=100&fit=crop&crop=face" alt="Profile" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-2 -right-1 w-4 h-4 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              JP
            </div>
          </div>
        </div>

        {/* Middle Right Profile */}
        <div className="absolute top-1/2 right-8 transform -translate-y-1/2 animate-float" style={{ animationDelay: '5s' }}>
          <div className="relative">
            <div className="w-12 h-15 bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] rounded-full rounded-bl-none transform rotate-45 shadow-lg relative">
              <div className="absolute inset-1 bg-white rounded-full rounded-bl-none">
                <div className="w-full h-full rounded-full overflow-hidden transform -rotate-45 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=100&h=100&fit=crop&crop=face" alt="Profile" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-2 -right-1 w-4 h-4 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              KR
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto text-center mt-4 relative z-10">
        {/* Main heading */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-7xl font-bricolage font-semibold text-[#2a2a2a] leading-tight mb-6">
          We Turn <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Local Love</span> Into <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Influence</span>,{' '}
          <span className="text-black">Be the voice of your favorite spots and get <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">rewarded</span></span>
        </h1>
        
        {/* Platform tags */}
        <div className="inline-flex flex-wrap justify-center items-center gap-4 mb-7 text-gray-600 bg-white/90 backdrop-blur-sm px-6 py-4 rounded-full shadow-lg border border-white/20">
          <span className="text-lg font-medium">for:</span>
          <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white shadow-md">
            <img src={instagramIcon} alt="Instagram" className="w-4 h-4" />
            <span className="text-white font-medium">Instagram</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-black rounded-full text-white shadow-md">
            <img src={tiktokIcon} alt="TikTok" className="w-4 h-4" />
            <span className="text-white font-medium">TikTok</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-yellow-400 rounded-full text-black shadow-md border-2 border-yellow-500">
            <img src={snapchatIcon} alt="Snapchat" className="w-4 h-4" />
            <span className="text-black font-medium">Snapchat</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-red-500 rounded-full text-white shadow-md">
            <img src={youtubeIcon} alt="YouTube" className="w-4 h-4" />
            <span className="text-white font-medium">YouTube Shorts</span>
          </div>
          <span className="text-gray-500 font-medium">etc.</span>
        </div>
        
        {/* CTA Button */}
        <div className="mb-16">
          <Button 
            asChild
            size="lg"
            className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-10 py-4 text-xl rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <Link to="/auth?type=influencer">
              Get started now
            </Link>
          </Button>
        </div>
        
        {/* Scroll indicator */}
      </div>
    </section>
  );
};

export default Hero;
