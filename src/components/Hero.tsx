
import { Button } from '@/components/ui/button';
import { ArrowRight, QrCode, Users, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Connect
            <span className="text-gradient"> Influencers </span>
            with
            <span className="text-gradient"> Local Businesses</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            The platform that transforms everyday social media users into brand ambassadors. 
            Complete simple tasks, earn rewards, and help local businesses grow their reach.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button 
              asChild
              size="lg" 
              className="border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
            >
              <Link 
                to="/auth?type=influencer" 
                className="text-gray-700 no-underline"
                style={{ color: '#374151', opacity: 1 }}
              >
                Start as Influencer
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button 
              asChild
              size="lg" 
              className="bg-gradient-primary hover:opacity-90 font-medium px-8 py-4 transition-opacity"
            >
              <Link 
                to="/auth?type=business" 
                className="text-white no-underline font-medium"
                style={{ color: 'white', opacity: 1 }}
              >
                Join as Business
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6 bg-white rounded-2xl shadow-lg">
            <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <QrCode className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-black">Scan & Earn</h3>
            <p className="text-gray-600">Scan QR codes at local businesses and complete simple social media tasks</p>
          </div>

          <div className="text-center p-6 bg-white rounded-2xl shadow-lg">
            <div className="w-16 h-16 bg-gradient-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-black">Build Community</h3>
            <p className="text-gray-600">Connect local businesses with their ideal customers through authentic content</p>
          </div>

          <div className="text-center p-6 bg-white rounded-2xl shadow-lg">
            <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-black">Track Results</h3>
            <p className="text-gray-600">Monitor engagement, track performance, and optimize your marketing strategy</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
