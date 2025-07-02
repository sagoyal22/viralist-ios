
import { Button } from '@/components/ui/button';
import { ArrowRight, QrCode, CheckCircle, Gift, BarChart } from 'lucide-react';
import { Link } from 'react-router-dom';

const HowItWorks = () => {
  const influencerSteps = [
    {
      step: "1",
      icon: QrCode,
      title: "Scan QR Code",
      description: "Find QR codes at participating local businesses and scan with your phone"
    },
    {
      step: "2",
      icon: CheckCircle,
      title: "Complete Tasks",
      description: "Post stories, tag businesses, or share content on your social media platforms"
    },
    {
      step: "3",
      icon: Gift,
      title: "Earn Rewards",
      description: "Get instant rewards like free drinks, discounts, or exclusive perks"
    }
  ];

  const businessSteps = [
    {
      step: "1",
      icon: BarChart,
      title: "Create Campaign",
      description: "Set up tasks, define rewards, and target your ideal local customers"
    },
    {
      step: "2",
      icon: QrCode,
      title: "Display QR Code",
      description: "Place your unique QR code in your storefront to attract influencers"
    },
    {
      step: "3",
      icon: CheckCircle,
      title: "Track Results",
      description: "Monitor engagement, reach, and customer acquisition through our dashboard"
    }
  ];

  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            How
            <span className="text-gradient"> Viralist </span>
            Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Simple, effective, and rewarding for everyone involved
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16">
          {/* Influencer Flow */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8">
            <h3 className="text-2xl font-bold mb-8 text-black text-center">For Influencers</h3>
            <div className="space-y-6">
              {influencerSteps.map((step, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center text-white font-bold">
                      {step.step}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <step.icon className="w-5 h-5 text-purple-600" />
                      <h4 className="text-lg font-semibold text-black">{step.title}</h4>
                    </div>
                    <p className="text-gray-600">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button asChild className="gradient-primary text-white hover:opacity-90 transition-opacity">
                <Link to="/auth">
                  Start Earning Now
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Business Flow */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-3xl p-8">
            <h3 className="text-2xl font-bold mb-8 text-black text-center">For Businesses</h3>
            <div className="space-y-6">
              {businessSteps.map((step, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 gradient-secondary rounded-xl flex items-center justify-center text-white font-bold">
                      {step.step}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <step.icon className="w-5 h-5 text-blue-600" />
                      <h4 className="text-lg font-semibold text-black">{step.title}</h4>
                    </div>
                    <p className="text-gray-600">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button asChild variant="outline" className="border-blue-200 hover:bg-blue-50 transition-colors">
                <Link to="/business-signup">
                  Start Your Campaign
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
