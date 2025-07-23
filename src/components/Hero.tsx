
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
// Using the uploaded image from public folder

const Hero = () => {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-4xl mx-auto text-center">
        {/* Main heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-black leading-tight mb-8">
          We connect influencers with local businesses that increases your{' '}
          <span className="text-gradient">revenue</span>
        </h1>
        
        {/* Platform tags */}
        <div className="flex flex-wrap justify-center items-center gap-4 mb-12 text-gray-600">
          <span className="text-lg">for:</span>
          <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
            <div className="w-4 h-4 bg-gradient-to-tr from-purple-500 to-pink-500 rounded"></div>
            <span>Instagram</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
            <div className="w-4 h-4 bg-black rounded"></div>
            <span>TikTok</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
            <div className="w-4 h-4 bg-yellow-400 rounded"></div>
            <span>Snapchat</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span>YouTube Shorts</span>
          </div>
          <span className="text-gray-400">etc.</span>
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
