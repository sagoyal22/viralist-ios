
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
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-7xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bricolage font-semibold text-[#2a2a2a] mb-2">Local Businesses</h1>
            <p className="text-lg font-bricolage text-gray-600">Discover businesses and earn rewards for your content <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent font-medium">@viral6683</span></p>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={handleProfileClick}
              variant="outline"
              className="flex items-center space-x-2 font-bricolage font-medium"
            >
              <User className="w-4 h-4" />
              <span>Profile</span>
            </Button>
            <Button 
              onClick={() => navigate('/auth')}
              variant="outline"
              className="flex items-center space-x-2 font-bricolage font-medium"
            >
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search businesses by name, location, or industry..."
            className="pl-10 py-3 text-lg font-bricolage"
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        {/* Businesses Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBusinesses.map((business) => (
            <Card key={business.id} className="overflow-hidden hover:shadow-lg transition-shadow bg-white border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4 mb-4">
                  {business.logo_url ? (
                    <img 
                      src={business.logo_url} 
                      alt={`${business.business_name} logo`} 
                      className="w-16 h-16 object-cover rounded-lg bg-gray-100"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
                      <span className="text-xl font-bold text-white">
                        {business.business_name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-bricolage font-semibold text-lg text-[#2a2a2a] mb-1">{business.business_name}</h3>
                    <Badge 
                      variant="secondary" 
                      className="text-xs px-2 py-1 bg-purple-100 text-purple-800 mb-2 font-bricolage font-medium"
                    >
                      {business.industry}
                    </Badge>
                    <div className="flex items-center text-gray-600 text-sm font-bricolage">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{business.location}</span>
                    </div>
                  </div>
                </div>
                
                {business.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2 font-bricolage">{business.description}</p>
                )}
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="w-full justify-between bg-gray-50 hover:bg-gray-100 border-gray-200 font-bricolage font-medium"
                    >
                      <span>{business.tasks?.length || 0} Active Task{business.tasks?.length !== 1 ? 's' : ''}</span>
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-full min-w-[300px] bg-white border border-gray-200 shadow-lg z-50">
                    {business.tasks && business.tasks.length > 0 ? (
                      business.tasks.map((task: any) => (
                        <DropdownMenuItem 
                          key={task.id}
                          onClick={() => navigate(`/business/${business.id}/task/${task.id}`)}
                          className="cursor-pointer p-4 hover:bg-gray-50"
                        >
                          <div className="w-full">
                            <div className="font-bricolage font-semibold text-[#2a2a2a] mb-1">{task.title}</div>
                            <div className="text-sm text-gray-600 mb-2 font-bricolage">{task.description}</div>
                            <div className="flex items-center justify-between">
                              <Badge variant="outline" className="text-xs font-bricolage font-medium">
                                Reward: ${task.reward}
                              </Badge>
                              <span className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent font-bricolage font-medium">Apply →</span>
                            </div>
                          </div>
                        </DropdownMenuItem>
                      ))
                    ) : (
                      <DropdownMenuItem className="p-4 text-gray-500 font-bricolage">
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
          <div className="text-center py-12">
            <h3 className="text-2xl font-bricolage font-semibold text-[#2a2a2a] mb-4">No businesses found</h3>
            <p className="text-gray-600 mb-4 font-bricolage">Try adjusting your search or filters</p>
            <Button 
              onClick={handleClearFilters} 
              size="lg"
              className="border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 text-gray-700 font-bricolage font-medium px-8 py-4 transition-colors"
            >
              Clear Filters
            </Button>
          </div>
        )}

        {businesses.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-2xl font-bricolage font-semibold text-[#2a2a2a] mb-4">No Active Businesses</h3>
            <p className="text-gray-600 font-bricolage">Check back soon for new business opportunities!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Businesses;
