import { Search } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";


import {
  ChevronRight,
  Heart,
  Send,
} from "lucide-react";

const placeholderPlaces = [
  {
    name: "Short Stack Eatery",
    votes: 1248,
    recommend: 92,
    emoji: "🥞",
  },
  {
    name: "Marigold Kitchen",
    votes: 1072,
    recommend: 89,
    emoji: "🍳",
  },
  {
    name: "Mickies Dairy Bar",
    votes: 972,
    recommend: 86,
    emoji: "🥪",
  },
  {
    name: "Ancora Cafe",
    votes: 713,
    recommend: 82,
    emoji: "☕",
  },
  {
    name: "Café Hollander",
    votes: 642,
    recommend: 79,
    emoji: "🍽️",
  },
];

const placeholderComments = [
  {
    name: "Maya",
    time: "2h",
    comment: "Marigold should absolutely be #1 😭",
    likes: 24,
  },
  {
    name: "Sarah",
    time: "4h",
    comment: "Ancora is so underrated.",
    likes: 17,
  },
];

const businessSuggestions = [
  "Mickies Dairy Bar",
  "Short Stack Eatery",
  "Marigold Kitchen",
  "Ancora Cafe",
  "Café Hollander",
  "The Old Fashioned",
  "Lucille",
  "Settle Down Tavern",
  "Ian's Pizza",
  "Dotty Dumpling's Dowry",
];


interface LeaderboardPlace {
  place_id: string;
  name: string;
  total_points: number;
  ranking_count: number;
  first_place_count: number;

}

interface CategoryComment {
  id: string;
  category: string;
  content: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  parent_comment_id: string | null;
}


interface CommentProfile {
  user_id: string;
  full_name: string | null;
  username: string | null;
  viral_username: string | null;
  profile_image_url: string | null;
}

