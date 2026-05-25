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
      title: "of Gen Z believe having a strong online presence will be important for future success",
      icon: Smartphone,
    },
    {
      percent: "",
      title: "Small businesses are closing every day because traditional marketing is too expensive",
      icon: Store,
    },
    {
      percent: "",
      title: "Most people discover new spots through social media, not traditional ads",
      icon: Users,
    },
    {
      percent: "",
      title: "Your posts can directly support local businesses while earning rewards and perks",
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
            <p className="text-gray-600 text-[15px] leading-relaxed text-center">
              Have you ever seen one of your favorite local spots suddenly shut down? The truth is, so many small businesses are struggling to survive while big corporate brands dominate with massive marketing budgets. The places that make communities feel unique are disappearing every day.
            </p>
            <p className="text-gray-600 text-[15px] leading-relaxed text-center mt-4">
              But the good news is: you can help with something you already do every day — posting on social media. Gen Z already influences where people eat, shop, and spend just by sharing what they love online.
            </p>
            <p className="text-gray-600 text-[15px] leading-relaxed text-center mt-4 font-medium">
              Viralist helps turn everyday posting into real support for local businesses and real rewards for creators.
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
                    <div className="text-gray-700 text-[15px] font-medium leading-snug">
                      {item.title}
                    </div>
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
