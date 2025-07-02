
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import BusinessHeader from '@/components/BusinessHeader';
import TaskCard from '@/components/TaskCard';
import TaskSubmissionForm from '@/components/TaskSubmissionForm';

const BusinessTasks = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [business, setBusiness] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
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

  const handleSubmitTask = async (taskId: string, proofUrl: string) => {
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

      // Create post monitoring directly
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

      // Auto-approve for demo purposes (simulate instant approval)
      setTimeout(async () => {
        try {
          await supabase
            .from('task_submissions')
            .update({ 
              status: 'approved',
              reviewed_at: new Date().toISOString()
            })
            .eq('id', data.id);

          toast({
            title: "Task Approved! 🎉",
            description: "Your submission has been approved! Click to view your reward.",
            action: (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/reward/${data.id}`)}
              >
                View Reward
              </Button>
            )
          });
        } catch (approvalError) {
          console.log('Error auto-approving:', approvalError);
        }
      }, 3000);

      toast({
        title: "Task Submitted!",
        description: "Your submission is being reviewed. You'll be notified once approved.",
      });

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

  const handleStartTask = (taskId: string) => {
    setSelectedTask(taskId);
  };

  const handleCancelTask = () => {
    setSelectedTask(null);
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
        {business && (
          <BusinessHeader 
            business={business} 
            onBack={() => navigate('/businesses')} 
          />
        )}

        {/* Tasks */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-black mb-6">Available Tasks</h2>
          
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStartTask={handleStartTask}
              isSelected={selectedTask === task.id}
            >
              <TaskSubmissionForm
                onSubmit={(proofUrl) => handleSubmitTask(task.id, proofUrl)}
                onCancel={handleCancelTask}
                isSubmitting={submitting === task.id}
              />
            </TaskCard>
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
