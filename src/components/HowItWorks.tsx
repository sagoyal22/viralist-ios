import { Button } from '@/components/ui/button';
import { ArrowRight, QrCode, Camera, Gift, Sparkles, Facebook, User, ClipboardList, Link2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import instagramIcon from '@/assets/instagram-icon.png';
import tiktokIcon from '@/assets/tiktok-icon.png';
import snapchatIcon from '@/assets/snapchat-icon.png';
import youtubeIcon from '@/assets/youtube-icon.png';

const HowItWorks = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const scrollEl = mobileScrollRef.current;
    if (!scrollEl) return;

    const cards = scrollEl.querySelectorAll('[data-step-index]');
    if (!cards.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 1) {
          const idx = Number(visible[1].getAttribute('data-step-index'));
          setActiveStep(idx);
        } else if (visible.length === 1) {
          const idx = Number(visible[0].getAttribute('data-step-index'));
          setActiveStep(idx);
        }
      },
      { root: scrollEl, threshold: 0.5 }
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  const steps = [
    {
      step: "01",
      icon: QrCode,
      title: "Scan QR Code",
      description: "Scan the QR code outside of a Viralist-partnered business.",
      color: "from-purple-500 to-purple-700",
      delay: 0
    },
    {
      step: "02",
      icon: Camera,
      title: "Post a Task",
      description: "Post yourself completing the task created by that business.",
      color: "from-pink-500 to-pink-700",
      delay: 150
    },
    {
      step: "03",
      icon: Gift,
      title: "Get Rewarded",
      description: "Earn free products, discounts, or special perks instantly!",
      color: "from-orange-500 to-orange-700",
      delay: 300
    }
  ];

  const mobileSteps = [
    {
      step: "01",
      icon: User,
      title: "Sign Up On Viralist",
      description: "Create your free Viralist account and explore local businesses, rewards, and creator opportunities around you.",
      color: "from-purple-500 to-purple-700",
      delay: 0
    },
    {
      step: "02",
      icon: ClipboardList,
      title: "Pick A Task & Reward",
      description: "Browse tasks from your favorite local spots and choose rewards you actually want — free food, products, discounts, experiences, and more.",
      color: "from-pink-500 to-pink-700",
      delay: 100
    },
    {
      step: "03",
      icon: Camera,
      title: "Post Your Content",
      description: "Complete the task by posting a story, reel, TikTok, or photo naturally on your social media.",
      color: "from-orange-500 to-orange-700",
      delay: 200
    },
    {
      step: "04",
      icon: Link2,
      title: "Share Your Post With Us",
      description: "Submit the link to your post directly through Viralist so businesses can review and approve your content.",
      color: "from-amber-500 to-amber-700",
      delay: 300
    },
    {
      step: "05",
      icon: Gift,
      title: "Get Rewarded",
      description: "Once approved, redeem your reward instantly and keep discovering new businesses and experiences.",
      color: "from-rose-500 to-rose-700",
      delay: 400
    }
  ];

  return (
    <section ref={sectionRef} id="how-it-works" className="py-10 pb-14 md:py-24 bg-gradient-to-b from-white via-gray-50/30 to-white relative overflow-hidden">
      {/* Background decorations - reduced on mobile */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-40 md:w-80 h-40 md:h-80 bg-purple-100/20 md:bg-purple-100/40 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-32 md:w-60 h-32 md:h-60 bg-pink-100/20 md:bg-pink-100/40 rounded-full blur-3xl" />
      </div>

      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 relative text-center">
        <div className="text-center mb-5 md:mb-16">
          <h2 className={`font-bricolage font-semibold text-[#2a2a2a] leading-tight mb-2 md:mb-6 tracking-tight text-xl md:text-4xl lg:text-5xl transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            How It <span className="relative inline-block">
              <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent">Works</span>
              <Sparkles className="absolute -top-2 -right-6 w-5 h-5 text-yellow-400 animate-pulse hidden md:block" />
            </span>
          </h2>
          <p className={`text-sm md:text-lg text-gray-600 max-w-2xl mx-auto transition-all duration-700 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            Turn your social media into rewards in 3 simple steps!
          </p>
        </div>

        {/* Steps Container */}
        <div className="relative">
          {/* Curved connecting path - desktop only */}
          <div className="hidden lg:block absolute top-1/2 left-0 w-full h-2 -translate-y-1/2 z-0">
            <svg className="w-full h-24 -translate-y-1/2" viewBox="0 0 800 100" fill="none" preserveAspectRatio="none">
              <path 
                d="M50 50 Q400 10 750 50" 
                stroke="url(#gradient-path)" 
                strokeWidth="3" 
                strokeDasharray="12,6"
                className="animate-pulse"
                fill="none"
              />
              <defs>
                <linearGradient id="gradient-path" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="50%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Mobile: TikTok-style swipeable cards */}
          <div className="md:hidden">
            <div
              ref={mobileScrollRef}
              className="flex overflow-x-auto snap-x snap-mandatory snap-center pb-5 scrollbar-hide"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
            >
              {mobileSteps.map((step, index) => (
                <div
                  key={index}
                  className={`snap-center flex-shrink-1 w-[85%] px-2 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-1' : 'opacity-0 translate-y-10'}`}
                  style={{ transitionDelay: `${step.delay + 200}ms` }}
                >
                  <div
                    className={`bg-gradient-to-br from-purple-600 via-pink-500 to-orange-500 rounded-3xl p-5 pt-6 pb-6 shadow-xl shadow-pink-500/20 relative overflow-hidden h-full transition-all duration-300 ${activeStep === index ? 'scale-[1.02] ring-2 ring-white/40' : 'scale-100 opacity-90'}`}
                  >
                    {/* Decorative step number */}
                    <div className="absolute -top-1 -right-1 w-14 h-14 bg-white/10 backdrop-blur-sm rounded-bl-3xl rounded-tr-3xl flex items-center justify-center">
                      <span className="text-white/60 font-bold text-lg">{step.step}</span>
                    </div>

                    {/* Decorative circles */}
                    <div className="absolute top-1/2 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-white/5 rounded-full" />

                    <div className="relative z-10 flex flex-col h-full">
                      {/* Icon */}
                      <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-5">
                        <step.icon className="w-7 h-7 text-white" strokeWidth={1.8} />
                      </div>

                      {/* Title */}
                      <h3 className="text-lg font-bold text-white mb-3 leading-tight">
                        {step.title}
                      </h3>

                      {/* Description */}
                      <p className="text-[15px] text-white/85 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Active step indicator */}
            <div className="flex justify-center items-center gap-2.5 mt-2">
              {mobileSteps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setActiveStep(i);
                    mobileScrollRef.current?.scrollTo({
                      left: mobileScrollRef.current.scrollWidth * (i / mobileSteps.length),
                      behavior: 'smooth',
                    });
                  }}
                  className={`rounded-full transition-all duration-300 ${
                    activeStep === i
                      ? 'w-8 h-2.5 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500'
                      : 'w-2.5 h-2.5 bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>

            {/* Swipe hint */}
            <p className="text-center text-xs text-gray-400 mt-2.5 font-medium">
              Swipe to explore
            </p>
          </div>

          {/* Desktop: grid */}
          <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 relative z-10">
            {steps.map((step, index) => (
              <div 
                key={index} 
                className={`relative group cursor-pointer transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
                style={{ transitionDelay: `${step.delay + 200}ms` }}
              >
                <div className="bg-gradient-to-br from-purple-600 via-pink-500 to-orange-500 rounded-3xl p-6 sm:p-8 shadow-lg shadow-pink-500/25 transition-all duration-500 relative overflow-hidden group-hover:-translate-y-3 group-hover:scale-[1.02] group-hover:shadow-2xl group-hover:shadow-pink-500/30">
                  <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-all duration-500" />
                  
                  <div className="absolute top-4 right-4 w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-white font-bold text-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    {step.step}
                  </div>

                  <div className="relative mb-4 sm:mb-6">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center relative overflow-hidden group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                      {index === 0 && (
                        <div className="absolute inset-0 bg-white/10 rounded-2xl animate-ping opacity-20" />
                      )}
                      {index === 2 && (
                        <>
                          <Sparkles className="absolute top-1 right-1 w-3 h-3 sm:w-4 sm:h-4 text-yellow-300 animate-pulse" />
                          <Sparkles className="absolute bottom-2 left-2 w-2 h-2 sm:w-3 sm:h-3 text-yellow-400 animate-pulse delay-300" />
                        </>
                      )}
                      <step.icon className="w-8 h-8 sm:w-10 sm:h-10 text-white relative z-10" />
                    </div>
                  </div>

                  <div className="text-center relative z-10">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4 text-white transition-colors duration-300">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced orbital social media design - hidden on mobile */}
        <div className={`hidden md:flex relative justify-center mt-12 sm:mt-20 px-4 transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
          <div className="relative w-full max-w-[500px]">
            <div className="relative w-full aspect-[5/4] max-w-[500px] mx-auto">
              <div className="absolute inset-0 border-2 border-gray-200/60 rounded-full animate-rotate-slow" style={{ animationDuration: '40s' }} />
              <div className="absolute inset-2 border border-dashed border-purple-200/40 rounded-full animate-rotate-slow" style={{ animationDuration: '60s', animationDirection: 'reverse' }} />
              
              <div className="absolute -top-3 sm:-top-6 left-1/2 transform -translate-x-1/2 w-10 h-10 sm:w-14 sm:h-14 glass rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 transition-transform duration-300 hover-glow">
                <img src={tiktokIcon} alt="TikTok" className="w-5 h-5 sm:w-7 sm:h-7 max-w-full h-auto object-contain" />
              </div>
              
              <div className="absolute top-1/2 -right-3 sm:-right-6 transform -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 glass rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 transition-transform duration-300 hover-glow">
                <Facebook className="w-5 h-5 sm:w-7 sm:h-7 text-blue-600" />
              </div>
              
              <div className="absolute -bottom-3 sm:-bottom-6 left-1/2 transform -translate-x-1/2 w-10 h-10 sm:w-14 sm:h-14 glass rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 transition-transform duration-300 hover-glow">
                <img src={youtubeIcon} alt="YouTube" className="w-5 h-5 sm:w-7 sm:h-7 max-w-full h-auto object-contain" />
              </div>
              
              <div className="absolute top-1/2 -left-3 sm:-left-6 transform -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 glass rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 transition-transform duration-300 hover-glow">
                <img src={instagramIcon} alt="Instagram" className="w-5 h-5 sm:w-7 sm:h-7 max-w-full h-auto object-contain" />
              </div>
              
              <div className="hidden sm:block">
                <div className="absolute top-12 right-12 w-10 h-10 glass rounded-xl shadow-lg flex items-center justify-center hover:scale-110 transition-transform duration-300">
                  <img src={snapchatIcon} alt="Snapchat" className="w-6 h-6 max-w-full h-auto object-contain" />
                </div>
                <div className="absolute top-12 left-12 w-10 h-10 glass rounded-xl shadow-lg flex items-center justify-center hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </div>
                <div className="absolute bottom-12 right-12 w-10 h-10 glass rounded-xl shadow-lg flex items-center justify-center hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6 text-blue-700" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </div>
                <div className="absolute bottom-12 left-12 w-10 h-10 glass rounded-xl shadow-lg flex items-center justify-center hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.374 0 0 5.372 0 12s5.374 12 12 12c6.626 0 12-5.372 12-12S18.626 0 12 0zm0 19c-.721 0-1.418-.109-2.073-.312.286-.465.713-1.227.87-1.835l.437-1.664c.229.436.895.803 1.604.803 2.111 0 3.633-1.941 3.633-4.354 0-2.312-1.888-4.042-4.316-4.042-3.021 0-4.625 2.003-4.625 4.137 0 .926.284 2.096 1.146 2.464.111.047.171.014.198-.11l.129-.533c.014-.063.009-.11-.034-.148-.463-.557-.608-1.27-.608-1.81 0-1.495 1.108-2.995 3.157-2.995 1.799 0 3.064 1.257 3.064 3.084 0 1.992-.87 3.378-1.997 3.378-.617 0-1.077-.512-.93-1.142.177-.749.518-1.556.518-2.095 0-.484-.258-.887-.793-.887-.63 0-1.131.653-1.131 1.529 0 .557.188.934.188.934s-.624 2.65-.734 3.132c-.131.571-.111 1.329-.064 1.844A11.943 11.943 0 0 1 .5 12C.5 5.648 5.648.5 12 .5S23.5 5.648 23.5 12 18.352 23.5 12 23.5z"/>
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 aspect-[4/3]">
              <div className="absolute inset-0 border-2 border-purple-100/50 rounded-full" />
            </div>
            
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 sm:w-48 sm:h-48">
              <div className="absolute inset-0 border border-pink-100/60 rounded-full animate-pulse" />
            </div>
            
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-3xl shadow-2xl flex items-center justify-center border-2 border-white animate-float glow-purple">
              <QrCode className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
