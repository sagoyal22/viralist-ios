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

          {/* Cards */}
          <div className="space-y-5">
            {mobileCards.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-5 shadow-[0_2px_16px_rgba(0,0,0,0.06)] border border-gray-100/80"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <item.icon className="w-5 h-5 text-purple-500" />
                  </div>
                  <div className="flex-1 min-w-4">
                    {item.percent && (
                      <div className="text-2xl font-bold bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 bg-clip-text text-transparent mb-1">
                        {item.percent}
                      </div>
                    )}
                    {index === 2 ? (
                      <div className="text-gray-700 text-[15px] font-medium leading-snug">
                        <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 bg-clip-text text-transparent font-semibold">
                          Small businesses
                        </span>{" "}
                        are{" "}
                        <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 bg-clip-text text-transparent font-semibold">
                          shutting down
                        </span>{" "}
                        every day
                      </div>
                    ) : (
                      <div className="text-gray-700 text-[15px] font-medium leading-snug">
                        {item.title}
                      </div>
                    )}
                    {item.caption && (
                      <div className="text-gray-400 text-[13px] mt-1.5 leading-snug">
                        {item.caption}
                      </div>
                    )}
                    {item.emphasis && (
                      <div className="text-gray-500 text-[13px] mt-1.5 leading-snug italic">
                        {item.emphasis}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default BusinessInsights;
