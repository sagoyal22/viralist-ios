import { Clock, Users, Zap, Target, TrendingUp, Heart } from "lucide-react";
import creatorsMap from "@/assets/creators-map.png";
import creativeBox from "@/assets/creative-box.png";
import contentCreator from "@/assets/content-creator.png";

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
            <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center">
              <img src={creatorsMap} alt="Global creators map" className="w-full max-w-md h-auto rounded-lg" />
            </div>
          </div>

          {/* Turnkey Content */}
          <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <Zap className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Turnkey content</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Complete content creation service - from concept to posting. We handle everything while you focus on your business.
            </p>
            <div className="flex justify-between items-center">
              <img src={creativeBox} alt="Creative 3D box" className="w-20 h-20 object-contain" />
              <img src={contentCreator} alt="Content creator" className="w-20 h-20 object-cover rounded-lg" />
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