import { Clock, Users, TrendingUp, Lightbulb, Sparkles, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const FeaturesWall = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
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

  const faqs = [
    {
      question: "Do I need a public account?",
      answer: "No! Private accounts are totally fine as long as you follow @viralist.live so we can verify your posts.",
    },
    {
      question: "Is there a follower requirement?",
      answer: "Most tasks require at least 150+ followers, but some businesses may have different requirements listed in the task description.",
    },
    {
      question: "I couldn't log in , what should I do?",
      answer: "Some Wisconsin student emails may not work properly right now. Try signing up again using a personal email instead.",
    },
    {
      question: "Can I request businesses to join Viralist?",
      answer: "Yes! We love hearing what spots people want to see on the platform. You'll be able to request your favorite local businesses directly through Viralist.",
    },
    {
      question: "What kind of content can I post?",
      answer: "Stories, reels, TikToks, photo dumps, casual vlogs, food posts, shopping hauls, and more.",
    },
    {
      question: "How do rewards work?",
      answer: "Complete a task, submit your post link, get approved, and redeem your reward.",
    },
    {
      question: "How fast do I get rewards?",
      answer: "Most rewards can be redeemed immediately after your content is approved.",
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section ref={sectionRef} id="why-us" className="pt-12 pb-8 md:py-20 bg-gradient-to-b from-white via-gray-50/30 to-white relative overflow-hidden">
      {/* Background decorations - lighter on mobile */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-48 md:w-96 h-48 md:h-96 bg-purple-100/15 md:bg-purple-100/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-40 md:w-80 h-40 md:h-80 bg-orange-100/15 md:bg-orange-100/30 rounded-full blur-3xl" />
      </div>

      {/* DESKTOP: keep original bento grid unchanged */}
      <div className="hidden md:block mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 relative">
        <h2 className={`font-bricolage font-semibold leading-[1.2] md:leading-tight text-black mb-6 md:mb-12 text-center tracking-tight text-xl md:text-4xl lg:text-5xl py-1 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          Tap into the new world of marketing - 
          <span className="relative inline-block ml-1 md:ml-2">
            <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent">everyday people</span>
            <Sparkles className="absolute -top-2 -right-6 w-5 h-5 text-yellow-400 animate-pulse hidden md:block" />
          </span>
        </h2>
        
        {/* Bento Grid Layout */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 md:gap-6 auto-rows-min">
          {/* Speed Card */}
          <article 
            className={`glass rounded-xl md:rounded-3xl p-3.5 md:p-6 shadow-md md:shadow-xl hover:shadow-2xl transition-all duration-500 md:hover:-translate-y-2 md:hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[0].delay}ms` }}
          >
            <div className="flex items-center mb-2 md:mb-4">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-purple-100 rounded-xl flex items-center justify-center mr-2 md:mr-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Clock className="w-4 h-4 md:w-6 md:h-6 text-purple-600" />
              </div>
              <h3 className="text-sm md:text-xl font-bold text-gray-900">In a speed of light</h3>
            </div>
            <p className="text-xs md:text-base text-gray-600 leading-relaxed">
              Get your marketing campaign live in just a day!
              <span className="hidden md:inline"> Our platform connects you with our users instantly.</span>
            </p>
          </article>

          {/* Great Amount of Creators - spans 2 columns on desktop only */}
          <article 
            className={`glass rounded-xl md:rounded-3xl p-3.5 md:p-6 shadow-sm md:shadow-xl hover:shadow-2xl transition-all duration-500 md:hover:-translate-y-2 md:hover:scale-[1.02] border border-white/50 lg:col-span-2 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[1].delay}ms` }}
          >
            <div className="flex items-center mb-2 md:mb-4">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-2 md:mr-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Users className="w-4 h-4 md:w-6 md:h-6 text-blue-600" />
              </div>
              <h3 className="text-sm md:text-xl font-bold text-gray-900">1000+ Creators</h3>
            </div>
            <p className="text-xs md:text-base text-gray-600 mb-2 md:mb-4 leading-relaxed hidden md:block">
              We have thousands of local content creators across different cities, ready to showcase your business authentically.
            </p>
            <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-xl md:rounded-2xl p-2.5 md:p-4 text-center animate-gradient bg-[length:200%_200%] shadow-sm md:shadow-lg">
              <div className="text-xs md:text-2xl font-bold text-white">1000+ Local Influencers</div>
            </div>
          </article>

          {/* Turnkey Content */}
          <article 
            className={`glass rounded-xl md:rounded-3xl p-3.5 md:p-6 shadow-md md:shadow-xl hover:shadow-2xl transition-all duration-500 md:hover:-translate-y-2 md:hover:scale-[1.02] border border-white/50 group col-span-2 md:col-span-1 mb-2 md:mb-0 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[2].delay}ms` }}
          >
            <div className="flex md:flex-col items-center md:items-stretch gap-3 md:gap-0">
              <img 
                src="/lovable-uploads/d5c23b78-b19f-4c8b-a56e-06f0a1887d84.png" 
                alt="3D holographic gift box" 
                className="w-16 h-16 md:w-40 md:h-40 md:mx-auto md:mb-6 max-w-full object-contain max-md:animate-none md:animate-float group-hover:scale-110 transition-transform duration-500" 
              />
              <div className="md:text-center">
                <h3 className="text-sm md:text-2xl font-bold text-gray-900 mb-1 md:mb-3">Fully automated</h3>
                <p className="text-xs md:text-base text-gray-600 leading-relaxed">
                  We handle everything from approving content to connecting you with users.
                </p>
              </div>
            </div>
          </article>

          {/* Creativity - Large gradient card - less intense on mobile */}
          <article 
            className={`bg-gradient-to-br from-purple-500/90 via-pink-500/90 to-orange-500/90 md:from-purple-500 md:via-pink-500 md:to-orange-500 rounded-xl md:rounded-3xl p-4 md:p-8 text-white shadow-md md:shadow-xl hover:shadow-2xl transition-all duration-500 md:hover:-translate-y-2 md:hover:scale-[1.02] lg:row-span-2 relative overflow-hidden group col-span-2 md:col-span-1 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: '250ms' }}
          >
            <div className="absolute top-0 right-0 w-24 md:w-40 h-24 md:h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-20 md:w-32 h-20 md:h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <div className="text-center pt-2 md:pt-12 relative z-10">
              <h3 className="text-lg md:text-4xl font-bold mb-2 md:mb-6">Creativity</h3>
              <p className="text-white/90 text-xs md:text-lg mb-4 md:mb-12 leading-relaxed">
                Authentic content that resonates with your local community.
              </p>
              
              <div className="flex justify-center">
                <div className="relative w-16 h-16 md:w-36 md:h-36">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-300 via-orange-400 to-pink-500 rounded-full opacity-30 blur-2xl animate-pulse" />
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="w-14 h-14 md:w-28 md:h-28 bg-gradient-to-br from-yellow-300 via-orange-400 to-pink-500 rounded-full opacity-60 animate-pulse" />
                    <div className="absolute w-10 h-10 md:w-20 md:h-20 bg-gradient-to-br from-yellow-200 via-orange-300 to-pink-400 rounded-full animate-pulse delay-100" />
                    <div className="absolute w-6 h-6 md:w-12 md:h-12 bg-gradient-to-br from-yellow-100 to-orange-200 rounded-full animate-pulse delay-200" />
                    <div className="absolute">
                      <Lightbulb className="w-10 h-10 md:w-24 md:h-24 text-white fill-white drop-shadow-2xl group-hover:scale-110 transition-transform duration-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Scalability */}
          <article 
            className={`glass rounded-xl md:rounded-3xl p-3.5 md:p-6 shadow-md md:shadow-xl hover:shadow-2xl transition-all duration-500 md:hover:-translate-y-2 md:hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[3].delay}ms` }}
          >
            <div className="flex items-center mb-2 md:mb-4">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-orange-100 rounded-xl flex items-center justify-center mr-2 md:mr-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <TrendingUp className="w-4 h-4 md:w-6 md:h-6 text-orange-600" />
              </div>
              <h3 className="text-sm md:text-xl font-bold text-gray-900">Scalability</h3>
            </div>
            <p className="text-xs md:text-base text-gray-600 mb-2 md:mb-4 leading-relaxed hidden md:block">
              Start small and grow big. Our platform adapts to your business size.
            </p>
            
            <div className="bg-gradient-to-r from-orange-50 to-orange-100/50 rounded-xl md:rounded-2xl p-2.5 md:p-6">
              <div className="flex items-end justify-between space-x-1 md:space-x-3 h-14 md:h-24 mb-1.5 md:mb-3">
                {[8, 14, 16, 24, 20, 15, 24].map((height, i) => (
                  <div 
                    key={i}
                    className="bg-gradient-to-t from-orange-400 to-orange-600 rounded-t-lg w-3 md:w-6 shadow-sm group-hover:animate-bounce-subtle"
                    style={{ 
                      height: `${height * (typeof window !== 'undefined' && window.innerWidth < 768 ? 2.5 : 4)}px`,
                      animationDelay: `${i * 100}ms`
                    }}
                  />
                ))}
              </div>
              <div className="text-[10px] md:text-sm font-semibold text-orange-700 text-center">Revenue Growth</div>
            </div>
          </article>

          {/* Growth Analytics */}
          <article 
            className={`glass rounded-xl md:rounded-3xl p-3.5 md:p-6 shadow-md md:shadow-xl hover:shadow-2xl transition-all duration-500 md:hover:-translate-y-2 md:hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[4].delay}ms` }}
          >
            <h3 className="text-sm md:text-xl font-bold text-gray-900 mb-2.5 md:mb-6">Growth Analytics</h3>
            <div className="space-y-2.5 md:space-y-4">
              {[
                { label: "Reach", value: 80, color: "from-purple-500 to-pink-500" },
                { label: "Engagement", value: 65, color: "from-blue-500 to-cyan-500" },
                { label: "Conversions", value: 75, color: "from-green-500 to-emerald-500" },
              ].map((metric, i) => (
                <div key={i} className="group/metric">
                  <div className="flex items-center justify-between mb-0.5 md:mb-1">
                    <span className="text-[10px] md:text-sm text-gray-600">{metric.label}</span>
                    <span className="text-[10px] md:text-sm font-bold text-gray-900">{metric.value}%</span>
                  </div>
                  <div className="bg-gray-200 rounded-full h-1.5 md:h-3 overflow-hidden">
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

          {/* Best Match - hidden on mobile to reduce repetition */}
          <article 
            className={`hidden md:block glass rounded-3xl p-5 sm:p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] border border-white/50 group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            style={{ transitionDelay: `${features[5].delay}ms` }}
          >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div className="flex-1">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">Best match</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4 lg:mb-6 leading-relaxed">
                  Connect with influencers in your neighborhood—no wasted marketing dollars.
                </p>
                
                <div className="relative w-40 h-24 sm:w-48 sm:h-32 mx-auto lg:mx-0">
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-18 sm:h-18 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm border-4 border-white shadow-xl z-10 group-hover:scale-110 transition-transform duration-300">
                    YOU
                  </div>
                  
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

      {/* MOBILE: FAQ accordion section */}
      <div className="md:hidden px-5 relative">
        {/* Heading */}
        <div className="text-center mb-8">
          <h2 className="font-bricolage font-semibold text-[#1a1a1a] text-2xl leading-[1.15] tracking-tight mb-3">
            Questions? We Got You.
          </h2>
          <p className="text-gray-500 text-[15px] leading-relaxed">
            Everything you need to know before posting.
          </p>
        </div>

        {/* FAQ Accordion Cards */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`rounded-2xl overflow-hidden shadow-[0_8px_32px_rgba(124,58,237,0.25)] transition-all duration-300 ${
                openIndex === index
                  ? 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 shadow-[0_12px_40px_rgba(124,58,237,0.35)]'
                  : 'bg-gradient-to-br from-purple-500/95 via-pink-500/95 to-orange-500/95'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleFaq(index)}
                className="w-full text-left p-6 flex items-center justify-between gap-3 active:scale-[0.98] transition-transform duration-150"
              >
                <span className="font-bricolage font-semibold text-white text-[15px] leading-snug">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-white flex-shrink-0 transition-transform duration-300 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ease-out ${
                  openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="px-6 pb-6 pt-0">
                  <div className="w-8 h-0.5 bg-white/40 rounded-full mb-3" />
                  <p className="text-white/85 text-[14px] leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesWall;
