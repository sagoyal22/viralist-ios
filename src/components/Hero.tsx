
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
// Using the uploaded image from public folder

const Hero = () => {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat relative" style={{ backgroundImage: 'url(/lovable-uploads/0e05bdcf-dda9-4297-8b50-c13e88e012ec.png)' }}>
      <div className="absolute inset-0 backdrop-blur-sm bg-white/10"></div>
      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Main heading */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-7xl font-bricolage font-semibold text-black leading-tight mb-8">
          We Turn Local Love Into Influence,{' '}
          <span className="text-black">Be the voice of your favorite spots and get rewarded</span>
        </h1>
        
        {/* Platform tags */}
        <div className="inline-flex flex-wrap justify-center items-center gap-4 mb-12 text-gray-600 bg-white/90 backdrop-blur-sm px-6 py-4 rounded-full shadow-lg border border-white/20">
          <span className="text-lg font-medium">for:</span>
          <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white">
            <div className="w-4 h-4 bg-white rounded"></div>
            <span className="text-white font-medium">Instagram</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-black rounded-full text-white">
            <div className="w-4 h-4 bg-white rounded"></div>
            <span className="text-white font-medium">TikTok</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-yellow-400 rounded-full text-black">
            <div className="w-4 h-4 bg-white rounded"></div>
            <span className="text-black font-medium">Snapchat</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-red-500 rounded-full text-white">
            <div className="w-4 h-4 bg-white rounded"></div>
            <span className="text-white font-medium">YouTube Shorts</span>
          </div>
          <span className="text-gray-500 font-medium">etc.</span>
        </div>
        
        {/* CTA Button */}
        <div className="mb-16">
          <Button 
            asChild
            className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-8 py-3 text-lg rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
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
