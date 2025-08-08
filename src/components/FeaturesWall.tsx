import { Clock, Users, Zap, Target, TrendingUp, Heart, Camera, Sparkles, Rocket, Globe, Video, Edit3 } from "lucide-react";
import creatorsMap from "@/assets/creators-map.png";
import creativeBox from "@/assets/creative-box.png";
import contentCreator from "@/assets/content-creator.png";

const FeaturesWall = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat relative overflow-hidden" style={{ backgroundImage: 'url(/lovable-uploads/7f21f036-68c6-450f-b9c2-d71a0ea45a4e.png)' }}>
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-black/60 to-pink-900/80"></div>
      
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-20 h-20 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
        <div className="absolute top-1/2 right-20 w-32 h-32 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full blur-2xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/3 w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-lg opacity-40 animate-pulse delay-500"></div>
        <Sparkles className="absolute top-20 right-1/4 w-6 h-6 text-yellow-400 animate-pulse" />
        <Sparkles className="absolute bottom-1/3 left-20 w-4 h-4 text-pink-400 animate-pulse delay-700" />
        <Rocket className="absolute top-1/3 left-1/4 w-8 h-8 text-purple-400 animate-pulse delay-300" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bricolage font-bold leading-tight text-white mb-4 text-center">
          Best quality for the success of{" "}
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent animate-pulse">
            your space flight 🚀
          </span>
        </h2>
        <p className="text-center text-gray-300 text-lg mb-12 max-w-2xl mx-auto">
          Ready to go viral? We're your mission control for epic content that actually hits different ✨
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative">
          {/* Rocket Speed Card */}
          <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-6 shadow-2xl hover:shadow-purple-500/25 hover:scale-105 transition-all duration-500 hover:border-purple-400/50 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mr-3 shadow-lg">
                  <Rocket className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">Rocket Speed ⚡</h3>
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed">
                From idea to viral in just 7 days! No cap - we're that fast. Your content will be live while your competitors are still thinking about it.
              </p>
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-2xl text-center font-bold text-lg shadow-lg">
                7 days to viral ⚡
              </div>
            </div>
          </div>

          {/* Global Creator Galaxy */}
          <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-sm border border-blue-500/30 rounded-3xl p-6 shadow-2xl hover:shadow-blue-500/25 hover:scale-105 transition-all duration-500 lg:col-span-2 hover:border-blue-400/50 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mr-3 shadow-lg">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">Global Creator Galaxy 🌌</h3>
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Thousands of creators across the universe, ready to make your brand the main character. From micro-influencers to viral sensations.
              </p>
              <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 flex items-center justify-between">
                <img src={creatorsMap} alt="Global creators map" className="w-full max-w-sm h-auto rounded-xl shadow-lg" />
                <div className="flex flex-col items-center ml-6">
                  <div className="flex -space-x-2 mb-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full border-2 border-white"></div>
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full border-2 border-white"></div>
                    <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-red-400 rounded-full border-2 border-white"></div>
                    <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-400 rounded-full border-2 border-white"></div>
                  </div>
                  <p className="text-white font-bold">1000+ Creators</p>
                </div>
              </div>
            </div>
          </div>

          {/* Creative Box */}
          <div className="bg-gradient-to-br from-green-600/20 to-blue-600/20 backdrop-blur-sm border border-green-500/30 rounded-3xl p-6 shadow-2xl hover:shadow-green-500/25 hover:scale-105 transition-all duration-500 hover:border-green-400/50 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl flex items-center justify-center mr-3 shadow-lg">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-green-300 to-blue-300 bg-clip-text text-transparent">Creative Box 📦</h3>
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Complete content package delivered to your door. Scripts, editing, posting - we handle the whole vibe while you count the views.
              </p>
              <div className="flex justify-center items-center space-x-4">
                <img src={creativeBox} alt="Creative 3D box" className="w-24 h-24 object-contain animate-pulse" />
                <div className="flex flex-col space-y-2">
                  <Camera className="w-6 h-6 text-green-400" />
                  <Edit3 className="w-6 h-6 text-blue-400" />
                  <Sparkles className="w-6 h-6 text-purple-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Pure Creativity */}
          <div className="bg-gradient-to-br from-pink-500 to-orange-500 rounded-3xl p-6 text-white shadow-2xl hover:shadow-pink-500/50 hover:scale-105 transition-all duration-500 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-pink-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mr-3 shadow-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold">Pure Creativity ✨</h3>
              </div>
              <p className="text-white/90 mb-4 leading-relaxed">
                Content that hits different. Authentic vibes that make your audience double-tap without thinking twice.
              </p>
              <img src={contentCreator} alt="Content creator" className="w-20 h-20 object-cover rounded-2xl shadow-lg mx-auto" />
            </div>
          </div>

          {/* Scale Mode */}
          <div className="bg-gradient-to-br from-orange-600/20 to-red-600/20 backdrop-blur-sm border border-orange-500/30 rounded-3xl p-6 shadow-2xl hover:shadow-orange-500/25 hover:scale-105 transition-all duration-500 hover:border-orange-400/50 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mr-3 shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-orange-300 to-red-300 bg-clip-text text-transparent">Scale Mode 📈</h3>
              </div>
              <p className="text-gray-300 leading-relaxed">
                Start small, go viral. Our platform grows with your brand from local hero to global icon.
              </p>
            </div>
          </div>

          {/* Perfect Match */}
          <div className="bg-gradient-to-br from-red-600/20 to-pink-600/20 backdrop-blur-sm border border-red-500/30 rounded-3xl p-6 shadow-2xl hover:shadow-red-500/25 hover:scale-105 transition-all duration-500 hover:border-red-400/50 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl flex items-center justify-center mr-3 shadow-lg">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-red-300 to-pink-300 bg-clip-text text-transparent">Perfect Match 💕</h3>
              </div>
              <p className="text-gray-300 mb-4 leading-relaxed">
                No swiping needed! Our AI finds creators who actually vibe with your brand. It's giving soulmate energy.
              </p>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"></div>
                <Heart className="w-4 h-4 text-red-400" />
                <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom decorative elements */}
        <div className="flex justify-center items-center mt-12 space-x-4">
          <div className="flex -space-x-1">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-full animate-pulse`} style={{
                background: ['#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444'][i],
                animationDelay: `${i * 200}ms`
              }}></div>
            ))}
          </div>
          <p className="text-gray-400 font-medium">Join the creator economy revolution</p>
        </div>
      </div>
    </section>
  );
};

export default FeaturesWall;