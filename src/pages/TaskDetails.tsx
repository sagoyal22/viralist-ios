import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Trash2, Pause, Play } from 'lucide-react';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { linkifyText } from '@/utils/linkifyText';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import type { Database } from '@/integrations/supabase/types';

type Task = Database['public']['Tables']['tasks']['Row'];

const TaskDetails = () => {
  const { businessId, taskId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchTask = async () => {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .eq('id', taskId)
          .eq('business_id', businessId)
          .single();

        if (error) throw error;
        setTask(data);
      } catch (error: any) {
        toast({
          title: "Error",
          description: "Failed to load task details",
          variant: "destructive"
        });
        navigate(`/business/${businessId}/tasks-manage`);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskId, businessId, user, navigate, toast]);

  const handleToggleStatus = async () => {
    if (!task) return;
    
    const newStatus = task.status === 'live' ? 'paused' : 'live';
    
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', task.id);

      if (error) throw error;

      setTask(prev => prev ? { ...prev, status: newStatus } : null);
      toast({
        title: `Task ${newStatus === 'live' ? 'Resumed' : 'Paused'}`,
        description: `Task has been ${newStatus === 'live' ? 'resumed' : 'paused'} successfully`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: 'deleted' })
        .eq('id', task.id);

      if (error) throw error;

      toast({
        title: "Task Deleted",
        description: "Task has been successfully deleted",
      });

      navigate(`/business/${businessId}/tasks-manage`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const getRewardDisplay = (task: Task) => {
    if (task.reward_description) {
      return task.reward_description;
    }
    return task.reward && task.reward > 0 ? `$${task.reward}` : 'Free item';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-50 text-green-700';
      case 'paused': return 'bg-yellow-50 text-yellow-700';
      case 'completed': return 'bg-blue-50 text-blue-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[800px] mx-auto px-6 py-10 text-center">
          <h1 className="text-2xl font-bold text-black mb-4">Task Not Found</h1>
          <p className="text-muted-foreground mb-6">The task you're looking for doesn't exist.</p>
          <Button
            onClick={() => navigate(`/business/${businessId}/tasks-manage`)}
            className="rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:brightness-110 text-white font-bold px-6 py-3"
          >
            Back to Tasks
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[800px] mx-auto px-6 py-10">
        <div className="flex items-center space-x-4 mb-10">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/business/${businessId}/tasks-manage`)}
            className="rounded-full border border-black/10 px-4 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tasks
          </Button>
        </div>

        <Card className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
          <CardHeader className="px-0 pt-0">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl font-bold text-black mb-2">{task.title}</CardTitle>
                <div className="flex items-center space-x-3">
                  <Badge className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusColor(task.status)}`}>
                    {task.status}
                  </Badge>
                  <Badge variant="outline" className="rounded-full px-3 py-1 text-sm capitalize">
                    {task.platform}
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="px-0 space-y-6">
            <div>
              <h3 className="font-semibold text-black mb-2">Description</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{linkifyText(task.description)}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-black mb-2">Reward</h3>
                <p className="text-muted-foreground">{getRewardDisplay(task)}</p>
              </div>
              <div>
                <h3 className="font-semibold text-black mb-2">Max Influencers</h3>
                <p className="text-muted-foreground">{task.quantity}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-black mb-2">Created</h3>
                <p className="text-muted-foreground">{new Date(task.created_at).toLocaleDateString()}</p>
              </div>
              <div>
                <h3 className="font-semibold text-black mb-2">Last Updated</h3>
                <p className="text-muted-foreground">{new Date(task.updated_at || task.created_at).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100">
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => navigate(`/business/${businessId}/tasks/${taskId}/edit`)}
                  className="rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:brightness-110 hover:-translate-y-0.5 text-white font-bold px-6 py-3 transition-all shadow-md"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Task
                </Button>

                <Button
                  onClick={handleToggleStatus}
                  variant="outline"
                  className="rounded-full border border-black/10 px-6 py-3 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
                >
                  {task.status === 'live' ? (
                    <><Pause className="w-4 h-4 mr-2" />Pause Task</>
                  ) : (
                    <><Play className="w-4 h-4 mr-2" />Resume Task</>
                  )}
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="rounded-full border border-red-200 text-red-600 hover:bg-red-50 px-6 py-3"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Task</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{task.title}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="rounded-full bg-red-600 hover:bg-red-700 text-white"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TaskDetails;