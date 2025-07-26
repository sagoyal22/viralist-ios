import { useEffect, useRef, useState } from 'react';

const WhyVirualistWorks = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const totalHeight = containerRef.current.offsetHeight;
      const viewportHeight = window.innerHeight;
      
      // Calculate scroll progress within the section
      const progress = Math.max(
        0,
        Math.min(
          1,
          (window.scrollY - containerRef.current.offsetTop) /
            (containerRef.current.offsetHeight * 1.5) // artificially "stretch" the scroll
        )
      );
      setScrollProgress(progress);
      
      // Determine active card based on scroll progress
      if (progress < 0.5) {
        setActiveCardIndex(0);
      } else if (progress < 0.8) {
        setActiveCardIndex(1);
      } else {
        setActiveCardIndex(2);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const cards = [
    {
      title: "People Trust People",
      subtitle: "Turn everyday customers into your brand's storytellers. Real posts, real influence.",
      gradient: "from-pink-500 via-purple-600 to-orange-400"
    },
    {
      title: "Get Perks for Sharing",
      subtitle: "Enjoy free products, discounts & perks just by posting what you already love.",
      gradient: "from-orange-400 via-pink-500 to-purple-500"
    },
    {
      title: "Boost Local Businesses",
      subtitle: "Your posts drive real customers & help local shops grow.",
      gradient: "from-purple-500 via-pink-400 to-pink-300"
    }
  ];

  const getCardTransform = (index: number) => {
    const isActive = index === activeCardIndex;
    const isPast = index < activeCardIndex;
    
    let scale = 0.85;  // slightly smaller default
    let translateY = 120; // deeper stacked look
    let opacity = 0.25;
    
    if (isPast) {
      scale = 0.8;
      translateY = 150;
      opacity = 0.1;
    } else if (isActive) {
      scale = 1;
      const activeTranslateY = 15 - scrollProgress * 10;
      translateY = activeTranslateY; // sits perfectly in place when active with easing
      opacity = 1;
    } else if (index === activeCardIndex + 1) {
      scale = 0.92;
      translateY = 70;
      opacity = 0.7;
    }
    
    return { scale, translateY, opacity };
  };

  return (
    <div style={{ height: '120vh' }}>
      <section 
        ref={containerRef}
        className="relative bg-gradient-to-b from-background to-muted/20"
      >
        {/* Sticky container */}
        <div className="sticky top-0 h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="max-w-6xl mx-auto w-full">
            {/* Section label and title */}
            <div className="text-center mb-6 relative z-30">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-300/30 mb-6">
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bricolage font-semibold text-foreground leading-tight">
                Why Viralist Works for{' '}
                <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                  Everyone
                </span>
              </h2>
            </div>

            {/* Stacked cards */}
            <div className="relative max-w-5xl mx-auto h-[550px]">
              {cards.map((card, index) => {
                const { scale, translateY, opacity } = getCardTransform(index);
                
                return (
                  <div
                    key={index}
                    className="absolute inset-0 transition-all duration-700 ease-out hover:scale-105 hover:shadow-2xl group"
                    style={{
                      transform: `translateY(${translateY}px) scale(${scale})`,
                      opacity,
                      zIndex: 30 - index
                    }}
                  >
                    <div className={`relative bg-gradient-to-br ${card.gradient} rounded-2xl shadow-xl p-12 md:p-16 lg:p-20 min-h-[500px] flex flex-col justify-center backdrop-blur-sm border border-white/10 transition-all duration-500`}>
                      {/* Enhanced background texture */}
                      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_30%,_white_2px,_transparent_2px)] bg-[length:25px_25px] rounded-2xl"></div>
                      <div className="absolute inset-0 opacity-5 bg-[linear-gradient(45deg,_transparent_30%,_white_32%,_white_34%,_transparent_36%)] rounded-2xl"></div>
                      
                      <div className="relative z-10">
                        <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight group-hover:scale-105 transition-transform duration-300">
                          {card.title}
                        </h3>
                        <p className="text-lg md:text-xl text-white/90 leading-relaxed max-w-2xl">
                          {card.subtitle}
                        </p>
                      </div>

                      {/* Enhanced decorative elements */}
                      <div className="absolute top-6 right-6 w-24 h-24 bg-white/15 rounded-full blur-xl animate-pulse"></div>
                      <div className="absolute bottom-8 left-8 w-20 h-20 bg-white/10 rounded-full blur-lg"></div>
                      <div className="absolute top-1/2 right-1/4 w-12 h-12 bg-white/5 rounded-full blur-md"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default WhyVirualistWorks;