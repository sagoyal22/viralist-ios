import { Clock, Users, Zap, Target, TrendingUp, Heart, Camera, Video, Edit3, Share2, Grid3X3 } from "lucide-react";

const FeaturesWall = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bricolage font-semibold leading-tight text-gray-900 mb-12 text-center">
          Best quality for the success of{" "}
          <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
            your local marketing
          </span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Speed Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">In a speed of light</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Get your marketing campaign live in just 7 days! Our platform connects you with local influencers instantly.
            </p>
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg text-center font-semibold">
              7 days
            </div>
          </div>

          {/* Great Amount of Creators */}
          <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 lg:col-span-2">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Great amount of creators</h3>
            </div>
            <p className="text-gray-600 mb-4">
              We have thousands of local content creators across different cities, ready to showcase your business authentically.
            </p>
            <div className="bg-gray-100 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-gray-700">1000+ Local Influencers</div>
            </div>
          </div>

          {/* Turnkey Content - Special Card with 3D Effect */}
          <div className="relative bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 overflow-hidden border border-purple-100/50">
            {/* 3D Holographic Background Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-purple-400/10 to-pink-400/10 rounded-3xl"></div>
            <div className="absolute inset-0 bg-gradient-to-tl from-transparent via-white/20 to-transparent rounded-3xl"></div>
            
            {/* Floating Icons */}
            <div className="absolute -top-2 -right-2 w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s' }}>
              <Camera className="w-6 h-6 text-white" />
            </div>
            <div className="absolute top-8 -left-2 w-10 h-10 bg-gradient-to-br from-orange-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '1s', animationDuration: '3s' }}>
              <Video className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-1 left-4 w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '2s', animationDuration: '3s' }}>
              <Edit3 className="w-4 h-4 text-white" />
            </div>
            <div className="absolute bottom-6 -right-1 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '0.5s', animationDuration: '3s' }}>
              <Share2 className="w-5 h-5 text-white" />
            </div>
            <div className="absolute top-1/2 -left-1 w-6 h-6 bg-gradient-to-br from-pink-500 to-red-500 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '1.5s', animationDuration: '3s' }}>
              <Grid3X3 className="w-3 h-3 text-white" />
            </div>
            
            {/* Content */}
            <div className="relative z-10">
              <div className="flex items-center mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                  <Zap className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Turnkey content</h3>
              </div>
              <p className="text-gray-700 text-lg leading-relaxed mb-4">
                Complete content creation service - from concept to posting. We handle everything while you focus on your business.
              </p>
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl text-center font-semibold shadow-lg">
                ✨ Full-Service Creation
              </div>
            </div>
          </div>

          {/* Creativity */}
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-3">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Creativity</h3>
            </div>
            <p className="text-white/90">
              Authentic, engaging content that resonates with your local community and drives real results.
            </p>
          </div>

          {/* Scalability */}
          <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Scalability</h3>
            </div>
            <p className="text-gray-600">
              Start small and grow big. Our platform adapts to your business size and marketing budget.
            </p>
          </div>

          {/* Best Match */}
          <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-3">
                <Target className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Best match</h3>
            </div>
            <p className="text-gray-600">
              Our AI matches you with influencers who align perfectly with your brand and target audience.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesWall;