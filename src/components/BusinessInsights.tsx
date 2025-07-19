import { Briefcase, PieChart, Megaphone } from 'lucide-react';
import { useEffect, useState } from 'react';

const BusinessInsights = () => {
  const [counters, setCounters] = useState({ manager: 0, budget: 0, ads: 0 });

  // Animated counters effect
  useEffect(() => {
    const animateCount = (target: number, key: keyof typeof counters) => {
      let start = 0;
      const step = () => {
        start += 1;
        setCounters((prev) => ({ ...prev, [key]: start }));
        if (start < target) requestAnimationFrame(step);
      };
      step();
    };

    animateCount(90, 'manager');
    animateCount(70, 'budget');
    animateCount(82, 'ads');
  }, []);

  const insights = [
    {
      percentage: counters.manager,
      title: 'Rely on the manager for marketing',
      description: 'Managers already juggle tasks like inventory & staff, leaving little time for effective marketing.',
      icon: Briefcase,
      delay: '0ms',
    },
    {
      percentage: counters.budget,
      title: 'Have very small marketing budgets',
      description: '70% spend less than $50/month—far too low to get good reach with paid ads.',
      icon: PieChart,
      delay: '200ms',
    },
    {
      percentage: counters.ads,
      title: 'Aren\'t satisfied with social ads',
      description: '81% say ads—their only marketing channel—aren\'t giving results.',
      icon: Megaphone,
      delay: '400ms',
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-50 via-white to-pink-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative">
        {/* Title */}
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-4 text-gray-900">
            Trusted by Local Businesses
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We interviewed 25 State Street business owners. Here's what we learned:
          </p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {insights.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl p-8 shadow-lg border border-purple-100/50 hover:shadow-2xl hover:scale-105 transition-all duration-500 relative animate-fade-in"
              style={{ animationDelay: item.delay }}
            >
              {/* Icon */}
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                <item.icon className="w-10 h-10 text-white" />
              </div>

              {/* Percentage */}
              <h3 className="text-4xl font-bold text-center text-purple-600 mb-3">
                {item.percentage}%
              </h3>

              {/* Title */}
              <p className="text-lg font-semibold text-center text-gray-900 mb-3">
                {item.title}
              </p>

              {/* Description */}
              <p className="text-gray-600 text-center text-sm leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BusinessInsights;