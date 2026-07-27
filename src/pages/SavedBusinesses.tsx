import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bookmark, MapPin } from 'lucide-react';
import MobileBottomNavigation from '@/components/MobileBottomNavigation';
import { useSavedBusinesses } from '@/hooks/useSavedBusinesses';

const SavedBusinesses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { savedIds, toggleSaved } = useSavedBusinesses();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    (async () => {
      const { data } = await supabase
        .from('saved_businesses')
        .select('business_id, created_at, businesses(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setRows((data || []).filter((r: any) => r.businesses));
      setLoading(false);
    })();
  }, [user, navigate]);

  // Keep list in sync when a business is unsaved from this page
  const visible = rows.filter((r) => savedIds.has(r.business_id));

  return (
    <div className="min-h-screen bg-background pb-28 sm:pb-8">
      <div className="sm:hidden bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 px-4 pt-12 pb-6 rounded-b-3xl shadow-lg shadow-purple-500/15">
        <h1 className="text-2xl font-bricolage font-bold text-white leading-tight mb-1">
          Saved Businesses
        </h1>
        <p className="text-sm font-bricolage text-white/80">Your bookmarked spots</p>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-12">
        <h1 className="hidden sm:block text-4xl font-bricolage font-semibold text-foreground mb-8">
          Saved Businesses
        </h1>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-purple-500" />
          </div>
        ) : visible.length === 0 ? (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Bookmark className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bricolage font-bold text-foreground mb-3">
                No saved businesses yet
              </h3>
              <p className="text-muted-foreground mb-6 font-bricolage text-sm">
                Tap the bookmark icon on a business to save it for later.
              </p>
              <Button
                onClick={() => navigate('/businesses')}
                className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-6 py-2.5 rounded-full shadow-lg transition-all duration-300 hover:scale-[1.02]"
              >
                Browse Businesses
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}
          >
            {visible.map((row) => {
              const business = row.businesses;
              return (
                <Card
                  key={business.id}
                  onClick={() => navigate(`/business/${business.id}/tasks`)}
                  className="group relative overflow-hidden bg-white border border-black/6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-row sm:flex-col max-w-[380px] mx-auto w-full"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSaved(business.id);
                    }}
                    aria-label="Remove from saved"
                    className="absolute top-2 right-2 z-10 w-9 h-9 min-w-[36px] rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center active:scale-95 transition-transform"
                  >
                    <Bookmark className="w-[18px] h-[18px] text-purple-600" fill="currentColor" />
                  </button>

                  <div className="w-[110px] h-[110px] sm:w-full sm:h-36 lg:h-44 overflow-hidden bg-gray-50 flex-shrink-0 rounded-l-2xl sm:rounded-l-none sm:rounded-t-2xl">
                    {business.logo_url ? (
                      <img
                        src={business.logo_url}
                        alt={`${business.business_name} logo`}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-3xl sm:text-6xl font-bricolage font-bold text-gray-400">
                          {business.business_name.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>

                  <CardContent className="p-2.5 sm:p-4 flex flex-col flex-1 min-w-0 justify-center">
                    <h3 className="font-bricolage font-bold text-[15px] sm:text-xl text-foreground leading-tight truncate pr-8">
                      {business.business_name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1 sm:mt-2 sm:flex-col sm:items-start sm:gap-0">
                      <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bricolage font-medium px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs sm:mb-2 h-5 sm:h-auto">
                        {business.industry}
                      </Badge>
                      <div className="flex items-center text-muted-foreground text-[11px] sm:text-sm font-bricolage min-w-0">
                        <MapPin className="w-3 h-3 mr-0.5 flex-shrink-0" />
                        <span className="truncate">{business.location}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <MobileBottomNavigation />
    </div>
  );
};

export default SavedBusinesses;
