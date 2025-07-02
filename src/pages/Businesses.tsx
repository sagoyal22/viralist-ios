
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, TrendingUp, Monitor } from 'lucide-react';

const Businesses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<any[]>([]);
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
      }
      setLoading(false);
    };

    fetchBusinesses();
  }, [user, navigate]);

  const handleViewTasks = (businessId: string) => {
    navigate(`/business/${businessId}/tasks`);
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
          <h1 className="text-4xl font-bold text-gradient mb-4">Choose a Business</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-6">
            Select a local business to view available tasks and start earning rewards
          </p>
          <div className="flex justify-center space-x-4">
            <Button 
              onClick={() => navigate('/monitor')}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <Monitor className="w-4 h-4" />
              <span>Post Monitor</span>
            </Button>
          </div>
        </div>

        {/* Businesses Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.map((business) => (
            <Card key={business.id} className="overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1">
              <div className="relative bg-gray-50 p-6 flex items-center justify-center">
                {business.logo_url ? (
                  <img 
                    src={business.logo_url} 
                    alt={`${business.business_name} logo`} 
                    className="w-20 h-20 object-contain rounded-lg"
                  />
                ) : (
                  <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-2xl font-bold text-gray-500">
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
                    <span className="text-sm text-gray-600">New</span>
                  </div>
                </CardTitle>
                <CardDescription className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4" />
                  <span>{business.location}</span>
                </CardDescription>
                {business.description && (
                  <p className="text-sm text-gray-600 mt-2">{business.description}</p>
                )}
              </CardHeader>
              
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <TrendingUp className="w-4 h-4" />
                    <span>Active Tasks Available</span>
                  </div>
                  <Badge variant="secondary">
                    {Math.floor(Math.random() * 5) + 1} tasks
                  </Badge>
                </div>
                
                <Button 
                  onClick={() => handleViewTasks(business.id)}
                  className="w-full bg-gradient-primary hover:opacity-90"
                >
                  View Tasks
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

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
