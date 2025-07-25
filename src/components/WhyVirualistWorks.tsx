import { useEffect, useRef, useState } from 'react';

const WhyVirualistWorks = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleCards, setVisibleCards] = useState<boolean[]>([true, false, false]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const scrollProgress = 1 - (entry.boundingClientRect.top / window.innerHeight);
            
            // Progressive reveal based on scroll progress
            const newVisibleCards = [
              scrollProgress > 0.1, // Card 1: appears early
              scrollProgress > 0.4, // Card 2: appears at ~40% scroll
              scrollProgress > 0.7, // Card 3: appears at ~70% scroll
            ];
            
            setVisibleCards(newVisibleCards);
          }
        });
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        rootMargin: '-10% 0px -10% 0px'
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const cards = [
    {
      title: "UGC that feels real, looks fun, and makes people try your brand.",
      subtitle: "No forced ads—just everyday people creating content everyone trusts.",
      gradient: "from-pink-400 to-purple-500",
      delay: "delay-0"
    },
    {
      title: "Post content. Get free stuff.",
      subtitle: "Enjoy perks, freebies, and exclusive deals from your favorite local spots.",
      gradient: "from-orange-400 to-pink-500",
      delay: "delay-200"
    },
    {
      title: "Help local businesses grow while having fun.",
      subtitle: "Try new places, share your experience, and be part of the community.",
      gradient: "from-purple-400 to-pink-300",
      delay: "delay-500"
    }
  ];

  return (
    <section 
      ref={containerRef}
      className="relative h-[100vh] bg-gradient-to-b from-background to-muted/20 py-8"
    >
      {/* Sticky container */}
      <div className="sticky top-0 h-screen flex items-start justify-center px-4 sm:px-6 lg:px-8 overflow-hidden pt-16">
        <div className="max-w-6xl mx-auto w-full">
          {/* Section label and title */}
          <div className="text-center mb-4 relative z-20">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/10 text-sm font-medium text-foreground/80 mb-3">
              02 Why Viralist Works
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              Why Viralist Works for{' '}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                Everyone
              </span>
            </h2>
          </div>

          {/* Stacked cards */}
          <div className="relative max-w-4xl mx-auto">
            {cards.map((card, index) => (
              <div
                key={index}
                className={`absolute inset-0 transition-all duration-[800ms] cubic-bezier(0.4, 0, 0.2, 1) ${card.delay} ${
                  visibleCards[index]
                    ? 'translate-y-0 opacity-100 scale-100'
                    : 'translate-y-24 opacity-0 scale-95'
                }`}
                style={{
                  transform: `translateY(${index * 20}px) translateZ(${index * 10}px)`,
                  zIndex: 10 + index
                }}
              >
                <div className={`relative bg-gradient-to-br ${card.gradient} rounded-2xl shadow-xl p-8 md:p-12 lg:p-16 min-h-[480px] flex flex-col justify-center backdrop-blur-sm border border-white/10`}>
                  {/* Subtle background texture */}
                  <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_50%_50%,_white_1px,_transparent_1px)] bg-[length:20px_20px] rounded-2xl"></div>
                  
                  <div className="relative z-10">
                    <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 leading-tight">
                      {card.title}
                    </h3>
                    <p className="text-lg md:text-xl text-white/90 leading-relaxed max-w-2xl">
                      {card.subtitle}
                    </p>
                  </div>

                  {/* Decorative elements */}
                  <div className="absolute top-6 right-6 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
                  <div className="absolute bottom-6 left-6 w-16 h-16 bg-white/5 rounded-full blur-lg"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyVirualistWorks;