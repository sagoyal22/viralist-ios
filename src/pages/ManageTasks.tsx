import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowLeft, Plus, Edit, Trash2, Eye, Pause, Play } from 'lucide-react';
import { EditTaskModal } from '@/components/tasks/EditTaskModal';

const ManageTasks = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<any[]>([]);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch business to verify ownership
        const { data: businessData, error: businessError } = await supabase
          .from('businesses')
          .select('*')
          .eq('id', businessId)
          .eq('user_id', user.id)
          .single();

        if (businessError) throw businessError;
        setBusiness(businessData);

        // Fetch tasks
        const { data: tasksData, error: tasksError } = await supabase
          .from('tasks')
          .select('*')
          .eq('business_id', businessId)
          .order('created_at', { ascending: false });

        if (tasksError) throw tasksError;
        setTasks(tasksData || []);
      } catch (error: any) {
        console.error('Error fetching data:', error);
        navigate('/businesses');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [businessId, user, navigate]);

  const handleDeleteTask = async (taskId: string) => {
    setDeleting(taskId);
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: 'deleted' })
        .eq('id', taskId);

      if (error) throw error;

      setTasks(prev => prev.filter(task => task.id !== taskId));
      toast({
        title: "Task Deleted",
        description: "Task has been successfully deleted",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleTaskStatus = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'live' ? 'paused' : 'live';
    
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId);

      if (error) throw error;

      setTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, status: newStatus } : task
      ));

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

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setEditModalOpen(true);
  };

  const handleTaskUpdated = (updatedTask: any) => {
    setTasks(prev => 
      prev.map(task => 
        task.id === updatedTask.id ? { ...task, ...updatedTask } : task
      )
    );
  };

  const getRewardDisplay = (task: any) => {
    if (task.reward_description || task.reward_text) {
      return task.reward_description || task.reward_text;
    }
    return task.reward > 0 ? `$${task.reward}` : 'Free item';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-black/20"></div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/business/${businessId}/dashboard`)}
                className="rounded-full border border-black/10 px-4 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-xl md:text-2xl font-semibold text-black">Manage Tasks</h1>
                {business && <p className="text-gray-500">{business.business_name}</p>}
              </div>
            </div>
            <Button
              onClick={() => navigate(`/business/${businessId}/create-task`)}
              className="rounded-full px-4 py-2 font-semibold text-white bg-gradient-to-r from-fuchsia-500 via-violet-500 to-orange-400 hover:brightness-105 focus-visible:ring-2 focus-visible:ring-fuchsia-300/50"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Task
            </Button>
          </div>

          {tasks.length === 0 ? (
            <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-8">
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-black mb-2">You haven't created any tasks yet</h3>
                <p className="text-gray-500 mb-6">Create your first task to start working with influencers!</p>
                <Button
                  onClick={() => navigate(`/business/${businessId}/create-task`)}
                  className="rounded-full px-4 py-2 font-semibold text-white bg-gradient-to-r from-fuchsia-500 via-violet-500 to-orange-400 hover:brightness-105 focus-visible:ring-2 focus-visible:ring-fuchsia-300/50"
                >
                  Create Task
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <div 
                  key={task.id} 
                  className="rounded-2xl border border-black/10 bg-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-2xl p-6"
                >
                  {/* Top row: Title + Status + Actions */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-xl font-semibold text-black">{task.title}</h3>
                      <div className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        task.status === 'live' 
                          ? 'bg-green-50 text-green-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {task.status}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/business/${businessId}/tasks/${task.id}/submissions`)}
                            className="rounded-full border border-black/10 px-3 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
                            aria-label="View submissions"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>View submissions</p>
                        </TooltipContent>
                      </Tooltip>
                      
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditTask(task)}
                            className="rounded-full border border-black/10 px-3 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
                            aria-label="Edit task"
                          >
                            <Edit className="w-4 h-4" aria-hidden="true" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Edit task</p>
                        </TooltipContent>
                      </Tooltip>
                      
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleTaskStatus(task.id, task.status)}
                            className="rounded-full border border-black/10 px-3 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
                            aria-label={task.status === 'live' ? 'Pause task' : 'Resume task'}
                          >
                            {task.status === 'live' ? (
                              <Pause className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Play className="w-4 h-4" aria-hidden="true" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{task.status === 'live' ? 'Pause task' : 'Resume task'}</p>
                        </TooltipContent>
                      </Tooltip>
                      
                      <AlertDialog>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={deleting === task.id}
                                className="rounded-full border border-black/10 px-3 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
                                aria-label="Delete task"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </Button>
                            </AlertDialogTrigger>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Delete task</p>
                          </TooltipContent>
                        </Tooltip>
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
                              onClick={() => handleDeleteTask(task.id)}
                              className="rounded-full bg-red-600 hover:bg-red-700 text-white"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  
                  {/* Meta row */}
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <div className="inline-flex items-center gap-1 rounded-full bg-gray-100 text-gray-600 px-2.5 py-0.5 text-xs capitalize">
                      {task.platform}
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-gray-100 text-gray-600 px-2.5 py-0.5 text-xs">
                      {getRewardDisplay(task)}
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-gray-100 text-gray-600 px-2.5 py-0.5 text-xs">
                      Max {task.quantity} influencer{task.quantity === 1 ? '' : 's'}
                    </div>
                  </div>
                  
                  {/* Description */}
                  <p className="text-gray-600 text-sm line-clamp-2 mb-4">{task.description}</p>
                  
                  {/* Footer row */}
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-100">
                    <span>Created: {new Date(task.created_at).toLocaleDateString()}</span>
                    <span>Last updated: {new Date(task.updated_at || task.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <EditTaskModal
            open={editModalOpen}
            onOpenChange={setEditModalOpen}
            task={editingTask}
            onTaskUpdated={handleTaskUpdated}
          />
        </div>
      </div>
    </TooltipProvider>
  );
};

export default ManageTasks;
