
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
    <section className="min-h-[70vh] flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat pt-8 relative overflow-hidden" style={{ backgroundImage: 'url(/lovable-uploads/7f21f036-68c6-450f-b9c2-d71a0ea45a4e.png)' }}>
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 text-center mt-4 relative z-10">
        {/* Main heading */}
        <h1 className="font-bricolage font-semibold text-[#2a2a2a] leading-tight mb-6 tracking-tight [text-wrap:balance] text-4xl sm:text-6xl md:text-7xl lg:text-8xl">
          We Turn <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Local Love</span> Into <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Influence</span>, Be the voice of your favorite spots and get <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">rewarded</span>
        </h1>
        
        {/* Platform tags */}
        <div className="flex flex-wrap justify-center items-center gap-3 mb-7 text-gray-600 bg-white/90 backdrop-blur-sm px-4 py-4 rounded-full shadow-lg border border-white/20 max-w-fit mx-auto">
          <span className="text-base sm:text-lg font-medium">for:</span>
          <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white shadow-md">
            <img src={instagramIcon} alt="Instagram" className="w-4 h-4" />
            <span className="text-white font-medium text-sm sm:text-base">Instagram</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-black rounded-full text-white shadow-md">
            <img src={tiktokIcon} alt="TikTok" className="w-4 h-4" />
            <span className="text-white font-medium text-sm sm:text-base">TikTok</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-yellow-400 rounded-full text-black shadow-md border-2 border-yellow-500">
            <img src={snapchatIcon} alt="Snapchat" className="w-4 h-4" />
            <span className="text-black font-medium text-sm sm:text-base">Snapchat</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-red-500 rounded-full text-white shadow-md">
            <img src={youtubeIcon} alt="YouTube" className="w-4 h-4" />
            <span className="text-white font-medium text-sm sm:text-base">YouTube Shorts</span>
          </div>
          <span className="text-gray-500 font-medium text-sm sm:text-base">etc.</span>
        </div>
        
        {/* CTA Button */}
        <div className="mb-16">
          <Button 
            asChild
            size="lg"
            className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-8 py-3 text-lg sm:text-xl rounded-full transition-all duration-300 shadow-lg hover:shadow-xl w-full sm:w-auto"
          >
            <Link to="/auth?type=influencer" className="inline-flex justify-center items-center">
              Get started now
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
