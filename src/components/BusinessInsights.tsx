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
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-pink-50/80 via-white to-pink-50/60">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Testimonial Text */}
          <div className="space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold leading-tight text-gray-900">
              We interviewed State Street business owners.{" "}
              <span className="text-gradient">Here's what we learned!</span>
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed">
              Most small businesses struggle with marketing because managers are overwhelmed, 
              budgets are too small, and traditional ads aren't delivering results.
            </p>
          </div>

          {/* Right side - Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            {insights.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 border border-purple-100 shadow-md"
              >
                {/* Large Number */}
                <div className="text-3xl md:text-4xl font-bold text-gradient mb-2">
                  {item.percent}
                </div>
                
                {/* Title */}
                <div className="text-gray-700 text-sm font-medium">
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