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
    <section className="grid place-items-center py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="grid w-full max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          {/* Left side - Testimonial Text */}
          <div className="grid gap-4 sm:gap-6 text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bricolage font-semibold leading-tight text-gray-900">
              We interviewed State Street business owners.{" "}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Here's what we learned!</span>
            </h2>
            <p className="text-gray-600 text-base sm:text-lg leading-relaxed">
              Most small businesses struggle with marketing because managers are overwhelmed, 
              budgets are too small, and traditional ads aren't delivering results.
            </p>
          </div>

          {/* Right side - Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-lg mx-auto lg:mx-0">
            {insights.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-4 sm:p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 border border-gray-100 shadow-md grid gap-2 place-items-center sm:place-items-start text-center sm:text-left"
              >
                {/* Large Number */}
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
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