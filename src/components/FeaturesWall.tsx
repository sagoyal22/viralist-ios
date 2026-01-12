import { Clock, Users, TrendingUp, Lightbulb, Sparkles } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const FeaturesWall = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const features = [
    {
      icon: Clock,
      title: "In a speed of light",
      description: "Get your marketing campaign live in just a day! Our platform connects you with our users instantly.",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      delay: 0,
    },
    {
      icon: Users,
      title: "Great amount of creators",
      description: "We have thousands of local content creators across different cities, ready to showcase your business authentically.",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      large: true,
      stat: "1000+ Local Influencers",
      delay: 100,
    },
    {
      icon: null,
      title: "Fully automated",
      description: "From approving content to connecting you with users, we handle everything while you focus on your business.",
      image: "/lovable-uploads/d5c23b78-b19f-4c8b-a56e-06f0a1887d84.png",
      delay: 200,
    },
    {
      icon: TrendingUp,
      title: "Scalability",
      description: "Start small and grow big. Our platform adapts to your business size and marketing budget.",
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
      chart: true,
      delay: 300,
    },
    {
      title: "Growth Analytics",
      metrics: [
        { label: "Reach", value: 80, color: "from-purple-500 to-pink-500" },
        { label: "Engagement", value: 65, color: "from-blue-500 to-cyan-500" },
        { label: "Conversions", value: 75, color: "from-green-500 to-emerald-500" },
      ],
      delay: 400,
    },
    {
      title: "Best match",
      description: "Viralist connects you with influencers directly in your street or neighborhood—so no more wasted marketing dollars.",
      connection: true,
      delay: 500,
    },
  ];

  return (
    <section ref={sectionRef} id="why-us" className="py-12 sm:py-20 bg-gradient-to-b from-white via-gray-50/30 to-white relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-100/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-100/30 rounded-full blur-3xl" />
      </div>

      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 relative">
        <h2 className={`font-bricolage font-semibold leading-tight text-black mb-8 sm:mb-12 text-center tracking-tight [text-wrap:balance] text-2xl sm:text-3xl md:text-4xl lg:text-5xl transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          Tap into the new world of marketing - 
          <span className="relative inline-block ml-2">
            <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent">everyday people</span>
            <Sparkles className="absolute -top-2 -right-6 w-5 h-5 text-yellow-400 animate-pulse" />
          </span>
        </h2>
        
        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 auto-rows-min">
          {/* Speed Card */}
          <article 
            className={`glass rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[0].delay}ms` }}
          >
            <div className="flex items-center mb-3 sm:mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-2xl flex items-center justify-center mr-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">In a speed of light</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Get your marketing campaign live in just a day! Our platform connects you with our users instantly.
            </p>
          </article>

          {/* Great Amount of Creators - spans 2 columns */}
          <article 
            className={`glass rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] border border-white/50 lg:col-span-2 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[1].delay}ms` }}
          >
            <div className="flex items-center mb-3 sm:mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-2xl flex items-center justify-center mr-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Great amount of creators</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600 mb-4 leading-relaxed">
              We have thousands of local content creators across different cities, ready to showcase your business authentically.
            </p>
            <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-2xl p-4 text-center animate-gradient bg-[length:200%_200%] shadow-lg">
              <div className="text-lg sm:text-2xl font-bold text-white">1000+ Local Influencers</div>
            </div>
          </article>

          {/* Turnkey Content */}
          <article 
            className={`glass rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[2].delay}ms` }}
          >
            <div className="flex justify-center mb-4 sm:mb-6">
              <img 
                src="/lovable-uploads/d5c23b78-b19f-4c8b-a56e-06f0a1887d84.png" 
                alt="3D holographic gift box" 
                className="w-32 h-32 sm:w-40 sm:h-40 max-w-full h-auto object-contain animate-float group-hover:scale-110 transition-transform duration-500" 
              />
            </div>
            <div className="text-center">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">Fully automated</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                From approving content to connecting you with users, we handle everything.
              </p>
            </div>
          </article>

          {/* Creativity - Large gradient card */}
          <article 
            className={`bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-3xl p-5 sm:p-8 text-white shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] lg:row-span-2 relative overflow-hidden group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: '250ms' }}
          >
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <div className="text-center pt-8 sm:pt-12 relative z-10">
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">Creativity</h3>
              <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-8 sm:mb-12 leading-relaxed">
                Authentic, engaging content that resonates with your local community and drives real results.
              </p>
              
              {/* Animated Lightbulb */}
              <div className="flex justify-center">
                <div className="relative w-24 h-24 sm:w-36 sm:h-36">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-300 via-orange-400 to-pink-500 rounded-full opacity-30 blur-2xl animate-pulse" />
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="w-20 h-20 sm:w-28 sm:h-28 bg-gradient-to-br from-yellow-300 via-orange-400 to-pink-500 rounded-full opacity-60 animate-pulse" />
                    <div className="absolute w-14 h-14 sm:w-20 sm:h-20 bg-gradient-to-br from-yellow-200 via-orange-300 to-pink-400 rounded-full animate-pulse delay-100" />
                    <div className="absolute w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br from-yellow-100 to-orange-200 rounded-full animate-pulse delay-200" />
                    <div className="absolute">
                      <Lightbulb className="w-16 h-16 sm:w-24 sm:h-24 text-white fill-white drop-shadow-2xl group-hover:scale-110 transition-transform duration-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Scalability */}
          <article 
            className={`glass rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[3].delay}ms` }}
          >
            <div className="flex items-center mb-3 sm:mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-2xl flex items-center justify-center mr-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Scalability</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600 mb-4 leading-relaxed">
              Start small and grow big. Our platform adapts to your business size.
            </p>
            
            {/* Growth Chart */}
            <div className="bg-gradient-to-r from-orange-50 to-orange-100/50 rounded-2xl p-4 sm:p-6">
              <div className="flex items-end justify-between space-x-2 sm:space-x-3 h-20 sm:h-24 mb-3">
                {[8, 14, 16, 24, 20, 15, 24].map((height, i) => (
                  <div 
                    key={i}
                    className="bg-gradient-to-t from-orange-400 to-orange-600 rounded-t-lg w-4 sm:w-6 shadow-sm group-hover:animate-bounce-subtle"
                    style={{ 
                      height: `${height * 4}px`,
                      animationDelay: `${i * 100}ms`
                    }}
                  />
                ))}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-orange-700 text-center">Revenue Growth</div>
            </div>
          </article>

          {/* Growth Analytics */}
          <article 
            className={`glass rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[4].delay}ms` }}
          >
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Growth Analytics</h3>
            <div className="space-y-4">
              {[
                { label: "Reach", value: 80, color: "from-purple-500 to-pink-500" },
                { label: "Engagement", value: 65, color: "from-blue-500 to-cyan-500" },
                { label: "Conversions", value: 75, color: "from-green-500 to-emerald-500" },
              ].map((metric, i) => (
                <div key={i} className="group/metric">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs sm:text-sm text-gray-600">{metric.label}</span>
                    <span className="text-xs sm:text-sm font-bold text-gray-900">{metric.value}%</span>
                  </div>
                  <div className="bg-gray-200 rounded-full h-2 sm:h-3 overflow-hidden">
                    <div 
                      className={`bg-gradient-to-r ${metric.color} h-full rounded-full transition-all duration-1000 ease-out`}
                      style={{ 
                        width: isVisible ? `${metric.value}%` : '0%',
                        transitionDelay: `${i * 200 + 500}ms`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Best Match */}
          <article 
            className={`glass rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[5].delay}ms` }}
          >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div className="flex-1">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">Best match</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4 lg:mb-6 leading-relaxed">
                  Connect with influencers in your neighborhood—no wasted marketing dollars.
                </p>
                
                {/* Connection Diagram */}
                <div className="relative w-40 h-24 sm:w-48 sm:h-32 mx-auto lg:mx-0">
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-18 sm:h-18 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm border-4 border-white shadow-xl z-10 group-hover:scale-110 transition-transform duration-300">
                    YOU
                  </div>
                  
                  {/* Connected profiles */}
                  {[
                    { top: '0', left: '10%', color: 'from-blue-400 to-purple-500' },
                    { top: '5%', right: '10%', color: 'from-green-400 to-blue-500' },
                    { bottom: '0', left: '20%', color: 'from-pink-400 to-red-500' },
                    { bottom: '5%', right: '20%', color: 'from-yellow-400 to-orange-500' },
                  ].map((pos, i) => (
                    <div 
                      key={i}
                      className="absolute w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white shadow-lg overflow-hidden animate-pulse"
                      style={{ 
                        top: pos.top, 
                        left: pos.left, 
                        right: pos.right, 
                        bottom: pos.bottom,
                        animationDelay: `${i * 200}ms`
                      }}
                    >
                      <div className={`w-full h-full bg-gradient-to-br ${pos.color}`} />
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Flame graphic */}
              <div className="flex-shrink-0 mx-auto lg:mx-0">
                <div className="w-20 h-20 sm:w-28 sm:h-28 relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-full opacity-30 blur-xl animate-pulse" />
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-full opacity-80 animate-pulse" />
                    <div className="absolute w-10 h-10 sm:w-16 sm:h-16 bg-gradient-to-br from-yellow-300 via-orange-400 to-red-400 rounded-full animate-pulse delay-100" />
                    <div className="absolute w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-yellow-200 to-orange-300 rounded-full animate-pulse delay-200" />
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default FeaturesWall;
