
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
      
      {/* Static location pins */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Pin 1 - Top left */}
        <div className="absolute top-20 left-16">
          <img 
            src="/lovable-uploads/4a660262-f544-4ab6-8261-179ee23244c0.png" 
            alt="Location pins"
            className="w-16 h-20 object-contain"
            style={{ objectPosition: '12.5% 12.5%' }}
          />
        </div>

        {/* Pin 2 - Top right */}
        <div className="absolute top-32 right-20">
          <img 
            src="/lovable-uploads/4a660262-f544-4ab6-8261-179ee23244c0.png" 
            alt="Location pins"
            className="w-16 h-20 object-contain"
            style={{ objectPosition: '62.5% 12.5%' }}
          />
        </div>

        {/* Pin 3 - Middle left */}
        <div className="absolute top-48 left-24">
          <img 
            src="/lovable-uploads/4a660262-f544-4ab6-8261-179ee23244c0.png" 
            alt="Location pins"
            className="w-16 h-20 object-contain"
            style={{ objectPosition: '12.5% 62.5%' }}
          />
        </div>

        {/* Pin 4 - Middle center */}
        <div className="absolute top-52 right-40">
          <img 
            src="/lovable-uploads/4a660262-f544-4ab6-8261-179ee23244c0.png" 
            alt="Location pins"
            className="w-16 h-20 object-contain"
            style={{ objectPosition: '62.5% 62.5%' }}
          />
        </div>

        {/* Pin 5 - Middle right */}
        <div className="absolute bottom-40 right-32">
          <img 
            src="/lovable-uploads/4a660262-f544-4ab6-8261-179ee23244c0.png" 
            alt="Location pins"
            className="w-16 h-20 object-contain"
            style={{ objectPosition: '87.5% 62.5%' }}
          />
        </div>

        {/* Pin 6 - Bottom center */}
        <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2">
          <img 
            src="/lovable-uploads/4a660262-f544-4ab6-8261-179ee23244c0.png" 
            alt="Location pins"
            className="w-16 h-20 object-contain"
            style={{ objectPosition: '37.5% 87.5%' }}
          />
        </div>

        {/* Pin 7 - Bottom left */}
        <div className="absolute bottom-24 left-40">
          <img 
            src="/lovable-uploads/4a660262-f544-4ab6-8261-179ee23244c0.png" 
            alt="Location pins"
            className="w-16 h-20 object-contain"
            style={{ objectPosition: '12.5% 87.5%' }}
          />
        </div>

        {/* Pin 8 - Bottom right */}
        <div className="absolute bottom-36 right-24">
          <img 
            src="/lovable-uploads/4a660262-f544-4ab6-8261-179ee23244c0.png" 
            alt="Location pins"
            className="w-16 h-20 object-contain"
            style={{ objectPosition: '87.5% 87.5%' }}
          />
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
