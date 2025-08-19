import { useEffect, useRef, useState } from "react";

const WhyVirualistWorks = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isInView, setIsInView] = useState(false);

  const cards = [
    {
      title: "For Businesses",
      subtitle:
        "• Transform everyday people into brand ambassadors\n• Turn local events into marketing moments effortlessly\n• Fully automated, zero manual work",
      gradient: "from-pink-500 via-purple-600 to-orange-400",
    },
    {
      title: "For Social Media Users",
      subtitle:
        "• Get free stuff from your favorite places\n• Earn exclusive discounts and perks\n• Support local businesses while having fun",
      gradient: "from-orange-400 via-pink-500 to-purple-500",
    },
    {
      title: "Help local businesses grow",
      subtitle:
        "Try new places, share your experience, and help your community thrive.",
      gradient: "from-purple-500 via-pink-400 to-pink-300",
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Check if section is in view
      const inView = rect.top < viewportHeight && rect.bottom > 0;
      setIsInView(inView);

      // Calculate scroll progress for card transitions
      const totalScrollDistance = viewportHeight * 2;
      let progress = 0;
      if (rect.top <= 0) {
        progress = Math.min(
          1,
          Math.max(0, Math.abs(rect.top) / totalScrollDistance)
        );
      }

      setScrollProgress(progress);

      // Determine which card is active based on scroll
      if (progress >= 0.66) {
        setActiveCardIndex(2);
      } else if (progress >= 0.33) {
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

    if (isPast) {
      scale = 0.85;
      translateY = 100;
      opacity = 0.2;
    } else if (isActive) {
      scale = 1;
      translateY = 0; // active card sits perfectly centered
      opacity = 1;
    } else if (index === activeCardIndex + 1) {
      scale = 0.95;
      translateY = 40;
      opacity = 0.8;
    }

    return { scale, translateY, opacity };
  };

  return (
    <div id="why-viralist-works" ref={sectionRef} className="relative" style={{ height: "280vh" }}>
      <section className="w-full h-screen sticky top-0 overflow-hidden bg-white">
        <div className="max-w-6xl mx-auto h-full flex flex-col justify-center">
          <div className="text-center mb-6 relative z-30">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bricolage font-semibold leading-tight">
              Why Viralist Works for{" "}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                Everyone
              </span>
            </h2>
          </div>

          <div className="relative w-full h-[500px] flex items-center justify-center px-4">
            {cards.map((card, index) => {
              const { scale, translateY, opacity } = getCardTransform(index);

              // Only render the active and next card to avoid ghosting
              const isVisible =
                index === activeCardIndex || index === activeCardIndex + 1;

              if (!isVisible) return null;

              return (
                <div
                  key={index}
                  className="absolute top-0 left-0 w-full h-full transition-all duration-700 ease-out group"
                  style={{
                    transform: `translateY(${translateY}px) scale(${scale})`,
                    opacity,
                    zIndex: 30 - index,
                    pointerEvents: index === activeCardIndex ? "auto" : "none",
                  }}
                >
                  <div
                    className={`relative bg-gradient-to-br ${card.gradient} rounded-2xl shadow-xl p-8 md:p-12 lg:p-16 w-full max-w-4xl h-full mx-auto flex flex-col justify-center`}
                  >
                    <div className="relative z-10 w-full">
                      <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6">
                        {card.title}
                      </h3>
                      <div className="text-lg md:text-xl lg:text-2xl text-white/90 leading-relaxed">
                        {card.subtitle.split('\n').map((line, lineIndex) => (
                          <div key={lineIndex} className="mb-3">
                            {line}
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
