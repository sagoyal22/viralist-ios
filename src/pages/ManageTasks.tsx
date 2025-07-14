import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Edit, Trash2, Eye } from 'lucide-react';
import { EditTaskModal } from '@/components/tasks/EditTaskModal';

const ManageTasks = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<any[]>([]);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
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
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;

      setTasks(prev => prev.filter(task => task.id !== taskId));
      toast({
        title: "Task Deleted",
        description: "The task has been successfully deleted.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleToggleStatus = async (taskId: string, currentStatus: string) => {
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
        title: "Task Updated",
        description: `Task has been ${newStatus === 'live' ? 'activated' : 'paused'}.`,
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-6xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/business/${businessId}/dashboard`)}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gradient">Manage Tasks</h1>
              {business && <p className="text-gray-600">{business.business_name}</p>}
            </div>
          </div>
          <Button 
            asChild 
            className="bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors"
          >
            <Link to={`/business/${businessId}/create-task`}>
              <Plus className="w-4 h-4 mr-2" />
              Create Task
            </Link>
          </Button>
        </div>

        {/* Tasks Grid */}
        {tasks.length > 0 ? (
          <div className="grid gap-6">
            {tasks.map((task) => (
              <Card key={task.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center space-x-3">
                        <span>{task.title}</span>
                        <Badge variant={task.status === 'live' ? 'default' : 'secondary'}>
                          {task.status}
                        </Badge>
                      </CardTitle>
                      <CardDescription className="mt-2">
                        {task.platform.charAt(0).toUpperCase() + task.platform.slice(1)} • 
                        {task.reward_description} • 
                        {task.quantity} {task.quantity === 1 ? 'influencer' : 'influencers'} max
                      </CardDescription>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditTask(task)}
                        className="border-border text-muted-foreground bg-background hover:bg-muted hover:border-muted-foreground transition-colors"
                        title="Edit Task"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleStatus(task.id, task.status)}
                        className="border-border text-muted-foreground bg-background hover:bg-muted hover:border-muted-foreground transition-colors"
                      >
                        {task.status === 'live' ? 'Pause' : 'Activate'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteTask(task.id)}
                        className="border-border text-muted-foreground bg-background hover:bg-muted hover:border-muted-foreground transition-colors"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{task.description}</p>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Created: {new Date(task.created_at).toLocaleDateString()}</span>
                    <span>Last updated: {new Date(task.updated_at || task.created_at).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <h3 className="text-2xl font-semibold text-gray-700 mb-4">No Tasks Yet</h3>
              <p className="text-gray-600 mb-6">Create your first task to start working with influencers!</p>
              <Button 
                asChild 
                className="bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors"
              >
                <Link to={`/business/${businessId}/create-task`}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Task
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <EditTaskModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          task={editingTask}
          onTaskUpdated={handleTaskUpdated}
        />
      </div>
    </div>
  );
};

export default ManageTasks;
