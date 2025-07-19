import { Briefcase, PieChart, Megaphone } from "lucide-react";

const BusinessInsights = () => {
  const insights = [
    {
      percent: "90%",
      title: "Rely on the manager for marketing",
      description: "Managers juggle inventory and staff, leaving little time for effective marketing.",
      icon: Briefcase,
    },
    {
      percent: "70%",
      title: "Have very small marketing budgets",
      description: "Most spend less than $50/month—too low to get good reach with paid ads.",
      icon: PieChart,
    },
    {
      percent: "82%",
      title: "Aren't satisfied with social ads",
      description: "Ads—their only marketing channel—aren't delivering the results they need.",
      icon: Megaphone,
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
          Trusted by Local Businesses
        </h2>
        <p className="text-gray-600 mt-3 text-lg">
          We interviewed 25 State Street business owners. Here's what we learned:
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {insights.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-3xl shadow-md p-8 hover:shadow-xl hover:scale-105 transition-all duration-300 border border-purple-100 relative"
          >
            {/* Icon */}
            <div className="w-16 h-16 mx-auto bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-5">
              <item.icon className="w-8 h-8 text-white" />
            </div>

            {/* Percentage */}
            <h3 className="text-4xl font-bold text-purple-600">{item.percent}</h3>

            {/* Title */}
            <p className="text-lg font-semibold text-gray-900 mt-2">
              {item.title}
            </p>

            {/* Description */}
            <p className="text-gray-600 text-sm mt-3">{item.description}</p>

            {/* Gradient Bottom Border */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-b-3xl"></div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default BusinessInsights;