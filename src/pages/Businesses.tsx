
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-purple-500 mx-auto mb-4"></div>
          <p className="font-bricolage font-medium text-gray-600">Loading businesses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-bricolage font-bold text-[#2a2a2a] mb-3">
              Local <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Businesses</span>
            </h1>
            <p className="text-xl font-bricolage text-gray-600">Discover businesses and earn rewards for your content <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent font-semibold">@viral6683</span></p>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={handleProfileClick}
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 shadow-sm font-bricolage font-medium transition-all hover:shadow-md"
            >
              <User className="w-4 h-4 mr-2" />
              <span>Profile</span>
            </Button>
            <Button 
              onClick={() => navigate('/auth')}
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-bricolage font-medium shadow-lg hover:shadow-xl transition-all"
            >
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-12">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search businesses by name, location, or industry..."
                className="pl-12 pr-4 py-4 text-lg font-bricolage border-0 bg-transparent focus:ring-0 focus:outline-none"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Businesses Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredBusinesses.map((business) => (
            <Card key={business.id} className="overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-2 bg-white border border-gray-200 rounded-2xl">
              <CardContent className="p-8">
                <div className="flex items-start space-x-6 mb-6">
                  {business.logo_url ? (
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-50 flex-shrink-0">
                      <img 
                        src={business.logo_url} 
                        alt={`${business.business_name} logo`} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-20 gradient-primary rounded-2xl flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl font-bricolage font-bold text-white">
                        {business.business_name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bricolage font-bold text-xl text-[#2a2a2a] mb-3 leading-tight">{business.business_name}</h3>
                    <Badge 
                      className="mb-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bricolage font-medium px-3 py-1"
                    >
                      {business.industry}
                    </Badge>
                    <div className="flex items-center text-gray-600 text-sm font-bricolage">
                      <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{business.location}</span>
                    </div>
                  </div>
                </div>
                
                {business.description && (
                  <p className="text-gray-600 text-base mb-6 line-clamp-2 font-bricolage leading-relaxed">{business.description}</p>
                )}
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      className="w-full justify-between bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 border border-gray-200 text-gray-700 font-bricolage font-semibold text-base py-4 rounded-xl shadow-sm hover:shadow-md transition-all"
                    >
                      <span>{business.tasks?.length || 0} Active Task{business.tasks?.length !== 1 ? 's' : ''}</span>
                      <ChevronDown className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-full min-w-[350px] bg-white/95 backdrop-blur-sm border border-gray-200 shadow-2xl z-50 rounded-2xl p-2">
                    {business.tasks && business.tasks.length > 0 ? (
                      business.tasks.map((task: any) => (
                        <DropdownMenuItem 
                          key={task.id}
                          onClick={() => navigate(`/business/${business.id}/task/${task.id}`)}
                          className="cursor-pointer p-6 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 rounded-xl mb-2 transition-all"
                        >
                          <div className="w-full">
                            <div className="font-bricolage font-bold text-lg text-[#2a2a2a] mb-2">{task.title}</div>
                            <div className="text-sm text-gray-600 mb-4 font-bricolage leading-relaxed">{task.description}</div>
                            <div className="flex items-center justify-between">
                              <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bricolage font-medium px-3 py-1">
                                Reward: ${task.reward}
                              </Badge>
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
              <div className="w-24 h-24 gradient-primary rounded-3xl flex items-center justify-center mx-auto mb-8">
                <Search className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bricolage font-bold text-[#2a2a2a] mb-4">No businesses found</h3>
              <p className="text-gray-600 mb-8 font-bricolage text-lg">Try adjusting your search or explore all available businesses</p>
              <Button 
                onClick={handleClearFilters} 
                className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-bricolage font-medium px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}

        {businesses.length === 0 && (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 gradient-secondary rounded-3xl flex items-center justify-center mx-auto mb-8">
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
