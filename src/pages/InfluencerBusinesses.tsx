
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserType } from '@/hooks/useUserType';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import BusinessCard from '@/components/BusinessCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, MapPin, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const InfluencerBusinesses = () => {
  const { user } = useAuth();
  const { userType, businessData } = useUserType();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [influencer, setInfluencer] = useState<any>(null);

  const handleProfileClick = () => {
    if (userType === 'business' && businessData) {
      navigate(`/business/${businessData.id}/dashboard`);
    } else {
      navigate('/profile');
    }
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast({
          title: "Error",
          description: "Failed to sign out",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Signed out successfully",
          description: "You have been logged out",
        });
        navigate('/auth');
      }
    } catch (error) {
      console.error('Sign out error:', error);
      toast({
        title: "Error",
        description: "Failed to sign out",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      try {
        // Check influencer status
        const { data: influencerData } = await supabase
          .from('influencers')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (influencerData) {
          setInfluencer(influencerData);
        }

        // Fetch businesses
        const { data: businessData, error: businessError } = await supabase
          .from('businesses')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (businessError) {
          console.error('Error fetching businesses:', businessError);
          toast({
            title: "Error",
            description: "Failed to load businesses",
            variant: "destructive"
          });
        } else {
          setBusinesses(businessData || []);
        }

        // Fetch all live tasks that haven't expired
        const now = new Date().toISOString();
        const { data: taskData, error: taskError } = await supabase
          .from('tasks')
          .select('*')
          .eq('status', 'live')
          .or(`expires_at.is.null,expires_at.gt.${now}`)
          .order('created_at', { ascending: false });

        if (taskError) {
          console.error('Error fetching tasks:', taskError);
        } else {
          setTasks(taskData || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, navigate, toast]);

  const filteredBusinesses = businesses.filter(business =>
    business.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    business.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    business.industry.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getBusinessTasks = (businessId: string) => {
    return tasks.filter(task => task.business_id === businessId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gradient mb-1 sm:mb-2">Local Businesses</h1>
            <p className="text-sm text-gray-600">
              Discover businesses and earn rewards
              {influencer?.viral_username && (
                <span className="ml-2 text-pink-600 font-medium">
                  @{influencer.viral_username}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {influencer?.verification_status !== 'approved' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/pending-verification')}
              >
                Verify
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleProfileClick}
            >
              Profile
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="flex items-center space-x-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder="Search businesses by name, location, or industry..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Verification Status Banner */}
        {influencer?.verification_status !== 'approved' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-yellow-800 font-medium">Limited Access</p>
                <p className="text-yellow-700 text-sm">
                  Some features are restricted until your account is verified. 
                  <Button
                    variant="link"
                    className="p-0 h-auto text-yellow-700 underline"
                    onClick={() => navigate('/pending-verification')}
                  >
                    Check verification status
                  </Button>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Business Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredBusinesses.map((business) => (
            <BusinessCard
              key={business.id}
              business={business}
              tasks={getBusinessTasks(business.id)}
            />
          ))}
        </div>

        {filteredBusinesses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No businesses found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfluencerBusinesses;
