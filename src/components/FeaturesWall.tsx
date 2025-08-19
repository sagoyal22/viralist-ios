import { Clock, Users, Zap, Target, TrendingUp, Heart, Camera, Video, Edit3, Share2, Grid3X3, Lightbulb } from "lucide-react";
import creativityGraphic from "@/assets/creativity-graphic.png";
import BackgroundRemovedImage from "@/components/BackgroundRemovedImage";
const FeaturesWall = () => {
  return <section id="why-us" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bricolage font-semibold leading-tight text-gray-900 mb-12 text-center">
          Best quality for the success of{" "}
          <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
            your local marketing
          </span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Speed Card */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 border border-gray-100">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">In a speed of light</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Get your marketing campaign live in just a day! Our platform connects you with local influencers instantly.
            </p>
            
          </div>

          {/* Great Amount of Creators */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 border border-gray-100 lg:col-span-2">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Great amount of creators</h3>
            </div>
            <p className="text-gray-600 mb-4">
              We have thousands of local content creators across different cities, ready to showcase your business authentically.
            </p>
            <div className="bg-gradient-to-r from-purple-500 to-orange-500 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-white">1000+ Local Influencers</div>
            </div>
          </div>

          {/* Turnkey Content - Special Card */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 border border-gray-100">
            {/* 3D Gift Box Image */}
            <div className="flex justify-center mb-6">
              <img src="/lovable-uploads/d5c23b78-b19f-4c8b-a56e-06f0a1887d84.png" alt="3D holographic gift box with floating social media icons" className="w-64 h-64 object-contain" />
            </div>
            
            {/* Content */}
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Turnkey content</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Complete content creation service - from concept to posting. We handle everything while you focus on your business.
              </p>
            </div>
          </div>

          {/* Creativity */}
          <div className="bg-gradient-to-br from-purple-500 to-orange-500 rounded-3xl p-8 text-white shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 border border-gray-100">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-4">Creativity</h3>
              <p className="text-white/90 text-lg mb-8">
                Authentic, engaging content that resonates with your local community and drives real results.
              </p>
              
              {/* Lit Lightbulb Icon */}
              <div className="flex justify-center">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-orange-500 to-orange-600 rounded-full opacity-20 blur-xl"></div>
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="w-24 h-24 bg-gradient-to-br from-purple-400 via-orange-500 to-orange-600 rounded-full opacity-80 animate-pulse"></div>
                    <div className="absolute w-16 h-16 bg-gradient-to-br from-purple-300 via-orange-400 to-orange-500 rounded-full animate-pulse delay-100"></div>
                    <div className="absolute w-8 h-8 bg-gradient-to-br from-purple-200 to-orange-300 rounded-full animate-pulse delay-200"></div>
                    <div className="absolute">
                      <Lightbulb className="w-20 h-20 text-white fill-white drop-shadow-2xl" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scalability */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 border border-gray-100">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Scalability</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Start small and grow big. Our platform adapts to your business size and marketing budget.
            </p>
            
            {/* Growth Chart - Made bigger to fill space */}
            <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl p-6 mt-4 flex-1">
              <div className="flex items-end justify-between space-x-3 h-24 mb-3">
                <div className="bg-gradient-to-t from-orange-300 to-orange-500 rounded-t-lg w-6 h-8 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-400 to-orange-600 rounded-t-lg w-6 h-14 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-500 to-orange-700 rounded-t-lg w-6 h-16 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-600 to-orange-800 rounded-t-lg w-6 h-24 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-500 to-orange-700 rounded-t-lg w-6 h-20 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-400 to-orange-600 rounded-t-lg w-6 h-15 shadow-sm"></div>
                <div className="bg-gradient-to-t from-orange-600 to-orange-800 rounded-t-lg w-6 h-24 shadow-sm"></div>
              </div>
              <div className="text-sm font-medium text-orange-700 text-center">Revenue Growth</div>
            </div>
          </div>

          {/* Growth Graph */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Growth Analytics</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Reach</span>
                <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full w-4/5"></div>
                </div>
                <span className="text-sm font-semibold text-gray-900">80%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Engagement</span>
                <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full w-3/5"></div>
                </div>
                <span className="text-sm font-semibold text-gray-900">65%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Conversions</span>
                <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full w-3/4"></div>
                </div>
                <span className="text-sm font-semibold text-gray-900">75%</span>
              </div>
            </div>
          </div>

          {/* Best Match */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 border border-gray-100 lg:col-span-2">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Best match</h3>
                <p className="text-gray-600 mb-6 max-w-md">
                  We find creators that the best choice for your niche and submit it with you before filming. 
                  You will need just to describe for us which type of creator you want. We will do everything else 
                  ourselves!
                </p>
                
                {/* Profile Connection Diagram */}
                <div className="relative w-48 h-32">
                  {/* Central YOU circle */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm border-4 border-white shadow-lg z-10">
                    YOU
                  </div>
                  
                  {/* Connected profile pictures */}
                  <div className="absolute top-0 left-4 w-10 h-10 bg-gray-200 rounded-full border-2 border-white shadow-md overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500"></div>
                  </div>
                  <div className="absolute top-2 right-4 w-10 h-10 bg-gray-200 rounded-full border-2 border-white shadow-md overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-green-400 to-blue-500"></div>
                  </div>
                  <div className="absolute bottom-0 left-8 w-10 h-10 bg-gray-200 rounded-full border-2 border-white shadow-md overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-pink-400 to-red-500"></div>
                  </div>
                  <div className="absolute bottom-2 right-8 w-10 h-10 bg-gray-200 rounded-full border-2 border-white shadow-md overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-orange-500"></div>
                  </div>
                  
                  {/* Connection lines */}
                  <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
                    <line x1="50%" y1="50%" x2="24" y2="20" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="4,4" />
                    <line x1="50%" y1="50%" x2="168" y2="28" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="4,4" />
                    <line x1="50%" y1="50%" x2="56" y2="108" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="4,4" />
                    <line x1="50%" y1="50%" x2="152" y2="100" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="4,4" />
                  </svg>
                </div>
              </div>
              
              {/* Flame graphic */}
              <div className="flex-shrink-0 ml-6">
                <div className="w-32 h-32 relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-orange-500 via-red-500 via-purple-600 to-blue-600 rounded-full opacity-20 blur-xl"></div>
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 via-orange-500 via-red-500 via-purple-600 to-blue-600 rounded-full opacity-80 animate-pulse"></div>
                    <div className="absolute w-16 h-16 bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500 rounded-full animate-pulse delay-100"></div>
                    <div className="absolute w-8 h-8 bg-gradient-to-br from-yellow-200 to-orange-300 rounded-full animate-pulse delay-200"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>;
};
export default FeaturesWall;