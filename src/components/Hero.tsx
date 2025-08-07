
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
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] p-1 shadow-lg">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                <img src="/lovable-uploads/62e67f88-de3b-4384-bcb6-6ce68bf91e91.png" alt="Profile" className="w-full h-full object-cover rounded-full" />
              </div>
            </div>
            {/* Location pin tail */}
            <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-6 border-l-transparent border-r-transparent border-t-[#8B5CF6]"></div>
            {/* Country flag */}
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center border border-gray-100">
              🇺🇸
            </div>
          </div>
        </div>

        {/* Top Right Profile */}
        <div className="absolute top-32 right-10 lg:right-20 animate-float" style={{ animationDelay: '1s' }}>
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] p-1 shadow-lg">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                <img src="/lovable-uploads/83069c6b-d9de-488d-8508-2750cae03ff5.png" alt="Profile" className="w-full h-full object-cover rounded-full" />
              </div>
            </div>
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-3 border-r-3 border-t-4 border-l-transparent border-r-transparent border-t-[#8B5CF6]"></div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              🇬🇧
            </div>
          </div>
        </div>

        {/* Bottom Left Profile */}
        <div className="absolute bottom-32 left-16 lg:left-32 animate-float" style={{ animationDelay: '2s' }}>
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] p-1 shadow-lg">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                <img src="/lovable-uploads/6c67ceff-e7bb-4bcb-a7c9-f871bcbfb88b.png" alt="Profile" className="w-full h-full object-cover rounded-full" />
              </div>
            </div>
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-3 border-l-transparent border-r-transparent border-t-[#8B5CF6]"></div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              🇮🇹
            </div>
          </div>
        </div>

        {/* Bottom Right Profile */}
        <div className="absolute bottom-20 right-16 lg:right-32 animate-float" style={{ animationDelay: '3s' }}>
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] p-1 shadow-lg">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                <img src="/lovable-uploads/4f8c09b2-7862-4d30-9537-1aa81a9a379f.png" alt="Profile" className="w-full h-full object-cover rounded-full" />
              </div>
            </div>
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-3 border-r-3 border-t-4 border-l-transparent border-r-transparent border-t-[#8B5CF6]"></div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              🇫🇷
            </div>
          </div>
        </div>

        {/* Middle Left Profile */}
        <div className="absolute top-1/2 left-8 transform -translate-y-1/2 animate-float" style={{ animationDelay: '4s' }}>
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] p-1 shadow-lg">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                <img src="/lovable-uploads/cf955cc3-a2cb-4de9-8098-03130839e2b6.png" alt="Profile" className="w-full h-full object-cover rounded-full" />
              </div>
            </div>
            <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-l-transparent border-r-transparent border-t-[#8B5CF6]"></div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              🇯🇵
            </div>
          </div>
        </div>

        {/* Middle Right Profile */}
        <div className="absolute top-1/2 right-8 transform -translate-y-1/2 animate-float" style={{ animationDelay: '5s' }}>
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] p-1 shadow-lg">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                <img src="/lovable-uploads/0e05bdcf-dda9-4297-8b50-c13e88e012ec.png" alt="Profile" className="w-full h-full object-cover rounded-full" />
              </div>
            </div>
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-3 border-l-transparent border-r-transparent border-t-[#8B5CF6]"></div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-gray-100">
              🇰🇷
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