const ExploreCategory = () => {

  const navigate = useNavigate();
  const { category } = useParams();
  const { user } = useAuth();

  const categoryName = decodeURIComponent(category || "");

  const selectedCity =
  localStorage.getItem("viralist_city") || "Madison, WI";

  const [rankingOpen, setRankingOpen] = useState(false);

  const [activeRankingField, setActiveRankingField] = useState<
  "first" | "second" | "third" | null
>(null);

const [topThree, setTopThree] = useState({
  first: "",
  second: "",
  third: "",
});

const [placeSuggestions, setPlaceSuggestions] = useState<string[]>(
  businessSuggestions
);

const [leaderboard, setLeaderboard] = useState<LeaderboardPlace[]>([]);
const [leaderboardLoading, setLeaderboardLoading] = useState(true);
const [totalRankings, setTotalRankings] = useState(0);
const [placePhotos, setPlacePhotos] = useState<Record<string, string>>({});

const [comments, setComments] = useState<CategoryComment[]>([]);
const [commentLikes, setCommentLikes] = useState<
  Record<string, { count: number; likedByMe: boolean }>
>({});

const [commentText, setCommentText] = useState("");
const [commentsLoading, setCommentsLoading] = useState(true);
const [postingComment, setPostingComment] = useState(false);
const [showAllComments, setShowAllComments] = useState(false);

const [replyingTo, setReplyingTo] = useState<{
  id: string;
  name: string;
} | null>(null);

const [commentProfiles, setCommentProfiles] = useState<
    Record<string, CommentProfile>
  >({});

useEffect(() => {
  const loadPlaceSuggestions = async () => {
    const { data, error } = await supabase
      .from("explore_places")
      .select("name")
      .eq("city", selectedCity)
      .order("name");

    if (error) {
      console.error("Could not load Explore places:", error);
      return;
    }

    const databaseNames = (data ?? []).map((place) => place.name);

    const combined = [
      ...businessSuggestions,
      ...databaseNames,
    ];

    const unique = Array.from(
      new Map(
        combined.map((name) => [
          name.trim().toLowerCase(),
          name.trim(),
        ])
      ).values()
    );

    setPlaceSuggestions(unique);
  };

  loadPlaceSuggestions();
}, []);

const loadPlacePhotos = async (places: LeaderboardPlace[]) => {
  const entries = await Promise.all(
    places.slice(0, 5).map(async (place) => {
      try {
        const { data, error } = await supabase.functions.invoke("place-photo", {
          body: {
            name: place.name,
            city: selectedCity,
            explore_place_id: place.place_id,
          },
        });

        if (error || !data?.photo_url) {
          console.error("Failed to load photo for:", place.name, error);
          return [place.place_id, ""] as const;
        }

        return [place.place_id, data.photo_url] as const;
      } catch (error) {
        console.error("Failed to load photo for:", place.name, error);
        return [place.place_id, ""] as const;
      }
    })
  );

  setPlacePhotos(Object.fromEntries(entries));
};

const loadLeaderboard = async () => {
  if (!categoryName) return;

  setLeaderboardLoading(true);

  const { data, error } = await supabase.rpc(
    "get_category_leaderboard",
    {
      category_name: categoryName,
    }
  );

  if (error) {
    console.error("Failed to load leaderboard:", error);
    setLeaderboardLoading(false);
    return;
  }

  const places = (data ?? []) as LeaderboardPlace[];

  setLeaderboard(places);
  await loadPlacePhotos(places);


  const { data: voterCount, error: voterCountError } = await supabase.rpc(
    "get_category_voter_count",
    {
      category_name: categoryName,
    }
  );
  
  if (voterCountError) {
    console.error("Failed to load voter count:", voterCountError);
  } else {
    setTotalRankings(Number(voterCount ?? 0));
  }



  setLeaderboardLoading(false);
};

useEffect(() => {
  loadLeaderboard();
}, [categoryName, user?.id]);

const loadComments = async () => {
  if (!categoryName) return;

  setCommentsLoading(true);

  const { data: commentData, error: commentsError } = await supabase
    .from("category_comments")
    .select("*")
    .eq("category", categoryName)
    .order("created_at", { ascending: false });

  if (commentsError) {
    console.error("Failed to load comments:", commentsError);
    setCommentsLoading(false);
    return;
  }

  const loadedComments = commentData ?? [];
  setComments(loadedComments);

  const userIds = [
    ...new Set(loadedComments.map((comment) => comment.user_id)),
  ];

  if (userIds.length > 0) {
   
    const { data: profiles, error: profilesError } = await supabase.rpc(
      "get_public_influencer_profiles",
      {
        user_ids: userIds,
      }
    );

    if (profilesError) {
      console.error("Failed to load commenter profiles:", profilesError);
    } else {
      const profileMap = Object.fromEntries(
        (profiles ?? []).map((profile) => [
          profile.user_id,
          profile as CommentProfile,
        ])
      );

      setCommentProfiles(profileMap);
    }
  } else {
    setCommentProfiles({});
  }

  setCommentsLoading(false);
};

const loadCommentLikes = async () => {
  if (!user) {
    setCommentLikes({});
    return;
  }

  const { data, error } = await supabase
    .from("category_comment_likes")
    .select("comment_id, user_id");

  if (error) {
    console.error("Failed to load comment likes:", error);
    return;
  }

  const likesMap: Record<
    string,
    { count: number; likedByMe: boolean }
  > = {};

  (data ?? []).forEach((like) => {
    if (!likesMap[like.comment_id]) {
      likesMap[like.comment_id] = {
        count: 0,
        likedByMe: false,
      };
    }

    likesMap[like.comment_id].count += 1;

    if (like.user_id === user.id) {
      likesMap[like.comment_id].likedByMe = true;
    }
  });

  setCommentLikes(likesMap);
};

useEffect(() => {
  loadComments();
}, [categoryName]);

useEffect(() => {
  loadCommentLikes();
}, [user, comments]);


const handleToggleLike = async (commentId: string) => {
  if (!user) {
    alert("Please sign in to like comments.");
    return;
  }

  const current = commentLikes[commentId] ?? {
    count: 0,
    likedByMe: false,
  };

  // Optimistic UI update
  setCommentLikes((prev) => ({
    ...prev,
    [commentId]: {
      count: current.likedByMe
        ? Math.max(0, current.count - 1)
        : current.count + 1,
      likedByMe: !current.likedByMe,
    },
  }));

  if (current.likedByMe) {
    const { error } = await supabase
      .from("category_comment_likes")
      .delete()
      .eq("comment_id", commentId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Failed to unlike comment:", error);
      await loadCommentLikes();
    }
  } else {
    const { error } = await supabase
      .from("category_comment_likes")
      .insert({
        comment_id: commentId,
        user_id: user.id,
      });

    if (error) {
      console.error("Failed to like comment:", error);
      await loadCommentLikes();
    }
  }
};

const handlePostComment = async () => {
  if (!user) {
    alert("Please sign in to join the discussion.");
    return;
  }

  const content = commentText.trim();

  if (!content || postingComment) return;

  setPostingComment(true);

  const { data, error } = await supabase
    .from("category_comments")
    .insert({
      category: categoryName,
      content,
      user_id: user.id,
      parent_comment_id: replyingTo?.id ?? null,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to post comment:", error);
    alert("Could not post your comment.");
    setPostingComment(false);
    return;
  }

  setComments((current) => [data, ...current]);
  setCommentText("");
  setReplyingTo(null);
  setPostingComment(false);
  await loadComments();
  
};


const handleRankingChange = (
  position: "first" | "second" | "third",
  value: string
) => {
  setTopThree((prev) => ({
    ...prev,
    [position]: value,
  }));
};

const getSuggestions = (
  field: "first" | "second" | "third"
) => {
  const value = topThree[field].trim().toLowerCase();

  if (!value) return [];

  return placeSuggestions
    .filter((business) =>
      business.toLowerCase().includes(value)
    )
    .filter((business) => {
      return !Object.entries(topThree).some(
        ([key, selected]) =>
          key !== field &&
          selected.toLowerCase() === business.toLowerCase()
      );
    })
    .slice(0, 4);
};

const handleSubmitRanking = async () => {
  if (!user) return;

  const first = topThree.first.trim();
  const second = topThree.second.trim();
  const third = topThree.third.trim();

  if (!first || !second || !third) return;

  const normalized = [
    first.toLowerCase(),
    second.toLowerCase(),
    third.toLowerCase(),
  ];

  if (new Set(normalized).size !== 3) {
    alert("Please choose 3 different businesses.");
    return;
  }

  try {
    // 1. Create/reuse Explore places
    const placeNames = [first, second, third];

    const placeIds: string[] = [];

    for (const name of placeNames) {
    
      const cleanName = name.trim();

      const { data: existingPlace } = await supabase
        .from("explore_places")
        .select("id, name")
        .ilike("name", cleanName)
        .eq("city", selectedCity)
        .maybeSingle();


      if (existingPlace) {
        placeIds.push(existingPlace.id);
      } else {
        const { data: newPlace, error: placeError } = await supabase
          .from("explore_places")
          .insert({
            name: cleanName,
            city: selectedCity,
          })

          .select("id")
          .single();

        if (placeError) throw placeError;

        placeIds.push(newPlace.id);
      }
    }

    // 2. Create or update this user's category ranking
    const { data: ranking, error: rankingError } = await supabase
      .from("category_rankings")
      .upsert(
        {
          user_id: user.id,
          category: categoryName,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,category",
        }
      )
      .select("id")
      .single();

    if (rankingError) throw rankingError;

    // 3. Remove their old Top 3
    const { error: deleteError } = await supabase
      .from("category_ranking_items")
      .delete()
      .eq("ranking_id", ranking.id);

    if (deleteError) throw deleteError;

    // 4. Save new #1 / #2 / #3
    const { error: itemsError } = await supabase
      .from("category_ranking_items")
      .insert([
        {
          ranking_id: ranking.id,
          place_id: placeIds[0],
          position: 1,
        },
        {
          ranking_id: ranking.id,
          place_id: placeIds[1],
          position: 2,
        },
        {
          ranking_id: ranking.id,
          place_id: placeIds[2],
          position: 3,
        },
      ]);

    if (itemsError) throw itemsError;

    console.log("Ranking saved!");

    await loadLeaderboard();


setTopThree({
  first: "",
  second: "",
  third: "",
});

setActiveRankingField(null);
setRankingOpen(false);

alert("Your ranking was submitted! 🎉");


  } catch (error) {
    console.error("Failed to save ranking:", error);
    alert("Could not save your ranking.");
  }
};



    const topLevelComments = comments.filter(
      (comment) => comment.parent_comment_id === null
    );

    const openPlaceInMaps = (placeName: string) => {
      const query = encodeURIComponent(`${placeName} ${selectedCity}`);
    
      const isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent);
    
      if (isIOS) {
        window.location.href = `https://maps.apple.com/?q=${query}`;
      } else {
        window.open(
          `https://www.google.com/maps/search/?api=1&query=${query}`,
          "_blank"
        );
      }
    };

  return (
    <div className="min-h-screen bg-white pb-6 overflow-x-hidden">
      {/* Gradient Header */}
      <div
        className="
          bg-gradient-to-br
          from-purple-600
          via-pink-500
          to-orange-400
          px-5
          pt-14
          pb-7
          rounded-b-[28px]
          shadow-[0_8px_24px_rgba(168,85,247,0.15)]
        "
      >

        {/* Category Heading */}
        <h1 className="text-[28px] font-bold leading-tight text-white">
          {categoryName}
        </h1>

        <p className="text-white/80 text-[14px] mt-1.5">
          Discover the best {categoryName.toLowerCase()} spots in {selectedCity}.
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
              text-[16px]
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

{/* Ranking Header */}
<div className="flex items-center justify-between mb-4">
  <div>
    <p className="text-[11px] uppercase tracking-[0.15em] font-semibold text-purple-600">
      Community ranking
    </p>

    <h2 className="text-[20px] font-bold text-black mt-1">
      Top {categoryName} spots
    </h2>
  </div>

  <div className="text-right">
    <p className="text-sm font-semibold text-gray-800">
    {totalRankings} {totalRankings === 1 ? "local" : "locals"}
    </p>

    <p className="text-[11px] text-gray-400">
      voted
    </p>
  </div>
</div>

{/* Top 5 */}
<div
  className="
    rounded-[24px]
    overflow-hidden
    bg-gradient-to-br
    from-purple-600
    via-pink-500
    to-orange-400
    shadow-[0_12px_32px_rgba(168,85,247,0.20)]
  "
>
  {leaderboardLoading ? (
    <div className="px-5 py-8 text-center text-sm text-white/80">
      Loading community rankings...
    </div>
  ) : leaderboard.length === 0 ? (
    <div className="px-5 py-8 text-center">
      <p className="text-base font-semibold text-white">
        No rankings yet
      </p>
      <p className="mt-1 text-sm text-white/75">
        Be the first local to rank your Top 3.
      </p>
    </div>
  ) : (
    leaderboard.slice(0, 5).map((place, index) => (
      <button
        key={place.place_id}
        onClick={() => openPlaceInMaps(place.name)}
        type="button"
        className="
          w-full
          flex
          items-center
          gap-3
          px-3.5
          py-4
          border-b
          last:border-b-0
          border-white/20
          text-left
          active:bg-white/10
        "
      >
        {/* Rank */}
        <div
          className={`
            w-8
            h-8
            rounded-full
            flex
            items-center
            justify-center
            text-sm
            font-bold
            shrink-0
            ${
              index === 0
                ? "bg-white text-purple-600"
                : "bg-white/20 text-white"
            }
          `}
        >
          {index + 1}
        </div>

        {/* Place photo */}
        <div className="w-11 h-11 rounded-xl overflow-hidden bg-white/20 shrink-0">
          {placePhotos[place.place_id] ? (
            <img
              src={placePhotos[place.place_id]}
              alt={place.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-lg">
              📍
            </div>
          )}
        </div>

        {/* Place */}
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold text-white truncate">
            {place.name}
          </p>
          <p className="text-[11px] font-medium text-white/80 mt-1">
              Ranked by {place.ranking_count}{" "}
              {place.ranking_count === 1 ? "local" : "locals"}
            </p>
        </div>

        {/* Points */}
        <div className="text-right shrink-0">
          <p className="text-[13px] font-semibold text-white">
            {place.total_points}
          </p>

          <p className="text-[10px] text-white/70">
            points
          </p>
        </div>

        <ChevronRight className="w-4 h-4 text-white/80 shrink-0" />
      </button>
    ))
  )}
</div>

{/* Rank Top 3 CTA */}
<div
  className="
    mt-5
    rounded-[24px]
    bg-gradient-to-r
    from-purple-600
    via-pink-500
    to-orange-400
    p-[1px]
    shadow-[0_10px_28px_rgba(168,85,247,0.18)]
  "
>
  <div className="rounded-[23px] bg-white p-5">
    <div className="flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center text-3xl shrink-0">
        🏆
      </div>

      <div className="flex-1">
        <p className="text-[18px] font-bold text-gray-900">
          Think they’re wrong?
        </p>

        <p className="text-sm text-gray-500 mt-1">
          Rank your Top 3 and help shape the community leaderboard.
        </p>
      </div>
    </div>

    <button
      type="button"
      onClick={() => setRankingOpen(true)}
      className="
        mt-4
        w-full
        rounded-2xl
        bg-gradient-to-r
        from-purple-600
        via-pink-500
        to-orange-400
        py-3.5
        text-[15px]
        font-bold
        text-white
        shadow-md
        active:scale-[0.98]
        transition
      "
    >
      Rank Your Top 3
    </button>
  </div>
</div>

{/* Discussion */}
<div className="mt-7">
  <div className="flex items-center justify-between mb-4">
    <h2 className="text-[18px] font-bold text-black">
      What people are saying
    </h2>

    {topLevelComments.length > 4 && (
  <button
    type="button"
    onClick={() => setShowAllComments((prev) => !prev)}
    className="text-xs font-semibold text-purple-600"
  >
    {showAllComments ? "Show less" : "See all"}
  </button>
)}
  </div>

  <div className="space-y-4">

 
  {commentsLoading ? (
    <p className="text-sm text-gray-400">
      Loading comments...
    </p>
  ) : comments.length === 0 ? (
    <div className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-5">
      <p className="text-sm font-semibold text-gray-800">
        No comments yet
      </p>

      <p className="mt-1 text-sm text-gray-500">
        Be the first to share your take.
      </p>
    </div>
  ) : (
    
    (showAllComments ? topLevelComments : topLevelComments.slice(0, 4)).map((comment) => {
      const profile = commentProfiles[comment.user_id];
    
      const displayName =
        profile?.full_name ||
        profile?.viral_username ||
        profile?.username ||
        "Viralist user";
    
        const replies = comments.filter(
          (reply) => reply.parent_comment_id === comment.id
        );
        
      return (
     
        <div key={comment.id}>
  <div className="flex gap-3">
        
      
      <div
        className="
          w-9
          h-9
          rounded-full
          overflow-hidden
          bg-gradient-to-br
          from-purple-200
          to-pink-200
          flex
          items-center
          justify-center
          text-sm
          font-semibold
          text-purple-700
          shrink-0
        "
      >
        {profile?.profile_image_url ? (
          <img
            src={profile.profile_image_url}
            alt={displayName}
            className="w-full h-full object-cover"
          />
        ) : (
          displayName.charAt(0).toUpperCase()
        )}
      </div>

        <div className="flex-1">
          <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-gray-900">
              {displayName}
              </p>

                  <span className="text-[11px] text-gray-400">
              {new Date(comment.created_at).toLocaleDateString()}
            </span>
          </div>

          <p className="text-sm text-gray-700 mt-1">
            {comment.content}
          </p>

          <div className="flex items-center gap-4 mt-2">
          <button
            type="button"
            onClick={() => handleToggleLike(comment.id)}
            className="text-xs text-red-500 font-medium flex items-center gap-1"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                commentLikes[comment.id]?.likedByMe
                  ? "fill-red-500 text-red-500"
                  : "text-red-500"
              }`}
            />

            {commentLikes[comment.id]?.count ?? 0}
          </button>

           
          <button
              type="button"
              onClick={() =>
                setReplyingTo({
                  id: comment.id,
                  name: displayName,
                })
              }
              className="text-xs text-gray-500"
            >
              Reply
            </button>
            </div>
        </div>
      </div>

      {/* Replies underneath this comment */}
      {replies.length > 0 && (
        <div className="ml-12 mt-3 space-y-3 border-l-2 border-purple-100 pl-4">
          {replies.map((reply) => {
            const replyProfile = commentProfiles[reply.user_id];

            const replyDisplayName =
              replyProfile?.full_name ||
              replyProfile?.viral_username ||
              replyProfile?.username ||
              "Viralist user";

            return (
              <div key={reply.id} className="flex gap-2.5">
                <div
                  className="
                    w-7
                    h-7
                    rounded-full
                    overflow-hidden
                    bg-gradient-to-br
                    from-purple-200
                    to-pink-200
                    flex
                    items-center
                    justify-center
                    text-[11px]
                    font-semibold
                    text-purple-700
                    shrink-0
                  "
                >
                  {replyProfile?.profile_image_url ? (
                    <img
                      src={replyProfile.profile_image_url}
                      alt={replyDisplayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    replyDisplayName.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-gray-900">
                      {replyDisplayName}
                    </p>

                    <span className="text-[10px] text-gray-400">
                      {new Date(reply.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-gray-700">
                    {reply.content}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleToggleLike(reply.id)}
                    className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-500"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        commentLikes[reply.id]?.likedByMe
                          ? "fill-red-500 text-red-500"
                          : "text-red-500"
                      }`}
                    />

                    {commentLikes[reply.id]?.count ?? 0}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
  })
)}
</div>
  </div>

</div>


{replyingTo && (
  <div className="px-5 mt-4">
    <div className="flex items-center justify-between rounded-xl bg-purple-50 px-3 py-2">
      <span className="text-xs font-medium text-purple-700">
        Replying to {replyingTo.name}
      </span>

      <button
        type="button"
        onClick={() => setReplyingTo(null)}
        className="text-xs font-semibold text-purple-600"
      >
        Cancel
      </button>
    </div>
  </div>
)}

{/* Comment composer */}
<div className="px-5 mt-7 mb-6">
  <div
    className="
      flex
      items-center
      gap-2
      rounded-full
      border
      border-gray-200
      bg-white
      px-4
      py-3
      shadow-[0_8px_24px_rgba(0,0,0,0.08)]
    "
  >
    <input
  type="text"
  value={commentText}
  onChange={(e) => setCommentText(e.target.value)}
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      handlePostComment();
    }
  }}
  
  placeholder={
    replyingTo
      ? `Reply to ${replyingTo.name}...`
      : "Add your take..."
  }
      className="
        flex-1
        min-w-0
        bg-transparent
        text-[16px]
        text-gray-800
        placeholder:text-gray-400
        outline-none
      "
    />

