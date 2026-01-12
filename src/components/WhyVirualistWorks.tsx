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
    <div id="why-viralist-works" ref={sectionRef} className="relative" style={{ height: "100vh" }}>
      <section className="w-full h-screen sticky top-0 overflow-hidden bg-gradient-to-b from-white via-gray-50/50 to-white">
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -left-20 w-40 h-40 bg-purple-200/30 rounded-full blur-3xl animate-blob" />
          <div className="absolute bottom-1/4 -right-20 w-60 h-60 bg-pink-200/30 rounded-full blur-3xl animate-blob delay-300" />
        </div>
        
        <div className="max-w-6xl mx-auto h-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-4 relative z-30">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bricolage font-semibold leading-tight">
              Why Viralist Works for{" "}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent animate-gradient bg-[length:200%_200%]">
                  Everyone
                </span>
                <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-full opacity-50" />
              </span>
            </h2>
          </div>

          <div className="relative w-full h-[500px] flex items-center justify-center px-4">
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
                    className={`relative bg-gradient-to-br ${card.gradient} rounded-3xl shadow-2xl p-6 md:p-8 lg:p-12 w-full max-w-3xl h-full mx-auto flex flex-col justify-center overflow-hidden`}
                  >
                    {/* Decorative circles */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
                    
                    {/* Sparkle decorations */}
                    <div className="absolute top-8 right-8 animate-pulse">
                      <Sparkles className="w-6 h-6 text-white/40" />
                    </div>
                    <div className="absolute bottom-8 left-8 animate-pulse delay-300">
                      <Sparkles className="w-4 h-4 text-white/40" />
                    </div>
                    
                    <div className="relative z-10 w-full">
                      <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3">
                        {card.title}
                      </h3>
                      <p className="text-lg md:text-xl text-white/80 mb-8">
                        {card.subtitle}
                      </p>
                      
                      <div className="space-y-4">
                        {card.features.map((feature, featureIndex) => (
                          <div 
                            key={featureIndex}
                            className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-2xl p-4 transition-all duration-300 hover:bg-white/20 hover:scale-[1.02]"
                          >
                            <div className={`w-12 h-12 ${card.iconBg} rounded-xl flex items-center justify-center`}>
                              <feature.icon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-lg md:text-xl text-white font-medium">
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
  );
};

export default WhyVirualistWorks;
