import { Briefcase, PieChart, Megaphone, Smartphone, Store, Users, Heart } from "lucide-react";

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

  const mobileCards = [
    {
      percent: "57%",
      title: "Gen Z wants a strong online presence",
      caption: "Creator culture is becoming the new normal.",
      icon: Smartphone,
    },
    {
      percent: "86%",
      title: "of Gen Z discover brands through social media",
      caption: "People trust creators more than ads.",
      icon: Users,
    },
    {
      percent: "",
      title: "Small businesses are shutting down every day",
      emphasis: "while big brands dominate attention online.",
      icon: Store,
    },
    {
      percent: "",
      title: "Your posts can directly support local businesses",
      caption: "while earning rewards, perks, and free experiences.",
      icon: Heart,
    },
  ];

  return (
    <>
      {/* Desktop: original section unchanged */}
      <section id="business-insights" className="hidden md:block pt-10 pb-12 md:py-20 bg-white">
        <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-5 md:gap-12 items-center">
            {/* Left side - Testimonial Text */}
            <div className="space-y-2 md:space-y-6 text-center lg:text-left">
              <h2 className="font-bricolage font-semibold leading-[1.2] md:leading-tight text-gray-900 tracking-tight text-xl md:text-4xl lg:text-5xl py-1">
                We interviewed State Street business owners.{" "}
                <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Here's what we learned!</span>
              </h2>
              <p className="text-gray-600 text-sm md:text-lg leading-relaxed">
                Most small businesses struggle with marketing because managers are overwhelmed,
                budgets are too small, and traditional ads aren't delivering results.
              </p>
            </div>

            {/* Right side - Stats Grid */}
            <div className="grid grid-cols-2 gap-2 md:gap-4">
              {insights.map((item, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl md:rounded-2xl p-3 md:p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 border border-gray-100 shadow-sm md:shadow-md"
                >
                  {/* Large Number */}
                  <div className="text-xl md:text-4xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent mb-1 md:mb-2">
                    {item.percent}
                  </div>

                  {/* Title */}
                  <div className="text-gray-700 text-[11px] md:text-sm font-medium leading-snug">
                    {item.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile: emotional community-driven section */}
      <section id="business-insights-mobile" className="md:hidden py-16 bg-gradient-to-b from-gray-50/50 to-white">
        <div className="px-6">
          {/* Heading */}
          <div className="text-center mb-8">
            <h2 className="font-bricolage font-semibold leading-[1.15] text-gray-900 tracking-tight text-2xl mb-3">
              Support The Local Spots
              <br />
              You Love.{" "}
              <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 bg-clip-text text-transparent">
                Before They
                <br />
                Disappear.
              </span>
            </h2>
          </div>

          {/* Description */}
          <div className="mb-10">
            <p className="text-gray-600 text-[15px] leading-relaxed text-center whitespace-pre-line">
              Local businesses are struggling to compete while big brands dominate online attention. At the same time, Gen Z already influences where people eat, shop, and spend through social media every day.

              Viralist helps turn everyday posting into real support for local businesses, while rewarding creators for sharing what they already love.
            </p>
          </div>

          {/* Infographic Grid */}
          <div className="space-y-4">
            {/* Top row: 2 stat cards */}
            <div className="grid grid-cols-2 gap-4">
              <button type="button" className="text-left bg-white rounded-2xl p-5 shadow-[0_8px_28px_rgba(168,85,247,0.12)] border border-gray-100/80 flex flex-col justify-between min-h-[150px] transition-all duration-200 active:scale-[0.96] hover:shadow-[0_12px_32px_rgba(236,72,153,0.18)] hover:-translate-y-0.5 cursor-pointer">
                <Smartphone className="w-5 h-5 text-purple-400 -mt-1" />
                <div>
                  <div className="text-5xl font-bold bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 bg-clip-text text-transparent leading-none tracking-tight">
                    57%
                  </div>
                  <div className="text-gray-500 text-[12px] mt-2 leading-snug">
                    of Gen Z want <span className="text-gray-800 font-semibold">online influence</span>
                  </div>
                </div>
              </button>

              <button type="button" className="text-left bg-white rounded-2xl p-5 shadow-[0_8px_28px_rgba(236,72,153,0.12)] border border-gray-100/80 flex flex-col justify-between min-h-[150px] transition-all duration-200 active:scale-[0.96] hover:shadow-[0_12px_32px_rgba(251,146,60,0.18)] hover:-translate-y-0.5 cursor-pointer">
                <Users className="w-5 h-5 text-pink-400" />
                <div>
                  <div className="text-5xl font-bold bg-gradient-to-br from-pink-500 via-orange-400 to-purple-500 bg-clip-text text-transparent leading-none tracking-tight">
                    86%
                  </div>
                  <div className="text-gray-500 text-[12px] mt-2 leading-snug">
                    discover brands through <span className="text-gray-800 font-semibold">creators</span>
                  </div>
                </div>
              </button>
            </div>

            {/* Featured wide emotional card */}
            <button type="button" className="text-left w-full bg-gradient-to-br from-white to-purple-50/40 rounded-2xl p-6 shadow-[0_10px_32px_rgba(168,85,247,0.15)] border border-purple-100/60 transition-all duration-200 active:scale-[0.97] hover:shadow-[0_14px_40px_rgba(168,85,247,0.22)] hover:-translate-y-0.5 cursor-pointer">
              <Store className="w-6 h-6 text-purple-400 mb-4" />
              <h3 className="font-bricolage font-semibold text-gray-900 text-[26px] leading-[1.15] tracking-tight">
                Local businesses are{" "}
                <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 bg-clip-text text-transparent">
                  disappearing.
                </span>
              </h3>
              <p className="text-gray-500 text-[13px] mt-3 leading-snug">
                while big brands dominate attention online.
              </p>
            </button>

            {/* Compact impact card */}
            <button type="button" className="text-left w-full bg-white rounded-2xl p-5 shadow-[0_8px_28px_rgba(236,72,153,0.12)] border border-gray-100/80 transition-all duration-200 active:scale-[0.97] hover:shadow-[0_12px_32px_rgba(236,72,153,0.18)] hover:-translate-y-0.5 cursor-pointer">
              <div className="flex items-center gap-3 mb-2">
                <Heart className="w-5 h-5 text-pink-500" />
                <h3 className="font-bricolage font-semibold text-gray-900 text-[20px] leading-tight tracking-tight">
                  Your posts ={" "}
                  <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 bg-clip-text text-transparent">
                    real impact.
                  </span>
                </h3>
              </div>
              <p className="text-gray-500 text-[13px] leading-snug">
                Support local while earning <span className="text-gray-800 font-semibold">rewards</span>.
              </p>
            </button>
          </div>

        </div>
      </section>
    </>
  );
};

export default BusinessInsights;
