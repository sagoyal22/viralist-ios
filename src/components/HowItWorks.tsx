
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
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white relative overflow-hidden min-h-screen">
      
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
        <div className="text-center mt-12 mb-16">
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

        {/* Enhanced orbital social media design - moved below CTA */}
        <div className="relative flex justify-center">
          <div className="relative">
            {/* Outer orbit ring */}
            <div className="relative w-96 h-96">
              <div className="absolute inset-0 border-2 border-gray-300/40 rounded-full"></div>
              
              {/* TikTok - Top */}
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 w-12 h-12 bg-white rounded-2xl shadow-xl border border-gray-100 flex items-center justify-center">
                <img src={tiktokIcon} alt="TikTok" className="w-7 h-7" />
              </div>
              
              {/* Facebook - Right */}
              <div className="absolute top-1/2 -right-6 transform -translate-y-1/2 w-12 h-12 bg-white rounded-2xl shadow-xl border border-gray-100 flex items-center justify-center">
                <Facebook className="w-7 h-7 text-blue-600" />
              </div>
              
              {/* YouTube - Bottom */}
              <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-12 h-12 bg-white rounded-2xl shadow-xl border border-gray-100 flex items-center justify-center">
                <img src={youtubeIcon} alt="YouTube" className="w-7 h-7" />
              </div>
              
              {/* Instagram - Left */}
              <div className="absolute top-1/2 -left-6 transform -translate-y-1/2 w-12 h-12 bg-white rounded-2xl shadow-xl border border-gray-100 flex items-center justify-center">
                <img src={instagramIcon} alt="Instagram" className="w-7 h-7" />
              </div>
              
              {/* Snapchat - Top Right */}
              <div className="absolute top-12 right-12 w-10 h-10 bg-white rounded-xl shadow-lg border border-gray-100 flex items-center justify-center">
                <img src={snapchatIcon} alt="Snapchat" className="w-6 h-6" />
              </div>
              
              {/* Twitter/X - Top Left */}
              <div className="absolute top-12 left-12 w-10 h-10 bg-white rounded-xl shadow-lg border border-gray-100 flex items-center justify-center">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </div>
              
              {/* LinkedIn - Bottom Right */}
              <div className="absolute bottom-12 right-12 w-10 h-10 bg-white rounded-xl shadow-lg border border-gray-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-700" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </div>
              
              {/* Pinterest - Bottom Left */}
              <div className="absolute bottom-12 left-12 w-10 h-10 bg-white rounded-xl shadow-lg border border-gray-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.374 0 0 5.372 0 12s5.374 12 12 12c6.626 0 12-5.372 12-12S18.626 0 12 0zm0 19c-.721 0-1.418-.109-2.073-.312.286-.465.713-1.227.87-1.835l.437-1.664c.229.436.895.803 1.604.803 2.111 0 3.633-1.941 3.633-4.354 0-2.312-1.888-4.042-4.316-4.042-3.021 0-4.625 2.003-4.625 4.137 0 .926.284 2.096 1.146 2.464.111.047.171.014.198-.11l.129-.533c.014-.063.009-.11-.034-.148-.463-.557-.608-1.27-.608-1.81 0-1.495 1.108-2.995 3.157-2.995 1.799 0 3.064 1.257 3.064 3.084 0 1.992-.87 3.378-1.997 3.378-.617 0-1.077-.512-.93-1.142.177-.749.518-1.556.518-2.095 0-.484-.258-.887-.793-.887-.63 0-1.131.653-1.131 1.529 0 .557.188.934.188.934s-.624 2.65-.734 3.132c-.131.571-.111 1.329-.064 1.844A11.943 11.943 0 0 1 .5 12C.5 5.648 5.648.5 12 .5S23.5 5.648 23.5 12 18.352 23.5 12 23.5z"/>
                </svg>
              </div>
            </div>
            
            {/* Middle orbit ring */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72">
              <div className="absolute inset-0 border-2 border-gray-200/50 rounded-full"></div>
            </div>
            
            {/* Inner orbit ring */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48">
              <div className="absolute inset-0 border border-gray-100/60 rounded-full"></div>
            </div>
            
            {/* Central element with enhanced styling */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-gradient-to-r from-purple-500 to-orange-500 rounded-3xl shadow-2xl flex items-center justify-center border-2 border-white">
              <QrCode className="w-12 h-12 text-white" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
