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
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-pink-50/80 via-white to-pink-50/60 relative overflow-hidden">
      {/* Floating background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-10 w-24 h-24 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 left-10 w-16 h-16 bg-gradient-to-br from-purple-200 to-pink-200 rounded-full opacity-15 animate-bounce" style={{ animationDelay: '1.5s' }}></div>
      </div>
      
      <div className="max-w-7xl mx-auto relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Testimonial Text */}
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-bold leading-tight text-gray-900">
              We interviewed State Street business owners.{" "}
              <span className="text-gradient animate-fade-in" style={{ animationDelay: '0.3s' }}>Here's what we learned!</span>
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed animate-fade-in" style={{ animationDelay: '0.5s' }}>
              Most small businesses struggle with marketing because managers are overwhelmed, 
              budgets are too small, and traditional ads aren't delivering results.
            </p>
          </div>

          {/* Right side - Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            {insights.map((item, index) => (
              <div
                key={index}
                className="relative bg-white rounded-2xl p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 border border-purple-100 shadow-md group animate-fade-in cursor-pointer overflow-hidden"
                style={{ animationDelay: `${0.2 + index * 0.1}s` }}
              >
                {/* Floating micro-particle */}
                <div className="absolute top-2 right-2 w-1 h-1 bg-purple-400 rounded-full animate-pulse opacity-0 group-hover:opacity-60 transition-opacity duration-300"></div>
                
                {/* Floating icon */}
                <div className="mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <item.icon className="w-5 h-5 text-purple-400" />
                </div>
                
                {/* Large Number */}
                <div className="text-3xl md:text-4xl font-bold text-gradient mb-2 group-hover:scale-110 transition-transform duration-300">
                  {item.percent}
                </div>
                
                {/* Title */}
                <div className="text-gray-700 text-sm font-medium">
                  {item.title}
                </div>
                
                {/* Hover indicator */}
                <div className="absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all duration-300 rounded-b-2xl"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BusinessInsights;