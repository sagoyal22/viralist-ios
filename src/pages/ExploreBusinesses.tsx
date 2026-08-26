import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ApprovedCategory {
    id: string;
    category_name: string;
    note: string | null;
  }

  interface ExploreEvent {
    id: string;
    title: string;
    description: string | null;
    location: string | null;
    city: string;
    event_date: string;
    image_url: string | null;
    external_url: string | null;
    is_active: boolean;
  }

const ExploreBusinesses = () => {
    const navigate = useNavigate();
    const [showAllCategories, setShowAllCategories] = useState(false);
    const [approvedCategories, setApprovedCategories] = useState<ApprovedCategory[]>([]);
    const [events, setEvents] = useState<ExploreEvent[]>([]);

    const [selectedCity, setSelectedCity] = useState(() => {
      return localStorage.getItem("viralist_city") || "Madison, WI";
    });
    
    const [cityMenuOpen, setCityMenuOpen] = useState(false);
    
    const cities = [
      "Madison, WI",
     
    ];
    
    const selectCity = (city: string) => {
      setSelectedCity(city);
      localStorage.setItem("viralist_city", city);
      setCityMenuOpen(false);
    };

    const [categoryModalOpen, setCategoryModalOpen] = useState(false);
    const [categorySuggestion, setCategorySuggestion] = useState("");
    const [categoryNote, setCategoryNote] = useState("");
    const [submittingCategory, setSubmittingCategory] = useState(false);

    const openCategory = (category: string) => {
      navigate(`/explore/category/${encodeURIComponent(category)}`);
    };


    const loadApprovedCategories = async () => {
        const { data, error } = await supabase
          .from("category_requests")
          .select("id, category_name, note")
          .eq("status", "approved")
          .order("created_at", { ascending: true });
      
        if (error) {
          console.error("Failed to load approved categories:", error);
          return;
        }
      
        setApprovedCategories((data as ApprovedCategory[]) || []);
      };
      
      useEffect(() => {
        loadApprovedCategories();
      }, []);

      const loadEvents = async () => {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
      
        const { data, error } = await supabase
          .from("explore_events")
          .select("*")
          .eq("is_active", true)
          .eq("city", selectedCity)
          .gte("event_date", startOfToday.toISOString())
          .order("event_date", { ascending: true });
      
        if (error) {
          console.error("Failed to load events:", error);
          return;
        }
      
        setEvents((data ?? []) as ExploreEvent[]);
      };
      
      useEffect(() => {
        loadEvents();
      }, [selectedCity]);

    // ADD THIS HERE
        const submitCategorySuggestion = async () => {
            if (!categorySuggestion.trim()) {
            toast.error("Please enter a category");
            return;
            }
        
            setSubmittingCategory(true);
        
            const { error } = await supabase
            .from("category_requests")
            .insert({
                category_name: categorySuggestion.trim(),
                note: categoryNote.trim() || null,
                status: "new",
            });
        
            setSubmittingCategory(false);
        
            if (error) {
            console.error(error);
            toast.error("Could not submit category");
            return;
            }
        
            toast.success("Category suggestion submitted!");
        
            setCategorySuggestion("");
            setCategoryNote("");
            setCategoryModalOpen(false);
        };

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
          pt-20
          pb-6
          rounded-b-[28px]
          shadow-[0_8px_24px_rgba(168,85,247,0.15)]
        "
      >
        
        <div className="flex items-start justify-between gap-4">
  <div>
    <h1 className="text-[26px] font-bold leading-tight text-white">
      Explore
    </h1>

    <p className="text-white/80 text-[14px] mt-1.5">
      Discover local spots, rankings, tasks, and rewards.
    </p>
  </div>

  <div className="relative">
    <button
      type="button"
      onClick={() => setCityMenuOpen((prev) => !prev)}
      className="
        rounded-full
        bg-white/20
        border
        border-white/25
        px-3
        py-2
        text-[13px]
        font-semibold
        text-white
        backdrop-blur-md
        whitespace-nowrap
      "
    >
      📍 {selectedCity} ▾
    </button>

    {cityMenuOpen && (
      <div
        className="
          absolute
          right-0
          top-12
          z-50
          w-44
          overflow-hidden
          rounded-2xl
          bg-white
          shadow-xl
          border
          border-gray-100
        "
      >
        {cities.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => selectCity(city)}
            className="
              block
              w-full
              px-4
              py-3
              text-left
              text-sm
              font-medium
              text-gray-800
              border-b
              border-gray-100
              last:border-b-0
              active:bg-purple-50
            "
          >
            {city === selectedCity ? "✓ " : ""}
            {city}
          </button>
        ))}
      </div>
    )}
  </div>
