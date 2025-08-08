import { Clock, Users, Zap, Target, TrendingUp, Heart, Rocket, Sparkles, Camera, Globe, Package, UserCheck } from "lucide-react";
import creatorsMap from "@/assets/creators-map.png";
import creativeBox from "@/assets/creative-box.png";
import contentCreator from "@/assets/content-creator.png";

const FeaturesWall = () => {
  return (
    <section className="py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-72 h-72 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-1/2 right-10 w-96 h-96 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-75"></div>
        <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-150"></div>
      </div>
      
      <div className="max-w-8xl mx-auto relative z-10">
        <h2 className="text-5xl md:text-6xl lg:text-7xl font-bricolage font-bold leading-tight text-white mb-20 text-center">
          🚀 Launch your{" "}
          <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent animate-pulse">
            viral campaign
          </span>
          {" "}into space ✨
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Speed Card */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl hover:shadow-pink-500/25 transition-all duration-500 hover:scale-105 transform group">
            <div className="flex items-center mb-6">
              <div className="w-14 h-14 bg-gradient-to-r from-pink-500 to-orange-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg group-hover:rotate-12 transition-transform">
                <Rocket className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">Rocket Speed ⚡</h3>
            </div>
            <p className="text-white/80 mb-6 text-lg leading-relaxed">
              If you need content ASAP, we're here to rocket-launch ready videos your way in just 7 days! 
            </p>
            <div className="bg-gradient-to-r from-pink-500 to-orange-500 text-white px-6 py-4 rounded-2xl text-center font-bold text-xl shadow-lg">
              🕐 7 days
            </div>
          </div>

          {/* Great Amount of Creators - Large Card */}
          <div className="bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl hover:shadow-cyan-500/25 transition-all duration-500 hover:scale-105 transform group lg:col-span-2">
            <div className="flex items-center mb-6">
              <div className="w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg group-hover:rotate-12 transition-transform">
                <Globe className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">Creator Galaxy 🌟</h3>
            </div>
            <p className="text-white/80 mb-8 text-lg leading-relaxed">
              We have professional UGC creators from different countries (Europe, Asia, America) so we'll find best for your videos. Our creators are fluent in English, German, Japanese, and Italian, ready to sprinkle that multilingual stardust on your content.
            </p>
            <div className="bg-gradient-to-r from-white/10 to-white/5 rounded-2xl p-6 border border-white/10 backdrop-blur-sm">
              <img src={creatorsMap} alt="Global creators map" className="w-full h-auto rounded-xl shadow-lg" />
            </div>
          </div>

          {/* Turnkey Content - Enhanced with inspiration styling */}
          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-3xl p-8 border border-purple-300/30 shadow-2xl hover:shadow-purple-500/25 transition-all duration-500 hover:scale-105 transform group lg:col-span-2 relative overflow-hidden">
            {/* Holographic background effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-400/10 via-pink-400/10 to-cyan-400/10 rounded-3xl"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full opacity-20 blur-2xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-cyan-400 to-pink-400 rounded-full opacity-20 blur-xl"></div>
            
            <div className="relative z-10">
              <div className="flex items-center mb-6">
                <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg group-hover:rotate-12 transition-transform">
                  <Package className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white">Turnkey content 📦</h3>
              </div>
              <p className="text-white/90 mb-8 text-lg leading-relaxed">
                Creative box for your goals: market, competitor and niche analysis, creative concept, scripts, videos and sources, post-shots, stardust promotion.
              </p>
              
              {/* Enhanced visual elements inspired by the reference */}
              <div className="flex items-center justify-between">
                <div className="flex space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg transform rotate-12">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg transform -rotate-6">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg transform rotate-6">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="relative">
                  <img src={creativeBox} alt="Creative 3D box" className="w-24 h-24 object-contain drop-shadow-2xl" />
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Best Match */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl hover:shadow-green-500/25 transition-all duration-500 hover:scale-105 transform group">
            <div className="flex items-center mb-6">
              <div className="w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg group-hover:rotate-12 transition-transform">
                <UserCheck className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">Perfect Match 💫</h3>
            </div>
            <p className="text-white/80 text-lg leading-relaxed">
              We find creators that are the best choice for your niche and submit it with you before filming. No swiping needed! 
            </p>
            <div className="mt-6 flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full border-2 border-white shadow-lg"></div>
              <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-cyan-400 rounded-full border-2 border-white shadow-lg -ml-3"></div>
              <div className="w-6 h-6 bg-gradient-to-r from-cyan-400 to-green-400 rounded-full border-2 border-white shadow-lg -ml-2"></div>
              <span className="text-white/70 text-sm ml-2">+1000 creators</span>
            </div>
          </div>

          {/* Creativity */}
          <div className="bg-gradient-to-br from-pink-500/20 to-purple-500/20 backdrop-blur-lg rounded-3xl p-8 border border-pink-300/30 shadow-2xl hover:shadow-pink-500/25 transition-all duration-500 hover:scale-105 transform group">
            <div className="flex items-center mb-6">
              <div className="w-14 h-14 bg-gradient-to-r from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg group-hover:rotate-12 transition-transform">
                <Heart className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">Creativity ✨</h3>
            </div>
            <p className="text-white/90 text-lg leading-relaxed">
              Authentic, engaging content that resonates with your local community and drives real results.
            </p>
          </div>

          {/* Scalability */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl hover:shadow-blue-500/25 transition-all duration-500 hover:scale-105 transform group">
            <div className="flex items-center mb-6">
              <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg group-hover:rotate-12 transition-transform">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">Scalability 📈</h3>
            </div>
            <p className="text-white/80 text-lg leading-relaxed">
              Start small and grow big. Our platform adapts to your business size and marketing budget.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesWall;