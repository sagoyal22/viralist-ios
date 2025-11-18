import { Briefcase, PieChart, Megaphone } from "lucide-react";

const BusinessInsights = () => {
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
    <section id="business-insights" className="py-12 sm:py-20 bg-white">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left side - Testimonial Text */}
          <div className="space-y-4 sm:space-y-6 text-center lg:text-left">
            <h2 className="font-bricolage font-semibold leading-tight text-gray-900 tracking-tight [text-wrap:balance] text-2xl sm:text-3xl md:text-4xl lg:text-5xl opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '0ms', animationFillMode: 'forwards' }}>
              We interviewed State Street business owners.{" "}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Here's what we learned!</span>
            </h2>
            <p className="text-gray-600 text-base sm:text-lg leading-relaxed opacity-0 translate-y-8 animate-fade-in" style={{ animationDelay: '150ms', animationFillMode: 'forwards' }}>
              Most small businesses struggle with marketing because managers are overwhelmed, 
              budgets are too small, and traditional ads aren't delivering results.
            </p>
          </div>

          {/* Right side - Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {insights.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-4 sm:p-6 hover:shadow-lg hover:scale-105 transition-all duration-700 opacity-0 translate-y-8 animate-fade-in border border-gray-100 shadow-md"
                style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'forwards' }}
              >
                {/* Large Number */}
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent mb-2">
                  {item.percent}
                </div>
                
                {/* Title */}
                <div className="text-gray-700 text-xs sm:text-sm font-medium">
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