</div>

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
            placeholder="Search businesses, categories, or tasks..."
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

    {/* Explore Content */}
<div className="px-5 mt-7">

{/* Category Header */}
<div className="flex items-center justify-between mb-4">
  <h2 className="text-[18px] font-bold text-black">
    What are you looking for?
  </h2>

  <button
  type="button"
  onClick={() => setShowAllCategories((prev) => !prev)}
  className="text-[13px] font-semibold text-purple-600"
>
  {showAllCategories ? "Show less" : "See all"}
</button>


</div>

{/* Categories */}
<div className="grid grid-cols-2 gap-3">

  <button
    onClick={() => openCategory("Cheap Eats")}
    className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-left transition active:scale-[0.98]"
  >
    <div className="text-2xl mb-2">💸</div>
    <p className="text-[15px] font-semibold text-black">Cheap Eats</p>
    <p className="text-xs text-gray-500 mt-0.5">
      Good food, better prices
    </p>
  </button>

  <button
    onClick={() => openCategory("Brunch")}
    className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-left transition active:scale-[0.98]"
  >
    <div className="text-2xl mb-2">🥞</div>
    <p className="text-[15px] font-semibold text-black">Brunch</p>
    <p className="text-xs text-gray-500 mt-0.5">
      Weekend favorites
    </p>
  </button>

  <button
    onClick={() => openCategory("Dinner")}
    className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-left transition active:scale-[0.98]"
  >
    <div className="text-2xl mb-2">🍝</div>
    <p className="text-[15px] font-semibold text-black">Dinner</p>
    <p className="text-xs text-gray-500 mt-0.5">
      Dinner spots worth trying
    </p>
  </button>

  <button
    onClick={() => openCategory("Going Out")}
    className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-left transition active:scale-[0.98]"
  >
    <div className="text-2xl mb-2">🍸</div>
    <p className="text-[15px] font-semibold text-black">Going Out</p>
    <p className="text-xs text-gray-500 mt-0.5">
      Bars, drinks & nightlife
    </p>
  </button>

  <button
    onClick={() => openCategory("Coffee")}
    className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-left transition active:scale-[0.98]"
  >
    <div className="text-2xl mb-2">☕</div>
    <p className="text-[15px] font-semibold text-black">Coffee</p>
    <p className="text-xs text-gray-500 mt-0.5">
      Cafés & coffee shops
    </p>
  </button>

  <button
    onClick={() => openCategory("Hidden Gems")}
    className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-left transition active:scale-[0.98]"
  >
    <div className="text-2xl mb-2">💎</div>
    <p className="text-[15px] font-semibold text-black">Hidden Gems</p>
    <p className="text-xs text-gray-500 mt-0.5">
      Underrated local spots
    </p>
  </button>

  {/* Admin-approved categories */}
{showAllCategories &&
  approvedCategories.map((category) => (
    <button
      key={category.id}
      onClick={() => openCategory(category.category_name)}
      className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-left transition active:scale-[0.98]"
    >
      <div className="text-2xl mb-2"></div>

      <p className="text-[15px] font-semibold text-black">
        {category.category_name}
      </p>

      <p className="text-xs text-gray-500 mt-0.5">
        {category.note || "Community suggested"}
      </p>
    </button>
  ))}

  {showAllCategories && (
  <button
    onClick={() => openCategory("Things To Do")}
    className="col-span-2 rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-left transition active:scale-[0.98]"
  >
    <div className="text-2xl mb-2">🎟️</div>

    <p className="text-[15px] font-semibold text-black">
      Things To Do
    </p>

    <p className="text-xs text-gray-500 mt-0.5">
      Activities, events & experiences
    </p>
  </button>
)}

</div>




{/* Request Category */}
<div
  className="
    mt-5
    rounded-2xl
    bg-gradient-to-r
    from-purple-100
    via-pink-100
    to-orange-100
    border
    border-purple-100
    p-5
  "
>
  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-600 mb-2">
    Missing something?
  </p>

  <h3 className="text-[18px] font-bold text-black">
    Request a new category 
  </h3>

  <p className="text-sm text-gray-600 mt-1 leading-relaxed">
    Don’t see what you’re looking for? Suggest a category and help shape Viralist.
  </p>

  <button
    type="button"
    onClick={() => setCategoryModalOpen(true)}
    className="
      mt-4
      rounded-full
      bg-white
      px-4
      py-2.5
      text-sm
      font-semibold
      text-purple-600
      shadow-sm
    "
  >
    Suggest a category →
  </button>
</div>

