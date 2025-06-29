
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Instagram, Music, DollarSign, Users, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const BusinessTasks = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [business, setBusiness] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [proofUrl, setProofUrl] = useState('');
  const [selectedTask, setSelectedTask] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      // Fetch business
      const { data: businessData } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', businessId)
        .single();

      // Fetch tasks
      const { data: tasksData } = await supabase
        .from('tasks')
        .select('*')
        .eq('business_id', businessId)
        .eq('status', 'live');

      setBusiness(businessData);
      setTasks(tasksData || []);
      setLoading(false);
    };

    fetchData();
  }, [businessId, user, navigate]);

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="w-5 h-5" />;
      case 'tiktok':
        return <Music className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const handleSubmitTask = async (taskId: string) => {
    if (!proofUrl.trim()) {
      toast({
        title: "Error",
        description: "Please provide proof URL",
        variant: "destructive"
      });
      return;
    }

    setSubmitting(taskId);

    try {
      const { data, error } = await supabase
        .from('task_submissions')
        .insert({
          task_id: taskId,
          influencer_id: user!.id,
          proof_url: proofUrl,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      // Create post monitoring directly instead of using RPC
      const task = tasks.find(t => t.id === taskId);
      if (task && data) {
        try {
          await supabase
            .from('post_monitoring')
            .insert({
              submission_id: data.id,
              post_url: proofUrl,
              platform: task.platform,
              status: 'healthy',
              expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            });
        } catch (monitoringError) {
          console.log('Error creating post monitoring:', monitoringError);
        }
      }

      toast({
        title: "Task Submitted!",
        description: "Your submission is being reviewed. You'll be notified once approved.",
      });

      setProofUrl('');
      setSelectedTask(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setSubmitting(null);
    }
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
      <div className="max-w-4xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/businesses')}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center space-x-4">
            {business?.logo_url && (
              <img 
                src={business.logo_url} 
                alt={business.business_name} 
                className="w-12 h-12 object-contain rounded-lg"
              />
            )}
            <div>
              <h1 className="text-3xl font-bold text-gradient">{business?.business_name}</h1>
              <p className="text-gray-600">{business?.location}</p>
            </div>
          </div>
        </div>

        {/* Tasks */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-black mb-6">Available Tasks</h2>
          
          {tasks.map((task) => (
            <Card key={task.id} className="overflow-hidden">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center space-x-3">
                      {getPlatformIcon(task.platform)}
                      <span>{task.title}</span>
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {task.description}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <span className="text-2xl font-bold text-green-600">
                        ${task.reward}
                      </span>
                    </div>
                    <Badge className="mt-2 capitalize">
                      {task.platform}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>Limit: {task.quantity}</span>
                    </div>
                    {task.is_repeatable && (
                      <Badge variant="secondary">Repeatable</Badge>
                    )}
                  </div>
                </div>

                {selectedTask === task.id ? (
                  <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="space-y-2">
                      <Label htmlFor="proof-url">Post URL or Screenshot Link</Label>
                      <Input
                        id="proof-url"
                        type="url"
                        placeholder="https://instagram.com/p/..."
                        value={proofUrl}
                        onChange={(e) => setProofUrl(e.target.value)}
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleSubmitTask(task.id)}
                        disabled={submitting === task.id}
                        className="bg-gradient-primary hover:opacity-90"
                      >
                        {submitting === task.id ? 'Submitting...' : 'Submit Task'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedTask(null);
                          setProofUrl('');
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    onClick={() => setSelectedTask(task.id)}
                    className="w-full bg-gradient-primary hover:opacity-90"
                  >
                    Complete This Task
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}

          {tasks.length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-2xl font-semibold text-gray-700 mb-4">No Active Tasks</h3>
              <p className="text-gray-600">This business doesn't have any active tasks right now. Check back later!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessTasks;
