import { Clock, Users, Zap, Target, TrendingUp, Heart, Camera, Video, Edit3, Share2, Grid3X3, Lightbulb } from "lucide-react";
import creativityGraphic from "@/assets/creativity-graphic.png";
import BackgroundRemovedImage from "@/components/BackgroundRemovedImage";

const FeaturesWall = () => {
  return (
    <section id="why-us" className="py-8 sm:py-12 bg-transparent">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-bricolage font-semibold leading-tight text-black mb-6 text-center tracking-tight [text-wrap:balance] text-2xl sm:text-3xl md:text-4xl lg:text-5xl opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '0ms', animationFillMode: 'forwards' }}>
          Tap into the new world of marketing - everyday people
        </h2>
        
        {/* Grid Layout: 1 col on mobile, 2 on sm, 3 on lg */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 auto-rows-min">
          {/* Speed Card */}
          <article className="bg-white rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-700 transform hover:scale-105 border border-gray-100 opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '0ms', animationFillMode: 'forwards' }}>
            <div className="flex items-center mb-3 sm:mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">In a speed of light</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600">
              Get your marketing campaign live in just a day! Our platform connects you with our users instantly.
            </p>
          </article>

          {/* Great Amount of Creators - spans 2 columns on lg+ */}
          <article className="bg-white rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-700 transform hover:scale-105 border border-gray-100 lg:col-span-2 opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '150ms', animationFillMode: 'forwards' }}>
            <div className="flex items-center mb-3 sm:mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Great amount of creators</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              We have thousands of local content creators across different cities, ready to showcase your business authentically.
            </p>
            <div className="bg-gradient-to-r from-purple-500 to-orange-500 rounded-lg p-3 text-center">
              <div className="text-lg sm:text-xl font-bold text-white">1000+ Local Influencers</div>
            </div>
          </article>

          {/* Turnkey Content - Special Card */}
          <article className="bg-white rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-700 transform hover:scale-105 border border-gray-100 opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
            {/* 3D Gift Box Image */}
            <div className="flex justify-center mb-4 sm:mb-6">
              <img src="/lovable-uploads/d5c23b78-b19f-4c8b-a56e-06f0a1887d84.png" alt="3D holographic gift box with floating social media icons" className="w-32 h-32 sm:w-48 sm:h-48 max-w-full h-auto object-contain" />
            </div>
            
            {/* Content */}
            <div className="text-center">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Fully automated, for your convenience</h3>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 leading-relaxed">
                From approving content to connecting you with users, we handle everything while you focus on your business.
              </p>
            </div>
          </article>

          {/* Creativity - Large card */}
          <article className="bg-gradient-to-br from-purple-500 to-orange-500 rounded-3xl p-5 sm:p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-700 transform hover:scale-105 lg:row-span-2 opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '450ms', animationFillMode: 'forwards' }}>
            <div className="text-center pt-8 sm:pt-12">
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">Creativity</h3>
              <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-8 sm:mb-12">
                Authentic, engaging content that resonates with your local community and drives real results.
              </p>
              
              {/* Lit Lightbulb Icon */}
              <div className="flex justify-center">
                <div className="relative w-24 h-24 sm:w-32 sm:h-32">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-orange-500 to-orange-600 rounded-full opacity-20 blur-xl"></div>
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br from-purple-400 via-orange-500 to-orange-600 rounded-full opacity-80 animate-pulse"></div>
                    <div className="absolute w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-300 via-orange-400 to-orange-500 rounded-full animate-pulse delay-100"></div>
                    <div className="absolute w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-purple-200 to-orange-300 rounded-full animate-pulse delay-200"></div>
                    <div className="absolute">
                      <Lightbulb className="w-16 h-16 sm:w-20 sm:h-20 text-white fill-white drop-shadow-2xl" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Scalability */}
          <article className="bg-white rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-700 transform hover:scale-105 border border-gray-100 opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '600ms', animationFillMode: 'forwards' }}>
            <div className="flex items-center mb-3 sm:mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Scalability</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              Start small and grow big. Our platform adapts to your business size and marketing budget.
            </p>
            
            {/* Growth Chart */}
            <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl p-4 sm:p-6 mt-4">
              <div className="flex items-end justify-between space-x-2 sm:space-x-3 h-20 sm:h-24 mb-3">
                <div className="bg-gradient-to-t from-orange-300 to-orange-500 rounded-t-lg w-4 sm:w-6 h-6 sm:h-8 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-400 to-orange-600 rounded-t-lg w-4 sm:w-6 h-10 sm:h-14 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-500 to-orange-700 rounded-t-lg w-4 sm:w-6 h-12 sm:h-16 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-600 to-orange-800 rounded-t-lg w-4 sm:w-6 h-18 sm:h-24 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-500 to-orange-700 rounded-t-lg w-4 sm:w-6 h-14 sm:h-20 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-400 to-orange-600 rounded-t-lg w-4 sm:w-6 h-11 sm:h-15 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-600 to-orange-800 rounded-t-lg w-4 sm:w-6 h-18 sm:h-24 shadow-sm"></div>
              </div>
              <div className="text-xs sm:text-sm font-medium text-orange-700 text-center">Revenue Growth</div>
            </div>
          </article>

          {/* Growth Graph */}
          <article className="bg-white rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-700 transform hover:scale-105 border border-gray-100 opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '750ms', animationFillMode: 'forwards' }}>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">Growth Analytics</h3>
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-gray-600">Reach</span>
                <div className="flex-1 mx-2 sm:mx-3 bg-gray-200 rounded-full h-1.5 sm:h-2">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 sm:h-2 rounded-full w-4/5"></div>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-gray-900">80%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-gray-600">Engagement</span>
                <div className="flex-1 mx-2 sm:mx-3 bg-gray-200 rounded-full h-1.5 sm:h-2">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-1.5 sm:h-2 rounded-full w-3/5"></div>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-gray-900">65%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-gray-600">Conversions</span>
                <div className="flex-1 mx-2 sm:mx-3 bg-gray-200 rounded-full h-1.5 sm:h-2">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-1.5 sm:h-2 rounded-full w-3/4"></div>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-gray-900">75%</span>
              </div>
            </div>
          </article>

          {/* Best Match */}
          <article className="bg-white rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-700 transform hover:scale-105 border border-gray-100 opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '900ms', animationFillMode: 'forwards' }}>
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div className="flex-1">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">Best match</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4 lg:mb-6 max-w-md">
                  Viralist connects you with influencers directly in your street or neighborhood—so no more wasted marketing dollars on people who will never try your products. Find your best match close by and start growing authentically!
                </p>
                
                {/* Profile Connection Diagram */}
                <div className="relative w-40 h-24 sm:w-48 sm:h-32 mx-auto lg:mx-0">
                  {/* Central YOU circle */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-xs sm:text-sm border-4 border-white shadow-lg z-10">
                    YOU
                  </div>
                  
                  {/* Connected profile pictures */}
                  <div className="absolute top-0 left-2 sm:left-4 w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full border-2 border-white shadow-md overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500"></div>
                  </div>
                  <div className="absolute top-1 sm:top-2 right-2 sm:right-4 w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full border-2 border-white shadow-md overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-green-400 to-blue-500"></div>
                  </div>
                  <div className="absolute bottom-0 left-4 sm:left-8 w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full border-2 border-white shadow-md overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-pink-400 to-red-500"></div>
                  </div>
                  <div className="absolute bottom-1 sm:bottom-2 right-4 sm:right-8 w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full border-2 border-white shadow-md overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-orange-500"></div>
                  </div>
                  
                  {/* Connection lines */}
                  <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
                    <line x1="50%" y1="50%" x2="16" y2="16" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="2,2" className="sm:block hidden" />
                    <line x1="50%" y1="50%" x2="85%" y2="20%" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="2,2" className="sm:block hidden" />
                    <line x1="50%" y1="50%" x2="30%" y2="85%" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="2,2" className="sm:block hidden" />
                    <line x1="50%" y1="50%" x2="80%" y2="80%" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="2,2" className="sm:block hidden" />
                  </svg>
                </div>
              </div>
              
              {/* Flame graphic */}
              <div className="flex-shrink-0">
                <div className="w-24 h-24 sm:w-32 sm:h-32 relative mx-auto lg:mx-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-orange-500 via-red-500 via-purple-600 to-blue-600 rounded-full opacity-20 blur-xl"></div>
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br from-yellow-400 via-orange-500 via-red-500 via-purple-600 to-blue-600 rounded-full opacity-80 animate-pulse"></div>
                    <div className="absolute w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500 rounded-full animate-pulse delay-100"></div>
                    <div className="absolute w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-yellow-200 to-orange-300 rounded-full animate-pulse delay-200"></div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default FeaturesWall;