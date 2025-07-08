
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, TrendingUp, Monitor, Users, Building2, User } from 'lucide-react';
import BusinessFilter from '@/components/BusinessFilter';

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
          tasks!inner(count)
        `)
        .eq('is_active', true);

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
        {/* Header with Navigation */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gradient mb-4">Discover Local Businesses</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-6">
            Find amazing local businesses and complete tasks to earn rewards
          </p>
          <div className="flex justify-center space-x-4">
            <Badge variant="secondary" className="text-sm px-4 py-2">
              <Users className="w-4 h-4 mr-2" />
              {businesses.length} Active Businesses
            </Badge>
            <Button 
              onClick={() => navigate('/monitor')}
              size="lg"
              className="flex items-center space-x-2 border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 text-gray-700 font-medium px-8 py-4 transition-colors"
            >
              <Monitor className="w-4 h-4" />
              <span>Post Monitor</span>
            </Button>
            <Button 
              onClick={handleProfileClick}
              size="lg"
              className="flex items-center space-x-2 border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 text-gray-700 font-medium px-8 py-4 transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Profile</span>
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <BusinessFilter
          onSearch={handleSearch}
          onIndustryFilter={handleIndustryFilter}
          onLocationFilter={() => {}} // Location filter can be implemented later
          onClearFilters={handleClearFilters}
        />

        {/* Results Count */}
        {filteredBusinesses.length !== businesses.length && (
          <div className="mb-6">
            <p className="text-gray-600">
              Showing {filteredBusinesses.length} of {businesses.length} businesses
            </p>
          </div>
        )}

        {/* Businesses Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBusinesses.map((business) => (
            <Card key={business.id} className="overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1">
              <div className="relative bg-gray-50 p-6 flex items-center justify-center">
                {business.logo_url ? (
                  <img 
                    src={business.logo_url} 
                    alt={`${business.business_name} logo`} 
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-20 h-20 bg-gradient-primary rounded-lg flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                      {business.business_name.charAt(0)}
                    </span>
                  </div>
                )}
                <Badge className="absolute top-4 right-4 bg-green-100 text-green-800">
                  {business.industry}
                </Badge>
              </div>
              
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {business.business_name}
                  <div className="flex items-center space-x-1 text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm text-gray-600">Active</span>
                  </div>
                </CardTitle>
                <CardDescription className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4" />
                  <span>{business.location}</span>
                </CardDescription>
                {business.description && (
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{business.description}</p>
                )}
              </CardHeader>
              
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <TrendingUp className="w-4 h-4" />
                    <span>Tasks Available</span>
                  </div>
                  <Badge variant="secondary">
                    {Math.floor(Math.random() * 5) + 1} active
                  </Badge>
                </div>
                
                <Button 
                  onClick={() => handleViewTasks(business.id)}
                  size="lg"
                  className="w-full bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors"
                >
                  View Tasks & Earn
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredBusinesses.length === 0 && businesses.length > 0 && (
          <div className="text-center py-12">
            <h3 className="text-2xl font-semibold text-gray-700 mb-4">No businesses found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
            <Button 
              onClick={handleClearFilters} 
              size="lg"
              className="border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 text-gray-700 font-medium px-8 py-4 transition-colors"
            >
              Clear Filters
            </Button>
          </div>
        )}

        {businesses.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-2xl font-semibold text-gray-700 mb-4">No Active Businesses</h3>
            <p className="text-gray-600">Check back soon for new business opportunities!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Businesses;
