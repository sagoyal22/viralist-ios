import { ArrowLeft, Search } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

const ExploreCategory = () => {
  const navigate = useNavigate();
  const { category } = useParams();

  const categoryName = decodeURIComponent(category || "");

  return (
    <div className="min-h-screen bg-white pb-28 overflow-x-hidden">

      {/* Gradient Header */}
      <div
        className="
          bg-gradient-to-br
          from-purple-600
          via-pink-500
          to-orange-400
          px-5
          pt-16
          pb-7
          rounded-b-[28px]
          shadow-[0_8px_24px_rgba(168,85,247,0.15)]
        "
      >
        {/* Back */}
        <button
          type="button"
          onClick={() => navigate("/explore")}
          className="flex items-center gap-1.5 text-white/85 text-sm font-medium mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Explore
        </button>

        {/* Category Heading */}
        <h1 className="text-[28px] font-bold leading-tight text-white">
          {categoryName}
        </h1>

        <p className="text-white/80 text-[14px] mt-1.5">
          Discover the best {categoryName.toLowerCase()} spots in Madison.
        </p>

        {/* Search */}
        <div className="relative mt-5">
          <Search
            className="
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              w-[18px]
              h-[18px]
              text-white/75
            "
          />

          <input
            type="text"
            placeholder={`Search ${categoryName}...`}
            className="
              w-full
              box-border
              h-11
              rounded-xl
              border
              border-white/20
              bg-white/20
              pl-11
              pr-4
              text-[14px]
              text-white
              placeholder:text-white/65
              outline-none
              backdrop-blur-md
              focus:bg-white/25
              focus:ring-2
              focus:ring-white/30
            "
          />
        </div>
      </div>

      {/* Category Content */}
      <div className="px-5 mt-7">

        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-bold text-black">
            Top {categoryName} spots
          </h2>

          <span className="text-xs text-gray-400">
            Madison
          </span>
        </div>

        <p className="text-sm text-gray-500 mt-1">
          Community favorites near you.
        </p>

        {/* Placeholder */}
        <div className="mt-6 rounded-2xl border border-purple-100 bg-purple-50/40 p-5">
          <p className="text-sm font-medium text-gray-700">
            {categoryName} businesses will appear here.
          </p>
        </div>

      </div>

    </div>
  );
};

export default ExploreCategory;