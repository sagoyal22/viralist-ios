import { Building2, Gift, CalendarDays } from 'lucide-react';

const ValueProposition = () => {
  return (
    <section className="section-container bg-gradient-to-br from-pulse-50/80 via-white to-pulse-50/60 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-20 h-20 bg-pulse-200 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-pulse-300 rounded-full opacity-15 animate-bounce" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-pulse-400 rounded-full opacity-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Title */}
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="section-title text-6xl md:text-7xl text-gray-900 mb-6">
            What's In It For You?
            <span className="ml-2 text-pulse-500 animate-pulse">✨</span>
          </h2>
          <p className="section-subtitle text-xl md:text-2xl font-semibold text-gray-600 max-w-3xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '0.3s' }}>
            Whether you're a business or social media user, Viralist has something amazing for you.
          </p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {[
            {
              title: "For Businesses",
              icon: <Building2 className="w-8 h-8" />,
              desc: [
                "Transform everyday people into brand ambassadors",
                "Turn local events into marketing moments effortlessly",
                "Fully automated, zero manual work",
              ],
            },
            {
              title: "For Social Media Users",
              icon: <Gift className="w-8 h-8" />,
              desc: [
                "Get free stuff from your favorite places",
                "Earn exclusive discounts and perks",
                "Support local businesses while having fun",
              ],
            },
          ].map((item, i) => (
            <div
              key={i}
              className="glass-card p-8 text-center group max-w-md mx-auto h-full flex flex-col animate-fade-in hover-lift cursor-pointer feature-card"
              style={{ animationDelay: `${0.5 + i * 0.2}s` }}
            >
              {/* Floating micro-animations */}
              <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
                <div className="absolute top-2 right-2 w-1 h-1 bg-pulse-400 rounded-full animate-pulse opacity-60" style={{ animationDelay: `${i * 0.5}s` }}></div>
                <div className="absolute bottom-4 left-4 w-1.5 h-1.5 bg-pulse-500 rounded-full animate-bounce opacity-40" style={{ animationDelay: `${1 + i * 0.3}s` }}></div>
              </div>

              {/* Icon */}
              <div className="relative z-10 w-20 h-20 mx-auto mb-6 gradient-primary rounded-2xl flex items-center justify-center text-white shadow-elegant group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                {item.icon}
              </div>

              {/* Title */}
              <h3 className="relative z-10 text-2xl font-bold text-gray-900 mb-4 group-hover:text-pulse-700 transition-colors duration-300">
                {item.title}
              </h3>

              {/* Description List */}
              <ul className="relative z-10 space-y-4 text-gray-600 flex-grow">
                {item.desc.map((line, idx) => (
                  <li key={idx} className="flex items-start text-left">
                    <span className="text-pink-500 mr-4 mt-1 text-xl font-bold">•</span>
                    <span className="flex-1 leading-relaxed">{line}</span>
                  </li>
                ))}
              </ul>

              {/* Hover indicator */}
              <div className="absolute bottom-0 left-1/2 w-0 h-1 bg-gradient-to-r from-pulse-500 to-pulse-600 group-hover:w-full group-hover:left-0 transition-all duration-500 rounded-t-full"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;