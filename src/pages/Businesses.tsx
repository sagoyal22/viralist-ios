
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, ChevronRight, Building2, User, Search, LogOut } from 'lucide-react';
import { Input } from '@/components/ui/input';

const Businesses = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchBusinesses = async () => {
      const { data, error } = await supabase
        .from('businesses')
        .select(`
          *,
          tasks!inner(id, title, status, reward, description, reward_description)
        `)
        .eq('is_active', true)
        .eq('tasks.status', 'live');

      if (data) {
        setBusinesses(data);
        setFilteredBusinesses(data);
      }
      setLoading(false);
    };

    fetchBusinesses();
  }, [user, navigate]);

  const handleSearch = (query: string) => {
    if (!query.trim()) {
      setFilteredBusinesses(businesses);
      return;
    }

    const filtered = businesses.filter(business =>
      business.business_name.toLowerCase().includes(query.toLowerCase()) ||
      business.location.toLowerCase().includes(query.toLowerCase()) ||
      business.description?.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredBusinesses(filtered);
  };

  const handleClearFilters = () => {
    setFilteredBusinesses(businesses);
  };

  const handleProfileClick = () => {
    navigate('/profile');
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
      navigate('/');
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-purple-500 mx-auto mb-3"></div>
          <p className="font-bricolage font-medium text-gray-600 text-sm">Loading businesses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto pt-8 sm:pt-12">
        {/* Header */}
        <div className="flex items-start justify-between mb-3 sm:mb-12">
          <div className="max-w-4xl">
            <h1 className="text-xl sm:text-4xl md:text-5xl font-bricolage font-semibold text-[#2a2a2a] leading-tight mb-0.5 sm:mb-4">
              Local Businesses
            </h1>
            <p className="text-xs sm:text-lg font-bricolage text-gray-600 leading-snug sm:leading-relaxed">
              Complete fun social media tasks and earn rewards instantly.
            </p>
          </div>
          {/* Desktop buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <Button 
              onClick={handleProfileClick}
              size="sm"
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-6 py-2 text-sm rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02]"
              aria-label="Go to profile"
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button 
              onClick={handleSignOut}
              size="sm"
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-6 py-2 text-sm rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02]"
            >
              Sign Out
            </Button>
          </div>
          {/* Mobile icon buttons */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              onClick={handleProfileClick}
              className="w-9 h-9 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors"
              aria-label="Go to profile"
            >
              <User className="w-4 h-4 text-black/70" />
            </button>
            <button
              onClick={handleSignOut}
              className="w-9 h-9 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4 text-black/70" />
            </button>
          </div>
        </div>

        {/* Search Section */}
        <div className="relative mb-4 sm:mb-12 sticky top-0 z-10 md:static">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 p-1 max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search businesses..."
                className="pl-10 pr-4 py-1.5 sm:py-3 text-sm font-bricolage border-0 bg-transparent focus:ring-2 focus:ring-purple-500 focus:outline-none rounded-lg"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Businesses Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          {filteredBusinesses.map((business) => (
            <Card 
              key={business.id} 
              className="group overflow-hidden bg-white border border-black/6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:border-black/8 flex flex-col max-w-[380px] mx-auto w-full"
            >
              {/* Header Image — shorter on mobile */}
              <div className="w-full h-[120px] sm:h-36 lg:h-44 overflow-hidden bg-white relative">
                {business.logo_url ? (
                  <img 
                    src={business.logo_url} 
                    alt={`${business.business_name} header`} 
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-5xl sm:text-6xl font-bricolage font-bold text-gray-600">
                      {business.business_name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              
              <CardContent className="p-3 sm:p-4 flex flex-col flex-1">
                {/* Business name */}
                <h3 className="font-bricolage font-bold text-base sm:text-xl text-[#2a2a2a] mb-1.5 sm:mb-2 leading-tight">{business.business_name}</h3>

                {/* Category + Location on one row on mobile */}
                <div className="flex items-center flex-wrap gap-1.5 sm:gap-0 sm:flex-col sm:items-start mb-2 sm:mb-3">
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bricolage font-medium px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs sm:mb-2">
                    {business.industry}
                  </Badge>
                  <div className="flex items-center text-gray-500 text-xs sm:text-sm font-bricolage">
                    <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0" />
                    <span className="truncate">{business.location}</span>
                  </div>
                </div>
                
                {business.description && (
                  <p className="text-gray-500 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2 font-bricolage leading-snug sm:leading-relaxed">{business.description}</p>
                )}
                
                {/* Active Tasks — compact pill on mobile, full button on desktop */}
                <div className="mt-auto">
                  <Button 
                    onClick={() => navigate(`/business/${business.id}/tasks`)}
                    className="w-full justify-between bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium text-xs sm:text-sm py-2 sm:py-3 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 h-auto min-h-[44px]"
                    aria-label={`View tasks for ${business.business_name}`}
                  >
                    <span className="font-bold">
                      {`${business.tasks?.length || 0} task${business.tasks?.length !== 1 ? 's' : ''}`}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredBusinesses.length === 0 && businesses.length > 0 && (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bricolage font-bold text-[#2a2a2a] mb-3">No businesses found</h3>
              <p className="text-gray-600 mb-6 font-bricolage text-sm">Try adjusting your search or explore all available businesses</p>
              <Button 
                onClick={handleClearFilters} 
                className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-6 py-2.5 text-base rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}

        {businesses.length === 0 && (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bricolage font-bold text-[#2a2a2a] mb-3">No Active Businesses</h3>
              <p className="text-gray-600 font-bricolage text-sm">Check back soon for new business opportunities!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Businesses;
