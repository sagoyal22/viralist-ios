
import { Card, CardContent } from '@/components/ui/card';
import { 
  Smartphone, 
  Gift, 
  BarChart3, 
  Shield, 
  Clock, 
  MapPin,
  Instagram,
  Youtube,
  Twitter
} from 'lucide-react';

const Features = () => {
  const influencerFeatures = [
    {
      icon: Smartphone,
      title: "QR Code Access",
      description: "Simply scan QR codes at participating businesses to unlock earning opportunities"
    },
    {
      icon: Gift,
      title: "Instant Rewards",
      description: "Get free drinks, discounts, and exclusive perks for completing simple tasks"
    },
    {
      icon: Instagram,
      title: "Multi-Platform",
      description: "Work across Instagram, TikTok, and more social platforms you already use"
    }
  ];

  const businessFeatures = [
    {
      icon: BarChart3,
      title: "Real-Time Analytics",
      description: "Track engagement, reach, and ROI with comprehensive monthly reports"
    },
    {
      icon: MapPin,
      title: "Local Targeting",
      description: "Connect with customers in your area through location-based marketing"
    },
    {
      icon: Shield,
      title: "Quality Control",
      description: "Advanced verification and monitoring ensure authentic engagement"
    }
  ];

  const platformFeatures = [
    {
      icon: Clock,
      title: "24/7 Monitoring",
      description: "Automated post tracking ensures content stays live and compliant"
    },
    {
      icon: Youtube,
      title: "Anti-Fraud Protection",
      description: "Sophisticated systems prevent fake accounts and fraudulent activity"
    },
    {
      icon: Twitter,
      title: "Seamless Integration",
      description: "Easy setup with existing social media accounts and business systems"
    }
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Everything You Need to 
            <span className="text-gradient"> Succeed</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Powerful features designed for influencers, businesses, and platform administrators
          </p>
        </div>

        <div className="space-y-16">
          {/* Influencer Features */}
          <div>
            <h3 className="text-2xl font-bold text-center mb-8 text-black">For Influencers</h3>
            <div className="grid md:grid-cols-3 gap-8">
              {influencerFeatures.map((feature, index) => (
                <Card key={index} className="hover:shadow-lg transition-all transform hover:-translate-y-1">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="text-xl font-semibold mb-3 text-black">{feature.title}</h4>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Business Features */}
          <div>
            <h3 className="text-2xl font-bold text-center mb-8 text-black">For Businesses</h3>
            <div className="grid md:grid-cols-3 gap-8">
              {businessFeatures.map((feature, index) => (
                <Card key={index} className="hover:shadow-lg transition-all transform hover:-translate-y-1">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 gradient-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="text-xl font-semibold mb-3 text-black">{feature.title}</h4>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Platform Features */}
          <div>
            <h3 className="text-2xl font-bold text-center mb-8 text-black">Platform Features</h3>
            <div className="grid md:grid-cols-3 gap-8">
              {platformFeatures.map((feature, index) => (
                <Card key={index} className="hover:shadow-lg transition-all transform hover:-translate-y-1">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="text-xl font-semibold mb-3 text-black">{feature.title}</h4>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
