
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
    <section className="h-[80vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: 'url(/lovable-uploads/0e05bdcf-dda9-4297-8b50-c13e88e012ec.png)' }}>
      <div className="max-w-6xl mx-auto text-center">
        {/* Main heading */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-7xl font-bricolage font-semibold text-[#2a2a2a] leading-tight mb-8">
          We Turn <span className="bg-gradient-to-r from-purple-500 to-orange-500 bg-clip-text text-transparent">Local Love</span> Into <span className="bg-gradient-to-r from-purple-500 to-orange-500 bg-clip-text text-transparent">Influence</span>,{' '}
          <span className="text-black">Be the voice of your favorite spots and get <span className="bg-gradient-to-r from-purple-500 to-orange-500 bg-clip-text text-transparent">rewarded</span></span>
        </h1>
        
        {/* Platform tags */}
        <div className="inline-flex flex-wrap justify-center items-center gap-4 mb-12 text-gray-600 bg-white/90 backdrop-blur-sm px-6 py-4 rounded-full shadow-lg border border-white/20">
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
              get started now
            </Link>
          </Button>
        </div>
        
        {/* Scroll indicator */}
        <div className="flex flex-col items-center text-gray-500">
          <div className="w-6 h-6 border-2 border-gray-400 rounded mb-2 flex items-center justify-center">
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></div>
          </div>
          <span className="text-sm">scroll to see smth interesting</span>
        </div>
      </div>
    </section>
  );
};

export default Hero;
