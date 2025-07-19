import { PieChart, Briefcase, Megaphone } from 'lucide-react';

const BusinessInsights = () => {
  const insights = [
    {
      icon: PieChart,
      percentage: "70%",
      title: "Spend <$50/month",
      description: "Most businesses keep their marketing budgets very low.",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: Briefcase,
      percentage: "90.9%",
      title: "Manager handles marketing",
      description: "Business owners rely only on their managers for marketing.",
      gradient: "from-pink-500 to-purple-500"
    },
    {
      icon: Megaphone,
      percentage: "81.8%",
      title: "Not satisfied with ads",
      description: "They feel current social media ads don't deliver results.",
      gradient: "from-purple-400 to-pink-600"
    }
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="max-w-7xl mx-auto text-center">
        {/* Heading */}
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          📊 Trusted by Local Businesses
        </h2>
        <p className="text-lg text-gray-600 mb-12">
          We interviewed 25 business owners on State Street. Here's what we learned:
        </p>

        {/* Stat Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {insights.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl shadow-lg p-8 hover:scale-105 hover:shadow-2xl transition-all duration-300 border border-purple-100/50"
            >
              {/* Circular Icon */}
              <div
                className={`w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r ${item.gradient} flex items-center justify-center shadow-lg`}
              >
                <item.icon className="w-10 h-10 text-white" />
              </div>

              {/* Percentage */}
              <h3 className="text-3xl font-bold text-purple-600 mb-2">
                {item.percentage}
              </h3>

              {/* Title & Description */}
              <p className="text-lg font-semibold text-gray-900 mb-2">
                {item.title}
              </p>
              <p className="text-gray-600 text-sm">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BusinessInsights;