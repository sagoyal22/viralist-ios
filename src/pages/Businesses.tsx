
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, ChevronDown, Monitor, Users, Building2, User, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Businesses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Debug log to verify component is loading
  console.log('🏢 Businesses component loaded at:', new Date().toISOString());
  console.log('📋 Businesses data:', businesses.length, 'businesses found');

  useEffect(() => {
    console.log('👤 User:', user ? 'logged in' : 'not logged in');
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchBusinesses = async () => {
      const { data, error } = await supabase
        .from('businesses')
        .select(`
          *,
          tasks!inner(id, title, status, reward, description)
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

  const handleIndustryFilter = (industry: string) => {
    if (!industry) {
      setFilteredBusinesses(businesses);
      return;
    }

    const filtered = businesses.filter(business => 
      business.industry === industry
    );
    setFilteredBusinesses(filtered);
  };

  const handleClearFilters = () => {
    setFilteredBusinesses(businesses);
  };

  const handleViewTasks = (businessId: string) => {
    navigate(`/business/${businessId}/tasks`);
  };

  const handleProfileClick = () => {
    navigate('/profile');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-purple-500 mx-auto mb-4"></div>
          <p className="font-bricolage font-medium text-gray-600">Loading businesses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto pt-16">
        {/* Header - Match Homepage Hero Typography Exactly */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-16">
          <div className="max-w-4xl mb-8 lg:mb-0">
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-7xl font-bricolage font-semibold text-[#2a2a2a] leading-tight mb-6">
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Local</span>{' '}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Businesses</span>
            </h1>
            <p className="text-lg sm:text-xl font-bricolage text-gray-600 leading-relaxed">
              Discover businesses and earn rewards for your content{' '}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent font-semibold">@viral6683</span>
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={handleProfileClick}
              size="lg"
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-10 py-4 text-xl rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02]"
              aria-label="Go to profile"
            >
              <User className="w-5 h-5 mr-2" />
              Profile
            </Button>
            <Button 
              onClick={() => navigate('/auth')}
              size="lg"
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-10 py-4 text-xl rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02]"
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Search Section */}
        <div className="relative mb-16">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-1 max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search businesses by name, location, or industry..."
                className="pl-14 pr-6 py-5 text-lg font-bricolage border-0 bg-transparent focus:ring-2 focus:ring-purple-500 focus:outline-none rounded-xl"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Businesses Grid - Match Homepage Card Spacing */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
          {filteredBusinesses.map((business) => (
            <Card 
              key={business.id} 
              className="group overflow-hidden bg-card border border-black/6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:border-black/10"
            >
              <CardContent className="p-6">
                {/* Business Logo - Much Larger */}
                <div className="flex items-start gap-6 mb-6">
                  {business.logo_url ? (
                    <div className="w-28 h-28 rounded-2xl overflow-hidden bg-muted flex-shrink-0 shadow-sm">
                      <img 
                        src={business.logo_url} 
                        alt={`${business.business_name} logo`} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-28 h-28 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
                      <span className="text-3xl font-bricolage font-bold text-white">
                        {business.business_name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bricolage font-bold text-xl text-[#2a2a2a] mb-3 leading-tight">{business.business_name}</h3>
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white shadow-sm mb-3">
                      <span className="text-sm font-medium">{business.industry}</span>
                    </div>
                    <div className="flex items-center text-gray-600 text-sm font-bricolage">
                      <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{business.location}</span>
                    </div>
                  </div>
                </div>
                
                {business.description && (
                  <p className="text-gray-600 text-sm mb-6 line-clamp-2 font-bricolage leading-relaxed">{business.description}</p>
                )}
                
                {/* Active Tasks Button */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      size="lg"
                      className="w-full justify-between bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium text-base py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                      aria-label={`View ${business.tasks?.length || 0} active tasks for ${business.business_name}`}
                    >
                      <span>{business.tasks?.length || 0} Active Task{business.tasks?.length !== 1 ? 's' : ''}</span>
                      <ChevronDown className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-full min-w-[400px] bg-white border border-gray-200 shadow-2xl z-50 rounded-2xl p-3">
                    {business.tasks && business.tasks.length > 0 ? (
                      business.tasks.map((task: any) => (
                        <DropdownMenuItem 
                          key={task.id}
                          onClick={() => navigate(`/business/${business.id}/task/${task.id}`)}
                          className="cursor-pointer p-6 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 rounded-xl mb-2 transition-colors duration-200"
                          aria-label={`Apply for task: ${task.title}`}
                        >
                          <div className="w-full">
                            <div className="font-bricolage font-bold text-lg text-[#2a2a2a] mb-2">{task.title}</div>
                            <div className="text-sm text-gray-600 mb-4 font-bricolage leading-relaxed">{task.description}</div>
                            <div className="flex items-center justify-between">
                              <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white shadow-sm">
                                <span className="text-sm font-medium">Reward: ${task.reward}</span>
                              </div>
                              <span className="text-sm bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent font-bricolage font-bold">Apply →</span>
                            </div>
                          </div>
                        </DropdownMenuItem>
                      ))
                    ) : (
                      <DropdownMenuItem className="p-6 text-gray-500 font-bricolage text-center rounded-xl">
                        No active tasks available
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredBusinesses.length === 0 && businesses.length > 0 && (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-8">
                <Search className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bricolage font-bold text-[#2a2a2a] mb-4">No businesses found</h3>
              <p className="text-gray-600 mb-8 font-bricolage text-lg">Try adjusting your search or explore all available businesses</p>
              <Button 
                onClick={handleClearFilters} 
                size="lg"
                className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-10 py-4 text-xl rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}

        {businesses.length === 0 && (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-8">
                <Building2 className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bricolage font-bold text-[#2a2a2a] mb-4">No Active Businesses</h3>
              <p className="text-gray-600 font-bricolage text-lg">Check back soon for new business opportunities!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Businesses;