<button
  type="button"
  onClick={handlePostComment}
  disabled={!commentText.trim() || postingComment}
      className="
        flex
        items-center
        gap-1
        text-[15px]
        font-semibold
        text-purple-600
        shrink-0
      "
    >
      {postingComment ? "Posting..." : "Post"}
      <Send className="w-4 h-4" />
    </button>
  </div>
</div>

{/* Rank Top 3 Modal */}
{rankingOpen && (
  <div className="fixed inset-0 z-[100] flex items-end justify-center">

    {/* Background overlay */}
    <button
      type="button"
      aria-label="Close ranking"
      onClick={() => setRankingOpen(false)}
      className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
    />

    {/* Bottom Sheet */}
    <div
      className="
        relative
        w-full
        max-w-[520px]
        rounded-t-[30px]
        bg-white
        px-5
        pt-3
        pb-[calc(env(safe-area-inset-bottom)+28px)]
        shadow-2xl
      "
    >
      {/* Handle */}
      <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-200" />

      {/* Header */}
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-purple-600">
          Your Ranking
        </p>

        <h2 className="mt-1 text-[24px] font-bold text-gray-900">
          Your Top 3 {categoryName}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
        What are your favorite spots in {selectedCity}?
        </p>
      </div>

      {/* #1 */}
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-xl">🥇</span>

          <span className="text-sm font-bold text-gray-900">
            Your #1
          </span>

          <span className="text-xs text-purple-500">
            Favorite
          </span>
        </div>

        <div className="relative">
  <input
    type="text"
    value={topThree.first}
    onFocus={() => setActiveRankingField("first")}
    onChange={(e) => {
      handleRankingChange("first", e.target.value);
      setActiveRankingField("first");
    }}
    placeholder="Search or enter a business..."
    autoComplete="off"
    className="
      h-14
      w-full
      rounded-2xl
      border
      border-purple-200
      bg-purple-50/40
      px-4
      text-[16px]
      text-gray-900
      outline-none
      placeholder:text-gray-400
      focus:border-purple-500
      focus:ring-2
      focus:ring-purple-100
    "
  />

  {activeRankingField === "first" &&
    getSuggestions("first").length > 0 && (
      <div
        className="
          absolute
          left-0
          right-0
          top-[60px]
          z-20
          overflow-hidden
          rounded-2xl
          border
          border-gray-200
          bg-white
          shadow-xl
        "
      >
        {getSuggestions("first").map((business) => (
          <button
            key={business}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              handleRankingChange("first", business);
              setActiveRankingField(null);
            }}
            className="
              block
              w-full
              border-b
              border-gray-100
              px-4
              py-3
              text-left
              text-sm
              font-medium
              text-gray-800
              last:border-b-0
              active:bg-purple-50
            "
          >
            {business}
          </button>
        ))}
      </div>
    )}
