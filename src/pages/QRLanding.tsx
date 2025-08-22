
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, MapPin, UserPlus, CheckCircle, Gift } from 'lucide-react';
import { formatRewardDisplay } from '@/utils/rewardDisplay';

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
      navigate(`/signin?next=/qr/${businessId}`);
    } else {
      navigate('/rewards');
    }
  };

  const handleApplyNow = (taskId: string) => {
    if (!user) {
      navigate(`/signin?next=/tasks/${taskId}/submit`);
    } else {
      navigate(`/tasks/${taskId}/submit`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center border border-border/60 rounded-2xl shadow-sm">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bricolage font-bold text-black mb-4">Business Not Found</h2>
            <p className="text-muted-foreground mb-6">The QR code you scanned is not valid or the business is no longer active.</p>
            <Button 
              onClick={() => navigate('/')}
              size="lg"
              className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity rounded-full"
            >
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8 max-w-[1100px]">
        {/* Business Hero Card */}
        <Card className="mb-8 border border-border/60 rounded-2xl shadow-sm overflow-hidden transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:shadow-lg hover:border-border/40 active:scale-[0.995] motion-reduce:hover:transform-none motion-reduce:hover:scale-100">
          {/* Banner Logo */}
          <div className="w-full h-[150px] md:h-[200px] lg:h-[240px] bg-white border-b border-border/60 flex items-center justify-center overflow-hidden">
            {business.logo_url ? (
              <img 
                src={business.logo_url} 
                alt={`${business.business_name} logo`} 
                className="w-full h-full object-cover" 
              />
            ) : (
              <div className="w-full h-full bg-white flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center text-2xl font-bold text-muted-foreground">
                  {business.business_name?.charAt(0)?.toUpperCase() || 'B'}
                </div>
              </div>
            )}
          </div>
          
          {/* Business Info */}
          <CardContent className="p-6 md:p-8 text-center">
            <h1 className="text-2xl md:text-3xl font-bricolage font-bold text-black mb-2">{business.business_name}</h1>
            <div className="flex items-center justify-center space-x-2 text-muted-foreground mb-4">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>{business.location}</span>
            </div>
            {business.description && (
              <p className="text-muted-foreground max-w-2xl mx-auto">{business.description}</p>
            )}
          </CardContent>
        </Card>

        {/* Welcome / How It Works */}
        <Card className="mb-8 border border-border/60 rounded-2xl shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:shadow-lg hover:border-border/40 active:scale-[0.995] motion-reduce:hover:transform-none motion-reduce:hover:scale-100">
          <CardHeader>
            <CardTitle className="text-2xl font-bricolage font-bold text-black">Welcome to Viralist! 🎉</CardTitle>
            <CardDescription className="text-muted-foreground">
              You've discovered {business.business_name}! Complete social media tasks to earn rewards and help local businesses grow.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">1</div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Create Your Account</h4>
                  <p className="text-sm text-muted-foreground">Sign up and verify your social media accounts</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">2</div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Complete Tasks</h4>
                  <p className="text-sm text-muted-foreground">Post about local businesses and earn rewards</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">3</div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Claim Rewards</h4>
                  <p className="text-sm text-muted-foreground">Show your approved tasks in-store to get free stuff!</p>
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <Button 
                onClick={handleGetStarted}
                size="lg" 
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:scale-[1.02] hover:shadow-lg active:scale-[0.99] text-white font-bold px-8 py-4 transition-all duration-200 ease-out rounded-full motion-reduce:hover:scale-100"
                aria-label="Get started now"
              >
                Get started now!
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Available Tasks Section */}
        {tasks.length > 0 ? (
          <div className="mb-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bricolage font-bold text-black mb-2">Available Tasks</h2>
              <p className="text-muted-foreground">Complete these tasks to earn rewards from {business.business_name}.</p>
            </div>
            
            <div className="grid gap-4 md:gap-6">
              {tasks.map((task) => (
                <Card 
                  key={task.id} 
                  className="border border-border/60 rounded-2xl shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:shadow-lg hover:border-border/40 active:scale-[0.995] motion-reduce:hover:transform-none motion-reduce:hover:scale-100"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-black text-lg">{task.title}</h3>
                          <Badge 
                            variant="secondary" 
                            className="capitalize bg-muted text-muted-foreground"
                          >
                            {task.platform}
                          </Badge>
                        </div>
                        
                        <p className="text-muted-foreground mb-4 leading-relaxed">{task.description}</p>
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center text-black">
                            <Gift className="w-4 h-4 mr-2 text-muted-foreground" aria-hidden="true" />
                            <span className="font-medium">Reward:</span>
                            <span className="ml-2">{formatRewardDisplay(task)}</span>
                          </div>
                          {task.quantity && (
                            <div className="flex items-center text-muted-foreground">
                              <span className="font-medium">Quantity:</span>
                              <span className="ml-2">{task.quantity} available</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="md:ml-6">
                        <Button
                          onClick={() => handleApplyNow(task.id)}
                          className="w-full md:w-auto bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:scale-[1.02] hover:shadow-lg active:scale-[0.99] text-white font-medium px-6 py-2 transition-all duration-200 ease-out rounded-full motion-reduce:hover:scale-100"
                          aria-label={`Apply now for ${task.title} task`}
                        >
                          Apply Now
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <Card className="border border-border/60 rounded-2xl shadow-sm text-center">
            <CardContent className="p-8">
              <h3 className="text-xl font-bricolage font-bold text-black mb-2">No tasks available right now</h3>
              <p className="text-muted-foreground mb-6">Check back soon or browse other businesses.</p>
              <Button
                onClick={() => navigate('/businesses')}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-medium px-6 py-2 transition-opacity rounded-full"
              >
                Browse Businesses
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default QRLanding;
