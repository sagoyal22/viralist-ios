
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, MapPin, Clock, Target, DollarSign } from 'lucide-react';

const QRLanding = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBusinessAndTasks = async () => {
      if (!businessId) return;

      // Fetch business data
      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', businessId)
        .single();

      // Fetch active tasks for this business
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .eq('business_id', businessId)
        .eq('status', 'live');

      if (businessData) {
        setBusiness(businessData);
        setTasks(tasksData || []);
        
        // Track QR scan - using direct function call instead of RPC
        try {
          await supabase
            .from('qr_scans')
            .insert({
              business_id: businessId,
              scanned_by: user?.id || null,
              scanned_at: new Date().toISOString(),
              converted_to_signup: false
            });
        } catch (error) {
          console.log('Error tracking QR scan:', error);
        }
      }
      setLoading(false);
    };

    fetchBusinessAndTasks();
  }, [businessId, user]);

  const handleGetStarted = () => {
    if (!user) {
      navigate('/auth');
    } else {
      navigate('/businesses');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bold mb-4">Business Not Found</h2>
            <p className="text-gray-600 mb-6">The QR code you scanned is not valid or the business is no longer active.</p>
            <Button 
              onClick={() => navigate('/')}
              size="lg"
              className="bg-gradient-primary hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity"
            >
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        {/* Business Header */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
              {business.logo_url ? (
                <img src={business.logo_url} alt={business.business_name} className="w-full h-full object-cover" />
              ) : (
                <QrCode className="w-10 h-10 text-gray-500" />
              )}
            </div>
            <CardTitle className="text-2xl text-gradient">{business.business_name}</CardTitle>
            <CardDescription className="flex items-center justify-center space-x-2">
              <MapPin className="w-4 h-4" />
              <span>{business.location}</span>
            </CardDescription>
            {business.description && (
              <p className="text-gray-600 mt-4">{business.description}</p>
            )}
            
            <div className="mt-6">
              <Button 
                size="lg" 
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 text-lg font-semibold"
                onClick={() => navigate('/auth')}
              >
                Sign In as an Influencer
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Welcome to Viralist! 🎉</CardTitle>
            <CardDescription>
              You've discovered {business.business_name}! Complete social media tasks to earn rewards and help local businesses grow.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-bold text-sm mt-1">1</div>
                <div>
                  <h4 className="font-semibold">Create Your Account</h4>
                  <p className="text-sm text-gray-600">Sign up and verify your social media accounts</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-bold text-sm mt-1">2</div>
                <div>
                  <h4 className="font-semibold">Complete Tasks</h4>
                  <p className="text-sm text-gray-600">Post about businesses and earn rewards</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-bold text-sm mt-1">3</div>
                <div>
                  <h4 className="font-semibold">Claim Rewards</h4>
                  <p className="text-sm text-gray-600">Show your approved tasks to get free stuff!</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Tasks */}
        {tasks.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-5 h-5" />
                <span>Available Tasks</span>
              </CardTitle>
              <CardDescription>
                Complete these tasks to earn rewards from {business.business_name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div key={task.id} className="border rounded-lg p-4 bg-white/50">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold">{task.title}</h4>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="capitalize">
                          {task.platform}
                        </Badge>
                        <div className="flex items-center text-green-600 font-medium">
                          <DollarSign className="w-4 h-4" />
                          <span>{task.reward}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>Reward: {task.reward_description}</span>
                      <span>Quantity: {task.quantity} available</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* CTA */}
        <div className="text-center">
          <Button 
            onClick={handleGetStarted} 
            size="lg" 
            className="bg-gradient-primary hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity"
          >
            {user ? 'See Active Tasks' : 'Get Started Now'}
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            <Clock className="w-4 h-4 inline mr-1" />
            Tasks are monitored for 24 hours after posting
          </p>
        </div>
      </div>
    </div>
  );
};

export default QRLanding;