</div>
      </div>

      {/* #2 */}
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-xl">🥈</span>

          <span className="text-sm font-bold text-gray-900">
            Your #2
          </span>
        </div>

        <div className="relative">
  <input
    type="text"
    value={topThree.second}
    onFocus={() => setActiveRankingField("second")}
    onChange={(e) => {
      handleRankingChange("second", e.target.value);
      setActiveRankingField("second");
    }}
    placeholder="Search or enter a business..."
    autoComplete="off"
    className="
      h-14
      w-full
      rounded-2xl
      border
      border-gray-200
      bg-gray-50
      px-4
      text-[16px]
      text-gray-900
      outline-none
      placeholder:text-gray-400
      focus:border-purple-500
      focus:ring-2
      focus:ring-purple-100
    "
  />

  {activeRankingField === "second" &&
    getSuggestions("second").length > 0 && (
      <div className="absolute left-0 right-0 top-[60px] z-30 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        {getSuggestions("second").map((business) => (
          <button
            key={business}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              handleRankingChange("second", business);
              setActiveRankingField(null);
            }}
            className="block w-full border-b border-gray-100 px-4 py-3 text-left text-sm font-medium text-gray-800 last:border-b-0 active:bg-purple-50"
          >
            {business}
          </button>
        ))}
      </div>
    )}
