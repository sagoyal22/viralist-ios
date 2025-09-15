import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Edit3, Gift } from 'lucide-react';
import { formatRewardDisplay } from '@/utils/rewardDisplay';
import { LogoUploadModal } from '@/components/LogoUploadModal';
import { toast } from 'sonner';

const BusinessPreview = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [canEditLogo, setCanEditLogo] = useState(false);
  const [showLogoModal, setShowLogoModal] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate(`/auth?next=/businesses/${businessId}/preview`);
      return;
    }

    const fetchBusinessAndTasks = async () => {
      if (!businessId) return;

      // Fetch business data
      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', businessId)
        .single();

      if (businessError) {
        console.error('Error fetching business:', businessError);
        toast.error('Business not found');
        navigate('/businesses');
        return;
      }

      // Check if user can edit logo (owner only for now)
      const canEdit = businessData.user_id === user.id;
      setCanEditLogo(canEdit);

      if (!canEdit) {
        toast.error('Access denied');
        navigate('/businesses');
        return;
      }

      // Fetch active tasks for this business
      const { data: tasksData } = await supabase
        .from('tasks')
        .select('*')
        .eq('business_id', businessId)
        .eq('status', 'live');

      setBusiness(businessData);
      setTasks(tasksData || []);
      setLoading(false);
    };

    fetchBusinessAndTasks();
  }, [businessId, user, navigate]);

  const handleLogoUpdate = (newLogoUrl: string) => {
    setBusiness(prev => ({ ...prev, logo_url: newLogoUrl }));
    setShowLogoModal(false);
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
            <p className="text-muted-foreground mb-6">The business you're looking for doesn't exist or you don't have access.</p>
            <Button 
              onClick={() => navigate('/businesses')}
              size="lg"
              className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity rounded-full"
            >
              Back to Businesses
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
        <Card className="mb-8 border border-border/60 rounded-2xl shadow-md overflow-hidden transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-2xl hover:border-border/40 motion-reduce:hover:transform-none">
          {/* Banner Logo */}
          <div className="relative w-full h-[150px] md:h-[200px] lg:h-[240px] bg-white border-b border-border/60 flex items-center justify-center overflow-hidden">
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
            
            {/* Edit Logo Button */}
            {canEditLogo && (
              <button
                onClick={() => setShowLogoModal(true)}
                className="absolute top-4 right-4 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                aria-label="Edit logo"
                title="Edit logo"
              >
                <Edit3 className="w-5 h-5 text-gray-600" />
              </button>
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

        {/* Preview Info */}
        <Card className="mb-8 border border-border/60 rounded-2xl shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-2xl hover:border-border/40 motion-reduce:hover:transform-none">
          <CardHeader>
            <CardTitle className="text-2xl font-bricolage font-bold text-black">Business Preview</CardTitle>
            <CardDescription className="text-muted-foreground">
              This is how your business appears to influencers when they scan your QR code.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">QR Landing URL:</span>
                <code className="text-sm bg-muted px-2 py-1 rounded">/business/{business.id}/preview</code>
              </div>
              <div className="flex space-x-2">
                <Button
                  onClick={() => window.open(`https://viralist.live/business/${business.id}/preview`, '_blank')}
                  variant="outline"
                  className="flex-1"
                >
                  View QR Landing Page
                </Button>
                <Button
                  onClick={() => navigate(`/business/${business.id}/dashboard`)}
                  className="flex-1 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-medium transition-opacity"
                >
                  Go to Dashboard
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Available Tasks Section */}
        {tasks.length > 0 ? (
          <div className="mb-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bricolage font-bold text-black mb-2">Currently Available Tasks</h2>
              <p className="text-muted-foreground">These tasks are visible to influencers on your QR landing page.</p>
            </div>
            
            <div className="grid gap-4 md:gap-6">
              {tasks.map((task) => (
                <Card 
                  key={task.id} 
                  className="border border-border/60 rounded-2xl shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-2xl hover:border-border/40 motion-reduce:hover:transform-none"
                >
                  <CardContent className="p-6">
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
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <Card className="border border-border/60 rounded-2xl shadow-sm text-center">
            <CardContent className="p-8">
              <h3 className="text-xl font-bricolage font-bold text-black mb-2">No tasks available</h3>
              <p className="text-muted-foreground mb-6">Create some tasks to attract influencers.</p>
              <Button
                onClick={() => navigate(`/business/${business.id}/tasks`)}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-medium px-6 py-2 transition-opacity rounded-full"
              >
                Create Tasks
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Logo Upload Modal */}
      {showLogoModal && (
        <LogoUploadModal
          businessId={business.id}
          currentLogoUrl={business.logo_url}
          onClose={() => setShowLogoModal(false)}
          onLogoUpdate={handleLogoUpdate}
        />
      )}
    </div>
  );
};

export default BusinessPreview;