{/* This Weekend */}
{/* This Week */}
{events.length > 0 && (
  <section className="mt-8">
    <div className="flex items-end justify-between mb-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-black">
          This Week
        </p>

        <h2 className="text-[20px] font-bold text-black mt-1">
          What's happening in Madison 
        </h2>
      </div>
    </div>

    <div className="space-y-3">
      {events.map((event) => {
        const eventDate = new Date(event.event_date);

        const weekday = eventDate
          .toLocaleDateString("en-US", { weekday: "short" })
          .toUpperCase();

        const day = eventDate.toLocaleDateString("en-US", {
          day: "2-digit",
        });

        const month = eventDate
          .toLocaleDateString("en-US", { month: "short" })
          .toUpperCase();

        const time = eventDate.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        });

        return (
          <button
            key={event.id}
            type="button"
            onClick={() => {
              if (event.external_url) {
                window.open(event.external_url, "_blank");
              }
            }}
            className="
              w-full
              flex
              items-center
              gap-4
              rounded-2xl
              border
              border-gray-200
              bg-white
              p-3
              text-left
              shadow-sm
              active:scale-[0.99]
              transition
            "
          >
            {/* Date card */}
            <div
              className="
                w-[70px]
                h-[88px]
                shrink-0
                rounded-2xl
                bg-gray-50
                border
                border-gray-100
                flex
                flex-col
                items-center
                justify-center
              "
            >
              <span className="text-[11px] font-bold text-black">
                {weekday}
              </span>

              <span className="text-[30px] leading-none font-black text-black my-1">
                {day}
              </span>

              <span className="text-[11px] font-bold text-black">
                {month}
              </span>
            </div>

            {/* Event info */}
            <div className="flex-1 min-w-0">
              <h3 className="text-[16px] font-bold text-black leading-tight">
                {event.title}
              </h3>

              {event.location && (
                <p className="mt-1.5 text-[13px] text-black truncate">
                  📍 {event.location}
                </p>
              )}

              <p className="mt-1 text-[13px] text-black">
                🕒 {time}
              </p>

              {event.description && (
                <p className="mt-1.5 text-[12px] text-black line-clamp-1">
                  {event.description}
                </p>
              )}
            </div>

            {/* Arrow */}
            <div className="shrink-0 px-1">
              <span className="text-[26px] leading-none text-black">
                ›
              </span>
            </div>
          </button>
        );
      })}
    </div>
  </section>
)}


{/* Category Suggestion Modal */}
{categoryModalOpen && (
  <div
    className="fixed inset-0 z-[100] bg-black/40 flex items-end sm:items-center justify-center"
    onClick={() => setCategoryModalOpen(false)}
  >
    <div
  className="
    w-full
    sm:max-w-md
    bg-white
    rounded-t-[28px]
    sm:rounded-[28px]
    p-5
    pb-[calc(110px+env(safe-area-inset-bottom))]
    shadow-xl
    max-h-[88vh]
    overflow-y-auto
  "
  onClick={(e) => e.stopPropagation()}
>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-600">
            Help shape Viralist
          </p>

          <h2 className="text-xl font-bold text-black mt-1">
            Suggest a category 
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            What should people be able to discover?
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCategoryModalOpen(false)}
          className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"
        >
          ✕
        </button>
      </div>

      <div className="mt-5">
        <label className="text-sm font-semibold text-gray-800">
          Category name
        </label>

        <input
          value={categorySuggestion}
          onChange={(e) => setCategorySuggestion(e.target.value)}
          placeholder="e.g. Date Night"
          className="
            mt-2
            w-full
            h-12
            rounded-xl
            border
            border-gray-200
            px-4
            text-base
            outline-none
            focus:ring-2
            focus:ring-purple-300
          "
        />
      </div>

      <div className="mt-4">
        <label className="text-sm font-semibold text-gray-800">
          Why should we add it?
          <span className="font-normal text-gray-400"> Optional</span>
        </label>

        <textarea
          value={categoryNote}
          onChange={(e) => setCategoryNote(e.target.value)}
          placeholder="Tell us what you'd want to find..."
          rows={3}
          className="
            mt-2
            w-full
            rounded-xl
            border
            border-gray-200
            p-4
            text-base
            outline-none
            resize-none
            focus:ring-2
            focus:ring-purple-300
          "
        />
      </div>

    <button
        type="button"
        onClick={submitCategorySuggestion}
        disabled={submittingCategory}
        className="
            sticky
            bottom-0
            mt-5
            w-full
            h-12
            rounded-full
            bg-gradient-to-r
            from-purple-500
            via-pink-500
            to-orange-400
            text-white
            font-semibold
            shadow-lg
            disabled:opacity-50
        "
        >

        {submittingCategory ? "Submitting..." : "Submit suggestion"}
      </button>
    </div>
  </div>
)}

</div>

    </div>
  );
};

export default ExploreBusinesses;