</div>
      </div>

      {/* #3 */}
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-xl">🥉</span>

          <span className="text-sm font-bold text-gray-900">
            Your #3
          </span>
        </div>

        <div className="relative">
  <input
    type="text"
    value={topThree.third}
    onFocus={() => setActiveRankingField("third")}
    onChange={(e) => {
      handleRankingChange("third", e.target.value);
      setActiveRankingField("third");
    }}
    placeholder="Search or enter a business..."
    autoComplete="off"
    className="
      h-14
      w-full
      rounded-2xl
      border
      border-gray-200
      bg-gray-50
      px-4
      text-[16px]
      text-gray-900
      outline-none
      placeholder:text-gray-400
      focus:border-purple-500
      focus:ring-2
      focus:ring-purple-100
    "
  />

  {activeRankingField === "third" &&
    getSuggestions("third").length > 0 && (
      <div className="absolute left-0 right-0 top-[60px] z-30 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        {getSuggestions("third").map((business) => (
          <button
            key={business}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              handleRankingChange("third", business);
              setActiveRankingField(null);
            }}
            className="block w-full border-b border-gray-100 px-4 py-3 text-left text-sm font-medium text-gray-800 last:border-b-0 active:bg-purple-50"
          >
            {business}
          </button>
        ))}
      </div>
    )}
</div>
      </div>

      {/* Submit */}
      <button
        type="button"
        onClick={handleSubmitRanking}
        disabled={
          !topThree.first.trim() ||
          !topThree.second.trim() ||
          !topThree.third.trim()
        }
        className="
          w-full
          rounded-2xl
          bg-gradient-to-r
          from-purple-600
          via-pink-500
          to-orange-400
          py-4
          text-[16px]
          font-bold
          text-white
          shadow-lg
          shadow-purple-500/20
          active:scale-[0.98]
          transition
          disabled:opacity-40
          disabled:cursor-not-allowed
        "
      >
        Submit My Ranking
      </button>

      <p className="mt-3 text-center text-[11px] text-gray-400">
        You can update your ranking later.
      </p>
    </div>
  </div>
)}

    </div>
  );
};

export default ExploreCategory;