import { useNavigate } from "react-router-dom";
import { Heart, MessageCircle } from "lucide-react";

const NativeLanding = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen bg-white flex flex-col overflow-hidden"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      
      {/* Main hero */}
      <div className="flex-1 flex flex-col justify-center px-6">

        {/* TOP ICONS */}
        <div className="relative h-24 mb-7">

          {/* Top left like */}
          <div className="absolute top-2 left-2 bg-gradient-to-r from-orange-400 to-pink-500 text-white px-5 py-3 rounded-2xl shadow-lg font-bold text-lg flex items-center gap-2 animate-float">
            <Heart
              size={22}
              fill="white"
              strokeWidth={0}
            />
            <span>1.2k</span>
          </div>

          {/* Top right heart */}
          <div className="absolute top-8 right-2 w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-orange-400 text-white flex items-center justify-center shadow-lg animate-float-slow">
            <Heart
              size={25}
              fill="white"
              strokeWidth={0}
            />
          </div>

        </div>

        {/* MAIN COPY */}
        <div className="text-center">

          <h1 className="font-extrabold tracking-[-0.03em] text-gray-950">

            <span className="block whitespace-nowrap text-[38px] leading-[1.05] animate-fadeInUp">
              Post what you love.
            </span>

            <span className="block mt-2 whitespace-nowrap text-[45px] leading-[1.05] bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent animate-fadeInUp delay-200">
              Get rewarded.
            </span>

          </h1>

          <p className="mt-6 text-[17px] leading-7 text-gray-500 max-w-sm mx-auto ">
            Discover local spots, complete social tasks,
            <br />
            and earn free food, products, experiences,
            <br />
            and rewards.
          </p>

        </div>

        {/* BOTTOM ICONS */}
        <div className="relative h-20 mt-7">

          {/* Bottom left comment */}
          <div className="absolute top-0 left-6 w-[52px] h-[52px] rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-lg animate-float-slow">
            <MessageCircle
              size={25}
              fill="white"
              stroke="white"
              strokeWidth={2}
            />
          </div>

          {/* Bottom right like */}
          <div className="absolute top-3 right-5 bg-gradient-to-r from-pink-500 to-orange-400 text-white px-4 py-2.5 rounded-2xl shadow-lg font-bold text-[17px] flex items-center gap-2  animate-float-slow">
            <Heart
              size={22}
              fill="white"
              strokeWidth={0}
            />
            <span>1.2k</span>
          </div>

        </div>

      </div>

      {/* Bottom actions */}
      <div className="px-6 pb-6 pt-0 -mt-16">

        {/* Sign Up */}
        <button
          onClick={() =>
            navigate("/auth?tab=signup&type=influencer")
          }
          className="w-full rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 text-white font-bold text-lg py-4 shadow-lg"
        >
          Sign Up
        </button>

        {/* Sign In */}
        <button
          onClick={() =>
            navigate("/auth?tab=signin")
          }
          className="w-full mt-3 rounded-full border-2 border-gray-200 bg-white text-gray-900 font-semibold text-lg py-4"
        >
          Sign In
        </button>

        <p className="text-center text-sm text-gray-400 mt-4">
          Free to join • No credit card required
        </p>

      </div>
    </div>
  );
};

export default NativeLanding;