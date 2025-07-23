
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
        <div className="flex flex-wrap justify-center items-center gap-4 mb-8 text-gray-600">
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
        
        {/* Search bar */}
        <div className="max-w-md mx-auto mb-12">
          <div className="relative">
            <input
              type="text"
              placeholder="Search for businesses..."
              className="w-full px-4 py-3 pr-12 text-gray-700 bg-white border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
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
