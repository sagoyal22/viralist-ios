import { useEffect, useRef, useState } from "react";
import { Building2, Users, Gift, Sparkles, TrendingUp, Heart } from "lucide-react";

const WhyVirualistWorks = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isInView, setIsInView] = useState(false);

  const cards = [
    {
      title: "For Businesses",
      subtitle: "Transform everyday people into brand ambassadors",
      features: [
        { icon: Users, text: "Authentic buzz and hype" },
        { icon: TrendingUp, text: "Fully automated workflow" },
        { icon: Sparkles, text: "Zero manual work required" },
      ],
      gradient: "from-purple-600 via-pink-500 to-orange-400",
      iconBg: "bg-white/20",
    },
    {
      title: "For Social Media Users",
      subtitle: "Turn your influence into real rewards",
      features: [
        { icon: Gift, text: "Free stuff from favorite places" },
        { icon: Heart, text: "Exclusive discounts and perks" },
        { icon: Building2, text: "Support local businesses" },
      ],
      gradient: "from-orange-400 via-pink-500 to-purple-600",
      iconBg: "bg-white/20",
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      const inView = rect.top < viewportHeight && rect.bottom > 0;
      setIsInView(inView);

      const totalScrollDistance = viewportHeight * 2;
      let progress = 0;
      if (rect.top <= 0) {
        progress = Math.min(
          1,
          Math.max(0, Math.abs(rect.top) / totalScrollDistance)
        );
      }

      setScrollProgress(progress);

      if (progress >= 0.1) {
        setActiveCardIndex(1);
      } else {
        setActiveCardIndex(0);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getCardTransform = (index: number) => {
    const isActive = index === activeCardIndex;
    const isPast = index < activeCardIndex;

    let scale = 0.9;
    let translateY = 80;
    let opacity = 0.4;
    let blur = 4;

    if (isPast) {
      scale = 0.85;
      translateY = 100;
      opacity = 0.2;
      blur = 8;
    } else if (isActive) {
      scale = 1;
      translateY = 0;
      opacity = 1;
      blur = 0;
    } else if (index === activeCardIndex + 1) {
      scale = 0.95;
      translateY = 40;
      opacity = 0.8;
      blur = 2;
    }

    return { scale, translateY, opacity, blur };
  };

  return (
    <>
      {/* Desktop: sticky scroll cards */}
      <div id="why-viralist-works" ref={sectionRef} className="relative hidden md:block" style={{ height: "100vh" }}>
        <section className="w-full h-screen sticky top-0 overflow-hidden bg-gradient-to-b from-white via-gray-50/50 to-white">
          {/* Decorative background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 -left-20 w-40 h-40 bg-purple-200/30 rounded-full blur-3xl animate-blob" />
            <div className="absolute bottom-1/4 -right-20 w-60 h-60 bg-pink-200/30 rounded-full blur-3xl animate-blob delay-300" />
          </div>
          
          <div className="max-w-6xl mx-auto h-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center mb-2 sm:mb-4 relative z-30">
              <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bricolage font-semibold leading-tight px-2">
                Why Viralist Works for{" "}
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent animate-gradient bg-[length:200%_200%]">
                    Everyone
                  </span>
                  <span className="absolute -bottom-1 sm:-bottom-2 left-0 w-full h-0.5 sm:h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-full opacity-50" />
                </span>
              </h2>
            </div>

            <div className="relative w-full h-[400px] sm:h-[500px] flex items-center justify-center px-2 sm:px-4">
              {cards.map((card, index) => {
                const { scale, translateY, opacity, blur } = getCardTransform(index);

                const isVisible =
                  index === activeCardIndex || index === activeCardIndex + 1;

                if (!isVisible) return null;

                return (
                  <div
                    key={index}
                    className="absolute top-0 left-0 w-full h-full transition-all duration-700 ease-out"
                    style={{
                      transform: `translateY(${translateY}px) scale(${scale})`,
                      opacity,
                      filter: `blur(${blur}px)`,
                      zIndex: 30 - index,
                      pointerEvents: index === activeCardIndex ? "auto" : "none",
                    }}
                  >
                    <div
                      className={`relative bg-gradient-to-br ${card.gradient} rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-6 md:p-8 lg:p-12 w-full max-w-3xl h-full mx-auto flex flex-col justify-center overflow-hidden`}
                    >
                      {/* Decorative circles */}
                      <div className="absolute top-0 right-0 w-32 sm:w-64 h-32 sm:h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                      <div className="absolute bottom-0 left-0 w-24 sm:w-48 h-24 sm:h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
                      
                      {/* Sparkle decorations */}
                      <div className="hidden sm:block absolute top-8 right-8 animate-pulse">
                        <Sparkles className="w-6 h-6 text-white/40" />
                      </div>
                      <div className="hidden sm:block absolute bottom-8 left-8 animate-pulse delay-300">
                        <Sparkles className="w-4 h-4 text-white/40" />
                      </div>
                      
                      <div className="relative z-10 w-full">
                        <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3">
                          {card.title}
                        </h3>
                        <p className="text-sm sm:text-lg md:text-xl text-white/80 mb-4 sm:mb-8">
                          {card.subtitle}
                        </p>
                        
                        <div className="space-y-2 sm:space-y-4">
                          {card.features.map((feature, featureIndex) => (
                            <div 
                              key={featureIndex}
                              className="flex items-center gap-3 sm:gap-4 bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 transition-all duration-300 active:bg-white/20 sm:hover:bg-white/20 sm:hover:scale-[1.02]"
                            >
                              <div className={`w-10 h-10 sm:w-12 sm:h-12 ${card.iconBg} rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0`}>
                                <feature.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                              </div>
                              <span className="text-sm sm:text-lg md:text-xl text-white font-medium">
                                {feature.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Mobile: horizontal swipe cards */}
      <section id="why-viralist-works-mobile" className="md:hidden py-10 bg-white">
        <div className="px-4">
          <h2 className={`text-xl font-bricolage font-semibold leading-tight text-center mb-5 transition-all duration-700 ${isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            Why Viralist Works for{" "}
            <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent">
              Everyone
            </span>
          </h2>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}>
            {cards.map((card, index) => (
              <div
                key={index}
                className={`snap-center flex-shrink-0 w-[85vw] max-w-[340px] transition-all duration-700 ${isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
                style={{ transitionDelay: `${index * 150 + 200}ms` }}
              >
                <div className="relative rounded-2xl p-4 overflow-hidden border border-gray-100 bg-white shadow-md">
                  {/* Gradient accent strip */}
                  <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${card.gradient}`} />
                  
                  <h3 className="text-lg font-bold text-foreground mt-1 mb-1">
                    {card.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    {card.subtitle}
                  </p>
                  
                  <div className="space-y-2">
                    {card.features.map((feature, featureIndex) => (
                      <div 
                        key={featureIndex}
                        className={`flex items-center gap-2.5 bg-gray-50 rounded-xl p-2.5 transition-all duration-500 ${isInView ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}
                        style={{ transitionDelay: `${index * 150 + featureIndex * 100 + 400}ms` }}
                      >
                        <div className={`w-8 h-8 bg-gradient-to-br ${card.gradient} rounded-lg flex items-center justify-center flex-shrink-0`}>
                          <feature.icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm text-foreground font-medium">
                          {feature.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Scroll indicator dots */}
          <div className={`flex justify-center gap-2 mt-2 transition-all duration-500 ${isInView ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDelay: '600ms' }}>
            {cards.map((_, i) => (
              <div key={i} className="w-2 h-2 rounded-full bg-gray-300" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default WhyVirualistWorks;
