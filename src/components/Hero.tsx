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
    <section className="h-[80vh] grid grid-rows-[1fr_auto_1fr] grid-cols-1 gap-4 px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat pt-16" style={{ backgroundImage: 'url(/lovable-uploads/7f21f036-68c6-450f-b9c2-d71a0ea45a4e.png)' }}>
      {/* Empty top spacer */}
      <div className="mt-8"></div>
      
      {/* Main content grid */}
      <div className="grid grid-rows-[auto_auto_auto] gap-6 md:gap-8 justify-items-center max-w-6xl mx-auto w-full">
        {/* Main heading */}
        <h1 className="grid text-5xl sm:text-6xl md:text-7xl lg:text-7xl font-bricolage font-semibold text-[#2a2a2a] leading-tight text-center">
          <span className="grid grid-cols-1 gap-2">
            We Turn <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Local Love</span> Into <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Influence</span>,{' '}
          </span>
          <span className="text-black grid grid-cols-1 gap-2 mt-2">
            Be the voice of your favorite spots and get <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">rewarded</span>
          </span>
        </h1>
        
        {/* Platform tags grid */}
        <div className="grid grid-flow-col auto-cols-max gap-2 sm:gap-4 justify-center items-center text-gray-600 bg-white/90 backdrop-blur-sm px-4 sm:px-6 py-4 rounded-full shadow-lg border border-white/20 overflow-x-auto w-full max-w-4xl">
          <span className="text-sm sm:text-lg font-medium whitespace-nowrap">for:</span>
          <div className="grid grid-flow-col auto-cols-max gap-2 sm:gap-4">
            <div className="flex items-center gap-2 px-2 sm:px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white shadow-md">
              <img src={instagramIcon} alt="Instagram" className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-white font-medium text-xs sm:text-sm">Instagram</span>
            </div>
            <div className="flex items-center gap-2 px-2 sm:px-3 py-1 bg-black rounded-full text-white shadow-md">
              <img src={tiktokIcon} alt="TikTok" className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-white font-medium text-xs sm:text-sm">TikTok</span>
            </div>
            <div className="flex items-center gap-2 px-2 sm:px-3 py-1 bg-yellow-400 rounded-full text-black shadow-md border-2 border-yellow-500">
              <img src={snapchatIcon} alt="Snapchat" className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-black font-medium text-xs sm:text-sm">Snapchat</span>
            </div>
            <div className="flex items-center gap-2 px-2 sm:px-3 py-1 bg-red-500 rounded-full text-white shadow-md">
              <img src={youtubeIcon} alt="YouTube" className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-white font-medium text-xs sm:text-sm">YouTube Shorts</span>
            </div>
            <span className="text-gray-500 font-medium text-xs sm:text-sm">etc.</span>
          </div>
        </div>
        
        {/* CTA Button */}
        <div className="grid justify-items-center">
          <Button 
            asChild
            size="lg"
            className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-6 sm:px-10 py-3 sm:py-4 text-lg sm:text-xl rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <Link to="/auth?type=influencer">
              Get started now
            </Link>
          </Button>
        </div>
      </div>
      
      {/* Bottom spacer */}
      <div></div>
    </section>
  );
};

export default Hero;