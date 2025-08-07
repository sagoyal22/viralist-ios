
import { Button } from '@/components/ui/button';
import { ArrowRight, QrCode, Camera, Gift, Sparkles, Instagram, Youtube, Facebook } from 'lucide-react';
import { Link } from 'react-router-dom';
import instagramIcon from '@/assets/instagram-icon.png';
import tiktokIcon from '@/assets/tiktok-icon.png';
import snapchatIcon from '@/assets/snapchat-icon.png';
import youtubeIcon from '@/assets/youtube-icon.png';

const HowItWorks = () => {
  const steps = [
    {
      step: "01",
      icon: QrCode,
      title: "Scan QR Code",
      description: "Discover local businesses by scanning their Viralist QR code.",
      delay: "0ms"
    },
    {
      step: "02",
      icon: Camera,
      title: "Post a Task",
      description: "Share authentic content on your social media to promote them.",
      delay: "200ms"
    },
    {
      step: "03",
      icon: Gift,
      title: "Get Rewarded",
      description: "Earn free products, discounts, or special perks instantly!",
      delay: "400ms"
    }
  ];

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white relative overflow-hidden">
      {/* Orbital social media design */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          {/* Outer orbit ring */}
          <div className="relative w-80 h-80">
            <div className="absolute inset-0 border border-gray-200/30 rounded-full"></div>
            
            {/* TikTok - Top */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
              <img src={tiktokIcon} alt="" className="w-6 h-6" />
            </div>
            
            {/* Facebook - Right */}
            <div className="absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
              <Facebook className="w-6 h-6 text-blue-600" />
            </div>
            
            {/* YouTube - Bottom */}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
              <img src={youtubeIcon} alt="" className="w-6 h-6" />
            </div>
            
            {/* Instagram - Left */}
            <div className="absolute top-1/2 left-0 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
              <img src={instagramIcon} alt="" className="w-6 h-6" />
            </div>
          </div>
          
          {/* Inner orbit ring */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-56 h-56">
            <div className="absolute inset-0 border border-gray-200/20 rounded-full"></div>
            
            {/* Snapchat - Top Right */}
            <div className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center">
              <img src={snapchatIcon} alt="" className="w-5 h-5" />
            </div>
          </div>
          
          {/* Central element */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-gradient-to-r from-purple-500 to-orange-500 rounded-2xl shadow-lg flex items-center justify-center">
            <QrCode className="w-10 h-10 text-white" />
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-12">
          <h2 className="text-5xl md:text-6xl font-bricolage font-semibold text-[#2a2a2a] leading-tight mb-6">
            How It <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Works</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Turn your social media into rewards in 3 simple steps!
          </p>
        </div>

        {/* Steps Container */}
        <div className="relative">
          {/* Curved connecting path */}
          <div className="hidden lg:block absolute top-1/2 left-0 w-full h-2 -translate-y-1/2">
            <svg className="w-full h-full" viewBox="0 0 800 100" fill="none">
              <path 
                d="M50 50 Q400 20 750 50" 
                stroke="url(#gradient)" 
                strokeWidth="3" 
                strokeDasharray="8,4"
                className="animate-pulse"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="50%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Steps Grid */}
          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {steps.map((step, index) => (
              <div 
                key={index} 
                className={`relative group cursor-pointer transition-all duration-500 hover:-translate-y-2 hover:scale-105 ${
                  index === 1 ? 'md:mt-16' : index === 2 ? 'md:-mt-8' : ''
                }`}
                style={{ animationDelay: step.delay }}
              >
                {/* Card */}
                <div className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-purple-100/50 relative overflow-hidden group-hover:border-purple-200">
                  {/* Background glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  {/* Step number badge - moved inside */}
                  <div className="absolute top-4 right-4 w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                    {step.step}
                  </div>

                  {/* Icon container */}
                  <div className="relative mb-6">
                    <div className="w-20 h-20 mx-auto bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center relative overflow-hidden group-hover:scale-110 transition-transform duration-300">
                      {/* Pulsing animation for QR code */}
                      {index === 0 && (
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl animate-ping opacity-20"></div>
                      )}
                      
                      {/* Sparkle effect for Gift */}
                      {index === 2 && (
                        <>
                          <Sparkles className="absolute top-1 right-1 w-3 h-3 text-yellow-300 animate-pulse" />
                          <Sparkles className="absolute bottom-2 left-2 w-2 h-2 text-yellow-400 animate-pulse" style={{ animationDelay: '0.5s' }} />
                        </>
                      )}
                      
                      <step.icon className="w-10 h-10 text-white relative z-10" />
                    </div>
                    
                  </div>

                  {/* Content */}
                  <div className="text-center relative z-10">
                    <h3 className="text-2xl font-bold mb-4 text-gray-900 group-hover:text-purple-700 transition-colors duration-300">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Hover indicator */}
                  <div className="absolute bottom-0 left-1/2 w-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full group-hover:left-0 transition-all duration-500 rounded-t-full"></div>
                </div>

                {/* Arrow connector for mobile */}
                {index < steps.length - 1 && (
                  <div className="md:hidden flex justify-center mt-6 mb-2">
                    <ArrowRight className="w-6 h-6 text-purple-400 animate-bounce" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mt-12">
          <Button 
            asChild 
            className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-12 py-6 text-lg rounded-full transition-all duration-300 shadow-lg hover:shadow-xl group"
          >
            <Link to="/auth">
              Start Now
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </Button>
          
          <p className="text-sm text-gray-500 mt-4">
            Join thousands earning rewards daily!
          </p>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
