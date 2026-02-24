import { Briefcase, PieChart, Megaphone } from "lucide-react";
import { useRef, useState, useEffect } from "react";

const BusinessInsights = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.15 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const insights = [
    {
      percent: "90%",
      title: "Rely on manager for marketing",
      icon: Briefcase,
    },
    {
      percent: "70%",
      title: "Have tiny budgets",
      icon: PieChart,
    },
    {
      percent: "82%",
      title: "Unsatisfied with ads",
      icon: Megaphone,
    },
    {
      percent: "50+",
      title: "Businesses interviewed",
      icon: Briefcase,
    },
  ];

  return (
    <section ref={sectionRef} id="business-insights" className="pt-10 pb-12 md:py-20 bg-white">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-5 md:gap-12 items-center">
          {/* Left side - Testimonial Text */}
          <div className={`space-y-2 md:space-y-6 text-center lg:text-left transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h2 className="font-bricolage font-semibold leading-[1.2] md:leading-tight text-gray-900 tracking-tight text-xl md:text-4xl lg:text-5xl py-1">
              We interviewed State Street business owners.{" "}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Here's what we learned!</span>
            </h2>
            <p className={`text-gray-600 text-sm md:text-lg leading-relaxed transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`} style={{ transitionDelay: '150ms' }}>
              Most small businesses struggle with marketing because managers are overwhelmed, 
              budgets are too small, and traditional ads aren't delivering results.
            </p>
          </div>

          {/* Right side - Stats Grid */}
          <div className="grid grid-cols-2 gap-2 md:gap-4">
            {insights.map((item, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl md:rounded-2xl p-3 md:p-6 hover:shadow-lg hover:scale-105 transition-all duration-500 border border-gray-100 shadow-sm md:shadow-md ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}
                style={{ transitionDelay: `${index * 100 + 200}ms` }}
              >
                {/* Large Number */}
                <div className="text-xl md:text-4xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent mb-1 md:mb-2">
                  {item.percent}
                </div>
                
                {/* Title */}
                <div className="text-gray-700 text-[11px] md:text-sm font-medium leading-snug">
                  {item.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BusinessInsights;
